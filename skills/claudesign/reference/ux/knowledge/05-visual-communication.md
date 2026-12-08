# 05 · Visual communication

**Research question:** How do people actually look at a page, and how does layout steer that?

People scan before they read, look more at the top of the page than anything below it, and skip
whatever looks like an ad. Visual design is the tool for steering that behavior: hierarchy decides what is
seen first, grouping decides what belongs together, contrast decides what can be read at all. These
records are about function, not taste; the craft references (`craft/02`, `craft/03`, `craft/04`) cover the
aesthetic side.

---

### UX-VIS-001 · People scan; write and lay out for scanning
- Principle: Most people don't read web pages word by word; they scan for words and phrases. In Nielsen's
  1997 study, 79% of test users always scanned new pages and 16% read word by word. Measured usability
  rose 58% for a concise version of a page and 47% for a scannable version of the same text.
- User problem: Long paragraphs, marketing language and headings that don't say anything force people to
  read to find out whether a page is relevant, and most won't.
- Why it works: Scanning is a cost-saving strategy. Pages that support it reward it.
- Implementation: Meaningful subheadings (not clever ones). Highlighted keywords (links, bold). One idea per
  paragraph, front-loaded. Bulleted lists for parallel items. Half the word count of conventional writing.
- Effective examples: The study's own variants: concise text, scannable layout, and objective language each
  beat the promotional control version.
- Mistakes / anti-patterns: Body copy set as one large centered block. Kinetic type that reveals text word by
  word too slowly to scan.
