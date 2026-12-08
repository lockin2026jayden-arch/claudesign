# 07 · Accessibility

**Research question:** Who is locked out by this design, and what is the minimum that lets them in?

WCAG 2.2 AA is the floor, not the goal. Every record below cites the success criterion (SC) it rests on,
from the W3C "Understanding" documents. Cinematic sites fail accessibility in predictable places: text
that exists only in a canvas, scenes that can't be operated by keyboard, motion that can't be stopped,
sound that starts by itself, and contrast lost when text sits over moving 3D. The motion-specific SCs
(2.2.2, 2.3.1, 2.3.3) are in `08-motion-ux.md`. Craft-level detail is in `craft/14-accessibility.md`.

---

### UX-A11Y-001 · Everything works from the keyboard, with no traps
- Principle: SC 2.1.1 Keyboard (A): all functionality is operable through a keyboard interface, without
  specific timings for keystrokes, except where the function depends on the path of movement (freehand
  drawing). SC 2.1.2 No Keyboard Trap (A): if focus can move into a component by keyboard, it can move
  out by keyboard, and any non-standard way out is explained.
- User problem: Blind people and many people with motor impairments use the keyboard (or devices that
  emulate it). WebGL scenes, custom sliders, drag galleries and hold-to-enter gates often have no keyboard
  path at all.
