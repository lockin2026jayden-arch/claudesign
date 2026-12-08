# Brutalist and neo-brutalist

`id: brutalist` · register: bold

## The look
Structure shown, not hidden: hard borders, visible grids, flat color blocks, heavy or condensed display
type, and offsets instead of soft shadows. Neo-brutalism adds saturated color and a playful hard shadow.
It reads as confident and unpolished on purpose; underneath, the spacing and type must be precise or it
just looks broken.

## Tokens
```css
:root {
  --radius: 0;                          /* or one deliberate pill shape, never mixed */
  --border: 2px solid var(--text);      /* 2 to 3px, full contrast */
  --shadow: 4px 4px 0 var(--text);      /* hard offset, no blur */
  --density: high; blocks touch, separated by borders;
  --space: 4px 8px 12px 20px 32px 52px 84px;
  --measure: 58ch;
}
```
- Type scale ratio 1.5 or more. Display in caps or condensed weights; text stays a calm grotesk.
- Pressed state: move the element by the shadow offset and drop the shadow.

## Type pairings (`data/fonts.json`)
switzer-martian, bricolage-geist, clash-satoshi, bigshoulders-chivo, anton-archivo, panchang-supreme,
unbounded-onest, syne-hanken, mona-gloock.

## Palettes (`data/palettes.json`)
black-white-lime, forest-sand-purple, candy-lime-chrome, egyptian-stone-scarlet, mandarin-forest-crest.

## Layout grammar
- A visible grid: borders between cells, labels in mono at the corners.
- Asymmetry and overlaps that are measured, not random.
- Big type that touches edges; small text that stays readable.

## Motion register
Bold but blunt: hard cuts, snaps and steps (`steps()` easing is at home here). No floaty easing.

## Effects
- **Pairs with:** big-hero-type, vertical-blinds, headline-reveal, dynamic-grid, filmstrip-marquee,
  count-up, drag-to-explore.
- **Never with:** liquid-cursor-reveal, natural-fade, particle-disintegration, curved-screens, soft glass.

## Slop failure mode
Brutalism as an excuse: misaligned elements, low-contrast color clashes, text over busy blocks, and
targets too small to hit. Raw style does not excuse broken contrast (`UX-A11Y-002`), focus
(`UX-A11Y-003`) or target size (`UX-A11Y-006`). Neo-brutalist slop is the template version: pastel
cards with a black 4px shadow on everything, whatever the subject.

## Reference
No pure brutalist site is in the reference set. The closest is landonorris.com: one hard color (lime
`#D2FF00`) on olive-black, caps display, no softening (`reference/cinematic/reference-sites.md`).

## Quick check
- Do the hard borders sit on an exact grid?
- Does every text and color pair pass contrast?
- Is the roughness a choice that fits the subject, or a shortcut?
