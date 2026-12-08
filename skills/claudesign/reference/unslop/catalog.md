# Slop catalog

Every rule Claudesign checks, by category. Rule wording here mirrors `data/slop-rules.json`, which is the
source; `tests/detect.test.mjs` fails if an id is missing from either. The taxonomy shape (ten categories,
three detection tiers) follows impeccable.style/slop; the rules themselves are Claudesign's own, written
against its palettes, styles and effects. The cinematic category is new.

**Read every rule through [earned-vs-reflex.md](earned-vs-reflex.md).** A pattern listed here is slop when
it is a reflex. When it serves the direction's signature or a UX job, is built to its recipe, has its
fallback and appears once, it is a choice: declare it in `DIRECTION.md` and `detect` reports it as declared.

## How to read a rule
- **Tier:** `static` is found in source by `claudesign.mjs detect`. `browser` is measured by
  `claudesign.mjs audit` in a real browser. `review` needs judgment: walk those by eye.
- **Severity:** `error` breaks the floor (access or function); fix before shipping. `warn` is likely
  slop; fix unless declared. `info` is worth a look and often fine.
- **Fix pass:** where the fix belongs in the ordered passes of [fixes.md](fixes.md).
- **Declare with:** words that, in the part of a `Declared choices` line before its colon, mark the
  pattern as chosen. The exact value found (for example a font name) also works.
- **Evidence:** UX records in `reference/ux/knowledge/`.

Static detection reads source loosely, without a full parser. Treat a finding as a prompt to look, and
say what static checks can't see (`UX-EVAL-008`).


## Design system

Slop in the system is the absence of decisions: values typed where they are used, one radius for everything, a new curve per component. Fix it once in tokens and every page gets better.

### SYS-01 · Color literals bypass the tokens
`static` · `warn` · fix pass: color · evidence: `UX-USE-010`  
**Why:** Hex, rgb, hsl and oklch values written into rules instead of custom properties break theming and drift apart.  
**Fix:** Define each color once as a custom property (field, structure, accent, text, line) and use var() everywhere else.  
**Declare with:** literal colors, hardcoded colors

### SYS-02 · One radius on everything
`static` · `warn` · fix pass: details · evidence: `UX-USE-010`  
**Why:** A single border-radius on every surface, whatever its size, reads as a framework default rather than a decision.  
**Fix:** Scale radius with size (controls small, panels larger, images 0 or one ratio), from two or three tokens.  
**Declare with:** radius

### SYS-03 · Easings and durations sprawl
`static` · `info` · fix pass: motion · evidence: `UX-MOT-002`  
**Why:** Many unrelated curves and durations make the page move like several systems at once.  
**Fix:** Pick one easing family and three or four durations from data/easings.json; route them through tokens.  
**Declare with:** easing

### SYS-04 · Spacing values sprawl
`static` · `info` · fix pass: spacing · evidence: `UX-VIS-004`  
**Why:** Many unrelated pixel gaps mean there is no spacing scale, so grouping by proximity can't work.  
**Fix:** Use one scale (for example 4 8 16 24 40 64 104) and map every gap to it.  
**Declare with:** spacing

### SYS-30 · Swap-the-logo test fails
`review` · `warn` · fix pass: layout · evidence: `UX-PSY-006`  
**Why:** If a competitor's logo would fit the page unchanged, the page has no identity of its own.  
**Fix:** Run direct: a character, a world, a palette and a pairing that belong to this subject, and one signature moment.  
**Declare with:** identity


## Visual details

Details are where a template shows through: emoji standing in for icons, gradient text, stacked glass, glowing letters. Each is cheap to add and signals that nobody chose.

### VIS-01 · Emoji used as icons
`static` · `warn` · fix pass: details · evidence: `UX-USE-010`  
**Why:** Emoji render differently on every platform, carry their own color and tone, and read as a template.  
**Fix:** Use one drawn icon set at one stroke weight, or no icons. Keep emoji for user content.  
**Declare with:** emoji

### VIS-02 · Gradient-filled text
`static` · `warn` · fix pass: type · evidence: `UX-A11Y-002`, `UX-VIS-007`  
**Why:** Gradient text lowers contrast unevenly across the word and is one of the most common template moves.  
**Fix:** Solid text color from the tokens. If the brand owns a gradient, use it on a shape, not on letters.  
**Declare with:** gradient text

