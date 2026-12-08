import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadPalettes, resolvePalette } from '../skills/claudesign/scripts/lib/palette.mjs';
import { apcaLc, hexToOklch, oklchToHex, wcagRatio } from '../skills/claudesign/scripts/lib/color.mjs';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../skills/claudesign/data/${f}`, import.meta.url), 'utf8'));

test('color math matches reference values', () => {
  assert.equal(wcagRatio('#FFFFFF', '#000000').toFixed(2), '21.00');
  assert.equal(apcaLc('#000000', '#FFFFFF').toFixed(1), '106.0');
  assert.equal(apcaLc('#888888', '#FFFFFF').toFixed(1), '63.1');
  for (const hex of ['#1C3A94', '#F4E04D', '#0B0B0C', '#D46BC8']) assert.equal(oklchToHex(hexToOklch(hex)), hex);
});

test('palettes: 18, three valid colors, unique ids, temperature present', () => {
  const ps = loadPalettes();
  assert.equal(ps.length, 18);
  assert.equal(new Set(ps.map((p) => p.id)).size, 18);
  for (const p of ps) {
    assert.equal(p.colors.length, 3, p.id);
    for (const c of p.colors) assert.match(c.hex, /^#[0-9A-Fa-f]{6}$/, `${p.id} ${c.name}`);
    assert.ok(['warm', 'cool', 'neutral'].includes(p.temperature.field), p.id);
    assert.ok(p.mood && p.worlds.length && p.styles.length, p.id);
  }
});

test('every palette resolves to body-text contrast on every role, in both modes', () => {
  for (const p of loadPalettes()) {
    for (const mode of ['default', 'alt']) {
      const r = resolvePalette(p, mode);
      const bgs = { onField: r.roles.field, onStructure: r.roles.structure, onAccent: r.roles.accent };
      for (const [k, v] of Object.entries(r.text)) {
        assert.ok(wcagRatio(v.hex, bgs[k]) >= 4.5, `${p.id} ${mode} ${k} ${v.hex} on ${bgs[k]}`);
      }
      assert.ok(wcagRatio(r.muted.onField, r.roles.field) >= 4.5, `${p.id} ${mode} muted`);
    }
  }
});

test('every text role has a distinct muted tone that still passes', () => {
  for (const p of loadPalettes()) {
    for (const mode of ['default', 'alt']) {
      const r = resolvePalette(p, mode);
      for (const [k, bg] of [['onField', r.roles.field], ['onStructure', r.roles.structure]]) {
        assert.notEqual(r.muted[k], r.text[k].hex, `${p.id} ${mode} ${k}: muted equals text`);
        assert.ok(wcagRatio(r.muted[k], bg) >= 4.5, `${p.id} ${mode} ${k} muted contrast`);
      }
    }
  }
});

test('fonts: pairings reference known families; reflex list excluded from pairings', () => {
  const f = read('fonts.json');
  const known = new Set(f.families.map((x) => x.family));
  for (const p of f.pairings) {
    for (const role of ['display', 'text', 'mono']) if (p[role]) assert.ok(known.has(p[role]), `${p.id} ${role} ${p[role]}`);
    for (const role of ['display', 'text']) assert.ok(!f.reflex.includes(p[role]), `${p.id} uses reflex font ${p[role]}`);
  }
});

test('easings: valid cubic-bezier values and families reference known curves', () => {
  const e = read('easings.json');
  for (const [name, c] of Object.entries(e.curves)) {
    if (c.css === 'linear') continue;
    const m = c.css.match(/^cubic-bezier\(([^)]+)\)$/);
    assert.ok(m, name);
    const [x1, , x2] = m[1].split(',').map(Number);
    assert.ok(x1 >= 0 && x1 <= 1 && x2 >= 0 && x2 <= 1, `${name} x out of range`);
  }
  for (const [fam, f] of Object.entries(e.families)) {
    for (const c of f.curves) assert.ok(e.curves[c], `${fam}: ${c}`);
    for (const d of f.durations) assert.ok(e.durations_ms[d], `${fam}: ${d}`);
  }
});
