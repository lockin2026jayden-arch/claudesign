# Audit: file:///Users/jaydenlee/claudesign/research/self-review/a-cinematic/index.html

2026-12-08 · headful Chrome · CPU unthrottled · files in `/Users/jaydenlee/claudesign/research/self-review/a-cinematic/audit`

## Measured
| Check | Result | Threshold | Status |
|---|---|---|---|
| Text contrast failures | 0 of 23 text elements (13 sampled over images, video or canvas) | 0 | pass |
| Text under 12px | 0 | 0 | pass |
| Targets under 24px, not spaced | 0 at 1440, 0 at 834, 0 at 390 | 0 | pass |
| Targets under 44px on a phone | 2 of 9 | report | info |
| Focus visible on all interactive | 9 of 9 change when focused; 0 covered | all | pass |
| Focus ring contrast | 0 of 9 measured under 3:1 | 3:1 | pass |
| Heading order | 1 h1, 0 skipped levels | one h1, no skips | pass |
| Landmarks | main, nav, header, footer; skip link yes | main present | pass |
| CLS | 0.004 | < 0.1 | pass |
| First / largest contentful paint | 280 ms / 280 ms | LCP ≤ 2500 ms | pass |
| Transferred per viewport | 1440: 0.45 MB, 834: 0.45 MB, 390: 0.44 MB | mobile within budget | info |
| Long tasks over 50 ms during load | 1 (longest 75 ms) | ≤ 2 | pass |
| Frame time while scrolling | median 16.7 ms, p95 18.4 ms | ≤ 16.7 / 25 ms | pass |
| WebGL draw calls per frame | none at rest; renderer.info: 6 calls, 1156 triangles, 4 textures | ≤ 150 desktop | pass |
| Draws while canvas offscreen | 0 per second | 0 | pass |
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
- link "Neap" → #main
- link "How it works" → #beat-1
- link "Install" → #end
- button "Switch to dark theme"
- link "Install Neap" → #end
- link "See how it works" → #beat-1
- link "Read the docs (placeholder)" → #
- link "Back to top" → #main

## Heading outline
- h1 Tide heights, computed where your app runs
  - h2 Every harbour keeps its own rhythm
  - h2 Constants in, heights out
  - h2 One call per question
  - h2 Install

## Not verified
- Whether alt text, labels and link text are meaningful, and whether focus order makes sense: read them.
- Contrast over images, video and canvas is sampled from one frame per element; moving backgrounds can be worse.
- Parallax and scroll-linked motion under reduced motion are not measured; only motion at rest is.
- Hidden-tab rendering, real devices, real assistive technology and real users: none of these were used.
- Look at every screenshot. Measurements catch defects, not composition.
