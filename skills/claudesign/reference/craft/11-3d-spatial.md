# 11 · 3D and spatial design

Form, volume, perspective, camera theory, spatial composition, depth, atmospheric perspective, lighting,
materials, PBR, color management, reflection and refraction, shadows and AO, environmental storytelling,
procedural modeling, shaders, realism vs stylization. The practical recipes are in `reference/cinematic/`.

## Form and volume
- **Silhouette first.** A form that reads as a flat black shape will read in 3D. Rotate the object to find
  the angle with the most recognizable silhouette, and make that the hero angle.
- **Bevels and fillets:** real edges are never perfectly sharp. A bevel of 0.5 to 2% of the object's size
  catches a highlight line that sells realism more than any texture.
- **Proportion and detail density:** concentrate detail where the eye goes (the focal area). Uniform
  detail everywhere reads as noise and costs triangles.
- **Scale cues:** humans judge size from known objects, texture scale, depth of field and atmospheric haze.
  A miniature look comes from shallow DOF and a high camera angle, and a monumental one from a low camera, a wide lens
  and haze.

## Perspective and camera theory
- **Focal length → fov:** `fov_vertical = 2·atan(sensorHeight / (2·focalLength))`. With a 24mm full-frame
  sensor height: 24mm ≈ 53°, 35mm ≈ 38°, 50mm ≈ 27°, 85mm ≈ 16°, 135mm ≈ 10°. Three.js `PerspectiveCamera.fov`
  is vertical. `camera.setFocalLength(mm)` also converts, but it treats `filmGauge` (35 by default) as the
  frame's *larger* side, so on a 16:9 canvas the film height is 35/1.78 ≈ 19.7mm and the fov is narrower
  than the full-frame numbers above. Pick one convention per project and write it in the shot card.
- Wide lenses exaggerate depth and distort near objects, which suits spaces and drama. Long lenses compress depth
  and flatter products and faces. Product heroes usually use 50 to 100mm equivalent.
- **Camera height** sets the relationship: eye level is neutral, low reads as heroic and monumental, high reads as
  overview and diminutive.
- Keep verticals vertical for architecture and products (no camera roll unless it's the point).

## Spatial composition
- Compose in three planes (foreground, subject, background) and use the foreground sparingly: a blurred
  element framing the subject adds depth instantly.
- Give the subject breathing room in the direction it faces or moves.
- Keep a **text-safe area** in screen space where nothing busy passes. Compute it per viewport and test
  the busiest frame.

## Depth and atmospheric perspective
- Distant objects become lighter, lower in contrast, less saturated and shifted toward the atmosphere's
  color. In Three.js that's `scene.fog` (Fog or FogExp2) with the fog color equal to the background color,
  so the horizon dissolves into the page.
- Height fog (thicker near the ground) and volumetric light shafts sell large spaces. They are expensive
  in real time, so fake them with gradient planes, sprites or baked textures (see `cinematic/atmosphere.md`).

## Lighting theory
- **Three-point lighting:** key (main shape, usually 30 to 45° off-axis and above), fill (softens shadows,
  at 1/4 to 1/2 the key's intensity, opposite side), rim/back (separates the subject from the background). In real time,
  an HDRI environment often replaces the fill.
- **Key-to-fill ratio** sets mood: 2:1 is soft and commercial, 4:1 is dramatic, 8:1+ is noir.
- **Hard vs soft light:** size of the source relative to the subject. Small source → hard shadows, crisp
  highlights. Big source → soft shadows, broad highlights. Area lights and HDRIs with large bright regions give
  soft light.
- **Light direction is part of the brand:** pick one key direction for the whole site and keep it
  consistent, including in 2D imagery and CSS shadows.

## Materials and physically based rendering
- PBR metal-roughness: `color` (albedo), `metalness` (0 or 1 for real materials, with in-betweens only for
  dirt and transitions), `roughness` (the most important parameter for realism), `normalMap` (surface detail),
  `aoMap` (contact shadow in creases).
- **Roughness variation** (a roughness map with smudges, wear and fingerprints) is what makes surfaces stop looking CG.
- Dielectrics (plastic, wood, stone) reflect about 4% at normal incidence and more at grazing angles
  (Fresnel). Metals reflect their own tinted color.
- `MeshPhysicalMaterial` adds clearcoat (car paint, lacquer), sheen (fabric, velvet), transmission + ior +
  thickness (glass, liquids), iridescence (soap, oil, coated lenses), dispersion (rainbow edges in cut
  glass), anisotropy (brushed metal). Each costs extra. Transmission adds a render pass.

## Reflection and refraction
- Reflections need something to reflect: an environment map (HDRI) or a real-time reflection (cube
  camera, screen-space reflections). A chrome object in an empty scene looks grey and flat.
- **Glass:** transmission 1, roughness 0 to 0.15, ior 1.45 to 1.52 (glass), 1.33 (water), 2.42 (diamond), and thickness set
  in scene units. Add a slight attenuation color for thick glass. Glass reads through what it distorts, so
  put something behind it (text, a pattern, the background).

## Shadows and ambient occlusion
- Contact shadows ground objects. Without them, objects float. Cheap options: a baked shadow plane, drei's
  `ContactShadows`, or `AccumulativeShadows` for static scenes.
- Real-time shadow maps: tune the shadow camera bounds tightly around the subject, use a bias of about −0.0005
  and a normalBias of 0.02 to 0.05, and keep map sizes at 1024 to 2048.
- **Ambient occlusion:** bake it into textures for static geometry (`aoMap`), or use SSAO/N8AO in post for
  dynamic scenes. Baked AO is cheaper and better looking.

## Environmental storytelling
The set tells the story before the copy does: a cutting mat and a craft knife say "designed object"; ice,
fog and a lone structure say "isolated, protected". Choose 2 to 4 set elements that each say something
about the product.

## Procedural modeling and shaders
- Procedural geometry (noise displacement, instancing, signed-distance fields, L-systems) is ideal for
  abstract worlds, particles, terrain and generative brand systems. It looks procedural unless it's
  art-directed: constrain the noise, add hand-placed hero elements, and break the regularity.
- Shaders: vertex shaders move geometry (waves, explosions, morphs), and fragment shaders color pixels (gradients,
  fluid, dissolves). Keep per-pixel work small and prefer textures for complex patterns. See the
  `r3f-shaders` and `threejs-webgpu-tsl` skills for API depth.

## Realism vs stylization
- **Photoreal** needs authored assets, high-quality HDRIs and textures, and baked lighting. It's convincing
  only when everything is real. One procedural primitive in a photoreal scene breaks the illusion.
- **Stylized** (toon, matcap, flat-shaded, illustrative) is achievable with code alone and ages better.
  igloo.inc mixes both: photoreal terrain with stylized HUD overlays and point-cloud sculptures.
- Choose one and commit. The uncanny middle (almost-real primitives with default lighting) is the worst place to be.

## Evaluate
- [ ] The hero angle shows the most readable silhouette, and edges are bevelled.
- [ ] Focal length is chosen on purpose (stated in mm), and verticals are straight.
- [ ] Atmospheric perspective dissolves the horizon into the page color.
- [ ] Lighting has a clear key direction and ratio, consistent across the site.
- [ ] Materials use plausible PBR values, with roughness variation on hero surfaces.
- [ ] Reflective and transmissive objects have something to reflect or refract.
- [ ] Objects are grounded (contact shadow or AO).
- [ ] Realism or stylization is chosen and consistent. There is no uncanny middle.
