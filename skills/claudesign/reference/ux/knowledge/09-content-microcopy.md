# 09 · Content and microcopy

**Research question:** How do people read on screens, and how should words be shaped for that?

Words are interface. On cinematic sites copy is usually short, which makes every word carry more: a
headline that is pure mood, a button that says "Explore", and a loader that says "Entering the world" can
leave a visitor with no idea what the product is. The rules below make short copy specific. Claudesign's
own copy rules (no invented numbers, no overstated status, plain words) live in `craft/07-communication.md`.

---

### UX-COPY-001 · Lead with the conclusion (inverted pyramid)
- Principle: Put the most important information first, so readers get the main point however much they
  read. NN/g applies it at every level: page, paragraph (the first sentence is the most important) and
  sentence (the first words carry information).
- User problem: Pages that build up to their point ("In a world where...") lose scanners before the point
  arrives.
- Why it works: Most people read the start and scan the rest (`UX-VIS-001`); the start must carry the
  message.
- Implementation: Hero: what it is and for whom, in the first line or its subline. Sections: the claim in the
  heading, the proof below. Paragraphs: conclusion first. Sentences: start with the information-carrying
  word.
- Effective examples: wisprflow.ai's hero pairs a short headline ("Don't type, just speak.") with a plain
  subline that states exactly what the product is ("The voice-to-text AI that turns speech into clear,
  polished writing in every app").
- Mistakes / anti-patterns: Mood-only heroes with no subline. Sections whose headings are single evocative
  words ("Precision.") with the actual claim three paragraphs down.
- When it does not apply: Narrative pieces where suspense is the point, provided the page title and
  meta description still state what it is.
- How to evaluate: Read only the first sentence of each section. Pass: together they summarize the page.
- Sources: https://www.nngroup.com/articles/inverted-pyramid/
- Confidence: established

### UX-COPY-002 · Concise, objective language beats marketese
- Principle: In Nielsen's study of how people read on the web, removing promotional language ("marketese")
  improved measured usability by 27%; concise text by 58%; a scannable layout by 47%; all three together by
  124%. People disliked boastful claims, and credibility suffered when a site visibly exaggerated.
- User problem: Superlatives and vague claims ("revolutionary", "world-class", "the future of X") take
  effort to decode and make people distrust the rest of the page.
- Why it works: Neutral, specific statements are processed faster and believed more.
- Implementation: Replace adjectives with facts you can verify. Cut each paragraph roughly in half. Never
  invent numbers (house rule: no invented data); if you don't have a real figure, describe the capability.
- Effective examples: The study's "objective" variant: "Nebraska has several attractions" instead of
  "Nebraska is filled with internationally recognized attractions".
- Mistakes / anti-patterns: "Unleash", "elevate", "seamless", "next-generation". Stats rows with rounded
  numbers nobody can source.
- When it does not apply: Taglines can be expressive if the copy around them is plain.
- How to evaluate: Count superlatives and unverifiable claims per section. Pass: none unsupported.
- Sources: https://www.nngroup.com/articles/how-users-read-on-the-web/
- Confidence: established (study from 1997; the finding is consistent with later NN/g work on plain
  language)

### UX-COPY-003 · Plain language, even for experts
- Principle: NN/g's studies with domain experts in science, technology and medicine found that highly
  educated readers also want succinct, scannable, jargon-free content.
- User problem: Technical products assume expertise means tolerance for dense prose; experts skim and leave
  like everyone else.
- Why it works: Plain language lowers processing cost for everyone and costs experts nothing.
- Implementation: Short sentences, common words, defined terms, active voice. Keep precise technical terms
  where they are the right word, and drop the rest.
- Effective examples: Developer docs that explain an API's purpose in one plain sentence before the
  parameters.
- Mistakes / anti-patterns: Acronyms without expansion on first use. Nominalizations ("perform an
  optimization of").
- When it does not apply: Legal and regulatory text that must be exact, though a plain summary next to it
  helps.
- How to evaluate: Read-aloud test and a reading-level check as a rough signal. Pass: each sentence
  understandable on first read by someone new to the product.
- Sources: https://www.nngroup.com/articles/plain-language-experts/
- Confidence: established

### UX-COPY-004 · Links and buttons say where they go or what they do
- Principle: Link text should stand out, describe the destination, be unique on the page and start with the
  keyword. NN/g has advised against "Click here" since 1996 and still does (there are no clicks on touch
  screens). Button labels name the result.
- User problem: "Learn more", "Read more", "Explore" and "Submit" give no scent (`UX-IA-006`), are
  ambiguous for screen-reader users who list links out of context, and weaken search signals.
- Why it works: People scan links as signposts; a descriptive label answers "where will this take me?"
  before the click.
- Implementation: Links: "See pricing for teams", "Read the igloo case study". Buttons: verb + object
  ("Create account", "Download the brochure (PDF, 2 MB)"). Keep the primary action's wording consistent
  across the page.
- Effective examples: NN/g's guidance to start with the keyword so links work when scanned down the left
  edge.
- Mistakes / anti-patterns: Several "Learn more" links on one page. "Enter" as the only label on a gate
  with no hint of what's inside.
- When it does not apply: Icon-only controls with universal meaning (close, play), which still need an
  accessible name.
- How to evaluate: Extract all links and buttons as a list (screen-reader link list or `audit`). Pass: each
  makes sense on its own, none duplicated with different destinations.
- Sources: https://www.nngroup.com/articles/writing-links/ ;
  https://www.nngroup.com/articles/web-form-design/
- Confidence: established

### UX-COPY-005 · Headlines and titles work out of context
- Principle: Microcontent (page titles, headlines, taglines, summaries, subject lines) is often read with no
  surrounding context: in search results, tabs, shares, feeds. NN/g: it should be an ultrashort abstract in
  plain language, with no puns or clever wording. The 40 to 60 characters of a page title affect both search
  ranking and click-through.
- User problem: Clever titles ("Into the void", "Hello.") tell people in search results and browser tabs
  nothing.
- Why it works: Out of context, only the words themselves carry meaning.
- Implementation: `<title>` = specific page topic + brand, front-loaded, within ~60 characters. Meta
  description = plain one-sentence summary. Visible headline may be expressive if the `<title>` and
  subline are plain.
- Effective examples: stripe.com's title: "Stripe | Financial Infrastructure to Grow Your Revenue" (says what
  it is).
- Mistakes / anti-patterns: Every page titled with the brand name only. Titles with the brand first and
  the topic truncated.
- When it does not apply: Never for `<title>`; display headlines can be poetic with a plain subline.
- How to evaluate: Read `<title>` and meta description alone. Pass: they say what the page is about.
- Sources: https://www.nngroup.com/articles/microcontent-how-to-write-headlines-page-titles-and-subject-lines/
- Confidence: established

### UX-COPY-006 · Labels stay visible; placeholders are not labels
- Principle: NN/g lists seven problems with placeholder-only labels: they strain short-term memory once
  typing starts, prevent checking work before submitting, make errors harder to fix, irritate keyboard
  users, make filled fields less noticeable, can be mistaken for pre-filled data, and sometimes have to be
  deleted by hand.
- User problem: Minimal forms that rely on placeholders look clean and work badly.
- Why it works: Recognition over recall (`UX-PSY-002`): the label stays as a cue.
- Implementation: A visible `<label>` above each field. Placeholders only for format examples, if at all,
  and never as the only instruction. Floating labels are acceptable if the label remains visible and legible
  when the field is filled and meets contrast.
- Effective examples: Labels above fields with hint text below (linked with `aria-describedby`).
- Mistakes / anti-patterns: Light gray placeholder text as the label. Format requirements only in the
  placeholder.
- When it does not apply: A single search field with a visible search button or icon and a clear purpose.
- How to evaluate: Fill each field and check whether its purpose is still visible. Pass: always.
- Sources: https://www.nngroup.com/articles/form-design-placeholders/
- Confidence: established

### UX-COPY-007 · Write errors and states as help, not as verdicts
- Principle: Error copy should be human-readable, precise, constructive and positive in tone, avoiding blame
  words such as "invalid", "illegal" or "incorrect" (NN/g). Empty-state copy says why it's empty and what to
  do (`UX-USE-009`).
- User problem: Blame and jargon make people feel stupid at the moment they most need help.
- Why it works: A specific fix turns an error into a step.
- Implementation: Pattern: what happened + how to fix it. "That email is missing an @" not "Invalid email".
  "We couldn't load the 3D view. You can still see the photos below." for a WebGL failure. Keep the tone
  consistent with the brand, but never joke in an error that cost someone their work.
- Effective examples: WebGL fallbacks that explain in one line and show the static tier.
- Mistakes / anti-patterns: "Oops!" with no information. Raw error codes. "Your browser is not supported."
- When it does not apply: Never.
- How to evaluate: List all error, empty and fallback copy. Pass: each states the problem and a next step,
  with no blame words.
- Sources: https://www.nngroup.com/articles/error-message-guidelines/ ;
  https://www.nngroup.com/articles/empty-state-interface-design/
- Confidence: established

### UX-COPY-008 · Skip the tutorial; teach in context
- Principle: NN/g: skip onboarding whenever possible. Onboarding adds interaction cost even when skipped,
  and people forget what instructions told them. Build on existing mental models and make the interface
  easier instead.
- User problem: Instruction overlays at the start of a cinematic experience ("Scroll to travel, drag to look,
  click to interact") are forgotten by the time they're needed.
- Why it works: Contextual cues appear when the instruction is relevant, so they don't depend on memory.
- Implementation: Show a cue at the moment of need: a "drag" hint when the gallery first enters the viewport,
  fading once the person drags. Keep the hint visible until used, not on a timer. Remember dismissal.
- Effective examples: Scroll cues that appear at the bottom of the first viewport and disappear on first
  scroll.
- Mistakes / anti-patterns: Multi-screen intros before content. Instructions shown only in the loader.
- When it does not apply: Truly novel tools where some upfront orientation is unavoidable; keep it to one
  screen and make it skippable.
- How to evaluate: Walkthrough of each novel interaction: is its cue present at the moment of use? Pass: yes.
- Sources: https://www.nngroup.com/articles/mobile-app-onboarding/ ;
  https://www.nngroup.com/articles/recognition-and-recall/
- Confidence: established
