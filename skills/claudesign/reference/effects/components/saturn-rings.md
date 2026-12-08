# Saturn rings

`id: saturn-rings` · family: components · cost: S · stack: vanilla JS on DOM elements
Demo: `examples/components/saturn-rings.html` (tested in headful Chrome before the record was written)

## What it is
Link tags orbiting a central object on a tilted ring. Tags in front pass over the object and grow;
tags behind pass under it and dim. The text stays flat and readable at every angle.

## Seen at
The ring form appears at igloo.inc (a glowing portal ring) and activetheory.net (a glass ring that
refracts the headline) (`reference/cinematic/reference-sites.md`). Neither carries links. A ring of
links is this catalog's adaptation.

## Best for · never for
- **Best for:** integrations, a tech stack, or the parts of an ecosystem around one core product: 6 to
  12 short names.
- **Never for:** primary navigation, long labels, or anything people must find quickly.

## Earned when
The message is "everything connects to one thing" and the names are secondary. The same links appear
as a plain list when motion is off.

## Slop when
The ring orbits a stock 3D blob with no meaning, carries more than 12 tags, or is the main way to
reach those pages.

## Recipe
Project a circle in 2D, squash it vertically, and put tags in front of or behind the planet by z-index.

```js
const TILT = .32;                                 // vertical squash: how far we look down onto the ring
if (target !== null) a += (target - a) * (1 - Math.exp(-dt * 10));   // keyboard focus: turn the tag to the front
else if (visible && !hold && !paused) a += dt * .18;                // radians per second
const R = Math.min(system.clientWidth * .46, system.clientWidth / 2 - 56);   // the widest tag stays on a phone screen
items.forEach((li, i) => {
  const t = a + i / items.length * Math.PI * 2, s = Math.sin(t), depth = (s + 1) / 2;   // 0 back, 1 front
  li.style.transform = `translate(${Math.cos(t) * R}px, ${s * R * TILT}px) scale(${.8 + depth * .25})`;
  li.style.zIndex = s > 0 ? 100 : 10;             // the planet sits at 50
  li.style.opacity = s > 0 ? 1 : .45 + depth * 1.1;   // only the back half dims
});
```
- Hold on `pointerenter` and `focusin`; release on leave and `focusout`. A Pause button with
  `aria-pressed` stops it for good.
- On `:focus-visible`, set `target` to the angle that puts the focused tag at the front
  (`π/2 − i/n · 2π`, nearest turn), so a keyboard user never lands on a dim tag behind the planet.
- `html.orbiting` is added only when JS runs and motion is welcome. Without it, the same `<ul>` is a
  wrapped list under the planet.
- **3D version:** put the tags in a Three.js scene with `CSS2DRenderer` so they stay crisp DOM. Use it
  only if the core object is real 3D.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Speed | .18 rad/s (about 35 s per turn) | A tag crosses the front in a few seconds, readable |
| Tilt | .32 | Reads as a ring, not a line or a circle |
| Radius | 46% of the box; planet 38% | Front tags overlap the planet's lower edge |
| Depth | scale .8 to 1.05, opacity 1 in front, .45 to 1 behind | Front and back are clear without blur |

## Budget
One rAF loop writing transforms on about 10 elements. Paused offscreen.

## Fallback ladder
- **Full:** orbiting tags with depth.
- **Static** (reduced motion or no JS): a wrapped list of the same links.

## Reduced motion
No orbit and no Pause button: the links sit in a wrapped list under the planet.

## Accessibility
- Real links in DOM order; tab order follows the list, not the tags' visual positions
  (`UX-A11Y-001`).
- Hover and focus hold the ring, so a target never moves out from under the pointer or focus outline
  (`UX-A11Y-003`). Keyboard focus also turns the focused tag to the front, where it is full contrast and
  above the planet (`UX-A11Y-007`).
- Continuous motion can be paused with a button (`UX-MOT-005`).
- Tags are about 27 px tall. That meets the 24 px minimum but not 44 px; enlarge them on touch
  (`UX-A11Y-006`, `UX-RSP-003`).

## Mobile and touch
It works at 390 px, but front tags crowd each other. Below about 420 px, prefer the wrapped list, or
cut to 8 tags.

## Verify
- Hover the ring: it holds (tested: identical positions 1.5 s apart).
- Tab through the tags: each focused tag turns to the front and the ring holds there (`audit` reports
  focus that is covered or out of view).
- Reduced motion: a wrapped list, no Pause button.

## Common failures
- Tags look pasted on top → no z-index swap at the ring's back half.
- Tags drift away from the pointer → no hold on hover.
- Text skews or blurs → rotating the tags in 3D; keep them flat and move them in 2D.
