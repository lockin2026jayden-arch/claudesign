# Evaluation: Neap launch page (self-review brief A) · 2026-12-09

<!-- Written with `/claudesign evaluate`. Evidence comes before every score. Neap is fictional, so this
     page is scored against its own DIRECTION.md, not against a market. -->

## Verdict
Pass with fixes · Design 41/60 · UX 29/40 · UX veto: not triggered

The page does its job: someone arriving for the first time understands what Neap computes within the
hero and reaches the install command in one click. It works with or without the 3D. It falls short of
reference grade in the 3D itself. The gauge, water and moon are procedural stand-ins, and they read as
a diagram of a harbour rather than a harbour.

## Measured (from `claudesign.mjs audit --scroll`, full report in `audit/audit.md`)
| Check | Result | Threshold | Status |
|---|---|---|---|
| Text contrast failures | 0 of 23 (13 sampled over the canvas) | 0 | pass |
| Targets under 24px | 0 at 1440, 834, 390 | 0 | pass |
| Targets under 44px on a phone | 2 of 9 (footer label links) | report | info |
| Focus visible on all interactive | 9 of 9, none covered | yes | pass |
| Focus ring contrast | 0 of 9 under 3:1 (2 of 9 before the fix below) | 3:1 | pass |
| Heading order | 1 h1, no skips | no skips | pass |
| CLS | 0.004 | < 0.1 | pass |
| Long tasks over 50 ms during load | 1 (68 ms) | ≤ 2 | pass |
| Frame time while scrolling | median 16.7 ms, p95 18.6 ms | ≤ 16.7 ms desktop | pass |
| WebGL draw calls (peak) | 6 calls, 1156 triangles | ≤ 10 (DIRECTION) | pass |
| Draws while canvas offscreen | 0 per second | 0 | pass |
| Content hidden at rest | 0 | 0 | pass |
| Reduced-motion tier renders | yes, still | yes | pass |
| Reflow at 320px | no sideways scroll | none | pass |
| Viewports captured | 1440 · 834 · 390, reduced motion, blur 5/10px; plus light theme, static tier (WebGL off) and 390 in both themes by hand | | |

`detect`: 0 findings, 0 declared.

## UX (40 points)
1. **Task completion.** The job is to get to the install command. "Install Neap" in the hero and "Install" in the header both jump there. Scrolling gets there in about four screens. The command has no copy button, so on a phone it has to be selected by hand (UX-INT-006). **3**
2. **Wayfinding.** The sticky header is small and calm, and both labels say where they go (UX-RSP-006, UX-IA-006). Nothing shows which beat you are on, but on a four-section page that costs little (UX-IA-005). **3**
3. **Feedback and states.** Buttons have hover and focus states, and the theme button's label updates. The loader shows real setup progress, says it in quarters to screen readers, and can be skipped. The code and install blocks give no response on copy. **3**
4. **Comprehension.** Five-second test on the hero screenshot: "a library that computes tide heights in your app, no server". The eyebrow and h1 carry it. "Harmonic constituents" is jargon for a developer who is not an oceanographer, even though beat 1 explains it (UX-COPY-003). **3**
5. **Error prevention and recovery.** The page has no forms or destructive actions. The one place a reader could go wrong is the package name, and the page labels it as an example. **3**
6. **Responsive and input parity.** Reflows at 320 with no sideways scroll. Every action is a link or button, with nothing hover-only. On phones the camera frames the subject above the text (UX-RSP-001). The two small targets are footer text links that have no neighbours to mis-tap (UX-A11Y-006). **3**
7. **Accessibility beyond the automated checks.** The canvas is `aria-hidden`, and the DOM carries the whole story in order (UX-A11Y-005). There are a skip link, landmarks and a single status region. I did not test it with a screen reader. **3**
8. **Motion purpose.** The one signature motion is the water rising up the gauge, which is the quantity the library computes (UX-MOT-001). The scroll is native, with Lenis smoothing only the wheel. Reduced motion gets a designed still tier, not a switched-off page (UX-MOT-006). Camera beats keep a stable frame. **3**
9. **Content and microcopy.** Plain, short sentences and honest placeholders ("Read the docs (placeholder)", "an example for this review"). On a real page that placeholder would be a dead end, which is expected for a fictional product. **3**
10. **Load and wait.** The hero copy is ready at first paint (LCP 272 ms), but in the full tier the loader covers it until three.js and the scene are ready, for up to the 6 s cap. Progress is real and there is a skip, yet this is a gate in front of content that was already readable (UX-IA-010, UX-USE-003). **2**

