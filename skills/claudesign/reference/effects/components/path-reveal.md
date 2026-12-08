# Path UI reveal

`id: path-reveal` · family: components · cost: S · stack: SVG, Web Animations API, CSS clip-path
Demo: `examples/components/path-reveal.html` (tested in headful Chrome before the record was written)

## What it is
Callouts that annotate an object. A thin leader line draws from a point on the object to its label,
and the label opens from the edge where the line arrives.

## Seen at
igloo.inc: an ice-crystal portfolio object annotated with HUD callouts (mono labels, thin leader lines,
dates) (`reference/cinematic/reference-sites.md`).

## Best for · never for
- **Best for:** product anatomy, a feature map on a screenshot, labelled diagrams; three to six callouts.
- **Never for:** more than about six labels at once, or information people need before they scroll to
  it.

## Earned when
Each label names a real part of the object, and its line points to that part.

## Slop when
Lines go to random points, labels say nothing specific, or every section of the page gets callouts.

## Recipe
Compute elbow paths from anchors to label edges, draw them with a dash offset, then open each label.

```js
const x2 = (right ? r.left : r.right) - f.left, y2 = r.top - f.top + r.height / 2;
const xm = x2 + (right ? -40 : 40);                                   // elbow: diagonal, then 40 px flat
path = `M${x1},${y1} L${xm},${y2} L${x2},${y2}`;
// undrawn until revealed (also after any rebuild on resize)
p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }],
  { duration: 600, delay: i * 180, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
setTimeout(() => callouts[i].classList.add('in'), i * 180 + 520);   // opens as the line arrives
```
```css
@media (prefers-reduced-motion: no-preference) {
  .js .callout { clip-path: inset(0 0 0 100% round 10px); transition: clip-path var(--dur-large) var(--ease-out); }
  .js .callout.from-right { clip-path: inset(0 100% 0 0 round 10px); }   /* line arrives at its left edge */
  .js .callout.in { clip-path: inset(0 0 0 0 round 10px); }
}
```
- A label left of the object gets its line at its right edge, so it starts as a sliver there and opens
  leftward. A label on the right opens rightward.
- Callouts are real text in the DOM. The SVG is `aria-hidden`.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Line draw | 600 ms, `cubic-bezier(.65,0,.35,1)` | Starts and lands softly, like a pen |
| Stagger | 180 ms | Reads one callout at a time |
| Label opens | 520 ms into its line | 80 ms overlap so it feels continuous |
| Label open | 560 ms clip-path | Slightly slower than the line |
| Trigger | 50% of the figure in view | Starts when the object is actually seen |

## Budget
A few SVG paths and clip-path transitions. Negligible.

## Fallback ladder
- **Full:** lines draw, labels open.
- **Static** (reduced motion or no JS): lines and labels shown at once.
- **Mobile:** no lines; a stacked list of labels under the object.

## Reduced motion
Everything is shown immediately.

## Accessibility
- Labels are text, readable in DOM order; the lines are decoration (`UX-A11Y-005`).
- Nothing is hidden at rest without JS (`UX-MOT-009`).
- Label text meets contrast on its own surface (`UX-A11Y-002`).

## Mobile and touch
Below 760 px the lines are removed and labels stack under the object (tested at 390 px).

## Verify
- Scroll to the figure: lines draw one after another and each label opens from the edge its line
  touches (tested: computed clip-paths before the reveal).
- After the reveal: all dash offsets are 0 and all labels have `.in` (tested).
- Resize before the reveal: lines stay undrawn until it fires.

## Common failures
- Labels open from the far edge → the clip directions are swapped.
- Lines show early after a resize → rebuilt paths lose their dash; reapply it until revealed.
- Lines miss their labels after resize → positions computed once; recompute on resize.
