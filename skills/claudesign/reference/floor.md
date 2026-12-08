# The floor

Read this right before editing UI. These hold in every register. Each has a reason, so apply the reason
when a case is not listed.

## Structure and access

- **Real content in the DOM.** Every headline, number and label that WebGL, canvas or a particle effect
  draws also exists as real text: visible, or visually hidden with an accessible name. Screen readers,
  search, translation and find-in-page all read the DOM, not the canvas.
- **One `h1`, no skipped heading levels, landmarks present** (`header`, `nav`, `main`, `footer`). People
  using assistive tech navigate by these.
- **Keyboard reaches everything a pointer can,** including hold-to-enter gates, drag-to-explore and
  click physics. Each has a key or button equivalent, and focus is always visible (a 2px+ outline at
  3:1 against its surroundings).
- **Contrast:** body text 4.5:1, large text (24px, or 18.66px bold) 3:1, and UI boundaries and icons 3:1
  (WCAG 2.2 SC 1.4.3, 1.4.11). Text over WebGL or video is measured against the busiest frame it sits on,
  not the average.
- **Targets of at least 24×24 CSS px** (SC 2.5.8), and 44×44 for primary touch actions.
- **Nothing important waits on an animation.** Content that starts at `opacity: 0` for a reveal must be
  visible if the script fails, the observer never fires, or motion is reduced.

## Motion

- **`prefers-reduced-motion: reduce` gets a designed tier, not a broken one.** Replace travel with cuts
  or short fades, stop autoplaying loops and parallax, and render 3D as a still frame or a slow,
  user-driven view. The page must read as the same composition.
- **Animate `transform`, `opacity`, `clip-path` and `filter` (small radius) only.** Layout properties
  (width, height, top, margin) reflow every frame and stutter on mid-range phones.
- **Nothing flashes more than 3 times a second** (SC 2.3.1). Strobing light, glitch and rapid cuts can
  trigger seizures.
- **Scroll stays the user's.** Smooth scroll (Lenis) is fine. Hijacking that breaks keyboard scrolling,
  anchors, find-in-page or the back button is not. Long pinned sequences show progress and offer a skip.
- **Sound is opt-in,** starts muted or behind a clear gesture, has a persistent visible toggle, and
  remembers the choice.

## 3D and performance

- **Gate expensive scenes.** Check for WebGL, small viewports, `saveData`, reduced motion and low device
  memory before loading the full scene. Show a static frame of the same composition otherwise.
- **Pause what is offscreen** (IntersectionObserver plus `visibilitychange`) and render on demand when
  nothing moves.
- **Cap DPR at 2,** and drop to 1.5 or 1 when frame time exceeds budget.
- **Compress everything.** GLBs use Draco or Meshopt, textures use KTX2 (or AVIF/WebP for 2D), and
  power-of-two sizes are the default. The `budget` verb checks a folder.
- **First meaningful paint does not wait for the 3D.** The loader is a scene, and the DOM content behind
  it is real.

## Identity

- **No reflex defaults.** Inter, Roboto, Arial or a bare system stack chosen by nobody; a purple-to-blue
  gradient on white; a centered hero → three cards → CTA skeleton; emoji as icons; one radius on everything;
  cream + italic serif display + small-caps labels with no reason. Each is allowed only when `DIRECTION.md`
  declares it as a choice.
- **Tokens, not literals.** Colors, radii, spacing, durations and easings come from CSS custom properties
  (or the Tailwind theme). A hex code inside a component is a bug, because it breaks theming. Canvas and WebGL read
  the tokens once at init and on theme change, never every frame.
- **One easing family and a small duration set per site,** so the page moves like one physical system.
- **Copy says what this product does for whom,** in its own nouns. No hype words, no invented numbers or
  testimonials, and no exclamation marks in interface text.
