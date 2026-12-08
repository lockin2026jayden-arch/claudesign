# 04 · Usability: status, control and errors

**Research question:** How do we keep people informed, in control and out of errors?

These records cover Nielsen's core heuristics as they play out on real pages: visibility of system status,
user control and freedom, error prevention and recovery, and consistency. Cinematic sites are most
exposed on status (loaders that lie about progress, scenes that start late) and on control (back buttons
that don't work in single-page scroll stories, no way to stop sound or motion).

---

### UX-USE-001 · Design to the three response-time limits
- Principle: Nielsen's three limits, rooted in perception research going back to 1968: about **0.1 s**
  feels instantaneous, **1 s** keeps the flow of thought (the delay is noticed), and **10 s** is about
  the limit for keeping attention on the task.
- User problem: Interfaces that treat all waits alike either show spinners for 200ms flickers or leave
  people staring at nothing for five seconds.
- Why it works: The limits come from human perception, not technology, so they haven't changed as
  hardware has.
- Implementation:
  | Expected wait | Feedback |
  |---|---|
  | < 0.1 s | None beyond the result |
  | 0.1 to 1 s | None needed, but the interface shouldn't freeze. Change the trigger's state (pressed, busy cursor) |
  | 1 to 10 s | Indeterminate indicator (spinner, skeleton) |
  | > 10 s | Percent-done indicator with an estimate, and let people do something else |
  Nielsen notes that a percent-done bar for 2 to 10 s operations can itself be stressful.
- Effective examples: Buttons that switch to a busy state on press and keep their width so the layout
  doesn't jump.
- Mistakes / anti-patterns: A spinner that flashes for 150ms. Cinematic loaders that run for 6 s with a
  fake counter (`UX-USE-003`). Scenes that block input during a 1.5s intro on every visit.
- When it does not apply: Never; the limits are human constants.
- How to evaluate: Measure real durations with `audit` (long tasks, first and largest contentful paint)
  and time the slowest interactions by hand. Pass: every wait over 1 s has feedback, and none over 10 s lacks an estimate.
- Sources: https://www.nngroup.com/articles/response-times-3-important-limits/
- Confidence: established

### UX-USE-002 · Match the loading indicator to the wait and the scope
- Principle: Progress indicators make waits more tolerable: people are more satisfied and willing to wait
  longer when they see one. NN/g's guidance: use one for anything over about 1 s; spinners suit waits of
  2 to 10 s; skeleton screens suit full-page loads under 10 s; anything over 10 s needs a percent-done bar
  with an estimate. Under 1 s, show neither.
- User problem: A blank screen reads as broken. A spinner for a whole page gives no sense of what is coming.
- Why it works: Skeletons show the page's structure, so people start building a mental model of it before
  the content arrives. Percent-done bars answer "how long?", which is the question people have after
  ~10 s.
- Implementation: Skeletons for full pages and lists, matching the final layout (so nothing shifts on
  arrival). Spinners for single modules (one card, one video). Determinate bars for uploads, exports and
  large 3D loads. Hold off any indicator for ~300ms so fast loads don't flash.
- Effective examples: NN/g shows Headspace's skeleton, whose shapes map to the title, text, step map and
  cards of the final page.
- Mistakes / anti-patterns: A generic pulsing skeleton that doesn't match the layout (NN/g: equivalent to a
  spinner). Skeletons for sub-second loads. Indicators with no text for screen readers.
- When it does not apply: Instant interactions.
- How to evaluate: Throttle network (Fast 3G) and watch each load. Pass: right indicator per the table,
  layout shift on arrival ≈ 0 (CLS < 0.1).
- Sources: https://www.nngroup.com/articles/progress-indicators/ ;
  https://www.nngroup.com/articles/skeleton-screens/ ;
  https://developer.apple.com/design/human-interface-guidelines/loading
- Confidence: established

### UX-USE-003 · Cinematic loaders report real progress and let people in early
- Principle: Visibility of system status (heuristic 1): keep people informed about what's going on, through
  appropriate feedback within reasonable time. Honest status builds trust.
- User problem: Loaders with fake counters that run 0→100 on a timer, sit at 99%, or replay on every visit
  waste time and teach people the number means nothing.
- Why it works: A real number lets people decide whether to wait. Starting with the hero asset (not all
  assets) shortens the wait itself.
- Implementation: Drive the number from `THREE.LoadingManager` (or bytes loaded), smoothed with damping
  so it never jumps backward. Load the hero scene first and stream the rest (`cinematic/loading-screens.md`).
  Show text content and navigation immediately; the canvas can fade in when ready. On repeat visits within
  a session, skip or shorten the loader.
- Effective examples: The reference teardowns where the loader *is* scene one (it becomes the hero rather
  than a separate wait screen).
- Mistakes / anti-patterns: Minimum loader durations ("so people see the animation"). Loaders that block
  the DOM text that's already loaded.
