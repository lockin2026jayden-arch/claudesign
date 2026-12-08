# 10 · Evaluation

**Research question:** How do we know a design works, and how sure can we be?

These records state what each evaluation method can and cannot tell you, with the evidence behind its use.
The step-by-step procedures (scripts, templates, how `evaluate` scores) are in `../evaluation.md`. The key
point for an agent: inspection methods (heuristic review, cognitive walkthrough, automated audits) find
many problems cheaply, but they predict what people will do. Only testing with real people shows it. A
Claudesign report always says which kind of evidence it rests on.

---

### UX-EVAL-001 · Heuristic evaluation: several independent reviewers, then merge
- Principle: Reviewers judge an interface against a set of heuristics (usually Nielsen's 10). NN/g: ideally
  three to five people evaluate the same interface independently, without seeing each other's notes until
  done, then consolidate.
- User problem: A single reviewer misses many problems and brings one person's blind spots. Group reviews
  converge too early.
- Why it works: Different evaluators find different problems; independence keeps that diversity.
- Implementation: One observation per row: location, heuristic, description, severity (0 to 4), evidence
  (screenshot), record ID. An agent can act as several independent reviewers by running separate passes
  with different focuses (structure, states, accessibility, motion), but it is still one model and shares
  blind spots; say so in the report.
- Effective examples: NN/g's heuristic-evaluation workbook format (one observation per line with its
  heuristic).