### VIS-03 · Glass on glass
`static` · `warn` · fix pass: details · evidence: `UX-A11Y-002`  
**Why:** Several translucent blurred surfaces at once cost frame time and contrast, and read as 2021 to 2022 glassmorphism.  
**Fix:** One glass layer at a time (styles/glass-dark.md), a solid fallback without backdrop-filter, contrast measured against what passes behind.  
**Declare with:** glass, backdrop-filter

### VIS-04 · Glowing text
`static` · `warn` · fix pass: color · evidence: `UX-VIS-007`  
**Why:** A blurred or stacked text-shadow on letters lowers legibility and is the neon cliche of dark themes.  
**Fix:** Solid, high-contrast text. Put glow on light sources in the scene, never on type.  
**Declare with:** glow, neon

### VIS-30 · Card in card, border plus shadow plus radius on everything
`review` · `warn` · fix pass: details · evidence: `UX-VIS-003`, `UX-VIS-004`  
**Why:** Nested boxes with every decoration on every level flatten the hierarchy into noise.  
**Fix:** One container level per group. Separate with space first, hairlines second, elevation only for floating UI.  
**Declare with:** cards

### VIS-31 · Mixed icon styles
`review` · `info` · fix pass: details · evidence: `UX-USE-010`  
**Why:** Outline, filled and emoji icons side by side signal an unedited page.  
**Fix:** One set, one weight, one size scale.  
**Declare with:** icons


## Typography

Type carries the voice before anyone reads a word. A reflex font, too many families or text too small to read are the most common ways a page loses that voice.

### TYPE-01 · Reflex font
`static` · `warn` · fix pass: type · evidence: `UX-USE-010`  
**Why:** A family from the reflex list in data/fonts.json (Inter, Roboto, Open Sans, Lato, Montserrat, Poppins, Arial, Helvetica, Space Grotesk, Playfair Display) or a bare system stack, chosen by nobody, gives the page no voice.  
**Fix:** Choose a pairing from data/fonts.json for the character in DIRECTION.md, or declare the reflex font as a choice with a reason.  
**Declare with:** font

### TYPE-02 · Too many typefaces
`static` · `info` · fix pass: type · evidence: `UX-VIS-003`  
**Why:** More than three families compete for attention and slow the first paint.  
**Fix:** Display, text and mono at most. Use weights and sizes for the rest of the hierarchy.  
**Declare with:** typefaces

### TYPE-03 · Tiny text
`static` · `warn` · fix pass: type · evidence: `UX-VIS-007`  
**Why:** Text set below 11 px is hard to read for many people on most screens.  
**Fix:** Body 16 px or more, labels 12 px or more; mono labels can sit at 11 to 12 px only if they are not essential.  
**Declare with:** small text

### TYPE-10 · Rendered text too small
`browser` · `warn` · fix pass: type · evidence: `UX-VIS-007`  
**Why:** Computed font sizes under 12 px in body content, measured in the browser after zoom and clamp().  
**Fix:** Raise the size or cut the text; never shrink copy to make it fit.

### TYPE-30 · Flat hierarchy
`review` · `warn` · fix pass: type · evidence: `UX-VIS-003`, `UX-VIS-001`  
**Why:** Sizes too close together (or too many of them) leave nothing to scan by.  
**Fix:** A ratio of 1.2 to 1.25 for product, 1.333 to 1.5 for editorial and cinematic, and fewer sizes.


## Color and contrast

Color slop is either the borrowed gradient or no leader at all. The palettes in data/palettes.json follow 60/30/10 so the accent can point at something.

### COLOR-01 · Purple-to-blue gradient
`static` · `warn` · fix pass: color · evidence: `UX-VIS-006`  
**Why:** The violet-indigo-pink gradient is the signature of generated landing pages from 2023 onward.  
**Fix:** A palette from data/palettes.json with a 60/30/10 split. If the brand owns a gradient, declare it in DIRECTION.md.  
**Declare with:** gradient

### COLOR-02 · No dominant color
`static` · `info` · fix pass: color · evidence: `UX-VIS-003`  
**Why:** Six or more saturated hues means no color leads, so the accent can't point at anything.  
**Fix:** 60% field, 30% structure, 10% accent. Everything else is a tint of those.  
**Declare with:** colors

