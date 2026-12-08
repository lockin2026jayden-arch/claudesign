# Layered parallax

`id: layered-parallax` · family: transitions · cost: S · stack: CSS only (scroll-driven animations)
Demo: `examples/transitions/layered-parallax.html` (tested in headful Chrome before the record was written)

## What it is
A scene built from several flat layers (sky, terrain, floating cards, copy) that move at different speeds
as you scroll, so the scene has depth.

## Seen at
explore.ownprimland.com: an aerial terrain hero with drifting cloud cards (captured 2026-12-08).

## Best for · never for
- **Best for:** one scene that represents a place (terrain, a city, a room), with a few labels that belong in it.
- **Never for:** text-heavy sections, every section of a page, or large speed differences (`UX-MOT-004`).

## Earned when
The layers are parts of a real place, and the labels (trails, rooms, landmarks) live at their own depth.

## Slop when
Random blobs drift at random speeds behind a SaaS feature list.

## Recipe
```css
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .sky   { animation: drift linear both; animation-timeline: view(); --d: 6vh; }
  .ridge { animation: drift linear both; animation-timeline: view(); --d: 14vh; }
  .far   { animation: drift linear both; animation-timeline: view(); --d: -10vh; }
  .near  { animation: drift linear both; animation-timeline: view(); --d: -26vh; }
} }
@keyframes drift { from { translate: 0 calc(var(--d) * -1); } to { translate: 0 var(--d); } }
```
- Background layers move with the scroll (positive `--d`: they lag); foreground layers move against it
  (negative: they lead). The copy doesn't move.
- `overflow: clip` on the scene, so layers never cause horizontal scroll.
- **JS version:** GSAP ScrollTrigger with `scrub` per layer, or Lenis plus a rAF loop.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Sky / ridge | +6 / +14 vh over the scene | Far things barely move |
| Far / near cards | −10 / −26 vh | Near things move most |
| Max travel | about a quarter of the viewport | Depth without discomfort (`UX-MOT-004`, `UX-MOT-008`) |
| Copy | still | Text never moves while being read |

## Budget
Compositor-only. Note `backdrop-filter` on moving cards repaints every frame; keep it to a few cards.

## Fallback ladder
- **Full:** four-speed layers.
- **Reduced** (no support): static layered scene.
- **Static** (reduced motion): static scene.

## Reduced motion
Nothing moves; the layers sit at their resting positions.

## Accessibility
- The copy is still and on its own layer (`UX-MOT-009`).
- Labels on cards are real text, with 4.5:1 against their card (`UX-A11Y-002`).
- Small distances (`UX-MOT-004`).

## Mobile and touch
Halve the distances on phones, or turn parallax off; mobile browser bars change the viewport height mid-scroll.

## Verify
- Scroll through the scene: sky barely moves, cards move most, the headline doesn't move.
- No horizontal scrollbar at 390 px.

## Common failures
- Horizontal scroll appears → layers overflow; `overflow: clip`.
- Nausea reports → distances too large or on every section.
- Jank on phones → `backdrop-filter` on many moving layers.
