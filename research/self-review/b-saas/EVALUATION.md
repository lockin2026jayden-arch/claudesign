# Evaluation: Fairword product page (self-review brief B) · 2026-12-09

<!-- Written with `/claudesign evaluate`. Evidence comes before every score. Fairword is fictional, so the
     page is scored against its own DIRECTION.md and the restrained product register. -->

## Verdict
Pass with fixes · Design 43/60 · UX 34/40 · UX veto: not triggered

The product is the hero, and it works: a translator can change a band and watch the invoice answer
within the first screen. The page claims nothing it cannot show. Its weak spot is everything after the
hero. The three feature shots are small, static and sparse next to the live tool above them, and on
phones the header drops its section links.

## Measured (from `claudesign.mjs audit`, full report in `audit/audit.md`)
| Check | Result | Threshold | Status |
|---|---|---|---|
| Text contrast failures | 0 of 100 text elements (10 sampled over images, video or canvas) | 0 | pass |
| Text under 12px | 0 | 0 | pass |
| Targets under 24px, not spaced | 0 at 1440, 0 at 834, 0 at 390 | 0 | pass |
| Targets under 44px on a phone | 2 of 25 | report | info |
| Focus visible on all interactive | 27 of 27 change when focused; 0 covered | all | pass |
| Focus ring contrast | 0 of 27 measured under 3:1 | 3:1 | pass |
| Heading order | 1 h1, 0 skipped levels | one h1, no skips | pass |
| Landmarks | main, nav, header, footer; skip link yes | main present | pass |
| CLS | 0.04 | < 0.1 | pass |
| First / largest contentful paint | 296 ms / 296 ms | LCP ≤ 2500 ms | pass |
| Transferred per viewport | 1440: 0.03 MB, 834: 0.03 MB, 390: 0.03 MB | mobile within budget | info |
| Long tasks over 50 ms during load | 0 (longest 0 ms) | ≤ 2 | pass |
| Frame time at rest | median 16.7 ms (run with --scroll for the scroll pass) | ≤ 16.7 ms | info |
| WebGL draw calls per frame | none at rest | ≤ 150 desktop | pass |
| Draws while canvas offscreen | n/a | 0 | n/a |
| Content hidden at rest | 0 never shown at any scroll position (0 hidden in the first screen, waiting on scroll) | 0 never shown | pass |
| Reduced-motion tier | 0% of the screen changes at rest; 0 infinite animations; 0 hidden | renders, still | pass |
| Reflow at 320px | no sideways scroll | no sideways scroll | pass |
| Autoplaying audio | none | none | pass |
| Console errors | 0 | 0 | pass |
| Viewports captured | 1440 · 834 · 390, plus 1440 reduced motion and blurred 5px / 10px | | |

`detect`: 0 findings, 0 declared.

Interaction, driven by hand in Chromium at 1440: set "95 to 99%" to 900 words → line 64.80, total 445.87
(900 × 60% × 0.12; 3,715.6 weighted words × 0.12), status announced 600 ms after the last keystroke. Then
−5 → inline error, `aria-invalid="true"`, and the total ignores the value. Then the waitlist submitted empty
→ "Enter your email address to join the list." with focus returned to the field.

## UX (40 points)
1. **Task completion.** There are two jobs: check that it prices like I do, then join the waitlist. The first happens in the hero, with every band, weight, rate and minimum editable. The second is one click from the header or the hero. The calculator cannot switch between client grids or currencies, so two of the three features can only be read about, not tried. **3**
2. **Wayfinding.** The sticky header is calm and its labels carry scent (UX-IA-006, UX-RSP-006). Below 52rem the two section links are hidden, leaving only the CTA and theme toggle. On a phone, "Currencies" is reachable only by scrolling (UX-IA-004). **3**
3. **Feedback and states.** Lines and total recompute on every keystroke, well within 0.1 s (UX-INT-003). The changed line gets the highlighter, a polite status repeats it for screen readers (UX-A11Y-008), and a rejected value gets an inline message with `aria-invalid`. Before the fix below, a rejected value was highlighted as if accepted. **3**
4. **Comprehension.** Five-second test on the hero: "invoicing for translators that handles match discounts, not live yet". "Fuzzy matches" is jargon, but it is the audience's own word, as it appears in their CAT tool reports (UX-COPY-003). **4**
5. **Error prevention and recovery.** Inputs have bounds, and messages are specific and blameless ("must be zero or more"). The total ignores a bad value and says so (UX-USE-005, UX-COPY-007). Number inputs still accept `e` and an empty string, which are treated as zero without comment. **3**
6. **Responsive and input parity.** No sideways scroll at 320 (after the fix below). Inputs are 44px for touch and 34px only under `(pointer: fine)`, and every control is a native input, link or button (UX-RSP-003, UX-RSP-007). The section links disappear on phones (see 2). **3**
7. **Accessibility beyond the automated checks.** Each input's accessible name includes its visible column label (UX-A11Y-010), the table has a caption, and colour never carries meaning alone: the highlighted figure is also named in the status text (UX-A11Y-004). I did not test it with a screen reader. **3**
8. **Motion purpose.** There is one motion, the highlighter sweep, and it marks what changed (UX-MOT-001). It runs for 320 ms on out-quart and is instant under reduced motion (UX-MOT-002, UX-MOT-006). **4**
9. **Content and microcopy.** Every figure is labelled as an example, the status section says plainly that nothing ships yet, and the waitlist message admits that nothing was sent (UX-COPY-002). Button labels say what they do (UX-COPY-004). **4**
10. **Load and wait.** 0.03 MB before fonts, LCP 252 ms, no long tasks and no loader, because there is nothing to wait for. **4**

