# Materials and lighting

Realism comes from three things in this order: lighting (environment), roughness variation, and edges.
Fancy material features come after these.

## Renderer setup (Three.js / R3F)
```js
renderer.outputColorSpace = THREE.SRGBColorSpace;      // default in r152+
renderer.toneMapping = THREE.AgXToneMapping;            // or ACESFilmicToneMapping; NeutralToneMapping for brand-exact color
renderer.toneMappingExposure = 1.0;                     // tune per scene (0.8 to 1.4)
// textures: color maps in sRGB, data maps (normal, roughness, metalness, ao) linear
colorTex.colorSpace = THREE.SRGBColorSpace;
```
- **AgX** handles bright highlights gracefully (it desaturates toward white like film). **ACES Filmic**
  has more contrast and shifts hues (saturated reds go orange). **Neutral** (Khronos PBR Neutral) keeps
  base colors closest to their sRGB values, which is best when a product color must match the brand.

## Environment lighting first
- An HDRI does most of the lighting and all of the reflections. CC0 sources: Poly Haven (landonorris.com
  uses Poly Haven's `studio_small_08` at 1k).
- Studio HDRIs (soft boxes) suit products. Outdoor HDRIs suit worlds. Load them through `RGBELoader` / drei
  `<Environment files=… />`. Use 1k to 2k for lighting and reflections, and don't show the HDRI as background unless it is
  the scene.
- **Rotate the environment** (`scene.environmentRotation`, r162+, or drei `environmentRotation`) to place
  highlights on the subject's hero surfaces before adding any lights.
- **Custom reflection cards:** drei `<Lightformer>` inside `<Environment>` lets you place rectangular
  softboxes and black cards for product-photography-style highlights and defining dark reflections.

## Direct lights
- At most one or two shadow-casting lights. Typical: a directional key at 30 to 45° above and to the side,
  plus the environment as fill.
- **Reflection-angle tuning:** a highlight appears where the surface normal bisects the light and
  camera directions. To put a highlight on a specific face, rotate the light (or environment) until the
  half-vector aligns with that face's normal. Do it by adjusting angle, not intensity.
- Warm key (≈ 3200 to 4500K: `#FFD2A1` to `#FFE4C4`) + cool environment for cinematic separation.

## Material table (MeshPhysicalMaterial starting points)
| Material | color | metalness | roughness | Extras |
|---|---|---|---|---|
| Clear glass | #FFFFFF | 0 | 0.02 to 0.1 | transmission 1, ior 1.5, thickness 0.5 to 2 (scene units), attenuationColor tint |
| Frosted glass | #FFFFFF | 0 | 0.3 to 0.6 | transmission 1, ior 1.5, thickness 1 |
| Cut gem | tint | 0 | 0 | transmission 1, ior 2.0 to 2.42, dispersion 0.2 to 1 (r163+) |
| Water / liquid | tint | 0 | 0.02 | transmission 1, ior 1.33 |
| Polished metal (chrome) | #F5F5F5 | 1 | 0.02 to 0.08 | needs an HDRI |
| Brushed metal | #C9CDD2 | 1 | 0.25 to 0.4 | anisotropy 0.5 to 1 + anisotropyRotation |
| Gold | #FFC873 approx | 1 | 0.15 to 0.35 | warm HDRI or it turns green |
| Car paint / lacquer | brand | 0 to 0.5 | 0.3 to 0.5 | clearcoat 1, clearcoatRoughness 0.03 to 0.1 |
| Plastic (glossy) | brand | 0 | 0.15 to 0.3 | clearcoat 0.3 optional |
| Rubber / matte plastic | brand | 0 | 0.7 to 0.9 | none |
| Cork, wood, stone | texture | 0 | 0.6 to 0.95 | normal + roughness maps essential |
| Fabric / velvet | brand | 0 | 0.8 to 1 | sheen 1, sheenColor, sheenRoughness 0.3 to 0.8 |
| Soap / oil film / coated lens | white or tint | 0 | 0.05 to 0.2 | iridescence 1, iridescenceIOR 1.3, thickness range 100 to 400nm |
| Ceramic glaze | brand | 0 | 0.1 to 0.3 | clearcoat 0.6 |

- Real metals are metalness 1. In-between values are for blends (dirt over metal). Real dielectrics are 0.
- **Roughness maps beat roughness values.** Smudges, scratches, fingerprint patches (subtle, 0.05 to 0.15
  variation) make surfaces read as real.

## Transmission specifics
- Each transmissive object makes three.js render the opaque scene to a transmission render target,
  so keep it to one or two hero objects. drei's `MeshTransmissionMaterial` gives more control (samples, chromatic
  aberration, distortion, backside) at more cost. Lower `samples` and `resolution` on mobile.
- Glass needs something behind it to refract: text, a pattern, a gradient, or other objects (ActiveTheory
  refracts its headline through a glass ring).

## Baked lighting
- For static sets, bake lighting and AO in Blender Cycles (ActiveTheory ships `*_CyclesBake_COMBINED`
  textures). Use the baked texture with `MeshBasicMaterial`, or as `lightMap`/`aoMap` on standard materials
  (uv2 / second UV channel). It's cheap at runtime and far more realistic.

## Matcaps for stylized speed
`MeshMatcapMaterial` with a captured matcap image gives the look of lighting with zero lights. It's good for
stylized and abstract shapes and for mobile fallbacks. Lusion ships a matcap EXR, and ActiveTheory several
matcap KTX2s.

## Verify
Screenshot the subject from the hero angle and check that the main surface carries a highlight, edges catch light,
the material reads correctly in grayscale (roughness contrast), and rendered colors match the tokens (eyedropper).
