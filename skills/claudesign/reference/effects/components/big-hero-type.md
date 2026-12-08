# Big hero type

`id: big-hero-type` · family: components · cost: S · stack: CSS (container units, scroll timeline), a few lines of JS
Demo: `examples/components/big-hero-type.html` (tested in headful Chrome before the record was written)

## What it is
A name or word set wall to wall as the hero, with nothing else competing. As you scroll away it
tightens and fades a little.

## Seen at
cartier.com (Fancy Cut title at 168px) and wisprflow.ai (EB Garamond headline at 96px, −2.88px
tracking, with italic) (`reference/cinematic/reference-sites.md`).

## Best for · never for
- **Best for:** studios, people, products and events with a short, distinctive name; editorial covers.
- **Never for:** long names (more than about 12 characters), sentences, or a page whose first job is to
  explain what the product does.

## Earned when
The name itself carries the brand, and a plain line under it says what this is (`UX-VIS-005`).

## Slop when
The giant word is a generic term ("Design", "Create"), or the first screen has nothing that says what
the site is.

## Recipe
Fit the word to its container exactly: measure at 100px, then scale. `20cqi` is the CSS-only fallback.

```css
.hero { container-type: inline-size; }
.giant { font: 400 var(--fit, 20cqi)/.82 var(--font-display); letter-spacing: -.035em;
  white-space: nowrap; width: max-content; }        /* max-content: measure the word, not the box */
@supports (animation-timeline: scroll()) { @media (prefers-reduced-motion: no-preference) {
  .giant { animation: tighten linear both; animation-timeline: scroll(); animation-range: 0 60vh; transform-origin: 0 100%; } } }
@keyframes tighten { to { letter-spacing: -.05em; scale: .94; opacity: .5; } }
```
```js
await document.fonts.ready;                         // measure the real font, not the fallback
function fit() { h.style.setProperty('--fit', '100px'); const w = h.scrollWidth;
  h.style.setProperty('--fit', (box.clientWidth / w * 100 * .995) + 'px'); }
fit(); new ResizeObserver(fit).observe(box);
```

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Fit | 99.5% of the container | Edge to edge with no overflow from rounding |
| Line height | .82 | Display faces have tall ascenders; tight is right at this size |
| Tracking | −.035em | Large type looks loose at default spacing |
| Scroll exit | over 60vh: tracking to −.05em, scale .94, opacity .5 | Hands attention to the next section |

## Budget
One measurement after fonts load and on resize. The scroll effect runs on the compositor.

## Fallback ladder
- **Full:** exact fit plus the scroll exit.
- **Reduced:** exact fit, no scroll exit.
- **Static** (no JS): `20cqi`, close to the width.

## Reduced motion
No scroll exit. The word stays fitted.

## Accessibility
- The word is real `<h1>` text, not an image or SVG outline (`UX-A11Y-005`).
- The line under it says what the site is in plain words (`UX-VIS-005`, `UX-COPY-001`).
- Refitting on resize keeps the word inside the viewport down to 320 px, with no sideways scrolling
  (`UX-RSP-005`).

## Mobile and touch
The word fits a 390 px screen and stays legible. The top labels wrap rather than collide.

## Verify
- At 1280 px the word spans the content width (tested, after a fix).
- Resize the window: it refits.
- Reduced motion: fitted, no fade on scroll.

## Common failures
- The word stays small → measuring a block element's `scrollWidth`, which returns the container width;
  use `width: max-content`.
- The fit is wrong by a few percent → measured before the web font loaded; await `document.fonts.ready`.
- Long names become tiny on phones → set a minimum size and allow two lines below it.