### COLOR-03 · Untinted black base
`static` · `info` · fix pass: color · evidence: `UX-VIS-008`  
**Why:** Pure #000 under pure #fff is harsh and flat; dark themes read better on a tinted neutral.  
**Fix:** Tint the dark field toward the palette hue (for example oklch .16 .01 hue) and soften the text a little.  
**Declare with:** black

### COLOR-10 · Measured contrast fails
`browser` · `error` · fix pass: color · evidence: `UX-A11Y-002`, `UX-VIS-007`  
**Why:** Text below 4.5:1 (3:1 for large text) against its computed background, including text over images, video and canvas.  
**Fix:** Fix the token pair, add a scrim, or move the text off the busy area.

### COLOR-30 · Accent everywhere
`review` · `warn` · fix pass: color · evidence: `UX-VIS-003`, `UX-A11Y-004`  
**Why:** When the accent colors links, buttons, icons, borders and headings, it stops meaning anything.  
**Fix:** Ration the accent to the primary action and one signature element.  
**Declare with:** accent


## Layout and space

Layout slop is the default skeleton: centered hero, three equal cards, centered everything. Composition starts from what matters most on this page.

### LAYOUT-01 · Three identical feature cards
`static` · `warn` · fix pass: layout · evidence: `UX-VIS-003`, `UX-VIS-002`  
**Why:** Three same-shaped cards (heading plus paragraph, often an icon) under a centered hero is the default template skeleton.  
**Fix:** Lay out features by importance: show the product doing the thing, vary the weight, cut the weakest one.  
**Declare with:** three cards, cards

### LAYOUT-02 · 100vh sections
`static` · `info` · fix pass: layout · evidence: `UX-RSP-002`  
**Why:** 100vh ignores the mobile browser toolbar, so content is cut off or jumps as it shows and hides.  
**Fix:** Use 100svh (stable) or 100dvh (dynamic), with 100vh only as a fallback.

### LAYOUT-03 · Wide fixed widths
`static` · `warn` · fix pass: layout · evidence: `UX-RSP-005`  
**Why:** A fixed width of 600 px or more overflows phones and forces sideways scrolling.  
**Fix:** max-width with a percentage or min(), and let the content reflow at 320 px.

### LAYOUT-04 · Everything centered
`static` · `info` · fix pass: layout · evidence: `UX-VIS-001`, `UX-VIS-002`  
**Why:** Centering every block removes the left edge people scan along and makes long text hard to read.  
**Fix:** Center only short display lines. Align body text and groups to a grid edge.  
**Declare with:** centered

### LAYOUT-10 · Horizontal overflow on phones
`browser` · `error` · fix pass: layout · evidence: `UX-RSP-005`  
**Why:** The page scrolls sideways at 390 px or 320 px.  
**Fix:** Find the widest element (audit names it) and let it shrink or wrap.

### LAYOUT-11 · Targets too small
`browser` · `error` · fix pass: details · evidence: `UX-A11Y-006`, `UX-RSP-003`  
**Why:** Interactive targets under 24×24 CSS px with nothing spaced around them.  
**Fix:** 24 px minimum, 44 px for primary touch actions; grow the hit area with padding, not the glyph.

### LAYOUT-30 · No focal point
`review` · `warn` · fix pass: layout · evidence: `UX-VIS-003`, `UX-PSY-001`  
**Why:** Every element has the same weight, so the eye has nowhere to land first.  
**Fix:** One dominant element per screen; blur the screenshot and check that it still wins.


## Motion

Motion is slop when it has no job, takes reading or scrolling away from people, or ignores reduced motion. The floor's motion rules apply in every register.

### MOTION-01 · No reduced-motion tier
`static` · `error` · fix pass: motion · evidence: `UX-MOT-006`, `UX-MOT-008`  
**Why:** The project animates but never checks prefers-reduced-motion, so people who get sick from motion get all of it.  
**Fix:** Design a reduced tier: cuts or short fades instead of travel, loops stopped, 3D as a still frame (floor.md).

### MOTION-02 · Animating layout properties
`static` · `warn` · fix pass: motion · evidence: `UX-USE-001`  
**Why:** Transitions on width, height, top, left, margin or 'all' reflow the page every frame and stutter on phones.  
**Fix:** Animate transform, opacity, clip-path and small filters. Use grid-template-rows 0fr to 1fr for height.

### MOTION-03 · Endless loop with no pause
`static` · `warn` · fix pass: motion · evidence: `UX-MOT-005`  
**Why:** An infinite animation with no pause control keeps moving past 5 seconds.  
**Fix:** Pause on hover and focus, add a pause button, and stop it under reduced motion.  
**Declare with:** loop, marquee

