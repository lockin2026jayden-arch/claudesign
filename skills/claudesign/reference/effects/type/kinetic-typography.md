# Kinetic typography

`id: kinetic-typography` · family: type · cost: S · stack: GSAP + SplitText (free since GSAP 3.13)
Demo: `examples/type/kinetic-typography.html` (tested in headful Chrome before the record was written)

## What it is
A headline arrives letter by letter: each character starts blurred, slightly low and transparent, and settles
into focus in quick succession. Then it holds still.

## Seen at
oryzo.ai: "Powered by AI*" with letters blurring in one by one, part of a deadpan voice (captured
2026-12-08).

## Best for · never for
- **Best for:** one or two display headlines per page, where the line's timing is part of its tone (a punchline,
  a reveal, a claim delivered slowly).
- **Never for:** body text, navigation, buttons, form labels, or every heading on the page.

## Earned when
The delay adds meaning: a joke's timing, a reveal, a quiet claim.

## Slop when
Every heading animates, each letter flies in from a different direction, or text stays unreadable for more than
a second.

## Recipe
Split into words and characters with SplitText, which also handles accessibility: with `aria: 'auto'` it puts
the full text in `aria-label` on the heading and hides the pieces.

```js
import { gsap } from 'gsap'; import { SplitText } from 'gsap/SplitText.js'; gsap.registerPlugin(SplitText);
const s = SplitText.create(el, { type: 'words,chars', charsClass: 'char', aria: 'auto' });
gsap.fromTo(s.chars, { autoAlpha: 0, y: '0.18em', filter: 'blur(12px)' },
  { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .7, ease: 'power3.out',
    stagger: { each: .035 }, clearProps: 'filter,willChange' });
```
- Split `words,chars`, not just `chars`, so lines still break between words.
- Trigger once, when the heading reaches the upper 60% of the viewport (IntersectionObserver with
  `rootMargin: '0px 0px -40% 0px'`).
- `clearProps: 'filter'` at the end: a lingering `filter: blur(0)` keeps each letter on its own layer.
- GSAP's CDN path: modules sit at the package root (`gsap@3.15.1/SplitText.js`); the `esm/` path returns 404.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Per letter | 700 ms, `power3.out` | Settles softly |
| Stagger | 35 ms per character | A 20-letter line lands in about 1.4 s |
| Start state | blur 12 px, y 0.18 em, opacity 0 | Out of focus, not out of place |
| Trigger | once, upper 60% of the viewport | Plays where the reader is looking |

## Budget
`filter: blur()` is the cost: one layer per character while animating. Keep lines under about 40 characters.

## Fallback ladder
- **Full:** blur-in per letter.
- **Reduced** (long lines, low power): per word instead of per letter, opacity and y only (no blur).
- **Static** (no JS): the heading as written.

## Reduced motion
The heading as written; nothing is split or hidden, and the Replay button is removed.

## Accessibility
- The tested output: `aria-label="Powered by attention"` on the h1, with all 21 split elements
  `aria-hidden="true"`. Screen readers hear words, not letters (`UX-A11Y-005`).
- The line is fully readable within about 1.5 s (`UX-MOT-009`).
- No flashing (`UX-MOT-007`).

## Mobile and touch
Same. Lines wrap at word boundaries because words are split first.

## Verify
- The headline lands in under 1.5 s and then never moves.
- In the DOM: `aria-label` on the heading, split pieces hidden.
- Reduced motion: unsplit heading.

## Common failures
- Screen readers spell out letters → split without `aria: 'auto'`, or an old SplitText.
- Words break mid-word → split only `chars`; split `words,chars`.
- Blurry text after the animation → `filter` left on; clear it.
- Headings below the fold already played → trigger per heading on intersection, once.
