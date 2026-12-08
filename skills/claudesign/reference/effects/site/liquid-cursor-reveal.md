# Liquid cursor reveal

`id: liquid-cursor-reveal` · family: site · cost: M · stack: three (or raw WebGL)
Demo: `examples/site/liquid-cursor-reveal.html` (tested in headful Chrome before the record was written)

## What it is
Two aligned images stacked. Where the pointer moves, the top one dissolves through a soft, wobbling,
liquid-edged hole that shows the layer underneath, and the hole slowly closes behind the pointer.

## Seen at
landonorris.com: the hero portrait has a second, helmeted layer revealed under the cursor through a fluid
mask. The captured frame (2026-12-08) shows the helmet layer partly revealed across the face. The motion
itself needs a human pointer to judge.

## Best for · never for
- **Best for:** a hero that has two true states of one subject (person / persona, product / x-ray,
  day / night, sketch / render). The reveal *is* the message.
- **Never for:** content people need to read (the reveal hides text), and pages where the hero must work on
  touch-first audiences without a fallback.

## Earned when
The second layer says something the first doesn't, and the visitor learns it by touching the image.
Example: an athlete's portrait over their race helmet.

## Slop when
Used on an abstract gradient "because it looks fluid", on every image of a gallery, or with a second layer
that's just a color shift.

## Recipe
A full-screen quad with a fragment shader mixes the two layers by a mask texture. The mask is a small 2D
canvas (256×160): every frame it fades toward black (frame-rate independent) and a soft radial brush is
stamped along the pointer's path. A two-octave value noise perturbs the threshold, which makes the edge
look liquid.

```js
// mask update, per frame (dt in seconds)
mg.fillStyle = `rgba(0,0,0,${1 - Math.exp(-2.2 * dt)})`; mg.fillRect(0, 0, 256, 160);   // decay
for (let i = 1; i <= 6; i++) {                       // stamp along the segment so fast moves stay continuous
  const x = lerp(px, pointer.x, i / 6) * 256, y = lerp(py, pointer.y, i / 6) * 160;    // CanvasTexture flips Y
  const g = mg.createRadialGradient(x, y, 0, x, y, 26);
  g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  mg.fillStyle = g; mg.fillRect(x - 26, y - 26, 52, 52);
}
maskTex.needsUpdate = true;
```
```glsl
float m = texture2D(uMask, vUv).r;
float edge = n(vUv * 7. + uTime * .15) * .55 + n(vUv * 15. - uTime * .1) * .2;  // value noise
float a = smoothstep(.40, .60, m + (edge - .37) * .45);
gl_FragColor = mix(texture2D(uBase, uv), texture2D(uReveal, uv), a);
```
- Images are cover-fitted in the shader (`uAspect`), so both layers stay aligned at every viewport.
- Use `THREE.Timer` for delta time; `THREE.Clock` is deprecated as of r187 (found while testing).
- **R3F:** the same shader on a `<mesh>` with `<planeGeometry args={[2, 2]} />`, updating the mask canvas
  and `uTime` in `useFrame` through refs. Keep the mask canvas outside React state.
- **Higher end:** replace the 2D mask with a ping-pong render target running a small fluid simulation
  (advect, splat, dissipate) for true swirling. Costs 2 to 4 extra passes; only worth it for a signature hero.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Brush radius | ~10% of mask width (26 of 256) | Large enough to read as a reveal, small enough to feel precise |
| Decay rate | 2.2 /s (`1 - exp(-2.2·dt)`) | The trail closes in about 1 to 2 s; frame-rate independent |
| Stamps per frame | 6 along the segment | No gaps on fast flicks |
| Edge threshold | smoothstep .40 to .60 | Soft but defined edge |
| Noise | 7× and 15× frequency, weights .55 / .2 | Wobble without pixel jaggies |

## Budget
One draw call, two image textures (2048 px max on desktop, 1024 on mobile, KTX2 or AVIF source), one
256×160 canvas upload per frame (well under 1 ms). Target ≤ 1.5 ms/frame on a mid laptop. Pause when
offscreen or the tab is hidden (the demo does both).

## Fallback ladder
- **Full:** the shader reveal, following the pointer.
- **Reduced** (low power, small viewport): reveal on tap or drag only, with a slower decay, so the second
  layer can be inspected without continuous rendering.
- **Static** (no WebGL / no JS): the poster (or the base image) as a CSS background. The demo wraps
  `new WebGLRenderer` in try/catch and removes the canvas on failure.

## Reduced motion
The effect is disabled and the still poster shows. If the second layer carries meaning, show both layers
side by side or provide a toggle button ("Show helmet") that swaps them with a ≤ 200 ms crossfade.

## Accessibility
- Both canvas and poster are `aria-hidden`; the meaning lives in the DOM (the heading and copy) (`UX-A11Y-005`).
- If the second layer carries information, give keyboard users a button to show it (`UX-A11Y-001`).
- The custom reveal never replaces the system cursor (`UX-INT-008`).

## Mobile and touch
There's no hover on touch (`UX-RSP-004`). Reveal follows `pointermove` during a drag, so a finger can paint
it, but don't block vertical scrolling: keep `touch-action: pan-y` on the hero, and consider a
"tap to reveal" swap instead.

## Verify
- Move the pointer quickly in a circle; the trail should be continuous with no gaps.
- Leave the pointer still; the hole stays open under it and closes elsewhere within ~2 s.
- Resize from 1440 to 390 wide; both layers stay aligned (cover-fit).
- `audit`: no console errors, the canvas pauses when scrolled away (check the GPU in DevTools Performance).

## Common failures
- The reveal appears mirrored vertically → `CanvasTexture` flips Y; draw at `y * height`, not `(1 - y) * height`.
- Gaps along fast pointer paths → stamp along the segment between frames.
- Layers drift apart on resize → cover-fit in the shader from the real image aspect.
- Jagged, pixelated edge → lower noise frequency, widen the smoothstep, keep linear filtering on the mask.
- Full-speed rendering when the hero is offscreen → IntersectionObserver plus `document.hidden` guard.
