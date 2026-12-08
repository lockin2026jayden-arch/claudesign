# perf: 3D and motion performance

The target is a page that feels like film on a mid-range laptop and stays usable on a mid-range phone.
Measure before changing anything, then measure again after each change.

## 1. Measure
- `claudesign.mjs audit <url> --scroll --cpu 4` gives frame times during a scroll pass with 4× CPU
  throttling (a stand-in for a mid phone), long tasks, CLS, and WebGL stats when the page exposes its
  renderer (see below).
- `claudesign.mjs budget <assets-folder>` gives triangles, texture dimensions, compression, and the
  estimated GPU memory of every GLB and texture.
- In code, log `renderer.info.render.calls`, `.triangles`, and `renderer.info.memory.{geometries,textures}`
  once per second in development. In R3F that is `useThree(s => s.gl).info`.

Expose the renderer for `audit` in development: `window.__claudesign = { renderer }`.

## 2. Budgets (defaults; DIRECTION.md may override)
| Metric | Desktop (mid laptop) | Mobile (mid phone) |
|---|---|---|
| Frame time, median while scrolling | ≤ 16.7 ms | ≤ 33 ms |
| Frame time, 95th percentile | ≤ 25 ms | ≤ 50 ms |
| Draw calls | ≤ 150 | ≤ 80 |
| Triangles on screen | ≤ 1.5 M | ≤ 300 k |
| Texture memory (GPU) | ≤ 256 MB | ≤ 96 MB |
| Total 3D download before first interaction | ≤ 8 MB | ≤ 4 MB |
| CLS | < 0.1 | < 0.1 |

## 3. Fix in order of payoff
1. **Not rendering:** `frameloop="demand"` (or a manual `needsRender`) when idle, a pause when offscreen or
   the tab is hidden, and no render while a modal covers the canvas.
2. **Pixels:** cap DPR at 2, and adapt down to 1.5 then 1 when frame time misses budget
   (drei's `PerformanceMonitor`, or a simple moving average). Post-processing at half resolution.
3. **Draw calls:** `InstancedMesh` for repeats, merged static geometry, texture atlases, one material
   where possible.
4. **Textures:** KTX2 (UASTC for normals and hero surfaces, ETC1S for the rest), power-of-two sizes,
   mipmaps, and nothing above 2048 on mobile.
5. **Geometry:** Meshopt or Draco, LODs for big sets, simplification for distant objects.
6. **Shaders:** move work from fragment to vertex shaders, avoid branching on varying values, keep
   transmission to one or two objects (each transmissive object costs an extra render pass).
7. **Main thread:** no React state per frame, no `getComputedStyle` in the loop, no allocations in
   `useFrame` (reuse vectors), and heavy setup split across frames or moved to a worker.
8. **Loading:** stream the hero asset first, preload the next scene during the current one, decode
   textures off the main thread (`createImageBitmap`).

## 4. Report
Before and after numbers for each metric, the changes that moved them, and anything still over budget
with the trade-off it would take to fix.
