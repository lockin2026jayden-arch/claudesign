# 01 · Design fundamentals

Balance, contrast, hierarchy, proportion, unity, rhythm, emphasis. These are the grammar every other
file assumes. Each comes as a working rule, then a check.

## Hierarchy: decide the reading order, then enforce it
- Every viewport has **one first read, two or three second reads, and everything else.** Write the order
  down before styling. If two things tie for first, the visitor does the deciding, and usually picks neither.
- Hierarchy comes from **size, then contrast (value), then position, then weight, then color**, roughly in
  that order of strength. Use the weakest lever that works. Size and value are enough most of the time.
- A size step that reads as a different level needs a ratio of at least about 1.2× (product) and often
  1.5×+ (cinematic). Steps below 1.15× read as inconsistency rather than hierarchy.
- **Squint test:** blur the screenshot (or look from across the room). The first read should still be
  identifiable as a shape.

## Contrast: difference creates meaning
- Contrast is any difference: value, size, weight, color temperature, texture, motion versus stillness,
  density versus emptiness.
- **Pair contrasts deliberately:** large and light (a 120px headline at weight 300) against small and dense
  (12px mono metadata). Avoid medium-everything, which is the template look.
- **Value contrast carries legibility.** Hue contrast alone (red on green, purple on blue) is unreliable
  for many viewers. Check luminance, not hue.

## Balance
- **Symmetrical balance** reads as stable, formal and ceremonial. Use it for a single hero object and
  for luxury.
- **Asymmetrical balance** reads as dynamic and modern. A large light mass on one side is balanced by a
  small dark or saturated one on the other. Visual weight increases with size, darkness, saturation,
  complexity and isolation.
- **A 3D object has visual weight too,** and so does its motion. A rotating object pulls more weight than a
  still one of the same size, so balance it with type of more mass.

## Proportion
- Use one ratio family per project: 1.25 (major third), 1.333 (perfect fourth), 1.5 (perfect fifth) or
  1.618 (golden). Apply it to type steps, spacing steps and layout splits, so the page shares one
  proportion system.
- Layout splits that feel resolved: 1:1 (formal), 2:1 or 3:2 (editorial), 1:1.618 (classical), 5:7
  (portrait cards). Avoid splits like 52:48 that look like a mistake.

## Unity and variety
- Unity comes from repetition of a few decisions: one radius rule, one easing family, one line weight,
  one accent. Variety comes from scale and rhythm, not from new decisions.
- **Rule of one new thing:** each section may introduce at most one new visual idea. Everything else is
  reused.

## Rhythm
- Rhythm is repetition with intervals. Vertical rhythm comes from a spacing scale. Section rhythm comes from
  alternating dense and open sections, as editors alternate long and short shots.
- **Break the rhythm once, on purpose,** at the signature moment. A broken rhythm is only noticeable if
  there was a rhythm to break.

## Emphasis
- Emphasis is rationed. If more than about 10% of a viewport is emphasized (accent color, bold, motion),
  nothing is.
- **Emphasis by isolation** is the strongest and cheapest form: an object alone in negative space.

## Evaluate
- [ ] Reading order per viewport is unambiguous (squint test passes).
- [ ] Size steps between levels are ≥ 1.2×, and no near-duplicate sizes exist.
- [ ] One proportion system is visible in type, spacing and splits.
- [ ] Balance is deliberate (symmetric for ceremony, asymmetric for energy), not accidental.
- [ ] Accent, weight and motion together cover ≤ ~10% of each viewport.
- [ ] Rhythm exists and is broken once, at the signature moment.
