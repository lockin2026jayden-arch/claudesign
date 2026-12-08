# Audit: file:///Users/jaydenlee/claudesign/research/self-review/b-saas/index.html

2026-12-08 · headful Chrome · CPU unthrottled · files in `/Users/jaydenlee/claudesign/research/self-review/b-saas/audit`

## Measured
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

## Findings
None from the measured checks.

## Links and buttons
Read each name on its own: does it say where it goes or what it does (`UX-COPY-004`)?
- link "Skip to content" → #main
- link "Fairword, back to top" → #main
- link "How it prices" → #pricing
- link "Currencies" → #currency
- link "Join the waitlist" → #waitlist
- button "Switch to dark theme"
- link "Join the waitlist" → #waitlist
- link "How it prices" → #pricing
- button "Join the waitlist"
- link "Back to top" → #main

## Heading outline
- h1 Invoices that price fuzzy matches the way you do
  - h2 Invoice from analysis
  - h2 Your grid, written on the invoice
    - h3 One grid per client
      - h4 Agency client
      - h4 Direct client
    - h3 Minimum fees that say so
    - h3 Invoice in your client's currency
  - h2 We are building this

## Not verified
- Whether alt text, labels and link text are meaningful, and whether focus order makes sense: read them.
- Contrast over images, video and canvas is sampled from one frame per element; moving backgrounds can be worse.
- Parallax and scroll-linked motion under reduced motion are not measured; only motion at rest is.
- Hidden-tab rendering, real devices, real assistive technology and real users: none of these were used.
- Look at every screenshot. Measurements catch defects, not composition.
