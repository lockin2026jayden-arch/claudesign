# Direction: <project name>

<!-- Written by `/claudesign direct`. Every later decision traces back to a line here.
     Keep each line short and concrete. Replace every <placeholder>. -->

## The product
- **What it does, for whom:** <one plain sentence>
- **The visitor's job on this page:** <the task they came to do>
- **Register per surface:** <home: cinematic · pricing: product · docs: editorial>
- **Success looks like:** <an observable outcome, e.g. "a first-time visitor reaches pricing in under 3 actions">

## The world
- **Character (three words):** <e.g. "glacial, exact, quietly funny">. "Clean", "modern", "sleek", "premium" and "minimal" are not allowed, because they describe every template.
- **World:** <the place or material this product naturally belongs to>
- **Material:** <what surfaces are made of: frosted glass, cork, brushed titanium, paper, ink…>
- **Light:** <time of day, key direction, quality: "low winter sun from camera-left, soft, cold fill">
- **Camera:** <lens and movement language: "35mm, slow dolly-ins, never orbits">
- **Atmosphere:** <fog, grain, depth of field, or none>
- **World and theme:** <follows the toggle / fixed (e.g. always night)>. If fixed: which surfaces sit on the stage and use the scene's text tokens, and which reading surfaces take the theme
- **Sound:** <none / opt-in ambient bed + per-action SFX / …> and the reason

## The system
- **Palette:** <named palette from data/palettes.json, or custom> with roles: 60% <hex>, 30% <hex>, 10% accent <hex>
- **Temperature rule:** <warm page + cool accent / cool page + warm accent>
- **Type:** display <family, weights> · text <family> · mono <family>, and why it fits the character
- **Style base:** <minimalist / saas / editorial / brutalist / glass-dark / catalog / hybrid>
- **Motion register:** <easing family, duration set, one sentence on how things move>

## The moments
- **Signature moment (one):** <the single thing people remember, and why it belongs to this product>
- **Effects per scene:** <scene → effect id → the UX or story job it does>
- **Loader as scene one:** <what the loader shows and how it becomes the hero>

## Declared choices
<!-- Patterns the slop detector would flag but we chose on purpose. `detect` reports these as declared. -->
- <e.g. "marquee: partner logos, pauses on hover/focus, static under reduced motion">

## We will not
- <e.g. "orbit the camera", "use bloom outside the portal scene", "autoplay sound">

## Assets
- **Needed:** <models, HDRIs, textures, photography, sound>, each with source (authored / licensed / CC0 / generated / procedural stand-in)
- **Procedural stand-ins in use:** <list, so nobody mistakes them for the finished look>

## Budgets
- **3D:** <≤ N draw calls, ≤ N MB textures (GPU), ≤ 16.7 ms frame on a mid laptop, ≤ 33 ms on a mid phone>
- **Load:** <hero interactive in ≤ N s on fast 4G>
