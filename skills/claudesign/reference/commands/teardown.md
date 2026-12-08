# teardown: learn from a reference site

The goal is to understand the craft well enough to take its *qualities*, never to copy its subject,
layout, copy or assets.

## 1. Capture
`claudesign.mjs teardown <url> [--enter hold|click|key] [--out <dir>]`

It opens headful Chrome at 1440×900, records frames at load, at +9 s and at four scroll depths, and
probes:
- libraries: Three.js revision, GSAP, Lenis, frameworks;
- loaded fonts with weights; computed styles of `h1`, `h2`, `p` and nav links;
- canvases and WebGL version; whether CSS contains a `prefers-reduced-motion` rule;
- network requests for models (`.glb`, `.drc`), textures (`.ktx2`, `.hdr`, `.exr`), audio and video.

Many cinematic sites gate entry (hold, click, gesture) or show a consent wall. Use `--enter` to pass
the gate, or note that the scroll frames show only the gate. Decline consent banners. Never accept
tracking on the user's behalf.

## 2. Read the frames
Write down, per frame: the palette (sample 3 to 5 colors with their area share), type (family, size,
weight, tracking), composition (where the subject and the text sit), and what changed since the
previous frame (camera, object, DOM, transition type).

## 3. Read the probe
What does the asset list say about how it was made? Baked lightmaps (`*Bake*`), HDRIs (`.hdr`, `.exr`),
per-element Draco files, KTX2 textures and per-interaction SFX each point to a specific workflow.
[cinematic/reference-sites.md](../cinematic/reference-sites.md) has worked examples.

## 4. Write the note
Save `references/<site>.md` in the project, in the same shape as the rows in
`reference-sites.md`: stack, loader, palette and type, signature craft, and **qualities to take**
(three, each phrased so it could apply to a different subject).

## 5. Be honest
Say what the capture could not see (gated content, interactions that need a human, audio). Say which
qualities depend on assets the user does not have yet.
