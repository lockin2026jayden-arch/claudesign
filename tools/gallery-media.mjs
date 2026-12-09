// Regenerates the gallery's media from the live demos.
//   node tools/gallery-media.mjs thumbs [id,id]   → examples/thumbs/<id>.jpg, 640×400, dark theme, under 40 KB
//   node tools/gallery-media.mjs gifs [id,id]     → examples/gifs/<id>.gif, about 4 s, driven the way a visitor would use it
// Needs playwright-core (see `claudesign audit` for the one-line install), installed Chrome, and ffmpeg on PATH
// (or FFMPEG=/path/to/ffmpeg). Runs headful: headless Chrome throttles requestAnimationFrame.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { loadPlaywright, missingPlaywright, launch } from '../skills/claudesign/scripts/lib/browser.mjs';

const [mode, only] = process.argv.slice(2);
if (!['thumbs', 'gifs'].includes(mode)) { console.error('Usage: node tools/gallery-media.mjs <thumbs|gifs> [id,id]'); process.exit(1); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXAMPLES = path.join(ROOT, 'examples');
const FF = process.env.FFMPEG || 'ffmpeg';
const pw = await loadPlaywright();
if (!pw) process.exit(missingPlaywright('gallery-media'));

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((q, s) => {
  const p = path.join(EXAMPLES, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(EXAMPLES)) { s.writeHead(403); s.end(); return; }
  fs.readFile(p, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); s.end(b); });
}).listen(0);
const effects = JSON.parse(fs.readFileSync(path.join(ROOT, 'skills/claudesign/data/effects.json'), 'utf8')).effects
  .filter((x) => !only || only.split(',').includes(x.id));
const urlOf = (e) => `http://localhost:${srv.address().port}/${e.demo.replace(/^examples\//, '')}`;
const ff = (args) => execFileSync(FF, ['-loglevel', 'error', '-y', ...args]);

const browser = await launch(pw);
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });

// ---------- thumbs: one settled frame, framed where the effect is visible ----------
const settle = { 'loader-to-landing': 5000, 'agentic-build': 6000, 'kinetic-typography': 3500, 'particles-to-text': 4000 };
const scrollShare = { 'motion-cues': .3, 'natural-fade': .25, 'product-flip': .3, 'shape-morph': .3, 'slide-to-top': .3, 'spiral-gallery': .3, 'zoom-through': .3, 'components-rise': .45 };
const clickFirst = { 'hyperspace-tunnel': ['a.jump', 900] };   // visitor-triggered effects: capture mid-move

