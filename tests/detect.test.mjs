import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { RULES, STATIC, detect, readDeclared, run, toOklch } from '../skills/claudesign/scripts/lib/detect.mjs';
import { renderCatalog } from '../skills/claudesign/scripts/lib/slop-catalog.mjs';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const SLOP = here('./fixtures/slop');
const EDITORIAL = here('./fixtures/editorial');
const EDITORIAL_DIRECTION = here('./fixtures/editorial-direction.md');
const EXAMPLES = here('../examples');
const CATALOG = here('../skills/claudesign/reference/unslop/catalog.md');
const COMPOSITE = new Set(['SITE-02']);                // computed from other findings inside detect()

const staticIds = RULES.filter((r) => r.tier === 'static').map((r) => r.id);
const ids = (res) => new Set(res.findings.map((f) => f.id));

test('rules: unique ids, valid fields, no em or en dashes in rule text', () => {
  assert.equal(new Set(RULES.map((r) => r.id)).size, RULES.length);
  for (const r of RULES) {
    assert.match(r.id, /^(SYS|VIS|TYPE|COLOR|LAYOUT|MOTION|COPY|IMG|QUAL|SITE|CINE)-\d{2}$/, r.id);
    assert.equal(r.category, r.id.split('-')[0], r.id);
    assert.ok(['static', 'browser', 'review'].includes(r.tier), r.id);
    assert.ok(['error', 'warn', 'info'].includes(r.severity), r.id);
    assert.ok(r.title && r.why && r.fix, r.id);
    assert.doesNotMatch(r.title + r.why + r.fix, /[–—]/, r.id);
  }
});

test('every static rule has an implementation, and every implementation has a rule', () => {
  const implemented = new Set([...Object.keys(STATIC), ...COMPOSITE]);
  assert.deepEqual([...implemented].sort(), [...staticIds].sort());
});

test('every static rule fires on a fixture built to trigger it', () => {
  const fired = new Set([...ids(detect([SLOP])), ...ids(detect([EDITORIAL]))]);
  const missing = staticIds.filter((id) => !fired.has(id));
  assert.deepEqual(missing, [], `rules that never fired: ${missing.join(', ')}`);
});

test('the slop fixture is recognised as the default AI template', () => {
  const res = detect([SLOP]);
  const site = res.findings.find((f) => f.id === 'SITE-02');
  assert.ok(site, 'SITE-02 should fire');
  assert.equal(site.severity, 'error');
});

test('findings point at the right file and line', () => {
  const res = detect([SLOP]);
  const find = (id) => res.findings.find((f) => f.id === id);
  assert.deepEqual([find('QUAL-03').file, find('QUAL-03').line], ['page2.html', 3]);
  assert.deepEqual([find('CINE-02').file, find('CINE-02').line], ['app.js', 9]);
  assert.equal(find('TYPE-01').file, 'style.css');
  assert.match(find('COPY-03').detail, /10,000\+ teams/);
});

test('the Claude-default editorial look is flagged, and kept when DIRECTION.md declares it', () => {
  const plain = detect([EDITORIAL]);
  assert.deepEqual([...ids(plain)], ['SITE-01']);
  assert.equal(plain.findings[0].declared, null);
  const declared = detect([EDITORIAL], { direction: EDITORIAL_DIRECTION });
  assert.equal(declared.findings.length, 1);
  assert.match(declared.findings[0].declared, /^cream paper/);
});

test('declared lines: only the part before the colon can declare a rule', () => {
  const lines = readDeclared(EDITORIAL_DIRECTION);
  assert.equal(lines.length, 1);
  const tmp = here('./fixtures/tmp-direction.md');
  fs.writeFileSync(tmp, '## Declared choices\n- partner logos: they scroll past slowly\n- <e.g. "placeholder">\n');
  try {
    assert.deepEqual(readDeclared(tmp), ['partner logos: they scroll past slowly']);
    const res = detect([SLOP], { direction: tmp });
    assert.equal(res.findings.find((f) => f.id === 'MOTION-04').declared, null, 'the reason mentions scroll, the choice does not');
  } finally { fs.unlinkSync(tmp); }
});

test("Claudesign's own examples pass with no errors or warnings", () => {
  const res = detect([EXAMPLES]);
  const live = res.findings.filter((f) => !f.declared && f.severity !== 'info');
  assert.deepEqual(live.map((f) => `${f.id} ${f.file}:${f.line} ${f.detail}`), []);
});

test('the CLI exits 1 on undeclared errors and 0 on a clean tree', async () => {
  const log = console.log;
  console.log = () => {};
  try {
    assert.equal(await run([SLOP]), 1);
    assert.equal(await run([EDITORIAL]), 0);
    assert.equal(await run([EDITORIAL, '--strict']), 1);
    assert.equal(await run([EDITORIAL, '--strict', '--direction', EDITORIAL_DIRECTION]), 0);
  } finally { console.log = log; }
});

test('the CLI checks paths under different DIRECTION.md files as separate sites', async () => {
  const TEMPLATES = here('../skills/claudesign/templates');
  const out = [];
  const log = console.log;
  console.log = (s) => out.push(s);
  try {
    // Together, the examples' and the templates' fonts are more than three families (TYPE-02).
    assert.equal(await run([EXAMPLES, TEMPLATES, '--json']), 0);
  } finally { console.log = log; }
  const results = JSON.parse(out.join(''));
  assert.equal(results.length, 2);
  assert.ok(results.every((r) => !r.findings.some((f) => f.id === 'TYPE-02')));
});

test('color parsing used by the gradient and cream rules', () => {
  const v = toOklch('#8b5cf6'), b = toOklch('rgb(59 130 246)'), p = toOklch('hsl(330 80% 60%)'), c = toOklch('#f3ecdf');
  assert.ok(v.h > 285 && v.h < 335, `violet hue ${v.h}`);
  assert.ok(b.h > 220 && b.h < 285, `blue hue ${b.h}`);
  assert.ok(p.h >= 335 || p.h < 15, `pink hue ${p.h}`);
  assert.ok(c.l > 0.9 && c.c > 0.012 && c.h > 45 && c.h < 110, 'cream');
  assert.equal(toOklch('oklch(.6 .1 200)').h, 200);
  assert.equal(toOklch('not-a-color'), null);
});

test('catalog.md is current with slop-rules.json', () => {
  assert.equal(fs.readFileSync(CATALOG, 'utf8'), renderCatalog(), 'regenerate it with renderCatalog() (the index verb does this)');
});

test('catalog.md documents every rule id, and only those', () => {
  const md = fs.readFileSync(CATALOG, 'utf8');
  const inDoc = new Set(md.match(/\b(?:SYS|VIS|TYPE|COLOR|LAYOUT|MOTION|COPY|IMG|QUAL|SITE|CINE)-\d{2}\b/g));
  assert.deepEqual([...inDoc].sort(), RULES.map((r) => r.id).sort());
});
