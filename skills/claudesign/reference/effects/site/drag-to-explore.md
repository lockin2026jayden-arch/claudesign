# Drag to explore

`id: drag-to-explore` · family: site · cost: S · stack: DOM + transforms (no library)
Demo: `examples/site/drag-to-explore.html` (tested in headful Chrome before the record was written)

## What it is
A plane of content larger than the screen that you move by dragging, with momentum after release, like
sliding a sheet across a table. Scroll wheel, arrow keys and on-screen arrows move it too.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** archives and moodboards where wandering is the experience (an illustrator's archive, a
  photo series, a studio's index).
- **Never for:** anything people need to find or compare (`UX-IA-009`), or the only path to important
  content.

## Earned when
The content is visual and many pieces are worth stumbling on, and there's a list view for people who
want to look things up.

## Slop when
A product's three features are spread on an infinite canvas, or the drag fights page scroll on touch.

## Recipe
Position tiles absolutely on a plane. Pointer events move the plane and record velocity; after release,
velocity decays exponentially. Past an edge, the plane resists (rubber-banding) and springs back.

```js
view.addEventListener('pointerdown', e => { drag = { px: e.clientX, py: e.clientY, t: performance.now() }; view.setPointerCapture(e.pointerId); });
view.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.px, dy = e.clientY - drag.py, dt = (now - drag.t) / 1000;
  x += dx; y += dy; vx = dx / dt; vy = dy / dt; drag = { px: e.clientX, py: e.clientY, t: now }; });
// per frame, after release
x += vx * dt; y += vy * dt; const f = Math.exp(-4.5 * dt); vx *= f; vy *= f;      // inertia
plane.style.transform = `translate3d(${x}px, ${y}px, 0)`;
// rubber band: while dragging past an edge, move at 35%; after release, brake and spring back
const r = x > b.maxX || x < b.minX ? .35 : 1;  x += dx * r;
if (x !== cx) { x += (cx - x) * (1 - Math.exp(-14 * dt)); vx *= Math.exp(-18 * dt); }   // cx: x clamped to bounds
```
- The wheel stops hard at the edge (rubber-banding a wheel feels broken); keys and arrows target a clamped
  position.
- `user-select: none` on the viewport, or a drag selects caption text (found in testing).
- A drag that ends over a link must not open it: count movement and cancel the click past a few pixels.
- **Alternatives (required):** arrow keys, on-screen arrow buttons (44 px), a center button, and focus that
  brings a tile into view (`UX-INT-007`). Browsers scroll `overflow: hidden` boxes to reveal focused
  elements; reset `scrollTop`/`scrollLeft` and move the plane instead.
- **List view** toggle: the same tiles as an ordinary grid. It's also the reduced-motion and no-JS default.
- **Infinite version:** wrap tile positions with modulo instead of clamping; keep the DOM count constant.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Inertia decay | 4.5 /s | A flick glides about half a screen |
| Arrow step | 360 × 300 px, eased (λ 9) | About one tile per press |
| Edge margin | 80 px past the content | You can see you've reached the edge |
| Rubber band | 35% resistance, spring back 14 /s | The edge feels soft, then firm (tested: a 1,000 px pull overshoots ~190 px and returns) |
| Tile size | 260 px wide, mixed aspect ratios | Varied rhythm, readable captions |

## Budget
One transform per frame. Up to about 200 tiles is fine; beyond that, virtualize (render only tiles near the
viewport) and lazy-load images.

## Fallback ladder
- **Full:** drag with inertia, wheel, keys, arrows.
- **Reduced:** no inertia (stops on release), instant arrow moves.
- **Static** (no JS, reduced motion): list view.

## Reduced motion
Starts in list view (set by an inline script before first paint). The toggle can still switch to the
explore view, which then moves without inertia.

## Accessibility
- Every move has a single-pointer and keyboard path (`UX-INT-007`, `UX-A11Y-001`).
- Tiles are links in DOM order; focus pans the plane to the focused tile (`UX-A11Y-007`).
- The headline sits on its own surface so it stays legible over any tile (`UX-A11Y-002`).
- Arrow buttons are 44 × 44 px (`UX-A11Y-006`).

## Mobile and touch
`touch-action: none` on the viewport lets a finger drag the plane, but it also blocks page scroll there. Keep
the section to one screen, with content above and below reachable outside it, or start phones in list view.

## Verify
- Flick and release: the plane glides and slows to a stop.
- Drag past an edge: it resists, then springs back to the edge on release.
- Drag across captions: no text gets selected.
- Tab: each focused tile moves into view with a visible ring.
- Reduced motion: list view on load.

## Common failures
- Text highlights while dragging → `user-select: none`.
- A drag opens a link → cancel clicks after movement.
- Keyboard focus jumps the view weirdly → the browser scrolled the overflow box; reset it and pan the plane.
- The page can't be scrolled on phones → the viewport takes all touch; limit its height or use list view.
