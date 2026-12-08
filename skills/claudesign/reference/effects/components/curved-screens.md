# Curved screens

`id: curved-screens` · family: components · cost: L · stack: Three.js (WebGL), native scroll
Demo: `examples/components/curved-screens.html` (tested in headful Chrome before the record was written)

## What it is
A ring of screens around the viewer, each one a slice of a cylinder seen from inside, so it curves
toward you. Scrolling turns the ring; the screen in front is full strength and the others dim. Also
called a wormhole gallery when the ring is long and the camera sits on its axis.

## Seen at
activetheory.net: glass screens play work videos among iridescent organic forms
(`reference/cinematic/reference-sites.md`). Theirs float freely; the demo puts them on one ring so the
order is legible.

## Best for · never for
- **Best for:** a studio or portfolio showing 6 to 14 pieces of work as moving images; a launch showing
  scenes of one product.
- **Never for:** anything people must compare (pricing, specs), more than about 16 items, or the only
  way to reach the work.

## Earned when
The work is visual and sequential, and the ring is the page's single 3D idea. The same work is also a
plain list of links on the page.

## Slop when
The ring is decoration around text-only cards, it spins on its own, or the screens are the only route
to the projects.

## Recipe
One `CylinderGeometry` slice per screen, rendered from inside, with the texture mirrored back.

```js
const N = works.length, R = 6, H = 2.4, slice = Math.PI * 2 / N, gap = .06;
const tex = new THREE.CanvasTexture(c);            // or VideoTexture: play only the front screen
tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = -1;   // inside view mirrors: flip back
const geo = new THREE.CylinderGeometry(R, R, H, 24, 1, true, i * slice + gap / 2, slice - gap);
const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, transparent: true }));
// each frame: progress p from the scroll track, damped, turns the whole ring
cur += (p * (N - 1) - cur) * (1 - Math.exp(-6 * dt));
scene.rotation.y = -(cur * slice) - slice / 2 + Math.PI;
m.material.opacity = Math.max(.25, 1 - distanceFromFront * .35);
```
- The camera sits at the ring's center. A sticky section 100svh tall sits inside a 320vh track; native
  scroll drives progress, so nothing is hijacked.
- The real content is an ordered list of links under the scene. A polite live region says which piece
  is in front, and updates only when the front piece changes.
- **Video:** use `VideoTexture` with muted, `playsinline` videos. Play only the front one or two and
  pause the rest; ten decoding videos will drop frames on a laptop.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Ring | 10 screens, radius 6, height 2.4, gap .06 rad | Three screens fill a landscape view |
| Field of view | 60° landscape, 80° portrait | A phone still sees one whole screen |
| Scroll damping | λ = 6 (`1 - exp(-6·dt)`) | Follows the finger without lag or jitter |
| Dimming | 1 − 0.35 per screen of distance, floor .25 | The front piece reads first |
| Track | 320vh for 10 screens | About one wheel flick per screen |

## Budget
10 draw calls. Ten 640×400 canvas textures are about 1.3 MB each with mipmaps, so about 13 MB of GPU
memory. Video multiplies that; keep to 720p and two playing. Pixel ratio capped at 2.

## Fallback ladder
- **Full:** WebGL ring with video on the front screen.
- **Reduced:** still images instead of video, same ring.
- **Static** (no WebGL): a gradient poster where the ring was, plus the list. The list is always there.

## Reduced motion
The ring renders once, facing the first piece, and stays still. It re-renders on resize because
resizing clears the canvas. The list carries the navigation.

## Accessibility
- The canvas is `aria-hidden`; the list of links is the text equivalent (`UX-A11Y-005`).
- "Now showing" is a polite live region that changes only when the front piece changes
  (`UX-A11Y-008`).
- Scroll is native: no wheel capture, no snapping (`UX-MOT-003`).
- Paused offscreen and in hidden tabs.

## Mobile and touch
Works with the wider field of view. Keep the list visible below the scene; on small phones it is the
better way to browse.

## Verify
- Scroll the track: the ring turns, the front screen is brightest, "Now showing" changes once per piece.
- Disable WebGL: the poster and list appear, no errors.
- Reduced motion: a still ring and the list.

## Common failures
- Text on screens reads backwards → seen from inside the cylinder; set `repeat.x = -1` with
  `RepeatWrapping`.
- Screens look black → `side` left as `FrontSide`; the camera is inside.
- The ring jitters during scroll → setting rotation straight from scroll; damp it.
- Fans spin on laptops → every video playing; play only the front.
