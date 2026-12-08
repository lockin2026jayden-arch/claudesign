# Bloom cards

`id: bloom-cards` · family: components · cost: S · stack: CSS plus one pointer listener
Demo: `examples/components/bloom-cards.html` (tested in headful Chrome before the record was written)

## What it is
Cards whose border and surface catch a soft light that follows the pointer, and that unfold their
details on hover or keyboard focus. On touch, the details are simply open.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** three to six peer choices (plans, services, products) where a short summary should
  expand into specifics.
- **Never for:** dense grids, content people must compare side by side with every detail visible, or
  every card on the page.

## Earned when
The cards are the page's decision point, and the details are useful but secondary. Every detail is
reachable by keyboard and on touch.

## Slop when
The glow is on every card in every section, it is the only hover feedback, or the details open only on
hover.

## Recipe
Two radial gradients driven by `--x` and `--y`; the details open with `grid-template-rows`.

```css
.card { --x: 50%; --y: 0%; padding: 1px; border-radius: 18px;               /* the 1 px padding is the border */
  background: radial-gradient(420px circle at var(--x) var(--y), color-mix(in oklch, var(--accent) 70%, transparent), var(--line-strong) 45%); }
.card > div { border-radius: 17px;
  background: radial-gradient(520px circle at var(--x) var(--y), color-mix(in oklch, var(--accent) 9%, var(--field)), var(--field) 60%); }
.more { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--dur-medium) var(--ease-out); }
.more > div { overflow: hidden; }
.card:hover .more, .card:focus-within .more { grid-template-rows: 1fr; }
@media (hover: none) { .more { grid-template-rows: 1fr; } }
```
```js
cards.addEventListener('pointermove', e => {
  for (const c of cardEls) { const r = c.getBoundingClientRect();
    c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }
});
```
- One listener on the container lights every card, so the light seems to come from one source.
- Content in `.more` is never `display: none`: a link inside it can take focus, which opens the card.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Border light | 420 px circle, accent at 70% | Visible on the edge nearest the pointer |
| Surface light | 520 px circle, accent at 9% | A hint, not a spotlight |
| Unfold | 360 ms, ease-out | Reads as one movement |
| Lift | 3 px, 220 ms (motion welcome only) | Confirms the card is live |

## Budget
Gradient repaint on pointer move over a few cards. Fine for up to about 8 cards; beyond that, update
only the hovered card and its neighbors.

## Fallback ladder
- **Full:** pointer light, unfold, lift.
- **Reduced:** unfold without the lift.
- **Static** (touch): details always open, light resting at the top center.

## Reduced motion
The lift is off. The details still open; that is a state change, not decoration.

## Accessibility
- Keyboard focus inside a card opens it (`:focus-within`) (`UX-A11Y-001`).
- Touch devices get the details open by default: no hover means no hover-only reveal (`UX-RSP-004`).
- Text contrast is measured on the field color, not on the glow (`UX-A11Y-002`).

## Mobile and touch
`@media (hover: none)` opens all details. The light rests at its default position.

## Verify
- Move the pointer across the row: the nearest borders brighten.
- Hover "Team": its list and link unfold (tested).
- Tab to "See Team details": the card opens and the link has a visible focus ring.

## Common failures
- Details unreachable by keyboard → hidden with `display: none` until hover.
- Height jumps instead of easing → animating `height: auto`; use `grid-template-rows: 0fr → 1fr`.
- Each card glows on its own → one listener per card with its own coordinates; use one container
  listener.
