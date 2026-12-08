import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildUx, validate, run as runIndex } from '../skills/claudesign/scripts/lib/index.mjs';
import { buildEffects } from '../skills/claudesign/scripts/lib/effects-data.mjs';
import { search, tokens, corpus } from '../skills/claudesign/scripts/lib/search.mjs';
import { budget, imageSize, inspectModel, gpuBytes } from '../skills/claudesign/scripts/lib/budget.mjs';
import { loadPlaywright } from '../skills/claudesign/scripts/lib/browser.mjs';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const SKILL = here('../skills/claudesign');
const quiet = async (fn) => { const log = console.log; console.log = () => {}; try { return await fn(); } finally { console.log = log; } };

// ---------- index ----------

test('index: 88 UX records across ten domains, every field present', () => {
  const ux = buildUx();
  assert.equal(ux.count, 88);
  assert.equal(new Set(ux.records.map((r) => r.domain)).size, 10);
  for (const r of ux.records) {
    for (const k of ['principle', 'user_problem', 'why_it_works', 'implementation', 'examples', 'mistakes', 'when_not', 'evaluate', 'confidence'])
      assert.ok(r[k], `${r.id} ${k}`);
    assert.ok(r.sources.some((s) => /https?:\/\//.test(s)), `${r.id} has a source URL`);
  }
});

test('index: code blocks and tables inside a record keep their lines', () => {
  const ux = buildUx();
  const states = ux.records.find((r) => r.id === 'UX-INT-002').implementation;
  assert.match(states, /^```css\n\.btn \{/m);
  assert.match(states, /\n```\nFocus needs/);
  assert.match(ux.records.find((r) => r.id === 'UX-USE-001').implementation, /\| Expected wait \| Feedback \|\n\|---\|---\|/);
});

test('index: all data files are valid together, and the generated files are current', async () => {
  assert.deepEqual(validate({ ux: buildUx(), effects: buildEffects(SKILL) }), []);
  assert.equal(await quiet(() => runIndex(['--check'])), 0, 'run `claudesign index` and commit the result');
});

test('index: validation catches a broken cross-reference', () => {
  const ux = buildUx();
  const effects = buildEffects(SKILL);
  effects.effects[0].a11y = ['UX-MOT-999'];
  ux.records[0].principle += ' See UX-PSY-404.';
  const errs = validate({ ux, effects });
  assert.ok(errs.some((e) => /UX-MOT-999/.test(e)));
  assert.ok(errs.some((e) => /UX-PSY-404/.test(e)));
});

// ---------- search ----------

test('search: tokens drop stop words and plural endings', () => {
  assert.deepEqual(tokens('The cards are scrolling'), ['card', 'scroll']);
});

test('search: covers every domain and ranks the obvious answer first', () => {
  const docs = corpus();
  for (const d of ['effect', 'ux', 'rule', 'palette', 'font']) assert.ok(docs.some((x) => x.domain === d), d);
  assert.equal(search('marquee')[0].id, 'filmstrip-marquee');
  assert.equal(search('CINE-01')[0].id, 'CINE-01');
  assert.equal(search('ux-a11y-003')[0].id, 'UX-A11Y-003');
  assert.equal(search('focus visible keyboard', { domain: 'ux' })[0].id, 'UX-A11Y-003');
  assert.equal(search('gradient text')[0].id, 'VIS-02');
  assert.ok(search('serif', { domain: 'font' }).every((h) => h.domain === 'font'));
  assert.deepEqual(search('zzzzqx'), []);
});

// ---------- budget ----------

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'claudesign-budget-'));

function png(w, h) {
  const b = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
  b.writeUInt32BE(13, 8); b.write('IHDR', 12, 'ascii'); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20);
  return b;
}
function ktx2(w, h) {
  const b = Buffer.alloc(80);
  Buffer.from([0xab, 0x4b, 0x54, 0x58, 0x20, 0x32, 0x30, 0xbb, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
  b.writeUInt32LE(w, 20); b.writeUInt32LE(h, 24);
  return b;
}
// A GLB with one mesh of `tris` indexed triangles, used by `nodes` nodes, and the given embedded images.
function glb({ tris = 1000, nodes = 1, images = [], ext = [], instances = 0 }) {
  const verts = tris * 3;
  const bin = [];
  let off = 0;
  const views = [], push = (buf) => { const pad = (4 - (buf.length % 4)) % 4; views.push({ buffer: 0, byteOffset: off, byteLength: buf.length }); bin.push(buf, Buffer.alloc(pad)); off += buf.length + pad; return views.length - 1; };
  const pos = push(Buffer.alloc(verts * 12)), idx = push(Buffer.alloc(tris * 3 * 4));
  const accessors = [
    { bufferView: pos, componentType: 5126, count: verts, type: 'VEC3' },
    { bufferView: idx, componentType: 5125, count: tris * 3, type: 'SCALAR' },
  ];
  const imgs = images.map((buf, i) => ({ bufferView: push(buf), mimeType: 'image/png', name: `tex${i}` }));
  const json = { asset: { version: '2.0' }, extensionsUsed: ext, scene: 0, scenes: [{ nodes: [...Array(nodes).keys()] }],
    nodes: [...Array(nodes)].map(() => ({ mesh: 0 })), meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
    accessors, bufferViews: views, buffers: [{ byteLength: off }], images: imgs };
  if (instances) {
    accessors.push({ bufferView: push(Buffer.alloc(instances * 12)), componentType: 5126, count: instances, type: 'VEC3' });
    json.nodes[0].extensions = { EXT_mesh_gpu_instancing: { attributes: { TRANSLATION: 2 } } };
    json.extensionsUsed.push('EXT_mesh_gpu_instancing');
  }
  const binBuf = Buffer.concat(bin);
  let js = Buffer.from(JSON.stringify(json));
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(12);
  head.write('glTF', 0, 'ascii'); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + binBuf.length, 8);
  const ch = (type, data) => { const h = Buffer.alloc(8); h.writeUInt32LE(data.length, 0); h.writeUInt32LE(type, 4); return Buffer.concat([h, data]); };
  return Buffer.concat([head, ch(0x4e4f534a, js), ch(0x004e4942, binBuf)]);
}

test('budget: reads image sizes from headers', () => {
  assert.deepEqual(imageSize(png(512, 256)), { format: 'png', w: 512, h: 256 });
  assert.deepEqual(imageSize(ktx2(2048, 1024)), { format: 'ktx2', w: 2048, h: 1024 });
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0x00, 0x02, 0x00, 0x03, ...Array(20).fill(0)]);
  assert.deepEqual(imageSize(jpeg), { format: 'jpeg', w: 512, h: 256 });
  // 2048² RGBA with mips is about 22.4 MB; KTX2 stays block-compressed, a quarter of that.
  assert.equal(Math.round(gpuBytes({ format: 'png', w: 2048, h: 2048 }) / 1e5) / 10, 22.4);
  assert.ok(Math.abs(gpuBytes({ format: 'ktx2', w: 2048, h: 2048 }) * 4 - gpuBytes({ format: 'png', w: 2048, h: 2048 })) < 4);
});

