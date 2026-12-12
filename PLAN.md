# Claudesign: build plan

Status: plan for approval. Nothing below is built yet except this file.

## 1. What Claudesign is, in one paragraph

Claudesign is an open-source agent skill for frontend engineers building cinematic 2D and 3D websites
that still work as products. It does four things the reference skills do not do together:

1. **Builds cinematic work with production recipes.** It covers 30 named effects, transitions and
   components, each with a recipe, a budget, a fallback ladder and a "when it's earned / when it's slop" test.
2. **Treats UX as evidence, not taste.** A standardized UX evidence database covers 10 domains, and every
   guideline has 8 required fields and real citations.
3. **Evaluates what it builds.** Measured browser checks (contrast, targets, CLS, frame time, draw
   calls, reduced motion, hidden content) are paired with a scored design-and-UX critique.
4. **Unslops with context.** A detector and catalog cover the 10 slop categories plus a new
   *cinematic slop* category. Its core rule differs from impeccable and unslop: an effect is not slop
   because of what it is. It is slop when it is reflexive, uncrafted or purposeless.

The rule that governs everything: **UX is never subordinate to visuals.** A beautiful page that confuses
people fails the evaluation even if every visual score is high. The critique has a UX veto.

## 2. What the reference skills taught (structure only, no copied text)

