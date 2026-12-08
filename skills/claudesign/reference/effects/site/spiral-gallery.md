# Spiral gallery

`id: spiral-gallery` · family: site · cost: S · stack: CSS 3D (DOM cards; no WebGL)
Demo: `examples/site/spiral-gallery.html` (tested in headful Chrome before the record was written)

## What it is
Work cards sit on a helix: each card is turned 30° further around a vertical axis and placed a step lower.
Scrolling turns and lowers the helix, so the cards come around to the front one at a time.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** portfolios and collections of 8 to 20 items, where browsing in sequence is the point.
- **Never for:** catalogs people filter, search or compare (use a grid), or more than about 24 items.

## Earned when
The order means something (chronology, a series), and each card is a real link to the work.

## Slop when
The helix holds three items, or the cards are unreadable at every angle but one.

## Recipe
Pure CSS places each card. JS only sets one transform on the helix from damped scroll progress, plus each
card's opacity by distance from the front.

```css
.js .helix { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform-style: preserve-3d; }
.js .item { transform: rotateY(calc(var(--i) * 30deg)) translateZ(520px) translateY(calc(var(--i) * 46px)); backface-visibility: hidden; }
```
```js
k += (t * (n - 1) - k) * (1 - Math.exp(-7 * dt));                 // k: the card in front, fractional
helix.style.transform = `translateY(${-k * 46}px) rotateY(${-k * 30}deg)`;
items.forEach((li, i) => li.style.opacity = Math.max(.08, 1 - Math.abs(i - k) * .28));
```
- **The helix must have zero size.** With a width (the demo's container class gave it 1200 px), the
  rotation origin moves off center and the spiral swings sideways.
- Focus turns the helix: on `focusin`, scroll to that card's position in the track.
- Stop the rAF loop when the section is offscreen (IntersectionObserver).
- **R3F version:** cards as planes on the same helix math, with images as textures. Only worth it for
  lighting or distortion; CSS keeps text sharp and links real.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Angle step | 30° (12 per turn) | Neighbors visible at the sides |
| Radius / pitch | 520 px / 46 px (300 / 32 on phones) | The helix reads as a spiral, not a ring |
| Perspective | 1,400 px | Gentle foreshortening, text stays legible |
| Track | ~35 vh of scroll per card | One wheel flick ≈ one card |
| Damping | λ 7 /s | Smooth, close to the scroll |

## Budget
Composited transforms only. Keep images at 2× the card's CSS size, lazy-loaded, AVIF/WebP.

## Fallback ladder
- **Full:** scroll-driven helix.
- **Reduced** (phones): smaller radius and pitch (the demo switches at 760 px).
- **Static** (no JS, reduced motion): the same links in a plain auto-fill grid. The 3D rules only apply under
  `.js` and `prefers-reduced-motion: no-preference`.

## Reduced motion
A plain grid. The loop doesn't run.

## Accessibility
- The cards are a real `<ul>` of links, in order (`UX-A11Y-007`).
- Focusing a card brings it to the front, with a visible ring (`UX-A11Y-003`).
- Cards' text keeps 4.5:1 on its image; add a gradient scrim on real photos (`UX-A11Y-002`).

## Mobile and touch
Touch scrolling drives it the same way. Cards shrink to 150 px wide.

## Verify
- Midway through the track: one card is centered and upright, with neighbors fading at the sides.
- Tab through: each focused card comes to the front.
- Reduced motion: a grid with all cards readable.

## Common failures
- The spiral swings off-center → the helix element has a size; make it 0×0.
- Mirrored text on cards at the back → missing `backface-visibility: hidden`.
- Stutter on scroll → transforms written from the scroll event; write them once per rAF with damping.
