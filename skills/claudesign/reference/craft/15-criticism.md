# 15 · Design criticism and evaluation

Visual audits, composition analysis, consistency audits, aesthetic evaluation, reference comparison,
hierarchy assessment, anti-patterns, benchmarking, critique method, iterative refinement, subjective vs
objective assessment. This is the method behind `evaluate`.

## Critique method
1. **Describe before judging.** What is on the screen, in neutral words. This catches misreadings early.
2. **State the intent.** From `DIRECTION.md`: register, audience, task, character. Judge against the
   intent, not against personal taste.
3. **Analyze** with the criteria files (01 to 14), each ending in an "Evaluate" checklist.
4. **Judge:** what works (be specific: say why it works), what doesn't, and the impact on the visitor.
5. **Prescribe:** concrete changes with values (a "48px → 64px, weight 500 → 400" fix, not "make it
   bolder"), ordered by impact over effort.

Write the justification before the score. A score written first bends the evidence to fit it.

## Objective vs subjective
| Objective (measure it) | Subjective (argue it from intent) |
|---|---|
| Contrast ratios, target sizes, heading order | Whether the palette feels right for the world |
| Spacing scale adherence, unique-value counts | Whether the concept is original |
| Frame times, load times, CLS | Whether the motion has personality |
| Line length, type scale ratio | Whether the type pairing has character |
| Task success in a walkthrough | Whether the signature moment is memorable |

Never present a subjective call as a measurement. Do argue subjective calls from the direction and from
references, with specifics.

## Audits
- **Visual hierarchy assessment:** blur the screenshot and list the first, second and third reads. Compare
  with the intended order.
- **Composition analysis:** overlay thirds and the grid on the screenshot, and mark focal points, leading lines and
  calm space.
- **Consistency audit:** count unique values (colors, sizes, radii, spacings, durations, easings) in the
  code and on the screen versus the tokens.
- **Anti-pattern scan:** `claudesign.mjs detect` plus the review-tier rules in `unslop/catalog.md`.

## Reference comparison and benchmarking
- Capture the reference and the work at the same viewport, and compare named dimensions: palette range (count of hues,
  share of the accent), type scale (sizes used), density (elements per viewport), pacing (vh per beat), motion
  (durations and easings), loader time, and frame time.
- **Quality benchmark ladder:** 0 broken · 1 generic/template · 2 competent · 3 distinctive and coherent ·
  4 reference-grade (holds up beside a named reference on the same dimension). Most good work is a 3.
  A 4 needs a named reference.

## Iterative refinement
- Fix in order of impact: task blockers → hierarchy → composition → color/type → details → polish.
- **One look per batch:** make all the fixes one screenshot reveals, then look again. Looking after every
  small change wastes time. Never looking means guessing.
- Keep a before/after pair for each round, to prove the change helped.

## Evaluate (the critique itself)
- [ ] Intent is stated before judgment.
- [ ] Every score has evidence written before it.
- [ ] Subjective calls are argued from the direction and references, and not presented as measurements.
- [ ] Prescriptions have values and are ordered by impact over effort.
- [ ] "Not verified" lists what needs real users or devices.