| Skill | Structure worth taking | What Claudesign does differently |
|---|---|---|
| **impeccable** (Apache-2.0) | Thin `SKILL.md` router, a command table pointing at one playbook per command, surface *modes* (Persuade / Operate / Read / Experience), a craft floor read right before any edit, a detector CLI whose findings are tiered by where they are caught (source / browser / design review), plugin manifest, multi-harness folders | Adds a cinematic/3D layer, which impeccable treats only through `overdrive`. Adds a UX evidence DB with citations. Makes "earned vs reflex" the core slop test, so marquees and parallax are not banned outright |
| **ui-ux-pro-max** (MIT) | Searchable local data (`data/*.csv`) plus a dependency-free search script, priority-ordered rule categories, stack-specific guidance, design-system persistence (`MASTER.md` + per-page overrides), tests over the data | Data is smaller and stricter: every record has required fields and a source. Search runs in Node (the audience's runtime), not Python |
| **unslop** (CC-BY-4.0) | A short direction brief before any edit (Product / Character / World / Moments / Signature), fixes applied in ordered passes across the whole screen, `signs.md` as an audit checklist pairing each sign with its fix, a snapshot script | The direction brief is extended for cinema: World, **Material, Light, Camera, Sound**, Signature. Passes are reordered so UX structure comes before visuals |

From impeccable.style/slop I take only the **taxonomy shape**: the 10 categories (design system,
visual details, typography, color & contrast, layout & space, motion, copy, imagery, general quality,
whole sites) and the three detection tiers. The rules themselves are written fresh against our own
palettes, styles and effects. One finding from that page drives a Claudesign rule. impeccable
documents "how Claude designs" as *beige paper, an italic serif headline and editorial labels*.
Claudesign's detector flags that exact combination as **Claude-default slop** unless `DIRECTION.md`
justifies it. This matters because several of the requested palettes are cream-based. Cream is
allowed as a chosen palette and flagged as a reflex.

Attribution: no text is copied. `CREDITS.md` names all three projects as structural inspiration.

## 3. Repository layout

```
claudesign/
├── .claude-plugin/
│   ├── plugin.json                 # name, version, description, skills path
│   └── marketplace.json            # so `claude plugin install claudesign --marketplace lockin2026jayden-arch/claudesign` works
├── skills/claudesign/              # canonical skill (Codex/Gemini users copy this folder)
│   ├── SKILL.md                    # ≤150 lines: principles, modes, command table, setup, humility contract
│   ├── reference/
│   │   ├── commands/               # one playbook per command (section 4)
│   │   ├── craft/                  # the 15 design criteria as working knowledge (section 6)
│   │   ├── cinematic/              # 3D + motion foundations (section 7)
│   │   ├── effects/                # 30 effect records, one file each (section 8)
│   │   │   ├── _template.md
│   │   │   ├── site/               # 10 website effects
│   │   │   ├── type/               # 4 typography effects
│   │   │   ├── transitions/        # 8 transitions
│   │   │   └── components/         # 8 advanced UI components
│   │   ├── styles/                 # 6 website styles (section 9)
│   │   ├── ux/                     # UX module: knowledge / implementation / evaluation (section 10)
│   │   └── unslop/                 # slop catalog, earned-vs-reflex test, fixes (section 11)
│   ├── data/                       # machine-readable indexes, generated from or validated against the markdown
│   │   ├── palettes.json           # 18 palettes: hex + OKLCH, 60/30/10 roles, temperature, light/dark maps, checked pairs
│   │   ├── fonts.json              # pairings with source, license, roles, compatible styles
│   │   ├── effects.json            # id, family, cost tier, deps, earned-when, slop-when, fallback, a11y flags
│   │   ├── ux-evidence.json        # built from reference/ux/knowledge/*.md by scripts
│   │   ├── slop-rules.json         # detector rules: id, category, tier, matcher, fix, earned-exception
│   │   └── easings.json            # named curves + durations used by every recipe
│   ├── scripts/                    # Node ≥18. Zero deps, except browser commands that need playwright-core
│   │   ├── claudesign.mjs          # CLI: search | detect | audit | palette | teardown | budget | index
│   │   └── lib/                    # search, detect, audit, palette, teardown, budget, build-index
│   └── templates/
│       ├── DIRECTION.md            # the art-direction brief
│       ├── EVALUATION.md           # the scored report format
│       ├── single-file/cinematic.html   # loader → hero → scroll scenes, three + GSAP + Lenis via import map, full fallback ladder
│       └── r3f/                    # Next.js App Router pieces: SceneGate, Experience, Loader, Fallback, useScrollTimeline, motion.ts, sound.ts
├── examples/                       # the proof gallery: one live demo per effect, built from the recipes
├── tests/                          # node:test for detector rules, palette contrast, data schemas, index build
├── README.md  LICENSE  CONTRIBUTING.md  CREDITS.md  CHANGELOG.md
```

Why a plugin plus a plain skill folder: the plugin gives one-line install in Claude Code, and the
`skills/claudesign` folder is what Codex, Cursor and Gemini users copy. That is how unslop and
ui-ux-pro-max ship.

## 4. Commands (router in SKILL.md, playbook per command)

| Command | Job | Reads | Writes |
|---|---|---|---|
| `direct` | Art direction before code: the extended brief, palette, type pairing, style, motion register, the one signature moment | craft/05, styles, palettes, fonts | `DIRECTION.md` |
| `build` | A new page or site end to end: IA → wireframe in code → visual world → scenes → effects → evaluate | everything via the steps below | the page |
| `scene` | A 3D scene: form, materials, lighting, camera, atmosphere, asset pipeline, budget | cinematic/* | scene code + budget note |
| `choreograph` | Storyboard scroll and camera: beats, durations, easing, pins, the scroll-length budget | cinematic/camera, scroll | timeline code |
| `effect <id>` | Apply one effect record (or recommend one) | effects/<id> | code |
| `transition <id>` | Apply a page or section transition | effects/transitions | code |
| `type` | Type system: pairing, scale, measure, kinetic treatment | craft/04, type effects | tokens + CSS |
| `palette <name>` | Apply or build a palette with 60/30/10 roles and checked contrast | palettes.json, craft/03 | tokens |
| `ux` | UX pass: IA, wayfinding, states, feedback, forms, responsive, a11y, motion purpose | ux/* | fixes |
| `evaluate` | Scored critique over the 15 criteria plus measured browser checks. UX has a veto | ux/evaluation, craft/15, `audit` | `EVALUATION.md` |
| `unslop` | Detect (source + browser), judge earned-vs-reflex, fix in ordered passes | unslop/* , `detect` | fixes + report |
| `perf` | 3D/motion performance audit: draw calls, texture memory, frame time, DPR, long tasks | cinematic/assets, `audit` | fixes |
| `teardown <url>` | Analyze a reference site: capture frames while scrolling, probe the stack (three/gsap/lenis/fonts/assets), extract palette + type + choreography, write a reusable note | `teardown` script | `references/<site>.md` |

No argument → a context-aware menu, never an auto-run.

### Modes

Claudesign uses three registers, decided by the surface's job (matching your house style):
- **Cinematic**: persuade or impress. Full commitment, one orchestrated signature moment per page.
- **Product**: operate or decide. Restrained, and motion only explains state.
- **Editorial**: read. Structure for comprehension first.

A cinematic hero on a product page is normal and expected.

## 5. The working method (what `build` does, in order)

1. **Direction** (`DIRECTION.md`), stopping for approval unless told to proceed. It has Product, Audience & task, Character
   (three words; "clean/modern/sleek/premium" banned), World, Material, Light, Camera, Sound, Palette (named,
   with 60/30/10 roles), Type pairing, Signature moment, and **what we will not do**.
2. **UX skeleton first.** Write the content hierarchy, navigation and primary task as plain semantic HTML that
   works with zero JS. Every later layer must preserve it. This is how UX stays first-class.
3. **Composition.** Grid, focal points and negative space for each viewport (desktop, tablet, phone).
4. **World.** Tokens, type and palette, applied.
5. **Scenes.** The 3D scenes and the camera/scroll choreography, with a budget set before building.
6. **Effects.** At most one signature effect per scene. Each must pass its own "earned" test.
7. **Fallback ladder.** Full → reduced (prefers-reduced-motion, low-power, small viewport) → static (no WebGL),
   with each tier reading as the *same composition*.
8. **Evaluate.** Run `audit` and `detect`, look at screenshots at three viewports plus reduced motion,
   and score with the critique. UX veto applies. Fix, then look once more.

## 6. Craft knowledge: the 15 criteria (`reference/craft/`)

These are 15 files, each covering the listed sub-topics as **decision rules with numbers**, not definitions.
Example: "a type scale ratio of 1.2 to 1.25 for product, 1.333 to 1.5 for editorial and cinematic. A display size
above 8vw needs tracking of −0.02 to −0.04em and line-height of 0.9 to 1.0."

01 fundamentals · 02 composition & grids (modular/column/baseline/hierarchical, thirds, golden ratio,
asymmetry, focal points, visual flow) · 03 color theory (HSV/OKLCH, harmonies, temperature, semantic systems,
material × light interaction, P3 vs sRGB) · 04 typography (classification, pairing, scale construction,
optical alignment, variable fonts, responsive type, expressive type) · 05 art direction (concept, moodboards,
constraints, reference interpretation, differentiation) · 06 interaction design (summary, links into ux/) ·
07 communication design (semiotics, iconography, infographics, image-text relations) · 08 brand
(positioning → identity system → digital expression) · 09 layout & information design · 10 motion
(12 principles applied to UI and 3D, timing/spacing tables, easing library, choreography, motion hierarchy)
· 11 3D & spatial (form, perspective, focal length, PBR, reflection/refraction, AO, procedural vs authored,
realism vs stylization) · 12 digital product (tokens, components, variants, design-to-code) · 13 photography
& image direction (framing, lighting setups, grading, sequencing, product photography) · 14 accessibility
& inclusion · 15 criticism & evaluation (critique method, audits, benchmarking, subjective vs objective).

## 7. Cinematic foundations (`reference/cinematic/`)

| File | Covers |
|---|---|
| `reference-sites.md` | Teardowns of the 9 reference sites (section 12), and an honest note on what one agent session can reach |
| `loading-screens.md` | Loaders as the first scene: real progress (asset manager), gated entry (hold or click to enter, which also unlocks audio), loader-to-hero morph without a cut |
| `camera-choreography.md` | Focal length per shot, dolly/truck/orbit/crane vocabulary, camera on splines, look-at damping, beats per scroll length |
| `scroll-physics.md` | Lenis settings, scrub vs toggle, pinning, snapping, velocity-driven effects, scroll-length budgeting, when scroll-jacking is legitimate and how to keep native semantics (keyboard, anchors, find-in-page) |
| `hover-physics.md` | Pointer-driven springs, magnetic targets, tilt, damped follow, touch equivalents |
| `materials-lighting.md` | PBR in practice, transmission/IOR/thickness/dispersion, clearcoat and sheen, HDRI choice, key/fill/rim angles, reflection-angle tuning, baked vs realtime light, tone mapping (AgX/ACES/Neutral) |
| `atmosphere.md` | Fog (linear, exp2, height fog), volumetric approximations, DOF, film grain, vignette, color grading LUTs, bloom used with restraint |
| `sound.md` | Trigger-based UI and scene sound, opt-in rules, mute state that persists, loudness, Web Audio vs Howler |
| `assets-pipeline.md` | Blender → glTF → gltf-transform (Draco/Meshopt, KTX2/Basis), texture budgets, LODs, instancing, baking AO and light |
| `composition-3d.md` | Fitting 3D objects into a cinematic frame: safe areas around text, horizon lines, scale cues, the object as focal point vs set dressing, color temperature continuity between DOM and WebGL |

These defer to the existing `r3f-*` and `threejs-*` skills for API depth when they are installed, and
stand alone when they are not.

## 8. Effects catalog (`reference/effects/`): one record each, 30 total

**Record template** (every file has every field): What it is · Seen at · Best for / never for ·
Earned when · Slop when · Stack · Recipe (working code, vanilla and R3F where they differ) · Choreography
numbers (durations, easing, stagger) · Budget (draw calls, texture MB, ms/frame target on a mid laptop)
· Fallback ladder · Reduced-motion behavior · Accessibility · Mobile and touch · How to verify ·
Common failures.

- **Site (10):** agentic build (cursor swarm draws the UI) · liquid cursor reveal (fluid sim mask,
  landonorris.com style) · particle disintegration (GPGPU points, hover scatter) · exploded view (watch
  layers on scroll, re-assembly) · 3D page flythrough (Chrome HTML-in-Canvas where flagged, with a CSS 3D
  fallback that works everywhere) · object click momentum (per-shape physics via Rapier) · 3D product
  flip · hyperspace tunnel · spiral gallery · drag to explore (inertia, bounds, rubber-banding).
- **Typography (4):** count-up (easing per direction, tabular figures, real final number in the DOM
  for screen readers) · particles to filled text · kinetic typography · shape morph from negative space.
- **Transitions (8):** natural fade · slide to top · vertical blinds · headline reveal (two blinds) ·
  next-section components rise · layered parallax · zoom-through · dynamic grid.
- **Components (8):** curved screens / wormhole gallery · filmstrip marquee (photos and logos, pause on
  hover and focus, reduced motion = static row) · saturn rings · bloom cards · big hero type · motion
  cues (scene-by-scene opening) · transitionless loader → landing (loader elements travel to their landing
  positions, FLIP-style) · path UI reveal (clip-path growth).

## 9. Styles (`reference/styles/`): 6 files

Minimalist · SaaS/product-led · Editorial · Brutalist/neo-brutalist · Glass & dark · E-commerce/catalog.
Each file covers: the look, tokens (radius, border, shadow, density, spacing scale), type pairings from
`fonts.json`, compatible palettes, layout grammar, motion register, the effects it pairs with and the
ones it must not use, its slop failure mode, and a reference site. The glass and dark style, for example,
ships the rule that makes it not-2022: one glass layer, a tinted neutral base, and no neon glow on text.

## 10. UX module (`reference/ux/`)

**10a. Knowledge base**: 10 domain files: user psychology, information architecture, interaction design,
usability, visual communication, responsive, accessibility, motion UX, content & microcopy, evaluation.
Each opens with its research question from the brief and contains **evidence records** in one fixed
format:

```
### UX-IA-004 · Persistent navigation earns its space when …
- Principle:            the underlying UX principle
- User problem:         what goes wrong without it
- Why it works:         psychological or practical reasoning
- Implementation:       recommended pattern, with code where useful
- Effective examples:   named, observed (e.g., linear.app sidebar, stripe.com docs nav)
- Mistakes / anti-patterns:
- When it does not apply:
- How to evaluate:      method + metric + pass threshold
- Sources:              NN/g article, WCAG SC number, HIG or M3 page, with URL
- Confidence:           established / emerging / practitioner consensus
```

The target is about 8 to 12 records per domain (~100 total), each at the depth the brief demands. Example:
not "keep nav simple", but how people recognize categories (card-sort mental models), how depth and
breadth affect findability, when persistent nav pays for its space, and how breadcrumbs and search
support wayfinding. `scripts build-index` parses these into `data/ux-evidence.json`, so search and
evaluation can cite record IDs.

**Sourcing rule:** a record ships only with a source I actually opened (NN/g, W3C WCAG 2.2, Apple HIG,
Material 3). Anything I cannot verify is marked `practitioner consensus` or left out. No invented
statistics.

**10b. Implementation framework** (`implementation.md`): the path guideline → pattern → component
contract → code → test. It covers state inventories (empty, loading, partial, error, success, offline),
feedback latency rules, form patterns, navigation patterns and the responsive input matrix
(mouse/touch/pen/keyboard/screen reader). It also has a **cinematic UX** section: how scroll-driven
storytelling keeps wayfinding (progress, chapters, skip, deep links), and how loaders, sound and custom
cursors stay out of the way of the task.

**10c. Evaluation framework** (`evaluation.md`): heuristic evaluation with severity 0 to 4, cognitive
walkthrough scripts, task-based tests (success, time, errors), 5-second and first-click tests, tree
tests for IA, SUS / UMUX-Lite for real users, and the automated checks the `audit` script runs. It
states which method answers which question, and what an agent can and cannot evaluate alone (agents
can run heuristic, walkthrough and automated checks; agents cannot replace tests with real users,
and the report says so).

**SaaS live references** (`ux/saas-teardowns.md`): linear.app, stripe.com, apple.com, figma.com and
wisprflow.ai, each observed for the specific UX patterns they get right, mapped to evidence record IDs.

## 11. Unslop module (`reference/unslop/` + `detect`)

- `earned-vs-reflex.md`: the core test. An effect is **earned** when all four hold: it serves the
  direction's signature or a UX job; it is crafted to its recipe's numbers; it has its fallback and
  reduced-motion tier; and it appears once per scene, not everywhere. Otherwise it is slop, even if it
  is beautiful in isolation.
- `catalog.md`: our own rules across the 10 categories plus **cinematic slop**: bloom on everything,
  chromatic aberration as default, a studio HDRI with no story, OrbitControls left on a hero, 40 MB
  uncompressed GLB, a loader longer than its content, an autoplaying sound, a custom cursor that lags
  the pointer, scroll-jacking with no progress or skip, a canvas that renders while offscreen, a
  shader-noise gradient blob as hero, particles for their own sake, a camera that moves without a beat,
  and DOM text that disappears into WebGL with no accessible copy.
  It also flags Claude's own default (cream + italic serif display + small-caps editorial labels).
- `fixes.md`: ordered passes. UX structure → spacing → color → type → copy → layout → details → imagery
  → motion → 3D. Structure comes first, because no visual pass can repair a broken task.
- `detect`: static rules over HTML/CSS/JSX/TSX/Vue/Svelte (regex + light parsing, zero deps). Browser
  rules come via `audit`, and review-tier rules are listed for the critique. Each finding carries its
  earned-exception: if `DIRECTION.md` names the pattern as the signature, it is reported as *declared*,
  not as slop.

## 12. Reference-site teardowns (live capture, 2026-12-08)

Method: headful Chrome (playwright-core), 1440×900. Frames at load, at +9 s, and at four wheel-scroll
depths, plus a probe of globals, fonts, canvases and the network requests for models, textures, audio
and video. Raw frames and JSON are in the session scratchpad and are re-run by `teardown` in phase 7.

**Honest limit of this pass:** six of the nine cinematic sites gate entry. Bricelab uses hold-to-enter,
why.zero uses draw-a-zero, Primland asks for audio or no audio, and Cartier, Primland and Stripe show
consent walls. So the scroll frames there show the gate, not the journey. The `teardown` script gets
an `--enter` step (hold / click / gesture) so the full journeys can be recorded in phase 7. Notes on
scroll feel below come from frames, not from driving the sites by hand.

| Site | Stack observed | Loader | Palette & type | Signature craft |
|---|---|---|---|---|
| **igloo.inc** | Three r165, Draco: *every element its own `.drc`* (mountain, igloo, cage, smoke trail, shattered ring, intro particles, blurry text) | A single tiny mono line on flat grey-blue | Monochrome glacier blue-grey (`#A0A5B1` base), mono HUD labels | Camera travels chapter to chapter: igloo on terrain → ice-crystal portfolio item with HUD callouts → shattered rings → glowing portal → point-cloud bust on turntable. Heavy fog does the atmosphere. Sound is a toggle, default off |
| **explore.ownprimland.com** | Nuxt + Lenis + Three r179, KTX2 per-tree textures, `birds-paths.glb` (animation on authored paths), `elevation.glb`, `ambient.mp3` | Brand mark + thin circular progress arc on forest green | Forest green / cream / white; *Petit Serif* wide-tracked caps + Centra + Inferi | Aerial terrain with drifting cloud cards. "Explore the map" vs "Start without audio" is the choice that unlocks sound |
| **cartier.com/intothewild** | Nuxt + Three r180, compressed GLBs (leopard, bird, jungle), **a sound per interaction**: hover, click, portal transition, music, animal calls | Number counter | Greyscale botanical illustration world with one full-color 3D leopard. Proprietary *Fancy Cut* at 168px | One photoreal animal on a desaturated set: color as the focal point |
| **oryzo.ai** (by Lusion) | Three r178 "modified by Lusion", native scroll (~56,000 px), product video | **The product drawn as vector construction** (bezier handles) on olive, then it becomes the real object | Olive / cork orange / espresso / cream; *Halyard Display* caps + *Literata* + *DM Mono* | Product flip and turn across dark stages, letter-by-letter blur-in of "Powered by AI", deadpan copy. Kinetic type serves a joke |
| **activetheory.net** | Draco + Basis/KTX2, **Cycles-baked lightmaps** (`*_CyclesBake_COMBINED.ktx2`), matcaps, env map | Radial HUD dial | Black → teal → violet; *NB Architekt* | Transmissive glass ring refracting the headline, glass screens playing work videos amid iridescent organic forms (the "curved screens" idea), particle dust in volumetric light |
| **lusion.co** | Three r158, `matcap.exr`, **sound per interaction** (hover, click, focus, page, glass_broken) + cinematic beds | "00%" giant counter + bar on black | Cool white `#F0F1FA` / ink / electric blue; *Aeonik* + IBM Plex Mono | Physics-driven cluster of 3D cross shapes in a framed canvas (click momentum), "Play reel" with the title split around the button, crosshair registration marks as grid signature |
| **why.zero.university** | Three r160 + Draco, `loader_hand.glb`, **~15 sound files keyed to stages and actions** (drag, whoosh, tunnel, glass-shatter, money-burn) | A gesture: *draw a zero* around a 3D hand | Deep green / mint marble; *Supply Sans* + *PP Supply Mono* | Loader as interaction. The gate teaches the site's idea before any copy does |
| **landonorris.com** | Webflow + jQuery + Lenis + Three r174 (studio OFF+BRAND), `helmet-21.glb`, **Poly Haven `studio_small_08` HDRI** at 1k, 20 canvases | 3D monogram on solid lime | Lime `#D2FF00` / olive-black `rgb(40,44,32)` / bone; *Brier* serif caps + *Mona Sans* variable, handwritten script overlay | Cursor-revealed helmet layer over the portrait (the liquid reveal), logo filmstrip, helmet 3D in the footer frame |
| **bricelab.dev** | Three r186, separate vegetation GLBs, no GSAP global | Big mono "29%" + lime bar on a HUD grid | Black / lime / cold white; *PP Supply Sans Ultralight* + Space Grotesk + Geist Mono | "Hold to enter the lab" (hold also unlocks audio), dark floor with spot pools and volumetric beam |

**SaaS live references**

| Site | Observed |
|---|---|
| **linear.app** | Near-black `#08090A`, **Inter Variable at weight 510, −1.4px tracking on 64px**, Berkeley Mono partner, no WebGL, the real product UI as hero, isometric line illustrations, changelog as proof |
| **stripe.com** | Next.js + Three r178, Söhne at **weight 300** for a 48px headline, the WebGL gradient, real stat row (135+, $1.9T, 99.999%, 200M+) |
| **apple.com** | No WebGL on the homepage: 3 videos, SF Pro Display/Text with optical sizes split by role, 600 weight at −0.374px. The cinematic feel comes from video and product photography, not 3D |
| **figma.com** | Custom variable *figmaSans* (face loaded at **320**, computed h1 weight 400), 64px, −1.25px, figmaMono partner, reduced-motion rules present |
| **wisprflow.ai** | GSAP 3.15, cream `rgb(255,255,235)` page, **EB Garamond 96px at −2.88px with italic** + Figtree + JetBrains Mono, reduced-motion rules present. This is a shipped, successful product using exactly the "Claude default" combination, which is why that rule asks for a declaration and does not ban the combination |

**What this changes in the skill (lessons, not imitation)**

1. **Hyperrealism is asset work.** Every photoreal site ships authored GLBs, KTX2 textures and often baked
   lightmaps (ActiveTheory bakes in Cycles). None is procedural geometry with a default HDRI. So `scene`
   leads with the asset plan, and the `budget` script checks compression and texture sizes.
2. **Loaders are scene one.** Every cinematic site turns the loader into its first idea: a construction
   drawing that becomes the product, a gesture, hold-to-enter, a monogram. "Spinner then fade" is slop.
3. **Sound is designed per interaction and always opt-in.** Four of nine ship per-action SFX. All gate
   audio behind a user gesture, and the gate doubles as the audio unlock.
4. **Gated entry is common, and it hurts UX unless it's done right.** The UX module gets a record on
   gates: skip path, keyboard equivalent for hold and draw, no content locked behind them for crawlers
   or screen readers.
5. **Palettes are narrow.** Most sites run one hue family plus one accent (igloo is monochrome, Lando is
   lime on olive, Cartier puts one colored leopard on grey). The 60/30/10 rule holds in what was measured.
6. **Type is almost always a commercial or proprietary face** (Söhne, Aeonik, Halyard, Brier,
   Supply, Fancy Cut). `fonts.json` lists free or affordable faces with similar voices and says which
   paid faces they stand in for.
7. **Slop rules must judge context.** Stripe's purple gradient is brand-owned. Linear's Inter is tuned
   and paired. Stripe's stat row is real. Pattern-only rules would flag all three, so every
   detector rule carries an earned or declared exception. Claudesign itself never picks Inter by default,
   which keeps your house rule.
8. **Big SaaS headlines are light, not bold.** Stripe uses 300, Figma 320 to 400 (variable face) and Linear 510 for headlines of
   48 to 64px, all with negative tracking. The "700 to 900 hero" is a template tell. `craft/04` encodes these numbers.
9. **Only 5 of 14 sites ship a `prefers-reduced-motion` rule in CSS** (Cartier, why.zero, Linear,
   Figma, Wispr Flow; recounted from the capture data during phase 4). JS-side checks aren't visible to this probe, so the true number may be higher. Claudesign
   holds a higher bar than its own references here, on purpose.

## 13. Scripts (`scripts/claudesign.mjs`)

| Verb | What it does | Deps |
|---|---|---|
| `search <q> [--domain]` | BM25 over effects, ux-evidence, palettes, fonts, slop rules | none |
| `detect <path>` | Static slop rules; JSON or pretty output; exit code for CI | none |
| `audit <url>` | Headful Chrome: contrast, target size, focus visibility, headings, CLS, long tasks, fps sample, WebGL `renderer.info` if exposed, reduced-motion run, content-hidden-at-rest, screenshots at 3 viewports | playwright-core |
| `palette <name> [--tokens css\|tailwind\|json]` | Prints roles, checks every text/background pair against WCAG and APCA, exports tokens | none |
| `teardown <url>` | The capture-and-probe run used to research this plan, productized | playwright-core |
| `budget` | Checks a GLB folder: triangles, texture sizes, compression, estimated GPU memory | none (reads glTF JSON) |
| `index` | Rebuilds `data/*.json` from the markdown sources and validates schemas | none |

These scripts do not install anything. If playwright-core is missing, they print the one-line install for a
scratch folder and exit.

## 14. Build order (phases), with files touched

1. **Scaffold**: manifests, `SKILL.md` router, `_template.md` files, `DIRECTION.md`/`EVALUATION.md`
   templates, CREDITS, LICENSE.
2. **Data that everything reads**: `palettes.json` (18 palettes, checked), `fonts.json`, `easings.json`,
   plus the `palette` script and its tests. Later recipes cite these values, so they come first.
3. **Craft and cinematic references**: 15 craft files and 10 cinematic files.
4. **UX module**: research pass over NN/g, WCAG 2.2, HIG, M3; write the 10 domain files, implementation
   and evaluation; build the index; the SaaS teardowns.
5. **Effects catalog**: 30 records, each with code that I run in a scratch page before it goes in.
6. **Unslop**: catalog, earned-vs-reflex, fixes, `detect` with rule tests.
7. **Scripts**: `audit`, `teardown`, `search`, `budget`, `index`.
8. **Templates and examples gallery**: the single-file cinematic starter, R3F pieces, and the effect demos.
9. **Self-review**: run `/claudesign build` on two test briefs (one cinematic, one SaaS), evaluate
   both with the skill's own `evaluate`, screenshot them, and fix what the skill missed in the skill
   itself, not only in the output.
10. **README and launch**: install for Claude Code / Codex / Cursor / Gemini, a GIF per effect from the
    gallery, and contribution rules for new effect and evidence records.

Each phase ends in a commit. Phases 4 and 5 are the largest, at roughly half the total work.

## 15. Risks and the humility contract

- **Hyperrealism is mostly assets, not code.** igloo.inc, Cartier and Primland look the way they do
  because of authored models, baked lighting, HDRIs, photogrammetry and sound design by teams over
  months. An agent with only code can reach strong art direction, choreography, procedural scenes and
  correct PBR. It cannot reach authored-asset realism without assets. The skill says this up front.
  It tells the agent how to brief, source (CC0 HDRIs and textures, licensed models) or generate assets,
  and it never presents a procedural stand-in as the finished look.
- **Chrome's HTML-in-Canvas API.** Secondary sources say it shipped in Chrome 157 (stable on
  2026-11-03) after an origin trial that started in 148. They also say elements passed to
  `drawElementImage()` now need a `drawable` attribute, and that Firefox and Safari have no support.
  I have not yet seen the primary chromestatus entry. The flythrough recipe is therefore Chromium-first
  with a CSS 3D fallback that works everywhere, and phase 5 confirms the API against chromestatus first.
- **Citations.** The UX database is only as good as its sources. Phase 4 needs real fetching of
  each source, and that is the slowest phase.
- **Context cost.** `SKILL.md` stays thin, and every deep file is loaded only by the command that needs it.
- **Verification on this machine.** The in-app browser pane reports `document.hidden`, which stalls WebGL.
  Headful Chrome via playwright-core works (it ran the research captures). `audit` uses that path.
- **Overlap with installed skills.** When `impeccable`, `r3f-*` or `gsap-*` are present, Claudesign defers
  to them for API depth instead of duplicating them. It must still stand alone for users who have none
  of them.

## 16. Defaults I will use unless you say otherwise

- **License:** MIT (most permissive, matches ui-ux-pro-max; easiest to adopt).
- **Script runtime:** Node ≥18, because the audience is frontend engineers. Only `audit` and `teardown` need
  `playwright-core`, installed on demand into a scratch folder.
- **Inter:** never chosen by Claudesign. The detector flags it as a reflex unless `DIRECTION.md` declares it.
- **Examples gallery:** one demo per effect, built as single-file HTML so each also works as a Claude
  Artifact and as a GIF source for the README. This is the part that makes the repo spread, so it is
  in scope, but last.
- **Commits:** one per phase on `main` in this repo. No push until you say so.
