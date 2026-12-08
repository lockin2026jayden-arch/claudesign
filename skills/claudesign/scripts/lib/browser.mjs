// Shared browser plumbing for `audit` and `teardown`: find playwright-core without installing anything,
// launch a real (headful) Chrome, and do image math in a blank helper page so no site CSP gets in the way.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SCRATCH = path.join(os.homedir(), '.cache', 'claudesign');
export const INSTALL = `npm install --prefix ${SCRATCH.replace(os.homedir(), '~')} playwright-core`;

// Look in: $CLAUDESIGN_PLAYWRIGHT (a folder with node_modules), the project, the skill, then the scratch folder.
export async function loadPlaywright() {
  const bases = [process.env.CLAUDESIGN_PLAYWRIGHT, process.cwd(), HERE, SCRATCH].filter(Boolean);
  for (const base of bases) {
    try {
      const resolved = createRequire(path.join(path.resolve(base), 'noop.js')).resolve('playwright-core');
      const mod = await import(pathToFileURL(resolved).href);
      return mod.chromium ? mod : mod.default;
    } catch { /* try the next place */ }
  }
  return null;
}

export function missingPlaywright(verb) {
  console.error(`${verb} needs playwright-core, which is not installed. Install it once into a scratch folder:\n\n  ${INSTALL}\n\n` +
    'It drives your installed Chrome; no browser download is needed. Set CLAUDESIGN_PLAYWRIGHT to use another folder.');
  return 2;
}

const CHROME = {
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'],
  linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'],
  win32: [`${process.env['PROGRAMFILES'] || 'C:\\Program Files'}\\Google\\Chrome\\Application\\chrome.exe`],
};

// Headful by default: headless and hidden windows throttle requestAnimationFrame, which hides the very
// frame-time and offscreen-render problems these verbs look for.
export async function launch(pw, { headless = false } = {}) {
  const executablePath = process.env.CHROME_PATH || (CHROME[process.platform] || []).find((p) => fs.existsSync(p));
  const opts = { headless, args: ['--mute-audio', '--window-size=1440,1000', '--enable-gpu', '--hide-scrollbars'] };
  return pw.chromium.launch(executablePath ? { ...opts, executablePath } : { ...opts, channel: 'chrome' });
}

// URLs, bare hosts and local files all work.
export function toUrl(target) {
  if (/^(https?|file):\/\//.test(target)) return target;
  if (fs.existsSync(target)) return pathToFileURL(path.resolve(target)).href;
  return `https://${target}`;
}

export function slugOf(url) {
  const u = new URL(url);
  if (u.protocol === 'file:') return path.basename(u.pathname).replace(/\.[^.]+$/, '') || 'page';
  return (u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/$/, '')).replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
}

export async function decline(page) {
  // Decline consent banners when one offers it; never accept tracking on someone's behalf.
  return page.evaluate(() => {
    const re = /^(reject( all)?|decline( all)?|deny|only (strictly )?necessary|necessary only|refuse)/i;
    const b = [...document.querySelectorAll('button, [role=button], a')].find((e) => re.test(e.textContent.trim()) && e.offsetParent);
    if (b) { b.click(); return b.textContent.trim(); }
    return null;
  }).catch(() => null);
}

// Image helpers, run in an about:blank page. Inputs and outputs are PNG/JPEG buffers.
export async function imageTools(context) {
  const page = await context.newPage();
  await page.goto('about:blank');
  const b64 = (buf) => buf.toString('base64');
  const load = `async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const bmp = await createImageBitmap(new Blob([bytes]));
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bmp, 0, 0);
    return { c, g, w: bmp.width, h: bmp.height, bmp };
  }`;
  return {
    page,
    // Share of pixels that changed by more than a small tolerance between two frames.
    async diff(a, b) {
      return page.evaluate(async ([a, b, load]) => {
        const L = eval(load);
        const [x, y] = await Promise.all([L(a), L(b)]);
        if (x.w !== y.w || x.h !== y.h) return 1;
        const p = x.g.getImageData(0, 0, x.w, x.h).data, q = y.g.getImageData(0, 0, y.w, y.h).data;
        let n = 0;
        for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 24) n++;
        return n / (p.length / 4);
      }, [b64(a), b64(b), load]);
    },
    // Focus indicator contrast (WCAG 1.4.11 / 2.4.13): the same pixels focused (a) and unfocused (b), counted
    // only in the band outside the element's box, where a ring sits, and only where a second unfocused
    // frame (c) agrees with b, so a canvas still settling does not count as the ring.
    async focusContrast(a, b, c, inner) {
      return page.evaluate(async ([a, b, c, inner, load]) => {
        const L = eval(load);
        const [x, y, z] = await Promise.all([L(a), L(b), L(c)]);
        if (x.w !== y.w || x.h !== y.h || y.w !== z.w || y.h !== z.h) return null;
        const p = x.g.getImageData(0, 0, x.w, x.h).data, q = y.g.getImageData(0, 0, x.w, x.h).data, r = z.g.getImageData(0, 0, x.w, x.h).data;
        const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        const lum = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
        const dist = (m, n, i) => Math.abs(m[i] - n[i]) + Math.abs(m[i + 1] - n[i + 1]) + Math.abs(m[i + 2] - n[i + 2]);
        const k = x.w / inner.cw, rs = [];
        for (let py = 0; py < x.h; py++) for (let px = 0; px < x.w; px++) {
          const cx = px / k, cy = py / k;
          if (cx >= inner.x && cx < inner.x + inner.w && cy >= inner.y && cy < inner.y + inner.h) continue;
          const i = (py * x.w + px) * 4;
          if (dist(p, q, i) <= 24 || dist(q, r, i) > 24) continue;
          const l1 = lum(p, i), l2 = lum(q, i);
          rs.push((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05));
        }
        if (rs.length < 8 * k * k) return null;
        rs.sort((m, n) => m - n);
        return { changed: rs.length, ratio: +rs[Math.floor(rs.length * 0.75)].toFixed(2) };
      }, [b64(a), b64(b), b64(c), inner, load]);
    },
    // Relative-luminance percentiles of a region (used for text over images, video and canvas).
    async luminance(buf) {
      return page.evaluate(async ([a, load]) => {
        const x = await eval(load)(a);
        const d = x.g.getImageData(0, 0, x.w, x.h).data;
        const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        const ls = [];
        for (let i = 0; i < d.length; i += 4) ls.push(0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]));
        ls.sort((m, n) => m - n);
        const at = (p) => ls[Math.min(ls.length - 1, Math.floor(p * ls.length))];
        return { lo: at(0.05), mid: at(0.5), hi: at(0.95) };
      }, [b64(buf), load]);
    },
    // Gaussian blur for the squint test (UX-VIS-003).
    async blur(buf, px) {
      const out = await page.evaluate(async ([a, px, load]) => {
        const x = await eval(load)(a);
        const c = new OffscreenCanvas(x.w, x.h);
        const g = c.getContext('2d');
        g.filter = `blur(${px}px)`;
        g.drawImage(x.bmp, 0, 0);
        const blob = await c.convertToBlob({ type: 'image/jpeg', quality: 0.8 });
        const bytes = new Uint8Array(await blob.arrayBuffer());
        let s = '';
        for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        return btoa(s);
      }, [b64(buf), px, load]);
      return Buffer.from(out, 'base64');
    },
  };
}

// WCAG 2.x contrast from two relative luminances.
export const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
