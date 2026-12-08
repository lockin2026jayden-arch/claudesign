# 07 · Graphic and communication design

Visual communication theory, semiotics, iconography, illustration, infographics, data visualization,
poster composition, editorial design, visual metaphor, image-text relationships, wayfinding.

## Semiotics in practice
- Every visual is a **sign** with three readings: what it shows (denotation), what it suggests
  (connotation), and what culture it assumes (code). A padlock denotes a lock, connotes security, and
  assumes a Western-style UI code.
- **Icon, index, symbol** (Peirce): an icon resembles (a camera glyph), an index is caused by (smoke,
  footprints, a progress trail), and a symbol is learned (a hamburger menu). Learned symbols need labels until
  they are universal for the audience.
- **Visual metaphor** maps a property of something familiar onto the product: a cork coaster that
  "absorbs" spills ↔ AI that absorbs mess. A good metaphor has one clear mapping, and a muddled one has five.

## Iconography
- **One set, one size per context, one stroke weight** (for example 20px with 1.5px stroke in UI, and 24px in
  navigation). Mixing outline and filled sets reads as two products.
- Icons inherit the text color of their role. Color-coded icons are for status, not decoration.
- An icon without a label is only acceptable for universal actions (close, search, play, menu) and still
  needs an accessible name.
- Draw custom icons on a pixel grid (24 or 20) with consistent corner radii and optical sizes. A circle
  icon is drawn slightly larger than a square one to look equal.

## Illustration
- Pick one illustration style and its rules: line or fill, perspective (flat, isometric, 3/4), texture,
  palette subset. Linear's isometric line drawings work because every one follows the same projection and stroke.
- Illustration earns its place when it explains (a process, an abstract concept) or when it is the brand
  world. Decoration-only "people with laptops" illustrations are template slop.

## Infographics and data visualization
- Choose the chart by question: trend → line, comparison → bar (sorted), part of whole → single stacked bar
  or a list with bars (pies only with ≤ 3 parts), distribution → histogram or dot plot, relationship → scatter,
  geography → map only if geography matters.
- **One accent per chart** for the data that matters, with everything else in neutral steps.
- Direct labels beat legends. Start bar axes at zero. Use tabular figures. Gridlines are quiet hairlines.
- **Count-ups and animated charts** (see `effects/type/count-up.md`) animate toward the real value, and the
  real value is in the DOM from the start for screen readers and crawlers.
- Sources and dates go under every chart that shows real data.

## Poster composition (applied to heroes)
- A poster works at three distances: from far away (one shape, one color, one word), from mid-distance
  (the headline), and up close (details, credits). Design the hero the same way: the shape at a glance,
  the headline in 2 seconds, the details for the curious.
- Big type, bold cropping and a strong figure-ground relationship. One idea.

## Editorial design
- Structure: kicker (optional), headline, deck/standfirst, byline/meta, body, pull quotes, captions.
- Pace a long page like a magazine spread sequence: open big, settle into reading, punctuate with a full-
  bleed image, end with a resolution.
- Captions are read more than body text, so write them to carry information.

## Image-text relationships
- **Anchorage** (text fixes the image's meaning) vs **relay** (text and image each carry part of the message).
  A hero headline over a product shot is anchorage. A comic strip is relay.
- Never caption what the image already shows. Add what it can't: when, who, why, how much.
- Place text so the image's subject *looks toward* it or leads into it, not away from it.

## Signage and visual wayfinding
- On the web, wayfinding signs are the navigation, section labels, breadcrumbs, progress indicators and
  chapter markers. They work when they are **consistent in position and look**, distinct from content,
  and visible at the moment of decision.
- Cinematic sites need stronger signage than average, because unusual layouts break expectations. Show
  where you are (chapter n of N) and how to get out (menu, skip).

## Evaluate
- [ ] Icons use one set, size and stroke, with labels or accessible names.
- [ ] Illustration (if any) follows one written style and explains something.
- [ ] Each chart's type matches its question, with one accent, direct labels and sources.
- [ ] The hero works at three distances (shape, headline, details).
- [ ] Image and text relate deliberately (anchorage or relay), and captions add information.
- [ ] Wayfinding signs are consistent and present at decision points.
