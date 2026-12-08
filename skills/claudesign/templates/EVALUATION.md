# Evaluation: <page or flow> · <date>

<!-- Written by `/claudesign evaluate`. Justification comes before every score. -->

## Verdict
<Pass / Pass with fixes / Fail> · Design <n>/60 · UX <n>/40 · UX veto: <not triggered / triggered by …>

## Measured (from `claudesign.mjs audit`)
| Check | Result | Threshold | Status |
|---|---|---|---|
| Text contrast failures | | 0 | |
| Targets under 24px | | 0 | |
| Focus visible on all interactive | | yes | |
| Heading order | | no skips | |
| CLS | | < 0.1 | |
| Long tasks over 50 ms during load | | ≤ 2 | |
| Median frame time (scroll) | | ≤ 16.7 ms desktop | |
| WebGL draw calls (peak) | | budget | |
| Content hidden at rest | | 0 | |
| Reduced-motion tier renders | | yes | |
| Viewports captured | 1440 · 834 · 390 | | |

## UX (40 points; any P0 triggers the veto)
For each: evidence → score (0 to 4) → record ID from `reference/ux/knowledge`.
1. Task completion: can a first-time visitor do the page's job?
2. Wayfinding: do they know where they are and how to move?
3. Feedback and states: does every action answer?
4. Comprehension: is the message clear in 5 seconds?
5. Error prevention and recovery
6. Responsive and input parity (touch, keyboard, pointer)
7. Accessibility beyond the automated checks
8. Motion purpose: does each motion explain or delight without blocking?
9. Content and microcopy
10. Load and wait experience

## Design (60 points)
The 15 criteria from `reference/craft/`, scored 0 to 4 with one line of evidence each.

## Findings
| ID | Severity (P0 to P3) | Where | What is wrong | Fix | Evidence |
|---|---|---|---|---|---|

## Not verified
<What this evaluation could not cover, e.g. real-user testing, specific devices, screen reader X>
