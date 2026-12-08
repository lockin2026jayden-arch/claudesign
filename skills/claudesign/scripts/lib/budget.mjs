// Check 3D assets against the budget in reference/cinematic/assets-pipeline.md.
// Reads .glb and .gltf (JSON chunk only, no decoding) and loose textures (.png .jpg .webp .ktx2).
// Usage: claudesign budget <folder|file...> [--mobile] [--json]
import fs from 'node:fs';
import path from 'node:path';

export const BUDGETS = {
  desktop: { hero: 3e6, total: 8e6, triangles: 1.5e6, gpu: 256e6, draws: 150, texture: 2048 },
  mobile: { hero: 1.5e6, total: 4e6, triangles: 3e5, gpu: 96e6, draws: 80, texture: 1024 },
};
const TEX_EXT = /\.(png|jpe?g|webp|ktx2|avif)$/i;
const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };

// Image dimensions from the header bytes, enough for budgeting. Returns null when the format is unknown.
export function imageSize(buf) {
  if (buf.length < 24) return null;
  if (buf.readUInt32BE(0) === 0x89504e47) return { format: 'png', w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf.toString('latin1', 1, 9) === 'KTX 20\xBB\r') return { format: 'ktx2', w: buf.readUInt32LE(20), h: buf.readUInt32LE(24) };
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const kind = buf.toString('ascii', 12, 16);
    if (kind === 'VP8 ') return { format: 'webp', w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return { format: 'webp', w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }; }
    if (kind === 'VP8X') return { format: 'webp', w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    for (let i = 2; i < buf.length - 9;) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { format: 'jpeg', w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return { format: 'unknown', w: 0, h: 0 };
}

// VRAM estimate with a full mip chain (x 4/3). KTX2 stays block-compressed on the GPU (about 1 byte per pixel
// for UASTC to BC7 or ASTC 4x4); everything else is decoded to RGBA8 (4 bytes per pixel).
export const gpuBytes = (t) => Math.round(t.w * t.h * (t.format === 'ktx2' ? 1 : 4) * 4 / 3);
const pow2 = (n) => n > 0 && (n & (n - 1)) === 0;

function readGltf(file) {
  const buf = fs.readFileSync(file);
  if (file.toLowerCase().endsWith('.gltf')) return { json: JSON.parse(buf.toString('utf8')), bin: null, size: buf.length };
  if (buf.toString('ascii', 0, 4) !== 'glTF') throw new Error('not a GLB (bad magic)');
  let json = null, bin = null;
  for (let o = 12; o < buf.length;) {
    const len = buf.readUInt32LE(o), type = buf.readUInt32LE(o + 4);
    const chunk = buf.subarray(o + 8, o + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(chunk.toString('utf8'));
    else if (type === 0x004e4942) bin = chunk;
    o += 8 + len;
  }
  if (!json) throw new Error('GLB has no JSON chunk');
  return { json, bin, size: buf.length };
}

function imageBytes(gltf, img, dir) {
  if (img.bufferView !== undefined && gltf.bin) {
    const bv = gltf.json.bufferViews[img.bufferView];
    return gltf.bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
  }
  if (img.uri?.startsWith('data:')) return Buffer.from(img.uri.split(',')[1], 'base64');
  if (img.uri) { const p = path.join(dir, decodeURIComponent(img.uri)); if (fs.existsSync(p)) return fs.readFileSync(p); }
  return null;
}

export function inspectModel(file) {
  const g = readGltf(file);
  const j = g.json;
  const ext = j.extensionsUsed || [];
  const accBytes = (i) => { const a = j.accessors?.[i]; return a ? a.count * COMPONENTS[a.type] * BYTES[a.componentType] : 0; };

  // Triangles and draw calls per mesh, then counted once per node that uses it (instancing multiplies).
  const meshStats = (j.meshes || []).map((m) => {
    let tris = 0, draws = 0, geo = 0;
    for (const p of m.primitives) {
      const mode = p.mode ?? 4;
      const count = p.indices !== undefined ? j.accessors[p.indices].count : j.accessors[p.attributes.POSITION]?.count ?? 0;
      if (mode === 4) tris += count / 3; else if (mode === 5 || mode === 6) tris += Math.max(0, count - 2);
      draws++;
      geo += Object.values(p.attributes).reduce((s, i) => s + accBytes(i), 0) + (p.indices !== undefined ? accBytes(p.indices) : 0);
    }
    return { tris, draws, geo };
  });
  let triangles = 0, draws = 0, instanced = false;
  const scene = j.scenes?.[j.scene ?? 0];
  const seen = new Set();
  const walk = (n) => {
    const node = j.nodes[n];
    if (node.mesh !== undefined) {
      const inst = node.extensions?.EXT_mesh_gpu_instancing;
      const copies = inst ? j.accessors[Object.values(inst.attributes)[0]].count : 1;
      if (inst) instanced = true;
      triangles += meshStats[node.mesh].tris * copies;
      draws += meshStats[node.mesh].draws;            // one instanced draw covers all copies
      seen.add(node.mesh);
    }
    for (const c of node.children || []) walk(c);
  };
  for (const n of scene?.nodes || []) walk(n);
  const geometry = [...seen].reduce((s, m) => s + meshStats[m].geo, 0);

  const dir = path.dirname(file);
  const textures = (j.images || []).map((img, i) => {
    const bytes = imageBytes(g, img, dir);
    const size = bytes ? imageSize(bytes) : null;
    const t = { name: img.name || img.uri || `image ${i}`, format: size?.format ?? (img.mimeType || 'external, missing'),
      w: size?.w ?? 0, h: size?.h ?? 0, bytes: bytes?.length ?? 0 };
    t.gpu = gpuBytes(t);
    return t;
  });

  return {
    file, size: g.size, triangles: Math.round(triangles), draws, geometry, instanced,
    compression: {
      mesh: ext.includes('KHR_draco_mesh_compression') ? 'draco' : ext.includes('EXT_meshopt_compression') ? 'meshopt' : null,
      quantized: ext.includes('KHR_mesh_quantization'),
      textures: ext.includes('KHR_texture_basisu') ? 'ktx2' : null,
    },
    textures,
  };
}

function collect(targets) {
  const out = [];
  const visit = (p) => {
    const st = fs.statSync(p);
    if (st.isDirectory()) { for (const f of fs.readdirSync(p).sort()) if (!f.startsWith('.') && f !== 'node_modules') visit(path.join(p, f)); }
    else if (/\.(glb|gltf)$/i.test(p) || TEX_EXT.test(p)) out.push(p);
  };
  targets.forEach(visit);
  return out;
}

const mb = (n) => `${(n / 1e6).toFixed(n < 1e7 ? 2 : 1)} MB`;
const k = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(2)} M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)} k` : String(n);

export function budget(targets, { mobile = false } = {}) {
  const limits = BUDGETS[mobile ? 'mobile' : 'desktop'];
  const files = collect(targets);
  const models = [], loose = [], problems = [];
  const referenced = new Set();
  for (const f of files.filter((f) => /\.(glb|gltf)$/i.test(f))) {
    try {
      const m = inspectModel(f);
      models.push(m);
      if (f.endsWith('.gltf')) for (const img of readGltf(f).json.images || []) if (img.uri && !img.uri.startsWith('data:')) referenced.add(path.join(path.dirname(f), decodeURIComponent(img.uri)));
    } catch (e) { problems.push({ level: 'error', file: f, msg: e.message }); }
  }
  for (const f of files.filter((f) => TEX_EXT.test(f) && !referenced.has(f))) {
    const buf = fs.readFileSync(f);
    const s = imageSize(buf) || { format: 'unknown', w: 0, h: 0 };
    const t = { name: f, ...s, bytes: buf.length };
    t.gpu = gpuBytes(t);
    loose.push(t);
  }

  const textures = [...models.flatMap((m) => m.textures.map((t) => ({ ...t, model: m.file }))), ...loose];
  const totals = {
    files: models.length + loose.length,
    download: models.reduce((s, m) => s + m.size, 0) + loose.reduce((s, t) => s + t.bytes, 0),
    hero: Math.max(0, ...models.map((m) => m.size)),
    triangles: models.reduce((s, m) => s + m.triangles, 0),
    draws: models.reduce((s, m) => s + m.draws, 0),
    gpu: textures.reduce((s, t) => s + t.gpu, 0) + models.reduce((s, m) => s + m.geometry, 0),
  };

  const over = (what, val, lim, fmt) => val > lim && problems.push({ level: 'error', file: null, msg: `${what} ${fmt(val)} is over the ${mobile ? 'mobile' : 'desktop'} budget of ${fmt(lim)}` });
  over('Largest model', totals.hero, limits.hero, mb);
  over('Total download', totals.download, limits.total, mb);
  over('Triangles (all models in view at once)', totals.triangles, limits.triangles, k);
  over('Estimated GPU memory', totals.gpu, limits.gpu, mb);
  over('Draw calls', totals.draws, limits.draws, String);
  for (const m of models) {
    if (!m.compression.mesh && m.triangles > 5000) problems.push({ level: 'warn', file: m.file, msg: 'Meshes are not compressed: run gltf-transform optimize with --compress meshopt (or draco)' });
    const raw = m.textures.filter((t) => t.format !== 'ktx2');
    if (raw.length) problems.push({ level: 'warn', file: m.file, msg: `${raw.length} texture(s) are ${[...new Set(raw.map((t) => t.format))].join('/')}, decoded to full RGBA on the GPU: use KTX2 (--texture-compress ktx2)` });
  }
  for (const t of textures) {
    const where = t.model ? `${t.model} › ${t.name}` : t.name;
    if (t.w > limits.texture || t.h > limits.texture) problems.push({ level: 'warn', file: where, msg: `${t.w}×${t.h} is above the ${limits.texture} ceiling for ${mobile ? 'mobile' : 'desktop'}` });
    if (t.w && (!pow2(t.w) || !pow2(t.h))) problems.push({ level: 'warn', file: where, msg: `${t.w}×${t.h} is not a power of two (mipmaps and KTX2 need it)` });
    if (t.format === 'unknown' || t.format?.startsWith?.('external')) problems.push({ level: 'warn', file: where, msg: `could not read this image (${t.format})` });
  }
  return { profile: mobile ? 'mobile' : 'desktop', limits, totals, models, loose, problems };
}

export function run(args) {
  const mobile = args.includes('--mobile');
  const asJson = args.includes('--json');
  const targets = args.filter((a) => !a.startsWith('--'));
  if (!targets.length) { console.log('Usage: claudesign budget <folder|file...> [--mobile] [--json]'); return 1; }
  for (const t of targets) if (!fs.existsSync(t)) { console.error(`Not found: ${t}`); return 1; }
  const r = budget(targets, { mobile });
  if (asJson) { console.log(JSON.stringify(r, null, 2)); return r.problems.some((p) => p.level === 'error') ? 1 : 0; }
  if (!r.totals.files) { console.log('No .glb, .gltf or texture files found.'); return 0; }

  const rel = (f) => path.relative(process.cwd(), f) || f;
  for (const m of r.models) {
    const c = [m.compression.mesh, m.compression.quantized && 'quantized', m.compression.textures].filter(Boolean).join(' + ') || 'none';
    console.log(`${rel(m.file)}  ${mb(m.size)}  ${k(m.triangles)} tris  ${m.draws} draws  compression: ${c}${m.instanced ? '  (GPU instancing)' : ''}`);
    for (const t of m.textures) console.log(`  ${t.format.padEnd(5)} ${`${t.w}×${t.h}`.padEnd(11)} ~${mb(t.gpu)} GPU  ${t.name}`);
  }
  for (const t of r.loose) console.log(`${rel(t.name)}  ${t.format} ${t.w}×${t.h}  ${mb(t.bytes)} file  ~${mb(t.gpu)} GPU`);

  const L = r.limits, T = r.totals;
  console.log(`\nTotals against the ${r.profile} budget (reference/cinematic/assets-pipeline.md)`);
  const row = (label, v, lim, fmt) => console.log(`  ${v > lim ? 'over' : 'ok  '}  ${label.padEnd(22)} ${fmt(v).padStart(10)}  / ${fmt(lim)}`);
  row('Largest model', T.hero, L.hero, mb);
  row('Total download', T.download, L.total, mb);
  row('Triangles', T.triangles, L.triangles, k);
  row('GPU memory (estimate)', T.gpu, L.gpu, mb);
  row('Draw calls', T.draws, L.draws, String);
  console.log('  Triangles and draws assume every model is in view at once; GPU memory includes mips and decoded geometry.');

  const issues = r.problems.filter((p) => p.file);
  if (issues.length) { console.log(''); for (const p of issues) console.log(`${p.level.padEnd(5)} ${rel(p.file)}: ${p.msg}`); }
  return r.problems.some((p) => p.level === 'error') ? 1 : 0;
}
