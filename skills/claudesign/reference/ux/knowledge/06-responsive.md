# 06 · Responsive design and input

**Research question:** What changes when the screen shrinks and the pointer becomes a finger?

Responsive design is not one layout squeezed to fit. Each context changes what people can see at once,
how precisely they can point, whether they can hover, and how much power and bandwidth the device has.
Cinematic sites often design at 1440px and port down, which is where scroll scenes break, text collides
with 3D subjects, and targets shrink below what a finger can hit. The opposite failure exists too: a
mobile pattern ported up to desktop (`UX-RSP-002`).

---

### UX-RSP-001 · Decide per device what to show, from what people need there
- Principle: Responsive design delivers one site across devices, but content, design and performance must
  each be considered per device. NN/g notes that decisions about hiding content or changing appearance
  should be based on knowledge of users and their needs.
- User problem: Content hidden on mobile because it "didn't fit" is often what mobile visitors came for.
  Heavy 3D and video shipped to phones on cellular data make pages slow or unusable.
- Why it works: Device context changes priorities (on a phone: opening hours, pricing, contact) and
  constraints (bandwidth, GPU, battery).
- Implementation: Write a per-breakpoint content priority in `DIRECTION.md`. Keep the same core content
  everywhere; adapt presentation. For 3D: lighter assets and lower DPR on mobile, the static tier on
  low-power devices (`cinematic/assets-pipeline.md` budgets), and no 3D at all when it adds nothing on a
  small screen.
- Effective examples: Hero scenes that swap to a poster image or a short video loop on phones.
- Mistakes / anti-patterns: `display: none` on whole sections at small widths. The same 8 MB of 3D on a
  phone as on a desktop.
- When it does not apply: Never; every site is seen on several devices.
- How to evaluate: Compare content inventories across 1440, 834 and 390 widths; `audit` reports transfer
  size per viewport. Pass: no core content missing, mobile within budget.
- Sources: https://www.nngroup.com/articles/responsive-web-design-definition/
- Confidence: established

### UX-RSP-002 · Mobile first does not mean mobile only
- Principle: Mobile navigation patterns ported unchanged to desktop make navigation less used and the
  experience worse. NN/g generally recommends against hidden navigation on desktop.
- User problem: A design built for 390px and scaled up leaves a hamburger in a vast header, a single narrow
  column on a 1440px screen, and tap-sized spacing that wastes room.
- Why it works: Each platform has its own conventions and constraints; desktop has the space to show
  navigation and content side by side.
- Implementation: Design at least three compositions (phone, tablet, desktop) rather than one fluid one.
  Show navigation on desktop (`UX-IA-004`). Use the space for multi-column layouts where content benefits.
- Effective examples: Sites whose header shows full navigation above about 1024px and collapses to a
  labelled "Menu" button below.
- Mistakes / anti-patterns: One max-width column on all screens. A hamburger on desktop.
- When it does not apply: Deliberately minimal single-column editorial pages, where the measure is the point.
- How to evaluate: Screenshot at 1440px and judge whether the layout uses desktop conventions. Pass:
  navigation visible, layout adapted, not just stretched.
- Sources: https://www.nngroup.com/articles/mobile-first-not-mobile-only/
- Confidence: established

### UX-RSP-003 · Touch targets: about 1 cm physical, never under 24 CSS px, ideally 44 to 48
- Principle: NN/g, citing Parhi, Karlson and Bederson, sets the minimum touch target for fast, accurate
  selection at 1 cm × 1 cm. Apple's HIG recommends a 44×44 pt hit region on iOS. Material 3 suggests 48×48 dp
  (about 9 mm). WCAG 2.5.8 (AA) sets the floor at 24×24 CSS px, or enough spacing around smaller targets.
- User problem: Small targets are slow to hit and cause errors ("fat finger"), especially when crowded.
  NN/g notes spacing alone doesn't rescue a target that is itself too small.
- Why it works: A fingertip is imprecise and hides what it touches.
- Implementation: Minimum 44×44 CSS px for touch controls, 24×24 as the hard floor anywhere. Extend hit
  areas with padding or a pseudo-element rather than enlarging the visual. Space adjacent targets apart.
  ```css
  .icon-btn { position: relative; inline-size: 24px; block-size: 24px; }
  .icon-btn::after { content: ""; position: absolute; inset: -10px; } /* 44px hit area */
  ```
- Effective examples: Apple HIG's per-platform table (44 pt default and 28 pt minimum on iOS).
- Mistakes / anti-patterns: 16px close icons on overlays. Dense inline links in mobile nav. Small dots as
  the only carousel controls.
- When it does not apply: Inline text links within sentences are exempt from WCAG 2.5.8, but make them
  comfortable where you can.
- How to evaluate: `audit` lists targets under 24×24 and under 44×44 at the mobile viewport. Pass: none
  under 24, none under 44 for primary touch controls.
- Sources: https://www.nngroup.com/articles/touch-target-size/ ;
  https://developer.apple.com/design/human-interface-guidelines/accessibility ;
  https://m3.material.io/foundations/designing/structure ;
  https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- Confidence: established

