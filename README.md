# Claudesign

An agent skill for frontend engineers who build cinematic 2D and 3D websites that still work as products.

Claudesign gives a coding agent what a creative director and a senior creative developer bring to a
project: an art-direction brief before any code, 30 effect recipes that were each run in a browser before
they were written down, 88 UX evidence records with their sources, a measured `audit`, and a slop
detector that judges an effect by its context instead of banning it.

<table>
<tr>
<td><img src="examples/gifs/exploded-view.gif" alt="Exploded view: a product separates into its parts as the page scrolls"></td>
<td><img src="examples/gifs/hyperspace-tunnel.gif" alt="Hyperspace tunnel: a jump between two chapters through streaking stars"></td>
<td><img src="examples/gifs/liquid-cursor-reveal.gif" alt="Liquid cursor reveal: the pointer uncovers a second state of the hero"></td>
</tr>
<tr>
<td><img src="examples/gifs/agentic-build.gif" alt="Agentic build: cursors assemble a dashboard while you watch"></td>
<td><img src="examples/gifs/page-flythrough.gif" alt="Page flythrough: the camera flies between chapters laid out in 3D"></td>
<td><img src="examples/gifs/kinetic-typography.gif" alt="Kinetic typography: a display headline sets itself in motion"></td>
</tr>
</table>

Every clip above is a demo in [`examples/`](examples/index.html). Each demo has light and dark themes,
keyboard access and a reduced-motion tier, and its recipe gives the full fallback ladder.

## What it does

- **Directs before it builds.** `direct` writes a `DIRECTION.md`: the world, material, light and camera,
  a palette with 60/30/10 roles, a type pairing, one signature moment, and what the page will not do.
  Every later choice traces back to it.
- **Builds in a fixed order.** Semantic HTML that works without JavaScript comes first, then the world,
  the scenes and the effects, then a fallback ladder (full, reduced, static) where every tier reads as
  the same composition.
- **Measures instead of asserting.** `audit` drives your installed Chrome at 1440, 834 and 390 and with
  reduced motion. It reports contrast (including text over a canvas), targets, focus visibility and
  focus ring contrast, CLS, LCP, long tasks, WebGL draw calls, rendering while offscreen, content that
  never appears, reflow at 320px and console errors. Add `--scroll` to measure frame time while scrolling.
- **Lets UX veto the visuals.** `evaluate` scores 10 UX questions (40 points) before 15 design criteria
  (60 points). A P0 UX failure fails the page, however good it looks.
- **Unslops by context.** A marquee, a glass panel or a cream page is slop when it is a reflex, and craft
  when it serves the direction. `detect` reads your `DIRECTION.md`, so a declared choice is reported as
  declared rather than flagged.
- **Says what it cannot do.** Photoreal sites are mostly authored assets: models, textures, baked light,
  HDRIs and sound. Code alone reaches strong direction, choreography and correct PBR, so Claudesign says
  which one you are getting, plans the assets, and labels procedural stand-ins as stand-ins.

## Install

**Claude Code** installs Claudesign as a plugin from this repository's marketplace:

```bash
claude plugin marketplace add lockin2026jayden-arch/claudesign
claude plugin install claudesign@claudesign
```

