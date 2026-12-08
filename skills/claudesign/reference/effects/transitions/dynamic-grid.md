# Dynamic grid

`id: dynamic-grid` · family: transitions · cost: S · stack: GSAP Flip (free since GSAP 3.13)
Demo: `examples/transitions/dynamic-grid.html` (tested in headful Chrome before the record was written)

## What it is
When a grid is filtered or its layout changes, every card animates from where it was to where it lands.
Cards that leave fade and shrink; cards that enter fade and grow.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** filterable portfolios, catalogs and galleries; switching between small and large card views.
- **Never for:** large data sets (hundreds of items), tables, or search results that change on every keystroke.

## Earned when
People filter or switch layout and need to keep track of an item through the change.

## Slop when
The grid shuffles on load or on scroll, with no user action.

## Recipe
Record positions, change the DOM, and let Flip animate the difference.

```js
function change(mutate) {
  const state = Flip.getState(cards);
  mutate();                                                    // filter (hidden) or toggle a layout class
  if (reduce) return;
  Flip.from(state, { duration: .5, ease: 'power3.inOut', absolute: true, nested: true, scale: true,
    onEnter: els => gsap.fromTo(els, { autoAlpha: 0, scale: .9 }, { autoAlpha: 1, scale: 1, duration: .35, delay: .15 }),
    onLeave: els => gsap.to(els, { autoAlpha: 0, scale: .9, duration: .25 }) });
}
```
- Filters are toggle buttons with `aria-pressed`; the result count goes to a polite live region ("Showing 4 of
  12"), so the change isn't only visual.
- `absolute: true` lifts cards out of the grid during the move, so the grid doesn't reflow twice.
- **No library:** the same idea is FLIP by hand (measure, change, invert with a transform, play), or
  `document.startViewTransition()` with a `view-transition-name` per card.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Move | 500 ms, `power3.inOut` | Long enough to follow one card |
| Leave | 250 ms fade + scale .9 | Gets out of the way first |
| Enter | 350 ms after a 150 ms delay | Arrives into space that has opened |

## Budget
Transforms only. Fine up to about 60 cards; beyond that, animate only cards in view.

## Fallback ladder
- **Full:** Flip on filter and layout change.
- **Reduced** (many items): fade only.
- **Static** (reduced motion): instant change.

## Reduced motion
The DOM changes instantly; the live region still announces the count.

## Accessibility
- Toggle buttons with `aria-pressed` (`UX-INT-002`).
- Result count announced politely (tested: "Showing 4 of 12") (`UX-A11Y-008`).
- Focus stays on the button that was pressed; nothing steals it.

## Mobile and touch
Works. Buttons wrap onto lines; keep them 44 px tall.

## Verify
- Filter "Web": non-web cards shrink out, the rest move into place, the count is announced.
- "Large cards": every card moves and grows to its new place.
- Reduced motion: instant change, same count.

## Common failures
- Cards jump instead of moving → state captured after the DOM change; capture first.
- The grid jumps in height at the end → not using `absolute: true` during the move.
- Screen readers get no feedback → no live region.