### MOTION-04 · Scroll hijacked
`static` · `warn` · fix pass: motion · evidence: `UX-MOT-003`  
**Why:** Wheel or touch handlers that call preventDefault take scrolling away from the reader: keyboard, find-in-page and anchors break.  
**Fix:** Keep native scroll (Lenis is fine). Drive scenes from scroll position, and give pinned sequences progress and a skip.  
**Declare with:** scroll, scrolljacking

### MOTION-05 · Reveal on everything
`static` · `warn` · fix pass: motion · evidence: `UX-MOT-001`, `UX-MOT-009`  
**Why:** When every block fades up on scroll, motion stops carrying meaning and content arrives late.  
**Fix:** Reveal only what benefits from an entrance (a key figure, a sequence). Everything else is simply there.  
**Declare with:** reveal

### MOTION-06 · Bouncy easing
`static` · `info` · fix pass: motion · evidence: `UX-MOT-002`  
**Why:** Elastic, bounce and back easings with large overshoot feel toy-like on interface motion.  
**Fix:** Out-quart or out-quint for entrances, in-out for state changes (data/easings.json). Overshoot only for playful brands, declared.  
**Declare with:** bounce, elastic

### MOTION-07 · Slow UI transitions
`static` · `info` · fix pass: motion · evidence: `UX-MOT-002`, `UX-USE-001`  
**Why:** Interface transitions over 700 ms make every click feel heavy.  
**Fix:** 100 to 500 ms for UI; long durations only for scene choreography.

### MOTION-10 · Still animating under reduced motion
`browser` · `warn` · fix pass: motion · evidence: `UX-MOT-006`  
**Why:** With prefers-reduced-motion set, elements still travel, loop or parallax.  
**Fix:** Apply the designed reduced tier to every animation source: CSS, GSAP, rAF loops and WebGL.

### MOTION-30 · Motion without a job
`review` · `warn` · fix pass: motion · evidence: `UX-MOT-001`  
**Why:** An animation that is not feedback, a state change, orientation or a signifier is decoration that costs time.  
**Fix:** Name each animation's job; cut the ones without one.


## Copy

Copy slop says nothing specific: hype words, shouted buttons, invented proof, vague links. Real nouns and real numbers, or none.

### COPY-01 · Hype words
`static` · `warn` · fix pass: copy · evidence: `UX-COPY-002`  
**Why:** Seamless, revolutionary, unleash, supercharge and their friends say nothing specific and read as generated.  
**Fix:** Say what the product does, for whom, in its own nouns. One concrete detail beats three adjectives.  
**Declare with:** tagline

### COPY-02 · Exclamation marks in interface text
`static` · `warn` · fix pass: copy · evidence: `UX-COPY-002`  
**Why:** Exclamation marks in headings, buttons and labels shout and age badly.  
**Fix:** Remove them. Let the content carry the energy.

### COPY-03 · Unverified proof
`static` · `warn` · fix pass: copy · evidence: `UX-COPY-002`  
**Why:** User counts, star ratings, percentages and 'trusted by' claims must be real; invented proof is a lie and a legal risk.  
**Fix:** Use a real, sourced number or none. Label placeholders as placeholders.  
**Declare with:** numbers, proof, stats

### COPY-04 · Placeholder copy left in
`static` · `warn` · fix pass: copy · evidence: `UX-COPY-003`  
**Why:** Lorem ipsum, 'Your Company', 'John Doe' and 'Acme' tell visitors the page isn't finished.  
**Fix:** Write the real copy, or label the placeholder plainly as a placeholder.

### COPY-05 · Vague link text
`static` · `warn` · fix pass: copy · evidence: `UX-COPY-004`, `UX-A11Y-010`  
**Why:** 'Click here', 'Learn more' and 'Read more' don't say where they go, and screen-reader link lists become useless.  
**Fix:** Name the destination or action: 'See pricing', 'Read the case study'.

### COPY-06 · Em-dash habit
`static` · `info` · fix pass: copy · evidence: `UX-COPY-003`  
**Why:** Many em dashes in short marketing copy is a common tell of generated text.  
**Fix:** Use periods and commas; keep a dash only where nothing else works.  
**Declare with:** dashes

