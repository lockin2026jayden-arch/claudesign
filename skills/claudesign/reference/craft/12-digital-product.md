# 12 · Digital product design

Design tokens, component architecture, consistency, variants, reusability, spacing systems, type scales,
color systems, responsive components, design-to-code, documentation, scalability.

## Tokens in three tiers
| Tier | Example | Rule |
|---|---|---|
| Primitive | `--blue-600: oklch(48% 0.17 262)` | Raw values; never used in components |
| Semantic | `--accent: var(--blue-600)`, `--text-muted`, `--surface-raised` | Named by role; themes swap these |
| Component | `--button-bg: var(--accent)` | Only when a component needs to diverge |

Tokens cover color, type (family, size steps, weights, line-heights, tracking), spacing, radius, border,
shadow/elevation, z-index, duration, easing, breakpoints, and for 3D, the scene's light colors and fog
color. Canvas and WebGL read them once at init and on theme change.

## Component architecture
- **Every component has a contract:** purpose, props/variants, states (default, hover, focus-visible,
  active, disabled, loading, error, empty), accessibility (role, name, keyboard), responsive behavior, and
  motion. Write the contract before the code.
- **Variants are few and meaningful:** primary, secondary and quiet buttons are enough for most products.
  Sizes: two or three. A component with eight variants usually hides two components.
- **Composition over configuration:** small primitives (Stack, Cluster, Grid, Text, Surface) compose
  into larger components. Layout primitives encode the spacing scale so pages can't drift.

## Spacing, type and color systems
- One spacing scale (4px base) used for padding, gaps and section spacing. No one-off values.
- One type scale (see `04-typography.md`) as tokens with fluid `clamp()` values.
- Color roles: field, surface steps (raised, sunken, overlay), text roles (primary, muted, on-accent),
  line roles (hairline, strong), accent, focus ring, semantic set. The palette script generates the base.

## Responsive component behavior
- Components respond to **their container**, not the viewport: container queries
  (`@container (min-width: 32rem)`) let a card work in a sidebar and in a hero.
- Define the behavior at each container size: stack, wrap, truncate (with full text available), or hide
  secondary parts (never essential ones).

## Design-to-code translation
- Names in design files match names in code (tokens and components), so a designer and an engineer can
  talk about `--surface-raised` without translation.
- Build the component in isolation with every state visible on one page (a story or a test route), and
  screenshot it in both themes.

## Documentation and scale
- Document each component with: when to use, when not to, anatomy, states, accessibility notes, do/don't
  examples, and code.
- **Consistency audit numbers:** unique colors, font sizes, radii, spacings, durations and easings in the
  codebase versus the tokens. Anything beyond the tokens is drift to fix or to promote into the system.

## Evaluate
- [ ] Tokens exist in tiers, and components reference semantic tokens only.
- [ ] Every interactive component has all states, including focus-visible, loading and error.
- [ ] Variants are few, named by intent.
- [ ] Components respond to container size where reused in different contexts.
- [ ] A consistency audit shows little or no drift from the tokens.
