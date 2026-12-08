// Static slop detection over HTML, CSS, JS/JSX/TSX, Vue, Svelte and Astro sources. Zero dependencies.
// Rules and their wording live in data/slop-rules.json; this file implements the static tier.
// Heuristics, not a parser: it reads source loosely, so every finding is a prompt to look, not a verdict.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hexToRgb, rgbToOklab } from './color.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const RULES = JSON.parse(fs.readFileSync(path.join(HERE, '..', '..', 'data', 'slop-rules.json'), 'utf8')).rules;
const RULE = Object.fromEntries(RULES.map((r) => [r.id, r]));

const EXT = /\.(html?|css|scss|sass|less|m?jsx?|cjs|tsx?|vue|svelte|astro)$/i;
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'out', 'coverage', 'vendor', '.cache', '.vercel', '.svelte-kit', '.nuxt', '.output', '.turbo']);
const MARKUP = /\.(html?|vue|svelte|astro)$/i;
const JSX = /\.(jsx|tsx)$/i;
const CSSFILE = /\.(css|scss|sass|less)$/i;
const SEV = { error: 3, warn: 2, info: 1 };

// ---------------------------------------------------------------- files

export function collectFiles(targets) {
  const out = [];
  const walk = (p) => {
    let st;
    try { st = fs.statSync(p); } catch { return; }
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(path.basename(p))) return;
      for (const f of fs.readdirSync(p).sort()) walk(path.join(p, f));
    } else if (EXT.test(p) && !/\.min\.(js|css)$/.test(p) && st.size < 1_500_000) out.push(p);
  };
  for (const t of targets) walk(path.resolve(t));
  return out;
}

// ---------------------------------------------------------------- source model

const blank = (s) => s.replace(/[^\n]/g, ' ');                       // keep offsets and line numbers
const stripCssComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, blank);

function lineStarts(text) {
  const s = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') s.push(i + 1);
  return s;
}
function lineAt(starts, idx) {
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= idx) lo = mid; else hi = mid - 1; }
  return lo + 1;
}

// CSS text from a file, as segments with their offset in the file.
function cssSegments(file, text) {
  if (CSSFILE.test(file)) return [{ text, offset: 0 }];
  const segs = [];
  for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) segs.push({ text: m[1], offset: m.index + m[0].indexOf(m[1]) });
  for (const m of text.matchAll(/\bstyle\s*=\s*"([^"]*)"/g)) segs.push({ text: `[style]{${m[1]}}`, offset: m.index + m[0].indexOf(m[1]) - 8 });
  for (const m of text.matchAll(/\bstyle\s*=\s*'([^']*)'/g)) segs.push({ text: `[style]{${m[1]}}`, offset: m.index + m[0].indexOf(m[1]) - 8 });
  if (/\.(m?jsx?|cjs|tsx?)$/i.test(file) || MARKUP.test(file)) {
    for (const m of text.matchAll(/(?:\bcss|\bstyled(?:\.\w+|\([^)]*\))|createGlobalStyle|injectGlobal|keyframes)\s*`([^`]*)`/g)) segs.push({ text: m[1], offset: m.index + m[0].indexOf(m[1]) });
    for (const m of text.matchAll(/<style[^>]*>\s*\{\s*`([^`]*)`/g)) segs.push({ text: m[1], offset: m.index + m[0].indexOf(m[1]) });
  }
  return segs;
}

// Flatten CSS into declarations with their selector and at-rule context.
function parseCss(seg) {
  const t = stripCssComments(seg.text);
  const decls = [];
  const stack = [];
  let start = 0;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === '{') { stack.push(t.slice(start, i).trim()); start = i + 1; }
    else if (ch === ';' || ch === '}') {
      const chunk = t.slice(start, i);
      const c = chunk.indexOf(':');
      if (c > 0 && stack.length) {
        const prop = chunk.slice(0, c).trim().toLowerCase();
        if (/^-?-?[a-z][\w-]*$/i.test(prop)) {
          const lead = chunk.length - chunk.trimStart().length;
          const sel = [...stack].reverse().find((s) => !s.startsWith('@')) || '';
          decls.push({ prop, value: chunk.slice(c + 1).trim(), selector: sel, context: stack.join(' > '), index: seg.offset + start + lead });
        }
      }
      if (ch === '}') stack.pop();
      start = i + 1;
    }
  }
  return decls;
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', copy: '©' };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(parseInt(e[1].toLowerCase() === 'x' ? e.slice(2) : e.slice(1), e[1].toLowerCase() === 'x' ? 16 : 10)) : ENT[e.toLowerCase()] ?? m));

function parseAttrs(raw) {
  const a = {};
  for (const m of (raw || '').matchAll(/([:@\w.-]+)(?:\s*=\s*("[^"]*"|'[^']*'|\{[^}]*\}|[^\s>]+))?/g)) {
    let v = m[2] ?? '';
    if (/^["']/.test(v)) v = v.slice(1, -1);
    a[m[1]] = v;
  }
  return a;
}

// A tolerant element tree: enough for headings, images, links, landmarks and card groups.
function parseMarkup(file, text) {
  let src = text;
  if (MARKUP.test(file)) {
    src = src.replace(/<!--[\s\S]*?-->/g, blank).replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (m, a, _t, body, b) => a + blank(body) + b);
  } else if (JSX.test(file)) {
    src = src.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[^:])\/\/[^\n]*/g, (m, p) => p + blank(m.slice(p.length)));
  } else return { elements: [], texts: [] };
  const root = { tag: '#root', attrs: {}, children: [], index: 0, parent: null, text: '' };
  const elements = [];
  const texts = [];
  let cur = root;
  let last = 0;
  const pushText = (from, to) => {
    let raw = src.slice(from, to);
    if (JSX.test(file) || /\.(vue|svelte|astro)$/i.test(file)) raw = raw.replace(/\{[^{}]*\}/g, (m) => blank(m));
    const t = decode(raw).replace(/\s+/g, ' ').trim();
    if (t) { texts.push({ text: t, index: from, el: cur }); for (let e = cur; e; e = e.parent) e.text += ' ' + t; }
  };
  const re = /<(\/?)([a-zA-Z][\w.:-]*)((?:\s+(?:[^<>"'{}]|"[^"]*"|'[^']*'|\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})*)?)(\/?)>/g;
  for (const m of src.matchAll(re)) {
    pushText(last, m.index);
    last = m.index + m[0].length;
    const [, close, tagRaw, attrRaw, self] = m;
    const tag = /^[a-z]/.test(tagRaw) ? tagRaw.toLowerCase() : tagRaw;
    if (close) {
      for (let e = cur; e && e !== root; e = e.parent) if (e.tag === tag) { cur = e.parent; break; }
      continue;
    }
    const el = { tag, attrs: parseAttrs(attrRaw), children: [], index: m.index, parent: cur, text: '' };
    cur.children.push(el);
    elements.push(el);
    if (!self && !VOID.has(tag)) cur = el;
  }
  pushText(last, src.length);
  return { elements, texts };
}

// ---------------------------------------------------------------- color

const NAMED = { black: '#000000', white: '#ffffff', red: '#ff0000', blue: '#0000ff', purple: '#800080', violet: '#ee82ee', indigo: '#4b0082', fuchsia: '#ff00ff', magenta: '#ff00ff', pink: '#ffc0cb', hotpink: '#ff69b4', deeppink: '#ff1493', blueviolet: '#8a2be2', mediumpurple: '#9370db', darkviolet: '#9400d3', royalblue: '#4169e1', dodgerblue: '#1e90ff', cyan: '#00ffff', navy: '#000080', orchid: '#da70d6', plum: '#dda0dd', slateblue: '#6a5acd', rebeccapurple: '#663399' };
const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|(?<![\w-])(?:rgba?|hsla?|oklch|oklab)\([^()]*\)/g;
const LITERAL_COLOR = /#[0-9a-fA-F]{3,8}\b|(?<![\w-])(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/;

function hslToRgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map((n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))));
}
const num = (v, pct = 1) => (String(v).endsWith('%') ? parseFloat(v) / 100 * pct : parseFloat(v));

export function toOklch(c) {
  c = c.trim().toLowerCase();
  try {
    if (NAMED[c]) c = NAMED[c];
    if (c[0] === '#') {
      let h = c.slice(1);
      if (h.length === 4 || h.length === 8) h = h.slice(0, h.length === 4 ? 3 : 6);
      const [L, a, b] = rgbToOklab(hexToRgb(h));
      return lab2lch(L, a, b);
    }
    const m = c.match(/^(rgba?|hsla?|oklch|oklab)\(([^)]*)\)$/);
    if (!m) return null;
    const p = m[2].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
    if (m[1].startsWith('rgb')) { const [L, a, b] = rgbToOklab(p.slice(0, 3).map((v) => num(v, 255) / 255)); return lab2lch(L, a, b); }
    if (m[1].startsWith('hsl')) { const [L, a, b] = rgbToOklab(hslToRgb(parseFloat(p[0]), num(p[1]), num(p[2]))); return lab2lch(L, a, b); }
    if (m[1] === 'oklch') return { l: num(p[0]), c: num(p[1], 0.4), h: parseFloat(p[2]) || 0 };
    if (m[1] === 'oklab') return lab2lch(num(p[0]), num(p[1], 0.4), num(p[2], 0.4));
  } catch { return null; }
  return null;
}
function lab2lch(L, a, b) {
  const C = Math.hypot(a, b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c: C, h: C < 1e-4 ? 0 : h };
}

// Resolve var(--x) through the project's custom properties (last definition wins, one level of fallback).
function resolveVars(value, vars, depth = 0) {
  if (depth > 6) return value;
  return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g, (m, name, fb) => {
    const v = vars.get(name) ?? fb;
    return v == null ? m : resolveVars(v, vars, depth + 1);
  });
}

