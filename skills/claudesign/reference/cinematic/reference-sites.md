# Reference sites: what the best cinematic sites actually do

Observed on 2026-12-08 with headful Chrome at 1440×900: frames at load, at +9 s and at four scroll depths, plus
a probe of libraries, fonts and network requests (`claudesign.mjs teardown`). Six of the nine cinematic sites gate entry
(hold, gesture, audio choice) or show a consent wall, so the frames often show the gate rather than the
journey. Everything below is observation. Nothing here licenses copying their assets, layouts or copy.

## The nine

### igloo.inc: a cold world made of separate pieces
- **Stack:** Three.js r165, Draco. **Every element is its own `.drc`** (mountain, ground, igloo, cage, smoke
  trail, shattered rings, intro particles, even "blurry text"), so pieces stream and animate independently.
- **Loader:** a single tiny monospace line on flat blue-grey. Confidence through restraint.
- **Palette:** monochrome glacier blue-grey (`#A0A5B1` page). One hue family, many values.
- **Journey:** an igloo on snowy terrain → an ice-crystal portfolio object annotated with HUD callouts
  (mono labels, thin leader lines, dates) → shattered ring fragments → a glowing portal ring → a point-cloud
  bust on a turntable. The camera travels between chapters, and fog dissolves every horizon into the page color.
- **Sound:** a "Sound: OFF" toggle, bottom left, off by default.
- **Take:** monochrome palette and heavy fog make a large world feel unified. HUD typography adds a second,
  precise layer over an organic scene.

### explore.ownprimland.com: a real place as a map
- **Stack:** Nuxt + Lenis + Three.js r179, KTX2 textures per tree species, `elevation.glb` terrain,
  `birds-paths.glb` (birds animated along authored paths), `ambient.mp3`.
- **Loader:** the brand mark inside a thin circular progress arc on forest green.
- **Type:** Petit Serif in wide-tracked capitals for the headline, Centra and Inferi for text.
- **Hero:** aerial terrain with drifting cloud cards. Two calls to action: "Explore the map" and "Start
  without audio". The gate is also the audio choice.
- **Take:** real geography as the interface. Audio is an explicit choice, never a surprise.

### cartier.com, "Into the Wild": one living creature on a grey world
- **Stack:** Nuxt + Three.js r180, compressed GLBs (leopard, bird, jungle). **A sound file per
  interaction:** hover, click, portal transition, music, birds, crocodile, tiger.
- **Look:** a greyscale botanical illustration world with one full-color 3D leopard. Color *is* the focal point.
- **Type:** proprietary Fancy Cut at 168px for the title.
- **Accessibility signal:** one of the few that ships a `prefers-reduced-motion` CSS rule.
- **Take:** desaturate the set, saturate the subject. Sound design as a material, layered per action.

### oryzo.ai (by Lusion): a joke told with total craft
- **Stack:** Three.js r178 "modified by Lusion", **native scroll (~56,000px document)**, product video.
- **Loader:** the product drawn as vector construction (bezier handles, guide lines) on olive green,
  which then becomes the real object on a cutting mat. The loader *is* the design process.
- **Palette:** olive / cork orange / espresso / cream. **Type:** Halyard Display caps + Literata + DM Mono.
- **Journey:** a coaster on a cutting mat with pencil and craft knife → dark stage where the coaster flips and
  turns → "Powered by AI*" with letters blurring in one by one → a hand rising to hold the coaster.
  The copy is deadpan ("Oryzo isn't just a coaster").
- **Take:** product flip and kinetic type in service of a voice. The loader-to-hero morph starts from a
  drawing.

### activetheory.net: baked light and glass
- **Stack:** Draco + Basis/KTX2, **Cycles-baked lightmaps** (`*_CyclesBake_COMBINED.ktx2`), matcaps, an
  environment map, and PBR maps for pillars, sand, rock and walls.
- **Loader:** a radial HUD dial in blue.
- **Look:** black → teal → violet. NB Architekt type. A transmissive glass ring refracts the headline
  "Creative Digital Experiences". Glass screens play work videos among iridescent organic forms.
- **Take:** realism from baking light offline (Blender Cycles), not from real-time lights. Glass needs
  something behind it to refract, here the type itself.

### lusion.co: physics as identity
- **Stack:** Three.js r158, `matcap.exr`, **sound per interaction** (hover, click, focus, page,
  glass_broken) + cinematic beds.
- **Loader:** a giant "00%" counter and a thin bar on black.
- **Palette:** cool white `#F0F1FA`, ink, electric blue. **Type:** Aeonik + IBM Plex Mono.
- **Hero:** a framed canvas with a cluster of 3D cross shapes in blue, black and white, driven by physics
  (click momentum). "Play reel" with the title split around a play button. Crosshair registration
  marks as the grid's signature.
