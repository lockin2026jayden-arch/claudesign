# 01 · User psychology

**Research question:** What limits of attention, memory and perception should every layout respect?

People arrive with limited working memory, divided attention and expectations learned from every other
site they use. A design works when it fits those limits instead of asking people to stretch. Cinematic
sites are especially exposed: they add novelty (new controls, new scroll behavior) at the exact moment
the visitor knows least.

---

### UX-PSY-001 · Every element costs attention, so spend it on the task
- Principle: Cognitive load is the mental effort needed to use an interface. Intrinsic load comes from the
  task itself. Extraneous load comes from the design and is the designer's to remove.
- User problem: Visual clutter, decorative motion and unusual controls take processing power away from
  understanding the content, so people miss information, make errors, or leave.
- Why it works: Working memory is small and shared between the task and the interface. Whatever the UI
  consumes, the task can't use.
- Implementation: Remove elements that do no job on this screen. Build on existing mental models (labels
  and layouts people already know). Offload tasks: show what can be shown, pre-fill what is known, choose
  sensible defaults. Put one primary action per view.
- Effective examples: linear.app's landing page keeps one headline, one supporting line and the product UI
  itself as the hero image. There are no competing feature cards above the fold.
- Mistakes / anti-patterns: Several animated elements competing in the first viewport. A custom cursor,
  a sound prompt and a cookie banner all arriving in the first second. Novel icon-only controls.
- When it does not apply: Expert tools where density is the point (trading terminals, editors). There the
  load is intrinsic and people choose it, so the fix is consistency, not removal.
- How to evaluate: Cognitive walkthrough (`UX-EVAL-002`) of the first 10 seconds: list every element
  that asks for attention and say what job each does. Pass: every element has a job, and there is one
  clear primary action.
- Sources: https://www.nngroup.com/articles/minimize-cognitive-load/
- Confidence: established

### UX-PSY-002 · Show options; don't make people remember them
- Principle: Recognition is easier than recall. Seeing an option gives memory a cue; recalling it from
  nothing does not.
- User problem: Hidden commands, gesture-only controls and instructions shown once (then removed) make
  people rely on memory, which fails under distraction.
- Why it works: A visible cue activates the stored memory directly. Recall has to search for it.
- Implementation: Keep navigation visible on large screens. Show recent items and saved states. Keep labels
  on fields after people start typing (no placeholder-only labels, see `UX-COPY-006`). Show keyboard
  shortcuts in menus and tooltips next to the command they trigger.
- Effective examples: Command palettes that list recent and suggested commands before anything is typed.
  Search boxes that show recent searches.
- Mistakes / anti-patterns: A cinematic site that explains "drag to explore, scroll to advance, click to
  enter" once in the loader and never again. Icon-only toolbars with no labels or tooltips.
- When it does not apply: Power-user accelerators (shortcuts, gestures) are fine as *additional* paths,
  as long as a visible path exists too.
- How to evaluate: For each core task, check whether any step relies on information shown on an earlier
  screen. Pass: no step does.
- Sources: https://www.nngroup.com/articles/recognition-and-recall/ ;
  https://www.nngroup.com/articles/ten-usability-heuristics/ (heuristic 6)
- Confidence: established

### UX-PSY-003 · Match the mental model people bring, and signal clearly when you break it
- Principle: People act on what they believe a system does (their mental model), built from past
  experience with other sites. When the design behaves differently, they make errors and blame themselves
  or the brand.
