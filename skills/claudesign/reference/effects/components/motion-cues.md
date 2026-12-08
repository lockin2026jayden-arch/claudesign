# Motion cues

`id: motion-cues` · family: components · cost: S · stack: CSS sticky plus a small scroll listener
Demo: `examples/components/motion-cues.html` (tested in headful Chrome before the record was written)

## What it is
Two cues for a scene-by-scene opening. First, a scroll cue that pulses three times and leaves once you
scroll. Second, a pinned chapter list that marks the current step and fills a bar showing how far
through it you are.

## Seen at
wisprflow.ai: a pinned scroll sequence with a chapter list ("Speak naturally / Edits as you speak / Use
it anywhere") marking the current step (`reference/ux/saas-teardowns.md`, `UX-IA-005`).

## Best for · never for
- **Best for:** a pinned story of 3 to 5 steps (how a product works, a process, a timeline).
- **Never for:** long documents (use a table of contents), or a single section with no steps.

## Earned when
The page holds a scroll sequence long enough that people would lose their place without it.

## Slop when
A bouncing arrow that never stops, a cue on a page that obviously scrolls, or a chapter list that
can't be clicked.

## Recipe
Sticky stage, empty step markers for scroll distance, and progress from the section's rect.

```css
.pin { position: sticky; top: 0; height: 100svh; }
.steps > div { height: 90vh; }                                  /* scroll distance per chapter */
.chapters .bar::after { transform-origin: 0 50%; transform: scaleX(var(--p, 0)); }
@media (prefers-reduced-motion: no-preference) { .cue i { animation: drip 1.6s var(--ease-inout) 3; } }
.scrolled .cue { opacity: 0; pointer-events: none; }
```
```js
const r = story.getBoundingClientRect(), t = Math.min(.9999, Math.max(0, -r.top / (r.height - innerHeight)));
const i = Math.floor(t * n), p = t * n - i;
links.forEach((a, k) => a.querySelector('.bar').style.setProperty('--p', k < i ? 1 : k === i ? p : 0));
// on change: show scene i, set aria-current="step" on link i, remove it from the rest
```
- Chapter links are real anchors. A click scrolls to that step's position in the track.
- The cue leaves once `scrollY > 40`.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Scroll cue | 1.6 s × 3 pulses = 4.8 s, then still | Under the 5 s limit for motion that starts by itself |
| Step length | 90vh of scroll | One or two flicks per chapter |
| Scene change | crossfade 360 ms | A cut feels like a glitch; longer feels slow |
| Progress bar | 2 px, accent, scaleX | Visible without competing with the scene |

## Budget
One rAF-throttled scroll handler writing three CSS variables. Negligible.

## Fallback ladder
- **Full:** pinned stage, live chapter list, scroll cue.
- **Static** (reduced motion): scenes stacked in order; the list is a static index.

## Reduced motion
No pin and no cue animation: the scenes stack in reading order and the first chapter is marked current.

## Accessibility
- The current chapter has `aria-current="step"` (`UX-IA-005`).
- The cue stops after three pulses (`UX-MOT-005`).
- Scroll stays native (`UX-MOT-003`). The scenes are real text, present for screen readers whether or
  not they are visible.

## Mobile and touch
The chapter list becomes a row of three above the stage (tested at 390 px).

## Verify
- Scroll the story: the bar fills, the scene changes at each step, `aria-current` moves.
- Click chapter 3: the page scrolls to that step.
- Reduced motion: three stacked scenes.

## Common failures
- The scroll cue pulses forever → no iteration count.
- The current chapter flickers at boundaries → progress not clamped below 1.
- Clicking a chapter jumps to a hidden scene → anchors point to scenes, not to scroll positions.
