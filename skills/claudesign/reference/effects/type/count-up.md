# Count-up

`id: count-up` · family: type · cost: S · stack: vanilla JS (rAF + IntersectionObserver + Intl.NumberFormat)
Demo: `examples/type/count-up.html` (tested in headful Chrome before the record was written)

## What it is
A figure counts from a start value to its real value when it scrolls into view, then stays still.

## Seen at
As loaders: lusion.co shows a giant "00%" counter and bricelab.dev a big mono "29%" over a lime bar
(captured 2026-12-08). Neither was observed counting a content figure; this record covers figures in
content.

## Best for · never for
- **Best for:** two to four headline figures that are real, sourced and worth a pause.
- **Never for:** invented or vague numbers, figures inside tables or running text, prices, or anything
  people need to read immediately.

## Earned when
The number is true, matters to the reader, and the count draws the eye to it once.

## Slop when
Every number on the page counts, the figures are made up ("10,000+ happy customers"), or the counters restart
each time they scroll into view.

## Recipe
The real, formatted number is in the HTML. JS keeps it as visually hidden text, adds an `aria-hidden` copy
that counts, reserves the final width, and ends on the exact authored string.

```js
await document.fonts.ready;                            // measure with the real font, or the width is wrong
const finalText = el.textContent;
el.innerHTML = `<span class="sr-only">${finalText}</span><span aria-hidden="true">${finalText}</span>`;
const vis = el.lastElementChild; vis.style.minWidth = vis.getBoundingClientRect().width + 'px';   // no layout shift
// on intersect (once):
const tick = now => { const t = Math.min(1, (now - t0) / dur);
  vis.textContent = fmt.format(from + (to - from) * outExpo(t)) + suffix;
  if (t < 1) requestAnimationFrame(tick); else vis.textContent = finalText; };
```
```css
.num { font-variant-numeric: tabular-nums lining-nums; white-space: nowrap; }   /* digits don't jitter */
```
- **Easing by direction.** Counting up: ease-out (exponential), so the final digits slow down and can be
  read as they land. Counting down (a reduction): start from the old value, never from zero, with the same
  ease-out, and say both values in the label ("down from 800 ms").
- Duration grows with the size of the range: `900 + log10(range) × 300` ms, capped at 1,800.
- Format with `Intl.NumberFormat` and the page's `lang`; the authored string (with its suffix) is the
  final frame, so rounding never shows a different number.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Duration | 0.9 to 1.8 s by range | Long enough to notice, short enough not to wait for |
| Easing | out-expo up and down | The last digits are legible as they land |
| Trigger | 60% visible, once | Starts where the reader is looking |
| Stagger between figures | none needed; trigger per figure | Each counts when it's actually seen |

## Budget
Text updates in one element per figure per frame; negligible.

## Fallback ladder
- **Full:** count on first view.
- **Reduced** (low power): same; it's already cheap.
- **Static** (no JS): the authored number.

## Reduced motion
The final number, no count.

## Accessibility
- Screen readers get only the final number, never a stream of intermediate values (`UX-A11Y-008`).
- The count is short and starts only when seen (`UX-MOT-005`, `UX-MOT-009`).
- Never invent figures; label placeholders as placeholders (`UX-COPY-002`).

## Mobile and touch
Same behavior. Use `clamp()` sizes so four digits fit in a column at 320 px (`UX-RSP-005`).

## Verify
- Scroll to the figures: they count once and end exactly on the authored text.
- Read the DOM: `.sr-only` holds the final value; the counting span is `aria-hidden`.
- The figure doesn't shift sideways while counting.

## Common failures
- Digits jitter sideways → missing `tabular-nums`.
- Number sits indented from its label → the width was reserved with the fallback font; await
  `document.fonts.ready` (found in testing).
- Ends on 98.59% instead of 98.6% → end on the authored string.
- Screen readers hear "zero, one hundred, ..." → the counting element isn't `aria-hidden`.
