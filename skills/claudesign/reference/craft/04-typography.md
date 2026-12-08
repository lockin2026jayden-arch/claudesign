# 04 · Typography

Anatomy, classification, pairing, hierarchy, spacing, measure, scale construction, variable fonts,
optical alignment, responsive type, editorial and expressive type. Pairings live in `data/fonts.json`.

## Classification, and what each says
| Class | Examples | Says | Watch |
|---|---|---|---|
| Garalde / old-style serif | EB Garamond | Humane, classic, literary | Low x-height, so set it larger |
| Transitional serif | Newsreader, Gambetta | Trustworthy, journalistic | none |
| Didone | Bodoni Moda | Fashion, glamour | Hairlines vanish under 32px |
| Slab | IBM Plex Serif (slab-influenced) | Sturdy, technical | Heavy at text sizes |
| Grotesk | Söhne, Switzer, Geist | Neutral, engineered | Without care, reads as default |
| Neo-grotesk | Helvetica class | Corporate neutral | Template risk |
| Geometric | Futura class | Modernist, clean | Poor legibility at small sizes |
| Humanist sans | Figtree | Friendly, readable | none |
| Display / expressive | Clash, Syne, Panchang | Voice, attitude | Headlines only |
| Monospace | JetBrains Mono, Martian Mono | Technical, data, HUD | Wide, so cap the line length |

## Pairing
- Pair by **contrast of one axis, agreement on the others.** A serif display with a grotesk text face is the
  classic contrast (structure). They should agree on proportion (x-height, width) and mood.
- **Two families, plus an optional mono.** A third display family is almost always a mistake.
- **A superfamily** (Plex, or Geist + Geist Mono) gives cohesion for free. One family alone needs strong
  size contrast to avoid flatness.
- Test the pairing on real content at real sizes. A specimen line proves nothing.

## Scale construction
- A modular scale is base × ratio^n. Ratios: 1.125 (dense product), 1.2 (product), 1.25 (general),
  1.333 (editorial), 1.5 (cinematic), 1.618 (dramatic).
- Base text size: 16 to 18px for UI, 18 to 21px for reading-focused pages.
- Round computed sizes to whole pixels, and cut the steps you don't use. Five to seven text sizes per site
  is plenty.
- **Display sizes can leave the scale.** A 10 to 14vw hero headline is a graphic element, so set it by
  composition, not by ratio.

## Spacing: kerning, tracking, leading
- **Tracking tightens as size grows:** about 0 at 16px, −0.01em at 32px, −0.02em at 48 to 64px, and −0.03 to
  −0.04em at 96px+. Measured examples: Linear −1.4px on 64px (−0.022em), Figma −1.25px on 64px,
  Wispr −2.88px on 96px (−0.03em).
- **Caps and small labels need positive tracking:** +0.02 to +0.08em. Never track lowercase body text wide.
- **Leading (line-height):** body 1.45 to 1.6, subheads 1.2 to 1.3, display 0.9 to 1.1. Tighter leading at larger
  sizes. Check descenders and ascenders don't collide at 0.9.
- Kerning: keep `font-kerning: normal` on. Hand-kern only display headlines, and only obvious pairs
  (AV, To, LT).

## Measure
- **45 to 75 characters per line** for body text (about 66 ideal), set with `max-width: 60 to 70ch`. Long
  measures lose the reader on the return sweep. Very short ones break rhythm.
- Centered text is for one or two lines only.
- `text-wrap: balance` on headings removes ugly breaks, and `text-wrap: pretty` on paragraphs reduces orphans.

## Weight and hierarchy
- **Hierarchy from size and color first, weight second.** Two or three weights per family.
- Large SaaS headlines measured at weights 300 to 510 (Stripe 300, Figma 320 to 400 on a variable face, Linear 510). Heavy weights
  (700 to 900) belong to brutalist, poster and sport registers, or to faces drawn for them.
- Gradient text and outline text are effects, not hierarchy. Use them once at most, and only when declared.

## Variable fonts
- Use axes for expression and fit: `wght` for hierarchy, `opsz` (optical size) to keep hairlines robust when
  small and refined when large, `wdth` to fit headlines and for responsive width, and custom axes (Fraunces
  SOFT/WONK) for character.
- With `font-optical-sizing: auto`, the browser sets `opsz` from the font size. Leave it on.
- Animate axes for kinetic type (weight breathing on hover, width stretching with scroll), but keep
  rendered text selectable DOM.

## Optical alignment and details
- Hang quotation marks and bullets outside the text edge (`hanging-punctuation` where supported, or a
  negative indent).
- Align display type to the cap height, not the line box. Use `text-box: trim-both cap alphabetic`
  where supported. Otherwise nudge with a negative margin tuned per font.
- Use real typographic characters: ’ “ ” – — × … and non-breaking spaces between numbers and units.
- **Numerals:** use tabular for tables, counters and prices, and proportional oldstyle in editorial text.

## Responsive type
- Use fluid `clamp()` with the min at 390px and the max at 1440px. Example (perfect fourth, 18px base):
  `--step-5: clamp(2.6rem, 1.7rem + 3.8vw, 5.4rem)`.
- Display type can scale with viewport width (`vw`) for heroes, but cap it with `clamp`. Respect user zoom:
  never use pure `vw` without a rem component, or zoom stops working (SC 1.4.4).
- On mobile, reduce the scale ratio (a 1.5 ratio becomes 1.25), not just the base.

## Editorial and expressive typography
- Editorial devices: drop caps, pull quotes at 2 to 3× body size, running heads, small-caps labels, column
  rules, footnote-style annotations. Use one or two per page, consistently.
- Expressive type treats letters as image: giant cropped words, type on a path, type interacting with
  3D, variable axes in motion. It needs a quiet partner (a plain text face and generous space) to land.
- **Kinetic type** recipes are in `effects/type/`. The resting state is always plain, readable, selectable
  text.

## Evaluate
- [ ] The pairing is chosen for the direction's character (not a reflex family), with ≤ 2 families + mono.
- [ ] The scale uses one ratio, with ≤ 7 text sizes in use.
- [ ] Tracking tightens with size, caps are tracked open, and body is untouched.
- [ ] Body measure is 45 to 75ch, with line-height 1.45 to 1.6.
- [ ] Hierarchy reads by size and color, and weights stay in a narrow range.
- [ ] Fluid sizes clamp at both ends, and zoom works to 200%.
- [ ] Figures are tabular where they update or align, with one number format.
