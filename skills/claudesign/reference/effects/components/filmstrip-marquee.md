# Filmstrip marquee

`id: filmstrip-marquee` · family: components · cost: S · stack: CSS keyframes, a few lines of JS
Demo: `examples/components/filmstrip-marquee.html` (tested in headful Chrome before the record was written)

## What it is
A strip of photos or logos rolling slowly sideways in a loop, dressed as film with sprocket holes. It
stops while you hover or focus it, and a button stops it for good.

## Seen at
landonorris.com: a logo filmstrip for partners (`reference/cinematic/reference-sites.md`).

## Best for · never for
- **Best for:** partner logos, press marks, a strip of selected work where the set matters more than
  any one item.
- **Never for:** content people must read or compare, items with prices, or the only route to the work.

## Earned when
The point is "there are many" and the strip is secondary to the page. Every item is also reachable
without waiting for it to roll past.

## Slop when
Two or three marquees stacked in opposite directions, marquees of testimonials people are meant to
read, or a strip that never stops.

## Recipe
Double the list, roll the track by half its width, and set the duration from a speed in px/s.

```css
.track { display: flex; gap: 12px; padding: 0 6px; width: max-content; }   /* padding = half the gap */
@media (prefers-reduced-motion: no-preference) {
  .js .track { animation: roll var(--dur, 40s) linear infinite; }
  .js .strip:hover .track, .js .strip:focus-within .track, .js .strip.paused .track { animation-play-state: paused; }
}
@keyframes roll { to { translate: -50% 0; } }
@media (prefers-reduced-motion: reduce) { .strip { overflow-x: auto; } }
html:not(.js) .strip { overflow-x: auto; }
```
```js
// second copy: hidden from assistive tech and out of the tab order
item(n, i, true) → `<li aria-hidden="true"><a tabindex="-1" …>`
track.style.setProperty('--dur', (track.scrollWidth / 2) / 40 + 's');      // 40 px/s at any width
```
- **Why padding is half the gap:** with the doubled list, half the track then equals one copy plus one
  gap, so the loop has no jump.
- The Pause button is a toggle with `aria-pressed`.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Speed | 40 px/s | Slow enough to read a logo as it passes |
| Frame | 260 px wide, 3:2 | Five frames visible on a laptop |
| Pause | hover, focus-within, or button | Stops on attention, stops for good on request |

## Budget
One composited transform animation. No JS per frame.

## Fallback ladder
- **Full:** rolling strip with pause.
- **Static** (reduced motion or no JS): the same row, scrollable sideways by the user.

## Reduced motion
No animation. The row scrolls sideways under the user's control, and the Pause button is removed.

## Accessibility
- Motion that starts by itself and lasts more than 5 seconds can be paused: hover, focus and a button
  (`UX-MOT-005`).
- Duplicates are `aria-hidden` and `tabindex="-1"`, so a screen reader hears each item once and
  keyboard users tab through each item once (`UX-A11Y-001`).
- Keyboard focus inside the strip turns it into a still row that scrolls (the reduced-motion row), so the
  browser brings each focused frame into view. Pausing alone isn't enough: the next frame in tab order can
  already be off-screen, and a translated track can't be scrolled to it (`UX-A11Y-003`, `UX-A11Y-007`).

## Mobile and touch
There is no hover on touch, so the strip keeps rolling unless paused; keep the button visible
(`UX-RSP-004`). Frames stay 260 px; about one and a half fit on a phone.

## Verify
- Tab through the strip: every focused frame is in view (`claudesign.mjs audit` reports focus that is
  out of view or covered).
- Pause, then Play: it resumes from where it was.
- Reduced motion: a still row that scrolls sideways.

## Common failures
- A jump at the loop point → padding not half the gap, or the list not doubled exactly.
- Different speed on wide and narrow screens → duration set in seconds; set it from px/s.
- A screen reader reads every logo twice → the copy is not `aria-hidden`.
- Keyboard focus lands on a frame that is off-screen → the track only pauses; switch to the still row on
  `:focus-visible`.
