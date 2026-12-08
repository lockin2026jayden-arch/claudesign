// Rebuild data/*.json from the markdown sources, then check every data file against the others.
// Markdown is the source for ux-evidence.json and effects.json; slop-rules.json is the source for catalog.md.
// Usage: claudesign index [--check]   (--check writes nothing and exits 1 if a generated file is stale)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildEffects } from './effects-data.mjs';
import { renderCatalog, CATALOG_PATH } from './slop-catalog.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA = path.join(ROOT, 'data');
const KNOWLEDGE = path.join(ROOT, 'reference', 'ux', 'knowledge');

const FIELDS = [
  ['Principle', 'principle'],
  ['User problem', 'user_problem'],
  ['Why it works', 'why_it_works'],
  ['Implementation', 'implementation'],
  ['Effective examples', 'examples'],
  ['Mistakes / anti-patterns', 'mistakes'],
  ['When it does not apply', 'when_not'],
  ['How to evaluate', 'evaluate'],
  ['Sources', 'sources'],
  ['Confidence', 'confidence'],
];
const REQUIRED = FIELDS.map(([, k]) => k);
const DOMAINS = { PSY: 'psychology', IA: 'information architecture', INT: 'interaction', USE: 'usability',
  VIS: 'visual communication', RSP: 'responsive', A11Y: 'accessibility', MOT: 'motion', COPY: 'content', EVAL: 'evaluation' };

