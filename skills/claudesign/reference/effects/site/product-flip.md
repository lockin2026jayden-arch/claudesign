# Product flip

`id: product-flip` · family: site · cost: S to M · stack: three (one mesh, two face materials)
Demo: `examples/site/product-flip.html` (tested in headful Chrome at 1440×900 and 390×844 before the record was written)

## What it is
As you scroll, a product turns over to show its other side. It lifts and tilts toward you mid-turn, like a
hand flipping it, and the copy swaps sides at the halfway point to describe the face you're now seeing.

## Seen at
oryzo.ai (by Lusion): on a dark stage the coaster flips and turns, between the drawing-to-object loader
and the kinetic "Powered by AI*" type (captured 2026-12-08).

## Best for · never for
- **Best for:** objects with two meaningful faces (a coaster's top and cork, a watch's dial and caseback, a
  card, a phone's screen and camera).
- **Never for:** objects whose back is blank, or comparisons people need side by side (show both at once).

## Earned when
Each face has something to say, and the copy changes with it.

## Slop when
The product spins 360° for no reason, or keeps spinning on its own.

## Recipe
Map damped scroll progress to half a turn around Y with in-out easing. Add a sine "lift" (Z) and tilt (X)
that peak mid-turn, so the rim shows and the motion feels handled.

```js
const e = easeInOutCubic(p);                          // p: damped scroll progress over the middle 70% of the track
pivot.rotation.y = e * Math.PI;
pivot.rotation.x = Math.sin(e * Math.PI) * -.35;      // tilt toward the viewer mid-turn
pivot.position.z = Math.sin(e * Math.PI) * 1.2;       // lift
front.toggleAttribute('data-off', e > .5); back.toggleAttribute('data-off', e <= .5);   // copy swaps at halfway
```
- Multi-material cylinder: `[rim, top, bottom]` materials. With a real product, use the GLB's materials.
- The scrub only uses the middle 70% of the track, so each face rests on screen before and after the turn.
- Draw texture marks with shapes, not web-font text: a canvas texture drawn before the font loads uses
  the fallback font.
- **R3F:** the same math in `useFrame` on a group ref; copy swap via a class toggled on a DOM ref (not
  React state per frame).

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Track | 280 vh sticky | Rest, turn, rest |
| Active range | 15% to 85% of the track | Each face holds for a moment |
| Easing | in-out cubic, damping λ 7 | Starts and lands softly |
| Lift / tilt | 1.2 units / .35 rad at peak | Reads as a hand, not a spinning coin |
| Copy swap | at e = .5, 360 ms fade + 12 px rise (`--dur-medium`) | The text changes when the object is edge-on |

## Budget
One mesh, two 1024² textures, an environment map. Under 1 ms/frame. Pause offscreen.

## Fallback ladder
- **Full:** scroll-driven flip with copy swap.
- **Reduced** (small viewport): same flip; the object sits above the copy, and the camera steps back so it
  fits (`distance = max(13.5, 9.7 / aspect)`).
- **Static** (no WebGL): a poster of the front, with both copy blocks visible.

## Reduced motion
No flip. The front is rendered once and both copy blocks are visible side by side, so nothing is lost.

## Accessibility
- Both copy blocks are in the DOM at all times; the hidden one is only faded (`opacity`), so screen readers get
  both faces (`UX-A11Y-005`).
- The copy that's faded is never focusable content. If a face has a link, don't hide that block.
- The flip is driven by the user's scroll only (`UX-MOT-005`).

## Mobile and touch
Works with touch scroll. The demo stacks copy under the object below 760 px.

## Verify
- Before the turn: front face and front copy; after: back face and back copy, no overlap with the object.
- Halfway: the object is edge-on and both copy blocks are mid-fade.
- 390 px: the object fits fully on screen.

## Common failures
- Object covers the copy → it's too big for a two-column layout; size it to about half the viewport height.
- Looks like a spinning coin → no lift or tilt; add the sine terms.
- Wrong face appears → check which material slot is top vs bottom for the cylinder (index 1 vs 2).
- Canvas texture shows a fallback font → draw shapes, or wait for `document.fonts.ready`.