**UX total: 29/40**

## Design (60 points)
1. **Fundamentals.** Clear figure and ground: cream type on night navy, one coral accent kept to the primary action and the datum band. **3**
2. **Composition.** The text column is on the left and the gauge on the right third, with the moon as a counterweight. On phones the subject sits above the text, not behind it. The beats repeat one card shape, which is calm but not varied. **3**
3. **Color.** The 60/30/10 split holds. The world stays at night in both themes, with on-stage copy on fixed night tokens and the install section taking the theme. The cool page and warm accent follow the temperature rule. **3**
4. **Typography.** Gambetta at display size gives the almanac voice the direction asked for. Switzer is quiet beneath it, and Geist Mono carries labels and code. The card h2s are small next to the h1, so the step down is steep. **3**
5. **Art direction.** The world comes from the product (a tide gauge at night, the tide coming in), and the page holds to its refusals: no orbit, no second effect, no invented numbers. **3**
6. **Interaction.** Few controls, all native, with states designed. Nothing was invented for the sake of it. **3**
7. **Communication.** Each beat makes one claim (model, data, API), headlined so it works out of context (UX-COPY-005). **3**
8. **Brand.** There is no mark beyond the wordmark set in Gambetta, and no logo test at 16px. The owned moment (the gauge) appears only in the hero, not on the install section or the favicon. **2**
9. **Layout and information.** The reading order is the story order, and the install block is one action deep. **3**
10. **Motion.** The glacial family is used in CSS and GSAP alike, the scrub weight suits water, and the reduced tier is still. **3**
11. **3D and spatial.** It is lit with intent (the moon as key) and a fogged horizon, but the gauge is an unbevelled box, the water is a flat plane, and the glade is streaks on a card. Next to the reference sites in `reference/cinematic/reference-sites.md` it reads as a diagram. **2**
12. **Digital product.** The API sample is real code against a believable surface, and the install path is short. There is no copy control, and no version or changelog to show it is alive. **3**
13. **Image direction.** There is no photography. The static poster is a flat redraw with the same composition and grade as the 3D tier, which is what the tier needs but no more. **2**
14. **Accessibility.** Every measured check passes. Contrast holds over the canvas in both themes, and focus shows on every control. **3**
15. **Criticism (this review).** Intent is stated first, evidence comes before each score, and "not verified" is filled in. It was scored by the agent that built the page, so it shares the builder's blind spots (UX-EVAL-001). **2**

**Design total: 41/60**

## Findings
| ID | Severity (P0 to P3) | Where | What is wrong | Fix | Evidence |
|---|---|---|---|---|---|
| A-1 | P2 | Loader, full tier | Covered hero copy that is already rendered, for up to 6 s | Fixed after scoring: cap lowered to 3 s here and in both templates; `loading-screens.md` now says why | UX-IA-010, UX-USE-003; LCP 272 ms |
| A-2 | P2 | Hero 3D | Gauge is an unbevelled box, and the water a flat basic plane | Bevel the post (1% of its width), add a normal-mapped water material with a moon specular, and keep the draw budget at 10 or fewer | craft/11; `scene.md` §2 |
| A-3 | P3 | Install, API | No copy control on the install command or code | A "Copy" button with a status message (`role="status"`, "Copied") | UX-INT-006, UX-A11Y-008 |
| A-4 | P3 | Hero copy | "Harmonic constituents" is jargon in the first sentence | "…from the regular pull of the moon and sun at that harbour", keeping the term for beat 1 | UX-COPY-003 |
| A-5 | P3 | Brand | The owned moment appears once | Use the gauge mark (post plus datum band) as the favicon and as the install section's rule | craft/08 Evaluate |

Fixed during the review (not scored against the page): the hero buttons' focus ring was navy over the night scene in light theme (1.1:1, found by the audit's new ring check), so on-stage surfaces now take `--focus` from the scene accent; the static poster's water stopped mid-page and the post turned teal; nav pills wrapped at 390; the code block overflowed at 390; the theme toggle's icon collapsed under a narrow-screen padding rule; light theme turned the night world into day; the code block and install text lost contrast in light theme.

## Not verified
- Real users: no 5-second test or walkthrough with people. Both were done from screenshots by the builder.
- Screen readers: VoiceOver and NVDA reading order and loader announcements were not tested.
- Devices: only Chromium at emulated viewports. A real phone GPU, Safari and Firefox are untested, and so is frame time on a mid phone (the DIRECTION budget is 33 ms).
- Network: the load budget (3D ready in 2.5 s or less on fast 4G) was not measured under throttling.
