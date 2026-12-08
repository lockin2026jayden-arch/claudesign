# Agentic build

`id: agentic-build` · family: site · cost: S · stack: GSAP timeline + DOM (no canvas)
Demo: `examples/site/agentic-build.html` (tested in headful Chrome before the record was written)

## What it is
Several labelled cursors, each standing for one agent, fly in and "click" parts of a page. Each part they
touch appears, so the page looks like it's being assembled live by a team. When the build is done, the
cursors leave.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** products whose real value is agents or multiplayer work (AI builders, collaborative
  editors, automation tools). The animation shows the product's own mechanism.
- **Never for:** products with no agents or collaboration (it becomes a gimmick); pages people revisit
  often; any page where the parts being "built" are the main content people came to read.

## Earned when
The cursors' names match real roles in the product, and what each one builds is the kind of thing that
role produces. Example: a "Chart" agent builds the chart.

## Slop when
The cursors are generic ("User 1", "AI"), it replays on every visit, or it hides the headline until the
show is over.

## Recipe
The finished page is in the HTML. One GSAP timeline hides only the supporting cards, then for each card
moves a cursor to it, plays a short click squash, and reveals the card. The headline card is visited but
never hidden.

```js
const cards = [...board.querySelectorAll('.card')], parts = cards.filter(c => 'build' in c.dataset);
gsap.set(parts, { autoAlpha: 0, y: 14 });                       // the headline is not in `parts`
cards.forEach((part, i) => {
  const c = cursors[i % cursors.length], at = 0.25 + i * 0.42, r = part.getBoundingClientRect();
  tl.to(c, { x: r.left - base.left + r.width * .3, y: r.top - base.top + 30, duration: .55 }, at)
    .to(c, { scale: .85, duration: .08, yoyo: true, repeat: 1 }, at + .55);         // the click
  if ('build' in part.dataset) tl.to(part, { autoAlpha: 1, y: 0, duration: .45, ease: 'power3.out' }, at + .6);
});
tl.to(cursors, { y: board.clientHeight + 30, duration: .6, stagger: .05 }, '+=.3')   // leave
  .to(cursors, { autoAlpha: 0, duration: .3 }, '-=.2');
```
- Cursors are an inline SVG arrow plus a name tag. They sit in an `aria-hidden` layer with
  `pointer-events: none`.
- Replay: kill the timeline and clear **only** `opacity,visibility,transform`. `clearProps: 'all'` also
  wipes inline layout styles (found in testing: a full-width card collapsed to one column).
- **R3F / framework:** same timeline inside `useGSAP` with a scoped ref; the cursors are plain DOM above
  the canvas.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Cursor travel | 550 ms, `power3.inOut` | Reads as a deliberate move, not a teleport |
| Stagger between parts | 420 ms | Overlapping agents look like a team, not a queue |
| Click squash | scale .85, 80 ms, yoyo | Small and local (`UX-INT-006`) |
| Part reveal | 450 ms, y 14 → 0, `power3.out` | Inside the 100 to 500 ms band (`UX-MOT-002`) |
| Whole build | about 3 s for 4 parts | The supporting content is readable within ~2.5 s |

## Budget
DOM transforms and opacity only; no layout work per frame. Negligible GPU cost. Keep under 6 cursors
and about 4 s total.

## Fallback ladder
- **Full:** the swarm build on first view, with a Replay button.
- **Reduced** (return visit or low power): skip the build; show the page with the cursors parked at
  their last cards for a moment, or not at all. Store "seen" in `sessionStorage`.
- **Static** (no JS): the finished page. Nothing is hidden until the script runs.

## Reduced motion
No swarm and no hiding: the finished page. The demo returns early from `build()`.

## Accessibility
- The headline is never hidden (`UX-MOT-009`); only supporting cards wait for the build.
- Replay sits outside the animated board. A button inside a card that gets `visibility: hidden` loses
  keyboard focus to `<body>` (`UX-A11Y-001`, `UX-A11Y-007`).
- Cursors are decoration and `aria-hidden`; the real pointer is untouched (`UX-INT-008`).
- The chart has `role="img"` and a text label (`UX-A11Y-005`).

## Mobile and touch
The effect runs the same on touch since it doesn't depend on hover. On narrow screens cards stack, so
cursor paths get long. Shorten travel to 400 ms or build only the first two cards.

## Verify
- Load: the headline is visible on the first frame; the cards build in about 3 s.
- Click Replay with the keyboard: focus stays on the button and every card keeps its layout.
- Reduced motion: the finished page, no cursors.

## Common failures
- Layout breaks after Replay → `clearProps: 'all'` removed inline styles; clear only animated props.
- Focus vanishes on Replay → the button was inside a hidden card.
- Headline invisible for a second → it was in the build set.
- Cursor targets drift after resize → measure positions when the timeline is built, and rebuild it on resize.
