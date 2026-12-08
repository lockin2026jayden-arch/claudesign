# scene: one 3D scene, built like a shot

A scene is a shot in a film: a subject, a set, light, a lens, and a reason to exist. Write those down
before opening an editor.

## 1. Shot card (write it in a code comment or in DIRECTION.md)
```
Scene: <name>   Job: <orient | reveal | explain | reward | transition>
Subject: <the one object the eye must land on>
Set: <what surrounds it and how much>
Light: <key direction + quality, fill ratio, rim? HDRI?>
Lens: <focal length (mm) → fov>, camera height, framing (rule of thirds / centered / low angle)
Atmosphere: <fog type + near/far, DOF focus distance, grain>
Text safe area: <where DOM copy sits; the subject never crosses it>
Theme: <follows the toggle | fixed>; if fixed, on-stage copy uses the scene's text tokens
Budget: <draw calls, tris, texture MB, ms>
```

## 2. Form
- Silhouette first. Judge the subject as a flat black shape against the background. If it does not
  read, no material will save it.
- Bevel every hard edge (0.5 to 2% of object size). Real objects catch light on their edges, so perfect
  90° corners read as CG. See [craft/11-3d-spatial.md](../craft/11-3d-spatial.md).
- Scale cues: include one object of known size, or keep the set abstract on purpose.

## 3. Materials and light
Follow [cinematic/materials-lighting.md](../cinematic/materials-lighting.md):
- Pick the material from the direction (glass, metal, cork, stone), then set the PBR values from that file's
  table rather than tweaking by eye.
- Light with an HDRI for reflections plus at most one or two direct lights for shape and shadow. Bake
  what does not move.
- Tone mapping: AgX or ACES Filmic for cinematic scenes, Neutral when brand colors must stay exact.
  Set the output color space to sRGB.
- Tune the key light's angle so the subject's main reflective surface catches a highlight from the
  camera's position. Rotate the HDRI before adding lights.

## 4. Camera
Pick a focal length from [cinematic/camera-choreography.md](../cinematic/camera-choreography.md): 24 to 35mm for
spaces, 50mm for natural, 85 to 135mm for product hero shots with compressed perspective. Convert it to `fov`
(that file gives the formula). Never ship OrbitControls on a hero: an unconstrained camera finds ugly angles.

## 5. Atmosphere
Use fog for depth, matched to the background color so the horizon dissolves. DOF only when it guides
the eye. Add grain to break up gradient banding. Use bloom only on emissive things that should glow,
with a threshold set so ordinary highlights do not bloom. See [cinematic/atmosphere.md](../cinematic/atmosphere.md).

## 6. Assets
Plan before building ([cinematic/assets-pipeline.md](../cinematic/assets-pipeline.md)):
- authored GLB → `gltf-transform optimize` (Meshopt or Draco, KTX2, resize to power of two) → `claudesign.mjs budget <folder>`.
- With no authored asset, build a procedural stand-in, label it as one in `DIRECTION.md`, and tell the
  user what a finished asset would add.

## 7. Performance and fallback
Instance repeats, merge static meshes, render on demand when idle, pause offscreen, and cap DPR.
Render a still of the final frame (or keep a poster image) as the static tier. Then run [perf](perf.md).

## 8. Look
Capture the scene at 1440, 834 and 390, and in reduced motion. Check: does the subject read in the
first second? Is the text safe area clean on the busiest frame? Does the horizon or color temperature
clash with the DOM around it? Capture both themes: a fixed world must still read as itself under the light UI, and a world
that follows the theme must not leave a horizon band or a dark floor behind in light mode.
