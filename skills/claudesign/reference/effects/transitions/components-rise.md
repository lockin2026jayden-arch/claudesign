# Next-section components rise

`id: components-rise` · family: transitions · cost: S · stack: CSS transitions + one IntersectionObserver
Demo: `examples/transitions/components-rise.html` (tested in headful Chrome before the record was written)

## What it is
As the next section arrives, its heading and then its cards rise a short distance and fade in, in reading
order, once.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** marking where a new section begins on marketing pages; grouping a heading with its cards.
- **Never for:** every element on the page, long lists, data tables, app surfaces.

## Earned when
It's used per section (not per element), and it shows what belongs together.

## Slop when
Every paragraph fades up as you scroll, so the page always seems to be loading.

## Recipe
```css
@media (prefers-reduced-motion: no-preference) {
  .js [data-rise] { opacity: 0; translate: 0 24px; }
  .js [data-rise].in { opacity: 1; translate: 0 0;
    transition: opacity var(--dur-medium) var(--ease-out), translate var(--dur-large) var(--ease-out);
    transition-delay: calc(var(--i) * 70ms); }
}
```
```js
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return;
  e.target.querySelectorAll('[data-rise]').forEach(el => el.classList.add('in')); io.unobserve(e.target); }),
  { rootMargin: '0px 0px -15% 0px' });
document.querySelectorAll('section').forEach(s => io.observe(s));
```
- Content is hidden only under `.js` (set by an inline script in `<head>`) and only when motion is welcome, so
  no-JS and reduced-motion users never see a blank section.
- Observe sections, not elements: one trigger per section keeps the pieces together.
- **GSAP version:** `ScrollTrigger.batch('[data-rise]', { onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, stagger: .07 }) })`.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Rise | 24 px | Visible, not a fly-in |
| Durations | opacity 360 ms, translate 560 ms, ease-out | Inside 100 to 500 ms for opacity (`UX-MOT-002`) |
| Stagger | 70 ms, reading order | Heading first, then cards |
| Trigger | section top at 85% of the viewport | Plays as it becomes the focus |

## Budget
Compositor-only. Free.

## Fallback ladder
- **Full:** rise per section.
- **Reduced** (low power): opacity only.
- **Static** (no JS, reduced motion): visible content.

## Reduced motion
Nothing is hidden and nothing moves.

## Accessibility
- Hidden content is never focusable-but-invisible for long: the section plays as soon as it's near
  (`UX-MOT-009`).
- Reading order and DOM order match (`UX-A11Y-007`).

## Mobile and touch
Same. Sections are taller on phones, so trigger on the section, not on each card.

## Verify
- The section below the fold is hidden until it arrives, then rises in order (tested mid-frame: the first card
  in, the second fading).
- With JS disabled or reduced motion: all visible.

## Common failures
- Sections above the fold are blank for a moment on load → they're hidden before the observer fires; don't
  hide what's already in view (the demo's lead section has no `data-rise`).
- Elements replay on every scroll → unobserve after the first time.
