# R3F starter: Next.js App Router pieces

The same page as `templates/single-file/cinematic.html`, built with React Three Fiber: loader, hero, three
scroll-driven camera beats and an end section, with the full fallback ladder. Copy the folders into a Next.js
App Router project (`app/`, `components/`, `lib/`), install the packages, and replace the placeholders.

Checked with `next build` and `claudesign audit --scroll` on Next 16.5 and React 19.3, at the versions below:
no findings, 3 draw calls, 3,638 triangles, p95 frame time 18 ms while scrolling.

## Install

```bash
npm install three@0.187.0 @react-three/fiber@9.8.2 @react-three/drei@10.7.9 gsap@3.15.1 @gsap/react@2.1.2 lenis@1.3.30
npm install -D @types/three@0.187.0
```

## Files

| File | Job |
|---|---|
| `lib/tier.ts` | The ladder (full, reduced, static) and the head script that sets theme and tier before paint |
| `app/layout.tsx` | Runs the head script, loads the fonts |
| `app/globals.css` | Tokens and base styles, shared with the single-file template; the tier rules for loader, stage and poster |
| `app/page.tsx` | Server-rendered page; section ids match the beat ids |
| `components/scene/SceneGate.tsx` | The decision layer: loader and poster from the server, the WebGL tier loaded after hydration (`next/dynamic`, `ssr: false`), an error boundary that drops to the poster |
| `components/scene/Experience.tsx` | `<Canvas dpr={[1, 2]} frameloop="demand">`, tone mapping, environment, camera rig with portrait framing, shader warm-up before the reveal |
| `components/scene/beats.ts` | The shot card and the camera beats, one per section |
| `components/scene/useScrollTimeline.ts` | Lenis + ScrollTrigger scrub the camera state; full tier only |
| `components/scene/useSceneTokens.ts` | Reads the CSS tokens into the materials on theme change |
| `components/scene/Subject.tsx` | The stand-in subject: replace it with the product asset |
| `components/scene/Loader.tsx` | Real progress (`useProgress`), held at 90% until ready, 3 s cap, Skip, announced in quarters |
| `components/scene/Fallback.tsx` | The static poster: the same composition drawn in SVG |
| `lib/motion.ts` | One easing family and duration scale for CSS, GSAP and Framer Motion; `damp()` for render loops |
| `lib/sound.ts`, `components/SoundToggle.tsx` | Opt-in Web Audio: off by default, on by a gesture, remembered, silent while the tab is hidden |
| `components/ThemeToggle.tsx` | Flips `html[data-theme]` and stores the choice |

## The rules these pieces keep

- **Nothing per frame goes through React state.** Scroll tweens a plain object (`CameraState`); the rig
  copies it to the camera in `useFrame`. Theme changes write into materials through refs. The only
  `setState` calls are one-time: the tier after hydration, and ready.
- **Frames only when something changes.** `frameloop="demand"`: scroll, theme and resize call
  `invalidate()`. At rest, offscreen and in a hidden tab the GPU does nothing. If you add continuous motion
  (an idle spin, particles), switch to `frameloop="always"`, scale by `delta`, and pause it offscreen with an
  IntersectionObserver and under reduced motion.
- **Three tiers, one composition.** Full gets the loader and the scroll camera. Reduced (reduced motion,
  Save-Data, low memory, under 760px wide) gets one still 3D frame and native scroll. Static (no WebGL, a
  thrown error, a lost context) gets the SVG poster. Change the subject and you redraw the poster.
- **The page is HTML first.** The headline, copy and links are server-rendered; the loader overlays them and
  never replaces them.
- **Portrait screens get their own framing.** The beats frame the subject left or right of the text; on a
  portrait screen that crops it, so the rig centres it above the text and widens the lens.

## Replace before shipping

1. The copy, and both primary buttons' `href` (one action, one destination).
2. The palette in `globals.css`: `claudesign palette <name> --tokens css` writes the token block, and `--alt`
   gives the other theme's roles for the `[data-theme="light"]` block. Then the fonts in `layout.tsx`.
   Zodiak and General Sans come from Fontshare: self-host them.
3. The shot card in `beats.ts`, then the beats. Frame each beat at 1440, 834 and 390 before tuning easing.
4. `Subject.tsx` with the real asset: `useGLTF('/model.glb')` plus `useGLTF.preload`, compressed with Meshopt or
   Draco and KTX2 textures. Check it with `claudesign budget public/`.
5. `Fallback.tsx` so the poster matches the new subject.
6. `app/icon.svg`, the placeholder mark.

Sound is not wired into the page. To use it, `registerSounds()` and `setBed()` once, call `play('hover')` from
handlers, and render `<SoundToggle />` in the header.

## Verify

```bash
npx next build && npx next start
claudesign audit http://localhost:3000 --scroll --wait 4000
```

Then look at the screenshots it writes: 1440, 834, 390, reduced motion. Disable WebGL in the browser (or test
on a machine without it) and confirm the poster reads as the same picture. `window.__claudesign.renderer` is
exposed on localhost and with `?debug`, which is where the audit reads draw calls.
