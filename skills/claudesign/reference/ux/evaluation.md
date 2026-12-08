# UX evaluation framework

How to check whether a page works, which method answers which question, and what an agent can and can't
establish alone. `evaluate` uses this file to score the UX half of `EVALUATION.md`; `ux` uses the
walkthrough and heuristic procedures during a pass. The evidence behind each method is in
`knowledge/10-evaluation.md`.

## What an agent can and can't do

| Agent can run | Agent can only prepare | Agent must not claim |
|---|---|---|
| Heuristic review (`UX-EVAL-001`) | Usability tests with real people (`UX-EVAL-004`) | "Users will…" from an inspection |
| Cognitive walkthrough (`UX-EVAL-002`) | Tree tests and card sorts (`UX-IA-002`, `UX-IA-003`) | SUS / SEQ scores (`UX-EVAL-006`) |
| Automated audit (`claudesign.mjs audit`) | 5-second and first-click tests with people | WCAG conformance from automated checks alone (`UX-EVAL-008`) |
| Keyboard-only and reduced-motion runs | Screen-reader testing by experienced AT users | Real-device performance from a desktop run |
| A 5-second *self*-test on a screenshot (answer only from the image) | | |

Every report lists the right-hand column's items it didn't do under **Not verified**.

## Which method answers which question

| Question | Method | Output |
|---|---|---|
| Can a new visitor complete the primary task? | Cognitive walkthrough; then usability test | step-by-step pass/fail; success rate |
| Do people understand what this is in the first screen? | 5-second test on the hero | answers to "what is it, for whom, what next" |
| Will people find X in the structure? | Tree test (before design); first-click test (after) | success per task, first-click accuracy |
| How should content be grouped and named? | Open card sort | groupings and labels |
| What breaks general usability principles? | Heuristic review | findings with heuristic and severity |
| Is it accessible? | Automated audit + keyboard + screen reader + manual WCAG review | findings with SC numbers |
| Does motion help or hurt? | Choreography inventory + reduced-motion run | job per animation; tier screenshots |
| How usable does it feel? | SEQ per task, SUS per session (real people) | scores with n |
| Is it fast enough to feel responsive? | `audit` (long tasks, CLS, frame times) on throttled CPU | measured table |

## Heuristic review

Nielsen's ten heuristics (source: https://www.nngroup.com/articles/ten-usability-heuristics/):
1. Visibility of system status
2. Match between the system and the real world
3. User control and freedom
4. Consistency and standards
5. Error prevention
6. Recognition rather than recall
7. Flexibility and efficiency of use
8. Aesthetic and minimalist design
9. Help users recognize, diagnose, and recover from errors
10. Help and documentation

**Procedure** (`UX-EVAL-001`):
1. List the screens and states in scope (include loading, empty, error, mobile, reduced motion).
2. Run independent passes, each with one focus: structure and wayfinding; states and feedback; forms and
   errors; accessibility; motion and scroll. Don't merge until all passes are done.
3. Record one finding per row: `screen · element · heuristic # · what happens · why it's a problem ·
   record ID · evidence`.
4. Merge duplicates, then rate severity (`UX-EVAL-003`): frequency × impact × persistence → 0 to 4 → P0 to P3.
5. Write a fix with concrete values for every P0 to P2.

**Cinematic prompts per heuristic** (where these sites usually fail):
| # | Ask |
|---|---|
| 1 | Does the loader show real progress? Does the visitor know a scene is still loading vs finished? |
| 2 | Do the chapter names and CTAs use the visitor's words, not the studio's? |
| 3 | Can they skip the intro, stop sound and motion, close overlays, and use Back? |
| 4 | Is there one button style, one hover language, one easing family? |
| 5 | Can a misplaced drag or scroll lose their place? Is anything destructive near the primary action? |
| 6 | Do they need to remember an instruction shown in the loader? |
| 7 | Are there shortcuts for returning visitors (skip, chapter index, deep links)? |
| 8 | Is every effect earned (`unslop/earned-vs-reflex.md`), or is decoration competing with the message? |
| 9 | What happens when WebGL fails, a video can't load, or the form errors? |
| 10 | Is the contact or help route findable from every scene? |

## Cognitive walkthrough

For anything a first-time visitor must learn (`UX-EVAL-002`). Use it on the primary task always, and on
every novel interaction (gates, drag galleries, 3D selection, scroll scenes).

