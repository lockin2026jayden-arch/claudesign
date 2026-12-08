# Vertical blinds

`id: vertical-blinds` · family: transitions · cost: S · stack: GSAP timeline + DOM slats
Demo: `examples/transitions/vertical-blinds.html` (tested in headful Chrome before the record was written)

## What it is
A page-to-page transition. Vertical slats close across the screen from left to right, the content swaps
behind them, and they open again in the same direction.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** small sites with a few distinct pages (a portfolio, a studio site), where each page change
  deserves a beat.
- **Never for:** apps, frequent navigation, or anything people move through quickly (`UX-MOT-002`).

## Earned when
Pages are few and distinct, and the slat color is the brand's structure color, so the transition is a
signature.

## Slop when
It runs on every link, or takes longer than a second.

## Recipe
```js
gsap.timeline()
  .set(slats, { transformOrigin: '50% 0%' })
  .to(slats, { scaleY: 1, duration: .35, ease: 'power2.in', stagger: .035 })         // close, left to right
  .add(() => show(id))                                                                  // swap, scroll to top, focus, announce
  .set(slats, { transformOrigin: '50% 100%' })
  .to(slats, { scaleY: 0, duration: .4, ease: 'power3.out', stagger: .035 }, '+=.05'); // open, same direction
```
- Links are real anchors (`href="#about"`); JS intercepts them, pushes history and handles `popstate`.
- On swap: scroll to top, focus the new page's heading (`tabindex="-1"`), and announce it in a polite live
  region. The animation is never the only signal.
- 8 slats on desktop, 5 on phones.
- **Multi-page sites:** the View Transitions API (`@view-transition { navigation: auto; }`) can run a similar
  wipe between real documents; use the same timing.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Close | 350 ms, `power2.in`, 35 ms stagger | Accelerates shut |
| Open | 400 ms, `power3.out`, 35 ms stagger | Decelerates open: the new page settles |
| Total | about 0.9 s with 8 slats | Under a second, both ways |

## Budget
8 transformed elements. Free.

## Fallback ladder
- **Full:** slats close and open.
- **Reduced** (low power): a 200 ms crossfade.
- **Static** (no JS): ordinary anchor links to sections.

## Reduced motion
An instant swap, with the same focus move and announcement.

## Accessibility
- Focus moves to the new heading; a live region announces it (`UX-A11Y-008`, `UX-A11Y-007`).
- Browser back and forward work (`popstate`) (`UX-USE-004`).
- No flashing: slats are a solid color moving, not blinking (`UX-MOT-007`).

## Mobile and touch
Fewer slats (5). Same timing.

## Verify
- Click: slats close left to right, page two appears, slats open. The hash, focus and announcement update
  (tested: `#about`, focus on the h2, status text set).
- Back button: returns to page one.
- Reduced motion: instant swap with focus moved.

## Common failures
- Focus stays on the old link, now hidden → move focus to the new heading.
- The new page appears scrolled down → scroll to top during the swap.
- Back button does nothing → handle `popstate`.
