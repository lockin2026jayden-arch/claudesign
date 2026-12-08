# E-commerce and catalog

`id: catalog` · register: restrained (operate and decide), with bold product photography

## The look
The products are the page. Large, consistent photography, clear prices, honest stock and delivery
facts, and filters that keep their state. Brand character comes from the photography's art
direction, the type and one accent, while the UI stays predictable.

## Tokens
```css
:root {
  --radius: 6px;            /* controls; product images square or a fixed ratio */
  --border: 1px solid var(--line);
  --shadow: none;           /* products sit on the page, not on floating cards */
  --density: medium to high in grids; low on the product page;
  --space: 4px 8px 12px 16px 24px 32px 48px 80px;
  --measure: 56ch;
  --ratio: 4 / 5;           /* one image ratio across the whole catalog */
}
```
- Price and the add-to-cart action are the strongest elements on a product page after the image.
- Targets 44px or more for size, color and quantity pickers (`UX-RSP-003`).

## Type pairings (`data/fonts.json`)
literata-schibsted, cormorant-switzer, general-cabinet, clash-satoshi, unbounded-onest, young-figtree.

## Palettes (`data/palettes.json`)
teal-cream-orange, vanilla-cherry-sky, icewater-tangerine-teal, candy-lime-chrome,
mandarin-forest-crest, bottle-bone-vermillion, sand-terracotta-cobalt. The accent is reserved for the
buy action; product colors stay true.

## Layout grammar
- Grid: 2 columns on phones, 3 to 4 on desktop, one image ratio, name and price under every image.
- Filters in a sidebar on desktop and a sheet on phones; the result count is announced
  (`UX-A11Y-008`).
- Product page: gallery left, decision column right (name, price, options, buy, delivery, returns).

## Motion register
Restrained. Motion confirms actions (added to bag, filter applied) and moves items between states.
Nothing delays the path to buying.

## Effects
- **Pairs with:** dynamic-grid (filters), product-flip (a hero product), filmstrip-marquee (press or
  partner marks), components-rise (gently), bloom-cards (a few collections), drag-to-explore (lookbook).
- **Never with:** loader-to-landing on product pages, hyperspace-tunnel, page-flythrough, scroll-jacked
  product lists, count-up on prices.

## Slop failure mode
Fake urgency (invented "only 2 left", countdown timers that reset), invented reviews and ratings, mixed
image ratios, and a hero carousel that hides the products. Never invent stock, reviews or sales figures.

## Reference
No dedicated store is in the reference set. apple.com's homepage is the closest: one product per tile,
photography and video doing the work, no WebGL (`reference/cinematic/reference-sites.md`).

## Quick check
- Is there one image ratio across the grid?
- Can someone filter, see the count, and reach a price in two actions?
- Is every stock, review and delivery fact real?
