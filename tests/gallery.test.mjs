import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EX = fileURLToPath(new URL('../examples/', import.meta.url));
const page = fs.readFileSync(path.join(EX, 'index.html'), 'utf8');
const hrefs = new Set([...page.matchAll(/href="([^"#]+)"/g)].map((m) => m[1]));
const srcs = [...page.matchAll(/src="(thumbs\/[^"]+)"/g)].map((m) => m[1]);
const effects = JSON.parse(fs.readFileSync(new URL('../skills/claudesign/data/effects.json', import.meta.url), 'utf8')).effects;

test('gallery: links every demo file in examples/ (except _shared)', () => {
  const demos = fs.readdirSync(EX, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && d.name !== 'thumbs')
    .flatMap((d) => fs.readdirSync(path.join(EX, d.name)).filter((f) => f.endsWith('.html')).map((f) => `${d.name}/${f}`));
  assert.equal(demos.length, effects.length, 'one demo per effect record');
  assert.deepEqual(demos.filter((d) => !hrefs.has(d)), []);
});

test('gallery: every effect has its demo, its record and a small thumbnail', () => {
  for (const e of effects) {
    assert.ok(hrefs.has(e.demo.replace(/^examples\//, '')), `${e.id} demo linked`);
    assert.ok(hrefs.has(`../skills/claudesign/${e.source}`), `${e.id} record linked`);
    assert.ok(srcs.includes(`thumbs/${e.id}.jpg`), `${e.id} thumbnail used`);
  }
  for (const s of srcs) {
    const size = fs.statSync(path.join(EX, s)).size;
    assert.ok(size < 40_000, `${s} is ${size} bytes; keep thumbnails under 40 KB`);
  }
  for (const h of hrefs) {
    if (/^(https?:|data:|\.\.\/$)/.test(h)) continue;
    assert.ok(fs.existsSync(path.join(EX, h)), `link target exists: ${h}`);
  }
});
