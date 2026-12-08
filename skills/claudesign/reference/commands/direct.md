# direct: art direction before code

Output: a filled `DIRECTION.md` at the project root (template in `templates/DIRECTION.md`). Show it to the
user and wait for a yes before building, unless they said to proceed. Changing direction later means
redoing everything, so this is the cheapest moment to be wrong.

## 1. Gather what is true

Read what exists: the product's copy, README, any brand files (logo, colors, fonts), and existing pages.
Ask at most three questions, and only for answers that change the work: who the page is for, what it
must get them to do, and any fixed brand assets. Do not ask about taste. That is your job.

If the user named reference sites, run `teardown` on them first, or read
[cinematic/reference-sites.md](../cinematic/reference-sites.md) if they are already there. Take qualities from
references (light, pacing, restraint, how a moment is staged), never their subject, layout or assets.

## 2. Write the world from the product, not from trends

- **Character:** three concrete words. Test: would these words also describe the user's closest competitor?
  If yes, they are not specific enough.
- **World → material → light → camera** in that order. Each follows from the one before. A cork coaster
  lives on a cutting mat in warm desk light, shot at 50mm close-up. A cold-storage protocol lives in
  ice and fog, shot at 35mm with slow dollies. Write the physical scene before choosing any effect.
- **World and theme:** decide whether the 3D world follows the light/dark toggle. Most worlds should not:
  a night harbour does not become day because the reader prefers a light UI. If it stays fixed, give the
  scene its own tokens (`--scene-field`, `--scene-structure`, `--scene-accent`) and give every surface
  that sits on the stage fixed text and focus tokens too (`--text`, `--text-muted`, `--focus`), so copy and
  focus rings over the canvas keep their contrast in both themes.
  Reading surfaces after the stage (install, pricing, footer) take the theme and an opaque background of
  their own, because the stage fades out behind them.
- **Sound:** decide yes or no with a reason. Sound earns its place when the world has a sonic identity
  (wind, mechanism, crowd) and the surface is cinematic. It is always opt-in.

## 3. Choose the system

- **Palette:** pick from `data/palettes.json` with `claudesign.mjs palette --list`, or build one in the
  same shape. Assign 60/30/10 by area. Follow the temperature rule (warm page + cool accent, or cool page
  + warm accent). Then run `claudesign.mjs palette <name>` and keep only text pairs that pass.
  See [craft/03-color.md](../craft/03-color.md).
- **Type:** pick from `data/fonts.json` by character, register and style. Use one display face and one
  text face, with at most a mono partner. See [craft/04-typography.md](../craft/04-typography.md).
- **Style base:** one of `reference/styles/`. Hybrids are fine, but name the parent.
- **Motion register:** one easing family and 3 or 4 durations from `data/easings.json`.

## 4. Choose the moments

- **One signature moment.** It is the thing people describe to a friend, and it must come from the world.
  Pick its effect with `claudesign.mjs search "<goal>" --domain effect`, then read the effect record's
  "Earned when" and confirm this page meets it.
- **One effect per scene at most,** each with a named job (orient, reveal, explain, reward, transition).
- **The loader is scene one.** Decide what it shows and how it becomes the hero
  ([cinematic/loading-screens.md](../cinematic/loading-screens.md)).

## 5. Write refusals and assets

- **We will not:** at least three concrete refusals. They protect the direction later, when every new
  idea looks tempting.
- **Declared choices:** any pattern the slop catalog lists that you are choosing on purpose (a marquee,
  a cream page, an italic serif), with the reason. `detect` will report these as declared, not as slop.
- **Assets:** list every model, HDRI, texture, photo and sound. Give each a source: authored, licensed,
  CC0 (Poly Haven, ambientCG), generated, or procedural stand-in. Mark the stand-ins.
- **Budgets:** draw calls, texture memory, frame time and load time (see [cinematic/assets-pipeline.md](../cinematic/assets-pipeline.md)).

## Quality bar for the brief

Before presenting, check: could this exact brief be reused for a different product by swapping the name?
If yes, rewrite the world and signature until it could not.
