# 03 · Color theory

Hue, saturation, value, temperature, harmonies, contrast, semantics, palettes, material and light
interaction, color spaces. The 18 named palettes live in `data/palettes.json`, and `claudesign.mjs palette`
does the checking.

## Work in OKLCH
- **OKLCH** (lightness, chroma, hue) is perceptually uniform: equal steps in L look equal across hues.
  HSL is not, since HSL 50% yellow is far lighter than HSL 50% blue. Build ramps, tints and dark modes in OKLCH.
- CSS supports `oklch()` and `color-mix(in oklch, …)` in all current browsers. Keep a hex fallback only
  if older-browser support is required.
- **Gamut:** P3 displays show more saturated colors than sRGB. Reserve P3-only chroma for accents and
  imagery, and ship sRGB-safe values for text and UI so contrast holds everywhere.

## Hue, saturation, value, temperature
- **Value (lightness) does the structural work.** A palette that still works in grayscale has its
  hierarchy right. Check it by desaturating a screenshot.
- **Saturation is a volume knob.** Large areas take low chroma (OKLCH C < 0.05 for fields), and small areas
  can take high chroma. Full-saturation fields tire the eye and fight the content.
- **Temperature:** warm hues (red → yellow) advance and cool hues (green → violet) recede. A warm field
  with a cool accent, or the reverse, gives the accent maximum pop at minimum area. This is the rule
  behind most of the named palettes.
- **Tinted neutrals:** never pure grey. Tint neutrals slightly (C 0.005 to 0.02) toward the world's hue: blue-grey
  for cold, warm-grey for paper.

## Harmonies, and when each works
| Harmony | Build | Feels | Use for |
|---|---|---|---|
| Monochromatic | One hue, many L/C steps | Unified, calm, luxurious | igloo.inc; luxury; product UI chrome |
| Analogous | Neighbors within ~30 to 60° | Natural, cohesive | Nature, wellness, editorial |
| Complementary | Opposites (~180°) | Energetic, high tension | One accent against a field |
| Split-complementary | Base + two neighbors of its opposite | Lively but balanced | Playful brands |
| Triadic | Three ~120° apart | Bold, primary | Kids, sport, pop. Hard to keep calm |

**The 60/30/10 rule:** field 60%, structure 30%, accent 10% by rendered area. Area includes WebGL, imagery
and illustration. Measure it on a screenshot, not in the code.

## Contrast
- **WCAG 2.x ratios** are the legal and compliance baseline: 4.5:1 for body text, 3:1 for large text and UI
  components (SC 1.4.3, 1.4.11).
- **APCA Lc** predicts perceived contrast better, especially for dark mode and thin fonts. Useful targets:
  Lc 75+ for body text, 60+ for large text, 45+ for headlines above about 36px, and 30+ for non-text UI. Treat APCA
  as a design aid on top of WCAG, never as a substitute for it.
- **Text on images or WebGL:** measure against the busiest frame under the text. Fix it in the scene
  (calm space, a darker sky) first, with a gradient scrim second, and a text shadow never.

## Semantic color
- Semantic roles (success, warning, danger, info) are tuned toward the palette: shift hue slightly toward
  the field's temperature and match its chroma level, so they look like they belong.
- **Never rely on color alone** (SC 1.4.1). Pair it with an icon, a label or a pattern.
- **Cultural context:** red means danger and sale in the West, luck and celebration in China. White
  is weddings in the West and mourning in parts of East Asia. Green can mean finance, nature or go.
  When the audience is international, let copy and icons carry meaning, not hue.

## Psychology, used carefully
Associations are tendencies shaped by culture and context, not laws. Blue reads as trust and calm, green as
growth and nature, red as urgency and passion, yellow as optimism and warning, purple as luxury and
creativity, and black as authority and luxury. The world in `DIRECTION.md` should drive hue, not a color-psychology
chart.

## Material and light interaction (3D)
- A material's base color is not what the screen shows. Lighting, tone mapping (ACES and AgX desaturate
  and shift highlights), fog and bloom all change it. Pick colors in the scene, then sample rendered pixels
  from a screenshot.
- **Color temperature of light:** warm key (about 3200 to 4500K) + cool fill (about 6500 to 8000K) is the cinematic
  default. It separates form and flatters materials. Match the DOM's field to the scene's fog and background
  color so the canvas edge disappears.
- Metals take their color from reflections, so a gold object in a blue HDRI looks green. Choose the
  environment to suit the material.
- Use `THREE.Color` in linear space for lights and materials, and set the renderer's output color space to sRGB.
  Colors from CSS tokens go through `color.setStyle(token)` or `new Color(hex)`, which handles the conversion.

## Dark mode
- Not an inversion. The dark field is a very dark tint of the world's hue (L 0.12 to 0.2), not #000.
  Surfaces step up in lightness to show elevation, with shadows barely visible.
- Reduce the chroma of large surfaces, and raise the accent's lightness to keep contrast.
- Text at about 0.92 to 0.96 L, not pure white, reduces halation on OLED.

## Evaluate
- [ ] The grayscale screenshot still shows the hierarchy.
- [ ] 60/30/10 holds by rendered area, measured on screenshots.
- [ ] Temperature contrast between field and accent is deliberate, or the exception is explained.
- [ ] All text passes WCAG AA, including text over images and WebGL on the busiest frame.
- [ ] Neutrals are tinted toward the world, and no default greys remain.
- [ ] Semantic colors belong to the palette and never carry meaning alone.
- [ ] Rendered 3D colors match the DOM tokens (sampled, not assumed).
