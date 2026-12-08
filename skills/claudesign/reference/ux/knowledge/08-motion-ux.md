# 08 · Motion UX

**Research question:** When does motion help someone understand, and when does it cost them?

This is where Claudesign's cinematic ambitions and its UX veto meet head-on. The research is clear that
UI motion should mostly be brief, subtle feedback, and that scrolljacking and parallax carry real costs.
Cinematic sites use exactly those techniques. Claudesign's position: they can be earned, but only when the
motion carries the story or the product's meaning, the costs are mitigated record by record, and a
reduced-motion tier delivers the same content without them. The craft side (curves, choreography) is in
`craft/10-motion.md` and `cinematic/`.

---

### UX-MOT-001 · Every animation has a job: feedback, state change, orientation or signifier
- Principle: NN/g: animation in UX should be unobtrusive, brief and subtle, and used for feedback,
  communicating state changes, spatial (navigation) metaphors and enhancing signifiers. Apple HIG: add
  motion purposefully, supporting the experience without overshadowing it; gratuitous or excessive
  animation can distract and make people physically uncomfortable.
- User problem: Decorative motion competes with content for attention. NN/g notes that when many
  animations play at once, each one's power to draw attention is diminished.
- Why it works: Motion is preattentive; it pulls the eye whether people want it or not. Spent on a job, it
  explains. Spent on decoration, it distracts.
- Implementation: Write the job of each animation in the choreography sheet (`choreograph`): "explains
  that the card became the page", "shows where the menu came from". If no job can be written, remove it.
  For cinematic sites, the signature moment's job is the story beat; it is allowed once per scene.
- Effective examples: Shared-element transitions where a thumbnail grows into the project hero, keeping the
  spatial link between list and detail.
- Mistakes / anti-patterns: Everything fading up on scroll. Looping background motion behind text.
  Several attention-grabbing animations in one viewport.
- When it does not apply: Pure art pieces, declared in `DIRECTION.md`; they still need a reduced-motion
  tier.
- How to evaluate: Inventory every animation with its job and frequency. Pass: each has a job; no more
  than one attention-grabbing animation per viewport at a time.
- Sources: https://www.nngroup.com/articles/animation-purpose-ux/ ;
  https://www.nngroup.com/articles/animation-usability/ ;
  https://developer.apple.com/design/human-interface-guidelines/motion
- Confidence: established

### UX-MOT-002 · UI transitions last 100 to 500 ms; frequent interactions get the least motion
- Principle: NN/g: most UI animations should last 100 to 500 ms, depending on complexity and distance
  traveled. Material 3's duration tokens run from 50 ms (short1) to 900 ms (extra-long3) and pair entering
  elements with decelerating curves and exiting ones with accelerating curves. Apple HIG: generally avoid
  adding motion to UI interactions that occur frequently.
- User problem: Slow UI animation makes people wait for the interface on every interaction. Motion on
  frequent actions turns from pleasant to irritating within minutes.
- Why it works: Under ~100 ms, motion isn't perceived as motion. Over ~500 ms in UI, it reads as delay.
  Frequency multiplies the cost.
- Implementation: Use the tokens in `data/easings.json` (micro 140, small 220, medium 360, large 560).
  Entering: decelerate (`m3-emphasized-decelerate`, `cubic-bezier(0.05, 0.7, 0.1, 1)`). Exiting: accelerate,
  and shorter than entering. Cinematic scene transitions (900 to 1400 ms) are a different category: they
  happen rarely, carry story, and must never block input.
- Effective examples: Material's switch toggle, which NN/g cites as doing its whole feedback in about 100 ms.
- Mistakes / anti-patterns: 800 ms menu opens. A page transition that replays on every internal link.
  Hover animations longer than the hover.
- When it does not apply: Scroll-scrubbed timelines, where scroll position (not time) drives motion.
- How to evaluate: Record and measure durations, and count how often each animation plays in a typical
  session. Pass: UI transitions 100 to 500 ms; frequent ones at the short end or removed.