### COPY-30 · Headline fits any product
`review` · `warn` · fix pass: copy · evidence: `UX-COPY-001`, `UX-COPY-005`  
**Why:** A headline that would work for a competitor ('Build faster', 'The future of X') wastes the most-read line on the page.  
**Fix:** Say what this does for whom, in a sentence only this product could claim.


## Imagery

Imagery slop is undirected: random placeholders, images with no text alternative, pictures that fit any product.

### IMG-01 · Image without alt
`static` · `error` · fix pass: imagery · evidence: `UX-A11Y-005`  
**Why:** An img with no alt attribute is announced as its file name.  
**Fix:** alt with what the image shows and why it's there, or alt="" when it is decorative.

### IMG-02 · Placeholder image service
`static` · `warn` · fix pass: imagery · evidence: `UX-VIS-006`  
**Why:** picsum, placehold and random Unsplash URLs ship random pictures with no direction.  
**Fix:** Directed imagery: real product, authored renders, or a labelled stand-in.

### IMG-03 · Images without dimensions
`static` · `info` · fix pass: imagery · evidence: `UX-USE-001`  
**Why:** No width and height attributes means layout shift as images load.  
**Fix:** Set width and height (or aspect-ratio in CSS) on every img.

### IMG-10 · Oversized images
`browser` · `info` · fix pass: imagery · evidence: `UX-USE-001`  
**Why:** Images decoded at more than twice their rendered size waste bandwidth and memory.  
**Fix:** srcset and sizes, AVIF or WebP, and a max width matched to the layout.

### IMG-30 · Generic or undirected imagery
`review` · `warn` · fix pass: imagery · evidence: `UX-VIS-006`  
**Why:** Stock handshakes, abstract 3D blobs and unedited generated images show nothing about this product.  
**Fix:** Art-direct the imagery from DIRECTION.md: the real product, its world, its material.  
**Declare with:** imagery


## General quality

General quality covers the structure everything else rests on: language, viewport, zoom, focus, headings, landmarks, real buttons. Most are errors because they break access.

### QUAL-01 · Document language missing
`static` · `error` · fix pass: ux-structure · evidence: `UX-A11Y-007`  
**Why:** Without lang on <html>, screen readers guess the pronunciation and translation tools guess the source.  
**Fix:** <html lang="en"> (or the real language).

### QUAL-02 · Viewport meta missing
`static` · `error` · fix pass: ux-structure · evidence: `UX-RSP-002`  
**Why:** Without a viewport meta tag, phones render the desktop layout zoomed out.  
**Fix:** <meta name="viewport" content="width=device-width, initial-scale=1">

### QUAL-03 · Zoom disabled
`static` · `error` · fix pass: ux-structure · evidence: `UX-A11Y-002`  
**Why:** user-scalable=no or maximum-scale=1 stops people from zooming text they can't read.  
**Fix:** Remove both from the viewport meta.

### QUAL-04 · Focus outline removed
`static` · `error` · fix pass: details · evidence: `UX-A11Y-003`  
**Why:** outline: none with no :focus-visible style leaves keyboard users unable to see where they are.  
**Fix:** A 2 px or larger :focus-visible outline at 3:1 against its surroundings.

### QUAL-05 · Heading outline broken
`static` · `warn` · fix pass: ux-structure · evidence: `UX-A11Y-007`  
**Why:** No h1, several h1s, or skipped levels make the page hard to navigate by headings.  
**Fix:** One h1, then h2 for sections and h3 inside them, in order.

### QUAL-06 · Clickable div or span
`static` · `error` · fix pass: ux-structure · evidence: `UX-A11Y-001`, `UX-INT-001`  
**Why:** A click handler on a div or span is unreachable by keyboard and silent to screen readers.  
**Fix:** Use <button> for actions and <a href> for navigation.

### QUAL-07 · No main landmark
`static` · `warn` · fix pass: ux-structure · evidence: `UX-A11Y-007`  
**Why:** Without <main>, assistive tech can't jump to the content and skip links have no target.  
**Fix:** Wrap the page content in <main id="main"> and add a skip link.

### QUAL-08 · !important sprawl
`static` · `info` · fix pass: details  
**Why:** Many !important declarations mean the cascade is being fought instead of designed.  
**Fix:** Lower specificity, use cascade layers, and remove the overrides.

