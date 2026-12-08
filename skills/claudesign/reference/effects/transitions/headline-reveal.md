# Headline reveal (two blinds)

`id: headline-reveal` · family: transitions · cost: S · stack: GSAP timeline + two spans per line
Demo: `examples/transitions/headline-reveal.html` (tested in headful Chrome before the record was written)

## What it is
Each line of a headline is wiped by two colored blinds in quick succession: the accent leads, the structure
color follows and covers it. Then the second blind slides off, revealing the text that appeared under it.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** one or two display headlines that open a section of an editorial or brand page.
- **Never for:** body text, repeated card titles, or more than a few headlines per page.

## Earned when
The two colors are the brand's accent and structure colors, so the wipe introduces the palette.

## Slop when
Every heading on the page wipes, or the blinds use random colors.

## Recipe
```js
lines.forEach((l, i) => {
  const [a, b] = l.querySelectorAll('.blind'), at = i * .12;
  tl.to(a, { scaleX: 1, duration: .38, ease: 'power3.inOut' }, at)              // accent covers
    .to(b, { scaleX: 1, duration: .38, ease: 'power3.inOut' }, at + .18)        // structure covers the accent
    .set(l, { color: '' }, at + .56)                                             // text appears, hidden under B
    .set([a, b], { transformOrigin: '100% 50%' }, at + .56)
    .to(a, { scaleX: 0, duration: .01 }, at + .56)
    .to(b, { scaleX: 0, duration: .42, ease: 'power3.inOut' }, at + .58);       // B uncovers, left to right
});
```
- Each line is a `display: block; width: fit-content` span, so blinds match the line's real width.
- Blinds are `aria-hidden` spans; the heading's text never changes, only its color while covered.
- Trigger once, when the heading reaches the upper 65% of the viewport.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Blind gap | 180 ms | The accent shows as a leading edge (100 ms hid it, found in testing) |
| Cover / uncover | 380 / 420 ms, `power3.inOut` | Crisp, symmetric |
| Line stagger | 120 ms | Lines read top to bottom |
| Total for two lines | about 1.1 s | Readable well within 1.5 s |

## Budget
Two scaled spans per line. Free.

## Fallback ladder
- **Full:** two-blind wipe.
- **Reduced** (low power): one blind.
- **Static** (no JS): the heading as written.

## Reduced motion
The heading as written; no blinds are added.

## Accessibility
- The text is real and unchanged; screen readers read it normally (`UX-A11Y-005`).
- Readable within about a second (`UX-MOT-009`).

## Mobile and touch
Works; lines wrap differently on phones, so wrap lines by hand only where the break is meaningful, or let
the blind cover the whole heading box instead of per line.

## Verify
- Mid-wipe frame: accent edge visible ahead of the structure color.
- After: text fully visible, no blind slivers left.
- Reduced motion: no blinds.

## Common failures
- Only one color visible → the second blind starts too soon after the first.
- Text flashes before the blinds → text wasn't hidden before the first frame.
- Blinds wider than the text → lines are full-width blocks; use `width: fit-content`.
