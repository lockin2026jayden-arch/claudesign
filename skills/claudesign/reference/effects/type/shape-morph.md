# Shape morph from negative space

`id: shape-morph` · family: type · cost: S to M · stack: SVG mask + GSAP MorphSVGPlugin + ScrollTrigger
Demo: `examples/type/shape-morph.html` (tested in headful Chrome at 1440×900 and 390×844 before the record was written)

## What it is
The empty space inside a letter (the counter of the O) is a real hole in the page. As you scroll, the hole
changes shape, into an arch, then grows into a window that becomes the next scene.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** one transition into a key scene, when the brand name or headline has a letter with a strong
  counter (O, D, A, P) and the next scene is worth looking through to.
- **Never for:** body copy, repeated section breaks, or words where the counter isn't obvious.

## Earned when
The word and the reveal share an idea ("open", "inside", "look"), and the scene behind is real (a photo, a
video, a 3D scene).

## Slop when
Random blobs morph into other random blobs, or the morph has no word to come from.

## Recipe
A solid SVG `rect` in the page color covers the scene, with a mask whose black path is the hole. The visible
word leaves a gap where the O goes; an SVG ring and the hole are placed in that gap by measuring it.
MorphSVG changes the hole's shape on a scrubbed timeline.

```html
<mask id="hole"><rect … fill="#fff"/><g class="o"><path class="h" fill="#000" d="(the O's counter)"/></g></mask>
<rect class="field" … mask="url(#hole)"/>
<g class="o"><path class="ring" stroke-width="44" d="(the O's outline)"/></g>
```
```js
// place the O in the word's gap, at any viewport (SVG units ↔ screen pixels via getScreenCTM)
const p = pt.matrixTransform(svg.getScreenCTM().inverse()), s = (wordHeight * .66 / ctm.a) / 228;   // cap-height ring
o.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${s}) translate(-800 -450)`);
gsap.timeline({ scrollTrigger: { trigger: '.track', start: 'top top', end: 'bottom bottom', scrub: .6 } })
  .to('.ring', { autoAlpha: 0, duration: .25 }, .1).to('.word', { autoAlpha: 0, duration: .3 }, .15)
  .to('.h', { morphSVG: { shape: arch, shapeIndex: 0 }, duration: .4 }, .1)
  .to('.h', { morphSVG: { shape: full, shapeIndex: 0 }, duration: .5, ease: 'power3.in' }, .55);
```
- **`shapeIndex: 0`**: give the shapes the same point order (start bottom-left, go clockwise). Automatic
  matching rotated the points and the window grew lopsided (found in testing).
- The final "full" shape must be huge, because it's scaled down with the O.
- Put colors in CSS (`.ring { stroke: var(--text) }`), not in SVG presentation attributes, where `var()` isn't
  reliable.
- **Real letterforms:** convert the brand word to outlines (opentype.js or a design tool), take the O's counter
  as the starting path, and morph from that exact shape.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Track | 300 vh sticky, scrub .6 s | Enough room for three readable stages |
| Ring and word fade | 10 to 35% of the track | The letter lets go before the hole changes |
| Counter → arch | 10 to 50%, in-out | Still letter-sized: a recognizable step |
| Arch → window | 55 to 100%, `power3.in` | Slow start, then it opens fast, like a door |

## Budget
One mask on a full-screen SVG. Cheap on desktop. On low-end phones, large masks can repaint each frame;
keep the scene behind static (an image, not video) on phones.

## Fallback ladder
- **Full:** scrubbed morph.
- **Reduced** (phones): the same with a shorter track.
- **Static** (no JS): the scene with its heading, no cover. The cover and word only show under `.js` (set
  by a one-line script in `<head>`), because the O can't be placed without measuring.

## Reduced motion
No cover and no word: the scene and its heading show directly (`display: none` on the SVG and word).

## Accessibility
- The cover SVG and the split word are `aria-hidden`; the scene's real heading ("Inside") is the content
  (`UX-A11Y-005`).
- Scroll-scrubbed, so nothing moves on its own (`UX-MOT-005`).
- The scene's text keeps 4.5:1 on its background once revealed (`UX-A11Y-002`).

## Mobile and touch
Measuring the gap keeps the O in place at 390 px (tested). Keep the word to four or five letters at phone
widths.

## Verify
- Start of the track: the ring sits in the word's gap as an O and the scene shows through its counter.
- Midway: an arch in the same place. End: the scene fills the screen.
- 390 px: the O still sits in the gap.

## Common failures
- The O floats beside the word → positioned by guesswork; measure the gap with `getScreenCTM`.
- The window grows from a corner → point order mismatch; set `shapeIndex: 0` and draw shapes in the same order.
- Edges of the page show at the end → the final shape isn't big enough after scaling.
- Ring stroke is black → `var()` in a presentation attribute; move it to CSS.
