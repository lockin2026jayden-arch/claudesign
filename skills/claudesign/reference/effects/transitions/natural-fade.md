# Natural fade

`id: natural-fade` · family: transitions · cost: S · stack: CSS only (scroll-driven animations, `@supports`-gated)
Demo: `examples/transitions/natural-fade.html` (tested in headful Chrome before the record was written)

## What it is
Full-screen scenes stacked with `position: sticky`. Each new scene dissolves in over the previous one as it
scrolls into place, then its text settles a little later. The gentlest scene change there is.

## Seen at
Not observed as a section transition. Related: igloo.inc dissolves every horizon into the page color with fog,
which makes scene edges disappear (captured 2026-12-08).

## Best for · never for
- **Best for:** changes of mood inside one story (a new color, a new chapter), editorial and brand pages.
- **Never for:** changes of place or task, where a clear cut orients people better.

## Earned when
Scenes share a world, and the color change itself carries meaning (morning to night, problem to answer).

## Slop when
Every section on a SaaS page fades in, which makes content arrive late for no reason.

## Recipe
```css
.scene { min-height: 100svh; position: sticky; top: 0; }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .scene + .scene { animation: fade-in linear both; animation-timeline: view(); animation-range: entry 10% entry 90%; }
    .scene + .scene > .wrap { animation: settle linear both; animation-timeline: view(); animation-range: entry 30% entry 100%; }
  }
}
@keyframes fade-in { from { opacity: 0; } }
@keyframes settle { from { opacity: 0; translate: 0 2rem; } }
```
- No script. The animation is tied to each scene's own view timeline, so it's exactly as fast as the scroll.
- Without `animation-timeline` support, scenes simply stack. Check current browser support on caniuse at build
  time; Chromium has supported it since version 115.
- **JS alternative:** GSAP ScrollTrigger with `scrub: true` on opacity, if you need it everywhere today.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Scene fade | entry 10% → 90% of its view timeline | Spread over most of a screen of scroll: no visible "event" |
| Text settle | entry 30% → 100%, 2 rem rise | Text lands after the color, so it's never read mid-fade |

## Budget
Compositor-only (opacity, translate). Free.

## Fallback ladder
- **Full:** the fade and settle.
- **Reduced** (no support): stacked sticky scenes, still a clean cut.
- **Static** (reduced motion): stacked scenes, no animation.

## Reduced motion
The animation rules are inside `prefers-reduced-motion: no-preference`, so nothing animates.

## Accessibility
- Text is fully opaque before it's in reading position (`UX-MOT-009`).
- Scene backgrounds must keep 4.5:1 with their text (`UX-A11Y-002`).
- Scroll-driven, so nothing moves on its own (`UX-MOT-005`).

## Mobile and touch
Works the same; use `svh` so mobile browser bars don't cut scenes.

## Verify
- Halfway between two scenes: both are visible, the new one partly transparent.
- Reduced motion: hard cuts between stacked scenes.

## Common failures
- Fades look like flicker → the range is too short; spread it over most of the entry.
- Text unreadable mid-transition → text and background fade together; delay the text.
