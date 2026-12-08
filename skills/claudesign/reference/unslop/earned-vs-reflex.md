# Earned or reflex: the test behind every slop rule

Claudesign doesn't ban patterns. A marquee, a parallax layer, bloom, a glass panel, a cream page with an
italic serif: each is good work on some page and slop on most. What decides it is not the pattern but
whether anyone chose it for this page. This file is the test, and every rule in
[catalog.md](catalog.md) is read through it.

## The four conditions

A pattern is **earned** only when all four hold. If any fails, it is a reflex, however good it looks on
its own.

1. **It does a job.** It serves the signature moment in `DIRECTION.md`, or it does a UX job: feedback, a
   state change, orientation, a signifier (`UX-MOT-001`), or comparison when comparing is the task.
   *Ask:* if it were removed, what would people lose? "It looks nice" is not an answer; "they'd lose
   track of the card they filtered" is.
2. **It is built to its recipe.** The numbers in its record are met: duration, easing, budget, contrast.
   A marquee at 40 px/s that pauses on focus is the pattern; one at 200 px/s that never stops is a
   different thing with the same name.
   *Ask:* does it match `reference/effects/<family>/<id>.md`, or is it the first version that worked?
3. **It has its tiers.** A fallback for when the capability is missing, a designed reduced-motion tier,
   and a mobile version (`UX-MOT-006`, `UX-RSP-001`).
   *Ask:* what does it look like with WebGL off, motion reduced, and at 390 px? If the answer is
   "broken" or "the same", it isn't done.
4. **It appears once.** Once per scene, or once per page for a signature. The same move on every section
   stops meaning anything (`UX-PSY-001`).
   *Ask:* how many times is it on this page? Would the second use be missed?

## Three outcomes

- **Slop:** a condition fails and nothing declares it. Fix it in the order of [fixes.md](fixes.md).
- **Declared:** `DIRECTION.md` names it under *Declared choices* with a reason, and the four conditions
  hold. Keep it. `detect` lists it separately.
- **Unclear:** it might be a choice, but nothing says so. Ask the person, at most three questions,
  grouped. Don't guess either way.

Declare a choice as `choice: reason`, one per line:

```md
## Declared choices
- marquee: partner logos; pauses on hover and focus; a still row under reduced motion
- cream paper and an italic serif display: the letter imitates the printed edition it replaced
```

Only the part before the colon declares a rule, so a reason that mentions "scroll" in passing doesn't
silence the scroll rule.

## Worked examples

| Pattern | Earned | Reflex |
|---|---|---|
| Logo marquee | Partner marks where "there are many" is the point, 40 px/s, pauses on focus and hover, a still row under reduced motion (`effects/components/filmstrip-marquee.md`) | Two marquees in opposite directions, testimonials people are meant to read, no pause |
| Cream page, italic serif display, tracked caps labels | A brand whose world is print, used consistently: Wispr ships EB Garamond with italic on cream across the whole brand | Claude's default look, reached for on a fintech dashboard because it "feels designed" (`SITE-01`) |
| Bloom | On the portal ring's emissive material, threshold near 1, the one light source in the scene | Threshold 0 on the whole frame so every highlight glows (`CINE-05`, `CINE-30`) |
| Glass panel | One nav bar over a WebGL scene, solid fallback without `backdrop-filter`, contrast measured on the busiest frame (`styles/glass-dark.md`) | Glass cards inside a glass section on a glass page (`VIS-03`) |
| Three equal cards | Three plans people compare side by side, with real details inside (`effects/components/bloom-cards.md`) | Icon, title, sentence, three times, under a centered hero (`LAYOUT-01`) |
| Count-up | A real, sourced figure that is the point of the section, counting once (`effects/type/count-up.md`) | "10,000+ happy users" counting up on every visit, number invented (`COPY-03`) |
| Parallax | Two or three layers at small depth differences that make a place feel deep (`effects/transitions/layered-parallax.md`) | Every image drifting at a different speed while people read (`UX-MOT-004`) |
| OrbitControls | A product configurator where turning the object is the task, zoom clamped, angles limited | Left on a hero, so the wheel zooms the scene instead of scrolling the page (`CINE-01`) |

## Two traps

**Beautiful in isolation.** Every slop pattern looks good in its own demo. The test is about this page:
the job, the numbers, the tiers, the count. A reviewer who only looks at the effect will always keep it.

**Over-correcting into nothing.** Removing slop is not removing character. A page stripped to grey type
on white with no signature is also a template. Unslop replaces reflexes with choices; it doesn't
subtract until nothing is left. If a pass leaves the page with no signature element, run `direct`.

## Judging the whole page

- **Heavy slop** (findings across several categories, or `SITE-02`): the page has no direction. Write a
  short `DIRECTION.md` first, confirm it, then fix in order. Patching piece by piece produces a page
  that is less sloppy and still anonymous.
- **Light slop** (a few findings in one or two categories): fix only what was found and keep the
  existing direction.
- **No slop:** say so plainly. Offer at most three refinements with exact values. Never redesign a good
  page just to make it different.
