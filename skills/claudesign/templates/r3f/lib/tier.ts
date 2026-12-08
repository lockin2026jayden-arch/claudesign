// The fallback ladder, decided once, before first paint, by an inline script in app/layout.tsx.
//   full     WebGL, motion allowed, a capable device: loader, scroll-driven camera, smooth scroll.
//   reduced  reduced motion, Save-Data, under 4 GB memory or under 760px wide: one still 3D frame, native scroll.
//   static   no WebGL (or the scene failed): the SVG poster in Fallback.tsx. Without JS the page is HTML plus the poster.
// CSS keys off html[data-tier], so the poster is hidden before paint whenever a canvas is coming.

export type Tier = 'full' | 'reduced' | 'static';

export const THEME_KEY = 'starter-theme';

// Runs in <head> before the body paints: theme first (no flash), then the tier.
export const HEAD_SCRIPT = `(() => {
  const html = document.documentElement;
  html.classList.add('js');
  const stored = localStorage.getItem('${THEME_KEY}');
  html.dataset.theme = stored || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  let gl = false;
  try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lean = navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory < 4) || innerWidth < 760;
  html.dataset.tier = !gl ? 'static' : reduce || lean ? 'reduced' : 'full';
})();`;

export function readTier(): Tier {
  const t = document.documentElement.dataset.tier;
  return t === 'full' || t === 'reduced' ? t : 'static';
}

// Drop to the poster if the scene throws or the context is lost for good.
export function fallToStatic() {
  document.documentElement.dataset.tier = 'static';
}