- When it does not apply: Pages with no heavy assets should have no loader.
- How to evaluate: Throttled load with a recording; compare the counter with network activity. Pass: counter
  tracks real loading, text content visible before the 3D scene, repeat visit faster.
- Sources: https://www.nngroup.com/articles/visibility-system-status/ ;
  https://www.nngroup.com/articles/progress-indicators/
- Confidence: established (status); the loader recipe is practitioner consensus

### UX-USE-004 · Give an emergency exit: back, cancel, close and undo
- Principle: User control and freedom (heuristic 3): people often act by mistake and need a clearly marked
  way out without an extended dialogue. Support undo and redo. Never break the browser's Back button.
- User problem: Single-page scroll stories and SPA overlays often break Back (it leaves the site instead of
  closing the overlay or returning to the last chapter). Fullscreen experiences with no close button trap
  people.
- Why it works: NN/g observes that many people default to the browser's Back button rather than site
  navigation. An exit that's always there makes exploration feel safe.
- Implementation: Overlays and project views that look like pages push a history entry (so Back closes
  them). Chapters in a scroll story update the hash with `history.replaceState` (so a shared link returns
  to the chapter without flooding history). Every fullscreen state has a visible Close and responds to Esc.
  Prefer undo ("Item deleted. Undo") over confirmation for reversible actions.
- Effective examples: Gallery lightboxes where Back closes the lightbox and returns to the same scroll
  position.
- Mistakes / anti-patterns: Disabling or hijacking Back. A project overlay that can only be closed by a
  small × in the corner. Scroll-locked intros that can't be skipped.
- When it does not apply: Truly irreversible actions (payments sent) can't offer undo; they need a review
  step instead (`UX-USE-006`).
- How to evaluate: Open every overlay and press Back; press Esc; try to leave each state. Pass: Back and Esc
  behave as people expect everywhere.
- Sources: https://www.nngroup.com/articles/user-control-and-freedom/ ;
  https://www.nngroup.com/articles/ten-usability-heuristics/
- Confidence: established

### UX-USE-005 · Error messages: visible, specific, constructive, blameless, beside the problem
- Principle: Effective error messages are highly visible, say precisely what went wrong in human language,
  offer a way to fix it, don't blame the user, and preserve what they entered.
- User problem: Codes ("Error 400"), vague text ("Something went wrong"), blame words ("invalid",
  "illegal") and messages far from the problem leave people unable to recover.
- Why it works: An error interrupts the task. A specific, local message with a fix shortens the detour.
- Implementation: Place the message next to the field or element that caused it. Use redundant cues (red is
  conventional, but also an icon and text, see `UX-A11Y-004`). Say what to do: "Enter a date after today"
  not "Invalid date". Keep the user's input. Link the field to its message with `aria-describedby`, and mark
  the field `aria-invalid="true"`.
- Effective examples: NN/g cites Amazon using border highlight, icon and red text together.
- Mistakes / anti-patterns: Clearing the form on error. A summary at the top as the only indication (NN/g
  form guideline). Errors in tooltips.
- When it does not apply: System outages, where the fix isn't the user's; still say what happened and what
  to do next (retry, status page).
- How to evaluate: Trigger every error state. Pass: each message is next to its source, specific, offers a
  fix, uses no blame words, and keeps input.
- Sources: https://www.nngroup.com/articles/error-message-guidelines/ ;
  https://www.nngroup.com/articles/errors-forms-design-guidelines/ ;
  https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html
- Confidence: established

### UX-USE-006 · Prevent slips with constraints and mistakes with clarity
- Principle: Slips are unconscious errors by people who know what they want (a typo, a misclick). Mistakes
  are conscious errors from a wrong mental model. Prevent slips with constraints, suggestions, good
  defaults and forgiving formats. Prevent mistakes with conventions, clear affordances and previews.
- User problem: Strict input formats ("no spaces in the card number"), free-text fields where a choice
  would do, and actions whose result isn't previewed all generate errors that design could have stopped.
- Why it works: Constraints remove impossible options. Forgiving formatting accepts what people type.
  Previews close the gap between intention and result.
