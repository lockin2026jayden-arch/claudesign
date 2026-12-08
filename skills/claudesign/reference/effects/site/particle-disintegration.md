# Particle disintegration

`id: particle-disintegration` · family: site · cost: M · stack: three (Points + ShaderMaterial, MeshSurfaceSampler)
Demo: `examples/site/particle-disintegration.html` (tested in headful Chrome before the record was written)

## What it is
A solid form is drawn as tens of thousands of points sampled from its surface. Scrolling pushes them out
along their normals with a per-particle delay, so the form loosens, then dissolves into a drifting cloud.
Scrolling back reassembles it. Hovering pushes nearby particles away.

## Seen at
igloo.inc: intro particles stored as their own Draco asset, and a point-cloud bust on a turntable at the
end of the journey (captured 2026-12-08). The scroll-driven dissolve in this demo is our own build of the
idea, not a copy of igloo's timing.

## Best for · never for
- **Best for:** a hero object whose story is change or transformation: matter into data, product into
  parts, the old into the new.
- **Never for:** content-dense pages, and decoration behind body text (moving points reduce legibility).

## Earned when
Breaking apart means something for this subject. Example: a sensor that turns a physical object into a
point cloud.

## Slop when
A random torus knot dissolves for no reason, or particles drift endlessly behind every section.

## Recipe
Sample points and normals from any mesh with `MeshSurfaceSampler`, store a random value per point, and
do all the motion in the vertex shader from one `uProgress` uniform.

```js
const sampler = new MeshSurfaceSampler(sourceMesh).build();
for (let i = 0; i < COUNT; i++) { sampler.sample(p, n); p.toArray(pos, i * 3); n.toArray(nrm, i * 3); rnd[i] = Math.random(); }
```
```glsl
float t = smoothstep(0., 1., clamp((uProgress - aRandom * .55) / .45, 0., 1.));      // staggered per particle
vec3 drift = vec3(sin(aRandom * 40. + uTime * .6), cos(aRandom * 31. + uTime * .5), sin(aRandom * 17.));
vec3 p = position + (aNormal * 1.6 + drift * 1.2 + vec3(0., .9, 0.)) * t * (0.6 + aRandom);
world.xyz += normalize(world.xyz - uPointer) * .35 * smoothstep(.9, 0., distance(world.xyz, uPointer)); // hover
gl_PointSize = uSize * (1. - t * .6) * (6. / -mv.z);  vFade = 1. - t * t;
```
- Scroll sets a target; `uProgress` damps toward it (`1 - exp(-6·dt)`), so it never steps.
- Hover: raycast the pointer onto the z = 0 plane and pass the hit point as `uPointer`.
- Additive blending, `depthWrite: false`, round points via `gl_PointCoord`.
- **R3F:** `<points>` with a `bufferGeometry` built once in `useMemo`; update uniforms through a ref in
  `useFrame`. Never put the progress value in React state.
- **Higher end:** sample a real product GLB; for 200k+ points, store positions in a texture and simulate
  in a GPGPU pass (or WebGPU compute, which is the case where WebGPU is worth it).

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Points | 24k desktop, 9k ≤ 760 px | Dense enough to read as a surface |
| Stagger | `aRandom × .55`, window .45 | The form erodes rather than popping all at once |
| Scrub damping | λ = 6 /s | Smooth, still follows the scroll closely |
| Track | 260 vh sticky | Room to dissolve without scrolljacking (`UX-MOT-003`) |
| Hover radius / push | .9 / .35 world units | Visible but doesn't destroy the form |

## Budget
One draw call. Fill rate is the cost: point size × count × overdraw from additive blending. Target
≤ 3 ms/frame on a mid laptop at DPR 2. Pause when offscreen or hidden (the demo does both).

## Fallback ladder
- **Full:** the scroll dissolve with hover.
- **Reduced** (small viewport, low power): 9k points, no hover, and the canvas dimmed behind the copy (the
  demo does this under 760 px).
- **Static** (no WebGL): a CSS radial-gradient poster in the same position and palette. The demo removes
  the canvas if `new WebGLRenderer` throws.

## Reduced motion
One still frame of the assembled form, then the render loop stops. Resizing re-renders that frame once,
because resizing a canvas clears it (found in testing).

## Accessibility
- The canvas is `aria-hidden`; the heading and copy carry the meaning (`UX-A11Y-005`).
- The dissolve is tied to the user's own scroll, so it never moves on its own for more than 5 s, apart
  from a slow drift (`UX-MOT-005`).
- Copy sits in its own column, never over the particles on desktop (`UX-VIS-007`).

## Mobile and touch
No hover on touch (`UX-RSP-004`); the scroll dissolve still works. Drop to 9k points and stack the
canvas behind the copy at reduced opacity.

## Verify
- Scroll to about one third of the track: the form should loosen, not vanish. At two thirds it's a cloud.
- Scroll back: it reassembles with no jump.
- Reduced motion: the assembled form; the GPU goes idle after the first frame.

## Common failures
- The form is gone before the reader gets there → the track is too short or the stagger window too narrow.
- Hard steps while scrolling → `uProgress` set directly from scroll; damp it.
- Washed-out white blob → too many large points with additive blending; shrink the size or the count.
- Blank canvas after a resize in reduced motion → re-render once after resize.