- **Take:** a light, calm page with one framed, physical, playful 3D moment. The signature is a
  graphic device (crosshairs) repeated everywhere.

### why.zero.university: the gate teaches the idea
- **Stack:** Three.js r160 + Draco, `loader_hand.glb`, **about 15 sound files keyed to stages and actions**
  (loader drag, hand entry, whoosh, tunnel, glass shatter, hold button, money burn, ambient per stage).
- **Gate:** "Draw a zero" around a 3D hand on green marble. The gesture *is* the site's idea.
- **Type:** Supply Sans + PP Supply Mono. **Accessibility signal:** ships a reduced-motion CSS rule.
- **Take:** a loader as interaction that teaches the concept. Risky for accessibility unless a keyboard or
  button path exists.

### landonorris.com: personal brand with one color
- **Stack:** Webflow + jQuery + Lenis + Three.js r174 (studio OFF+BRAND), `helmet-21.glb`, and a
  **Poly Haven `studio_small_08` HDRI at 1k** (CC0, free), 20 canvases.
- **Loader:** a 3D monogram on solid lime.
- **Palette:** lime `#D2FF00` / olive-black `rgb(40,44,32)` / bone. **Type:** Brier serif caps + Mona
  Sans variable, plus a handwritten script overlay.
- **Hero:** a portrait with a second, helmeted layer revealed under the cursor through a fluid mask (the
  liquid cursor reveal). The captured frame shows the helmet layer partly revealed across the face. The
  motion itself needs a human pointer to judge. Logo filmstrip for partners, and the helmet in 3D framed
  in the footer.
- **Take:** a single loud accent carries a whole identity. A free studio HDRI is enough for helmet-grade
  reflections.

### bricelab.dev: a lab you hold to enter
- **Stack:** Three.js r186, separate vegetation GLBs (juniper, taxus, ivy).
- **Loader:** big mono "29%" and a lime bar on a HUD grid with corner crosses.
- **Gate:** "Hold to enter the lab" (or hold Space) over a wireframe cube. The hold also unlocks audio.
- **Look:** a dark floor with pools of spotlight and a volumetric beam. PP Supply Sans Ultralight + Space
  Grotesk + Geist Mono.
- **Take:** a keyboard alternative for the gate (hold Space), shown on screen.

## SaaS references (UX patterns, not cinema)
| Site | Observed | UX lesson |
|---|---|---|
| linear.app | Near-black `#08090A`, Inter Variable at 510 with −1.4px on 64px, Berkeley Mono, the real product UI as hero, changelog as proof, no WebGL | Show the real product; proof through shipping cadence |
| stripe.com | Next.js + Three.js r178 WebGL gradient, Söhne at weight 300 for a 48px headline, real stat row | A brand-owned visual (the gradient) plus real numbers |
| apple.com | No WebGL on the homepage; video and photography; SF Pro with optical sizes by role | Cinema through photography and video, with no 3D needed |
| figma.com | figmaSans (variable; face loaded at 320, computed h1 weight 400), 64px, −1.25px; reduced-motion CSS | Light headline weight; motion respects preference |
| wisprflow.ai | GSAP 3.15, cream page, EB Garamond 96px −2.88px with italic, Figtree, JetBrains Mono | The "Claude default" combo shipped well, because it is owned and consistent |

## Patterns across all fourteen
1. **Realism comes from assets.** Authored GLBs, KTX2, baked lightmaps, HDRIs. No photoreal site relies on
   procedural primitives.
2. **The loader is scene one** (a drawing, a gesture, a hold, a monogram, a counter). Never a spinner.
3. **Sound is designed per action and always opt-in.**
4. **Gates are common.** The good ones have keyboard paths and double as the audio unlock.
5. **Palettes are narrow:** one hue family plus one accent.
6. **Type is mostly commercial.** Free faces with similar voices are in `data/fonts.json`.
7. **Big SaaS headlines are light** (300 to 510).
8. **Reduced-motion CSS is rare** among these sites: 5 of 14 (Cartier, why.zero, Linear, Figma, Wispr Flow). Claudesign holds a higher bar.
9. **Virtual vs native scroll:** most studio sites use a fixed 900px document with their own scroll (WebGL-
   driven). Oryzo, Lando and the SaaS sites use native scroll. Native scroll keeps find-in-page, anchors
   and assistive tech working, so prefer it unless the experience truly requires a virtual camera.

## What one agent session can and cannot reach
- **Can:** art direction, choreography, type, palette, transitions, kinetic type, procedural and stylized
  3D, correct PBR with CC0 HDRIs, physics interactions, particle systems, sound design with licensed or
  generated SFX, accessibility and performance that beat the references.
- **Cannot without assets:** photoreal creatures, scanned terrain, sculpted products, baked-light
  interiors. Brief them, source them (CC0 / licensed), or choose a stylized direction that does not
  need them, and say which.
