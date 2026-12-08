# Atmosphere: fog, depth, grain, grade

Atmosphere turns objects into a world. It is also where cinematic sites tip into slop (bloom on
everything, chromatic aberration as default), so every layer needs a reason.

## Fog: the single most effective layer
- `scene.fog = new THREE.Fog(color, near, far)` for controllable falloff, or `FogExp2(color, density)` for
  natural haze (density 0.02 to 0.08 for scenes sized in meters).
- **The fog color equals the page background color,** read from the `--field` token, so the canvas
  edge disappears into the DOM. igloo.inc's whole world works this way.
- **Height fog:** thicker near the ground. Fake it with a large transparent gradient plane at ground
  level, or modify the fog chunk (`onBeforeCompile`) to scale density by world Y.
- Fog is nearly free on the GPU. Use it before any post effect.

## Volumetric light and haze
- Real volumetrics (raymarched) are expensive. Fakes that look right:
  - **Light shafts:** additive cone meshes with a soft gradient texture and noise-scrolled alpha.
  - **God rays** in post (screen-space radial blur from the light position), at half resolution.
  - **Dust motes:** 200 to 2,000 instanced points with slow noise drift, small, slightly blurred, catching the
    key light. They sell the air.
- Clouds and smoke: camera-facing sprite cards with soft noise textures, sorted back to front, slowly
  rotating (Primland's drifting cloud cards). Fade them by distance to the camera to avoid clipping pops.

## Depth of field
- Bokeh DOF (pmndrs postprocessing `DepthOfFieldEffect`) at half resolution. Focus distance follows the
  subject. Use it for one or two beats (product close-ups, a rack focus), not the whole site. DOF
  everywhere looks like a miniature and costs a lot.

## Bloom, with a threshold
- Use bloom only on things that emit light (screens, portals, hot metal, the sun). Set
  `luminanceThreshold` so ordinary highlights don't bloom (0.8 to 1.0 with tone mapping), or use selective
  bloom on emissive materials only (`emissiveIntensity > 1`).
- Intensity 0.3 to 1.0, with `mipmapBlur` for a soft, wide falloff. If the whole frame glows, the threshold is wrong.

## Grain, vignette, grade
- **Film grain:** 2 to 4% monochrome noise, animated at 24fps-ish rather than every frame. It unifies
  renders, photos and gradients, and hides banding. Do it in post (`NoiseEffect` with `BlendFunction.OVERLAY`
  or `SOFT_LIGHT`), or as a CSS overlay (a tiling noise PNG at low opacity with `mix-blend-mode: overlay`) for
  DOM pages.
- **Vignette:** subtle (darkness 0.2 to 0.5). It focuses the frame and should never be noticed.
- **Color grading:** a 3D LUT (`LUT3DEffect`) shared with video and photography gives one grade site-wide.
  Grade toward the palette: cool shadows for tech, warm shadows for craft.

## Effects that are usually slop
| Effect | Earned when | Usually slop because |
|---|---|---|
| Chromatic aberration | A brief glitch or impact moment, a lens-themed world | Left on permanently, it reads as blur and costs legibility |
| Heavy bloom | Emissive subjects in a dark world | Whole-frame glow hides form and contrast |
| Motion blur | Very fast camera whips in a transition | Smears text; vestibular trigger |
| Scanlines / CRT | A retro-tech world | Generic "cyber" filler |
| Lens flares | A real light source in frame | Decorative sparkle |

## Budget
Each full-screen post pass costs about 0.5 to 2 ms on a mid laptop. Merge effects into one `EffectPass`
(pmndrs postprocessing does this), and run bloom and DOF at half resolution. On mobile, keep fog and grain and
drop DOF and bloom.

## Reduced motion
Atmosphere can stay. Stop drifting particles and animated grain, or slow them to near-still.
