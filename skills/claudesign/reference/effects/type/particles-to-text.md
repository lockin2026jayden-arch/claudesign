# Particles to filled text

`id: particles-to-text` · family: type · cost: S to M · stack: Canvas 2D (three.js Points for 50k+ particles)
Demo: `examples/type/particles-to-text.html` (tested in headful Chrome before the record was written)

## What it is
Thousands of particles fly in and fill the letters of a word, then hand over to the real text. Moving the
pointer over the word scatters them again.

## Seen at
igloo.inc ships its intro particles and even a "blurry text" element as their own Draco assets
(captured 2026-12-08). Particles assembling into filled letters was not observed in the reference set;
this is our build of the idea.

## Best for · never for
- **Best for:** one short display word in a hero (a name, a one-word promise) for brands about assembly,
  data or emergence.
- **Never for:** sentences, body copy, navigation, or a word that must be readable on the first frame.

## Earned when
The word is about coming together (assemble, gather, signal), and it's the only particle moment on the page.

## Slop when
The logo assembles on every page load, or long headlines are built from dots.

## Recipe
Draw the word offscreen with the h1's own computed font at the h1's position, sample filled pixels on a
grid, and spring particles to those points. When they've settled, fade the canvas and show the real h1.

```js
await document.fonts.ready;                                              // sample the web font, not the fallback
o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; o.textAlign = 'center'; o.textBaseline = 'middle';
o.fillText(h1.textContent, cx, cy);
for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step)
  if (data[(y * W + x) * 4 + 3] > 140) targets.push({ x, y });           // fill, not outline
// per particle, per frame
p.vx += (p.tx - p.x) * 38 * dt; p.vy += (p.ty - p.y) * 38 * dt;          // spring to the glyph
if (d2 < 6400) { /* push away from the pointer */ }
const damp = Math.exp(-7 * dt); p.vx *= damp; p.vy *= damp;
```
```css
.particles .hero h1 { color: transparent; }          /* the real text stays: selectable, findable, read aloud */
.particles.settled .hero h1 { color: var(--text); }  /* and takes over once the dots settle */
```
- Each particle waits a random 0 to 0.5 s before launching, so the word fills in waves.
- About 18% of particles in the accent color gives texture without noise.
- On resize, re-sample and keep existing particles, so the word re-forms instead of resetting.
- **Bigger:** for 50k+ particles or 3D depth, put targets in a buffer attribute and spring in a vertex shader
  (three.js `Points`), as in `particle-disintegration`.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Sample step | 5 px (4 on phones) | About 3 to 6k particles for one word |
| Spring / damping | 38 /s² / 7 /s | Arrives in about 1.5 s with a small overshoot |
| Launch stagger | 0 to 0.5 s random | Waves, not a single block |
| Pointer radius | 80 px | Scatters a letter, not the word |
| Handover | canvas fades 560 ms; h1 color fades in | No visible jump between the two |

## Budget
`fillRect` per particle on a 2D canvas: about 2 to 3 ms for 5k at DPR 2. The loop stops once settled and
when offscreen.

## Fallback ladder
- **Full:** particles with pointer scatter.
- **Reduced** (phones): smaller sample step; no pointer scatter on touch.
- **Static** (no JS, no canvas): the h1 as normal text.

## Reduced motion
The h1 as normal text; the canvas is never used.

## Accessibility
- The h1 is real text the whole time, only made transparent while the dots fly, so screen readers, find-in-page
  and selection all work (`UX-A11Y-005`).
- The canvas is `aria-hidden` and `pointer-events: none`.
- The motion ends in about 2 s and only restarts on the user's pointer (`UX-MOT-005`).

## Mobile and touch
No hover; the assembly still plays once. Keep the word short enough to fit at 320 px.

## Verify
- The particles land exactly on the h1's letters (screenshot the settled frame next to the plain h1).
- After settling, the canvas stops (no rAF) and the h1 is crisp, selectable text.
- Reduced motion: plain h1.

## Common failures
- Letters land offset from the real text → the offscreen font differs; use the h1's computed font after
  `document.fonts.ready`.
- Outline instead of fill → sampling an edge-detected or stroked glyph; sample filled alpha.
- Never settles → damping too low or the settle threshold too strict.
- Canvas keeps running after the word forms → stop the loop and hand over.
