# unslop: find the reflexes, keep the choices

Read [unslop/earned-vs-reflex.md](../unslop/earned-vs-reflex.md) first. It is the test everything here applies.

## 1. Look
Render the page and capture 1440 and 390. If there is only a URL, run `claudesign.mjs teardown <url>`
for frames and a probe. If there is only a screenshot, rebuild it as static HTML first and treat that
as the original.

## 2. Detect
- Source: `claudesign.mjs detect <path>`. It reports findings by category and tier, and lists declared
  choices separately when `DIRECTION.md` names them.
- Browser: `claudesign.mjs audit <url>` covers the rendered-only rules (overflow, hidden content, contrast
  on images, tiny text).
- Review: walk the review-tier rules in [unslop/catalog.md](../unslop/catalog.md) by eye. These need judgment.

## 3. Judge
For each finding, apply the four-part earned test. Sort the findings into **slop** (fix), **declared**
(keep, already justified), and **unclear** (ask the user, at most three questions, grouped).

Then judge the whole: heavy slop (many findings across categories) means a full pass. Light slop means
fixing only what was found, keeping the existing direction. No slop means saying so and suggesting at most
three refinements with exact values. Never redesign a good page just to make it different.

## 4. Direction
For heavy slop with no `DIRECTION.md`, write a short one first (product, character, world, palette, type,
signature) and confirm it with the user.

## 5. Fix in order
From [unslop/fixes.md](../unslop/fixes.md). Finish each pass across the whole page before the next:
1. **UX structure:** headings, landmarks, primary action, navigation. No visual pass repairs a broken task.
2. **Spacing:** one scale, grouping by proximity.
3. **Color:** roles, contrast, the accent rationed.
4. **Type:** a chosen pairing, a scale, measure, weights.
5. **Copy:** specific nouns, no hype, real numbers or none.
6. **Layout:** composition, focal point, rhythm.
7. **Details:** radius by size, borders, states.
8. **Imagery:** real or clearly directed, nothing generic.
9. **Motion:** purpose, one easing family, reduced-motion tier.
10. **3D and cinematic:** budget, fallbacks, atmosphere used with restraint.

## 6. Verify and report
Re-run `detect` and `audit`, capture again, and compare with step 1. Report: the direction, what changed
per pass, what was kept as declared, and anything still open.
