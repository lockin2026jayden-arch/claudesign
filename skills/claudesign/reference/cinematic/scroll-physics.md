# Scroll physics

Scroll is the most frequent input on any site. Its feel (weight, inertia, snap) is a brand decision,
and breaking it is the fastest way to lose a visitor.

## Native first, smoothed when it serves the world
- **Native scroll** keeps keyboard scrolling, find-in-page, anchors, scroll restoration, assistive tech and
  browser performance. Oryzo, Lando and every SaaS reference use it.
- **Smoothed native scroll (Lenis)** adds weight while keeping the native document. It's the right default for
  cinematic pages.
- **Virtual scroll** (a fixed document with a WebGL camera driven by wheel and touch, as on igloo and Bricelab) is
  justified only when the whole experience is one continuous 3D world. It must re-implement keyboard
  (arrows, Space, PgUp/PgDn, Home/End), show progress, and provide a DOM version of the content.

## Lenis settings
```js
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lenis = reduce ? null : new Lenis({
  lerp: 0.1,            // 0.07 to 0.12: heavier ↔ lighter. Below 0.06 feels laggy.
  wheelMultiplier: 1,   // never above 1.2; fast scroll is the visitor's call
  smoothWheel: true,
  syncTouch: false,     // keep native touch momentum on phones
  anchors: true,        // smooth anchor links, keep hash navigation
});
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
```
- Add `data-lenis-prevent` to scrollable children (modals, code blocks, maps) so they scroll natively.
- Pause Lenis (`lenis.stop()`) when a modal opens and restart it on close.

## Scrub, pin, snap
- **Scrub:** `scrub: true` ties animation to scroll exactly. `scrub: 0.5 to 1` adds catch-up lag that reads as
  weight. Use numbers for 3D and object motion, and `true` for progress bars.
- **Pin** a section for a sequence: `pin: true, end: '+=200%'`. Total pinned length per sequence should be ≤ 400 to 500vh,
  with a progress indicator and skip link beyond about 250vh.
- **Snap** only between chapters: `snap: { snapTo: 'labels', duration: { min: 0.2, max: 0.6 }, ease: 'power2.inOut', delay: 0.1 }`.
  Snapping inside a beat fights the hand.
- **Never use scroll-jacking that changes the scroll distance per wheel tick** (one tick = one section). It
  breaks trackpads, assistive tech and expectations. Use pinned scrubbing instead.

## Velocity-driven effects
Scroll velocity (Lenis `lenis.velocity`, or the ScrollTrigger `getVelocity()`) can drive skew, blur, image
stretch, or particle speed. Clamp it, damp it (λ ≈ 6), and keep the effect subtle (skew ≤ 3 to 5°). Disable it under
reduced motion.

## Scroll-length budgeting
- About 100 to 150vh per beat. A 6-beat story is 6 to 9 viewports plus intro and outro.
- Measure: with a typical wheel or trackpad, one viewport takes about 0.7 to 1.5 s. Nine viewports is about
  10 s of scrolling, enough for a story and short enough to finish.

## Wayfinding in long scroll
A progress indicator (thin bar or chapter dots), chapter labels as real links with hash deep links, a
visible "skip intro" (`<a href="#content">`), and a back-to-top link at the end. Restore scroll position on
back navigation (`history.scrollRestoration = 'manual'` only if you restore it yourself).

## Mobile
- Keep native touch scrolling (`syncTouch: false`). Simulated touch inertia rarely matches the OS.
- Use `100svh` / `100dvh` for full-height sections, so the address bar doesn't cause jumps.
- Reduce pinned length on mobile by 30 to 40%, because thumbs scroll in shorter strokes.

## Verify
- Keyboard: Space, Shift+Space, arrows, Home/End all move predictably.
- Find-in-page lands on text that's visible.
- Back button returns to the same position.
- Frame time during fast scroll stays in budget (`audit --scroll`).
