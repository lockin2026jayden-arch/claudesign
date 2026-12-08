# build: a new page or site, end to end

Each step depends on the one before. Do them in order, and finish each across the whole page before
starting the next.

## 0. Direction
`DIRECTION.md` exists and the user approved it. If not, run [direct](direct.md) first.

## 1. UX skeleton, which works without JavaScript
Write the page as semantic HTML with real copy: landmarks, one `h1`, headings in order, the primary
action as a real link or button, and navigation that works. Load the relevant UX records first:
- IA and navigation: [ux/knowledge/02-information-architecture.md](../ux/knowledge/02-information-architecture.md)
- Content and microcopy: [ux/knowledge/09-content-microcopy.md](../ux/knowledge/09-content-microcopy.md)
- For cinematic pages: the "cinematic UX" section of [ux/implementation.md](../ux/implementation.md)
  (progress, chapters, skip, deep links, gates).

Check that a visitor can do the page's job on this skeleton alone. Every later layer has to preserve that.

## 2. Composition per viewport
Lay out 1440, 834 and 390 wide. Decide the grid, the focal point of each scene, where text sits on calm
space, and where 3D objects live relative to text (safe areas). See [craft/02-composition.md](../craft/02-composition.md)
and [cinematic/composition-3d.md](../cinematic/composition-3d.md).

## 3. World
Tokens first: CSS custom properties for color roles, type scale, spacing, radii, durations and easings,
with light and dark if the product needs both. Generate palette tokens with
`claudesign.mjs palette <name> --tokens css`. Apply type. Nothing gets a literal value after this step.

## 4. Scenes and choreography
Set the budget before building (from `DIRECTION.md`). Then run [scene](scene.md) for each 3D scene and
[choreograph](choreograph.md) for the scroll and camera timeline. Start from
`templates/single-file/cinematic.html` (a single file or an artifact) or `templates/r3f/` (Next.js).

## 5. Effects
Apply effects through [effect](effect.md), one record at a time. Read the record's "Earned when" and
"Slop when" sections before writing code. Use at most one signature effect per scene.

## 6. Fallback ladder
Every expensive layer gets three tiers: full, reduced (reduced motion, low power, small viewport, `saveData`),
and static (no WebGL or no JS). Each tier reads as the same composition. Test every tier.

## 7. Evaluate, fix, look again
Run [evaluate](evaluate.md). Fix every P0 and P1. Then capture screenshots once more at all three
viewports plus reduced motion, and compare with the first capture. Report the measured numbers and what
was not verified.

## Scale the effort to the ask
A single landing section gets steps 0 (short form), 1, 3, 5, 6 and a lighter 7. A full site gets
everything. Never skip 1, 6 or 7: they are what separates a demo from a product.
