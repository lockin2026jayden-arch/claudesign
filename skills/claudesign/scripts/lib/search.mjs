// BM25 search over everything Claudesign knows: effects, UX evidence, slop rules, palettes, fonts.
// Usage: claudesign search <query> [--domain effect|ux|rule|palette|font] [--limit N] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
export const DOMAINS = ['effect', 'ux', 'rule', 'palette', 'font'];

const STOP = new Set(('a an and are as at be but by for from has have how if in into is it its of on or so than that the ' +
  'their them then there these they this to was were what when where which while who why will with without you your').split(' '));

// Lowercase words, light suffix stripping so "cards" finds "card" and "scrolling" finds "scroll".
export function tokens(text) {
  return String(text ?? '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w))
    .map((w) => w.length > 4 ? w.replace(/(?:ing|ed|es|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w);
}

const join = (...xs) => xs.flat(Infinity).filter(Boolean).join(' ');

// Each document: weighted fields (title counts most), plus what to print.
export function corpus() {
  const docs = [];
  const add = (domain, id, title, fields, snippet, where) => docs.push({ domain, id, title, fields, snippet, where });

  for (const e of read('effects.json').effects)
    add('effect', e.id, e.title,
      [[join(e.id.replace(/-/g, ' '), e.title), 3], [join(e.family, e.best_for, e.earned_when), 2],
        [join(e.never_for, e.slop_when, e.stack, e.seen_at, e.reduced_motion, e.cost), 1]],
      e.best_for, e.source);

  for (const r of read('ux-evidence.json').records)
    add('ux', r.id, r.title,
      [[r.title, 3], [join(r.principle, r.user_problem), 2],
        [join(r.why_it_works, r.implementation, r.examples, r.mistakes, r.when_not, r.evaluate), 1]],
      r.principle, r.file);

  const rules = read('slop-rules.json');
  for (const r of rules.rules)
    add('rule', r.id, r.title,
      [[r.title, 3], [join(rules.categories[r.category], r.declare, r.why), 2], [r.fix, 1]],
      r.why, 'reference/unslop/catalog.md');

  for (const p of read('palettes.json').palettes)
    add('palette', p.id, p.name,
      [[join(p.name, p.id.replace(/-/g, ' ')), 3], [join(p.mood, p.worlds, p.styles), 2],
        [join(p.notes, p.temperature?.field, p.temperature?.accent), 1]],
      `${p.mood}. Worlds: ${p.worlds.join(', ')}`, `claudesign palette ${p.id}`);

  const fonts = read('fonts.json');
  for (const f of fonts.families)
    add('font', f.family, f.family,
      [[f.family, 3], [join(f.voice, f.class, f.roles), 2], [join(f.seen_at, f.stands_in_for, f.caution, f.note, f.source, f.license), 1]],
      `${f.class}; ${f.voice} (${f.license})`, 'data/fonts.json');
  for (const p of fonts.pairings)
    add('font', p.id, `${p.display} + ${p.text}${p.mono ? ' + ' + p.mono : ''}`,
      [[join(p.display, p.text, p.mono), 3], [join(p.character, p.registers, p.styles), 2], [p.tune, 1]],
      `${p.character.join(', ')}; ${p.tune}`, 'data/fonts.json');

  return docs;
}

// Okapi BM25 with field weights applied as term-frequency multipliers.
export function search(query, { domain, limit = 8, docs = corpus() } = {}) {
  const pool = domain ? docs.filter((d) => d.domain === domain) : docs;
  const k1 = 1.2, b = 0.75;
  const indexed = pool.map((d) => {
    const tf = new Map();
    let len = 0;
    for (const [text, w] of d.fields) for (const t of tokens(text)) { tf.set(t, (tf.get(t) || 0) + w); len += w; }
    return { d, tf, len };
  });
  const avg = indexed.reduce((s, x) => s + x.len, 0) / (indexed.length || 1);
  const df = new Map();
  for (const x of indexed) for (const t of x.tf.keys()) df.set(t, (df.get(t) || 0) + 1);

  const q = [...new Set(tokens(query))];
  const exact = query.trim().toUpperCase();
  const N = indexed.length;
  return indexed.map(({ d, tf, len }) => {
    let score = 0;
    for (const t of q) {
      const f = tf.get(t);
      if (!f) continue;
      const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5));
      score += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * len / avg));
    }
    if (d.id.toUpperCase() === exact) score += 100;          // an exact id always comes first
    return { domain: d.domain, id: d.id, title: d.title, score: +score.toFixed(3), snippet: d.snippet, where: d.where };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}

const clip = (s, n) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };

export function run(args) {
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const raw = opt('--domain');
  const domain = raw && !DOMAINS.includes(raw) && DOMAINS.includes(raw.replace(/s$/, '')) ? raw.replace(/s$/, '') : raw;   // "effects" means effect
  const limit = Number(opt('--limit') || 8);
  const asJson = args.includes('--json');
  const query = args.filter((a) => a !== '--json').join(' ');
  if (!query) {
    console.log(`Usage: claudesign search <query> [--domain ${DOMAINS.join('|')}] [--limit N] [--json]`);
    return 1;
  }
  if (domain && !DOMAINS.includes(domain)) { console.error(`Unknown domain "${domain}". Use one of: ${DOMAINS.join(', ')}`); return 1; }
  const hits = search(query, { domain, limit });
  if (asJson) { console.log(JSON.stringify(hits, null, 2)); return 0; }
  if (!hits.length) { console.log(`No matches for "${query}".`); return 0; }
  for (const h of hits) {
    console.log(`${h.domain.padEnd(7)} ${h.id}  ${h.id === h.title ? '' : h.title}`);
    console.log(`        ${clip(h.snippet, 110)}`);
    console.log(`        ${h.where}\n`);
  }
  return 0;
}
