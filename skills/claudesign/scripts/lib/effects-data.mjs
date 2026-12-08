// Build data/effects.json from reference/effects/<family>/<id>.md.
// The markdown records are the source of truth; this file only extracts them. Used by `index`.
import fs from 'node:fs';
import path from 'node:path';

const FAMILIES = ['site', 'type', 'transitions', 'components'];

// Dependencies named in a record's stack line, mapped to the package a project would install.
// Text outside parentheses is required; a parenthetical names an optional upgrade, unless it says "no …".
const DEPS = [
  [/three/i, 'three'],
  [/gsap|splittext|morphsvg|flip|scrolltrigger/i, 'gsap'],
  [/lenis/i, 'lenis'],
  [/rapier/i, '@dimforge/rapier3d-compat'],
];

function sections(md) {
  const out = {};
  let key = null;
  for (const line of md.split('\n')) {
    const h = line.match(/^## (.+)$/);
    if (h) { key = h[1].trim().toLowerCase(); out[key] = []; continue; }
    if (key) out[key].push(line);
  }
  for (const k in out) out[k] = out[k].join('\n').trim();
  return out;
}

const depsIn = text => [...new Set(DEPS.filter(([re]) => re.test(text)).map(([, d]) => d))];
const bullets = text => (text || '').split('\n').filter(l => /^- /.test(l)).map(l => l.slice(2).trim());
const plain = text => (text || '').replace(/\s*\n\s*/g, ' ').trim();

export function parseEffect(file) {
  const md = fs.readFileSync(file, 'utf8');
  const title = md.match(/^# (.+)$/m)?.[1].trim();
  const head = md.match(/^`id: ([a-z0-9-]+)` · family: ([a-z]+) · cost: ([^·]+?) · stack: (.+)$/m);
  if (!head) throw new Error(`${file}: header line must read "\`id: …\` · family: … · cost: … · stack: …"`);
  const [, id, family, cost, stack] = head;
  const demo = md.match(/^Demo: `([^`]+)`/m)?.[1] ?? null;
  const s = sections(md);
  const best = s['best for · never for'] || '';
  const fallback = bullets(s['fallback ladder']).map(b => {
    const m = b.match(/^\*\*([^*]+?):?\*\*:?\s*(?:\(([^)]+)\):?\s*)?(.*)$/);
    return m ? { tier: m[1].toLowerCase(), when: m[2] ?? null, what: m[3].trim() } : { tier: null, when: null, what: b };
  });
  const seen = plain(s['seen at']);
  return {
    id, title, family, cost: cost.trim(), stack: stack.trim(),
    deps: depsIn(stack.replace(/\([^)]*\)/g, '')),
    optional_deps: depsIn((stack.match(/\(([^)]*)\)/g) || []).filter(p => !/^\(no /i.test(p)).join(' '))
      .filter(d => !depsIn(stack.replace(/\([^)]*\)/g, '')).includes(d)),
    demo,
    seen_at: /^Not observed/i.test(seen) ? null : seen,
    best_for: plain(best.match(/\*\*Best for:\*\*([\s\S]*?)(?=\n- \*\*|$)/)?.[1]),
    never_for: plain(best.match(/\*\*Never for:\*\*([\s\S]*?)$/)?.[1]),
    earned_when: plain(s['earned when']),
    slop_when: plain(s['slop when']),
    fallback,
    reduced_motion: plain(s['reduced motion']),
    a11y: [...new Set((s['accessibility'] || '').match(/UX-[A-Z0-9]+-\d{3}/g) || [])].sort(),
    source: path.relative(path.resolve(path.dirname(file), '../../..'), file),
  };
}

export function buildEffects(skillRoot) {
  const base = path.join(skillRoot, 'reference/effects');
  const effects = [];
  for (const fam of FAMILIES) {
    const dir = path.join(base, fam);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()) {
      const e = parseEffect(path.join(dir, f));
      if (e.family !== fam) throw new Error(`${fam}/${f}: header says family "${e.family}"`);
      if (`${e.id}.md` !== f) throw new Error(`${fam}/${f}: header id "${e.id}" does not match the file name`);
      effects.push(e);
    }
  }
  return {
    $note: 'Generated from reference/effects/*/*.md by `claudesign index`. Edit the markdown, not this file.',
    count: effects.length,
    effects,
  };
}
