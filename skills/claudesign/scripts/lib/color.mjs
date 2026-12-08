// Color math with no dependencies: sRGB <-> OKLab/OKLCH, WCAG 2.x contrast, APCA Lc (0.0.98G constants).

export function hexToRgb(hex) {
  const h = hex.replace('#', '').trim();
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) throw new Error(`Not a hex color: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
}

export function rgbToHex(rgb) {
  return '#' + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function rgbToOklab([r, g, b]) {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function oklabToRgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return lin.map((c) => toGamma(c));
}

export function hexToOklch(hex) {
  const [L, a, b] = rgbToOklab(hexToRgb(hex));
  const C = Math.hypot(a, b);
  let H = (Math.atan2(b, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { l: L, c: C, h: C < 0.0001 ? 0 : H };
}

const inGamut = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

// OKLCH -> hex, reducing chroma until the color fits in sRGB (keeps lightness and hue).
export function oklchToHex({ l, c, h }) {
  let chroma = c;
  for (let i = 0; i < 40; i++) {
    const rad = (h * Math.PI) / 180;
    const rgb = oklabToRgb([l, chroma * Math.cos(rad), chroma * Math.sin(rad)]);
    if (inGamut(rgb) || chroma < 0.0005) return rgbToHex(rgb);
    chroma *= 0.92;
  }
  return rgbToHex(oklabToRgb([l, 0, 0]));
}

export const formatOklch = ({ l, c, h }) => `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)})`;

export function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function wcagRatio(fg, bg) {
  const a = relativeLuminance(fg);
  const b = relativeLuminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// APCA-W3 0.0.98G-4g. Returns Lc (positive: dark text on light; negative: light text on dark).
export function apcaLc(textHex, bgHex) {
  const y = (hex) => {
    const [r, g, b] = hexToRgb(hex);
    let Y = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
    if (Y < 0.022) Y += (0.022 - Y) ** 1.414;
    return Y;
  };
  const Yt = y(textHex);
  const Yb = y(bgHex);
  if (Math.abs(Yb - Yt) < 0.0005) return 0;
  let out;
  if (Yb > Yt) {
    const sapc = (Yb ** 0.56 - Yt ** 0.57) * 1.14;
    out = sapc < 0.1 ? 0 : sapc - 0.027;
  } else {
    const sapc = (Yb ** 0.65 - Yt ** 0.62) * 1.14;
    out = sapc > -0.1 ? 0 : sapc + 0.027;
  }
  return out * 100;
}

// A tonal ramp in OKLCH: same hue, lightness from very light to very dark, chroma eased toward the ends.
export const RAMP_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const RAMP_L = [0.975, 0.945, 0.885, 0.805, 0.715, 0.625, 0.535, 0.445, 0.355, 0.265, 0.2];

export function ramp(hex) {
  const base = hexToOklch(hex);
  return Object.fromEntries(
    RAMP_STEPS.map((step, i) => {
      const l = RAMP_L[i];
      const edge = Math.min(1, Math.abs(l - 0.6) / 0.4);
      const c = base.c * (1 - 0.65 * edge ** 2);
      return [step, oklchToHex({ l, c, h: base.h })];
    }),
  );
}

// The most on-character text color for a background that still reaches `min` (WCAG ratio):
// tries the given candidates first, then derives an ink from the background's own hue.
export function textFor(bgHex, candidates = [], min = 4.5, aim = 7) {
  for (const c of candidates) if (wcagRatio(c, bgHex) >= min) return { hex: c, source: 'palette' };
  const bg = hexToOklch(bgHex);
  // Go toward whichever extreme has more headroom; mid-tones (L of about 0.5 to 0.65) often only pass one way.
  const dark = wcagRatio('#000000', bgHex) >= wcagRatio('#FFFFFF', bgHex);
  const c = Math.min(bg.c, 0.05);
  // Aim for 7:1, not the first tone past 4.5:1: an ink that only just passes leaves no room for a muted tone
  // between it and the floor. Where 7:1 is out of reach, take the strongest tone that still passes.
  let best = null;
  for (let i = 0; i <= 60; i++) {
    const l = dark ? 0.32 - i * 0.0053 : 0.88 + i * 0.002;
    const hex = oklchToHex({ l, c, h: bg.h });
    const r = wcagRatio(hex, bgHex);
    if (r >= aim) return { hex, source: 'derived' };
    if (r >= min && (!best || r > best.r)) best = { hex, r };
  }
  if (best) return { hex: best.hex, source: 'derived' };
  return { hex: dark ? '#000000' : '#FFFFFF', source: 'fallback' };
}

// A muted text tone: moves the text color toward the background while keeping `min` contrast.
export function mutedFor(textHex, bgHex, min = 4.5) {
  const t = hexToOklch(textHex);
  const b = hexToOklch(bgHex);
  let best = textHex;
  for (let k = 0.05; k <= 0.6; k += 0.05) {
    const hex = oklchToHex({ l: t.l + (b.l - t.l) * k, c: t.c, h: t.h });
    if (wcagRatio(hex, bgHex) >= min) best = hex;
    else break;
  }
  return best;
}