**UX total: 34/40**

## Design (60 points)
1. **Fundamentals.** Navy on glacier with one lemon fill. The hierarchy runs from the serif h1 to the panel to the table, with nothing competing. **3**
2. **Composition.** A 5/7 hero with the product on the right, then features in alternating rows rather than an icon grid. The feature rows leave too much air around small shots at 1440. **3**
3. **Color.** The 60/30/10 split holds in both themes. Lemon is only a fill behind navy, as the direction requires, and focus uses navy in light theme because lemon is 1.05:1 on the field. **3**
4. **Typography.** Newsreader 400 at display size has the literary calm the direction wanted. Hanken carries the UI, and Plex Mono with tabular figures lines up every number. The mono eyebrows are small and low-contrast, and they repeat a lot. **3**
5. **Art direction.** The desk-and-highlighter world shows up in the mark, the figures and the one motion, without becoming a theme-park desk. **3**
6. **Interaction.** The hero is a working tool rather than a picture of one. That is the strongest thing on the page. **3**
7. **Communication.** One claim per feature, each shown as an invoice fragment. **3**
8. **Brand.** One owned device, the highlighter, runs through the mark, the favicon, the figures and the motion. The wordmark itself is just Newsreader set at 500. **3**
9. **Layout and information.** The table reads band, words, charge, line, in the order a translator checks an invoice. The total spans two columns so it never wraps. **3**
10. **Motion.** Minimal, and correct for the register. **3**
11. **3D and spatial.** No 3D, as directed. Depth is one shadow level for the floating product panel, and nothing else floats. **3**
12. **Digital product.** A real pricing engine with honest limits. It needs grid and currency switching to show the rest of the product. **3**
13. **Image direction.** There is no imagery. The feature "shots" are live HTML in one consistent style, but they are thin next to the hero. **2**
14. **Accessibility.** Every measured check passes, including focus ring contrast in both themes. **3**
15. **Criticism (this review).** Scored by the agent that built the page (UX-EVAL-001). **2**

**Design total: 43/60**

## Findings
| ID | Severity (P0 to P3) | Where | What is wrong | Fix | Evidence |
|---|---|---|---|---|---|
| B-1 | P2 | Header, under 52rem | Section links are hidden; only the CTA and theme toggle remain | Keep "How it prices" as a text link down to 24rem, or add a two-item menu | UX-IA-004, UX-RSP-001 |
| B-2 | P3 | Composer | A rejected value got the highlighter, as if accepted | Fixed after scoring: rows with errors skip the sweep, and the alert carries the message | UX-INT-002 |
| B-3 | P3 | Features, 1440 | Shots are small against wide margins | Give the shot 7 of 12 columns and show the whole invoice with the grid printed beside it | screenshot B-L-f1 |
| B-4 | P3 | Composer | Client grid and currency cannot be tried, only read about | A client select that swaps the grid, and a rate field that adds the converted line | UX-COPY-008 |
| B-5 | P3 | Composer inputs | Inputs show 2148 while the totals show 3,404 | Text inputs with `inputmode="numeric"`, formatted on blur and parsed on input | UX-USE-010 |

Fixed during the review (not scored against the page): sideways scroll at 320 (header CTA, and a table that auto layout could not shrink); % inputs clipped on phones; the total wrapping onto two lines; the mark's navy F vanishing in dark theme; near-black inputs in dark theme; a currency example whose total did not match the calculator; the invoice total sitting below the fold at 1440×900.

## Not verified
- Real translators: nobody who invoices from CAT analyses has tried the calculator. That test is the one that matters.
- Screen readers: the table's reading order and the debounced status message were not heard in VoiceOver or NVDA.
- Devices and browsers: Chromium only, at emulated viewports. Number-input behaviour differs in Safari and Firefox, and on mobile keyboards.
- Copy: whether "100% and context" and the band boundaries match each CAT tool's report exactly.
