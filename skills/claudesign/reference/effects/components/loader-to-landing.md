# Loader to landing

`id: loader-to-landing` · family: components · cost: M · stack: GSAP Flip
Demo: `examples/components/loader-to-landing.html` (tested in headful Chrome before the record was written)

## What it is
A transitionless loader. The mark shown while the page loads flies to its place in the header, and the
hero rises in behind it, so loading and landing are one shot with no cut.

## Seen at
oryzo.ai (a product drawing that becomes the real object) and landonorris.com (a 3D monogram on solid
lime) (`reference/cinematic/reference-sites.md`). The rule "morph, don't cut" is in
`reference/cinematic/loading-screens.md`.

## Best for · never for
- **Best for:** sites with real assets to load (3D, video, large images) and a mark worth seeing big.
- **Never for:** pages that load fast without it, app screens, or any page people revisit many times a
  day.

## Earned when
There is real work to wait for, and the loader shows real progress. If the page is ready in under a
second, it's better to skip the loader.

## Slop when
A fake timer drives the percentage, the loader always lasts three seconds, or the mark fades out and a
different logo fades in.

## Recipe
Track real tasks, keep a minimum and a maximum, then `Flip.fit` the big mark onto the nav mark.

```js
const tasks = [document.fonts.ready, ...[...document.images].map(i => i.decode().catch(() => {}))];
const minShow = new Promise(r => setTimeout(r, 900)), cap = new Promise(r => setTimeout(r, 4000));
Promise.race([Promise.all([Promise.all(tasks), minShow]), cap]).then(finish);
function finish() {
  navMark.style.visibility = 'hidden';                     // the flying mark stands in for it
  Flip.fit(big, navMark, { duration: .8, ease: 'power3.inOut', absolute: true,
    onComplete: () => { navMark.style.visibility = ''; root.classList.remove('loading'); } });
  gsap.to('.loader .veil', { autoAlpha: 0, duration: .6, delay: .2 });   // fade a layer, not a color
  loader.style.pointerEvents = 'none';
}
```
- The page is in the HTML underneath. `html.loading` is set by an inline head script only when motion
  is welcome, and a 6 s failsafe removes it if the script never runs.
- A Skip button calls `finish()` at once.
- A screen-reader status says "Loading", then "Loading, 25%" and so on in 25% steps, then "Loaded".
  The visible counter is `aria-hidden`.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Minimum show | 900 ms | Long enough to see the mark, never longer than the work |
| Maximum wait | 4 s | Never wall the page off |
| Mark flight | 800 ms, `power3.inOut` | One readable arc into the header |
| Veil fade | 600 ms after 200 ms | The page appears as the mark leaves |
| Hero rise | 360 ms opacity, 560 ms 18 px rise, 80 ms stagger after 150 ms | Arrives under the mark, in reading order |

## Budget
One Flip tween and a few CSS transitions. The loader adds 900 ms at most when assets are cached.

## Fallback ladder
- **Full:** loader, mark flight, hero rise.
- **Static** (reduced motion or no JS): no loader; the landing is simply there.

## Reduced motion
The loader never shows. The page renders as it is.

## Accessibility
- The loader is not `aria-hidden` as a whole, because it contains a focusable Skip button; only the
  mark and counter are (`UX-A11Y-001`).
- Progress is announced in 25% steps, not every tick (`UX-A11Y-008`).
- Skip ends the wait at once, and the cap guarantees an end (`UX-USE-003`, `UX-IA-010`).

## Mobile and touch
Works. The mark flies to the smaller nav position; Skip stays a large target.

## Verify
- Load with a cold cache: the counter rises with real tasks, then the mark flies into the header.
- Mid-flight there is no grey wash (tested, after a fix).
- After load: the status says "Loaded", `.loading` is gone, the veil's opacity is 0 (tested).
- Reduced motion: no loader.

## Common failures
- A grey flash mid-fade → tweening `backgroundColor` from an oklch token to `transparent`; fade a
  separate layer's opacity.
- Skip unreachable for screen readers → `aria-hidden` on the whole loader.
- The page never appears if the script fails → no failsafe for `html.loading`.
- Two logos on screen at the end → the nav mark not hidden during the flight.
