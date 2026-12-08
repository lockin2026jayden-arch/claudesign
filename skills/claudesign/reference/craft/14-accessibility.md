# 14 · Accessibility and inclusive design

The detailed evidence records are in `ux/knowledge/07-accessibility.md`. This file is the design-review
summary. The reference standard is **WCAG 2.2 level AA** (W3C Recommendation, October 2023).

## Why this matters on cinematic sites in particular
Cinematic sites fail accessibility in predictable places: text drawn into canvas, gates that need a
mouse, motion that cannot be stopped, sound that autoplays, custom cursors that hide focus, and
contrast that breaks on certain frames. None of these are required by the aesthetic. Each has a known fix.

## The checks that catch most problems
| Area | Requirement | WCAG 2.2 |
|---|---|---|
| Text alternatives | Meaningful images and canvases have alt text or an accessible description; drawn text exists in the DOM | 1.1.1 |
| Structure | Landmarks, one h1, ordered headings, lists as lists, tables as tables | 1.3.1 |
| Color alone | Meaning never relies only on color | 1.4.1 |
| Audio control | Audio over 3 s can be paused or muted independently | 1.4.2 |
| Contrast (text) | 4.5:1 body, 3:1 large | 1.4.3 |
| Resize | Text zooms to 200% without loss | 1.4.4 |
| Reflow | No horizontal scroll at 320 CSS px wide (except where 2D layout is essential) | 1.4.10 |
| Non-text contrast | UI component boundaries and states 3:1 | 1.4.11 |
| Text spacing | Survives user overrides of spacing | 1.4.12 |
| Hover/focus content | Dismissible, hoverable, persistent | 1.4.13 |
| Keyboard | Everything operable by keyboard, no traps | 2.1.1, 2.1.2 |
| Pause, stop, hide | Moving, blinking or auto-updating content over 5 s can be paused | 2.2.2 |
| Flashes | No more than 3 flashes per second | 2.3.1 |
| Motion from interaction | Motion triggered by interaction can be disabled (AAA, but honor `prefers-reduced-motion` anyway) | 2.3.3 |
| Skip / bypass | A way to skip repeated blocks (and long intros) | 2.4.1 |
| Focus order and visibility | Logical order; focus visible; not obscured by sticky elements | 2.4.3, 2.4.7, 2.4.11 |
| Dragging | Any drag has a single-pointer alternative | 2.5.7 |
| Target size | At least 24×24 CSS px (with spacing exceptions) | 2.5.8 |
| Labels and names | Visible labels match accessible names | 2.5.3, 4.1.2 |
| Errors | Identified in text, with suggestions | 3.3.1, 3.3.3 |
| Accessible authentication | No cognitive tests to log in (allow paste and password managers) | 3.3.8 |

## Inclusive design beyond compliance
- **Situational disabilities:** bright sunlight (contrast), one hand (thumb reach), noise (captions),
  slow connection (light fallbacks). Designing for permanent disability serves everyone in a
  temporary or situational one.
- **Cognitive accessibility:** plain language, consistent navigation, no time pressure, clear
  error recovery, and not too many decisions at once.
- **Vestibular disorders:** large-scale motion, parallax, zooms and camera spins can cause nausea. Reduced
  motion must remove them, and cinematic pages should keep camera rotation speeds gentle even at full motion.
- **Low vision:** zoom at 200% and 400% must work, and fonts with distinct letterforms help (Atkinson Hyperlegible
  Next).
- **Screen readers on WebGL pages:** the DOM carries the story. Each scroll beat has a heading and text,
  and the canvas is `aria-hidden="true"` if purely decorative, or has a description if it carries meaning.

## Evaluate
- [ ] Automated checks show zero contrast, name, or heading-order failures (`audit`).
- [ ] The full page is usable by keyboard alone, with visible focus, including gates and drags.
- [ ] Reduced motion removes parallax, camera travel, loops and autoplay.
- [ ] Sound is opt-in with a persistent control.
- [ ] Zoom to 200% and reflow at 320px work.
- [ ] Canvas content has DOM equivalents or descriptions.
- [ ] Screen-reader pass (VoiceOver or NVDA) is done, or listed under "not verified".
