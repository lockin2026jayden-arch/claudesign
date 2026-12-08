# Minimalist

`id: minimalist` · register: restrained by default, one bold moment allowed

## The look
Few elements, large quiet space, one typeface family doing most of the work, and color used almost
only for the accent. Distinctiveness comes from proportion and one signature element, never from
decoration. Space is a material, not something left over.

## Tokens
```css
:root {
  --radius: 4px;            /* small and consistent; 0 for images */
  --border: 1px solid var(--line);
  --shadow: none;           /* separation by space and hairlines, not elevation */
  --density: low;           /* one idea per screen on marketing pages */
  --space: 4px 8px 16px 24px 40px 64px 104px 168px;   /* steps grow by about 1.6 */
  --measure: 62ch;
}
```
- Type scale ratio 1.25 for product pages, 1.333 to 1.5 for a hero.
- Two type sizes in body content, more only for the display line.

## Type pairings (`data/fonts.json`)
fraunces-instrument, gambetta-switzer, geist-system, switzer-martian, satoshi-plexmono, accessible-core.

## Palettes (`data/palettes.json`)
glacier-navy-lemon, teal-cream-orange, cream-ink-orchid, navy-cream-coral, vanilla-cherry-sky,
blush-butter-lavender, egyptian-stone-scarlet, bottle-bone-vermillion, sand-terracotta-cobalt,
indigo-celadon-gold. Keep the 60/30/10 split strict: the 10 is the only saturated color on the page.

## Layout grammar
- A 12-column grid used asymmetrically: copy on 5 columns, the object on 6, one empty.
- Sections separated by space (104 to 168px), not by bands of color.
- One image or object per screen, large.

## Motion register
Hard cuts and short fades (140 to 360ms). Motion explains state changes only. One orchestrated moment on
the landing page is allowed.

## Effects
- **Pairs with:** big-hero-type, natural-fade, components-rise, headline-reveal, count-up (real numbers
  only), product-flip (one product), path-reveal.
- **Never with:** hyperspace-tunnel, click-momentum, saturn-rings, filmstrip-marquee with more than one
  strip, more than one site effect per page.

## Slop failure mode
"Minimal" as empty: a centered headline, a grey subline and three identical cards, in a default font.
That is a template with nothing in it. Real minimalism commits to a pairing, a palette and one signature
element that belongs to the subject.

## Reference
apple.com: photography and video doing the work, no WebGL on the homepage, type sized by role
(`reference/cinematic/reference-sites.md`).

## Quick check
- Could you name the signature element in one phrase?
- Is the accent the only saturated color?
- Remove one more element: does the page get worse? If not, remove it.