- Mistakes / anti-patterns: Reporting heuristic findings as "users will..." (they're predictions). Rating
  severity while still finding problems.
- When it does not apply: It doesn't replace testing for novel interactions; there, expectations are
  exactly what's uncertain.
- How to evaluate (the method itself): Coverage of all 10 heuristics on every core screen; every finding
  has a location and evidence.
- Sources: https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/ ;
  https://www.nngroup.com/articles/ten-usability-heuristics/
- Confidence: established

### UX-EVAL-002 · Cognitive walkthrough for anything new users must learn
- Principle: A task-based inspection where reviewers walk each step of a flow from a new user's point of
  view and answer four questions: Will users try to achieve the right result? Will they notice the correct
  action is available? Will they associate the action with the result they want? After acting, will they
  see progress toward the goal? Any "no" fails the step.
- User problem: Novel interfaces (cinematic navigation, gesture galleries, 3D configurators) are learnable
  only if each step is discoverable and confirmable. Heuristics alone don't walk the path.
- Why it works: The questions model how people learn by exploring: forming a goal, finding an action,
  mapping it to the goal, reading feedback.
- Implementation: Pick top tasks. For each step, record the four answers, the evidence and the failure
  story. Use a persona to anchor who the "new user" is. Template in `../evaluation.md#cognitive-walkthrough`.
- Effective examples: NN/g's workshop format: a facilitator, a recorder, and evaluators from UX, product,
  engineering and the domain.
- Mistakes / anti-patterns: Walking through as an expert who already knows the design. Skipping the fourth
  question (feedback), which is where scroll stories usually fail.
- When it does not apply: Familiar, convention-heavy flows (a standard login), where heuristics suffice.
- How to evaluate (the method itself): Every step of every top task has four recorded answers.
- Sources: https://www.nngroup.com/articles/cognitive-walkthroughs/
- Confidence: established

### UX-EVAL-003 · Rate severity by frequency, impact and persistence, on a 0 to 4 scale
- Principle: Nielsen's severity combines frequency (common or rare), impact (easy or hard to overcome) and
  persistence (one-time or repeated). Scale: 0 not a problem, 1 cosmetic, 2 minor (low priority),
  3 major (high priority), 4 catastrophe (fix before release). Severity is hard to estimate while still
  finding problems, so rate afterwards.
- User problem: Unranked findings lists bury the blockers among cosmetic notes.
- Why it works: Severity turns a list of findings into a fix order.
- Implementation: Rate after collection, ideally by several reviewers, and average. Map to Claudesign
  priorities (README: 4 → P0, 3 → P1, 2 → P2, 1 → P3). Accessibility failures that exclude a group are
  always P0, regardless of how many people the reviewer thinks are affected.
- Effective examples: Reports that open with P0/P1 findings and their fixes.
- Mistakes / anti-patterns: Rating by how much the reviewer dislikes something. Inflating everything to P1.
- When it does not apply: Never.
- How to evaluate (the method itself): Every finding has a severity with its frequency/impact/persistence
  reasoning.
- Sources: https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/
- Confidence: established

### UX-EVAL-004 · Test with about five people, fix, and test again
- Principle: Nielsen's model (averaging L = 31% of problems found per user across projects): five users find
  about 85% of the usability problems in a qualitative test. Better to run several small rounds than one big
  one. Exceptions in the same article: quantitative studies need about 20 users, card sorting about 15, and
  distinct user groups each need their own participants.
- User problem: Teams skip testing because they think it needs large samples, or run one large test and
  never retest the fix.
- Why it works: Problems found early by the first few participants repeat; additional people mostly confirm
  them. Iteration tests the fixes.
- Implementation: Plan rounds of five per user group, around top tasks. Use think-aloud. Fix between rounds.
  An agent can prepare the test plan, tasks and script (`../evaluation.md`), but can't run the sessions; the
  report lists the test as "recommended, not run".
- Effective examples: Three rounds of five instead of one of fifteen, the split the article recommends.
- Mistakes / anti-patterns: Five users for a quantitative benchmark. Testing only with colleagues.
- When it does not apply: Metrics and statistical comparisons (need larger samples).
- How to evaluate (the method itself): Each round has defined tasks, participants from the target group,
  and a list of findings with severity.
- Sources: https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/ ;
  https://www.nngroup.com/articles/usability-testing-101/
- Confidence: established (the 85% figure is a model average; real projects vary)

### UX-EVAL-005 · Task success is the simplest, most telling metric
- Principle: Success rate (percentage of tasks people complete) is easy to collect and understand and
  represents the UX bottom line. Partial success can earn partial credit, scored by how bad the error was.
- User problem: Satisfaction comments and time-on-page are easy to collect but don't show whether people
  could do what they came for.
- Why it works: It measures the outcome directly.
- Implementation: Define success criteria for each task before the test ("reaches the pricing page and
  states the team price"). Record success, partial, failure. Report per task.
- Effective examples: Reports with a per-task success table next to observations.
- Mistakes / anti-patterns: Counting "found the page" as success when the person misread it. Changing the
  criteria after watching sessions.
- When it does not apply: Exploratory, open-ended browsing (use observation instead).
- How to evaluate (the method itself): Criteria written before testing; partial-credit rules stated.
- Sources: https://www.nngroup.com/articles/success-rate-the-simplest-usability-metric/
- Confidence: established

### UX-EVAL-006 · Perceived usability: SEQ after each task, SUS after the session
- Principle: Post-task questionnaires (the Single Ease Question, validated as reliable, valid and
  sensitive) locate the hard parts. Post-test questionnaires (the 10-item System Usability Scale) measure
  the whole system. SUS scores range 0 to 100 but aren't percentages; in Jeff Sauro's benchmark of 500
  studies the average is 68, about 80 puts a design in the top 10%, and 73 is roughly top 30%. Don't alter
  SUS wording or order if you want to compare.
- User problem: Ad-hoc satisfaction questions can't be compared across rounds or products.
- Why it works: Standardized instruments have known reliability and benchmarks.
- Implementation: SEQ immediately after each task (7-point scale). SUS after all tasks. Report scores with
  sample size, and never as proof of usability without behavioral data (`UX-PSY-006`).
- Effective examples: Retesting a redesign and comparing SUS against the previous round's score.
- Mistakes / anti-patterns: SUS with five participants presented as a benchmark. Custom wording.
- When it does not apply: Agents can't produce these scores; they come only from real participants.
- How to evaluate (the method itself): Standard wording, timing (post-task vs post-test) respected.
- Sources: https://www.nngroup.com/articles/measuring-perceived-usability/
- Confidence: established

### UX-EVAL-007 · Separate what people do from what they say, especially on beautiful sites
- Principle: Behavioral data (success, errors, time, paths) and attitudinal data (ratings, comments)
  measure different things. On visually striking designs the aesthetic-usability effect inflates attitude
  relative to behavior.
- User problem: Cinematic sites get glowing comments while participants fail tasks; teams ship on the
  comments.
- Why it works: Keeping the two apart stops visual delight from masking usability failure.
- Implementation: Report behavior first. Quote comments as context. Ask neutral questions ("What did you
  expect to happen?") rather than "Did you like it?". Facilitators keep distance from the design they test.
- Effective examples: NN/g's Fitbit example: a participant failed tasks and praised the photography.
- Mistakes / anti-patterns: Leading questions. Reporting only highlights.
- When it does not apply: Never.
- How to evaluate (the method itself): The report's conclusions cite behavioral evidence.
- Sources: https://www.nngroup.com/articles/aesthetic-usability-effect/ ;
  https://www.nngroup.com/articles/usability-testing-101/
- Confidence: established

### UX-EVAL-008 · Automated checks catch a minority of issues; say what they missed
- Principle: Automated tools reliably check measurable things (contrast in the DOM, target sizes, missing
  names, heading structure, layout shift, frame timing). They can't judge whether alt text is meaningful,
  whether focus order makes sense, whether a label is understandable, or whether motion helps.
- User problem: A green audit is read as "accessible and usable", and the hard problems ship.
- Why it works: Knowing the boundary keeps manual review where it's needed.
- Implementation: `claudesign.mjs audit` runs the measurable checks and lists, in every report, the checks
  it did *not* run ("Not verified" section of `EVALUATION.md`): screen-reader experience, cognitive load,
  real-user comprehension, real-device performance.
- Effective examples: `templates/EVALUATION.md`'s "Not verified" section.
- Mistakes / anti-patterns: "Passes automated accessibility checks" as a conformance claim.
- When it does not apply: Never.
- How to evaluate (the method itself): Every report has a non-empty "Not verified" section unless real-user
  and manual assistive-technology testing were done.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html (meaningful equivalents are a
  human judgment); practitioner consensus on the coverage boundary
- Confidence: practitioner consensus
