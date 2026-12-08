# 03 · Interaction design

**Research question:** How does someone know what is interactive, what it will do, and that it did it?

Every interaction has three moments: before (can I act on this, and what will happen?), during (is it
responding?) and after (did it work?). Cinematic sites tend to perfect "during" (the hover glow, the
magnetic pull) and neglect "before" (is this text a link?) and "after" (did my click register while the
scene was loading?).

---

### UX-INT-001 · Interactive things must look interactive
- Principle: Signifiers are perceptible cues that show where action is possible: shape, color, borders,
  underlines, placement, convention. Don Norman's term, used by NN/g.
- User problem: Flat and minimal styles strip signifiers. Links styled like body text, ghost buttons
  with faint outlines, and 3D objects that may or may not be clickable leave people hunting.
- Why it works: In NN/g's eyetracking study, pages with weak signifiers needed more fixations and more
  time than the same pages with strong ones: more effort for the same task.
- Implementation: Text links differ from body text in at least two ways (color plus underline, or color
  plus weight). Buttons have a filled or clearly bordered shape. Clickable 3D objects get a hover state
  *and* a visible hint before hover (a label, a ring, a "click to open" cue). The cursor changes to a
  pointer over anything clickable, including WebGL hit areas.
- Effective examples: stripe.com's links use the brand indigo (`rgb(83, 58, 253)` measured) against slate
  body text, a clear difference in both hue and lightness.
- Mistakes / anti-patterns: Ghost buttons as the primary CTA. Hover-only discovery (people on touch never
  hover). Clickable canvas objects with no cue at all.
