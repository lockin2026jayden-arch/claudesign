# Fixes, in order

Fix in this order, and finish each pass across the whole page before starting the next. Structure comes
first because no visual pass can repair a broken task; motion and 3D come last because they depend on
everything under them. Each pass lists the rules whose fixes land there (see [catalog.md](catalog.md)).

If `SITE-02` fired, or findings span many categories, don't start here: write `DIRECTION.md` first
([earned-vs-reflex.md](earned-vs-reflex.md), "Judging the whole page").

## 1. UX structure
`QUAL-01` `QUAL-02` `QUAL-03` `QUAL-05` `QUAL-06` `QUAL-07` `QUAL-09` `QUAL-11` `CINE-06`

- `<html lang>`, a viewport meta without zoom limits, one `h1`, headings in order, `header` `nav`
  `main` `footer`, and a skip link to `main` (`UX-A11Y-007`).
- Actions are `<button>`, navigation is `<a href>`. No click handlers on `div` or `span`.
- The primary action is findable in the first screen, and says what it does (`UX-VIS-005`, `UX-COPY-004`).
- Content is visible without JS and without motion. Anything that starts hidden for a reveal is gated on
  a `.js` class and a motion query (`UX-MOT-009`).
- Every word a canvas draws is also DOM text (`UX-A11Y-005`).

**Done when:** the page works with a keyboard, a screen reader's heading list makes sense, and nothing
important waits on a script.

## 2. Spacing
`SYS-04`

- One scale. Pick from the style file (`reference/styles/`), for example 4 8 16 24 40 64 104.
- Group by proximity: space inside a group smaller than space between groups (`UX-VIS-004`).
- Sections separate by space before borders, and borders before background bands.

**Done when:** every gap maps to the scale and squinting at the page shows the groups.

## 3. Color
`SYS-01` `VIS-04` `COLOR-01` `COLOR-02` `COLOR-03` `COLOR-10` `COLOR-30`

- Run `claudesign.mjs palette <name>` and paste its tokens. Roles: 60% field, 30% structure, 10% accent.
- Every literal moves into a custom property; components use `var()` only.
- The accent goes on the primary action and the signature element, nowhere else.
- Body text 4.5:1, large text and UI 3:1, measured on the real background, including images and canvas.
- No glow on text. Dark bases are tinted neutrals, not `#000`.

**Done when:** `detect` shows no color findings and changing three tokens re-themes the page.

## 4. Type
`VIS-02` `TYPE-01` `TYPE-02` `TYPE-03` `TYPE-10` `TYPE-30` `SITE-01`

- A pairing from `data/fonts.json` that fits the character in `DIRECTION.md`. Display, text, mono at most.
- A scale: ratio 1.2 to 1.25 for product, 1.333 to 1.5 for editorial and cinematic.
- Body 16 px or more at 60 to 72 characters; labels 12 px or more.
- Display tracking about −0.02em; light display weights read as current (Stripe 300, Figma 320 to 400).
- Solid text color, never gradient-filled.

**Done when:** the type alone, with no images, already sounds like this product.

## 5. Copy
`COPY-01` `COPY-02` `COPY-03` `COPY-04` `COPY-05` `COPY-06` `COPY-30`

- The headline says what this does for whom, in the product's own nouns (`UX-COPY-001`, `UX-COPY-005`).
- Remove hype words and exclamation marks. Replace adjectives with one concrete detail.
- Every number, rating and logo is real and sourced, or removed. Placeholders say "placeholder".
- Links and buttons name where they go ("See pricing", not "Learn more").

**Done when:** a competitor couldn't use the headline, and every claim could be defended.

## 6. Layout
`SYS-30` `LAYOUT-01` `LAYOUT-02` `LAYOUT-03` `LAYOUT-04` `LAYOUT-10` `LAYOUT-30` `QUAL-12` `SITE-02` `SITE-30`

- One focal point per screen; blur the screenshot and check it still wins (`UX-VIS-003`).
- Features by importance, not in equal thirds: the product doing the thing, then the rest.
- Align to a grid edge; center only short display lines.
- `100svh` for full-screen sections; no fixed widths that overflow 320 px (`UX-RSP-005`).
- Vary density by section: room for the signature, density for proof.

**Done when:** the page reflows at 320 px, and the first screen has one clear lead.

## 7. Details
`SYS-02` `VIS-01` `VIS-03` `VIS-30` `VIS-31` `LAYOUT-11` `QUAL-04` `QUAL-08` `QUAL-10` `CINE-08`

- Radius scales with size, from two or three tokens.
- One icon set at one stroke weight; no emoji as icons.
- One container level per group; one glass layer at a time.
- Every control has all five states (`UX-INT-002`), a visible `:focus-visible` outline, and a 24 px
  minimum target (44 px for primary touch).
- The native cursor stays.

**Done when:** a close crop of any component looks deliberate.

## 8. Imagery
`IMG-01` `IMG-02` `IMG-03` `IMG-10` `IMG-30`

- Real product, authored renders, or clearly labelled stand-ins; no random placeholder services.
- `alt` on every image (empty for decoration), `width` and `height` set, AVIF or WebP with `srcset`.
- Art direction from `DIRECTION.md`: the world, the material, the light.

**Done when:** every image could only belong to this product.

## 9. Motion
`SYS-03` `MOTION-01` `MOTION-02` `MOTION-03` `MOTION-04` `MOTION-05` `MOTION-06` `MOTION-07` `MOTION-10` `MOTION-30`

- One easing family and three or four durations from `data/easings.json`, as tokens.
- Each animation names its job; cut the ones without one (`UX-MOT-001`).
- UI transitions 100 to 500 ms; transform, opacity and clip-path only.
- Loops pause on hover, focus and a button (`UX-MOT-005`); scroll stays native (`UX-MOT-003`).
- A designed reduced-motion tier for every source: CSS, GSAP, rAF and WebGL (`UX-MOT-006`).

**Done when:** with reduced motion on, the page reads as the same composition and nothing travels.

## 10. 3D and cinematic
`CINE-01` `CINE-02` `CINE-03` `CINE-04` `CINE-05` `CINE-07` `CINE-09` `CINE-20` `CINE-21` `CINE-30` to `CINE-36`

- Gate the scene: WebGL check, small viewports, reduced motion, save-data. A static frame of the same
  composition otherwise.
- DPR capped at 2, the loop paused offscreen and in hidden tabs, `frameloop="demand"` when still.
- Assets compressed (Draco or Meshopt, KTX2); run `claudesign.mjs budget`.
- Post-processing only where it means something: bloom on emissive sources, no default chromatic
  aberration.
- The camera moves on story beats; loaders show real progress, have a cap and a skip.
- Sound starts muted, behind a gesture, with a persistent toggle (`UX-A11Y-011`).

**Done when:** the scene hits its budget on a mid laptop and phone, and the fallback reads as the same
page.

## After the passes
Re-run `detect` and `audit`, capture 1440 and 390 again, and compare with the first capture. Report the
direction, what changed per pass, what was kept as declared, and what is still open.