From a local checkout, run `claude plugin marketplace add "$PWD"` in its root instead. See the
[Claude Code marketplace guide](https://code.claude.com/docs/en/plugins/create-marketplace).

For the other agents, get a copy of the repository first:

```bash
git clone https://github.com/lockin2026jayden-arch/claudesign && cd claudesign
```

**Codex, Cursor and Gemini CLI** load the same skill. Copy the entire
[`skills/claudesign/`](skills/claudesign/) folder to one of these locations. Project paths are relative
to the project where you want to use the skill.

| Agent | User-wide | One project |
|---|---|---|
| Codex | `~/.agents/skills/claudesign` | `.agents/skills/claudesign` |
| Cursor | `~/.cursor/skills/claudesign` | `.cursor/skills/claudesign` |
| Gemini CLI | `~/.gemini/skills/claudesign` | `.gemini/skills/claudesign` |
| Claude Code, without the plugin | `~/.claude/skills/claudesign` | `.claude/skills/claudesign` |

For example, to install for all your Codex projects:

```bash
mkdir -p ~/.agents/skills
cp -R skills/claudesign ~/.agents/skills/
```

See [Codex skill discovery](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)
and [Gemini CLI skill discovery](https://geminicli.com/docs/cli/tutorials/skills-getting-started/#verify-discovery).

The scripts need Node 18 or later. The `audit` and `teardown` commands also need `playwright-core` and
an installed copy of Chrome. The CLI prints the install command when Playwright is missing.

## Use it

Ask your agent to use Claudesign and name the command you want. For the Claude Code plugin, use the
namespaced slash command, as in these examples.

```
/claudesign:claudesign direct a launch page for our open-source tide library
/claudesign:claudesign build
/claudesign:claudesign effect exploded-view
/claudesign:claudesign evaluate http://localhost:3000
/claudesign:claudesign unslop src/
```

| Command | What it does |
|---|---|
| `direct` | The art-direction brief, written to `DIRECTION.md` |
| `build` | A page end to end: direction, UX skeleton, world, scenes, effects, fallbacks, evaluation |
| `scene` | One 3D scene: form, materials, light, camera, atmosphere, assets, budget |
| `choreograph` | Scroll and camera beats, pins, durations and easing |
| `effect <id>`, `transition <id>` | Apply a recipe, or recommend one for a goal |
| `type`, `palette <name>` | Type system; palette with roles and checked contrast |
| `ux` | IA, wayfinding, states, forms, responsive, accessibility, motion purpose |
| `evaluate` | Measured, scored critique, with the UX veto |
| `unslop` | Detect, judge earned versus reflex, fix in ordered passes |
| `perf` | Draw calls, textures, frame time, DPR, long tasks |
| `teardown <url>` | Study a reference site: frames, stack, palette, type, choreography |

### The CLI

Run the CLI directly with Node. These examples use paths from the repository root.

```bash
node skills/claudesign/scripts/claudesign.mjs palette glacier-navy-lemon --tokens css
```

```bash
node skills/claudesign/scripts/claudesign.mjs search "reveal a product's inside on scroll" --domain effect
```

```bash
node skills/claudesign/scripts/claudesign.mjs detect src/
```

```bash
node skills/claudesign/scripts/claudesign.mjs audit http://localhost:3000 --scroll
```

`detect` exits non-zero on errors, so it can run in CI. `budget` checks GLB, glTF and texture files
against the 3D budgets. Run `npm run index` from the full repository to rebuild the catalog and
validate its demo paths.

## What is inside

| | |
|---|---|
| 30 effects | 10 site, 4 type, 8 transition and 8 component recipes, each with a tested demo, fallback ladder and reduced-motion tier |
| 88 UX records | Over 10 domains, from Nielsen Norman Group, WCAG 2.2, Apple HIG and Material 3, each citing the pages it was written from |
| 82 slop rules | 54 static, 11 measured in the browser, 17 for review, each with a fix; 39 can be declared on purpose in `DIRECTION.md` |
| 15 design criteria | Fundamentals to criticism, as working knowledge with an "Evaluate" checklist each |
| 10 cinematic references | Loaders, camera, scroll, hover physics, materials and light, atmosphere, sound, assets, 3D composition, reference sites |
| 6 styles | Minimalist, SaaS, editorial, brutalist, glass and dark, catalog |
| 18 palettes, 24 type pairings | Palettes with 60/30/10 roles, checked text, muted and focus colours; pairings over 49 families |
| 2 templates | A single-file cinematic page (three.js, GSAP, Lenis) and React Three Fiber pieces for the Next.js App Router |

## The effects

| Family | Effect | Best for | See it |
|---|---|---|---|
| Site | **Agentic build** | Products whose real value is agents or multiplayer work | [GIF](examples/gifs/agentic-build.gif) · [demo](examples/site/agentic-build.html) · [recipe](skills/claudesign/reference/effects/site/agentic-build.md) |
| Site | **Click momentum** | Studios, creative tools, and brands whose identity is play and craft | [GIF](examples/gifs/click-momentum.gif) · [demo](examples/site/click-momentum.html) · [recipe](skills/claudesign/reference/effects/site/click-momentum.md) |
| Site | **Drag to explore** | Archives and moodboards where wandering is the experience | [GIF](examples/gifs/drag-to-explore.gif) · [demo](examples/site/drag-to-explore.html) · [recipe](skills/claudesign/reference/effects/site/drag-to-explore.md) |
| Site | **Exploded view** | Physical products whose inside is the selling point | [GIF](examples/gifs/exploded-view.gif) · [demo](examples/site/exploded-view.html) · [recipe](skills/claudesign/reference/effects/site/exploded-view.md) |
| Site | **Hyperspace tunnel** | One or two moments in a story about distance, speed or scale | [GIF](examples/gifs/hyperspace-tunnel.gif) · [demo](examples/site/hyperspace-tunnel.html) · [recipe](skills/claudesign/reference/effects/site/hyperspace-tunnel.md) |
| Site | **Liquid cursor reveal** | A hero that has two true states of one subject | [GIF](examples/gifs/liquid-cursor-reveal.gif) · [demo](examples/site/liquid-cursor-reveal.html) · [recipe](skills/claudesign/reference/effects/site/liquid-cursor-reveal.md) |
| Site | **3D page flythrough** | Short, linear stories of 3 to 6 chapters | [GIF](examples/gifs/page-flythrough.gif) · [demo](examples/site/page-flythrough.html) · [recipe](skills/claudesign/reference/effects/site/page-flythrough.md) |
| Site | **Particle disintegration** | A hero object whose story is change or transformation: matter into data | [GIF](examples/gifs/particle-disintegration.gif) · [demo](examples/site/particle-disintegration.html) · [recipe](skills/claudesign/reference/effects/site/particle-disintegration.md) |
| Site | **Product flip** | Objects with two meaningful faces | [GIF](examples/gifs/product-flip.gif) · [demo](examples/site/product-flip.html) · [recipe](skills/claudesign/reference/effects/site/product-flip.md) |
| Site | **Spiral gallery** | Portfolios and collections of 8 to 20 items | [GIF](examples/gifs/spiral-gallery.gif) · [demo](examples/site/spiral-gallery.html) · [recipe](skills/claudesign/reference/effects/site/spiral-gallery.md) |
| Type | **Count-up** | Two to four headline figures that are real, sourced and worth a pause | [GIF](examples/gifs/count-up.gif) · [demo](examples/type/count-up.html) · [recipe](skills/claudesign/reference/effects/type/count-up.md) |
| Type | **Kinetic typography** | One or two display headlines per page | [GIF](examples/gifs/kinetic-typography.gif) · [demo](examples/type/kinetic-typography.html) · [recipe](skills/claudesign/reference/effects/type/kinetic-typography.md) |
| Type | **Particles to filled text** | One short display word in a hero | [GIF](examples/gifs/particles-to-text.gif) · [demo](examples/type/particles-to-text.html) · [recipe](skills/claudesign/reference/effects/type/particles-to-text.md) |
| Type | **Shape morph from negative space** | One transition into a key scene | [GIF](examples/gifs/shape-morph.gif) · [demo](examples/type/shape-morph.html) · [recipe](skills/claudesign/reference/effects/type/shape-morph.md) |
| Transition | **Next-section components rise** | Marking where a new section begins on marketing pages | [GIF](examples/gifs/components-rise.gif) · [demo](examples/transitions/components-rise.html) · [recipe](skills/claudesign/reference/effects/transitions/components-rise.md) |
| Transition | **Dynamic grid** | Filterable portfolios, catalogs and galleries | [GIF](examples/gifs/dynamic-grid.gif) · [demo](examples/transitions/dynamic-grid.html) · [recipe](skills/claudesign/reference/effects/transitions/dynamic-grid.md) |
| Transition | **Headline reveal (two blinds)** | One or two display headlines that open a section of an editorial or brand page | [GIF](examples/gifs/headline-reveal.gif) · [demo](examples/transitions/headline-reveal.html) · [recipe](skills/claudesign/reference/effects/transitions/headline-reveal.md) |
| Transition | **Layered parallax** | One scene that represents a place | [GIF](examples/gifs/layered-parallax.gif) · [demo](examples/transitions/layered-parallax.html) · [recipe](skills/claudesign/reference/effects/transitions/layered-parallax.md) |
| Transition | **Natural fade** | Changes of mood inside one story | [GIF](examples/gifs/natural-fade.gif) · [demo](examples/transitions/natural-fade.html) · [recipe](skills/claudesign/reference/effects/transitions/natural-fade.md) |
| Transition | **Slide to top** | A sequence of equal steps | [GIF](examples/gifs/slide-to-top.gif) · [demo](examples/transitions/slide-to-top.html) · [recipe](skills/claudesign/reference/effects/transitions/slide-to-top.md) |
| Transition | **Vertical blinds** | Small sites with a few distinct pages | [GIF](examples/gifs/vertical-blinds.gif) · [demo](examples/transitions/vertical-blinds.html) · [recipe](skills/claudesign/reference/effects/transitions/vertical-blinds.md) |
| Transition | **Zoom-through** | Entering the main scene of a story | [GIF](examples/gifs/zoom-through.gif) · [demo](examples/transitions/zoom-through.html) · [recipe](skills/claudesign/reference/effects/transitions/zoom-through.md) |
| Component | **Big hero type** | Studios, people, products and events with a short, distinctive name | [GIF](examples/gifs/big-hero-type.gif) · [demo](examples/components/big-hero-type.html) · [recipe](skills/claudesign/reference/effects/components/big-hero-type.md) |
| Component | **Bloom cards** | Three to six peer choices | [GIF](examples/gifs/bloom-cards.gif) · [demo](examples/components/bloom-cards.html) · [recipe](skills/claudesign/reference/effects/components/bloom-cards.md) |
| Component | **Curved screens** | A studio or portfolio showing 6 to 14 pieces of work as moving images | [GIF](examples/gifs/curved-screens.gif) · [demo](examples/components/curved-screens.html) · [recipe](skills/claudesign/reference/effects/components/curved-screens.md) |
| Component | **Filmstrip marquee** | Partner logos, press marks | [GIF](examples/gifs/filmstrip-marquee.gif) · [demo](examples/components/filmstrip-marquee.html) · [recipe](skills/claudesign/reference/effects/components/filmstrip-marquee.md) |
| Component | **Loader to landing** | Sites with real assets to load | [GIF](examples/gifs/loader-to-landing.gif) · [demo](examples/components/loader-to-landing.html) · [recipe](skills/claudesign/reference/effects/components/loader-to-landing.md) |
| Component | **Motion cues** | A pinned story of 3 to 5 steps | [GIF](examples/gifs/motion-cues.gif) · [demo](examples/components/motion-cues.html) · [recipe](skills/claudesign/reference/effects/components/motion-cues.md) |
| Component | **Path UI reveal** | Product anatomy, a feature map on a screenshot, labelled diagrams | [GIF](examples/gifs/path-reveal.gif) · [demo](examples/components/path-reveal.html) · [recipe](skills/claudesign/reference/effects/components/path-reveal.md) |
| Component | **Saturn rings** | Integrations, a tech stack | [GIF](examples/gifs/saturn-rings.gif) · [demo](examples/components/saturn-rings.html) · [recipe](skills/claudesign/reference/effects/components/saturn-rings.md) |

## Proof it works on itself

Two fictional briefs were built with the skill and scored with its own `evaluate`, in
[`research/self-review/`](research/self-review): a cinematic launch page (design 41/60, UX 29/40) and a
restrained SaaS page (design 43/60, UX 34/40). Both passed with fixes. The gaps they exposed (focus rings
the palette had not checked, a loader that covered readable copy, a fixed canvas the audit misjudged)
were fixed in the skill, not only in the pages. Both reviews list what they could not verify: real
users, screen readers and real devices.

## Development

```bash
npm test
```

```bash
npm run check
```

The private npm package provides development scripts. The browser test runs when `playwright-core`
is found. To use a separate install, set `CLAUDESIGN_PLAYWRIGHT` to the directory that contains its
`node_modules`. `npm run thumbs` and `npm run gifs` regenerate the gallery media from the live demos
using Playwright, Chrome and ffmpeg. See [CONTRIBUTING.md](CONTRIBUTING.md) for adding effects, UX
records and slop rules.

## Credits and license

The structure was shaped by impeccable, ui-ux-pro-max and unslop; the text, rules, data and code are
original. See [CREDITS.md](CREDITS.md). MIT licensed, see [LICENSE](LICENSE).
