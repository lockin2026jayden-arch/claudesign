# Hover and pointer physics

Pointer interactions are where a site feels alive or dead. The craft is in the damping.

## Principles
- **Respond within a frame, settle with weight.** The first visible change happens immediately (color,
  cursor state). The physical motion follows a damped curve.
- **Small displacements.** Magnetic pull 20 to 35% of the pointer offset, capped at about 8 to 16px. Tilt ±6 to 10°. Hover
  lifts 2 to 4px. Bigger reads as broken.
- **Frame-rate independent damping** for everything: `x += (target - x) * (1 - Math.exp(-λ * dt))`,
  with λ from `data/easings.json` (cursor_follow 12, hover_tilt 8).
- **Touch has no hover.** Every hover reveal has a tap or always-visible equivalent. Use
  `@media (hover: hover) and (pointer: fine)` to scope hover effects.
- **Never move the target out from under the pointer** in a way that makes it hard to click.

## Recipes

### Magnetic button (GSAP quickTo)
```js
const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
btn.addEventListener('pointermove', (e) => {
  const r = btn.getBoundingClientRect();
  xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
  yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
});
btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
```

### Tilt card with specular highlight
Rotate by pointer position (±8°), move a radial-gradient highlight to the pointer, and add slight `translateZ` to
inner layers for depth. Set `transform-style: preserve-3d` and `perspective: 900px` on the parent.

### Custom cursor that never lags
- Render it as a fixed element moved with `transform: translate3d()` in rAF, from the latest
  `pointermove`. Never use React state.
- A **dot that follows exactly** (λ = ∞, no lag) + **a ring that trails** (λ ≈ 12) reads as responsive.
  A single lagging cursor reads as broken.
- Grow or morph the cursor on interactive targets (a CSS class from `pointerover` delegation). Keep the
  native cursor over text inputs and selectable text, and hide the custom cursor on touch.

### 3D hover (raycast)
- In R3F, `onPointerOver` / `onPointerOut` on meshes. Set `document.body.style.cursor = 'pointer'` and
  damp a scale or emissive change. Raycast only against a small set of hit-meshes (simplified colliders),
  not the full scene.
- **Hover scatter** for particles: push particles away from the pointer's projected position in the vertex
  shader (pass a `uPointer` uniform), with a falloff radius and a spring back to rest.

### Liquid cursor reveal
See `effects/site/liquid-cursor-reveal.md`. It uses a fluid or trail texture as a mask between two layers.

## Reduced motion and accessibility
- Under reduced motion, keep color and state feedback, but drop magnetic pull, tilt and trails.
- Hover effects never carry essential information. Focus-visible states mirror hover states for keyboard
  users.

## Verify
- Move the pointer fast across targets: nothing sticks, nothing lags more than about 100ms behind.
- Touch device emulation: no hover-only content.
- Frame time stays in budget while moving the pointer over the 3D scene.