test('budget: counts triangles per node, draw calls, and GPU instancing', () => {
  const dir = tmp();
  try {
    fs.writeFileSync(path.join(dir, 'a.glb'), glb({ tris: 1000, nodes: 3, images: [png(1024, 1024)] }));
    fs.writeFileSync(path.join(dir, 'b.glb'), glb({ tris: 500, instances: 40 }));
    const a = inspectModel(path.join(dir, 'a.glb')), b = inspectModel(path.join(dir, 'b.glb'));
    assert.equal(a.triangles, 3000);
    assert.equal(a.draws, 3);
    assert.deepEqual(a.textures.map((t) => [t.format, t.w, t.h]), [['png', 1024, 1024]]);
    assert.equal(b.triangles, 20000);
    assert.equal(b.draws, 1, 'one instanced draw covers every copy');
    assert.ok(b.instanced);
  } finally { fs.rmSync(dir, { recursive: true }); }
});

test('budget: flags over-budget totals, raw textures and odd sizes, and passes a lean folder', () => {
  const dir = tmp();
  try {
    fs.writeFileSync(path.join(dir, 'heavy.glb'), glb({ tris: 400000, images: [png(4096, 4096)] }));
    fs.writeFileSync(path.join(dir, 'odd.png'), png(1920, 1080));
    const r = budget([dir]);
    const msgs = r.problems.map((p) => `${p.level} ${p.msg}`).join('\n');
    assert.match(msgs, /^error Largest model .* over the desktop budget/m);
    assert.match(msgs, /Meshes are not compressed/);
    assert.match(msgs, /decoded to full RGBA/);
    assert.match(msgs, /4096×4096 is above the 2048 ceiling/);
    assert.match(msgs, /1920×1080 is not a power of two/);
    const mobile = budget([dir], { mobile: true });
    assert.ok(mobile.problems.some((p) => /Triangles .* over the mobile budget/.test(p.msg)));

    const lean = tmp();
    fs.writeFileSync(path.join(lean, 'hero.glb'), glb({ tris: 2000, images: [ktx2(1024, 1024)], ext: ['EXT_meshopt_compression', 'KHR_texture_basisu'] }));
    const ok = budget([lean]);
    assert.deepEqual(ok.problems, []);
    assert.equal(ok.models[0].compression.mesh, 'meshopt');
    fs.rmSync(lean, { recursive: true });
  } finally { fs.rmSync(dir, { recursive: true }); }
});

// ---------- audit (needs playwright-core and Chrome; skipped without them) ----------

const pw = await loadPlaywright();

test('audit: every browser-tier rule fires on the fixture built to fail', { skip: !pw && 'playwright-core not found', timeout: 180000 }, async () => {
  const { audit } = await import('../skills/claudesign/scripts/lib/audit.mjs');
  const out = tmp();
  try {
    const { m } = await audit(here('./fixtures/audit/bad.html'), { wait: 1200, out });
    const fired = new Set(m.findings.map((f) => f.id));
    const rules = JSON.parse(fs.readFileSync(path.join(SKILL, 'data/slop-rules.json'), 'utf8')).rules;
    const browserIds = rules.filter((r) => r.tier === 'browser').map((r) => r.id);
    assert.deepEqual(browserIds.filter((id) => !fired.has(id)), []);
    assert.ok(m.findings.some((f) => f.title === 'Weak focus ring' && /pale focus ring/.test(f.detail)), 'weak focus ring');
    for (const f of ['1440.png', '834.png', '390.png', '1440-reduced.png', '1440-blur5.jpg', 'audit.md', 'audit.json']) assert.ok(fs.existsSync(path.join(out, f)), f);
  } finally { fs.rmSync(out, { recursive: true }); }
});
