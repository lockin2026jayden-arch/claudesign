// Measured checks in a real browser. Covers the browser-tier slop rules and the automated half of
// reference/ux/evaluation.md. Everything it can't judge goes in the report's "Not verified" section.
// Usage: claudesign audit <url|file> [--scroll] [--cpu N] [--wait ms] [--out dir] [--json] [--headless]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, missingPlaywright, launch, toUrl, slugOf, imageTools, ratio } from './browser.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const RULES = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'slop-rules.json'), 'utf8')).rules.map((r) => [r.id, r]));
export const VIEWPORTS = [[1440, 900], [834, 1112], [390, 844]];
const FRAME_BUDGET = { median: 16.7, p95: 25 };

// Installed before any page script runs: layout shifts, long tasks, WebGL draw counts, audio contexts,
// and a frame sampler we can start and stop.
const INSTRUMENT = () => {
  const cs = (window.__cs = { shifts: [], long: [], draws: 0, audio: [], frames: null, errors: [] });
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) cs.shifts.push([e.startTime, e.value]); })
      .observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) cs.long.push([e.startTime, e.duration]); })
      .observe({ type: 'longtask', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) cs.lcp = e.startTime; })
      .observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {}
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext].filter(Boolean)) {
    for (const fn of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) {
      const orig = C.prototype[fn];
      if (orig) C.prototype[fn] = function (...a) { cs.draws++; return orig.apply(this, a); };
    }
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) window.AudioContext = class extends AC { constructor(...a) { super(...a); cs.audio.push(this); } };
  cs.startFrames = () => {
    const f = (cs.frames = { t: [], d: [], on: true });
    let last = performance.now(), lastDraws = cs.draws;
    const tick = (now) => { if (!f.on) return; f.t.push(now - last); f.d.push(cs.draws - lastDraws); last = now; lastDraws = cs.draws; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  cs.stopFrames = () => { if (cs.frames) cs.frames.on = false; return cs.frames; };
};

// ---- in-page measurements (each runs inside the page) ----

const PAGE = () => {
  const vis = (el) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const srOnly = (el) => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return (r.width <= 2 && r.height <= 2) || /rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)/.test(s.clip) || s.clipPath === 'inset(50%)';
  };
  const opacity = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
  const label = (el) => {
    const t = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : '';
    const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    const txt = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('alt') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `${t}${id}${cls}${txt ? ` "${txt}"` : ''}`;
  };
  const FOCUSABLE = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]:not([tabindex="-1"]), [role=button], [role=link], [contenteditable=""], [contenteditable=true]';
  return { vis, srOnly, opacity, ownText, label, FOCUSABLE };
};

function inPage(fnBody) {
  // Runs `fnBody(h, arg)` in the page with the PAGE() helpers as `h`.
  return new Function('arg', `const h = (${PAGE.toString()})(); return (${fnBody.toString()})(h, arg);`);
}

const textScan = inPage((h, { done }) => {
  // Text elements whose centre is in the viewport; resolve the background by walking the stack under it.
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 }; };
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const out = [];
  const seen = new Set(done);
  let n = 0;
  // Background stages are usually pointer-events: none, and elementsFromPoint skips those, so a canvas behind
  // the text would be missed and the page background measured instead. Make media hit-testable for the scan.
  const hit = document.createElement('style');
  hit.textContent = 'canvas, video, img, picture, iframe, svg { pointer-events: auto !important; }';
  document.head.append(hit);
  for (const el of document.querySelectorAll('body *')) {
    if (!h.ownText(el) || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION', 'TITLE'].includes(el.tagName) || !h.vis(el) || h.srOnly(el)) continue;
    if (el.closest('[disabled], [aria-disabled=true]')) continue;
    const r = el.getBoundingClientRect();
    const cx = r.left + Math.min(r.width, 40) / 2, cy = r.top + r.height / 2;
    if (cy < 0 || cy >= innerHeight || cx < 0 || cx >= innerWidth) continue;
    const key = el.dataset.csId || (el.dataset.csId = String(Math.random()).slice(2, 10));
    if (seen.has(key)) continue;
    seen.add(key);
    const s = getComputedStyle(el);
    const op = h.opacity(el);
    const size = parseFloat(s.fontSize), weight = +s.fontWeight;
    const item = { id: key, el: h.label(el), size, weight, large: size >= 24 || (size >= 18.66 && weight >= 700), opacity: op,
      inMain: !!el.closest('main, [role=main]') || !document.querySelector('main, [role=main]'), ariaHidden: !!el.closest('[aria-hidden=true]'), rect: [r.left, r.top, r.width, r.height].map(Math.round) };
    if (s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text') continue;   // gradient text: VIS-02, not measurable here
    const fgColor = s.webkitTextFillColor || s.color;                                  // the fill wins over color when set
    const fgA = parse(fgColor)?.a ?? 1;
    if (op * fgA < 0.1 || s.visibility !== 'visible') { item.hidden = true; out.push(item); continue; }
    let bg = { r: 0, g: 0, b: 0, a: 0 }, media = null;
    const layers = [];
    const stack = document.elementsFromPoint(cx, cy);
    const at = stack.indexOf(el);
    // Anything painted above the text with a fill of its own covers it: that is not a contrast question.
    const covered = at > 0 && stack.slice(0, at).some((e) => !el.contains(e) && h.opacity(e) > 0.5 && getComputedStyle(e).visibility === 'visible' && (parse(getComputedStyle(e).backgroundColor)?.a > 0.5 || getComputedStyle(e).backgroundImage !== 'none' || ['CANVAS', 'VIDEO', 'IMG'].includes(e.tagName)));
    if (covered) continue;
    for (const e of at > 0 ? stack.slice(at) : stack) {
      if (e !== el && !e.contains(el) && el.contains(e)) continue;              // children of the text element
      const es = getComputedStyle(e);
      if (['CANVAS', 'VIDEO', 'IMG', 'PICTURE', 'IFRAME'].includes(e.tagName) || e.tagName === 'svg' || es.backgroundImage !== 'none') { media = e.tagName.toLowerCase() + (es.backgroundImage !== 'none' ? ' background-image' : ''); break; }
      const c = parse(es.backgroundColor);
      if (c && c.a > 0) { const eo = h.opacity(e); layers.push({ ...c, a: c.a * eo }); if (c.a * eo >= 0.999) break; }
    }
    if (!media) {
      bg = { r: 255, g: 255, b: 255, a: 1 };                                  // the canvas default under everything
      for (const l of layers.reverse()) bg = over(l, bg);
      const fg = parse(fgColor);
      const text = over({ ...fg, a: fg.a * op }, bg);
      item.textLumFull = lum(over(fg, bg));                                             // as it reads when fully faded in
      item.fg = fgColor; item.bg = `rgb(${Math.round(bg.r)} ${Math.round(bg.g)} ${Math.round(bg.b)})`;
      item.textLum = lum(text); item.bgLum = lum(bg);
    } else {
      const fg = parse(fgColor);
      item.media = media; item.textLum = lum(fg); item.fg = fgColor; item.textAlpha = fg.a * op; item.fgAlpha = fg.a;
    }
    if (++n > 400) break;
    out.push(item);
  }
  hit.remove();
  return out;
});

