# Slide to top

`id: slide-to-top` · family: transitions · cost: S · stack: CSS only (`position: sticky` + an optional scroll-driven recede)
Demo: `examples/transitions/slide-to-top.html` (tested in headful Chrome before the record was written)

## What it is
Each section slides up over the one before it, like dealing cards onto a stack. The covered section
recedes slightly (smaller, dimmer) as it's covered.

## Seen at
Not observed in the reference set.

## Best for · never for
- **Best for:** a sequence of equal steps (principles, features, a process) where each replaces the last.
- **Never for:** content people compare across sections (the previous one is hidden), or long sections taller
  than the screen (they get covered before they're read).

## Earned when
The steps are a sequence, and "this replaces that" is the message.

## Slop when
It's applied to every section of a long page, so the whole site becomes a deck.

## Recipe
```css
.card { position: sticky; top: 0; min-height: 100svh; border-radius: 24px 24px 0 0; box-shadow: 0 -1px 0 var(--line-strong); }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .card > .wrap { animation: recede linear both; animation-timeline: view(); animation-range: exit 0% exit 100%; transform-origin: 50% 0; }
} }
@keyframes recede { to { scale: .92; opacity: .35; } }
@media (prefers-reduced-motion: reduce) { .card { position: relative; border-radius: 0; } }
```
- Sticky alone produces the slide; the recede is an enhancement.
- Each card needs an opaque background, a rounded top edge and a hairline, so it reads as a sheet.
- Keep each card's content shorter than the viewport; otherwise its bottom is covered unread.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Card height | 100 svh, content shorter | Everything is readable before the next card arrives |
| Recede | scale .92, opacity .35 over the exit range | Depth cue without making the old card unreadable early |
| Top radius | 24 px | Reads as an edge sliding over |

## Budget
Compositor-only. Free.

## Fallback ladder
- **Full:** sticky stack with recede.
- **Reduced** (no scroll-timeline support): sticky stack without recede.
- **Static** (reduced motion): normal sections.

## Reduced motion
Cards become normal sections (`position: relative`), so nothing slides.

## Accessibility
- Order in the DOM is the reading order; sticky doesn't change it (`UX-A11Y-007`).
- Focus inside a covered card is hidden behind the next one. Keep focusable controls near the top of each
  card, or avoid controls inside stacked cards (`UX-A11Y-007`).

## Mobile and touch
Works; keep card content short enough for a phone screen or turn the stack off below 760 px.

## Verify
- Scroll: each card slides over the last; the covered one shrinks and dims.
- Tab through: no focused element is hidden under another card.
- Reduced motion: a plain column.

## Common failures
- Content cut off at the bottom → card content taller than the viewport.
- Cards show through each other → transparent backgrounds.