// ---------- gifs: a recipe per demo; the default scrolls the page with the wheel, so smooth scrolling behaves ----------
const wheel = async (p, ms, share = 1) => {
  const total = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const steps = Math.round(ms / 50), dy = (total * share) / steps;
  for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, dy); await p.waitForTimeout(50); }
};
const glide = async (p, pts, ms) => { for (const [x, y] of pts) await p.mouse.move(x, y, { steps: Math.max(4, Math.round(ms / pts.length / 16)) }); };
const drag = async (p, a, b, rest) => { await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(...b, { steps: 20 }); await p.mouse.up(); await p.waitForTimeout(rest); };
const fromLoad = (ms) => ({ fromLoad: true, run: (p) => p.waitForTimeout(ms) });
const idle = (ms) => ({ run: (p) => p.waitForTimeout(ms) });
const recipes = {
  'agentic-build': fromLoad(5500), 'loader-to-landing': fromLoad(5000), 'kinetic-typography': fromLoad(3800),
  'particles-to-text': fromLoad(4200), 'headline-reveal': fromLoad(3000),
  'count-up': { run: async (p) => { await wheel(p, 1800, .6); await p.waitForTimeout(2200); } },
  'filmstrip-marquee': idle(4000), 'saturn-rings': idle(4000),
  'bloom-cards': { run: (p) => glide(p, [[200, 450], [450, 430], [650, 470], [880, 430], [1100, 460], [640, 420]], 4000) },
  'liquid-cursor-reveal': { run: (p) => glide(p, [[300, 300], [520, 420], [760, 360], [900, 520], [640, 400], [420, 300]], 4200) },
  'particle-disintegration': { run: async (p) => { await glide(p, [[500, 380], [700, 420], [800, 360]], 1500); await wheel(p, 3000, .7); } },
  'click-momentum': { run: async (p) => { await p.mouse.move(900, 400); await p.mouse.down(); await p.mouse.move(400, 400, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(1600);
    await p.mouse.move(400, 420); await p.mouse.down(); await p.mouse.move(950, 420, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(1600); } },
  'drag-to-explore': { run: async (p) => { await drag(p, [800, 450], [450, 300], 1400); await drag(p, [500, 300], [850, 520], 1400); } },
  'hyperspace-tunnel': { run: async (p) => { await p.waitForTimeout(300); await p.click('a.jump'); await p.waitForTimeout(2600); } },
  'vertical-blinds': { run: async (p) => { await p.waitForTimeout(400); await p.click('a[href="#about"]'); await p.waitForTimeout(2200); await p.click('a[href="#work"]'); await p.waitForTimeout(1800); } },
  'page-flythrough': { run: async (p) => { const l = p.locator('a[href^="#"]:not(.skip)'); const n = await l.count(); await p.waitForTimeout(400);
    await l.nth(Math.min(1, n - 1)).click(); await p.waitForTimeout(2600); await l.nth(Math.min(2, n - 1)).click(); await p.waitForTimeout(2200); } },
  'dynamic-grid': { run: async (p) => { for (const f of ['identity', 'web', 'all']) { await p.click(`[data-f="${f}"]`); await p.waitForTimeout(1300); } } },
};
const scrollThrough = { run: async (p) => { await p.mouse.move(640, 400); await wheel(p, 4500); await p.waitForTimeout(800); } };

const outDir = path.join(EXAMPLES, mode);
fs.mkdirSync(outDir, { recursive: true });
for (const e of effects) {
  const page = await ctx.newPage();
  if (mode === 'thumbs') {
    await page.goto(urlOf(e), { waitUntil: 'load' });
    await page.waitForTimeout(settle[e.id] ?? 3000);
    if (clickFirst[e.id]) { await page.click(clickFirst[e.id][0]); await page.waitForTimeout(clickFirst[e.id][1]); }
    if (scrollShare[e.id]) { await page.evaluate((f) => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * f, behavior: 'instant' }), scrollShare[e.id]); await page.waitForTimeout(2500); }
    const png = path.join(os.tmpdir(), `claudesign-${e.id}.png`), jpg = path.join(outDir, `${e.id}.jpg`);
    await page.screenshot({ path: png });
    for (const q of [5, 7, 9, 12]) { ff(['-i', png, '-vf', 'scale=640:400:flags=lanczos', '-q:v', String(q), jpg]); if (fs.statSync(jpg).size < 38 * 1024) break; }
    fs.rmSync(png);
    console.log(e.id, (fs.statSync(jpg).size / 1024).toFixed(0), 'KB');
  } else {
    const rec = recipes[e.id] ?? scrollThrough;
    const cdp = await ctx.newCDPSession(page);
    const frames = [];
    cdp.on('Page.screencastFrame', (f) => { frames.push({ data: f.data, t: f.metadata.timestamp }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    const start = () => cdp.send('Page.startScreencast', { format: 'jpeg', quality: 85, maxWidth: 1280, maxHeight: 800 });
    if (rec.fromLoad) { await start(); await page.goto(urlOf(e), { waitUntil: 'load' }); }
    else { await page.goto(urlOf(e), { waitUntil: 'load' }); await page.waitForTimeout(2500); await start(); }
    const t0 = Date.now() / 1000;
    await rec.run(page);
    const t1 = Date.now() / 1000;
    await cdp.send('Page.stopScreencast');
    // Frames arrive only when the screen changes: keep their real durations, then resample.
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `claudesign-${e.id}-`));
    const kept = frames.filter((f) => f.t >= t0 - 0.5);
    let list = '';
    kept.forEach((f, i) => {
      fs.writeFileSync(path.join(dir, `${i}.jpg`), Buffer.from(f.data, 'base64'));
      list += `file '${i}.jpg'\nduration ${Math.max(0.01, (kept[i + 1]?.t ?? t1) - f.t).toFixed(3)}\n`;
    });
    list += `file '${kept.length - 1}.jpg'\n`;
    fs.writeFileSync(path.join(dir, 'list.txt'), list);
    const gif = path.join(outDir, `${e.id}.gif`);
    // The best setting that fits 450 KB: noisy clips (star fields, particles) step down.
    for (const [w, fps, colors] of [[480, 15, 96], [480, 12, 64], [400, 12, 64], [400, 10, 48], [360, 10, 32], [320, 8, 24]]) {
      ff(['-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf',
        `fps=${fps},scale=${w}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=${colors}:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`,
        '-loop', '0', gif]);
      if (fs.statSync(gif).size <= 450 * 1024) break;
    }
    fs.rmSync(dir, { recursive: true });
    console.log(e.id, kept.length, 'frames', (fs.statSync(gif).size / 1024).toFixed(0), 'KB');
  }
  await page.close();
}
await browser.close(); srv.close();