- Why it works: The keyboard interface is the common denominator for most assistive technologies.
- Implementation: Use native elements (`<button>`, `<a href>`, `<input>`, `<dialog>`). For canvas objects,
  mirror each interactive object as a DOM button (visually positioned over the object, or in a list) that
  triggers the same action. Hold gestures also accept Enter/Space. Scroll scenes advance with arrow keys,
  Page Down and Space (they do if you don't block native scroll). Never `tabindex` > 0.
- Effective examples: Canvas galleries that render an off-screen-but-focusable list of project links, and
  move the camera to the focused project.
- Mistakes / anti-patterns: `div` with `onclick`. Focus trapped inside an embedded canvas. Keyboard handlers
  that `preventDefault()` on Space and arrows globally.
- When it does not apply: Path-dependent input (signatures, freehand drawing) is exempt; everything around
  it isn't.
- How to evaluate: Unplug the mouse; complete every task. Pass: all tasks complete, focus never stuck.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html ;
  https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html
- Confidence: established

### UX-A11Y-002 · Text contrast 4.5:1 (3:1 large); UI and graphics 3:1
- Principle: SC 1.4.3 Contrast (Minimum) (AA): text has a contrast ratio of at least 4.5:1, large text
  (18 pt, or 14 pt bold, which is about 24px or 18.67px bold) at least 3:1. Logotypes and pure decoration
  are exempt; brand guidelines are not an exemption. SC 1.4.11 Non-text Contrast (AA): visual information
  needed to identify UI components and their states, and parts of graphics needed to understand content,
  have at least 3:1 against adjacent colors.
- User problem: Thin, light, low-contrast text and faint control borders are unreadable for people with
  low vision or in bright light. Text over video or 3D changes contrast frame by frame.
- Why it works: Luminance contrast is what the visual system uses to resolve letterforms and edges.
- Implementation: Check every token pair with `claudesign.mjs palette`. Text over imagery gets a scrim or
  a solid backing; check the worst frame, not the average. Input borders, focus rings, toggles and icons
  that carry meaning meet 3:1. APCA (`palette` reports Lc too) is a useful second opinion, especially for
  light weights on dark backgrounds, but WCAG 2.2's ratio is the conformance test.
- Effective examples: `palette` derives `--text-muted` per palette to pass 4.5:1 on the field instead of using
  opacity.
- Mistakes / anti-patterns: Placeholder-gray labels. 1px `#E5E5E5` input borders on white. Hero type over a
  bright moving scene with no scrim.
- When it does not apply: Inactive (disabled) components and decoration.
- How to evaluate: `audit` computes text contrast from the DOM and samples text over canvas and video from
  screenshots across the scroll. Pass: no failures.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html ;
  https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
- Confidence: established

### UX-A11Y-003 · A visible focus indicator on every focusable element
- Principle: SC 2.4.7 Focus Visible (AA): any keyboard-operable interface has a mode where the focus
  indicator is visible. Without it, sighted keyboard users can't operate the page.
- User problem: `outline: none` resets, focus styles that only change color slightly, and focus on elements
  hidden behind canvases leave keyboard users lost.
- Why it works: The focus indicator is the keyboard user's pointer.
- Implementation: Use `:focus-visible` (shows for keyboard, not mouse clicks) with a 2px+ outline in a
  color that meets 3:1 against both the element and the background, offset by 2 to 3px. Test it on every
  surface (light, dark, over images).
  ```css
  :focus-visible { outline: 2px solid var(--focus, currentColor); outline-offset: 3px; border-radius: 2px; }
  ```
- Effective examples: Outline rings in the page's text color, which by construction contrast with the
  field.
- Mistakes / anti-patterns: Removing outlines globally. Focus styles that rely on a box-shadow clipped by
  `overflow: hidden`.
- When it does not apply: Never.
- How to evaluate: Tab through every page; `audit` flags focusable elements whose focused and unfocused
  screenshots don't differ. Pass: every stop visible.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html
- Confidence: established

### UX-A11Y-004 · Never use color alone to carry meaning
- Principle: SC 1.4.1 Use of Color (A): color is not the only visual means of conveying information,
  indicating an action, prompting a response or distinguishing an element.
- User problem: People with color vision deficiencies can't tell red errors from normal fields, links from
  text, or the current nav item from the others, when color is the only difference.
- Why it works: Shape, text, underline and icons survive any color perception.
- Implementation: Links in body text are underlined (or differ by more than color, with 3:1 contrast against
  the text and a non-color cue on hover and focus). Errors use an icon and text. Current nav items get a
  marker, weight change or underline. Charts use labels or patterns.
- Effective examples: Error states that combine red, an icon and a message (`UX-USE-005`).
- Mistakes / anti-patterns: Red/green status dots without labels. Current page shown only by accent color.
- When it does not apply: Never.
- How to evaluate: View the page in grayscale (DevTools rendering emulation). Pass: all meaning survives.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html
- Confidence: established

### UX-A11Y-005 · Canvas and 3D content has a text equivalent in the DOM
- Principle: SC 1.1.1 Non-text Content (A): all non-text content has a text alternative that serves the
  equivalent purpose. Controls have names that describe their purpose.
- User problem: Headlines rendered in WebGL, product details shown only in a 3D scene, and canvas-only
  navigation are invisible to screen readers and search engines.
- Why it works: A text alternative carries the same information through another channel.
- Implementation: Every word rendered in canvas also exists in the DOM (visually hidden or the real visible
  layer over the canvas). The canvas itself gets `role="img"` and an `aria-label` describing the scene if
  it carries meaning, or `aria-hidden="true"` if purely decorative. Interactive 3D objects are mirrored by
  named DOM controls (`UX-A11Y-001`).
- Effective examples: Refraction-through-type scenes that keep the real `<h1>` in the DOM and render a
  WebGL copy for the effect (`cinematic/composition-3d.md`).
- Mistakes / anti-patterns: An `<h1>` that exists only as a texture. `aria-label="canvas"`.
- When it does not apply: Purely decorative canvases (then `aria-hidden`).
- How to evaluate: `audit` reads the DOM headings and text at load and after scroll; screen reader pass of
  the core path. Pass: all meaningful text present as DOM text.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html
- Confidence: established

### UX-A11Y-006 · Targets at least 24×24 CSS px, or spaced so they can't be confused
- Principle: SC 2.5.8 Target Size (Minimum) (AA): pointer targets are at least 24×24 CSS px, or an
  undersized target is spaced so that a 24px circle centered on it doesn't intersect another target or its
  circle. Inline links in text are exempt.
- User problem: People with tremor or limited dexterity can't hit small, crowded targets.
- Why it works: Size and spacing reduce accidental activation of neighbors.
- Implementation: See `UX-RSP-003` for the full recommendation (44 to 48 for touch). Use 24 as the hard floor
  everywhere, including icon buttons, carousel dots, close buttons and footer social icons.
- Effective examples: Icon buttons with an invisible padded hit area.
- Mistakes / anti-patterns: 12px carousel dots in a row with 8px gaps.
- When it does not apply: Inline text links; targets whose size is set by the browser; cases where a
  specific presentation is essential (maps).
- How to evaluate: `audit` reports every target under 24×24 with its spacing. Pass: none fail.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- Confidence: established

### UX-A11Y-007 · Skip links, landmarks, headings, and focus never hidden
- Principle: SC 2.4.1 Bypass Blocks (A): a mechanism to skip repeated content. SC 2.4.11 Focus Not Obscured
  (Minimum) (AA, new in 2.2): a focused component is not entirely hidden by author content (sticky
  headers, cookie banners, chat widgets).
- User problem: Keyboard users tab through the whole header on every page. Focused elements slide under a
  sticky header or a fixed canvas overlay, so people can't see where they are.
- Why it works: Skip links and landmarks give direct routes; screen-reader users navigate by headings and
  landmarks far more than by tabbing.
- Implementation: A "Skip to content" link as the first focusable element (visible on focus). Landmarks:
  one `<header>`, `<nav aria-label>`, `<main>`, `<footer>`. One `<h1>` and a logical heading outline. For
  sticky headers, `html { scroll-padding-top: <header height>; }`. Keep cookie banners from covering the
  focused element (non-modal, at the bottom, dismissible).
- Effective examples: The UX skeleton that `build` writes first (semantic HTML, no CSS, no JS) gives
  landmarks and headings for free.
- Mistakes / anti-patterns: Every section heading an `<h2>` styled as a display line, with the real title in
  a `<div>`. Fixed overlays above the focus.
- When it does not apply: Single-screen pages with no repeated blocks still need landmarks and headings.
- How to evaluate: `audit` outputs the heading outline and landmarks and checks that each focused element
  is at least partly visible. Pass: skip link works, outline logical, no obscured focus.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html ;
  https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
- Confidence: established

### UX-A11Y-008 · Announce status changes without moving focus
- Principle: SC 4.1.3 Status Messages (AA): status messages (results counts, "Saved", errors after submit,
  loading done) can be determined programmatically so assistive technology announces them without moving
  focus.
- User problem: Screen-reader users don't know a form was sent, a filter returned zero results, or a scene
  finished loading.
- Why it works: Live regions push the message to the screen reader at the moment it matters.
- Implementation: `role="status"` (polite) for confirmations and progress, `role="alert"` for errors that
  need immediate attention. Insert text into a region that already exists in the DOM. Announce loader
  milestones sparingly ("Loading experience, 40%", then "Ready"), not every percent.
- Effective examples: "Copied" confirmations placed in a `role="status"` span next to the button.
- Mistakes / anti-patterns: Announcing every frame of a counter. Moving focus to toast messages.
- When it does not apply: Changes that already move focus by design (opening a dialog).
- How to evaluate: Screen reader pass of each action. Pass: every status change announced once.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
- Confidence: established

### UX-A11Y-009 · No memory tests to log in, no re-entering what was already given, help in one place
- Principle: Three SCs new in WCAG 2.2: 3.3.8 Accessible Authentication (Minimum) (AA): no cognitive
  function test (remembering a password, solving a puzzle) unless there's an alternative or a mechanism to
  help, such as allowing paste and password managers. 3.3.7 Redundant Entry (A): information already given
  in the same process is auto-filled or selectable. 3.2.6 Consistent Help (A): help mechanisms repeated
  across pages appear in the same relative order.
- User problem: People with cognitive disabilities can't solve puzzles, memorize passwords or retype codes.
  Re-entering addresses wears everyone down. Help that moves around is hard to find when needed.
- Why it works: Each removes a memory or problem-solving burden from a task that doesn't need one.
- Implementation: Allow paste in all fields, use `autocomplete="current-password"`/`one-time-code`, offer
  passkeys or email links. "Same as shipping" for billing. Keep the help/contact link in the same place in
  the header or footer on every page.
- Effective examples: Sign-in with passkey or magic link alongside the password.
- Mistakes / anti-patterns: Blocking paste in password fields. CAPTCHAs with no alternative. Asking for
  email twice ("confirm email").
- When it does not apply: Re-entry needed for security (confirming a new password) is allowed by 3.3.7.
- How to evaluate: Run the sign-in and checkout flows. Pass: paste works, no repeated entry, help in a
  consistent spot.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html ;
  https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html ;
  https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html
- Confidence: established

### UX-A11Y-010 · The visible label is part of the accessible name
- Principle: SC 2.5.3 Label in Name (A): for components with visible text labels, the accessible name
  contains the visible text. Best practice: it starts with that text.
- User problem: Voice-control users say what they see ("Click Get started"). If the button's
  `aria-label` is "Begin onboarding flow", the command fails.
- Why it works: Speech commands match visible labels to programmatic names.
- Implementation: Prefer visible text as the name (no `aria-label` at all). If you add context, put the
  visible text first: `aria-label="Read more about the igloo case study"` for a "Read more" link (better
  still, write a descriptive visible label, `UX-COPY-004`).
- Effective examples: Icon-plus-text buttons whose name is the text.
- Mistakes / anti-patterns: Split-letter animated headings whose spans make the name read "G e t s t a r t
  e d" (set `aria-label` on the parent with the full text, and `aria-hidden` on the letter spans).
- When it does not apply: Icon-only controls (no visible text), which still need a name (1.1.1, 4.1.2).
- How to evaluate: Compare accessible names (DevTools accessibility pane, `audit`) with visible text. Pass:
  every name contains the visible label.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html
- Confidence: established

### UX-A11Y-011 · Sound never starts by itself, and can always be stopped
- Principle: SC 1.4.2 Audio Control (A): if audio plays automatically for more than 3 seconds, there is a
  way to pause or stop it, or to control its volume independently of the system volume. Because
  autoplaying audio interferes with screen readers, failing this affects the whole page.
- User problem: Ambient beds that start on load drown out screen readers and embarrass people in public.
- Why it works: Control over sound returns the page to the visitor.
- Implementation: Never autoplay (browsers mostly block it anyway). Offer sound at the gate or via a
  visible, keyboard-operable toggle with a clear state, remembered across visits
  (`cinematic/sound.md`). Pause on `visibilitychange`.
- Effective examples: Primland's explicit "Enter with sound / Enter without sound" choice.
- Mistakes / anti-patterns: Sound that starts on the first scroll (a gesture technically unlocks audio, but
  people didn't ask for sound). A mute icon with no visible state.
- When it does not apply: Audio shorter than 3 s still needs to be opt-in by Claudesign's own floor.
- How to evaluate: Load the page and listen; tab to the toggle; reload. Pass: silence until chosen, toggle
  reachable and persistent.
- Sources: https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html
- Confidence: established
