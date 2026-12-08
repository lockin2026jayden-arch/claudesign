# effect / transition: apply one recipe

## Choosing
- Named effect: open its record at `reference/effects/<family>/<id>.md` (the index is `data/effects.json`).
- Named goal ("make the stats feel alive", "a transition into the gallery"): run
  `claudesign.mjs search "<goal>" --domain effects` and pick the top result whose "Best for" matches
  this surface. Name the runner-up and why you did not choose it.

## Before writing code
1. **Earned test.** Read the record's "Earned when". Write one sentence naming the job this effect
   does on *this* page. If you cannot, recommend against it and say why. That is a valid outcome.
2. **Scene count.** Is there already a signature effect in this scene? If so, this one must be quieter
   (supporting), or it waits for another scene.
3. **Budget.** Add the record's budget to the scene's running total from `DIRECTION.md`. If it breaks the
   budget, choose the record's reduced variant or drop something.

## Writing it
- Use the recipe's structure and numbers. Adapt the values only through the project's tokens (colors,
  easings, durations).
- Build all three tiers from the record's fallback ladder at the same time, not later.
- Keep the DOM truth. Any text drawn into canvas or WebGL exists in the DOM too.

## After
- Run the record's "Verify" steps and report the numbers.
- Check the record's "Common failures" list against what you built.
- Note the effect, its job and its tier behavior in `DIRECTION.md` under "Effects per scene".

## Families
| Family | Folder | Count |
|---|---|---|
| Site effects | `effects/site/` | 10 |
| Typography | `effects/type/` | 4 |
| Transitions | `effects/transitions/` | 8 |
| Components | `effects/components/` | 8 |