- Implementation: Date pickers that disable impossible ranges. Accept phone numbers with spaces and
  dashes. Autocomplete. Preview before publishing or sending. Keep destructive actions apart from
  primary ones (NN/g's TSA example placed "Clear Form" closer to the fields than the main button).
- Effective examples: NN/g cites Southwest's calendar, which prevents nonsensical date ranges.
- Mistakes / anti-patterns: Reset or "Clear form" buttons. Validation that rejects common formatting.
- When it does not apply: Security inputs where exactness matters (but still allow paste, see
  `UX-A11Y-009`).
- How to evaluate: Enter realistic variations (spaces, case, formats). Pass: accepted or corrected, not
  rejected.
- Sources: https://www.nngroup.com/articles/slips/ ; https://www.nngroup.com/articles/user-mistakes/ ;
  https://www.nngroup.com/articles/web-form-design/
- Confidence: established

### UX-USE-007 · Confirmation dialogs must be specific and rare
- Principle: A confirmation dialog must restate what the person asked for and explain what will happen,
  with specific details. Overused confirmations get clicked through by habit.
- User problem: "Are you sure?" with no detail gives nothing to check. Confirmations on routine actions
  train people to click OK without reading, so the one that matters is ignored.
- Why it works: Specific detail (the file name, the number of items, "can't be undone") gives people
  something to verify. Rarity keeps confirmations meaningful.
- Implementation: Confirm only destructive, irreversible, high-cost actions. Name the object and the
  consequence. Label buttons with the action ("Delete 3 projects"), not "OK". Better still, make actions
  reversible and use undo.
- Effective examples: NN/g contrasts a specific confirmation (naming files) with YouTube's video-delete
  dialog, which lacks identifying details, and notes that keeping a backup to allow undo would be better
  still.
- Mistakes / anti-patterns: "Are you sure you want to leave?" on every exit. Confirmations for reversible
  actions.
- When it does not apply: Reversible actions (use undo instead).
- How to evaluate: List all confirmations. Pass: each is for an irreversible action, names the object and
  consequence, and uses action-specific labels.
- Sources: https://www.nngroup.com/articles/confirmation-dialog/
- Confidence: established

### UX-USE-008 · Forms: one column, labels above, group related fields
- Principle: Forms are completed most reliably when fields run in a single column, labels sit close to
  their fields (above them for mobile and short forms), related fields are grouped, and the submit button
  says what it does.
- User problem: Multi-column forms break the vertical flow, so people skip fields. Labels equidistant from
  two fields get matched to the wrong one.
- Why it works: A single column gives one path through the form. Proximity tells people which label
  belongs to which field (`UX-VIS-004`).
- Implementation: `<label for>` above each input. Mark optional fields (or required ones, consistently).
  Use the right input types (`type="email"`, `inputmode="numeric"`, `autocomplete` tokens). Validate inline
  after a field is completed, not while typing. Name the primary button by its result ("Create account").
- Effective examples: Checkout flows with one field per row and address autocomplete.
- Mistakes / anti-patterns: Placeholder-only labels (`UX-COPY-006`). Two fields side by side that aren't a
  natural pair (first/last name is acceptable, city/email isn't). "Submit".
- When it does not apply: Very long expert forms on desktop, where NN/g allows labels beside fields.
- How to evaluate: Fill the form on mobile with the keyboard only. Pass: single column, every input
  labelled, correct keyboards appear, autofill works.
- Sources: https://www.nngroup.com/articles/web-form-design/ ;
  https://www.nngroup.com/articles/errors-forms-design-guidelines/
- Confidence: established

### UX-USE-009 · Empty states teach and lead to the first action
- Principle: An empty state (no data yet, no results) is a chance to show system status, teach what the
  area is for, and give a direct path to the key task.
- User problem: A blank panel looks broken or unfinished. People don't know whether something failed or
  there's just nothing yet.
- Why it works: The empty state appears exactly when people need orientation.
- Implementation: Say why it's empty ("No projects yet", "No results for 'glacier' in Work"), what
  belongs here, and one action that fills it ("Create a project", "Clear filters"). Offer sample data when
  exploring is risky.
- Effective examples: NN/g cites Loggly, whose empty state offers adding a log source or loading demo data.
- Mistakes / anti-patterns: Empty tables with headers and nothing else. Illustrations with no action.
- When it does not apply: Marketing pages; but their search and filter results still need it.
- How to evaluate: Force every list and search into its empty state. Pass: each explains itself and offers
  an action.
- Sources: https://www.nngroup.com/articles/empty-state-interface-design/
- Confidence: established

### UX-USE-010 · Be consistent with yourself and with the platform
- Principle: Consistency and standards (heuristic 4): people shouldn't have to wonder whether different
  words, situations or actions mean the same thing. Follow platform and industry conventions.
- User problem: The same action labelled differently on two pages, two button styles for the same level of
  action, or a logo that doesn't link home all cost people time.
- Why it works: Internal consistency lets people learn once. External consistency lets them use what they
  learned elsewhere.
- Implementation: One token set and one component per pattern. A glossary of action words. Conventions kept
  unless the brief declares an exception: logo top-left links home, primary navigation in the header, links
  look like links, scroll moves the page.
- Effective examples: Design systems (Material 3's state layers, `UX-INT-002`) that make states identical
  across components.
- Mistakes / anti-patterns: Each section of a cinematic site inventing its own button and its own hover.
  Mixing "Sign in" and "Log in".
- When it does not apply: Deliberate brand moments, once and declared.
- How to evaluate: Inventory buttons, links, labels and states across pages. Pass: one style per role, one
  word per action.
- Sources: https://www.nngroup.com/articles/consistency-and-standards/
- Confidence: established
