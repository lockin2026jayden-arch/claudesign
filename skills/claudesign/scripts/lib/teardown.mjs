// Capture and probe a reference site: frames over time and scroll, the libraries and fonts it ships,
// computed type, canvases, and the 3D, texture and audio files it loads. Read with reference/commands/teardown.md.
// Usage: claudesign teardown <url> [--enter hold|click|key] [--out dir] [--headless]
import fs from 'node:fs';
import path from 'node:path';
import { loadPlaywright, missingPlaywright, launch, toUrl, slugOf, decline } from './browser.mjs';

const ASSET = /\.(glb|gltf|drc|ktx2|basis|hdr|exr|mp3|ogg|wav|m4a|woff2?|mp4|webm|riv|lottie|json)(\?|$)/i;

// Runs in the page.
const PROBE = () => {
  const g = window;
  const pick = (sel) => {
    const el = [...document.querySelectorAll(sel)].find((e) => e.getBoundingClientRect().width > 0);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 80), font: cs.fontFamily, size: cs.fontSize, weight: cs.fontWeight,
      tracking: cs.letterSpacing, leading: cs.lineHeight, color: cs.color, transform: cs.textTransform };
  };
  const canvases = [...document.querySelectorAll('canvas')].map((c) => {
    const type = c.__csContext || null;                     // recorded by the init script, so nothing is created here
    let gl = null;
    if (/webgl/.test(type || '')) { try { const ctx = c.getContext(type); gl = { version: type === 'webgl2' ? 2 : 1, antialias: ctx?.getContextAttributes()?.antialias }; } catch {} }
    const r = c.getBoundingClientRect();
    return { width: c.width, height: c.height, cssWidth: Math.round(r.width), dpr: r.width ? +(c.width / r.width).toFixed(2) : null,
      position: getComputedStyle(c).position, context: type, gl };
  });
  const sheets = [...document.styleSheets];
  let unreadable = 0;
  const rules = (test) => sheets.some((s) => { try { return [...s.cssRules].some(test); } catch { unreadable++; return false; } });
  const bg = (e) => getComputedStyle(e).backgroundColor;
  const clear = (c) => /rgba\(.*,\s*0\)|transparent/.test(c);
  return {
    title: document.title,
    description: document.querySelector('meta[name=description]')?.content || null,
    lang: document.documentElement.lang || null,
    docHeight: document.documentElement.scrollHeight,
    colors: { background: clear(bg(document.body)) ? bg(document.documentElement) : bg(document.body), text: getComputedStyle(document.body).color },
    libraries: {
      three: g.__THREE__ || g.THREE?.REVISION || null,
      gsap: g.gsap?.version || null,
      scrollTrigger: !!g.ScrollTrigger,
      lenis: !!(g.lenis || g.Lenis || document.documentElement.classList.contains('lenis')),
      barba: !!g.barba, howler: !!g.Howler, pixi: !!g.PIXI, babylon: !!g.BABYLON, spline: !!document.querySelector('spline-viewer'),
      next: !!(g.__NEXT_DATA__ || document.getElementById('__next') || g.next), nuxt: !!(g.__NUXT__ || g.$nuxt),
      sveltekit: !!document.querySelector('script[src*="_app/immutable"], [data-sveltekit-preload-data]'),
      astro: !!document.querySelector('astro-island'), webflow: !!document.documentElement.dataset.wfPage, framer: !!document.querySelector('[data-framer-name]'),
    },
    htmlClass: document.documentElement.className.slice(0, 200),
    fonts: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replace(/["']/g, '')} ${f.weight} ${f.style}`))].slice(0, 30),
    type: { h1: pick('h1'), h2: pick('h2'), p: pick('main p, p'), nav: pick('nav a, header a'), button: pick('button, .button, [class*=btn]') },
    canvases,
    customCursor: getComputedStyle(document.body).cursor !== 'auto' || !!document.querySelector('[class*=cursor]'),
    reducedMotionCss: rules((r) => r.conditionText?.includes('prefers-reduced-motion')) || (unreadable ? null : false),
    reducedMotionJs: !!window.__csReducedQuery,
    scrollDrivenCss: rules((r) => /animation-timeline/.test(r.cssText || '')),
    viewTransitions: rules((r) => /view-transition/.test(r.cssText || '')),
    media: { audio: document.querySelectorAll('audio').length, video: document.querySelectorAll('video').length },
    scripts: [...document.scripts].map((s) => s.src).filter(Boolean).slice(0, 40),
  };
};

async function enter(page, how) {
  const { width, height } = page.viewportSize();
  if (how === 'click') await page.mouse.click(width / 2, height / 2);
  else if (how === 'hold') { await page.mouse.move(width / 2, height / 2); await page.mouse.down(); await page.waitForTimeout(3200); await page.mouse.up(); }
  else if (how === 'key') { await page.keyboard.press('Enter'); await page.keyboard.press('Space'); }
}

export async function teardown(target, { enter: how, out, headless = false } = {}) {
  const pw = await loadPlaywright();
  if (!pw) return null;
  const url = toUrl(target);
  const slug = slugOf(url);
  out = out || path.join(process.cwd(), 'claudesign-teardown', slug);
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch(pw, { headless });
  const res = { url, date: new Date().toISOString(), frames: [], assets: [], notes: [] };
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      const mm = window.matchMedia;
      window.matchMedia = function (q) { if (/prefers-reduced-motion/.test(q)) window.__csReducedQuery = true; return mm.call(this, q); };
      HTMLCanvasElement.prototype.getContext = function (type, ...a) { const ctx = orig.call(this, type, ...a); if (ctx && !this.__csContext) this.__csContext = type; return ctx; };
    });
    const assets = new Map();
    page.on('response', async (r) => {
      const u = r.url();
      if (!ASSET.test(u) && !/draco|basis|ktx|meshopt/i.test(u)) return;
      if (/\.json(\?|$)/i.test(u) && !/lottie|anim/i.test(u)) return;
      const len = Number(r.headers()['content-length']) || null;
      assets.set(u, { url: u.slice(0, 200), type: (u.match(ASSET)?.[1] || 'decoder').toLowerCase(), bytes: len, status: r.status() });
    });
    const shot = async (name) => {
      const file = `${slug}-${name}.jpg`;
      await page.screenshot({ path: path.join(out, file), type: 'jpeg', quality: 70 });
      res.frames.push(file);
    };
    const t0 = Date.now();
    try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); }
    catch (e) { res.error = String(e.message || e).slice(0, 300); }
    await page.waitForTimeout(2500);
    await shot('0-load');
    const declined = await decline(page);
    if (declined) res.notes.push(`Declined a consent banner ("${declined}").`);
    if (how) { await enter(page, how); res.notes.push(`Passed the entry gate with --enter ${how}.`); }
    await page.waitForTimeout(6500);
    await shot('1-hero');
    res.probe = await page.evaluate(PROBE).catch((e) => ({ error: String(e).slice(0, 200) }));
    await page.mouse.move(720, 450);
    for (let i = 2; i <= 5; i++) {
      for (let k = 0; k < 6; k++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(120); }
      await page.waitForTimeout(1600);
      await shot(`${i}-scroll`);
    }
    res.scrollY = await page.evaluate(() => scrollY).catch(() => null);
    if (res.scrollY === 0) res.notes.push('The page did not scroll: there may be a gate (try --enter), or scrolling is driven by something other than the wheel.');
    res.assets = [...assets.values()];
    res.ms = Date.now() - t0;
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.join(out, `${slug}.json`), JSON.stringify(res, null, 2));
  return { res, out, slug };
}

