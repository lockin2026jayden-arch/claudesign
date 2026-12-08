# Loading screens: the loader is scene one

Every reference site turns its loader into its first idea. A spinner followed by a fade says
"please wait". A loader that becomes the hero says "this has already started".

## Rules
1. **Show real progress.** Drive it from the actual asset loader (`THREE.LoadingManager`, drei's
   `useProgress`, or `Promise.all` with per-asset weights), smoothed so it never jumps backwards and never
   sits at 99%. Smooth with `displayed = damp(displayed, actual, 6, dt)`, and finish the last 10% in a fixed
   400 to 600ms once everything is ready.
2. **Keep it short.** Target under 2.5 s on a fast connection. Load the hero scene first, then stream the
   rest during the first beats. If the loader takes longer than the content it introduces, the order is wrong.
   Cap it near the load budget (3 s in the templates) as well as offering a skip: the copy behind is already
   readable, so when the scene is late, lift the loader and let the scene arrive behind the text.
3. **The DOM is real behind it.** Headline, navigation and content exist in the HTML from the first byte.
   The loader overlays them and never replaces them. Crawlers, screen readers and no-JS visitors get the page.
4. **Morph, don't cut.** Elements of the loader travel to their place in the hero: the counter becomes the
   year, the logo becomes the nav mark, the progress ring becomes the 3D object's outline. That's the
   "transitionless loader" component (`effects/components/loader-to-landing.md`).
5. **Gates are optional and accessible.** A gate (click, hold or gesture to enter) is justified when it
   unlocks audio or teaches the concept. It needs a visible keyboard path ("or hold Space"), a skip
   that works in under 1 s, and a short duration (hold ≤ 1.2 s).
6. **Respect reduced motion.** Show the same mark with a simple progress bar, then cut or crossfade to the hero.

## Patterns observed
| Pattern | Example | Use when |
|---|---|---|
| Construction drawing → object | oryzo.ai: bezier construction becomes the coaster | A designed product; the process is the story |
| Giant counter | lusion.co "00%", bricelab.dev "29%" | Studios, tech; the number is the type moment |
| Monogram on solid color | landonorris.com | Personal brands, sport |
| Brand mark + progress arc | explore.ownprimland.com | Luxury, hospitality |
| Gesture gate | why.zero: draw a zero | The gesture *is* the concept |
| Hold to enter | bricelab.dev, with "or hold Space" | Audio-led experiences |
| Single mono line | igloo.inc | Confident minimalism |

## Recipe: real progress with a smooth, honest bar (vanilla)
```js
const manager = new THREE.LoadingManager();
let actual = 0, shown = 0, done = false;
manager.onProgress = (_url, loaded, total) => { actual = loaded / total; };
manager.onLoad = () => { done = true; };

function tick(dt) {
  const target = done ? 1 : Math.min(actual, 0.9);           // hold the last 10% for the finish
  shown += (target - shown) * (1 - Math.exp(-6 * dt));        // frame-rate independent smoothing
  counterEl.textContent = String(Math.floor(shown * 100)).padStart(2, '0');
  barEl.style.transform = `scaleX(${shown})`;
  if (done && shown > 0.995) finishLoader();                  // morph into the hero
}
```
- `counterEl` uses `font-variant-numeric: tabular-nums` so digits don't jitter.
- The loader has `role="status"` and an `aria-live="polite"` label updated at 25% steps, not every frame.

## Audio unlock
Browsers block audio until a user gesture. Create the `AudioContext` (or Howler) on the gate's click or
hold, play nothing until then, and show the sound toggle state immediately after. See `sound.md`.

## Verify
- Throttle to "Fast 4G" and time from first paint to interactive hero.
- Disable JS: the page content is still there.
- Reduced motion: no travel, and the same marks appear.
- The keyboard alone passes the gate.
