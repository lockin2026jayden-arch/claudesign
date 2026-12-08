# SaaS and product-led

`id: saas` · register: restrained product surfaces, a bold hero allowed

## The look
The real product is the hero. A plain value statement, the interface itself, then proof: changelog,
real numbers, named customers who exist. Light display weights with negative tracking, crisp hairlines,
and one brand-owned visual (a gradient, a shape, a motion) that nobody else could ship.

## Tokens
```css
:root {
  --radius: 8px 12px;       /* 8 for controls, 12 for panels; pick and keep */
  --border: 1px solid var(--line);
  --shadow: 0 1px 0 var(--line), 0 12px 32px -16px rgb(0 0 0 / .25);   /* one level, for floating UI only */
  --density: medium on marketing, high in the product;
  --space: 4px 8px 12px 16px 24px 32px 48px 72px 112px;
  --measure: 60ch;
}
```
- Display weight 300 to 510 with tracking about −0.02em (Stripe 300, Figma 320 to 400, Linear 510:
  `reference/ux/saas-teardowns.md`).
- Type scale ratio 1.2 to 1.25.

## Type pairings (`data/fonts.json`)
newsreader-hanken, garamond-figtree, zodiak-general, geist-system, switzer-martian, satoshi-plexmono,
general-cabinet, bricolage-geist, mona-gloock, plex-system, instrument-geist, accessible-core.

## Palettes (`data/palettes.json`)
glacier-navy-lemon, black-white-lime, navy-cream-coral, icewater-tangerine-teal, onyx-indigo-mint.

## Layout grammar
- Hero: one-line value statement, one plain subline, then the product UI (`UX-VIS-005`, `UX-COPY-001`).
- Features as alternating product shots with short copy, not as an icon grid.
- Proof close to claims: a real number or changelog entry next to the feature it supports.
- Product tables with inputs on phones: use `table-layout: fixed` with widths on the header cells (auto
  layout ignores cell widths and squeezes the inputs), keep 44px inputs for touch and allow denser ones
  under `(pointer: fine)`, and let a `nowrap` total span two columns. Check 320px: `audit` reports any sideways scroll.

## Motion register
Restrained. Motion shows the product working (a cursor, a state change, a build) and otherwise stays
out of the way. Respect reduced motion in CSS (Figma ships the rule).

## Effects
- **Pairs with:** agentic-build, components-rise, dynamic-grid, count-up (real numbers only),
  motion-cues, bloom-cards (pricing), saturn-rings (integrations), path-reveal (feature anatomy),
  loader-to-landing only if there is real loading.
- **Never with:** hyperspace-tunnel, page-flythrough, particle-disintegration, spiral-gallery,
  vertical-blinds as page navigation.

## Slop failure mode
The default skeleton: centered hero, gradient blob, three feature cards with emoji icons, logo wall of
made-up companies, "Trusted by thousands". Every number invented. The fix is the real product and real
proof, or an honest "we are building this".

## Reference
linear.app (the real product UI as hero, changelog as proof), stripe.com (a brand-owned gradient plus a
real stat row), figma.com (light headline weight, reduced-motion CSS) (`reference/ux/saas-teardowns.md`).

## Quick check
- Is the product itself on the first screen?
- Is every number real and sourced?
- Would a competitor's logo fit on this page unchanged? If yes, it has no identity yet.
