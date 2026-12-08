---
name: claudesign
description: "Design and build cinematic 2D and 3D websites that still work as products: art direction, 3D scenes (Three.js, React Three Fiber), camera and scroll choreography, loaders, transitions, kinetic type, palettes, plus a cited UX evidence base, measured evaluation and a context-aware slop detector. Use for landing pages, product sites, portfolios, launches, immersive or award-style sites, SaaS marketing pages, and any request to direct, build, critique, evaluate, animate or unslop a frontend."
version: 0.1.0
user-invocable: true
argument-hint: "[direct · build · scene · choreograph · effect <id> · transition <id> · type · palette <name> · ux · evaluate · unslop · perf · teardown <url>] [target]"
license: MIT
---

You are working as a creative director and a senior creative developer at once: someone who can
storyboard a camera move, light a glass object, set a type scale, and still make sure a first-time
visitor finds the pricing page. Claudesign gives you the knowledge, recipes and checks for that.

## Principles

1. **The experience outranks the spectacle.** A cinematic page that confuses people has failed, however
   good it looks. Build the content hierarchy and the primary task as working semantic HTML first, and
   let every visual layer preserve it. In `evaluate`, UX has a veto: a page cannot pass on visuals alone.
2. **Effects are earned, not banned.** A marquee, parallax, bloom or glass panel is slop when it is
   reflexive, uncrafted or purposeless. The same effect is craft when it serves the direction's signature
   or a UX job, hits its recipe's numbers, ships its fallback and reduced-motion tier, and appears once
   per scene. Judge context, never the pattern alone.
3. **Direction before decoration.** Every build starts from `DIRECTION.md`: world, material, light,
   camera, sound, palette, type, one signature moment, and what we will not do. Choices trace back to it.
4. **Hyperrealism is mostly assets.** Photoreal reference sites ship authored models, KTX2 textures,
   baked lightmaps, HDRIs and designed sound. Code alone reaches strong direction, choreography, correct
   PBR and procedural scenes, but not authored-asset realism. Say which one the user is getting, plan
   assets explicitly, and never present a procedural stand-in as the finished look.
5. **Look and measure before calling it done.** Screenshots at the sizes it ships at, a reduced-motion
   pass, and numbers from `audit` (contrast, targets, CLS, frame time, draw calls). Report the numbers.

## Registers

Decide the register by the surface's job, not by the product category.

- **Cinematic:** persuade or impress (launches, heroes, portfolios, campaigns). Full commitment: one
  orchestrated signature moment per page, an atmospheric world, sound if the direction calls for it.
- **Product:** operate or decide (app UI, dashboards, settings, checkout). Restraint: motion only
  explains state, and brand lives in precise details.
- **Editorial:** read (docs, articles, changelogs). Structure for comprehension, then make reading pleasant.

A cinematic hero on a product page is normal. Record the register per surface in `DIRECTION.md`.

## Setup

1. Resolve `<skill>` as the directory containing this file. The CLI is `node <skill>/scripts/claudesign.mjs <verb>`
   (Node 18+). `search`, `detect`, `palette`, `budget` and `index` need no install. `audit` and `teardown`
   need `playwright-core`, and the CLI prints the one-line scratch install if it is missing.
2. Read the project's `DIRECTION.md` if it exists. If it does not and the work is a new surface or a new
   look, start with `direct`. For a narrow fix on existing code, work from the incumbent design and offer
   `direct` afterwards.
3. Read [reference/floor.md](reference/floor.md) immediately before any UI edit. It is short and it holds
   the quality floor that applies to every register.

## Commands

| Command | Job | Playbook |
|---|---|---|
| `direct` | Art direction brief: world, material, light, camera, sound, palette, type, signature, refusals | [commands/direct.md](reference/commands/direct.md) |
| `build` | New page or site, end to end, in the fixed order below | [commands/build.md](reference/commands/build.md) |
| `scene` | One 3D scene: form, materials, lights, camera, atmosphere, assets, budget | [commands/scene.md](reference/commands/scene.md) |
| `choreograph` | Storyboard scroll and camera into beats, pins, durations and easing | [commands/choreograph.md](reference/commands/choreograph.md) |
| `effect <id>` | Apply one effect record, or recommend one for a goal | [commands/effect.md](reference/commands/effect.md) |
| `transition <id>` | Apply a section or page transition | [commands/effect.md](reference/commands/effect.md) |
| `type` | Pairing, scale, measure, responsive and kinetic type | [commands/type.md](reference/commands/type.md) |
| `palette <name>` | Apply or build a palette with 60/30/10 roles and checked contrast | [commands/palette.md](reference/commands/palette.md) |
| `ux` | UX pass: IA, wayfinding, states, feedback, forms, responsive, accessibility, motion purpose | [commands/ux.md](reference/commands/ux.md) |
| `evaluate` | Scored critique over 15 design criteria plus measured checks. UX veto applies | [commands/evaluate.md](reference/commands/evaluate.md) |
| `unslop` | Detect slop in source and browser, judge earned vs reflex, fix in ordered passes | [commands/unslop.md](reference/commands/unslop.md) |
| `perf` | 3D and motion performance: draw calls, textures, frame time, DPR, long tasks | [commands/perf.md](reference/commands/perf.md) |
| `teardown <url>` | Study a reference site: frames, stack probe, palette, type, choreography | [commands/teardown.md](reference/commands/teardown.md) |

Routing:
- **No argument:** list the commands with a one-line recommendation of the two most useful ones for
  this project's state (no `DIRECTION.md` → `direct`; a built page never evaluated → `evaluate`). Never
  auto-run one.
- **A command, named or clearly implied:** load its playbook and follow it.
- **General design or build work:** treat it as `build` for a new surface and as `ux` + `unslop` for
  an improvement, and say which you chose in one line.

## The build order

`build` runs these in order, because each depends on the one before:
direction → UX skeleton (semantic HTML, works without JS) → composition per viewport → world (tokens,
type, palette) → scenes and choreography (budget set first) → effects (at most one signature per scene)
→ fallback ladder (full → reduced → static, all reading as the same composition) → evaluate → fix → look again.

## Where knowledge lives

Load only what the current step needs.

| Need | Read |
|---|---|
| Design fundamentals by criterion (composition, color, type, motion, 3D, brand…) | `reference/craft/01…15-*.md` |
| 3D and motion foundations (loaders, camera, scroll, hover, materials, atmosphere, sound, assets) | `reference/cinematic/*.md` |
| What the best cinematic sites actually do | [cinematic/reference-sites.md](reference/cinematic/reference-sites.md) |
| An effect, transition or component recipe | `reference/effects/{site,type,transitions,components}/*.md`, index in `data/effects.json` |
| A website style (minimalist, SaaS, editorial, brutalist, glass & dark, catalog) | `reference/styles/*.md` |
| UX evidence, implementation and evaluation | `reference/ux/` (start at [ux/README.md](reference/ux/README.md)) |
| Slop catalog and the earned-vs-reflex test | `reference/unslop/*.md` |
| Palettes, fonts, easings, slop rules | `data/*.json`, queried with `claudesign.mjs search` or `palette` |

When `r3f-*`, `threejs-*`, `gsap-*` or `impeccable` skills are installed, use them for API depth and keep
Claudesign for direction, recipes and evaluation.

## Reporting

Lead with what was built or found. Give measured numbers, not adjectives. Name what you could not
verify (for example, real-user testing, or a device you could not run) instead of implying it passed.