**Setup:** name the persona (who, what they know, what device), the task as a goal ("find out what the
studio does and book a call"), and the correct action sequence.

**For each step, answer four questions with evidence:**

| Step | Action | Q1 Will they try to achieve this result? | Q2 Will they notice the action is available? | Q3 Will they connect the action to their goal? | Q4 After acting, will they see progress? | Result | Failure story | Record |
|---|---|---|---|---|---|---|---|---|
| 1 | Click "Enter without sound" | yes: it's the only path | yes: two large buttons | yes: plain labels | yes: scene starts within 100 ms | Pass | | `UX-IA-010` |
| 2 | Scroll to learn what they do | yes | **no**: no scroll cue, first screen looks complete | | | **Fail** | "Looks like a splash page; I'd leave" | `UX-VIS-005` |

Any "no" fails the step; write the failure story in the persona's voice, then the fix. Walk as a newcomer:
don't use knowledge of how it was built.

## Task-based usability test (plan for real people)

The agent writes this plan and the report marks the test as recommended, not run (`UX-EVAL-004`).

```
Goal:          what decision this test informs
Participants:  5 per distinct user group, recruited from the target audience (not colleagues)
Setup:         device and browser per group; think-aloud; recording with consent
Tasks:         3 to 6 realistic scenarios written without the UI's own words
               e.g. "You're planning a client launch. Find out whether the studio could build a 3D product page and how to start."
Success:       criteria per task written before sessions (full / partial / fail) (UX-EVAL-005)
After each task: SEQ (7-point) (UX-EVAL-006)
After session:   SUS (standard wording, standard order)
Analysis:      success per task, errors, notable paths; findings with severity; behavior before quotes (UX-EVAL-007)
Next round:    fix, then 5 more
```

## 5-second test

Show the first-viewport screenshot for five seconds, hide it, ask: what is this, who is it for, what would
you do next, what do you remember? With real people it measures comprehension. An agent can run the
self-test version honestly only by answering from the screenshot alone, without reading the source; record
it as an inspection, not as user evidence. Pass: all three questions answered correctly. Records:
`UX-VIS-005`, `UX-COPY-001`. Confidence: practitioner consensus (widely used; no primary source opened here).

## First-click test

Ask people where they would click first to accomplish a task, on a screenshot or prototype. Practitioners
use it because the first click sets the path: a wrong one means backtracking. Use it after design, alongside
tree tests before design (`UX-IA-003`). Confidence: practitioner consensus (no primary source opened here).

## Automated checks (`claudesign.mjs audit`)

| Check | Threshold | Record |
|---|---|---|
| Text contrast (DOM, and sampled over canvas/video) | 4.5:1 / 3:1 large | `UX-A11Y-002` |
| Non-text contrast on controls and focus rings | 3:1 | `UX-A11Y-002` |
| Targets | ≥ 24×24 CSS px (report < 44 on mobile) | `UX-A11Y-006`, `UX-RSP-003` |
| Focus visible on every focusable element | screenshot differs on focus | `UX-A11Y-003` |
| Focus not obscured | focused element ≥ partly in view, not under fixed layers | `UX-A11Y-007` |
| Heading outline, landmarks, skip link | one h1, no skipped levels, main present | `UX-A11Y-007` |
| Accessible names contain visible labels | all | `UX-A11Y-010` |
| Content hidden at rest | 0 elements stuck at opacity 0 or offscreen after settling | `UX-MOT-009` |
| Reduced-motion run | renders, no camera moves, content visible | `UX-MOT-006` |
| Reflow at 320 px | no horizontal scroll | `UX-RSP-005` |
| CLS, long tasks, frame times | < 0.1; ≤ 2 long tasks during load; median ≤ 16.7 ms | `UX-USE-001` |
| Autoplaying audio | none | `UX-A11Y-011` |

What `audit` can't judge: whether alt text and labels are meaningful, whether focus order makes sense,
whether the story is understood, whether motion helps, and how it feels on a real low-end phone.

## Scoring the UX half of `EVALUATION.md`

Each of the ten questions is scored 0 to 4, justification first, with record IDs. Anchors:

| Score | Meaning |
|---|---|
| 0 | Broken: a P0 exists for this question |
| 1 | Works for some people or some inputs only (P1 present) |
| 2 | Works, with friction (P2s) |
| 3 | Works cleanly for every input in the matrix |
| 4 | Works cleanly and anticipates needs (skip paths, deep links, state memory), with evidence |

| # | Question | Primary records |
|---|---|---|
| 1 | Task completion | `UX-EVAL-002`, `UX-A11Y-001` |
| 2 | Wayfinding | `UX-IA-004`…`UX-IA-007`, Cinematic UX |
| 3 | Feedback and states | `UX-INT-002`, `UX-INT-006`, `UX-USE-001` |
| 4 | Comprehension in 5 seconds | `UX-VIS-005`, `UX-COPY-001` |
| 5 | Error prevention and recovery | `UX-USE-004`…`UX-USE-007` |
| 6 | Responsive and input parity | `UX-RSP-*`, `UX-INT-007` |
| 7 | Accessibility beyond automation | `UX-A11Y-*` |
| 8 | Motion purpose | `UX-MOT-*` |
| 9 | Content and microcopy | `UX-COPY-*` |
| 10 | Load and wait experience | `UX-USE-002`, `UX-USE-003` |

**Veto:** any P0 sets the verdict to Fail regardless of totals. P0 examples: primary task can't be
completed; content unreachable by keyboard or screen reader; a gate that needs a pointer; autoplaying
sound with no stop; text that fails contrast on the primary message; flashing above threshold.
