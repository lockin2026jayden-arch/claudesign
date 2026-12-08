# type: a typography system

Read [craft/04-typography.md](../craft/04-typography.md) first. It holds the numbers this playbook applies.

1. **Pairing from character.** Query `claudesign.mjs search "<character words>" --domain font`. Choose
   one display face and one text face, plus a mono only if the content has figures, code or metadata.
   Check the license in `fonts.json`, because commercial faces need a license from the user.
2. **Scale.** Pick a ratio by register: product 1.2 to 1.25, editorial 1.25 to 1.333, cinematic 1.333 to 1.5
   (or a free display size set in `clamp()`). Generate steps from a 16 to 18px base, and round to whole pixels at the
   reference viewport.
3. **Fluid sizes.** Use `clamp(min, preferred-vw-expression, max)` per step, with min and max at the
   390px and 1440px viewports. Body text never drops below 16px on mobile.
4. **Measure and leading.** Body text: 60 to 75 characters per line (`max-width: 65ch` as a start),
   line-height 1.45 to 1.6. Display: line-height 0.9 to 1.1, with tracking tightening as size grows (from about −0.01em
   at 32px to about −0.04em at 120px+). Small caps and labels: +0.02 to +0.08em.
5. **Weights.** Big headlines in SaaS and editorial work are often light to regular (300 to 510 measured on
   Stripe, Figma, Linear), so hierarchy comes from size. Avoid 800 to 900 unless the style is brutalist or
   the display face is drawn for it.
6. **Numbers.** Use `font-variant-numeric: tabular-nums` wherever figures update or align, and keep one
   number format per page.
7. **Loading.** Self-host WOFF2, subset to the scripts in use, preload the display face only, and use
   `font-display: swap` with metric-compatible fallbacks (`size-adjust`, `ascent-override`) to avoid layout shift.
8. **Kinetic type.** If the direction calls for it, choose from `effects/type/`, and keep the final
   resting state as real, selectable DOM text.
9. **Verify.** Screenshot every heading level at 390 and 1440, and check the measure, widows on headings
   (`text-wrap: balance` for headings, `pretty` for body) and the contrast of each text role.