- Sources: https://www.nngroup.com/articles/animation-duration/ ;
  https://m3.material.io/styles/motion/easing-and-duration/tokens-specs ;
  https://developer.apple.com/design/human-interface-guidelines/motion
- Confidence: established

### UX-MOT-003 · Scrolljacking only for progressive disclosure that earns it, and never on everything
- Principle: NN/g's testing found that sites altering scroll pace or direction threaten user control,
  discoverability, attention, efficiency and task success. Where it's used anyway, their guidelines: the
  scrolljack must progressively disclose valuable information; tune the scroll rate; keep normal-scrolling
  sections on the page; don't change scroll direction; limit text inside it; avoid it on mobile.
- User problem: People have strong mental models of scroll: vertical, at a rate tied to their input.
  Pinned sections that eat several screens of scrolling, horizontal movement from a vertical wheel, and
  text that appears and vanishes cause disorientation and missed content. NN/g observed people struggling
  to comprehend text inside scrolljacks.
- Why it works: The guidelines keep the costs small enough that a real storytelling benefit can outweigh
  them. NN/g's positive example is Apple breaking down the features of the Apple Watch Ultra and mapping
  them to the device.
- Implementation: Answer NN/g's questions in `DIRECTION.md` before building: what purpose does it serve,
  what meaning is lost without it? Keep pinned sections short (scroll-length budget in
  `cinematic/scroll-physics.md`). Keep native scrolling (smooth-scroll libraries like Lenis interpolate but
  don't change direction or rate much; keep `lerp` near 0.1 and `syncTouch` off). Put key text outside the
  pinned scene too. On mobile, unpin and stack.
- Effective examples: Product feature breakdowns pinned for one or two screens with the text also listed
  below.
- Mistakes / anti-patterns: Whole pages of pinned scenes. Horizontal galleries driven by vertical scroll
  with no other way to move. Wheel-snapping that skips content.
- When it does not apply: A pure scroll film (the brief is the story), declared in `DIRECTION.md`, still with
  chapters, skip and a reduced-motion tier (`implementation.md#cinematic-ux`).
- How to evaluate: Time-to-content for key facts with normal scrolling; first-time visitors' comprehension
  of text inside scenes; mobile behavior. Pass: no scroll-direction change without a visible cue, key text
  available outside the scene, mobile unpinned.
- Sources: https://www.nngroup.com/articles/scrolljacking-101/
- Confidence: established

### UX-MOT-004 · Parallax costs speed, legibility and comfort; use it lightly
- Principle: NN/g found parallax often creates usability problems: content that's slow to appear, hard to
  read, or ignored. People scrolling quickly to scan didn't wait for parallax to load; on one Apple page,
  a participant saw blank screens because animated content hadn't appeared yet. WCAG's
  understanding of SC 2.3.3 names parallax as a commonly non-essential animation that can trigger
  vestibular disorders.
- User problem: Slow reveals hide content from fast scrollers. Layers moving at different speeds make some
  people dizzy.
- Why it works: Velocity differences are preattentive, which is why parallax grabs attention, and also why
  it is costly when overused.
- Implementation: Small depth offsets (a few percent of viewport), never on text people need to read,
  content present at rest (never `opacity: 0` until a trigger fires without a fallback). Disable under
  reduced motion.
- Effective examples: Background imagery drifting slightly behind static, readable text.
- Mistakes / anti-patterns: Text layers moving at different speeds. Content that only appears after a
  scroll trigger fires (blank if scrolled fast or if JS fails).
- When it does not apply: None of these costs vanish; parallax is always a trade.
- How to evaluate: Scroll fast through the page and screenshot; `audit` checks for content hidden at rest
  (elements with `opacity: 0` or off-screen transforms that never resolve). Pass: no blank screens, no text
  in parallax layers, disabled under reduced motion.
- Sources: https://www.nngroup.com/articles/parallax-usability/ ;
  https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- Confidence: established

### UX-MOT-005 · Anything that moves on its own for over 5 seconds can be paused
- Principle: SC 2.2.2 Pause, Stop, Hide (A): moving, blinking or scrolling content that starts
  automatically, lasts more than five seconds and is shown alongside other content has a way to pause,
  stop or hide it. Auto-updating content can be paused, stopped, hidden or have its frequency controlled.
  A loading animation can count as essential if no interaction is possible during it.
- User problem: Auto-rotating carousels and marquees distract people with attention deficits and move
  content away before it's read. NN/g describes a user who failed to find a target set in 98-point type
  because the panel auto-rotated every 5 seconds.
- Why it works: Control over motion lets people read at their own pace.
- Implementation: No auto-advancing carousels; if required, pause on hover and focus and provide a visible
  pause button. Marquees and looping backgrounds get a pause control (or stop after 5 s). Ambient 3D drift is
  "moving content": provide the site-wide motion toggle, and honor reduced motion.
- Effective examples: Movietape marquees with a visible pause button that also pauses on hover and focus.
- Mistakes / anti-patterns: Auto-rotating hero sliders. Infinite logo marquees with no pause. Looping
  video backgrounds with no control.
- When it does not apply: Animations under 5 s; essential motion (a progress indicator during a load
  where nothing can be done).
- How to evaluate: Wait 6 s on each section and list what still moves; find its control. Pass: every
  qualifying element can be paused by mouse and keyboard.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html ;
  https://www.nngroup.com/articles/auto-forwarding/
- Confidence: established

### UX-MOT-006 · Respect reduced motion with a designed tier, not an off switch
- Principle: SC 2.3.3 Animation from Interactions (AAA): motion animation triggered by interaction can be
  disabled unless essential. Scroll-linked movement beyond the scroll itself can trigger vestibular
  reactions (dizziness, nausea, headaches). Apple HIG: make motion optional; people prone to these effects
  turn on Reduce Motion.
- User problem: Cinematic sites rarely honor the setting: in Claudesign's teardown, only 5 of 14
  sites shipped a `prefers-reduced-motion` CSS rule (JS-side checks weren't visible to the probe, and
  apple.com toggles a `no-reduced-motion` class from script).
- Why it works: The OS setting is a clear, standing preference; honoring it costs nothing for everyone else.
- Implementation: Treat it as a tier (`floor.md`): full → reduced → static. Reduced keeps the content,
  composition and color, replaces camera moves and parallax with cuts or short crossfades (≤ 200 ms
  opacity), freezes ambient drift, keeps micro-feedback. Read it in CSS and JS:
  ```js
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = mq.matches; mq.addEventListener('change', e => { reduced = e.matches; applyTier(); });
  ```
  Also offer an on-page motion toggle for people who haven't set the OS preference.
- Effective examples: linear.app, figma.com and wisprflow.ai ship `prefers-reduced-motion` CSS rules
  (measured 2026-12-08).
- Mistakes / anti-patterns: `* { animation: none !important }` that leaves content stuck at `opacity: 0`.
  Ignoring the setting in WebGL and GSAP code. Removing feedback motion people need.
- When it does not apply: Essential motion (a progress indicator).
- How to evaluate: `audit` reruns the page with `prefers-reduced-motion: reduce` emulated and compares
  screenshots and motion. Pass: no camera moves or parallax, all content visible, nothing stuck.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html ;
  https://developer.apple.com/design/human-interface-guidelines/motion ;
  https://developer.apple.com/design/human-interface-guidelines/accessibility
- Confidence: established

### UX-MOT-007 · Nothing flashes more than three times a second
- Principle: SC 2.3.1 Three Flashes or Below Threshold (A): nothing flashes more than three times in any
  one-second period, unless the flash is below the general and red flash thresholds. Saturated red
  flashing is treated more strictly. The small-area allowance is based on a 341×256 CSS px block
  (a 10° field of central vision).
- User problem: Flashing content can trigger seizures, migraines, dizziness and nausea, and failing this
  affects the whole page, not one component.
- Why it works: Photosensitive reactions depend on frequency, area and color.
- Implementation: No strobe transitions, glitch effects with rapid full-frame luminance changes, or
  flickering lights in 3D scenes. Glitch and flicker effects stay small (well under the 341×256 block),
  slow (≤ 3/s) or low contrast. Treat saturated red flashes as off-limits.
- Effective examples: Glitch effects that shift hue and position subtly rather than flashing brightness.
- Mistakes / anti-patterns: Full-screen white flashes on impact. Rapid black-white cuts in a hyperspace
  tunnel.
- When it does not apply: Never.
- How to evaluate: Record suspect sequences at 60 fps and count large luminance reversals per second with a
  frame-difference script, or use a dedicated photosensitive-epilepsy analysis tool. Pass: ≤ 3 per second,
  or below thresholds.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
- Confidence: established

### UX-MOT-008 · Large or peripheral motion feels like self-motion; keep the frame stable
- Principle: Apple HIG: people are particularly sensitive to motion in peripheral vision, which can make
  them feel they or their surroundings are moving; when large objects move, lowering contrast or raising
  translucency helps, and instant directional changes during a quick fade can replace continuous movement.
  WCAG's understanding of SC 2.3.3 describes the same vestibular reactions on the web.
- User problem: Full-viewport camera flights, rolling horizons and zooming tunnels fill the field of view
  and trigger discomfort, especially on large monitors.
- Why it works: When most of the visual field moves, the brain reads it as the body moving.
- Implementation: Keep a stable reference (a fixed UI frame, a steady horizon) during camera moves.
  Avoid camera roll. Prefer dolly and slow pans over fast whips. Keep fast transitions short, or cut through
  a fade instead of flying. Lower contrast of large moving layers. Offer the reduced tier.
- Effective examples: Scene changes that cut on a dissolve rather than flying the camera between distant
  points.
- Mistakes / anti-patterns: Continuous camera roll tied to scroll. Hyperspace tunnels at full screen with no
  stable element.
- When it does not apply: Scenes with only small moving elements inside a static frame.
- How to evaluate: Review the choreography sheet for roll, speed and field coverage; test on a large
  monitor. Pass: no roll, a stable reference in every move, full-field motion short and optional.
- Sources: https://developer.apple.com/design/human-interface-guidelines/motion ;
  https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- Confidence: established (the principle); the camera recipes are practitioner consensus

### UX-MOT-009 · Motion must not decide when people can read or act
- Principle: Feedback must arrive fast (0.1 s, `UX-USE-001`), and people control pace (heuristic 3).
  Entrance animations, typing effects and kinetic headlines that gate content put the designer's timing
  above the reader's.
- User problem: Staggered reveals of 20 items take seconds to finish. Typewriter headlines can't be scanned.
  Content that appears only after a scroll trigger is missing for fast scrollers and when JS fails
  (`UX-MOT-004`).
- Why it works: People scan (`UX-VIS-001`); anything that slows reading costs comprehension.
- Implementation: Total stagger under ~300 ms per group. Content is visible in the HTML and CSS by default;
  JS adds motion as an enhancement (start states applied by a class JS sets, so no-JS shows everything).
  Text effects (split-letter reveals, scrambles) finish within ~600 ms and keep the full text in the
  accessible name (`UX-A11Y-010`).
- Effective examples: Headline reveals that complete before a reader could finish reading the line.
- Mistakes / anti-patterns: `opacity: 0` in the stylesheet for every section. Count-ups that take 3 s
  before the real number is readable.
- When it does not apply: Deliberate dramatic beats in a cinematic intro, once, skippable.
- How to evaluate: Load with JS disabled; scroll fast; time how long the key message takes to be readable.
  Pass: all content visible without JS, key message readable within 1 s of arrival.
- Sources: https://www.nngroup.com/articles/user-control-and-freedom/ ;
  https://www.nngroup.com/articles/response-times-3-important-limits/ ;
  https://www.nngroup.com/articles/parallax-usability/
- Confidence: practitioner consensus, built on established principles