- When it does not apply: Long-form reading people commit to (essays, docs they've chosen), where the
  commitment pattern takes over (`UX-VIS-002`). Even then, subheads help.
- How to evaluate: Read only the headings, bold text and first sentences. Pass: the page's main points come
  through.
- Sources: https://www.nngroup.com/articles/how-users-read-on-the-web/
- Confidence: established

### UX-VIS-002 · The F-pattern is a failure to design against; aim for layer-cake scanning
- Principle: The F-shaped pattern appears when text has little formatting, when people are trying to be
  efficient, and when they aren't committed to reading every word. It is the default when there are no
  strong cues. NN/g ranks four text-scanning patterns from least to most effective: F-pattern, spotted,
  layer-cake, commitment.
- User problem: In an F-pattern, people miss content on the right side and lower down, including key
  facts in the middle of paragraphs.
- Why it works: Strong headings and subheadings give the eye anchors, so people scan headings (layer-cake)
  and dive into the sections they want, instead of reading the left edge of everything.
- Implementation: Descriptive headings at regular intervals. Distinctive formatting for important words.
  Lists. Put the information-carrying words at the start of headings and lines.
- Effective examples: Docs pages with an H2 per task and the answer in the first sentence below it.
- Mistakes / anti-patterns: Citing the F-pattern as a layout template ("put the CTA where the F goes").
  It's a symptom of unformatted content.
- When it does not apply: Image-led pages and grids, which produce other patterns (NN/g mentions zigzag
  patterns on image-heavy pages).
- How to evaluate: Squint at the page (or blur it, `UX-VIS-003`); headings should form a readable ladder.
  Pass: every screen has at least one heading-level anchor.
- Sources: https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/ ;
  https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/
- Confidence: established

### UX-VIS-003 · Build hierarchy with contrast, scale and grouping, then blur to check it
- Principle: Visual hierarchy guides the eye to the most important elements. It's made from contrast
  (value and saturation relative to surroundings, not the color itself), scale, and grouping (proximity and
  common region).
- User problem: When everything is loud (big, bold, saturated), nothing stands out and people can't find
  where to start. When the most prominent element isn't the most important, people start in the wrong place.
- Why it works: Contrast and size are noticed preattentively, before conscious search.
- Implementation: Decide the order (1: headline, 2: primary action, 3: supporting visual...) before
  styling. Use a type scale with clear steps (`craft/04`). Limit high-contrast accents to the top one or two
  elements. Check with the squint test: blur the screenshot by 5 to 10px and see what stands out.
- Effective examples: NN/g's Spotify example: at 5 to 10px blur the intended section dominates; at 20px an
  unintended item does, which reveals the flaw.
- Mistakes / anti-patterns: Three equally weighted CTAs. A decorative 3D object brighter and larger than the
  headline and the action, on a page whose job is conversion.
- When it does not apply: Art pages where the image is meant to dominate; even then the way forward (CTA,
  scroll cue) must be the second thing seen.
- How to evaluate: Blur screenshots at 5px and 10px (`audit` can produce them). Pass: the most important
  element is the most prominent, the primary action is second or third.
- Sources: https://www.nngroup.com/articles/visual-hierarchy-ux-definition/ ;
  https://www.nngroup.com/articles/principles-visual-design/
- Confidence: established

### UX-VIS-004 · Proximity tells people what belongs together
- Principle: Elements near each other are seen as related; elements far apart as separate. Proximity can
  outweigh similarity of color or shape.
- User problem: Labels spaced evenly between two fields, captions closer to the next image than their own,
  and buttons far from the content they act on cause misreadings and misclicks.
- Why it works: Grouping happens automatically in perception, before reading.
- Implementation: Spacing scale where space *inside* a group is clearly smaller than space *between* groups
  (at least about 2×). Captions tight to their image. Actions next to their object. Recheck groupings at each
  breakpoint, because responsive reflow changes distances.
- Effective examples: Card layouts where title, meta and action sit tight and cards are separated by wide
  gutters.
- Mistakes / anti-patterns: Uniform gaps everywhere (`gap: 24px` on every stack). Responsive layouts where
  a label wraps closer to the next field.
- When it does not apply: Never; grouping always matters.
- How to evaluate: Squint test and a check of the spacing tokens used inside vs between groups. Pass:
  groups readable without borders.
- Sources: https://www.nngroup.com/articles/gestalt-proximity/
- Confidence: established

### UX-VIS-005 · The top of the page gets most of the attention; put the essentials there
- Principle: People scroll more than they used to, but they still look more above the fold. In NN/g's 2018
  eyetracking data, about 57% of page-viewing time was above the fold and 74% within the first two
  screenfuls (up to 2160px). In their 2010 data, the figure above the fold was 80%. Attention drops sharply
  after the fold in both.
- User problem: Cinematic heroes that fill the first screen with atmosphere and no message spend the most
  valuable attention on nothing. Key information "for those who scroll" is seen by fewer people.
- Why it works: People decide in the first screen whether to continue.
- Implementation: First viewport states what this is, for whom, and what to do next, even on a cinematic
  site (the headline can be poetic if a plain subline explains). Show a cue that there is more below
  (content peeking past the fold, or an explicit scroll cue). Put the most important content in the first
  two screens.
- Effective examples: linear.app's first viewport carries a one-line value statement, a supporting
  sentence and the product UI.
- Mistakes / anti-patterns: A full-screen video with only a logo. The value statement revealed only after a
  pinned 300vh scroll sequence. False floors (a layout that looks finished at the fold).
- When it does not apply: Pages people commit to (a story they chose to read), though the first screen still
  has to hook them.
- How to evaluate: Screenshot the first viewport at 1440×900 and 390×844. Pass: a tester can say what the
  site offers and what to do next within five seconds.
- Sources: https://www.nngroup.com/articles/scrolling-and-attention/
- Confidence: established

### UX-VIS-006 · Anything that looks like an ad gets ignored
- Principle: Banner blindness: people ignore content that resembles ads, sits near ads, or appears in
  places where ads usually go (the top banner area, the right rail). Animation is one of the traits that
  signals "ad".
- User problem: Important announcements styled as colorful animated banners, or placed in a right rail,
  are skipped.
- Why it works: Ignoring ads is learned; people generalize from location and style.
- Implementation: Put important content in the main column, styled as content. Avoid looping animation
  on announcements. Don't put key actions in banner-shaped boxes at the very top.
- Effective examples: Release announcements placed as a quiet text link above the headline, rather than a
  colored banner.
- Mistakes / anti-patterns: Animated promo strips. Product CTAs in a sidebar box that looks like a sponsor
  slot.
- When it does not apply: Pages without the ad conventions nearby are less affected, but the style cues
  still trigger it.
- How to evaluate: Compare the styling of key messages with ad conventions. Pass: no key message is both
  banner-shaped and animated or in a rail.
- Sources: https://www.nngroup.com/articles/banner-blindness-old-and-new-findings/
- Confidence: established

### UX-VIS-007 · Low-contrast text is illegible, not elegant
- Principle: Low-contrast text (light gray on white, gray on gray) is harder to read, easier to overlook
  and inaccessible. NN/g warns that it also signals indifference.
- User problem: Minimal and luxury styles push body and secondary text toward low contrast; people with
  low vision, older eyes, or bright screens can't read it.
- Why it works: Legibility depends on luminance contrast between text and background.
- Implementation: Meet WCAG contrast (`UX-A11Y-002`) for all text, including captions, placeholders and
  text over images or video (use a scrim). Make hierarchy with size, weight and spacing before lowering
  contrast. `claudesign.mjs palette` checks every pair.
- Effective examples: The muted inks generated by `palette` (`--text-muted`), derived to pass 4.5:1 on the
  field.
- Mistakes / anti-patterns: 40% opacity secondary text. White text over a bright 3D scene with no scrim.
  Light gray placeholders used as labels.
- When it does not apply: Disabled controls and pure decoration (WCAG exempts them), but disabled states
  still need to be readable enough to understand.
- How to evaluate: `audit` contrast check, including text over canvas and video (sampled from screenshots).
  Pass: 4.5:1 body, 3:1 large text.
- Sources: https://www.nngroup.com/articles/low-contrast/ ;
  https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- Confidence: established

### UX-VIS-008 · Light mode reads better for most; offer dark, don't force it
- Principle: For people with normal vision, research on contrast polarity favors light mode (dark text on
  light) for performance, likely because the pupil contracts more. Some people with cataracts and similar
  conditions do better with dark mode. NN/g doesn't recommend dark mode as the default for general
  audiences but strongly recommends letting people switch.
- User problem: Dark-only marketing sites suit the brand but tire some readers on long text. Light-only
  apps glare at night.
- Why it works: People's needs vary with vision and with the environment.
- Implementation: Ship both themes for anything with real reading or use, with an explicit toggle and the
  OS preference as the starting point (house rule: set before first paint). Cinematic marketing pages may
  be dark by design (the world is dark), but their long-form text sections should be set for readability
  (larger size, generous line height, not pure white on pure black).
- Effective examples: linear.app's dark site (`#08090A` field, `#F7F8F8` text measured) uses off-white on
  near-black rather than pure white on pure black.
- Mistakes / anti-patterns: Pure `#FFF` on `#000` body text. A dark mode that is just inverted colors.
- When it does not apply: Single-screen cinematic pages with little text.
- How to evaluate: Check both themes and the toggle. Pass: both pass contrast, the choice persists, no flash
  of the wrong theme.
- Sources: https://www.nngroup.com/articles/dark-mode/
- Confidence: established (polarity research); emerging (long-term effects such as the myopia association
  NN/g mentions)