- User problem: Novel interactions (horizontal scroll from a vertical wheel, drag-only galleries, a page
  that won't scroll until a loader finishes) contradict what people expect, so they think the page is
  broken.
- Why it works: Expectations come from *other* sites people use every day, so a convention
  costs nothing to learn. A new pattern has to be learned on the spot.
- Implementation: Use conventions for navigation, links, forms and scroll. When the concept needs a novel
  interaction, (1) make it look different from the conventional one, (2) show a motion cue at the moment
  it is needed, and (3) keep a conventional fallback (buttons for a drag gallery, a skip link for a gate).
- Effective examples: Scroll-direction cues ("Scroll" with an animated line) shown at the point where
  the scroll behavior changes, not only at the top of the page.
- Mistakes / anti-patterns: Novelty everywhere at once. A distinctive look applied to a standard control
  so it no longer reads as that control (a link styled as plain text).
- When it does not apply: Art pieces and experiments where confusion is part of the work, declared as such
  in `DIRECTION.md`, and still with a way out.
- How to evaluate: Five-user test or walkthrough: ask people what they expect a control to do before they
  use it. Pass: expectations match behavior for every core control.
- Sources: https://www.nngroup.com/articles/mental-models/ ;
  https://www.nngroup.com/articles/consistency-and-standards/
- Confidence: established

### UX-PSY-004 · Keep the task's information on screen when people need it
- Principle: Working memory holds only a few items for a short time. External memory (the screen, a list,
  a summary) can carry the rest.
- User problem: Multistep flows that hide earlier choices, comparisons that need two pages, and scroll
  stories that show a fact and remove it before the related fact arrives all force people to hold things
  in their head.
- Why it works: Information that stays visible doesn't decay and doesn't compete with new input.
- Implementation: Summaries of earlier steps in checkouts and configurators. Comparison tables instead of
  tabbed specs. In scroll stories, keep the key number or label pinned while its explanation scrolls past.
- Effective examples: Product configurators that keep the running selection and price visible while
  options change.
- Mistakes / anti-patterns: Scrolljacked sections where short text chunks appear and disappear (NN/g
  observed comprehension problems with exactly this, see `UX-MOT-003`).
- When it does not apply: Single-fact pages.
- How to evaluate: Walk each task and list every fact that must be carried between screens. Pass: none, or
  each is shown again where it's used.
- Sources: https://www.nngroup.com/articles/working-memory-external-memory/ ;
  https://www.nngroup.com/articles/scrolljacking-101/
- Confidence: established

### UX-PSY-005 · Reveal complexity in steps: basics first, advanced on request
- Principle: Progressive disclosure shows the most important options first and defers advanced or rare
  ones to a secondary view.
- User problem: Showing everything at once overwhelms newcomers. Hiding everything frustrates experts.
- Why it works: Most people use a small subset of features, so a short initial set is easier to learn and
  causes fewer errors. Experts can still reach the rest.
- Implementation: Decide the initial set from task frequency, not from what is impressive. Make the path to
  advanced options obvious and labelled ("More options", "Advanced"). Keep disclosure to one or two levels;
  deeper nesting gets lost.
- Effective examples: Pricing pages that show three plans and put the full feature matrix behind
  "Compare all features".
- Mistakes / anti-patterns: Hiding a frequently needed option in the advanced view. Disclosure controls
  that don't look interactive. Disclosure with three or more levels.
- When it does not apply: When every option is needed every time (a short form).
- How to evaluate: Task frequency data or a walkthrough. Pass: top tasks completable without opening any
  disclosure, and the disclosure control is found in testing.
- Sources: https://www.nngroup.com/articles/progressive-disclosure/
- Confidence: established

### UX-PSY-006 · Good looks buy patience, and also hide problems in testing
- Principle: The aesthetic-usability effect: people are more tolerant of minor usability issues when they
  find an interface visually appealing.
- User problem: Teams read praise for the visuals as proof the design works. Meanwhile, the same
  participants fail tasks.
- Why it works: A positive emotional response makes people more forgiving and more likely to blame
  themselves. NN/g describes a participant who struggled through a shopping task and still praised the
  photography.
- Implementation: For cinematic sites, this is the rule that keeps UX from becoming subordinate: measure
  task success and time, and treat comments about beauty as data about the brand, not about usability.
- Effective examples: Test reports that list task success next to the satisfaction quotes, so the gap shows.
- Mistakes / anti-patterns: "Users loved it" as the only evidence. Shipping because stakeholders like the
  visuals.
- When it does not apply: It always applies to how you read results. The tolerance is real, though, and
  it only covers *minor* issues.
- How to evaluate: Compare behavioral measures (success, errors, time) with attitudinal ones. Pass: the
  report draws conclusions from the behavioral ones.
- Sources: https://www.nngroup.com/articles/aesthetic-usability-effect/
- Confidence: established

### UX-PSY-007 · People remember the peak and the end, so design both
- Principle: The peak-end rule (from research by Daniel Kahneman and Barbara Frederickson): memory of an experience is
  weighted toward its most intense moment and its final moment, not its average.
- User problem: Teams polish the hero and neglect the end of the journey (the form, the confirmation,
  the footer), which is what people remember.
- Why it works: People don't store a running average. They store a few snapshots.
- Implementation: Plan one signature moment (the peak) and a deliberate ending: a confirmation that says
  what happens next, a closing scene, a footer that resolves the story. Remove negative peaks first: a
  frustrating error or a slow step can become the memory.
- Effective examples: Sites whose last scene returns to the opening motif and ends on one clear action.
- Mistakes / anti-patterns: A spectacular loader followed by a dead-end footer. A form error with blame
  language at the last step.
- When it does not apply: Tools used continuously (no clear "end"), where consistency matters more.
- How to evaluate: Map the journey's emotional high and low points from test sessions. Pass: no negative
  peak in the core path, and an intentional ending exists.
- Sources: https://www.nngroup.com/articles/peak-end-rule/
- Confidence: established

### UX-PSY-008 · Defaults are decisions most people keep
- Principle: People tend to accept defaults. NN/g found search users clicked the top result far more often
  than its relevance explained.
- User problem: A bad default (sound on, all cookies accepted, newsletter ticked, maximum quality on a weak
  device) is chosen for people who never noticed it.
- Why it works: Changing a default takes effort and implies the system's choice was wrong, so people
  trust and keep it.
- Implementation: Default to the option that's best for most people *and* safest: sound off, reduced
  quality on low-power devices, privacy-preserving consent choices, the most common plan pre-selected only
  when it truly is the best fit.
- Effective examples: Primland's gate offers "Enter with sound" and "Enter without sound" as equal
  choices instead of defaulting to sound.
- Mistakes / anti-patterns: Defaults chosen for the business at the user's expense (pre-ticked upsells).
  Defaults that start expensive work (autoplay video, full 3D) on a phone.
- When it does not apply: When there is no safe or majority choice (e.g., a person's country), use no
  default and ask.
- How to evaluate: List every default on the page and state who it serves. Pass: each serves the visitor,
  and none starts sound, tracking or heavy work without a choice.
- Sources: https://www.nngroup.com/articles/the-power-of-defaults/
- Confidence: established

### UX-PSY-009 · Make targets big and near the pointer's path
- Principle: Fitts's law: the time to reach a target depends on its size and its distance from the
  pointer.
- User problem: Small, far-away targets take longer and get missed, especially on touch and for people
  with motor impairments.
- Why it works: Movement is a ballistic jump and then a correction; bigger targets need less correction.
- Implementation: Make primary actions large. Put related actions near where the pointer already is
  (actions next to the content they act on). Extend hit areas beyond visible bounds with padding. Screen
  edges and corners are effectively infinite targets on desktop. See `UX-RSP-003` and `UX-A11Y-006` for
  minimum sizes.
- Effective examples: Full-row clickable list items instead of small text links inside them.
- Mistakes / anti-patterns: Tiny close buttons on overlays. Primary CTAs as small text links. Magnetic
  buttons whose hit area is smaller than their visible pill.
- When it does not apply: Destructive actions can be deliberately smaller and further away, to slow people
  down.
- How to evaluate: Measure target sizes (`audit` reports targets under 24×24 CSS px). Pass: all targets
  meet the minimum, and the primary action is the largest target in its group.
- Sources: https://www.nngroup.com/articles/fitts-law/
- Confidence: established