### QUAL-09 · Positive tabindex
`static` · `warn` · fix pass: ux-structure · evidence: `UX-A11Y-001`  
**Why:** tabindex above 0 reorders keyboard focus away from the visual order.  
**Fix:** Use tabindex="0" or "-1" only; fix the DOM order instead.

### QUAL-10 · Focus not visible
`browser` · `error` · fix pass: details · evidence: `UX-A11Y-003`, `UX-A11Y-007`  
**Why:** Tabbing through the page, some focused elements show no visible change.  
**Fix:** A :focus-visible outline on every interactive element, never hidden by overflow or z-index.

### QUAL-11 · Content hidden at rest
`browser` · `error` · fix pass: ux-structure · evidence: `UX-MOT-009`  
**Why:** After load and settle, text inside main is still at opacity 0 or visibility hidden, waiting on an animation.  
**Fix:** Content is visible by default; animations start from a visible state or are gated on a .js class.

### QUAL-12 · Layout shift
`browser` · `warn` · fix pass: layout · evidence: `UX-USE-001`  
**Why:** Cumulative layout shift above 0.1 during load.  
**Fix:** Reserve space for images, fonts and embeds; avoid inserting content above what people are reading.


## Whole site

Whole-site patterns appear only when several choices combine. This includes Claude's own default look, which is fine when chosen and slop when reached for.

### SITE-01 · Claude-default editorial
`static` · `warn` · fix pass: type · evidence: `UX-PSY-006`  
**Why:** Cream paper, an italic serif display and small-caps or tracked uppercase labels, all together, is the look Claude reaches for by default (documented at impeccable.style).  
**Fix:** Keep it only if DIRECTION.md declares it for this subject. Otherwise choose the palette and pairing from the character.  
**Declare with:** cream, italic serif, editorial

### SITE-02 · The default AI template
`static` · `error` · fix pass: layout · evidence: `UX-PSY-006`, `UX-VIS-006`  
**Why:** Three or more of: reflex font, purple-to-blue gradient, three identical feature cards, emoji icons, hype words. Together they are the generated-landing-page look.  
**Fix:** Run direct first, then fix in order (unslop/fixes.md). Don't patch the pieces one by one.

### SITE-30 · Every section the same rhythm
`review` · `info` · fix pass: layout · evidence: `UX-VIS-002`  
**Why:** Heading, paragraph, grid, repeat: a page with one rhythm reads as a template however good each section is.  
**Fix:** Vary density and scale by importance; give the signature section room and the proof section density.


## Cinematic

Cinematic slop is the 3D version of the template: effects at full strength everywhere, controls left on, frames rendered for nobody, sound nobody asked for.

### CINE-01 · OrbitControls left on
`static` · `warn` · fix pass: 3d · evidence: `UX-MOT-003`, `UX-MOT-008`  
**Why:** Free orbit and zoom on a hero lets people lose the composition and hijacks the scroll wheel.  
**Fix:** Disable zoom, clamp the polar and azimuth angles, or replace it with a scripted camera and a small pointer parallax.  
**Declare with:** orbit

### CINE-02 · Pixel ratio uncapped
`static` · `warn` · fix pass: 3d · evidence: `UX-USE-001`  
**Why:** setPixelRatio(devicePixelRatio) renders 9 times the pixels on a 3x phone.  
**Fix:** Math.min(devicePixelRatio, 2), or dpr={[1, 2]} in React Three Fiber; lower it when frames run long.

### CINE-03 · Renders while offscreen
`static` · `warn` · fix pass: 3d · evidence: `UX-USE-001`  
**Why:** A render loop with no IntersectionObserver, visibilitychange or demand frameloop burns battery when nobody is looking.  
**Fix:** Pause on IntersectionObserver and document.hidden; frameloop="demand" when nothing moves.

### CINE-04 · No WebGL fallback
`static` · `warn` · fix pass: 3d · evidence: `UX-A11Y-005`  
**Why:** new WebGLRenderer with no try/catch (or a Canvas with no fallback) leaves a blank hole when WebGL is missing.  
**Fix:** Wrap the renderer in try/catch and show a static frame of the same composition.

### CINE-05 · Post-processing as default
`static` · `warn` · fix pass: 3d · evidence: `UX-MOT-001`  
**Why:** Chromatic aberration, or bloom with a zero threshold, applied to the whole frame is the cheapest way to look 'cinematic'.  
**Fix:** Bloom only on emissive sources (threshold near 1), chromatic aberration only for a declared moment.  
**Declare with:** bloom, chromatic aberration