const targetScan = inPage((h) => {
  const els = [...document.querySelectorAll(h.FOCUSABLE)].filter((e) => h.vis(e) && !h.srOnly(e) && h.opacity(e) > 0.1);
  const rects = els.map((e) => e.getBoundingClientRect());
  const small = [], under44 = [];
  els.forEach((e, i) => {
    const r = rects[i];
    // Inline links inside running text are exempt (WCAG 2.5.8).
    if (e.tagName === 'A' && e.closest('p, li, td, dd, blockquote') && [...e.parentElement.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
    if (r.width < 44 || r.height < 44) under44.push(h.label(e));
    if (r.width >= 24 && r.height >= 24) return;
    // Spacing exception: a 24 px circle centred on the target must not touch another target.
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const crowded = rects.some((o, j) => j !== i && (Math.max(o.left, Math.min(cx, o.right)) - cx) ** 2 + (Math.max(o.top, Math.min(cy, o.bottom)) - cy) ** 2 < 144);
    if (crowded) small.push(`${h.label(e)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  });
  return { total: els.length, small, under44: under44.length };
});

const structureScan = inPage((h) => {
  const heads = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role=heading]')].filter((e) => !e.closest('[hidden], [aria-hidden=true]'));
  const outline = heads.map((e) => ({ level: +(e.getAttribute('aria-level') || e.tagName[1] || 2), text: e.textContent.trim().replace(/\s+/g, ' ').slice(0, 60), visible: h.vis(e) }));
  const skips = [];
  outline.forEach((x, i) => { const prev = i ? outline[i - 1].level : 0; if (x.level > prev + 1) skips.push(`h${prev || '-'} → h${x.level} "${x.text}"`); });
  const first = document.querySelector(h.FOCUSABLE);
  const skip = first && first.tagName === 'A' && /^#./.test(first.getAttribute('href') || '') && !!document.querySelector(first.getAttribute('href'));
  const names = [];
  for (const e of document.querySelectorAll('a[aria-label], button[aria-label], [role=button][aria-label]')) {
    const visible = e.textContent.trim().replace(/\s+/g, ' ').toLowerCase();
    if (/[a-z].*[a-z]/.test(visible) && visible.length > 2 && !e.getAttribute('aria-label').toLowerCase().includes(visible)) names.push(`${h.label(e)} aria-label="${e.getAttribute('aria-label')}"`);
  }
  const media = [...document.querySelectorAll('audio, video')].filter((m) => !m.paused && !m.muted && m.volume > 0 && (m.tagName === 'AUDIO' || m.mozHasAudio || m.webkitAudioDecodedByteCount > 0 || m.audioTracks?.length));
  const controls = [...document.querySelectorAll('a[href], button, [role=button], [role=link]')].filter((e) => h.vis(e) && !e.closest('[aria-hidden=true]')).map((e) => ({
    name: (e.getAttribute('aria-label') || e.textContent || e.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 60),
    href: e.tagName === 'A' ? e.getAttribute('href') : null }));
  return {
    controls,
    lang: document.documentElement.lang || null,
    outline, h1: outline.filter((x) => x.level === 1).length, skips,
    landmarks: { main: !!document.querySelector('main, [role=main]'), nav: !!document.querySelector('nav, [role=navigation]'),
      header: !!document.querySelector('header, [role=banner]'), footer: !!document.querySelector('footer, [role=contentinfo]') },
    skipLink: skip, nameMismatch: names,
    audio: media.map((m) => h.label(m)).concat((window.__cs?.audio || []).filter((c) => c.state === 'running').map(() => 'AudioContext running')),
    canvases: [...document.querySelectorAll('canvas')].filter((c) => h.vis(c)).map((c) => ({ w: c.width, h: c.height, cssW: Math.round(c.getBoundingClientRect().width) })),
    docH: document.documentElement.scrollHeight,
  };
});

const imageScan = inPage((h) => [...document.images].filter((i) => i.complete && i.naturalWidth && h.vis(i)).map((i) => {
  const w = i.getBoundingClientRect().width;
  return { el: h.label(i), natural: i.naturalWidth, rendered: Math.round(w) };
}).filter((x) => x.natural > x.rendered * 4));                   // over 2x what a 2x-density screen needs

const overflowScan = inPage((h) => {
  const vw = document.documentElement.clientWidth;
  const sw = document.documentElement.scrollWidth;
  if (sw <= vw + 1) return null;
  const wide = [...document.querySelectorAll('body *')].filter((e) => h.vis(e) && e.getBoundingClientRect().right > vw + 1)
    .filter((e) => !e.parentElement || e.parentElement.getBoundingClientRect().right <= vw + 1).slice(0, 5).map((e) => `${h.label(e)} to ${Math.round(e.getBoundingClientRect().right)}px`);
  return { scrollWidth: sw, viewport: vw, culprits: wide };
});

const focusSig = inPage((h, el) => {
  const pick = (s) => [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.backgroundColor, s.borderColor, s.color, s.textDecorationLine, s.transform, s.opacity].join('|');
  return [pick(getComputedStyle(el)), pick(getComputedStyle(el, '::before')), pick(getComputedStyle(el, '::after'))].join('§');
});

// ---- the run ----

async function settle(page, url, wait) {
  try { await page.goto(url, { waitUntil: 'load', timeout: 45000 }); }
  catch { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); }
  await page.waitForTimeout(wait);
}

function clsOf(shifts) {
  // Largest session window: shifts less than 1 s apart, window at most 5 s (web-vitals definition).
  let best = 0, cur = 0, start = 0, prev = -Infinity;
  for (const [t, v] of shifts) {
    if (t - prev > 1000 || t - start > 5000) { cur = 0; start = t; }
    cur += v; prev = t; best = Math.max(best, cur);
  }
  return +best.toFixed(3);
}

const stats = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return { n: s.length, median: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), max: +s[s.length - 1].toFixed(1) };
};

async function scrollThrough(page, fn, maxSteps = 30) {
  const { docH, vh } = await page.evaluate(() => ({ docH: document.documentElement.scrollHeight, vh: innerHeight }));
  const steps = Math.min(maxSteps, Math.ceil(docH / (vh * 0.8)));
  for (let i = 0; i <= steps; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(i * vh * 0.8));
    await page.waitForTimeout(450);
    await fn(i);
  }
  return steps;
}

export async function audit(target, { scroll = false, cpu = 1, wait = 2500, out, headless = false } = {}) {
  const pw = await loadPlaywright();
  if (!pw) return null;
  const url = toUrl(target);
  out = out || path.join(process.cwd(), 'claudesign-audit', slugOf(url));
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch(pw, { headless });
  const findings = [];
  const add = (id, detail, extra = {}) => findings.push({ id, title: RULES[id]?.title ?? id, severity: RULES[id]?.severity ?? 'warn', detail, ...extra });
  const m = { url, date: new Date().toISOString(), viewports: {}, errors: [] };

  try {
    // ---------- 1440: the main pass ----------
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await ctx.addInitScript(INSTRUMENT);
    const tools = await imageTools(ctx);
    const page = await ctx.newPage();
    m.pageErrors = [];
    page.on('pageerror', (e) => { const msg = String(e.message || e).slice(0, 200); m.errors.push(msg); m.pageErrors.push(msg); });
    page.on('console', (c) => c.type() === 'error' && m.errors.push(c.text().slice(0, 200)));
    if (cpu > 1) await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
    const t0 = Date.now();
    await settle(page, url, wait);
    const shot = await page.screenshot({ type: 'png' });
    fs.writeFileSync(path.join(out, '1440.png'), shot);
    for (const px of [5, 10]) fs.writeFileSync(path.join(out, `1440-blur${px}.jpg`), await tools.blur(shot, px));

    const load = await page.evaluate(() => ({ shifts: __cs.shifts, long: __cs.long, lcp: __cs.lcp ?? null,
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
      bytes: performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')).reduce((s, e) => s + (e.transferSize || 0), 0) }));
    m.fcp = load.fcp && Math.round(load.fcp);
    m.lcp = load.lcp && Math.round(load.lcp);
    m.transfer = { 1440: load.bytes };
    m.cls = clsOf(load.shifts);
    m.longTasks = load.long.length;
    m.longestTask = Math.round(Math.max(0, ...load.long.map((l) => l[1])));
    if (m.cls > 0.1) add('QUAL-12', `CLS ${m.cls} during load (budget < 0.1)`);
    if (m.longTasks > 2) add('CINE-21', `${m.longTasks} long tasks during load, longest ${m.longestTask} ms (budget: 2 or fewer)`);

    m.structure = await page.evaluate(structureScan);
    const st = m.structure;
    if (st.h1 !== 1) add('QUAL-05', `${st.h1} h1 elements (expected 1)`);
    for (const s of st.skips) add('QUAL-05', `heading level skipped: ${s}`);
    if (!st.landmarks.main) add('QUAL-07', 'no main landmark');
    for (const n of st.nameMismatch) add('UX-A11Y-010', `accessible name does not contain the visible label: ${n}`, { title: 'Accessible name hides the visible label' });
    for (const a of st.audio) add('CINE-07', `audio playing without a gesture: ${a}`);

    // Idle frames at the top: is anything drawing, and how heavy is a frame?
    await page.evaluate(() => __cs.startFrames());
    await page.waitForTimeout(1500);
    const idle = await page.evaluate(() => __cs.stopFrames());
    m.idleFrames = stats(idle.t);
    m.drawsPerFrame = stats(idle.d.filter((d) => d > 0));
    m.renderer = await page.evaluate(() => {
      const r = window.__claudesign?.renderer?.info;
      return r ? { calls: r.render?.calls, triangles: r.render?.triangles, geometries: r.memory?.geometries, textures: r.memory?.textures } : null;
    });

    // Contrast and hidden-at-rest, one screen at a time from top to bottom. Text is measured where it is found
    // (moving the scroll position would change a scroll-driven scene), and anything not fully opaque is
    // measured again at every step, keeping its best reading: a fade is judged where it lands, not mid-way,
    // while text that is faint everywhere still fails.
    const best = new Map(), settled = new Set(), shown = new Set(), hiddenSeen = new Map(), range = new Map();
    let firstHidden = 0, step = 0, sampled = 0;
    const sample = async (t) => {
      const box = await page.evaluate((id) => {
        const el = document.querySelector(`[data-cs-id="${id}"]`);
        if (!el) return null;
        el.dataset.csColor = el.style.color;
        for (const [k, v] of [['color', 'transparent'], ['-webkit-text-fill-color', 'transparent'], ['text-shadow', 'none']]) el.style.setProperty(k, v, 'important');
        // The glyphs' own box, not the element's: padding and rounded corners are not behind any text.
        const range = document.createRange();
        range.selectNodeContents(el);
        const r = range.getBoundingClientRect().width ? range.getBoundingClientRect() : el.getBoundingClientRect();
        const x = Math.max(0, r.left), y = Math.max(0, r.top);
        return { x, y, width: Math.min(r.right, innerWidth) - x, height: Math.min(r.bottom, innerHeight) - y };
      }, t.id);
      if (!box || box.width < 2 || box.height < 2) return null;
      const crop = await page.screenshot({ type: 'png', clip: box, animations: 'disabled' }).catch(() => null);
      await page.evaluate((id) => { const el = document.querySelector(`[data-cs-id="${id}"]`); for (const k of ['-webkit-text-fill-color', 'text-shadow']) el.style.removeProperty(k); el.style.color = el.dataset.csColor || ''; }, t.id);
      if (!crop) return null;
      const L = await tools.luminance(crop);
      // Worst case across the background range; the text's alpha blends it toward the background.
      const a = t.textAlpha ?? 1;
      t.bgRange = [L.lo, L.hi];
      t.sampled = true;
      return Math.min(ratio(a * t.textLum + (1 - a) * L.lo, L.lo), ratio(a * t.textLum + (1 - a) * L.hi, L.hi));
    };
    await scrollThrough(page, async () => {
      const items = await page.evaluate(textScan, { done: [...settled] });
      for (const it of items) {
        if (it.hidden) { if (!hiddenSeen.has(it.id)) hiddenSeen.set(it.id, it); if (step === 0 && it.inMain && !it.ariaHidden) firstHidden++; continue; }
        shown.add(it.id);
        if (it.media) { if (sampled >= 60) continue; it.ratio = await sample(it); if (it.ratio == null) continue; sampled++; }
        else it.ratio = ratio(it.textLum, it.bgLum);
        const r = (range.get(it.id) || [1, 0]);
        range.set(it.id, [Math.min(r[0], it.opacity), Math.max(r[1], it.opacity)]);
        const prev = best.get(it.id);
        if (!prev || it.ratio > prev.ratio) best.set(it.id, it);
        if (it.opacity >= 0.95) settled.add(it.id);
      }
      step++;
    });
    const texts = [...best.values()];
    // Opacity that changed between scroll positions is a fade: judge it where it lands (full opacity), since
    // the steps may never hit its peak. Opacity that never changed is the design, and is judged as measured.
    for (const t of texts) {
      const [lo, hi] = range.get(t.id);
      if (hi - lo > 0.05 && t.opacity < 0.95) {
        t.faded = true;
        if (t.textLumFull != null) t.ratio = ratio(t.textLumFull, t.bgLum);
        else if (t.bgRange) { const a = t.fgAlpha ?? 1; t.ratio = Math.min(...t.bgRange.map((L) => ratio(a * t.textLum + (1 - a) * L, L))); }
      }
    }
    m.contrast = { checked: texts.filter((t) => t.ratio).length, sampledOverMedia: sampled };
    const fails = texts.filter((t) => t.ratio && t.ratio < (t.large ? 3 : 4.5) && !t.ariaHidden);
    for (const t of fails.slice(0, 25)) add('COLOR-10', `${t.el}: ${t.ratio.toFixed(2)}:1, needs ${t.large ? 3 : 4.5}:1${t.sampled ? ` (sampled over ${t.media})` : ` (${t.fg} on ${t.bg})`}`);
    if (fails.length > 25) add('COLOR-10', `and ${fails.length - 25} more`);
    m.contrast.failures = fails.length;
    const small = texts.filter((t) => !t.hidden && t.size < 12 && !t.ariaHidden);
    for (const t of small.slice(0, 10)) add('TYPE-10', `${t.el}: ${t.size}px`);
    m.smallText = small.length;

    // Content no scroll position ever showed (UX-MOT-009).
    const never = [...hiddenSeen.values()].filter((t) => !shown.has(t.id) && t.inMain && !t.ariaHidden);
    for (const t of never.slice(0, 12)) add('QUAL-11', `${t.el} stayed hidden at every scroll position`);
    m.hiddenAtRest = { firstScreen: firstHidden, never: never.length };

    // Offscreen rendering: with every canvas out of view, does WebGL keep drawing?
    if (st.canvases.length) {
      const away = await page.evaluate(() => {
        const fixed = (c) => { for (let e = c; e; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true; return false; };
        const cs = [...document.querySelectorAll('canvas')];
        // A fixed stage never scrolls away; it is "offscreen" once the page has faded it out, usually at the end.
        if (cs.some(fixed)) { window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); return true; }
        const bottom = Math.max(...cs.map((c) => c.getBoundingClientRect().bottom + scrollY));
        const top = Math.min(...cs.map((c) => c.getBoundingClientRect().top + scrollY));
        const y = bottom + 50 < document.documentElement.scrollHeight - innerHeight ? bottom + 50 : null;
        if (y !== null) { window.scrollTo({ top: y, behavior: 'instant' }); return true; }
        if (top > innerHeight) { window.scrollTo({ top: 0, behavior: 'instant' }); return true; }
        return false;
      });
      if (away) {
        await page.waitForTimeout(1200);
        // Visible: in the viewport and not faded out (opacity along the ancestors, visibility, display).
        const visible = await page.evaluate(() => [...document.querySelectorAll('canvas')].some((c) => {
          const r = c.getBoundingClientRect();
          if (!(r.bottom > 0 && r.top < innerHeight && r.width > 0)) return false;
          if (getComputedStyle(c).visibility !== 'visible') return false;
          let o = 1;
          for (let e = c; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none') return false; o *= +s.opacity; }
          return o > 0.05;
        }));
        if (!visible) {
          const d0 = await page.evaluate(() => __cs.draws);
          await page.waitForTimeout(1000);
          const d1 = await page.evaluate(() => __cs.draws);
          m.offscreenDrawsPerSec = d1 - d0;
          if (d1 - d0 > 10) add('CINE-20', `WebGL issued ${d1 - d0} draw calls in 1 s with every canvas scrolled out of view`);
        }
      }
    }

    // Keyboard focus: tab through, compare each element's focused style with its resting style.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.mouse.move(1, 1);
    const handles = await page.$$(':is(a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]:not([tabindex="-1"]))');
    const rest = new Map();
    for (const hd of handles.slice(0, 200)) rest.set(await hd.evaluate((e) => e.dataset.csF || (e.dataset.csF = String(Math.random()).slice(2, 9))), await hd.evaluate(focusSig));
    await page.evaluate(() => document.activeElement?.blur());
    const noRing = [], obscured = [], weakRing = [];
    let tabbed = 0, ringsMeasured = 0;
    const visited = new Set();
    for (let i = 0; i < Math.min(60, handles.length + 5); i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(60);
      const look = () => page.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return null;
        const r = e.getBoundingClientRect();
        const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
        return { key: e.dataset.csF || null, label: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ` "${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30)}"`,
          covered: !!top && top !== e && !e.contains(top) && !top.contains(e), inView: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth, w: r.width };
      });
      let info = await look();
      // A site may scroll or fly the camera to the focused element: give it time before calling it obscured.
      for (let k = 0; k < 4 && info && (info.covered || !info.inView); k++) { await page.waitForTimeout(200); info = await look(); }
      if (!info || !info.key || visited.has(info.key)) { if (info?.key && visited.has(info.key)) break; continue; }
      visited.add(info.key);
      tabbed++;
      const now = await page.evaluate(focusSig, await page.evaluateHandle(() => document.activeElement));
      if (rest.has(info.key) && rest.get(info.key) === now) noRing.push(info.label);
      if (info.covered || !info.inView) obscured.push(info.label);
      else if (ringsMeasured < 30) {
        // Ring contrast: shoot the element and an 8px band around it focused, then unfocused twice.
        const box = await page.evaluate(() => {
          const r = document.activeElement.getBoundingClientRect();
          const x = Math.max(0, Math.floor(r.left - 8)), y = Math.max(0, Math.floor(r.top - 8));
          const w = Math.min(innerWidth, Math.ceil(r.right + 8)) - x, h = Math.min(innerHeight, Math.ceil(r.bottom + 8)) - y;
          return { clip: { x, y, width: w, height: h }, inner: { x: r.left - x, y: r.top - y, w: r.width, h: r.height, cw: w } };
        });
        if (box.clip.width > 4 && box.clip.height > 4) {
          const on = await page.screenshot({ clip: box.clip });
          await page.evaluate(() => { window.__csFocus = document.activeElement; document.activeElement.blur(); });
          await page.waitForTimeout(250);
          const off = await page.screenshot({ clip: box.clip });
          await page.waitForTimeout(120);
          const off2 = await page.screenshot({ clip: box.clip });
          await page.evaluate(() => window.__csFocus?.focus({ preventScroll: true }));
          const fc = await tools.focusContrast(on, off, off2, box.inner);
          ringsMeasured++;
          if (fc && fc.ratio < 3) weakRing.push(`${info.label} (${fc.ratio}:1)`);
        }
      }
    }
    m.focus = { tabbed, noVisibleChange: noRing.length, obscured: obscured.length, ringsMeasured, weakRing: weakRing.length };
    for (const l of noRing.slice(0, 12)) add('QUAL-10', `${l} looks the same focused and unfocused`);
    for (const l of weakRing.slice(0, 12)) add('UX-A11Y-003', `${l}: the focus ring changes its pixels by under 3:1`, { title: 'Weak focus ring', severity: 'error' });
    for (const l of obscured.slice(0, 6)) add('UX-A11Y-007', `${l} is covered or out of view when focused`, { title: 'Focus obscured' });
    if (!st.skipLink && tabbed > 8) add('UX-A11Y-007', 'no skip link: the first focusable element is not a link to the main content', { title: 'No skip link' });

    m.targets = { 1440: await page.evaluate(targetScan) };
    const big = await page.evaluate(imageScan);
    for (const b of big.slice(0, 8)) add('IMG-10', `${b.el}: ${b.natural}px wide, shown at ${b.rendered}px`);

    // Frame times while scrolling (or idle, without --scroll).
    if (scroll) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(600);
      await page.mouse.move(720, 450);
      await page.evaluate(() => __cs.startFrames());
      const { docH } = st;
      const steps = Math.min(60, Math.ceil(docH / 300));
      for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(90); }
      await page.waitForTimeout(800);
      const f = await page.evaluate(() => __cs.stopFrames());
      m.scrollFrames = stats(f.t);
      m.scrollDrawsPerFrame = stats(f.d.filter((d) => d > 0));
      const budget = cpu > 1 ? { median: 33, p95: 50 } : FRAME_BUDGET;
      if (m.scrollFrames && (m.scrollFrames.median > budget.median || m.scrollFrames.p95 > budget.p95))
        add('CINE-21', `frame time while scrolling: median ${m.scrollFrames.median} ms, p95 ${m.scrollFrames.p95} ms (budget ${budget.median} / ${budget.p95} ms${cpu > 1 ? `, CPU ${cpu}x slower` : ''})`);
      // Frames per beat, for reading the choreography.
      const { docH: h2, vh } = await page.evaluate(() => ({ docH: document.documentElement.scrollHeight, vh: innerHeight }));
      for (let i = 0; i <= 5; i++) {
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round((h2 - vh) * i / 5));
        await page.waitForTimeout(900);
        fs.writeFileSync(path.join(out, `scroll-${i * 20}.jpg`), await page.screenshot({ type: 'jpeg', quality: 70 }));
      }
    }
    m.viewports[1440] = { width: 1440, height: 900, ms: Date.now() - t0 };
    await ctx.close();

    // ---------- 834 and 390: screenshots, targets, overflow, images ----------
    for (const [w, hgt] of VIEWPORTS.slice(1)) {
      const c = await browser.newContext({ viewport: { width: w, height: hgt }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 900 });
      const p = await c.newPage();
      await settle(p, url, wait);
      fs.writeFileSync(path.join(out, `${w}.png`), await p.screenshot({ type: 'png' }));
      m.transfer[w] = await p.evaluate(() => performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')).reduce((s, e) => s + (e.transferSize || 0), 0));
      const ov = await p.evaluate(overflowScan);
      if (ov) add('LAYOUT-10', `scrolls sideways at ${w}px (content ${ov.scrollWidth}px): ${ov.culprits.join('; ')}`);
      m.targets[w] = await p.evaluate(targetScan);
      if (w === 390) {
        await p.setViewportSize({ width: 320, height: 700 });
        await p.waitForTimeout(500);
        const ov320 = await p.evaluate(overflowScan);
        m.reflow320 = !ov320;
        if (ov320 && !ov) add('LAYOUT-10', `scrolls sideways at 320px (content ${ov320.scrollWidth}px): ${ov320.culprits.join('; ')}`);
        for (const b of (await p.evaluate(imageScan)).slice(0, 5)) add('IMG-10', `${b.el}: ${b.natural}px wide, shown at ${b.rendered}px on a phone`);
      }
      m.viewports[w] = { width: w, height: hgt };
      await c.close();
    }

    const smallAt = new Map();
    for (const [w, t] of Object.entries(m.targets)) for (const s of t.small) smallAt.set(s, [...(smallAt.get(s) || []), w]);
    for (const [s, ws] of [...smallAt].slice(0, 12)) add('LAYOUT-11', `${s} at ${ws.sort((a, b) => b - a).join(', ')}`);

    // ---------- reduced motion ----------
    const rc = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await rc.addInitScript(INSTRUMENT);
    const rtools = await imageTools(rc);
    const rp = await rc.newPage();
    await settle(rp, url, wait);
    const a = await rp.screenshot({ type: 'png' });
    fs.writeFileSync(path.join(out, '1440-reduced.png'), a);
    await rp.waitForTimeout(1500);
    const b = await rp.screenshot({ type: 'png' });
    const moving = await rtools.diff(a, b);
    const loops = await rp.evaluate(() => document.getAnimations().filter((x) => x.playState === 'running' && x.effect?.getTiming().iterations === Infinity)
      .map((x) => (x.effect.target?.tagName?.toLowerCase() || '?') + (x.animationName ? ` ${x.animationName}` : '')).slice(0, 6));
    const rHidden = (await rp.evaluate(textScan, { done: [] })).filter((t) => t.hidden && t.inMain && !t.ariaHidden);
    m.reduced = { changedPixels: +(moving * 100).toFixed(2), infiniteAnimations: loops, hiddenFirstScreen: rHidden.length, renders: true };
    if (moving > 0.005 || loops.length) add('MOTION-10', `with reduced motion, ${(moving * 100).toFixed(1)}% of the first screen changed in 1.5 s${loops.length ? `; infinite animations: ${loops.join(', ')}` : ''}`);
    for (const t of rHidden.slice(0, 6)) add('QUAL-11', `${t.el} is hidden in the first screen with reduced motion on`);
    await rc.close();
  } finally {
    await browser.close();
  }

  for (const e of [...new Set(m.pageErrors || [])].slice(0, 5)) findings.push({ id: 'JS-ERROR', title: 'Uncaught script error', severity: 'error', detail: e });
  m.findings = findings;
  fs.writeFileSync(path.join(out, 'audit.json'), JSON.stringify(m, null, 2));
  fs.writeFileSync(path.join(out, 'audit.md'), report(m, out, { scroll, cpu }));
  return { m, out };
}

const yes = (b) => (b ? 'pass' : 'fail');

export function report(m, out, { scroll, cpu }) {
  const t = m.targets || {};
  const lines = [
    `# Audit: ${m.url}`, '', `${m.date.slice(0, 10)} · headful Chrome · CPU ${cpu > 1 ? `${cpu}x slower` : 'unthrottled'} · files in \`${out}\``, '',
    '## Measured', '| Check | Result | Threshold | Status |', '|---|---|---|---|',
    `| Text contrast failures | ${m.contrast.failures} of ${m.contrast.checked} text elements (${m.contrast.sampledOverMedia} sampled over images, video or canvas) | 0 | ${yes(!m.contrast.failures)} |`,
    `| Text under 12px | ${m.smallText} | 0 | ${yes(!m.smallText)} |`,
    `| Targets under 24px, not spaced | ${[1440, 834, 390].map((w) => `${t[w]?.small.length ?? '?'} at ${w}`).join(', ')} | 0 | ${yes([1440, 834, 390].every((w) => !t[w]?.small.length))} |`,
    `| Targets under 44px on a phone | ${t[390]?.under44 ?? '?'} of ${t[390]?.total ?? '?'} | report | info |`,
    `| Focus visible on all interactive | ${m.focus.tabbed - m.focus.noVisibleChange} of ${m.focus.tabbed} change when focused; ${m.focus.obscured} covered | all | ${yes(!m.focus.noVisibleChange && !m.focus.obscured)} |`,
    `| Focus ring contrast | ${m.focus.weakRing} of ${m.focus.ringsMeasured} measured under 3:1 | 3:1 | ${yes(!m.focus.weakRing)} |`,
    `| Heading order | ${m.structure.h1} h1, ${m.structure.skips.length} skipped levels | one h1, no skips | ${yes(m.structure.h1 === 1 && !m.structure.skips.length)} |`,
    `| Landmarks | ${Object.entries(m.structure.landmarks).filter(([, v]) => v).map(([k]) => k).join(', ') || 'none'}; skip link ${m.structure.skipLink ? 'yes' : 'no'} | main present | ${yes(m.structure.landmarks.main)} |`,
    `| CLS | ${m.cls} | < 0.1 | ${yes(m.cls < 0.1)} |`,
    `| First / largest contentful paint | ${m.fcp ?? '?'} ms / ${m.lcp ?? '?'} ms${cpu > 1 ? ` (CPU ${cpu}x slower)` : ''} | LCP ≤ 2500 ms | ${m.lcp == null ? 'n/a' : m.lcp <= 2500 ? 'pass' : 'fail'} |`,
    `| Transferred per viewport | ${[1440, 834, 390].map((w) => `${w}: ${m.transfer?.[w] ? (m.transfer[w] / 1e6).toFixed(2) + ' MB' : 'n/a'}`).join(', ')} | mobile within budget | info |`,
    `| Long tasks over 50 ms during load | ${m.longTasks} (longest ${m.longestTask} ms) | ≤ 2 | ${yes(m.longTasks <= 2)} |`,
    scroll ? `| Frame time while scrolling | median ${m.scrollFrames?.median ?? '?'} ms, p95 ${m.scrollFrames?.p95 ?? '?'} ms | ≤ ${cpu > 1 ? 33 : 16.7} / ${cpu > 1 ? 50 : 25} ms | ${m.findings.some((f) => f.id === 'CINE-21' && /scrolling/.test(f.detail)) ? 'fail' : 'pass'} |`
      : `| Frame time at rest | median ${m.idleFrames?.median ?? '?'} ms (run with --scroll for the scroll pass) | ≤ 16.7 ms | info |`,
    `| WebGL draw calls per frame | ${m.drawsPerFrame ? `median ${m.drawsPerFrame.median}, peak ${m.drawsPerFrame.max}` : 'none at rest'}${m.renderer ? `; renderer.info: ${m.renderer.calls} calls, ${m.renderer.triangles} triangles, ${m.renderer.textures} textures` : ''} | ≤ 150 desktop | ${!m.drawsPerFrame || m.drawsPerFrame.max <= 150 ? 'pass' : 'fail'} |`,
    `| Draws while canvas offscreen | ${m.offscreenDrawsPerSec ?? 'n/a'}${m.offscreenDrawsPerSec !== undefined ? ' per second' : ''} | 0 | ${m.offscreenDrawsPerSec > 10 ? 'fail' : m.offscreenDrawsPerSec === undefined ? 'n/a' : 'pass'} |`,
    `| Content hidden at rest | ${m.hiddenAtRest.never} never shown at any scroll position (${m.hiddenAtRest.firstScreen} hidden in the first screen, waiting on scroll) | 0 never shown | ${yes(!m.hiddenAtRest.never)} |`,
    `| Reduced-motion tier | ${m.reduced.changedPixels}% of the screen changes at rest; ${m.reduced.infiniteAnimations.length} infinite animations; ${m.reduced.hiddenFirstScreen} hidden | renders, still | ${yes(m.reduced.changedPixels <= 0.5 && !m.reduced.infiniteAnimations.length && !m.reduced.hiddenFirstScreen)} |`,
    `| Reflow at 320px | ${m.reflow320 ? 'no sideways scroll' : 'scrolls sideways'} | no sideways scroll | ${yes(m.reflow320)} |`,
    `| Autoplaying audio | ${m.structure.audio.length || 'none'} | none | ${yes(!m.structure.audio.length)} |`,
    `| Console errors | ${m.errors.length} | 0 | ${m.errors.length ? 'look' : 'pass'} |`,
    `| Viewports captured | 1440 · 834 · 390, plus 1440 reduced motion and blurred 5px / 10px | | |`,
    '', '## Findings',
  ];
  if (!m.findings.length) lines.push('None from the measured checks.');
  for (const f of m.findings) lines.push(`- **${f.id}** (${f.severity}) ${f.title}: ${f.detail}`);
  if (m.errors.length) { lines.push('', '## Console errors'); for (const e of [...new Set(m.errors)].slice(0, 10)) lines.push(`- ${e.replace(/\n/g, ' ')}`); }
  const byName = new Map();
  for (const c of m.structure.controls) if (c.href) byName.set(c.name.toLowerCase(), new Set([...(byName.get(c.name.toLowerCase()) || []), c.href]));
  lines.push('', '## Links and buttons', 'Read each name on its own: does it say where it goes or what it does (`UX-COPY-004`)?');
  for (const c of m.structure.controls.slice(0, 60)) {
    const clash = c.href && byName.get(c.name.toLowerCase()).size > 1;
    lines.push(`- ${c.href ? 'link' : 'button'} "${c.name || '(no name)'}"${c.href ? ` → ${c.href}` : ''}${clash ? ' (same name, different destinations)' : ''}`);
  }
  if (m.structure.controls.length > 60) lines.push(`- and ${m.structure.controls.length - 60} more`);
  lines.push('', '## Heading outline');
  for (const o of m.structure.outline.slice(0, 40)) lines.push(`${'  '.repeat(Math.max(0, o.level - 1))}- h${o.level} ${o.text}${o.visible ? '' : ' (not visible)'}`);
  lines.push('', '## Not verified',
    '- Whether alt text, labels and link text are meaningful, and whether focus order makes sense: read them.',
    '- Contrast over images, video and canvas is sampled from one frame per element; moving backgrounds can be worse.',
    '- Parallax and scroll-linked motion under reduced motion are not measured; only motion at rest is.',
    '- Hidden-tab rendering, real devices, real assistive technology and real users: none of these were used.',
    '- Look at every screenshot. Measurements catch defects, not composition.');
  return lines.join('\n') + '\n';
}

export async function run(args) {
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const cpu = Number(opt('--cpu') || 1), wait = Number(opt('--wait') || 2500), out = opt('--out');
  const flags = new Set(args.filter((a) => a.startsWith('--')));
  const target = args.find((a) => !a.startsWith('--'));
  if (!target) { console.log('Usage: claudesign audit <url|file> [--scroll] [--cpu N] [--wait ms] [--out dir] [--json] [--headless]'); return 1; }
  const pw = await loadPlaywright();
  if (!pw) return missingPlaywright('audit');
  let res;
  try { res = await audit(target, { scroll: flags.has('--scroll'), cpu, wait, out: out && path.resolve(out), headless: flags.has('--headless') }); }
  catch (e) { console.error(`audit failed: ${String(e.message || e).split('\n')[0]}`); return 1; }
  if (flags.has('--json')) console.log(JSON.stringify(res.m, null, 2));
  else console.log(fs.readFileSync(path.join(res.out, 'audit.md'), 'utf8'));
  return res.m.findings.some((f) => f.severity === 'error') ? 1 : 0;
}
