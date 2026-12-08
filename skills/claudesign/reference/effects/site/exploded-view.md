# Exploded view

`id: exploded-view` · family: site · cost: M · stack: three (meshes + DOM labels)
Demo: `examples/site/exploded-view.html` (tested in headful Chrome at 1440×900 and 390×844 before the record was written)

## What it is
A product's parts separate along an axis as you scroll, and a label with a leader line appears beside
each part once there's room. Scrolling back reassembles it.

## Seen at
Not observed as an explode in the reference set. The label style (mono labels, thin leader lines over a
3D object) follows igloo.inc's HUD callouts (captured 2026-12-08).

## Best for · never for
- **Best for:** physical products whose inside is the selling point (watches, headphones, keyboards,
  devices), and any layered system you can show as stacked parts.
- **Never for:** products with nothing interesting inside, or specs that need comparison (use a table).

## Earned when
Each part's label is a real fact a buyer cares about, and the parts are real geometry from the product.

## Slop when
Primitive cylinders stand in for a product in production, the labels are adjectives ("Premium"), or the
explode replays on a loop.

## Recipe
Give each part a home position, a direction and a step. One eased progress moves them all. Each frame,
project a point just outside each part's rim to the screen and move its DOM label there.

```js
let top = .35;                                         // stack by real thickness: coplanar faces z-fight
parts.forEach((m, i) => { const h = m.geometry.parameters.height; m.position.y = top - h / 2; top -= h + .01;
  m.userData.home = m.position.clone(); m.userData.step = 2 - i; });
// per frame
const e = easeInOutCubic(current);                      // current damps toward the scroll target
parts.forEach((m, i) => {
  m.position.copy(m.userData.home).addScaledVector(UP, spread * m.userData.step * e);
  m.getWorldPosition(v); v.x += 1.7; v.project(camera);               // just outside the rim
  labels[i].style.transform = `translate(${(v.x * .5 + .5) * w}px, ${(-v.y * .5 + .5) * h - 8}px)`;
  labels[i].style.opacity = clamp((e - .35) * 3, 0, 1);                // labels arrive once parts separate
});
```
- **Lighting:** metal needs an environment map. Without one, `metalness: 1` renders black (found in
  testing). `scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture`.
- **Glass:** in the demo, `transmission: 1` on a transparent canvas read as opaque grey. A thin transparent
  physical material (opacity .18, clearcoat 1, `depthWrite: false`) reads as glass for a fraction of
  the cost.
- **Real models:** use the GLB's child meshes and author each part's direction and distance in
  `userData` (or as Blender custom properties).
- **R3F:** parts as `<mesh>` children; labels with drei `<Html>` or one DOM overlay updated in
  `useFrame` (cheaper for many labels).

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Track | 300 vh sticky; explode done at 80% | Time to read the labels before the page moves on |
| Easing | in-out cubic on a damped progress (λ 6) | Parts leave and settle gently |
| Spread | .85 units per step desktop, .55 narrow | Fits the viewport with labels |
| Label fade | starts at e = .35, done by .68 | Labels never overlap the assembled form |
| Idle turn | .15 rad/s | Shows depth; off under reduced motion |

## Budget
5 to 20 meshes, one environment map (prefiltered once), one shadowless directional light. Target ≤ 2 ms/frame.
With a real product, keep it under 100k triangles and use Draco/Meshopt with KTX2 textures.

## Fallback ladder
- **Full:** scroll explode with projected labels.
- **Reduced** (narrow screen): the object is centered and further away, a smaller spread, and the labels
  become a static list under it (the demo switches at 760 px).
- **Static** (no WebGL): the parts list as a plain list; add a pre-rendered exploded image.

## Reduced motion
One still frame in the exploded state, with all labels visible. No rotation and no scroll scrub.

## Accessibility
- The parts list is a real `<ol>` in the DOM with names and specs, so screen readers get the same
  content as the picture (`UX-A11Y-005`).
- Label text meets 4.5:1 against the field (`UX-A11Y-002`).
- Scrolling only reveals; nothing is pinned beyond the track (`UX-MOT-003`).

## Mobile and touch
Labels beside the object don't fit at 390 px. Center the object, push the camera back
(`distance = min(26, 11 / aspect)`), shrink the spread, and show labels as a list below.

## Verify
- Assembled: no flicker or striping between parts (z-fighting).
- Midway and at full explode: every label sits beside its own part and none leaves the viewport at 1440.
- 390 px: object between the intro and the list, no overlap.

## Common failures
- Striped, flickering dial → two parts share a face plane; stack them by thickness.
- Black metal → no environment map.
- Labels cut off at the right edge → the object is too far right; move it in or clamp the label's x.
- Parts fly off the top → the camera is too close for the total spread; frame the exploded state, not the
  assembled one.