- When it does not apply: Dense expert UIs where convention is learned (a spreadsheet's cells), and
  decorative elements that truly aren't interactive (which should then not react to hover either).
- How to evaluate: A five-second screenshot test: ask what is clickable. In an audit, compare link styles
  with body text. Pass: all interactive elements identified, links differ from text by more than color
  alone (see `UX-A11Y-004`).
- Sources: https://www.nngroup.com/articles/clickable-elements/ ;
  https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/
- Confidence: established

### UX-INT-002 · Design all five states of every control
- Principle: Buttons and controls have at least five states: enabled, disabled, hover, focus and pressed.
  Each must be distinguishable. Material 3 expresses hover, focus, press and drag as state layers: an
  overlay in the content color at +8% (hover), +10% (focus), +10% (press) and +16% (drag) opacity.
- User problem: Without states, people can't tell whether a control is available, whether the pointer is on
  it, where keyboard focus is, or whether a press registered.
- Why it works: Each state answers a different question at a different moment. State layers make the
  system consistent, because one rule covers every component.
- Implementation:
  ```css
  .btn { --layer: 0%; background: color-mix(in oklab, var(--accent), var(--text-on-accent) var(--layer)); }
  .btn:hover { --layer: 8%; }
  .btn:focus-visible { --layer: 10%; outline: 2px solid var(--text); outline-offset: 3px; }
  .btn:active { --layer: 10%; transform: translateY(1px); }
  .btn:disabled { opacity: .45; cursor: not-allowed; }
  ```
  Focus needs its own visible indicator (outline), not only the overlay, because it is how keyboard users
  track position (`UX-A11Y-003`).
- Effective examples: Material 3 component states documented as state layers.
- Mistakes / anti-patterns: `outline: none` with no replacement. Disabled buttons that look enabled, or
  that give no reason they're disabled. Pressed states longer than the action.
- When it does not apply: All interactive controls need these. Disabled is only needed where a control can
  be unavailable.
- How to evaluate: Tab through and hover every control; screenshot each state. Pass: five distinguishable
  states and a focus indicator visible on every focusable element.
- Sources: https://www.nngroup.com/articles/button-states-communicate-interaction/ ;
  https://m3.material.io/foundations/interaction/states/state-layers
- Confidence: established

### UX-INT-003 · Respond within 0.1 s; open hidden content only on clear intent
- Principle: Visual feedback that an element is interactive must appear within 0.1 seconds to feel
  instantaneous. Hidden content opened by hover (mega menus, previews) should wait until the pointer pauses
  on the target for about 0.3 to 0.5 seconds, or open immediately on click or tap.
- User problem: Hover menus that open as the pointer passes over them on its way somewhere else cover the
  page and switch submenus unexpectedly. Hover feedback that lags makes the interface feel broken.
- Why it works: 0.1 s is the perceptual limit for direct manipulation (`UX-USE-001`). The intent delay
  separates "passing through" from "stopping here".
- Implementation: Hover style changes immediately (CSS transition ≤ 100ms). Hover-opened panels: open after
  a ~300ms pause, close after a short grace delay, and tolerate diagonal movement toward the submenu.
  Always also open on click and keyboard (Enter/Space, arrow keys in menus).
- Effective examples: Mega menus that open on click and on deliberate hover, with a grace period when the
  pointer cuts a corner on the way to the submenu.
- Mistakes / anti-patterns: Menus that open on pointer entry with no delay. Hover-only menus with no click
  or keyboard path. Magnetic or tilt effects whose damping makes the element lag far behind the pointer.
- When it does not apply: Touch devices have no hover; open on tap.
- How to evaluate: Move the pointer across the nav quickly; panels shouldn't open. Rest on an item; it
  should open. Pass: no accidental opens, hover feedback ≤ 100ms.
- Sources: https://www.nngroup.com/articles/timing-exposing-content/ ;
  https://www.nngroup.com/articles/response-times-3-important-limits/
- Confidence: established

### UX-INT-004 · Hover and focus popups must be dismissible, hoverable and persistent
- Principle: WCAG 1.4.13 Content on Hover or Focus (AA): content that appears on hover or focus can be
  dismissed without moving the pointer or focus (usually Esc), can be hovered itself without disappearing,
  and stays until dismissed or no longer relevant.
- User problem: Tooltips that vanish when the pointer moves onto them can't be read by people using
  magnifiers. Popups that cover content and can't be dismissed block the page.
- Why it works: People with low vision, tremor or slow pointing need time and a way to clear the screen.
- Implementation: Esc closes any hover or focus popup. A gap-free hover bridge (or a short close delay) lets
  the pointer reach the popup. Don't auto-hide on a timer. Tooltips hold brief, non-essential microcontent
  (NN/g: never information vital to the task) and work on keyboard focus too.
- Effective examples: Icon buttons whose tooltip appears on focus and on hover, and closes with Esc.
- Mistakes / anti-patterns: Tooltips as the only place a field's requirements are stated. Error messages in
  tooltips (NN/g advises against this for forms).
- When it does not apply: Browser-native `title` tooltips are outside the author's control, and the SC
  doesn't apply to them, but they are a poor substitute anyway.
- How to evaluate: Hover, move onto the popup, press Esc; repeat with keyboard focus. Pass: all three
  behaviors hold.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html ;
  https://www.nngroup.com/articles/tooltip-guidelines/
- Confidence: established

### UX-INT-005 · Modals only for what must interrupt
- Principle: Modal dialogs disable the page behind them and demand a response. They are right for
  critical warnings, for information required to continue, and for steps that save significant work. They
  are wrong for nonessential information, during high-stakes flows like checkout, and for decisions that
  need information the modal hides.
- User problem: Modals for newsletters, cookie walls, feature announcements and "Enter the experience"
  prompts interrupt people before they have seen anything, and train them to close dialogs without reading.
- Why it works: Interruption has a cost, and people learn to dismiss whatever interrupts often.
- Implementation: Prefer nonmodal patterns (inline banners, side panels) for anything optional. When a modal
  is right: use `<dialog>` with `showModal()` (gives focus trapping and Esc), a clear title, a specific action
  label, and return focus to the trigger on close.
- Effective examples: NN/g's guidance list; native `<dialog>` handles focus and Esc correctly.
- Mistakes / anti-patterns: A modal on page load. Stacked modals. Modals with no close button. Modal
  "lightboxes" for 3D product views with no Esc.
- When it does not apply: A gate that chooses sound (`UX-IA-010`) is a legitimate interruption only if it
  is quick, keyboard operable and skippable.
- How to evaluate: Count modals in the core path and on load. Pass: none on load except legally required
  consent, each one essential, all close with Esc and return focus.
- Sources: https://www.nngroup.com/articles/modal-nonmodal-dialog/
- Confidence: established

### UX-INT-006 · Microinteractions pair one trigger with one small, local response
- Principle: A microinteraction is a trigger-feedback pair: a user action or system change, answered by a
  narrow, contextual change in the UI, usually next to the trigger.
- User problem: Without local feedback, people don't know whether a toggle took effect, a copy worked or a
  like was saved. With overblown feedback (full-screen bursts for small actions), they're distracted.
- Why it works: Feedback placed at the trigger is seen without searching, and its small scale matches the
  action's importance.
- Implementation: Feedback at the point of action: "Copied" replacing the copy icon for 1.5s, a checkmark
  on save, a toggle that animates for about 100ms (Material's switch does its whole feedback in about
  that time, per NN/g). Announce non-visual changes with a live region (`UX-A11Y-008`).
- Effective examples: Copy buttons in code blocks that change to "Copied" in place.
- Mistakes / anti-patterns: Toasts far from the action for trivial confirmations. Confetti for routine
  actions. Microinteractions that block further input while they play.
- When it does not apply: Errors that need attention beyond the local area (see `UX-USE-005`).
- How to evaluate: Trigger every action and look for local feedback within 0.1s. Pass: every action
  confirmed in place.
- Sources: https://www.nngroup.com/articles/microinteractions/ ;
  https://www.nngroup.com/articles/animation-duration/
- Confidence: established

### UX-INT-007 · Every drag, path or multi-finger gesture needs a single-pointer alternative
- Principle: WCAG 2.5.7 Dragging Movements (AA): anything done by dragging can also be done with a single
  pointer without dragging. WCAG 2.5.1 Pointer Gestures (A): anything that uses multipoint or path-based
  gestures can be done with a single pointer without a path.
- User problem: Drag-to-explore galleries, orbit-only 3D viewers, swipe-only carousels and pinch-only zoom
  exclude people who can't drag (tremor, head pointers, some switch users).
- Why it works: Taps and clicks are the most widely available input.
- Implementation: Drag galleries get previous/next buttons. Orbit viewers get buttons or keys to rotate
  and zoom. Sliders accept a click on the track and arrow keys. "Drag to explore" canvases offer
  click-to-focus on items.
- Effective examples: 3D product viewers with rotate buttons alongside the orbit control.
- Mistakes / anti-patterns: Drag as the only way to reach content. Hiding the alternative buttons on
  desktop because "people can drag".
- When it does not apply: When dragging is essential (freehand drawing, signatures).
- How to evaluate: Complete every drag interaction using only clicks, then only keys. Pass: all doable.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html ;
  https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html
- Confidence: established

### UX-INT-008 · Custom cursors decorate; they never replace the pointer's job
- Principle: The system cursor is a precise, familiar indicator of position and of what can be clicked.
  A custom cursor must keep both jobs.
- User problem: Cursor followers that lag behind the real position, hide the system cursor, or cover the
  target make pointing imprecise. They also add work for people using screen magnifiers and custom
  high-visibility system cursors.
- Why it works: Pointing accuracy depends on seeing exactly where the hotspot is, with no delay.
- Implementation: Keep the native cursor visible (or replace it with a CSS `cursor: url()` image, which
  moves with no lag). A follower element can trail as decoration, with damping fast enough (λ ≈ 12, see
  `data/easings.json`) and `pointer-events: none`. Disable it on touch, with reduced motion, and when the
  OS cursor is enlarged (you can't detect that, so keep the native one).
- Effective examples: None of the five SaaS references sets a custom cursor (computed body cursor `auto`
  or `default` on linear.app, stripe.com, apple.com, figma.com and wisprflow.ai).
- Mistakes / anti-patterns: `cursor: none` on the whole page. A large blob that hides the text under it. A
  follower that runs on the main thread and stutters while scenes load.
- When it does not apply: Canvas-only creative tools where the cursor *is* the brush, with a precise
  crosshair.
- How to evaluate: Check computed `cursor` on body and links; move fast over small targets. Pass: native
  or CSS cursor visible, and a follower never blocks clicks.
- Sources: Practitioner consensus, grounded in https://www.nngroup.com/articles/fitts-law/ and the
  Claudesign teardown measurements (2026-12-08)
- Confidence: practitioner consensus
