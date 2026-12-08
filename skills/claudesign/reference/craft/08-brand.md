# 08 · Brand identity and strategy

Positioning, personality, identity systems, logo construction, type and color identity, guidelines,
consistency, differentiation, applications, digital brand expression.

## Strategy before identity
- **Positioning statement:** For <audience> who <need>, <product> is the <category> that <key benefit>,
  unlike <alternative>, because <reason to believe>. If this cannot be written, design will drift.
- **Personality:** three to five traits, each with its opposite we avoid ("confident, not arrogant";
  "playful, not childish"). Traits translate into design decisions: confident → large type and few
  hedges, and playful → one moment of motion delight, not ten.
- **Audience reality check:** who decides, who uses, who pays? A developer tool's homepage serves
  the developer (proof, docs, speed) before the buyer.

## Identity systems
An identity is a system, not a logo:
| Element | System question |
|---|---|
| Logo | Wordmark, symbol or both? Clear-space rule, minimum size, mono version |
| Color | Primary, secondary, accent roles; what is never allowed |
| Type | Display, text, mono; hierarchy rules |
| Graphic device | One recurring shape, line or texture (Lusion's crosshair registration marks; Lando's helmet patterns) |
| Imagery | Treatment rules, subjects, what we never show |
| Motion | Easing family, signature transition, how the logo animates |
| Sound | Sonic logo or SFX palette, if any |
| Voice | Tone rules with examples |

## Logo construction
- Wordmarks: start from a typeface, then customize 1 to 3 letters and adjust spacing optically. A plain typeset
  name is a valid logo, and a better one than a generic symbol.
- Symbols: build on a grid with a small set of geometric decisions, and test them at 16px (favicon) and in one
  color. If it fails at 16px, simplify.
- Avoid gradient wordmarks, sparkle marks for AI, glossy orbs and anything that only works at large size.

## Digital brand expression
- The website is the brand's richest expression. It's the only place motion, sound, interaction and 3D
  all apply. Decide which of these the brand *owns* (Stripe owns its gradient, igloo owns its ice).
- **Owned moments:** one signature interaction or transition, repeated consistently across the site
  (and ideally across product and social), becomes recognizable.
- **Brand in product surfaces** lives in details: the accent on primary actions, the type, the empty
  states, microcopy and loading states. Not in decoration.

## Guidelines and consistency
- A useful guideline shows rules *and* the reason, with do/don't pairs. Tokens make them enforceable:
  `DIRECTION.md` plus CSS custom properties.
- Consistency audit: sample 10 screens, list each one's colors, type sizes, radii and easings, and count
  the unique values. Each unique value beyond the system is drift.

## Differentiation
- Map the category: screenshot the top five competitors' heroes side by side. Note the shared defaults
  (layout, palette, illustration style, copy formula). Choose at least two to break.
- Differentiation that matters is felt in the first 5 seconds: palette, type voice, the hero's
  idea, and the first motion.

## Evaluate
- [ ] Positioning and personality are written, and the design traces to them.
- [ ] The identity reads as a system (graphic device, motion, imagery rules), not a logo plus defaults.
- [ ] The logo works at 16px and in one color.
- [ ] One owned moment is used consistently across the site.
- [ ] The first 5 seconds differ from the category's shared defaults.
