# Assets pipeline

Hyperrealism is mostly asset work. This file covers how to get assets, prepare them, and keep them inside budget.

## Sources, honestly labelled
| Source | Good for | Notes |
|---|---|---|
| Authored (Blender, Cinema 4D, Houdini) | Hero products, sets | The only route to bespoke photoreal |
| Photogrammetry / scans | Real objects, terrain, rocks | Needs cleanup and retopology |
| CC0 libraries (Poly Haven: HDRIs, textures, models; ambientCG: materials) | Lighting, materials, props | Free for commercial use; credit is kind |
| Licensed marketplaces (Sketchfab, Fab, TurboSquid) | Props, creatures | Read each license; many forbid redistribution of the raw file, which a website technically does |
| Generated (image-to-3D, text-to-3D) | Rough props, concepts | Check output quality and terms; usually needs retopology and new UVs |
| Procedural (code) | Abstract worlds, particles, instanced sets, stylized shapes | Fully owned; looks procedural unless art-directed |

Every asset is listed in `DIRECTION.md` with its source. **Procedural stand-ins are labelled as stand-ins.**

## Preparing models
1. **Model for the camera.** Detail only where it will be seen, and delete hidden faces.
2. **Bevels** on hard edges (see craft/11).
3. **UVs:** clean UV0 for textures. Add UV1 for lightmaps or AO if baking.
4. **Bake** lighting and AO in Cycles for static objects (512 to 2048 per object, or atlased).
5. **Export glTF 2.0 binary (.glb)** with Y-up, applied transforms, meters as units.
6. **Optimize** with glTF Transform:
   ```bash
   npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress ktx2 --texture-size 2048
   # or Draco geometry: --compress draco ; inspect first: npx @gltf-transform/cli inspect in.glb
   ```
   Meshopt decodes faster and compresses animation and morph data too. Draco often gives smaller
   static meshes. Both need their decoder (drei's `useGLTF` sets up Draco and Meshopt automatically).
7. **Check** with `claudesign.mjs budget <folder>`.

## Textures
- KTX2/Basis: **UASTC** for normal maps and hero surfaces (higher quality, larger), **ETC1S** for
  albedo, roughness and secondary surfaces (smaller). Sizes are powers of two. 2048 is the desktop
  ceiling for hero surfaces, and 1024 is the mobile ceiling.
- **GPU memory is not file size:** a 2048² RGBA texture is about 16 MB uncompressed in VRAM (about 21 MB with mips).
  KTX2 stays compressed on the GPU (about 4 to 8× less). JPEG and PNG do not.
- Pack channels: ORM (occlusion, roughness, metalness in R, G, B) saves two textures per material.

## Budgets (defaults)
| | Desktop | Mobile |
|---|---|---|
| Hero GLB (compressed) | ≤ 3 MB | ≤ 1.5 MB |
| Total 3D before first interaction | ≤ 8 MB | ≤ 4 MB |
| Triangles on screen | ≤ 1.5 M | ≤ 300 k |
| Texture memory (GPU) | ≤ 256 MB | ≤ 96 MB |
| Draw calls | ≤ 150 | ≤ 80 |

## Loading strategy
- Hero first, everything else streamed during the first beats (preload scene n+1 while n plays).
- Split big worlds into per-element files (igloo streams each element as its own Draco file) so pieces
  can arrive and animate independently.
- Decode on the GPU or in workers: KTX2 transcoding and Draco decoding run in workers by default in three.js
  loaders. Keep the main thread free.

## Image sequences and video as 3D alternatives
For one complex object that only needs to rotate or explode on scroll, a pre-rendered image sequence (60 to 120
AVIF/WebP frames) or a scroll-scrubbed video (encode with frequent keyframes, e.g. every 5 frames) can beat
real-time 3D on quality and on budget. The trade-off is no interactivity beyond the timeline.

## Fallback assets
For each scene, keep a **poster image** of the key frame (AVIF/WebP, at viewport sizes) for the static tier
and for slow connections. Generate it from the scene itself (`renderer.domElement.toBlob`), so it matches.