const kb = (n) => (n == null ? '?' : n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);

export function summary({ res, out, slug }) {
  const p = res.probe || {};
  const lib = Object.entries(p.libraries || {}).filter(([, v]) => v).map(([k, v]) => (v === true ? k : `${k} ${v}`));
  const t = (x) => (x ? `${x.font.split(',')[0].replace(/["']/g, '')} ${x.size}/${x.leading} weight ${x.weight}, tracking ${x.tracking}` : 'none found');
  const byType = {};
  for (const a of res.assets) (byType[a.type] ||= []).push(a);
  const lines = [
    `# Teardown: ${res.url}`, '', `${res.date.slice(0, 10)} · headful Chrome 1440×900 · files in \`${out}\``, '',
    `**Title:** ${p.title ?? '?'}`, `**Stack:** ${lib.join(', ') || 'no known globals'}`,
    `**Colors at rest:** background ${p.colors?.background}, text ${p.colors?.text}`,
    `**Fonts loaded:** ${(p.fonts || []).join(' · ') || 'none reported'}`,
    `**h1:** ${t(p.type?.h1)}${p.type?.h1 ? ` "${p.type.h1.text}"` : ''}`,
    `**h2:** ${t(p.type?.h2)}`, `**Body:** ${t(p.type?.p)}`, `**Nav:** ${t(p.type?.nav)}`,
    `**Canvases:** ${(p.canvases || []).map((c) => `${c.width}×${c.height} (css ${c.cssWidth}, dpr ${c.dpr}, ${c.position}${c.gl ? `, WebGL${c.gl.version}` : ''})`).join('; ') || 'none'}`,
    `**Motion:** reduced-motion CSS ${p.reducedMotionCss ? 'present' : p.reducedMotionCss === null ? 'unknown (cross-origin sheets)' : 'absent'}, JS check ${p.reducedMotionJs ? 'yes' : 'no'}; scroll-driven CSS ${p.scrollDrivenCss ? 'yes' : 'no'}; view transitions ${p.viewTransitions ? 'yes' : 'no'}; custom cursor ${p.customCursor ? 'likely' : 'no'}`,
    '', '## Assets loaded',
  ];
  if (!res.assets.length) lines.push('None of the tracked kinds (models, textures, HDRIs, audio, video, fonts).');
  for (const [type, list] of Object.entries(byType)) {
    lines.push(`- **${type}** (${list.length}): ${list.slice(0, 6).map((a) => `${a.url.split('/').pop().split('?')[0]} ${kb(a.bytes)}`).join(', ')}${list.length > 6 ? ', …' : ''}`);
  }
  lines.push('', '## Frames', ...res.frames.map((f) => `- ${f}`));
  if (res.notes.length || res.error) lines.push('', '## Notes', ...res.notes.map((n) => `- ${n}`), ...(res.error ? [`- Load error: ${res.error}`] : []));
  lines.push('', '## Not captured',
    '- Interactions that need a person (drag, hold gestures beyond --enter, typing), audio, and anything behind a login.',
    '- Frames are stills: read motion from consecutive frames and say where you are inferring it.',
    '', `Next: read every frame, then write the note described in reference/commands/teardown.md. Take qualities, never the subject, layout, copy or assets.`);
  return lines.join('\n') + '\n';
}

export async function run(args) {
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const how = opt('--enter'), out = opt('--out');
  const headless = args.includes('--headless');
  const target = args.find((a) => !a.startsWith('--'));
  if (!target) { console.log('Usage: claudesign teardown <url> [--enter hold|click|key] [--out dir] [--headless]'); return 1; }
  if (how && !['hold', 'click', 'key'].includes(how)) { console.error('--enter takes hold, click or key'); return 1; }
  const pw = await loadPlaywright();
  if (!pw) return missingPlaywright('teardown');
  let r;
  try { r = await teardown(target, { enter: how, out: out && path.resolve(out), headless }); }
  catch (e) { console.error(`teardown failed: ${String(e.message || e).split('\n')[0]}`); return 1; }
  const md = summary(r);
  fs.writeFileSync(path.join(r.out, `${r.slug}.md`), md);
  console.log(md);
  return r.res.error && !r.res.probe?.title ? 1 : 0;
}