### UX-RSP-004 · No hover on touch: every hover reveal needs a tap path
- Principle: Touchscreens have no hover. Tooltips and hover-triggered content work only with a mouse or
  keyboard (NN/g's tooltip guidance says as much).
- User problem: Cinematic hover effects that reveal information (project titles over thumbnails, liquid
  reveals of a second image, hover-to-preview video) show nothing on phones, so the information is lost.
- Why it works: Input capability, not screen size, determines whether hover exists.
- Implementation: Gate hover effects with `@media (hover: hover) and (pointer: fine)`. On touch, show the
  revealed information by default, or on first tap with a clear second-tap action. Never put essential
  information only behind hover.
  ```css
  .card-meta { opacity: 1; }
  @media (hover: hover) and (pointer: fine) { .card-meta { opacity: 0; } .card:hover .card-meta, .card:focus-within .card-meta { opacity: 1; } }
  ```
- Effective examples: Work grids that show titles under thumbnails on touch and reveal them on hover on
  desktop.
- Mistakes / anti-patterns: Detecting touch by screen width. Hover-only reveals with no focus equivalent.
- When it does not apply: Purely decorative hover (a subtle tilt) can simply be absent on touch.
- How to evaluate: Emulate a touch device; check every hover reveal. Pass: all information reachable by tap.
- Sources: https://www.nngroup.com/articles/tooltip-guidelines/ ;
  https://www.nngroup.com/articles/touch-target-size/
- Confidence: established

### UX-RSP-005 · Reflow at 320 px without horizontal scrolling
- Principle: WCAG 1.4.10 Reflow (AA): content works at 320 CSS px wide (vertical scrolling content)
  without loss of information or two-dimensional scrolling. 320px is equivalent to 1280px zoomed to 400%.
- User problem: People who zoom to read large text get lines that run off screen, so they scroll sideways
  for every line.
- Why it works: One scroll direction keeps reading continuous.
- Implementation: Fluid layouts and type (`clamp()`), no fixed widths on text containers, wrapping for long
  words and URLs (`overflow-wrap: anywhere`), images `max-inline-size: 100%`. Pinned horizontal-scroll
  sections become vertical stacks at small widths. Test at 400% zoom.
- Effective examples: Big hero type set with `clamp()` so the longest word still fits at 320px.
- Mistakes / anti-patterns: Fixed 1200px stages for scroll scenes. Display headlines with a single long
  word that overflows.
- When it does not apply: Content that needs 2D layout to be understood (maps, data tables, diagrams,
  games, toolbars) is exempt, but the page around it isn't.
- How to evaluate: Set the viewport to 320×256 and zoom 400% at 1280. Pass: no horizontal page scroll, no
  clipped content.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html ;
  https://www.nngroup.com/articles/scrolling-and-scrollbars/
- Confidence: established

### UX-RSP-006 · Sticky headers: small, high-contrast, calm, and only if needed
- Principle: Persistent headers help when they give quick access to navigation, search or utilities without
  scrolling up. They need to be small (maximize content-to-chrome ratio), contrast with content, animate
  minimally, and fit a real need. A partially persistent header (reappearing on scroll up) is often a good
  compromise.
- User problem: Tall sticky headers eat a large share of a phone screen. Translucent headers over busy
  content become unreadable. Headers that animate on every scroll distract.
- Why it works: Access without cost: the header is there when wanted and small when not.
- Implementation: Height as small as readable text and 1 cm targets allow. Solid or strongly blurred
  backgrounds. Hide on scroll down, show on scroll up, with a short transition. Make sure it never covers
  focused elements (`scroll-padding-top`, see `UX-A11Y-007`).
- Effective examples: Headers that collapse to a compact bar after the hero.
- Mistakes / anti-patterns: 120px sticky headers on mobile. Glass headers with low-contrast text over 3D.
  Sticky headers on top of sticky section titles.
- When it does not apply: Short pages, and immersive scenes where a minimal persistent menu button is
  enough.
- How to evaluate: Measure header height as a share of the viewport at 390×844; tab through content and
  check focus isn't hidden. Pass: under about 10% of viewport height, focus never hidden.
- Sources: https://www.nngroup.com/articles/sticky-headers/
- Confidence: established

### UX-RSP-007 · Know the input matrix and test each column
- Principle: A page is operated by mouse, touch, pen, keyboard, screen reader, voice and switch, often
  mixed on one device. Each needs a complete path.
- User problem: Teams test with a mouse only. Touch users miss hover content, keyboard users get trapped in
  canvas widgets, screen-reader users hear nothing from WebGL scenes.
- Why it works: Coverage by input, not by device, catches the failures that device testing misses.
- Implementation: Use the matrix in `implementation.md` (input × interaction). Use pointer events (not
  separate mouse and touch handlers). Respect `pointer: coarse`. Provide keyboard equivalents for every
  pointer interaction (`UX-A11Y-001`).
- Effective examples: Canvas experiences that expose their interactive objects as a list of DOM buttons.
- Mistakes / anti-patterns: `mousemove`-only interactions. Scroll scenes that only respond to the wheel
  (and not to keys, touch or scrollbar drags).
- When it does not apply: Never.
- How to evaluate: Run the core path with mouse, touch emulation, keyboard only, and a screen reader. Pass:
  all four complete it.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html ;
  https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html
- Confidence: established
