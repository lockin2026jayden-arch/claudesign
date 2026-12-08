# ux: a UX pass

Start at [ux/README.md](../ux/README.md) for how the module is organized. This playbook runs the pass.

## 1. Name the task
Write the page's primary task and up to two secondary tasks as user goals ("compare plans and start a
trial"). Every finding is judged against these.

## 2. Walk it as a first-time visitor
Do a cognitive walkthrough ([ux/evaluation.md](../ux/evaluation.md#cognitive-walkthrough)): for each step of the
primary task, ask whether the visitor will know what to do, see how to do it, connect the control to
their goal, and see that it worked. Note every "no" with where it happens.

## 3. Check the ten domains
Search the evidence base for each concern, for example `claudesign.mjs search "sticky navigation" --domain ux`.
Then work through the domains in this order, because earlier problems cause later ones:
1. Information architecture and wayfinding
2. Content and microcopy
3. Visual hierarchy and communication
4. Interaction design: affordances, feedback, states
5. Usability: errors, prevention, recovery
6. Responsive and input parity
7. Accessibility
8. Motion purpose
9. User psychology: load, expectations, decisions
10. Evaluation hooks (what should be measured once it ships)

## 4. Cinematic pages
Also apply the cinematic UX checks in [ux/implementation.md](../ux/implementation.md#cinematic-ux): gates
with skip and keyboard paths, progress through long scroll sequences, deep links to chapters, sound
control, loaders that show real progress, and copy that is not locked inside WebGL.

## 5. Fix
Fix in this order: blockers to the primary task, then wayfinding, then feedback and states, then
everything else. Each fix cites the record ID it applies, so the reasoning can be checked.

## 6. Report
List findings with severity (P0 blocks the task, P1 causes errors or major delay, P2 is friction, P3
is polish), record IDs, and the fix applied. Say what needs real users to confirm.
