# Editorial

`id: editorial` · register: editorial (structure for reading first)

## The look
A page that reads like a well-set magazine: a serif with character for display, a calm text face at a
comfortable measure, captions and labels in a mono or small grotesk, and images given room. Hierarchy
comes from scale contrast and rhythm, not from boxes.

## Tokens
```css
:root {
  --radius: 0 2px;          /* print has no rounded corners; 2px for controls only */
  --border: 1px solid var(--line);   /* rules between sections, like a newspaper */
  --shadow: none;
  --density: medium; long-form text at 17 to 20px / 1.5 to 1.6;
  --space: 4px 8px 16px 24px 36px 56px 88px 136px;
  --measure: 66ch;          /* 60 to 72 characters for body */
}
```
- Type scale ratio 1.333 to 1.5. A display size of 96px or more is normal here.
- Numerals: old-style in text, lining in tables.

## Type pairings (`data/fonts.json`)
fraunces-instrument, newsreader-hanken, literata-schibsted, garamond-figtree, cormorant-switzer,
bodoni-epilogue, gambetta-switzer, zodiak-general, syne-hanken, young-figtree, plex-system,
instrument-geist.

## Palettes (`data/palettes.json`)
glacier-navy-lemon, teal-cream-orange, cream-ink-orchid, navy-cream-coral, forest-sand-purple,
vanilla-cherry-sky, blush-butter-lavender, emerald-gold-silk, egyptian-stone-scarlet,
mandarin-forest-crest, seal-navy-crimson, bottle-bone-vermillion, sand-terracotta-cobalt,
indigo-celadon-gold.

## Layout grammar
- A text column with images that break out of it to full or two-thirds width.
- Pull quotes, captions and section numbers as structure, not decoration.
- Headlines that work out of context (`UX-COPY-005`).

## Motion register
Editorial: motion supports reading order. Line reveals on headlines, gentle fades on images, nothing that
moves while people read.

## Effects
- **Pairs with:** big-hero-type, kinetic-typography (one headline), headline-reveal, natural-fade,
  layered-parallax (subtle), slide-to-top, shape-morph, motion-cues for a long story.
- **Never with:** click-momentum, hyperspace-tunnel, bloom-cards, filmstrip-marquee of text, anything
  that animates body copy.

## Slop failure mode
**Claude-default editorial:** cream paper, an italic serif headline and small-caps editorial labels on
every surface, chosen by reflex. impeccable.style documents this as how Claude designs, and the
Claudesign detector flags the combination unless `DIRECTION.md` justifies it. Cream is allowed when it
belongs to the subject; it is slop when it is the default. Wispr shows the same combination done well,
because it is owned and consistent across the whole brand.

## Reference
wisprflow.ai (EB Garamond 96px, −2.88px, with italic, Figtree, JetBrains Mono), oryzo.ai (Halyard
Display caps with Literata and DM Mono) (`reference/cinematic/reference-sites.md`).

## Quick check
- Is the body measure between 60 and 72 characters?
- Would this page look different if the subject changed? If not, it is a reflex.
- Is the italic serif doing a job, or just signalling "taste"?
