# Zoom-through

`id: zoom-through` · family: transitions · cost: S · stack: GSAP ScrollTrigger (scrubbed CSS variables) + clip-path
Demo: `examples/transitions/zoom-through.html` (tested in headful Chrome before the record was written)

## What it is
A framed scene in the middle of the page grows until it becomes the page. The frame opens outward while
the world inside scales down to its true size, so it feels like moving through a window, not magnifying a
picture.

## Seen at
Not observed visually. cartier.com ships a "portal transition" sound among its interaction sounds
(captured 2026-12-08), which suggests a portal-style move between scenes; the captured frames don't show it.

## Best for · never for
- **Best for:** entering the main scene of a story (a product world, a place, a case study) from an intro.
- **Never for:** ordinary section changes, or more than once per page.

## Earned when
What's inside the frame is the next part of the story, and it's worth arriving in.

## Slop when
A stock image zooms to full screen between every section.

## Recipe
Animate the frame's `clip-path` from an inset rectangle to nothing, and the world inside from 1.25 down to 1,
at the same time.

```css
.window { clip-path: inset(var(--t, 28%) var(--s, 30%) round var(--r, 24px)); }
.world  { scale: var(--z, 1.25); }
```
```js
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  gsap.timeline({ scrollTrigger: { trigger: '.track', start: 'top top', end: 'bottom bottom', scrub: .5 } })
    .fromTo('.window', { '--t': '28%', '--s': '30%', '--r': '24px' }, { '--t': '0%', '--s': '0%', '--r': '0px', ease: 'power2.in' }, 0)
    .fromTo('.world', { '--z': 1.25 }, { '--z': 1, ease: 'power1.out' }, 0);
});
```
- The opposite scales are what make it "through": the opening grows while the content shrinks back to
  normal.
- `clip-path` keeps text inside sharp, unlike scaling a screenshot.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Track | 260 vh sticky, scrub .5 s | One deliberate move |
| Frame start | inset 28% / 30%, radius 24 px | Clearly a window, about 40% of the screen |
| World scale | 1.25 → 1 | Enough counter-motion to feel like passing through |
| Frame easing | `power2.in` | Opens slowly, then commits |

## Budget
Animating `clip-path` repaints the clipped layer each frame; fine for one element. Keep the world's content
light (an image or a gradient, not a live 3D scene) on phones.

## Fallback ladder
- **Full:** scrubbed zoom-through.
- **Reduced** (phones): shorter track.
- **Static** (no JS): the world at full size, framed.

## Reduced motion
The world shows full-bleed at its normal size, no sticky track.

## Accessibility
- The world's heading is real text and readable throughout (`UX-A11Y-005`).
- Scroll-driven only (`UX-MOT-005`).
- One large zoom per page at most (`UX-MOT-008`).

## Mobile and touch
Works; on portrait screens use a taller starting inset (the frame becomes portrait).

## Verify
- Start: a framed window with rounded corners. Middle: larger, content slightly smaller. End: full-bleed, no
  corners.
- Reduced motion: the world at rest.

## Common failures
- Feels like zooming into a photo → only the frame or only the content scales; do both, in opposite directions.
- Blurry text → you scaled a raster; scale the live DOM with clip-path instead.
