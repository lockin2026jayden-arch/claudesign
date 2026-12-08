# <Effect name>

`id: <kebab-id>` · family: <site | type | transition | component> · cost: <S | M | L | XL> · stack: <css | gsap | three | r3f | rapier | lenis, comma-separated>
Demo: `examples/<family>/<id>.html` (tested in headful Chrome before the record was written)

## What it is
<Two or three sentences a newcomer can picture.>

## Seen at
<A named site and what exactly it does there. Observed, not imagined. If no reference site was observed
doing it, say "Not observed in the reference set" and describe the pattern instead.>

## Best for · never for
- **Best for:** <surfaces and moments>
- **Never for:** <surfaces where it harms the task>

## Earned when
<The specific UX or story job this effect does on this page. If you cannot name it, do not ship it.>

## Slop when
<The reflexive version: what it looks like when added because it is impressive.>

## Recipe
<The core code, copied from the tested demo. Tokens, not literals. R3F notes where it differs.>

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|

## Budget
<Targets: draw calls, texture memory, particle counts, ms per frame on a mid laptop and a mid phone.
Targets, not measurements, unless marked measured.>

## Fallback ladder
- **Full:** <the effect>
- **Reduced** (low power, small viewport): <a calmer version that reads the same>
- **Static** (no WebGL / no JS): <a still image or HTML/CSS composition of the same moment>

## Reduced motion
<Exactly what changes under `prefers-reduced-motion: reduce`, and what stays.>

## Accessibility
<Accessible names, DOM copies of drawn text, keyboard equivalents, flash limits. Cite UX record IDs.>

## Mobile and touch
<What changes for coarse pointers and small screens.>

## Verify
<How to prove it works: what to measure, what to screenshot, thresholds.>

## Common failures
- <failure> → <fix>