function splitTop(value, sep = ',') {
  const out = [];
  let depth = 0, start = 0;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === sep && depth === 0) { out.push(value.slice(start, i)); start = i + 1; }
  }
  out.push(value.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

// ---------------------------------------------------------------- fonts

// The reflex list lives in data/fonts.json (with a reason per family); system stacks are handled separately.
const FONTS = JSON.parse(fs.readFileSync(path.join(HERE, '..', '..', 'data', 'fonts.json'), 'utf8'));
const REFLEX_FONTS = [...FONTS.reflex.map((f) => f.toLowerCase()).filter((f) => f !== 'system-ui'), 'helvetica neue'];
const SYSTEM_STACK = ['system-ui', '-apple-system', 'blinkmacsystemfont', 'ui-sans-serif', 'segoe ui', 'sans-serif'];
const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong', 'inherit', 'initial', 'unset', 'revert']);
const SERIFS = ['instrument serif', 'playfair', 'eb garamond', 'garamond', 'cormorant', 'fraunces', 'newsreader', 'libre baskerville', 'baskerville', 'lora', 'dm serif', 'gambetta', 'crimson', 'source serif', 'georgia', 'times', 'merriweather', 'spectral', 'bodoni', 'young serif', 'literata', 'zodiak', 'gloock', 'ibm plex serif', 'serif'];

const firstFamily = (list) => (splitTop(list)[0] || '').replace(/^["']|["']$/g, '').trim().toLowerCase();
// Whitespace-separated tokens at the top level (parens and quotes kept whole).
function tokensTop(value) {
  const out = [];
  let depth = 0, q = null, cur = '';
  for (const ch of value) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (/\s/.test(ch) && depth === 0) { if (cur) out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
// The family list of a `font:` shorthand: everything after the size (and optional /line-height).
function familyOfFontShorthand(v) {
  const t = tokensTop(v.trim());
  const SIZE = /^([\d.]+(px|rem|em|%|pt|vw|vh|cqi|cqw|ch|ex|lh)|(clamp|min|max|calc|var)\(.*\)|xx?-small|x?-?small|medium|x?x?-?large|larger|smaller)(\/.*)?$/;
  let i = -1;
  for (let k = 0; k < t.length - 1; k++) if (SIZE.test(t[k])) i = k;
  if (i < 0) return null;
  let j = i + 1;
  if (t[j] === '/') j += 2;
  else if (t[j]?.startsWith('/')) j += 1;
  return t.slice(j).join(' ') || null;
}

// ---------------------------------------------------------------- helpers

const LAYOUT_PROPS = /\b(width|height|top|left|right|bottom|margin(?:-\w+)?|padding(?:-\w+)?|max-height|max-width|min-height)\b/;
const toMs = (v) => { const m = String(v).match(/^(-?[\d.]+)(ms|s)$/); return m ? parseFloat(m[1]) * (m[2] === 's' ? 1000 : 1) : null; };
const toPx = (v) => { const m = String(v).match(/^(-?[\d.]+)(px|rem|em)?$/); return m ? parseFloat(m[1]) * (m[2] === 'rem' || m[2] === 'em' ? 16 : 1) : null; };
const descendants = (el) => { const out = []; const walk = (e) => { for (const c of e.children) { out.push(c); walk(c); } }; walk(el); return out; };
const classOf = (el) => el.attrs.class ?? el.attrs.className ?? '';
const ownText = (el) => el.text.replace(/\s+/g, ' ').trim();
const HYPE = /\b(seamless(?:ly)?|revolution(?:ary|ize|ise|izing|ising)|unleash(?:es|ing)?|supercharg(?:e|es|ed|ing)|game[- ]chang(?:er|ing)|cutting[- ]edge|next[- ]gen(?:eration)?|world[- ]class|best[- ]in[- ]class|effortless(?:ly)?|empower(?:s|ing)?|elevate your|unlock (?:your|the) (?:full )?(?:potential|power)|skyrocket|synerg(?:y|ies)|harness the power|to the next level|fast[- ]paced world|state[- ]of[- ]the[- ]art|blazing(?:ly)? fast|all[- ]in[- ]one|reimagine[sd]?|the future of)\b/gi;
const PROOF = [/\b\d[\d,.]*\s*[kKmM]?\+?\s+(?:happy\s+|satisfied\s+|active\s+)?(?:users|customers|teams|companies|developers|businesses|creators|members|downloads|reviews|clients)\b/gi, /\btrusted by\b/gi, /★{4,}|⭐{3,}/g, /\b\d(?:\.\d)?\s*\/\s*5\b(?!\d)/g, /\b\d{2,3}\s?%\s+(?:faster|more|less|increase|growth|better|cheaper|reduction|boost)\b/gi, /\bas seen (?:in|on)\b/gi];
const PLACEHOLDER_COPY = /\b(lorem ipsum|dolor sit amet|your company|company name|john doe|jane doe|acme(?: inc| corp)?|insert (?:text|title|headline) here)\b|\b(TODO|TBD)\b/g;
const VAGUE = new Set(['click here', 'here', 'learn more', 'read more', 'more', 'details', 'link', 'this', 'click']);
const PICTO = /\p{Extended_Pictographic}/u;
const NOT_ICON = new Set(['©', '®', '™', '‼', '⁉', '↔', '↕', '◀', '▶', '⬆', '⬇', '⬅', '➡', '↩', '↪']);

// ---------------------------------------------------------------- static rules
// Each rule gets the project model and returns findings: { file, index, detail, value? }.

const R = {};

R['SYS-01'] = (P) => P.files.flatMap((f) => {
  const hits = f.decls.filter((d) => !d.prop.startsWith('--') && LITERAL_COLOR.test(d.value) && !/@font-face/.test(d.context));
  return hits.length >= 4 ? [{ file: f, index: hits[0].index, detail: `${hits.length} color literals outside custom properties (first: ${hits[0].prop}: ${hits[0].value.slice(0, 40)})` }] : [];
});

R['SYS-02'] = (P) => {
  const r = P.decls.filter(({ d }) => /^border(-[a-z]+)*-radius$/.test(d.prop) && !/var\(/.test(d.value) && !/^(0|0px|50%|9999px|999px|100%|inherit)$/.test(d.value.trim()));
  const vals = new Set(r.map(({ d }) => d.value.trim().toLowerCase()));
  return r.length >= 6 && vals.size === 1 ? [{ file: r[0].f, index: r[0].d.index, detail: `${r.length} radius declarations, all ${[...vals][0]}`, value: 'radius' }] : [];
};

R['SYS-03'] = (P) => {
  const easings = new Map(), durs = new Map();
  for (const { f, d } of P.decls) {
    if (!/^(transition|animation)(-timing-function|-duration)?$/.test(d.prop) || /var\(/.test(d.value)) continue;
    for (const e of d.value.match(/cubic-bezier\([^)]*\)|\b(ease-in-out|ease-in|ease-out|ease)\b/g) || []) if (!easings.has(e)) easings.set(e, { f, d });
    for (const t of d.value.match(/(?<![\w.-])[\d.]+m?s\b/g) || []) if (toMs(t) && !durs.has(toMs(t))) durs.set(toMs(t), { f, d });
  }
  if (easings.size <= 4 && durs.size <= 6) return [];
  const first = [...easings.values(), ...durs.values()][0];
  return [{ file: first.f, index: first.d.index, detail: `${easings.size} distinct easings, ${durs.size} distinct durations written as literals` }];
};

R['SYS-04'] = (P) => {
  const vals = new Map();
  for (const { f, d } of P.decls) {
    if (!/^(margin|padding|gap|row-gap|column-gap)(-\w+)*$/.test(d.prop)) continue;
    for (const v of d.value.match(/(?<![\w.-])\d+(?:\.\d+)?px\b/g) || []) if (parseFloat(v) > 1 && !vals.has(v)) vals.set(v, { f, d });
  }
  if (vals.size <= 16) return [];
  const first = [...vals.values()][0];
  return [{ file: first.f, index: first.d.index, detail: `${vals.size} distinct pixel values for margin, padding and gap` }];
};

R['VIS-01'] = (P) => P.files.flatMap((f) => {
  const hits = f.texts.filter((t) => [...t.text].some((ch) => PICTO.test(ch) && !NOT_ICON.has(ch)) && !/^(code|pre|kbd|samp)$/.test(t.el.tag));
  if (!hits.length) return [];
  const sample = [...new Set(hits.flatMap((t) => [...t.text].filter((ch) => PICTO.test(ch) && !NOT_ICON.has(ch))))].slice(0, 6).join(' ');
  return [{ file: f, index: hits[0].index, detail: `${hits.length} text nodes use emoji (${sample})`, value: 'emoji' }];
});

R['VIS-02'] = (P) => P.files.flatMap((f) => {
  const out = [];
  for (const d of f.decls) {
    if (/^(-webkit-)?background-clip$/.test(d.prop) && /\btext\b/.test(d.value)) {
      const same = f.decls.filter((x) => x.selector === d.selector);
      if (!out.some((o) => o.sel === d.selector) && same.some((x) => /gradient\(/.test(x.value) || (/text-fill-color|^color$/.test(x.prop) && /transparent/.test(x.value)))) out.push({ file: f, index: d.index, sel: d.selector, detail: `${d.selector}: gradient clipped to text` });
    }
  }
  for (const el of f.elements) if (/\bbg-clip-text\b/.test(classOf(el)) && /\bbg-gradient-to-|\bbg-linear-/.test(classOf(el))) out.push({ file: f, index: el.index, detail: 'bg-clip-text with a gradient' });
  return out.slice(0, 3);
});

R['VIS-03'] = (P) => {
  const sels = new Map();
  for (const { f, d } of P.decls) if (/^(-webkit-)?backdrop-filter$/.test(d.prop) && !/^none$/.test(d.value.trim())) { const k = f.rel + ' ' + d.selector; if (!sels.has(k)) sels.set(k, { f, d }); }
  for (const f of P.files) for (const el of f.elements) if (/\bbackdrop-blur/.test(classOf(el))) sels.set(f.rel + ' #' + el.index, { f, d: { index: el.index, selector: 'backdrop-blur' } });
  if (sels.size <= 2) return [];
  const first = [...sels.values()][0];
  return [{ file: first.f, index: first.d.index, detail: `${sels.size} surfaces with backdrop-filter`, value: 'glass' }];
};

R['VIS-04'] = (P) => P.files.flatMap((f) => f.decls.filter((d) => {
  if (d.prop !== 'text-shadow' || /^none$/.test(d.value.trim())) return false;
  const shadows = splitTop(d.value);
  return shadows.some((s) => { const lens = s.replace(/(?:#[0-9a-f]+|\w+\([^)]*\)|[a-z]+)$/i, '').trim().split(/\s+/).map(toPx).filter((v) => v != null); return lens.length >= 3 && lens[2] >= 6; }) || shadows.filter((s) => /\d/.test(s)).length >= 3;
}).slice(0, 3).map((d) => ({ file: f, index: d.index, detail: `${d.selector}: text-shadow ${d.value.slice(0, 50)}`, value: 'glow' })));

R['TYPE-01'] = (P) => {
  const seen = new Map();
  const add = (fam, f, index, how) => {
    if (REFLEX_FONTS.includes(fam) || SYSTEM_STACK.includes(fam)) {
      const key = SYSTEM_STACK.includes(fam) ? 'system stack' : fam;
      if (!seen.has(key)) seen.set(key, { file: f, index, detail: `${key === 'system stack' ? 'a bare system stack' : fam.replace(/\b\w/g, (c) => c.toUpperCase())} as the first family (${how})`, value: key });
    }
  };
  for (const { f, d } of P.decls) {
    if (d.prop === 'font-family') add(firstFamily(resolveVars(d.value, P.vars)), f, d.index, 'font-family');
    else if (d.prop === 'font') { const fam = familyOfFontShorthand(resolveVars(d.value, P.vars)); if (fam) add(firstFamily(fam), f, d.index, 'font shorthand'); }
  }
  for (const f of P.files) {
    for (const m of f.text.matchAll(/fonts\.googleapis\.com\/css2?\?family=([A-Za-z+]+)/g)) add(m[1].replace(/\+/g, ' ').toLowerCase(), f, m.index, 'Google Fonts link');
    for (const m of f.text.matchAll(/import\s*\{\s*([A-Z][\w]*)[^}]*\}\s*from\s*['"]next\/font\/google['"]/g)) add(m[1].replace(/_/g, ' ').toLowerCase(), f, m.index, 'next/font');
    if (!CSSFILE.test(f.file)) for (const m of f.text.matchAll(/fontFamily\s*:\s*\[?\s*['"`]([^'"`,]+)/g)) add(m[1].trim().toLowerCase(), f, m.index, 'fontFamily in JS');
  }
  return [...seen.values()];
};

R['TYPE-02'] = (P) => {
  const fams = new Map();
  for (const { f, d } of P.decls) {
    let v = d.prop === 'font-family' ? d.value : d.prop === 'font' ? familyOfFontShorthand(d.value) : null;
    if (!v) continue;
    const fam = firstFamily(resolveVars(v, P.vars));
    if (fam && !GENERIC.has(fam) && !fam.startsWith('var(') && !fams.has(fam)) fams.set(fam, { f, d });
  }
  if (fams.size <= 3) return [];
  const first = [...fams.values()][0];
  return [{ file: first.f, index: first.d.index, detail: `${fams.size} families: ${[...fams.keys()].join(', ')}` }];
};

R['TYPE-03'] = (P) => P.files.flatMap((f) => {
  const hits = [];
  for (const d of f.decls) {
    if (/@media\s+print/.test(d.context)) continue;
    let v = d.prop === 'font-size' ? d.value : d.prop === 'font' ? (d.value.match(/(?:^|\s)([\d.]+(?:px|rem|em))(?:\s*\/|\s)/) || [])[1] : null;
    if (!v) continue;
    const px = /[a-z]$/.test(v.trim()) ? toPx(v.trim()) : null;
    if (px != null && px > 0 && px < 11) hits.push(d);
  }
  return hits.length ? [{ file: f, index: hits[0].index, detail: `${hits.length} font sizes under 11 px (first: ${hits[0].selector} ${hits[0].value.slice(0, 30)})` }] : [];
});

R['COLOR-01'] = (P) => {
  const out = [];
  const judge = (colors) => {
    const lch = colors.map(toOklch).filter((c) => c && c.c >= 0.08);
    const purple = lch.some((c) => c.h >= 285 && c.h < 335);
    const blue = lch.some((c) => c.h >= 220 && c.h < 285);
    const pink = lch.some((c) => c.h >= 335 || c.h < 15);
    return purple && (blue || pink);
  };
  for (const { f, d } of P.decls) {
    if (!/gradient\(/.test(d.value) || d.prop.startsWith('--') && !/gradient/.test(d.value)) continue;
    const v = resolveVars(d.value, P.vars);
    const colors = [...(v.match(COLOR_RE) || []), ...(v.match(new RegExp(`\\b(${Object.keys(NAMED).join('|')})\\b`, 'g')) || [])];
    if (judge(colors)) out.push({ file: f, index: d.index, detail: `${d.selector}: ${d.value.slice(0, 60)}`, value: 'gradient' });
  }
  for (const f of P.files) for (const el of f.elements) {
    const c = classOf(el);
    const stops = [...c.matchAll(/\b(?:from|via|to)-(purple|violet|indigo|fuchsia|pink|blue|sky|cyan)-\d{2,3}\b/g)].map((m) => m[1]);
    if (stops.some((s) => /purple|violet|fuchsia/.test(s)) && stops.some((s) => /blue|indigo|sky|cyan|pink/.test(s))) out.push({ file: f, index: el.index, detail: `class "${[...c.matchAll(/(?:^|\s)((?:from|via|to)-[\w-]+)/g)].map((m) => m[1]).join(' ')}"`, value: 'gradient' });
  }
  return out.slice(0, 4);
};

R['COLOR-02'] = (P) => {
  const buckets = new Map();
  for (const { f, d } of P.decls) for (const c of d.value.match(COLOR_RE) || []) {
    const o = toOklch(c);
    if (o && o.c >= 0.08 && o.l > 0.25 && o.l < 0.95) { const b = Math.floor(((o.h + 15) % 360) / 30); if (!buckets.has(b)) buckets.set(b, { f, d }); }
  }
  if (buckets.size < 6) return [];
  const first = [...buckets.values()][0];
  return [{ file: first.f, index: first.d.index, detail: `saturated colors in ${buckets.size} of 12 hue families`, value: 'colors' }];
};

R['COLOR-03'] = (P) => P.decls.filter(({ d }) => /^background(-color)?$/.test(d.prop) && /(^|,|\s)(html|body|:root)(\s*[,{]|$)/.test(d.selector) && /^(#000|#000000|black|rgb\(0,?\s*0,?\s*0\))$/i.test(resolveVars(d.value, P.vars).trim()))
  .slice(0, 1).map(({ f, d }) => ({ file: f, index: d.index, detail: `${d.selector} background ${d.value}`, value: 'black' }));

R['LAYOUT-01'] = (P) => {
  const out = [];
  for (const f of P.files) for (const el of f.elements) {
    const kids = el.children.filter((c) => !/^(script|style|template)$/.test(c.tag));
    if (kids.length !== 3 || /^(nav|ul|ol|header|footer|tr|thead|tbody|select)$/.test(el.tag)) continue;
    if (new Set(kids.map((k) => k.tag + '|' + classOf(k).replace(/\s+/g, ' ').trim())).size !== 1) continue;
    const ok = kids.every((k) => {
      const d = descendants(k);
      const heads = d.filter((x) => /^h[2-4]$/.test(x.tag)).length, ps = d.filter((x) => x.tag === 'p').length;
      const busy = d.some((x) => /^(ul|ol|table|form|button|input|a|dl)$/.test(x.tag));
      return heads === 1 && ps >= 1 && ps <= 2 && !busy && d.length <= 7;
    });
    if (!ok) continue;
    const centered = f.elements.some((h) => h.tag === 'h1' && (() => { for (let e = h; e; e = e.parent) if (/\b(text-center|center(ed)?)\b/.test(classOf(e)) || /text-align:\s*center/.test(e.attrs.style || '')) return true; return false; })())
      || f.decls.some((d) => d.prop === 'text-align' && d.value.trim() === 'center' && /\b(h1|hero)\b/.test(d.selector));
    out.push({ file: f, index: el.index, detail: `<${el.tag}> holds three identical cards (heading plus paragraph)${centered ? ' under a centered hero' : ''}`, value: 'three cards' });
  }
  return out.slice(0, 3);
};

R['LAYOUT-02'] = (P) => P.files.flatMap((f) => {
  const hits = f.decls.filter((d) => /^(min-|max-)?height$/.test(d.prop) && /\b100vh\b/.test(d.value) && !f.decls.some((x) => x.selector === d.selector && x.prop === d.prop && /\b100[sdl]vh\b/.test(x.value)));
  const tw = f.elements.filter((el) => /(^|\s)(min-)?h-screen(\s|$)/.test(classOf(el)));
  const n = hits.length + tw.length;
  return n ? [{ file: f, index: (hits[0] || tw[0]).index, detail: `${n} uses of 100vh without an svh or dvh value` }] : [];
});

R['LAYOUT-03'] = (P) => P.decls.filter(({ d }) => /^(min-)?width$/.test(d.prop) && /^\d{3,}px$/.test(d.value.trim()) && parseFloat(d.value) >= 600 && !/min-width/.test(d.context))
  .slice(0, 3).map(({ f, d }) => ({ file: f, index: d.index, detail: `${d.selector}: ${d.prop}: ${d.value}` }));

R['LAYOUT-04'] = (P) => {
  const css = P.decls.filter(({ d }) => d.prop === 'text-align' && d.value.trim() === 'center');
  const tw = P.files.flatMap((f) => f.elements.filter((el) => /(^|\s)text-center(\s|$)/.test(classOf(el))).map((el) => ({ f, d: { index: el.index } })));
  const all = [...css, ...tw];
  return all.length >= 10 ? [{ file: all[0].f, index: all[0].d.index, detail: `${all.length} centered blocks`, value: 'centered' }] : [];
};

const MOTION_SIGNS = /@keyframes|\bgsap\b|requestAnimationFrame|setAnimationLoop|\buseFrame\b|framer-motion|\bmotion\.\w+|\.animate\(\s*\[|\bnew Lenis\b|animation-timeline|ScrollTrigger/;
const REDUCED_SIGNS = /prefers-reduced-motion|useReducedMotion|reducedMotion|MotionConfig/;
R['MOTION-01'] = (P) => {
  if (P.files.some((f) => REDUCED_SIGNS.test(f.text))) return [];
  for (const f of P.files) {
    const m = f.text.match(MOTION_SIGNS);
    if (m) return [{ file: f, index: m.index, detail: `animates (${m[0]}) but nothing checks prefers-reduced-motion` }];
    const d = f.decls.find((x) => /^(transition|animation)$/.test(x.prop) && !/^(none|0s?)$/.test(x.value.trim()));
    if (d) return [{ file: f, index: d.index, detail: `animates (${d.prop}) but nothing checks prefers-reduced-motion` }];
  }
  return [];
};

R['MOTION-02'] = (P) => {
  const out = [];
  for (const { f, d } of P.decls) {
    if (/^transition(-property)?$/.test(d.prop)) {
      const props = splitTop(d.value).map((s) => s.split(/\s+/)[0]);
      const bad = props.filter((p) => p === 'all' || LAYOUT_PROPS.test(p) && !/^(grid-template|transform)/.test(p));
      if (bad.length) out.push({ file: f, index: d.index, detail: `${d.selector}: transition on ${bad.join(', ')}` });
    } else if (/@keyframes/.test(d.context) && /^(width|height|top|left|right|bottom|margin(-\w+)?|max-height)$/.test(d.prop)) {
      const detail = `${d.context.match(/@keyframes\s+[\w-]+/)[0]} animates ${d.prop}`;
      if (!out.some((o) => o.detail === detail)) out.push({ file: f, index: d.index, detail });
    }
  }
  for (const f of P.files) for (const m of f.text.matchAll(/gsap\.(?:to|from|fromTo)\([^)]*?\{[^{}]*?\b(width|height|top|left|marginTop|marginLeft|maxHeight)\s*:/g)) out.push({ file: f, index: m.index, detail: `GSAP tween on ${m[1]}` });
  return out.slice(0, 4);
};

R['MOTION-03'] = (P) => {
  if (P.files.some((f) => /animation-play-state/.test(f.text))) return [];
  const hit = P.decls.find(({ d }) => /^animation(-iteration-count)?$/.test(d.prop) && /\binfinite\b/.test(d.value) && !/spin|rotate|loader|loading|pulse-dot/i.test(d.value + d.selector));
  return hit ? [{ file: hit.f, index: hit.d.index, detail: `${hit.d.selector}: ${hit.d.value.slice(0, 50)}, and nothing sets animation-play-state`, value: 'loop' }] : [];
};

R['MOTION-04'] = (P) => {
  const out = [];
  for (const f of P.files) {
    if (CSSFILE.test(f.file)) continue;
    for (const m of f.text.matchAll(/addEventListener\(\s*['"](wheel|mousewheel|DOMMouseScroll|touchmove)['"]([\s\S]{0,300})/g)) {
      if (/preventDefault/.test(m[2]) || /passive\s*:\s*false/.test(m[2])) out.push({ file: f, index: m.index, detail: `${m[1]} listener calls preventDefault`, value: 'scroll' });
    }
    for (const m of f.text.matchAll(/\b(onWheel)\s*=\s*\{[^}]*preventDefault/g)) out.push({ file: f, index: m.index, detail: 'onWheel calls preventDefault', value: 'scroll' });
    const lib = f.text.match(/\bnew fullpage\(|\bfullpage\.js\b|\bpagepiling\b|\bonepage-scroll\b/i);
    if (lib) out.push({ file: f, index: lib.index, detail: `full-page scroll library (${lib[0]})`, value: 'scroll' });
  }
  return out.slice(0, 3);
};

R['MOTION-05'] = (P) => {
  let n = 0, first = null;
  for (const f of P.files) {
    for (const el of f.elements) {
      const hit = 'data-aos' in el.attrs || 'whileInView' in el.attrs || 'data-sal' in el.attrs || 'data-scroll-reveal' in el.attrs || /(^|\s)(reveal|fade-?up|fade-in-up|animate-on-scroll|wow)(\s|$)/.test(classOf(el));
      if (hit) { n++; first ??= { file: f, index: el.index }; }
    }
    const sr = f.text.match(/\bScrollReveal\(\)|\bAOS\.init\(/);
    if (sr) { n += 6; first ??= { file: f, index: sr.index }; }
  }
  return n >= 6 ? [{ ...first, detail: `${n >= 6 && n < 100 ? n : 'many'} elements reveal on scroll`, value: 'reveal' }] : [];
};

R['MOTION-06'] = (P) => {
  const out = [];
  for (const f of P.files) {
    for (const m of f.text.matchAll(/cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/g)) {
      const y1 = +m[2], y2 = +m[4];
      if (y1 > 1.15 || y2 > 1.15 || y1 < -0.15 || y2 < -0.15) out.push({ file: f, index: m.index, detail: `${m[0]} overshoots`, value: 'bounce' });
    }
    if (!CSSFILE.test(f.file)) for (const m of f.text.matchAll(/['"`](elastic|bounce|back)(\.(?:in|out|inOut))?(\([^)]*\))?['"`]/g)) out.push({ file: f, index: m.index, detail: `GSAP ease ${m[0]}`, value: m[1] === 'elastic' ? 'elastic' : 'bounce' });
  }
  return out.slice(0, 3);
};

R['MOTION-07'] = (P) => {
  const hits = P.decls.filter(({ d }) => /^transition(-duration)?$/.test(d.prop) && (d.value.match(/(?<![\w.-])[\d.]+m?s\b/g) || []).some((t) => toMs(t) > 700));
  return hits.length ? [{ file: hits[0].f, index: hits[0].d.index, detail: `${hits.length} transitions over 700 ms (first: ${hits[0].d.selector})` }] : [];
};

const fileTexts = (f) => f.texts.map((t) => t.text);
R['COPY-01'] = (P) => P.files.flatMap((f) => {
  const words = new Map();
  let first = null;
  for (const t of f.texts) for (const m of t.text.matchAll(HYPE)) { const w = m[0].toLowerCase(); words.set(w, (words.get(w) || 0) + 1); first ??= t.index; }
  return words.size ? [{ file: f, index: first, detail: [...words].map(([w, n]) => (n > 1 ? `${w} ×${n}` : w)).join(', ') }] : [];
});

R['COPY-02'] = (P) => P.files.flatMap((f) => {
  const hits = f.elements.filter((el) => /^(h[1-6]|button|a|label|summary|legend)$/.test(el.tag) && /(^|[^!=<])!(\s|$)/.test(ownText(el)));
  return hits.length ? [{ file: f, index: hits[0].index, detail: `${hits.length} headings, buttons or links end in "!" (first: "${ownText(hits[0]).slice(0, 40)}")` }] : [];
});

R['COPY-03'] = (P) => P.files.flatMap((f) => {
  const found = [];
  let first = null;
  for (const t of f.texts) for (const re of PROOF) for (const m of t.text.matchAll(re)) {
    const near = t.text.slice(Math.max(0, m.index - 60), m.index + m[0].length + 60);
    if (/placeholder|example|sample|demo data/i.test(near)) continue;
    found.push(m[0].trim()); first ??= t.index;
  }
  return found.length ? [{ file: f, index: first, detail: `verify: ${[...new Set(found)].slice(0, 5).join(' · ')}`, value: 'numbers' }] : [];
});

R['COPY-04'] = (P) => P.files.flatMap((f) => {
  const found = [];
  let first = null;
  for (const t of f.texts) for (const m of t.text.matchAll(PLACEHOLDER_COPY)) { found.push(m[0]); first ??= t.index; }
  return found.length ? [{ file: f, index: first, detail: [...new Set(found)].slice(0, 5).join(', ') }] : [];
});

R['COPY-05'] = (P) => P.files.flatMap((f) => {
  const hits = f.elements.filter((el) => (/^(a|button)$/.test(el.tag) || el.attrs.role === 'button') && !el.attrs['aria-label'] && !el.attrs['aria-labelledby'] && VAGUE.has(ownText(el).toLowerCase().replace(/[.…→›»>\s]+$/g, '').trim()));
  return hits.length ? [{ file: f, index: hits[0].index, detail: `${hits.length} links or buttons say only "${ownText(hits[0])}"` }] : [];
});

R['COPY-06'] = (P) => {
  let n = 0, first = null;
  for (const f of P.files) for (const t of f.texts) { const k = (t.text.match(/—/g) || []).length; if (k) { n += k; first ??= { file: f, index: t.index }; } }
  return n > 4 ? [{ ...first, detail: `${n} em dashes in visible text`, value: 'dashes' }] : [];
};

const isImg = (el) => el.tag === 'img' || el.tag === 'Image';
R['IMG-01'] = (P) => P.files.flatMap((f) => {
  const hits = f.elements.filter((el) => isImg(el) && !('alt' in el.attrs) && !el.attrs['aria-hidden'] && el.attrs.role !== 'presentation');
  return hits.length ? [{ file: f, index: hits[0].index, detail: `${hits.length} images with no alt attribute (first: ${(hits[0].attrs.src || '').slice(0, 50)})` }] : [];
});

R['IMG-02'] = (P) => P.files.flatMap((f) => {
  const m = f.text.match(/\b(picsum\.photos|placehold\.co|placehold\.it|via\.placeholder\.com|placekitten\.com|loremflickr\.com|dummyimage\.com|source\.unsplash\.com|fakeimg\.pl|placeimg\.com)\b/);
  return m ? [{ file: f, index: m.index, detail: m[1] }] : [];
});

R['IMG-03'] = (P) => P.files.flatMap((f) => {
  if (!MARKUP.test(f.file)) return [];
  const hits = f.elements.filter((el) => el.tag === 'img' && !(el.attrs.width && el.attrs.height) && !/aspect-ratio/.test(el.attrs.style || ''));
  return hits.length ? [{ file: f, index: hits[0].index, detail: `${hits.length} images without width and height` }] : [];
});

const isDoc = (f) => /\.html?$/i.test(f.file) && /<html[\s>]/i.test(f.text);
R['QUAL-01'] = (P) => P.files.filter(isDoc).flatMap((f) => { const h = f.elements.find((e) => e.tag === 'html'); return h && !h.attrs.lang ? [{ file: f, index: h.index, detail: '<html> has no lang' }] : []; });
R['QUAL-02'] = (P) => P.files.filter(isDoc).flatMap((f) => (f.elements.some((e) => e.tag === 'meta' && /viewport/i.test(e.attrs.name || '')) ? [] : [{ file: f, index: 0, detail: 'no <meta name="viewport">' }]));
R['QUAL-03'] = (P) => P.files.flatMap((f) => { const m = f.text.match(/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?(?![\d.])/i); return m ? [{ file: f, index: m.index, detail: m[0] }] : []; });

R['QUAL-04'] = (P) => {
  const hasFocusVisible = P.decls.some(({ d }) => /:focus-visible|:focus-within|:focus\b/.test(d.selector) && /^(outline|box-shadow|border(-color)?|outline-color|outline-width|text-decoration)/.test(d.prop) && !/^(none|0)$/.test(d.value.trim()));
  return P.decls.filter(({ d }) => /^outline(-style|-width)?$/.test(d.prop) && /^(none|0|0px)(\s*!important)?$/.test(d.value.trim()) && (!hasFocusVisible || /:focus-visible/.test(d.selector)))
    .slice(0, 2).map(({ f, d }) => ({ file: f, index: d.index, detail: `${d.selector}: outline ${d.value}${hasFocusVisible ? '' : ', and no focus style anywhere'}` }));
};

R['QUAL-05'] = (P) => P.files.filter(isDoc).flatMap((f) => {
  const hs = f.elements.filter((e) => /^h[1-6]$/.test(e.tag)).map((e) => ({ e, l: +e.tag[1] }));
  const issues = [];
  const h1 = hs.filter((h) => h.l === 1).length;
  if (h1 !== 1) issues.push(`${h1} h1 elements`);
  for (let i = 1; i < hs.length; i++) if (hs[i].l > hs[i - 1].l + 1) { issues.push(`h${hs[i - 1].l} then h${hs[i].l}`); break; }
  return issues.length ? [{ file: f, index: (hs[0] || { e: { index: 0 } }).e.index, detail: issues.join('; ') }] : [];
});

R['QUAL-06'] = (P) => P.files.flatMap((f) => {
  const hits = f.elements.filter((el) => /^(div|span|li|p|section|article|img|td|tr)$/.test(el.tag) && ['onclick', 'onClick', '@click', 'v-on:click', 'on:click'].some((k) => k in el.attrs) && !(el.attrs.role && 'tabindex' in el.attrs || el.attrs.role && 'tabIndex' in el.attrs));
  return hits.length ? [{ file: f, index: hits[0].index, detail: `${hits.length} clickable <${hits[0].tag}> without role and tabindex` }] : [];
});

R['QUAL-07'] = (P) => P.files.filter((f) => isDoc(f) && /<body[\s>]/i.test(f.text)).flatMap((f) => (f.elements.some((e) => e.tag === 'main' || e.attrs.role === 'main') ? [] : [{ file: f, index: 0, detail: 'no <main>' }]));

R['QUAL-08'] = (P) => {
  const n = P.decls.filter(({ d }) => /!important/.test(d.value)).length;
  const first = P.decls.find(({ d }) => /!important/.test(d.value));
  return n > 10 ? [{ file: first.f, index: first.d.index, detail: `${n} !important declarations` }] : [];
};

R['QUAL-09'] = (P) => P.files.flatMap((f) => { const el = f.elements.find((e) => +(e.attrs.tabindex ?? e.attrs.tabIndex ?? '0').replace(/[{}]/g, '') > 0); return el ? [{ file: f, index: el.index, detail: `tabindex="${el.attrs.tabindex ?? el.attrs.tabIndex}"` }] : []; });

R['SITE-01'] = (P) => {
  let cream = null, italic = null, serif = null, labels = null;
  for (const { f, d } of P.decls) {
    if (!cream && (/^--(bg|background|field|paper|page|surface|canvas|base|color-bg|bg-color|cream)$/.test(d.prop) || (/^background(-color)?$/.test(d.prop) && /(^|,|\s)(html|body|:root|main)(\s*[,{]|$)/.test(d.selector)))) {
      const c = toOklch(resolveVars(d.value, P.vars).trim());
      if (c && c.l >= 0.88 && c.c >= 0.012 && c.c <= 0.09 && c.h >= 45 && c.h <= 110) cream = { f, d };
    }
    if (!italic && d.prop === 'font-style' && /italic/.test(d.value) && /\b(h1|h2|display|hero|title|headline)\b/.test(d.selector)) italic = { f, d };
    if (!serif && /^(font-family|--font-display|--font-heading|--font-serif|--display)$/.test(d.prop)) { const fam = firstFamily(resolveVars(d.value, P.vars)); if (SERIFS.some((s) => fam.includes(s))) serif = { f, d }; }
    if (!labels && (/small-caps/.test(d.value) && /^font-variant/.test(d.prop))) labels = { f, d };
    if (!labels && d.prop === 'text-transform' && /uppercase/.test(d.value)) {
      const ls = P.decls.find((x) => x.f === f && x.d.selector === d.selector && x.d.prop === 'letter-spacing');
      if (ls && (parseFloat(ls.d.value) >= 0.05 && /em/.test(ls.d.value) || parseFloat(ls.d.value) >= 1 && /px/.test(ls.d.value))) labels = { f, d };
    }
  }
  if (!italic) for (const f of P.files) { const em = f.elements.find((e) => /^(em|i)$/.test(e.tag) && /^h[12]$/.test(e.parent?.tag || '')); if (em) { italic = { f, d: { index: em.index, selector: `<${em.parent.tag}><${em.tag}>` } }; break; } }
  if (cream && italic && serif && labels) return [{ file: cream.f, index: cream.d.index, detail: `cream field (${cream.d.prop}: ${cream.d.value.slice(0, 24)}), italic serif display (${italic.d.selector}), tracked caps labels (${labels.d.selector})`, value: 'cream italic serif' }];
  return [];
};

// Cinematic rules read script text; markup rules read the element tree.
const scriptText = (f) => (CSSFILE.test(f.file) ? '' : MARKUP.test(f.file) ? [...f.text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n') : f.text);
const at = (f, re) => { const m = f.text.match(re); return m ? m.index : 0; };

R['CINE-01'] = (P) => P.files.flatMap((f) => {
  const t = scriptText(f);
  if (!/new\s+OrbitControls\b|<OrbitControls\b/.test(t)) return [];
  const tamed = /enableZoom\s*(=|:)\s*\{?\s*false|(min|max)(Polar|Azimuth)Angle|enabled\s*=\s*false/.test(t);
  return tamed ? [] : [{ file: f, index: at(f, /new\s+OrbitControls\b|<OrbitControls\b/), detail: 'OrbitControls with zoom on and no angle limits', value: 'orbit' }];
});

R['CINE-02'] = (P) => P.files.flatMap((f) => {
  const out = [];
  for (const m of scriptText(f).matchAll(/setPixelRatio\(\s*(?:window\.)?devicePixelRatio\s*\)/g)) out.push({ file: f, index: at(f, /setPixelRatio\(\s*(?:window\.)?devicePixelRatio\s*\)/), detail: m[0] });
  for (const el of f.elements) if (el.tag === 'Canvas' && !('dpr' in el.attrs)) out.push({ file: f, index: el.index, detail: '<Canvas> without dpr' });
  return out.slice(0, 1);
});

const WEBGL = /WebGLRenderer|WebGPURenderer|getContext\(\s*['"]webgl2?['"]|<Canvas\b/;
R['CINE-03'] = (P) => P.files.flatMap((f) => {
  const t = scriptText(f) + (JSX.test(f.file) ? '' : '');
  if (!WEBGL.test(t) || !/setAnimationLoop|requestAnimationFrame|useFrame|<Canvas\b/.test(t)) return [];
  if (/IntersectionObserver|visibilitychange|document\.hidden|frameloop|useInView|\.visible\b/.test(t)) return [];
  return [{ file: f, index: at(f, /setAnimationLoop|requestAnimationFrame|useFrame|<Canvas\b/), detail: 'render loop with no offscreen or hidden-tab pause' }];
});

R['CINE-04'] = (P) => P.files.flatMap((f) => {
  const t = scriptText(f);
  const out = [];
  const m = t.match(/new\s+(?:THREE\.)?WebGL(?:Renderer|1Renderer)\(/);
  if (m && !/try\s*\{[^]*?new\s+(?:THREE\.)?WebGL/.test(t.slice(Math.max(0, m.index - 300), m.index + m[0].length)) && !/isWebGL2?Available|WebGL\.isWebGL|getContext\(\s*['"]webgl/.test(t)) out.push({ file: f, index: at(f, /new\s+(?:THREE\.)?WebGL(?:Renderer|1Renderer)\(/), detail: 'WebGLRenderer created outside try/catch, no WebGL check' });
  for (const el of f.elements) if (el.tag === 'Canvas' && !('fallback' in el.attrs)) { out.push({ file: f, index: el.index, detail: '<Canvas> without a fallback' }); break; }
  return out;
});

R['CINE-05'] = (P) => P.files.flatMap((f) => {
  const t = scriptText(f);
  const out = [];
  if (/ChromaticAberration/.test(t)) out.push({ file: f, index: at(f, /ChromaticAberration/), detail: 'chromatic aberration in the pipeline', value: 'chromatic aberration' });
  const b = t.match(/luminanceThreshold\s*[=:]\s*\{?\s*0(?:\.0+)?\s*\}?(?![.\d])|new\s+UnrealBloomPass\((?:[^()]|\([^()]*\))*,\s*0(?:\.0+)?\s*\)|bloom\w*\.threshold\s*=\s*0(?![.\d])/i);
  if (b) out.push({ file: f, index: at(f, new RegExp(b[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))), detail: 'bloom with threshold 0: everything glows', value: 'bloom' });
  return out;
});

R['CINE-06'] = (P) => P.files.flatMap((f) => {
  const hits = f.elements.filter((el) => el.tag === 'canvas' && el.attrs['aria-hidden'] !== 'true' && !el.attrs['aria-label'] && !el.attrs['aria-labelledby'] && !el.attrs.role && el.children.length === 0);
  return hits.length ? [{ file: f, index: hits[0].index, detail: `${hits.length} canvas elements with no label and not aria-hidden` }] : [];
});

R['CINE-07'] = (P) => P.files.flatMap((f) => {
  const out = [];
  for (const el of f.elements) {
    if (el.tag === 'audio' && ('autoplay' in el.attrs || 'autoPlay' in el.attrs)) out.push({ file: f, index: el.index, detail: '<audio autoplay>' });
    if (el.tag === 'video' && ('autoplay' in el.attrs || 'autoPlay' in el.attrs) && !('muted' in el.attrs)) out.push({ file: f, index: el.index, detail: '<video autoplay> without muted' });
  }
  const h = scriptText(f).match(/autoplay\s*:\s*true/);
  if (h && /Howl|Audio/.test(scriptText(f))) out.push({ file: f, index: at(f, /autoplay\s*:\s*true/), detail: 'audio library with autoplay: true' });
  return out.slice(0, 2);
});

R['CINE-08'] = (P) => P.decls.filter(({ d }) => d.prop === 'cursor' && /^none/.test(d.value.trim()) && /(^|,|\s)(html|body|\*|:root|main|a|button)(\s*[,{:]|$)/.test(d.selector))
  .slice(0, 1).map(({ f, d }) => ({ file: f, index: d.index, detail: `${d.selector} { cursor: none }`, value: 'cursor' }));

R['CINE-09'] = (P) => P.files.flatMap((f) => {
  const t = scriptText(f);
  const out = [];
  if (/GLTFLoader/.test(t) && !/DRACOLoader|MeshoptDecoder|KTX2Loader|useGLTF/.test(t)) out.push({ file: f, index: at(f, /GLTFLoader/), detail: 'GLTFLoader with no Draco, Meshopt or KTX2 decoder' });
  else if (/['"][^'"]+\.gltf['"]/.test(t)) out.push({ file: f, index: at(f, /['"][^'"]+\.gltf['"]/), detail: '.gltf (text plus separate buffers) instead of a compressed .glb' });
  return out;
});

export const STATIC = R;

// ---------------------------------------------------------------- DIRECTION.md

export function readDeclared(file) {
  if (!file || !fs.existsSync(file)) return [];
  const md = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const sec = md.split(/^## /m).find((s) => /^Declared choices/i.test(s));
  if (!sec) return [];
  return sec.split('\n').slice(1).filter((l) => /^\s*[-*] /.test(l)).map((l) => l.replace(/^\s*[-*]\s+/, '').trim()).filter((l) => l && !/^<.*>$/.test(l) && !/^"?<e\.g\./.test(l));
}

export function findDirection(start) {
  let dir = fs.statSync(start).isDirectory() ? start : path.dirname(start);
  for (;;) {
    const f = path.join(dir, 'DIRECTION.md');
    if (fs.existsSync(f)) return f;
    if (fs.existsSync(path.join(dir, '.git')) || path.dirname(dir) === dir) return null;
    dir = path.dirname(dir);
  }
}

// A declared line reads "choice: reason". Only the choice part can declare a rule, so a reason that
// happens to mention a keyword doesn't silence it.
function isDeclared(rule, finding, declared) {
  const lines = declared.map((l) => (l.includes(':') ? l.slice(0, l.indexOf(':')) : l).toLowerCase());
  const keys = [...rule.declare, finding.value].filter(Boolean).map((k) => k.toLowerCase());
  const i = lines.findIndex((l) => keys.some((k) => l.includes(k)));
  return i < 0 ? null : declared[i];
}

// ---------------------------------------------------------------- run

export function buildModel(files, root) {
  const P = { files: [], decls: [], vars: new Map() };
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const decls = cssSegments(file, text).flatMap(parseCss);
    const { elements, texts } = parseMarkup(file, text);
    const f = { file, rel: path.relative(root, file) || path.basename(file), text, starts: lineStarts(text), decls, elements, texts };
    P.files.push(f);
    for (const d of decls) { P.decls.push({ f, d }); if (d.prop.startsWith('--')) P.vars.set(d.prop, d.value); }
  }
  return P;
}

export function detect(targets, { direction } = {}) {
  const files = collectFiles(targets);
  const root = targets.length === 1 && fs.existsSync(targets[0]) && fs.statSync(targets[0]).isDirectory() ? path.resolve(targets[0]) : process.cwd();
  const P = buildModel(files, root);
  const dirFile = direction ?? (targets[0] ? findDirection(path.resolve(targets[0])) : null);
  const declared = readDeclared(dirFile);
  const findings = [];
  for (const [id, fn] of Object.entries(R)) {
    const rule = RULE[id];
    for (const h of fn(P)) {
      const by = isDeclared(rule, h, declared);
      findings.push({ id, severity: rule.severity, category: rule.category, pass: rule.pass, title: rule.title, file: h.file.rel, line: lineAt(h.file.starts, h.index ?? 0), detail: h.detail, fix: rule.fix, ux: rule.ux, declared: by });
    }
  }
  // The template stack: several reflexes at once.
  const reflex = ['TYPE-01', 'COLOR-01', 'LAYOUT-01', 'VIS-01', 'COPY-01'].filter((id) => findings.some((x) => x.id === id && !x.declared));
  if (reflex.length >= 3) {
    const r = RULE['SITE-02'];
    const first = findings.find((x) => x.id === reflex[0]);
    findings.push({ id: 'SITE-02', severity: r.severity, category: r.category, pass: r.pass, title: r.title, file: first.file, line: first.line, detail: `together: ${reflex.join(', ')}`, fix: r.fix, ux: r.ux, declared: null });
  }
  findings.sort((a, b) => SEV[b.severity] - SEV[a.severity] || a.id.localeCompare(b.id, 'en', { numeric: true }) || a.file.localeCompare(b.file) || a.line - b.line);
  return { files: files.length, direction: dirFile ? path.relative(process.cwd(), dirFile) : null, declaredChoices: declared, findings };
}

function report(res, minSev) {
  const live = res.findings.filter((f) => !f.declared && SEV[f.severity] >= SEV[minSev]);
  const decl = res.findings.filter((f) => f.declared);
  const count = (s) => live.filter((f) => f.severity === s).length;
  const lines = [`claudesign detect: ${res.files} files, ${live.length} findings (${count('error')} error, ${count('warn')} warn, ${count('info')} info), ${decl.length} declared`];
  if (res.direction) lines.push(`direction: ${res.direction}`);
  for (const f of live) {
    lines.push('', `${f.severity.padEnd(5)}  ${f.id.padEnd(9)}  ${f.title}`, `       ${f.file}:${f.line}  ${f.detail}`, `       fix: ${f.fix}`);
  }
  if (decl.length) {
    lines.push('', 'Declared in DIRECTION.md (kept, not slop):');
    for (const f of decl) lines.push(`  ${f.id.padEnd(9)} ${f.file}:${f.line}  ${f.detail}  <- "${f.declared}"`);
  }
  lines.push('', 'Static rules only. Run `audit` for rendered checks and walk the review-tier rules in reference/unslop/catalog.md.');
  return lines.join('\n');
}

export async function run(args) {
  const opt = { json: false, strict: false, min: 'info', direction: undefined };
  const targets = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--json') opt.json = true;
    else if (a === '--strict') opt.strict = true;
    else if (a === '--min') opt.min = args[++i];
    else if (a === '--direction') opt.direction = path.resolve(args[++i]);
    else if (a === '--help' || a === '-h') { console.log('Usage: claudesign detect <path...> [--json] [--strict] [--min info|warn|error] [--direction DIRECTION.md]\nExit code 1 on any undeclared error (and on warnings with --strict).'); return 0; }
    else targets.push(a);
  }
  if (!SEV[opt.min]) { console.error(`--min must be info, warn or error`); return 2; }
  if (!targets.length) targets.push('.');
  // Paths under different DIRECTION.md files are different sites: check each on its own, so one site's fonts,
  // colours and declared choices never count against another's.
  const groups = new Map();
  for (const t of targets) {
    const key = opt.direction ?? (fs.existsSync(t) ? findDirection(path.resolve(t)) : null) ?? '';
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }
  const results = [...groups.values()].map((ts) => detect(ts, { direction: opt.direction }));
  if (opt.json) console.log(JSON.stringify(results.length === 1 ? results[0] : results, null, 2));
  else console.log(results.map((r) => report(r, opt.min)).join('\n\n'));
  const live = results.flatMap((r) => r.findings.filter((f) => !f.declared));
  return live.some((f) => f.severity === 'error' || (opt.strict && f.severity === 'warn')) ? 1 : 0;
}
