# Glass and dark

`id: glass-dark` · register: bold for the hero, restrained for the UI on top

## The look
A dark, tinted world with depth: light that falls on objects, one translucent layer that floats over
it, and type that stays crisp. The 2022 version (neon gradients, glass on glass on glass, glowing text)
is the failure mode. The current version is quieter and more physical.

## The not-2022 rule
1. **One glass layer.** Only one surface is translucent at a time (a nav, a panel, a dialog). Never
   glass cards on a glass section on a glass page.
2. **A tinted neutral base.** The field is a dark neutral tinted toward the palette's hue (for example
   oklch .16 .01 hue), never pure black `#000` and never a saturated purple.
3. **No neon glow on text.** Text is solid and high contrast. Glow belongs to light sources in the
   scene, not to letters.

## Tokens
```css
:root {
  --radius: 14px 20px;                  /* glass reads as a physical pane; slightly soft */
  --border: 1px solid color-mix(in oklch, var(--text) 14%, transparent);   /* the pane's edge catching light */
  --glass: color-mix(in oklch, var(--field) 62%, transparent);
  --blur: 18px;                         /* backdrop-filter: blur(var(--blur)) saturate(1.2) */
  --shadow: 0 24px 60px -24px rgb(0 0 0 / .6);
  --density: low in the hero, medium in panels;
  --space: 4px 8px 16px 24px 40px 64px 104px;
}
```
- Contrast is measured against the darkest and the lightest thing that can pass behind the glass,
  not against the glass color alone (`UX-A11Y-002`).
- Provide `@supports not (backdrop-filter: blur(1px))`: a solid, slightly lighter panel.

## Type pairings (`data/fonts.json`)
geist-system, bigshoulders-chivo, panchang-supreme.

## Palettes (`data/palettes.json`)
black-white-lime, forest-sand-purple, emerald-gold-silk, onyx-indigo-mint, seal-navy-crimson,
indigo-celadon-gold.

## Layout grammar
- A full-bleed scene (WebGL or video) with a narrow column of UI over it.
- HUD details: mono labels, thin leader lines, small numbers at the edges.
- Fog or a gradient into the page color at every edge, so the world and the page are one.

## Motion register
Cinematic for the scene (slow camera, damping), restrained for the UI (short fades). The glass layer
itself never animates its blur.

## Effects
- **Pairs with:** exploded-view, particle-disintegration, curved-screens, hyperspace-tunnel,
  page-flythrough, path-reveal, loader-to-landing, zoom-through, liquid-cursor-reveal.
- **Never with:** bloom-cards in a grid over glass (glass on glass), vertical-blinds, filmstrip-marquee
  in bright color, animated blur.

## Slop failure mode
Glass on glass, a purple-to-pink gradient behind everything, white text with a neon text-shadow, and
`backdrop-filter` on twenty cards that drops the frame rate on laptops. Also: dark mode used to hide
weak contrast.

## Reference
activetheory.net (black to teal to violet, a transmissive glass ring refracting the headline, glass
screens playing work videos) and bricelab.dev (a dark floor with pools of spotlight and a volumetric
beam) (`reference/cinematic/reference-sites.md`).

## Quick check
- How many translucent surfaces are on screen at once? It should be one.
- Is the base a tinted neutral, not pure black or saturated purple?
- Does any text have a glow? Remove it.
- Without `backdrop-filter`, is the panel still readable?
