# Contributing

Thank you for helping. Claudesign is only as good as the evidence and the tested code behind it, so every
contribution follows two rules:

1. **Nothing goes in untested.** Effect code is run in a real browser before its record is written. A
   detector rule ships with a fixture that triggers it.
2. **Nothing goes in invented.** No made-up statistics, users, sites or sources. A UX record cites only
   pages you opened while writing it. A "Seen at" line names something you observed, or says it was not
   observed.

## Setup

Use Node 18 or later and run these commands from the root of your Claudesign checkout.

```bash
npm test
npm run check
```

The browser audit test needs `playwright-core` and an installed copy of Chrome. Run
`node skills/claudesign/scripts/claudesign.mjs audit` for the Playwright install command. Set
`CLAUDESIGN_PLAYWRIGHT` to the directory containing its `node_modules` if you keep it elsewhere.
`npm run check` verifies that the generated indexes and slop catalog are current.

## Adding an effect

1. **Build the demo first:** `examples/<family>/<id>.html`, a single file that uses `examples/_shared/demo.css`
   for tokens, with light and dark themes, keyboard access and a reduced-motion tier. Families are
   `site`, `type`, `transitions` and `components`.
2. **Run it** in headful Chrome at 1440, 834 and 390, and with reduced motion. Then audit it:
   ```bash
   node skills/claudesign/scripts/claudesign.mjs audit examples/<family>/<id>.html --scroll
   ```
   Fix every finding, or explain in the record why it does not apply.
3. **Write the record** from [`reference/effects/_template.md`](skills/claudesign/reference/effects/_template.md),
   copying the recipe from the demo you ran. Fill in "Earned when" and "Slop when" honestly: they are what
   `effect` and `unslop` use to decide whether the effect belongs on a page.
4. **Index it and make its media:**
   ```bash
   npm run index
   ```
   ```bash
   npm run thumbs -- <id>
   ```
   ```bash
   npm run gifs -- <id>
   ```
   The media commands need Playwright, Chrome and ffmpeg. Add the demo, thumbnail and recipe link to
   `examples/index.html` and add the effect with its GIF, demo and recipe links to `README.md`.
   `tests/gallery.test.mjs` checks the gallery links and thumbnails. Keep thumbnails under 40 KB
   and aim for 450 KB per GIF.

## Adding a UX evidence record

Records live in `skills/claudesign/reference/ux/knowledge/NN-<domain>.md`, in the fixed format described in
[`reference/ux/README.md`](skills/claudesign/reference/ux/README.md): principle, user problem, why it works,
implementation, examples, mistakes, when it does not apply, how to evaluate, sources and confidence.

- IDs are permanent. Add the next number in the domain, and never reuse or renumber an ID, because
  playbooks, rules and evaluations cite them.
- Mark confidence honestly: **established** (a standard or repeated research), **emerging**, or
  **practitioner consensus** (reasoned practice without a primary source).
- Quote numbers with their context: who measured what, and when.
- Run `npm run index` to rebuild `skills/claudesign/data/ux-evidence.json`, then `npm run check`.

## Adding or changing a slop rule

Rules live in `skills/claudesign/data/slop-rules.json`. Each one has an id, category, tier (`static`,
`browser` or `review`), severity, a fix and the UX records it rests on.

- **Static rules** need a matcher in `skills/claudesign/scripts/lib/detect.mjs`, a trigger in the slop fixture site
  (`tests/fixtures/slop/`), and an expectation in `tests/detect.test.mjs`, including a declared or earned
  use that must not fire it.
- **Browser rules** need a case in `tests/fixtures/audit/bad.html`. The audit test fails until every
  browser rule fires on that fixture.
- A rule judges context, not a pattern alone. If a reasonable direction could choose the pattern on
  purpose, give the rule a `declare` phrase so `DIRECTION.md` can declare it.
- Run `npm run index` to regenerate `skills/claudesign/reference/unslop/catalog.md`.

## Palettes and fonts

- A palette is three colours with 60/30/10 roles and a temperature. Use
  `node skills/claudesign/scripts/claudesign.mjs palette <id>` to check for passing text pairs, a
  distinct muted tone and a focus colour with at least 3:1 on the field.
- A font family needs its source, license and character. A pairing names display, text and an optional
  mono, with the registers and styles it suits. Never add Inter, Roboto or a bare system stack as a
  default: the detector treats them as a reflex.

## Writing style

Short, plain sentences. No em or en dashes in prose: write ranges as "44 to 48". Label anything that is
a placeholder or an example. Lead with the rule, then the reason.

## Pull requests

- [ ] `npm test` passes
- [ ] `npm run check` passes
- [ ] Anything visual was audited and looked at in screenshots at 1440, 834, 390 and with reduced motion
- [ ] New claims cite a source you opened, or say they were not observed
- [ ] `CHANGELOG.md` has a line under "Unreleased"

By contributing you agree that your contribution is licensed under the MIT License.