// One record: "### UX-XXX-NNN · Title", then "- Field: text" bullets whose text may wrap onto indented lines.
export function parseUxFile(file) {
  const md = fs.readFileSync(file, 'utf8');
  const records = [];
  let rec = null, field = null, fence = false, afterBlock = false;
  const label = new Map(FIELDS);
  for (const line of md.split('\n')) {
    const h = line.match(/^### (UX-([A-Z0-9]+)-\d{3}) · (.+)$/);
    if (h) {
      rec = { id: h[1], domain: h[2], title: h[3].trim(), file: path.relative(ROOT, file) };
      records.push(rec); field = null; continue;
    }
    if (/^#{1,3} /.test(line)) { rec = null; field = null; continue; }
    if (!rec) continue;
    const b = line.match(/^- ([A-Za-z /-]+?)( \([^)]*\))?:\s*(.*)$/);
    if (b && label.has(b[1])) { field = label.get(b[1]); afterBlock = false; rec[field] = ((b[2] || '') + ' ' + b[3]).trim(); continue; }
    if (field && (fence || /^\s+\S/.test(line))) {
      // Code, tables and list items keep their own lines; wrapped prose joins with a space.
      const marker = /^\s*```/.test(line);
      const block = fence || marker || /^\s*\|/.test(line);
      const keep = block || afterBlock || /^\s+(?:-|\d+\.)\s/.test(line);
      rec[field] = (rec[field] + (keep ? '\n' : ' ') + (fence || marker ? line.replace(/^ {2}/, '') : line.trim())).trim();
      if (marker) fence = !fence;
      afterBlock = block;
      continue;
    }
    else if (line.trim() === '') field = null;
  }
  for (const r of records) {
    r.sources = (r.sources || '').split(/\s*;\s*/).map((s) => s.trim()).filter(Boolean);
    r.confidence_level = /^established/.test(r.confidence || '') ? 'established'
      : /^emerging/.test(r.confidence || '') ? 'emerging' : 'practitioner consensus';
  }
  return records;
}

export function buildUx() {
  const files = fs.readdirSync(KNOWLEDGE).filter((f) => /^\d\d-.+\.md$/.test(f)).sort();
  const records = files.flatMap((f) => parseUxFile(path.join(KNOWLEDGE, f)));
  return {
    $note: 'Generated from reference/ux/knowledge/*.md by `claudesign index`. Edit the markdown, not this file.',
    domains: DOMAINS,
    count: records.length,
    records,
  };
}

const read = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const json = (o) => JSON.stringify(o, null, 2) + '\n';

// Cross-file checks. Returns a list of problems; empty means valid.
export function validate({ ux, effects, rules = read('slop-rules.json'), palettes = read('palettes.json'),
  fonts = read('fonts.json'), easings = read('easings.json') }) {
  const errs = [];
  const err = (m) => errs.push(m);

  const uxIds = new Set();
  for (const r of ux.records) {
    if (uxIds.has(r.id)) err(`ux: duplicate id ${r.id}`);
    uxIds.add(r.id);
    if (!DOMAINS[r.domain]) err(`ux: ${r.id} has unknown domain ${r.domain}`);
    for (const k of REQUIRED) if (!r[k] || (Array.isArray(r[k]) && !r[k].length)) err(`ux: ${r.id} is missing ${k}`);
    if (!r.sources.some((s) => /https?:\/\//.test(s))) err(`ux: ${r.id} has no source URL`);
  }
  // Cross-references inside the UX text must resolve.
  for (const r of ux.records) {
    const text = FIELDS.map(([, k]) => r[k]).flat().join(' ');
    for (const ref of text.match(/UX-[A-Z0-9]+-\d{3}/g) || []) if (!uxIds.has(ref)) err(`ux: ${r.id} cites unknown ${ref}`);
  }

  const effIds = new Set(effects.effects.map((e) => e.id));
  if (effIds.size !== effects.effects.length) err('effects: duplicate id');
  for (const e of effects.effects) {
    for (const k of ['title', 'cost', 'stack', 'best_for', 'never_for', 'earned_when', 'slop_when', 'reduced_motion'])
      if (!e[k]) err(`effects: ${e.id} is missing ${k}`);
    if (!e.fallback.length) err(`effects: ${e.id} has no fallback ladder`);
    if (!e.a11y.length) err(`effects: ${e.id} cites no UX evidence`);
    for (const a of e.a11y) if (!uxIds.has(a)) err(`effects: ${e.id} cites unknown ${a}`);
    if (e.demo && !fs.existsSync(path.join(ROOT, '..', '..', e.demo))) err(`effects: ${e.id} demo ${e.demo} not found`);
  }

  const ruleIds = new Set();
  for (const r of rules.rules) {
    if (ruleIds.has(r.id)) err(`rules: duplicate id ${r.id}`);
    ruleIds.add(r.id);
    if (!rules.categories[r.category]) err(`rules: ${r.id} has unknown category`);
    if (!rules.tiers[r.tier]) err(`rules: ${r.id} has unknown tier ${r.tier}`);
    for (const u of r.ux) if (!uxIds.has(u)) err(`rules: ${r.id} cites unknown ${u}`);
  }

  const palIds = new Set();
  for (const p of palettes.palettes) {
    if (palIds.has(p.id)) err(`palettes: duplicate id ${p.id}`);
    palIds.add(p.id);
    if (p.colors?.length !== 3) err(`palettes: ${p.id} needs exactly three colors`);
    for (const c of p.colors || []) if (!/^#[0-9A-Fa-f]{6}$/.test(c.hex)) err(`palettes: ${p.id} bad hex ${c.hex}`);
  }

  const fams = new Set(fonts.families.map((f) => f.family));
  for (const p of fonts.pairings) for (const role of ['display', 'text', 'mono'])
    if (p[role] && !fams.has(p[role])) err(`fonts: pairing ${p.id} ${role} "${p[role]}" is not a known family`);

  for (const [name, f] of Object.entries(easings.families)) for (const c of f.curves)
    if (!easings.curves[c]) err(`easings: family ${name} uses unknown curve ${c}`);

  return errs;
}

export async function run(args) {
  const check = args.includes('--check');
  const ux = buildUx();
  const effects = buildEffects(ROOT);
  const catalog = renderCatalog();
  const outputs = [
    [path.join(DATA, 'ux-evidence.json'), json(ux)],
    [path.join(DATA, 'effects.json'), json(effects)],
    [CATALOG_PATH, catalog],
  ];

  let stale = 0;
  for (const [file, text] of outputs) {
    const rel = path.relative(ROOT, file);
    const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text;
    if (check) { if (!same) { stale++; console.log(`stale    ${rel}`); } else console.log(`current  ${rel}`); }
    else { if (!same) fs.writeFileSync(file, text); console.log(`${same ? 'current ' : 'wrote   '} ${rel}`); }
  }

  const errs = validate({ ux, effects });
  console.log(`\n${ux.count} UX records, ${effects.count} effects, ${read('slop-rules.json').rules.length} slop rules, ` +
    `${read('palettes.json').palettes.length} palettes, ${read('fonts.json').families.length} font families`);
  for (const e of errs) console.log(`invalid  ${e}`);
  if (!errs.length) console.log('All data files valid.');
  return errs.length || stale ? 1 : 0;
}
