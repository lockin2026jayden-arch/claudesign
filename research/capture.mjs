import { chromium } from 'playwright-core';
import fs from 'node:fs';

const out = process.argv[2];
const sites = process.argv.slice(3);
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: false,
  args: ['--mute-audio', '--window-size=1440,900', '--enable-gpu'],
});

const probe = () => {
  const g = window;
  const scripts = [...document.scripts].map((s) => s.src).filter(Boolean);
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { text: el.textContent.trim().slice(0, 80), font: cs.fontFamily, size: cs.fontSize, weight: cs.fontWeight, tracking: cs.letterSpacing, lh: cs.lineHeight, color: cs.color };
  };
  const canv = [...document.querySelectorAll('canvas')].map((c) => {
    let gl = null;
    try {
      const ctx = c.getContext('webgl2') || c.getContext('webgl');
      if (ctx) {
        const ext = ctx.getExtension('WEBGL_debug_renderer_info');
        gl = { v: ctx instanceof WebGL2RenderingContext ? 2 : 1, aa: ctx.getContextAttributes()?.antialias };
      }
    } catch (e) {}
    return { w: c.width, h: c.height, cssW: c.clientWidth, gl };
  });
  const fonts = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family}:${f.weight}:${f.style}`);
  return {
    title: document.title,
    hidden: document.hidden,
    docH: document.documentElement.scrollHeight,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    bodyColor: getComputedStyle(document.body).color,
    globals: {
      THREE: g.__THREE__ || (g.THREE && g.THREE.REVISION) || null,
      gsap: g.gsap?.version || null,
      ScrollTrigger: !!g.ScrollTrigger,
      lenis: !!(g.lenis || g.Lenis || document.documentElement.classList.contains('lenis')),
      barba: !!g.barba,
      howler: !!g.Howler,
      pixi: !!g.PIXI,
      babylon: !!g.BABYLON,
      next: !!g.__NEXT_DATA__ || !!document.getElementById('__next'),
      nuxt: !!g.__NUXT__ || !!g.$nuxt,
      sveltekit: !!document.querySelector('[data-sveltekit-preload-data], script[type="module"][src*="_app/immutable"]'),
      astro: !!document.querySelector('astro-island'),
    },
    htmlClass: document.documentElement.className.slice(0, 200),
    scripts: scripts.slice(0, 40),
    canvases: canv,
    fonts: [...new Set(fonts)].slice(0, 30),
    h1: pick('h1'),
    h2: pick('h2'),
    p: pick('p'),
    a: pick('nav a, header a'),
    cursorCustom: getComputedStyle(document.body).cursor,
    reducedMotionCSS: [...document.styleSheets].some((s) => { try { return [...s.cssRules].some((r) => r.conditionText?.includes('prefers-reduced-motion')); } catch { return false; } }),
    audioEls: document.querySelectorAll('audio').length,
    videoEls: document.querySelectorAll('video').length,
  };
};

for (const url of sites) {
  const slug = new URL(url.startsWith('http') ? url : 'https://' + url).hostname.replace(/^www\./, '').replace(/\./g, '_');
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const reqs = [];
  page.on('request', (r) => {
    const u = r.url();
    if (/\.(glb|gltf|drc|ktx2|basis|hdr|exr|mp3|ogg|wav|m4a|woff2?|mp4|webm)(\?|$)/i.test(u) || /draco|basis|ktx/i.test(u)) reqs.push(u.slice(0, 160));
  });
  const t0 = Date.now();
  const res = { url };
  try {
    await page.goto(url.startsWith('http') ? url : 'https://' + url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${out}/${slug}-0load.jpg`, type: 'jpeg', quality: 60 });
    await page.waitForTimeout(7000);
    await page.screenshot({ path: `${out}/${slug}-1hero.jpg`, type: 'jpeg', quality: 60 });
    res.probe = await page.evaluate(probe);
    await page.mouse.move(720, 450);
    for (let i = 2; i <= 5; i++) {
      for (let k = 0; k < 6; k++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(120); }
      await page.waitForTimeout(1600);
      await page.screenshot({ path: `${out}/${slug}-${i}scroll.jpg`, type: 'jpeg', quality: 60 });
    }
    res.scrollY = await page.evaluate(() => window.scrollY);
  } catch (e) {
    res.error = String(e).slice(0, 300);
  }
  res.assets = [...new Set(reqs)].slice(0, 40);
  res.ms = Date.now() - t0;
  fs.writeFileSync(`${out}/${slug}.json`, JSON.stringify(res, null, 2));
  console.log('done', slug, res.error || '');
  await page.close();
}
await browser.close();
