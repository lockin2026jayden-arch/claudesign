# 3D page flythrough

`id: page-flythrough` · family: site · cost: M · stack: CSS 3D (no WebGL); HTML-in-Canvas when available
Demo: `examples/site/page-flythrough.html` (tested in headful Chrome before the record was written)

## What it is
The page's sections are real DOM panels placed one behind the other in 3D space. Scrolling moves the
camera forward through them, so each section arrives out of the distance and the one you passed fades
past you.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** short, linear stories of 3 to 6 chapters (a launch, a manifesto, a case study) where the
  sense of travel is part of the message.
- **Never for:** long reading, docs, anything people scan or compare (`UX-VIS-001`), or pages with forms.

## Earned when
The order matters and each chapter really builds on the last. Example: a product's history, oldest to
newest.

## Slop when
A normal marketing page is forced into depth, or panels are so far apart that most scrolling shows
empty space.

## Recipe
A tall scroll track holds a sticky viewport with `perspective`. Panels sit at `translateZ(i × -GAP)`. Each
frame, damp the camera's z toward the scroll position, move the world by it, and fade panels by their
signed distance.

```css
.viewport { position: sticky; top: 0; height: 100svh; perspective: 1000px; }
.world { transform-style: preserve-3d; }
.panel { transform: translate3d(var(--x, 0), var(--y, 0), calc(var(--i) * -1400px)) rotateY(var(--ry, 0deg)); }
```
```js
z += (t * (n - 1) * GAP - z) * (1 - Math.exp(-8 * dt));               // t = scroll progress 0..1
world.style.transform = `translateZ(${z}px) rotateY(${Math.sin(z / GAP * Math.PI) * 2}deg)`;
panels.forEach((p, i) => { const d = z / GAP - i;                     // < 0 ahead, > 0 passed
  const o = d > 0 ? 1 - d * 2.2 : 1 - Math.max(0, -d - .15) * .7;     // ahead fades slowly, passed vanishes fast
  p.style.opacity = Math.max(0, o); p.style.pointerEvents = o < .1 ? 'none' : ''; });
```
- **Keyboard:** every panel stays focusable. `focusin` on a panel scrolls the page to that panel's
  position, so focus pulls the camera along. In-page links to a panel do the same instead of jumping.
- **HTML-in-Canvas:** where `drawElementImage` exists (Chrome origin trial M148 to 150 at the time of
  writing; ship target M157), the same panels can be drawn as WebGL textures with lighting and
  refraction. Feature-detect it and keep CSS 3D as the default. The demo records the result in
  `data-html-in-canvas`.
- **R3F:** drei `<Html transform>` per panel works for a few panels. For more, prefer this CSS approach
  plus a WebGL background.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Gap | 1,400 px in z, perspective 1,000 px | The next panel waits at about 40% scale |
| Track | 100 svh per panel | One screen of scroll per chapter |
| Damping | λ = 8 /s | Close to the scroll, never steps |
| Sway | ±2° yaw between panels | Depth cue; larger angles cause discomfort (`UX-MOT-008`) |
| Passed fade | gone by 0.45 of a gap | A passed panel never fills the screen as it nears the camera |

## Budget
Composited transforms only; 5 panels cost about the same as a normal page. Keep panel count ≤ 8 and
avoid `backdrop-filter` on panels (each one re-renders every frame).

## Fallback ladder
- **Full:** CSS 3D flythrough (or HTML-in-Canvas where shipped and earned).
- **Reduced** (small viewport): smaller gap and sway, or go straight to the column.
- **Static** (no JS): a plain column. The 3D layout only applies under `.js` (set by a one-line classic
  script in `<head>`, before first paint) and `prefers-reduced-motion: no-preference`; the column is the
  default CSS.

## Reduced motion
The panels stay a normal stacked column (the 3D CSS is inside a `no-preference` media query), and the
script stops its loop.
It restarts if the preference changes.

## Accessibility
- Sections are real `<section>`s with headings, in reading order (`UX-A11Y-007`).
- A chapter nav shows where you are with `aria-current` (`UX-IA-005`). Each link is ≥ 24 px tall
  (`UX-A11Y-006`).
- Focus flies the camera, so a focused element is never hidden in the distance (`UX-A11Y-007`).
- Passed panels get `pointer-events: none` so an invisible panel never catches clicks.

## Mobile and touch
Works with touch scrolling. Below 760 px the demo sets panels to 92vw, drops the side offsets and the sway, and moves the chapter nav to a bottom row.

## Verify
- Scroll midway between two panels: the next panel is visible small and faint ahead; the previous one is
  gone.
- Tab to the link inside panel 2: the camera flies there and the focus ring shows.
- Reduced motion: a plain column, all text readable, the loop stopped.

## Common failures
- Next panel invisible, so the page looks empty → the fade-ahead is too steep.
- A giant translucent panel sweeps across the screen → passed panels are fading too slowly.
- Tab focuses something you can't see → `inert` or hidden panels, or no focus-follow.
- Blurry text at rest → the resting panel isn't exactly at z = 0; snap the world to `i × GAP` when idle.