### CINE-06 · Canvas with no text equivalent
`static` · `warn` · fix pass: ux-structure · evidence: `UX-A11Y-005`  
**Why:** A canvas that is neither aria-hidden with DOM text beside it nor labelled leaves screen readers with nothing.  
**Fix:** Real DOM text for every headline or label the canvas draws; aria-hidden on the canvas, or role="img" with a label.

### CINE-07 · Sound or video that autoplays with sound
`static` · `error` · fix pass: 3d · evidence: `UX-A11Y-011`  
**Why:** Audio that starts by itself startles people and interferes with screen readers.  
**Fix:** Muted by default, start on a clear gesture, a visible persistent toggle that remembers the choice.

### CINE-08 · Native cursor hidden
`static` · `warn` · fix pass: details · evidence: `UX-INT-008`  
**Why:** cursor: none on the page replaces the pointer with something that usually lags, and hides it from people who need it.  
**Fix:** Decorate the native cursor rather than replacing it; never on inputs or touch; off under reduced motion.  
**Declare with:** cursor

### CINE-09 · 3D assets loaded uncompressed
`static` · `info` · fix pass: 3d · evidence: `UX-USE-001`  
**Why:** GLTFLoader without Draco or Meshopt and textures without KTX2 usually means tens of megabytes on first load.  
**Fix:** Compress with gltf-transform (Draco or Meshopt, KTX2), then run claudesign.mjs budget on the folder.

### CINE-20 · Renders while offscreen (measured)
`browser` · `warn` · fix pass: 3d · evidence: `UX-USE-001`  
**Why:** Animation frames keep running with the canvas scrolled away or the tab hidden.  
**Fix:** Pause the loop on IntersectionObserver and visibilitychange.

### CINE-21 · Long frames
`browser` · `warn` · fix pass: 3d · evidence: `UX-USE-001`  
**Why:** Long tasks or frames over the budget while loading and scrolling.  
**Fix:** Lower DPR, instance repeats, cut draw calls, move work off the main thread.

### CINE-30 · Bloom on everything
`review` · `warn` · fix pass: 3d · evidence: `UX-VIS-003`  
**Why:** When every highlight glows, nothing is the light source.  
**Fix:** Bloom on emissive materials only; check the frame with bloom off and keep it only where it adds.  
**Declare with:** bloom

### CINE-31 · A studio HDRI with no story
`review` · `info` · fix pass: 3d  
**Why:** The same studio environment map on every product says nothing about where this object lives.  
**Fix:** Light from the world in DIRECTION.md: its time of day, key direction and material.  
**Declare with:** hdri

### CINE-32 · Particles for their own sake
`review` · `warn` · fix pass: 3d · evidence: `UX-MOT-001`  
**Why:** Particles that don't form, carry or reveal anything are a screensaver.  
**Fix:** Give particles a job: become the object, carry the transition, or cut them.  
**Declare with:** particles

### CINE-33 · Shader-noise blob as hero
`review` · `warn` · fix pass: 3d · evidence: `UX-VIS-006`  
**Why:** An abstract noise blob is the 3D version of the stock gradient: it fits every product.  
**Fix:** Show the product, its material or its world. Abstract forms only when they are the brand's own.  
**Declare with:** blob

### CINE-34 · A camera that moves without a beat
`review` · `warn` · fix pass: 3d · evidence: `UX-MOT-008`  
**Why:** Drifting or orbiting cameras with no reason to move make people feel lost and sometimes sick.  
**Fix:** Move the camera on story beats; hold still when people read (cinematic/camera-choreography.md).  
**Declare with:** camera

### CINE-35 · A loader longer than its content, or fake progress
`review` · `warn` · fix pass: 3d · evidence: `UX-USE-003`, `UX-IA-010`  
**Why:** A three-second loader for a page that is ready in one, or a timer posing as progress.  
**Fix:** Real progress, a short minimum, a cap and a skip (effects/components/loader-to-landing.md).  
**Declare with:** loader

### CINE-36 · Pinned scroll with no progress or skip
`review` · `warn` · fix pass: 3d · evidence: `UX-IA-005`, `UX-MOT-003`  
**Why:** A long pinned sequence without a progress cue or a way out traps people.  
**Fix:** Show where they are (chapter list, progress bar) and offer a skip link past the sequence.  
**Declare with:** pinned, scroll
