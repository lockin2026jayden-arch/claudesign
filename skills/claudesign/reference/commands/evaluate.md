# evaluate: scored critique with measurements

Output: `EVALUATION.md` (template in `templates/EVALUATION.md`). Justification is written before each
score, because a score written first tends to bend the evidence to fit it.

## 1. Measure
Run `claudesign.mjs audit <url>` (add `--scroll` for scroll-driven pages). It captures 1440, 834 and 390
screenshots, a reduced-motion capture, and the measured table: contrast failures, small targets, focus
visibility, heading order, CLS, long tasks, frame times while scrolling, WebGL draw calls where they
can be read, and content hidden at rest. Paste the table into the report.

Then **look at every screenshot**. Measurements catch defects but not composition.

## 2. Static scan
Run `claudesign.mjs detect <src>` and add its findings, keeping declared choices separate.

## 3. UX: 40 points, scored first
Score the ten UX questions in the template from 0 to 4, each with evidence and a record ID from
`reference/ux/knowledge/`. Methods: a cognitive walkthrough of the primary task, heuristic review
([ux/evaluation.md](../ux/evaluation.md)), and a 5-second test on the hero screenshot. Ask what the page is,
for whom, and what to do next, then answer only from the screenshot.

**UX veto:** any P0 (the primary task cannot be completed, content is unreachable by keyboard or screen
reader, or a gate cannot be passed without a pointer) fails the page, whatever the design score.

## 4. Design: 60 points
Score the 15 criteria in `reference/craft/` (01 to 15) from 0 to 4. Each criterion file ends with a short
"Evaluate" checklist, so use it. Score against the page's own `DIRECTION.md` and register, not against
your taste. A restrained product page is not penalized for having no 3D.

Score bands: 0 broken · 1 generic or template · 2 competent · 3 distinctive and coherent · 4 reference-grade.
Be stingy with 4s, and name the reference it holds up against.

## 5. Findings
Each finding gets a severity, a location, the problem, a concrete fix with values, and evidence (a screenshot
region, a measured number, or a record ID). Order by severity, then by cost to fix.

## 6. Not verified
Always fill this section. Agents can run heuristic, walkthrough and automated checks, but they cannot
replace real users, real assistive-tech users or real devices. Say which of those the page still needs.

## Comparing against a reference
If the user named a reference site, capture both at the same viewport and compare them on named dimensions
(palette range, type scale, pacing per beat, motion easing, density, loader time). Do not say "close
to" without a number or a screenshot pair.
