# 02 · Visual design and composition

Grids, alignment, spacing, negative space, visual weight, focal points, flow, depth, and composition
that holds up across viewports.

## Grids
| Grid | Use | Numbers |
|---|---|---|
| **Column** | Most web pages | 12 columns desktop (gutter 24 to 32px, margin 5 to 8vw), 8 tablet, 4 mobile (gutter 16px, margin 20 to 24px) |
| **Modular** | Galleries, catalogs, bento | Column grid plus row modules of a fixed ratio (1:1, 4:3, 3:4) |
| **Baseline** | Editorial, long reading | 4px or 8px baseline; line-heights and spacing are multiples |
| **Hierarchical** | Cinematic and editorial layouts | Zones sized by content importance rather than equal columns, e.g. a 7/12 hero image and a 4/12 text column with 1 column of air |

- **Spacing scale:** 4px base. Steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192. Section padding
  on desktop: 96 to 192px. Mobile: 64 to 96px.
- **Proximity groups:** space inside a group is at most half the space between groups. This is the single
  most common layout bug in generated UI.
- Breaking the grid is a statement. Do it with one element per section (an image bleeding to the edge, a
  headline crossing a column), never with everything.

## Alignment
- **Edge alignment** beats center alignment for anything longer than two lines. Left edges create a
  strong invisible line the eye follows.
- **Optical alignment:** round letters (O, C) and pointed ones (A, V) overshoot the edge, so hang them
  slightly. Icons next to text align to cap height or x-height, not to the box. Play triangles inside
  circles shift right by about 5 to 8% of the diameter.
- Numbers align right (tabular figures). Labels align to their values.

## Negative space
- Negative space is the frame that makes the subject important. Luxury and cinematic pages often leave
  40 to 60% of the hero empty. Product pages leave less but group harder.
- **Active vs passive:** active negative space is shaped (it frames, points, holds text). Passive space
  is leftover. Design the shape of the emptiness.
- Text over images and 3D sits on **calm space**: low-detail, low-contrast areas. Plan these areas in the
  scene (sky, a gradient falloff, a blurred background) rather than adding a scrim afterwards.

## Focal points and flow
- **Rule of thirds:** place the subject on a third-line intersection, and leave the larger empty side in the
  direction it faces or moves. Centered composition is for symmetry, ceremony and single objects.
- **Golden ratio:** the 1:1.618 split, and spiral placement of the focal point. It is useful for hero splits,
  but treat it as one option among several proportion systems, not a law.
- **Leading lines:** horizons, edges, rows of objects, gaze direction and motion paths lead the eye. In
  3D, the camera's path and the object's orientation are leading lines too.
- **Scan patterns:** NN/g eye-tracking studies document F-shaped skimming on text-heavy pages when
  nothing guides the eye. That makes it a failure to design against, by front-loading headings and
  first words, not a layout to copy. The "Z pattern" for sparse layouts is design convention rather than research.
  Either way, put the primary action where the reading order you designed ends.

## Depth and layering
- Depth cues, from strongest to weakest: occlusion, relative size, atmospheric perspective (lighter, less
  contrasty and bluer with distance), focus (blur), parallax motion, and shadow.
- Use **three planes at most** in a layout: background (atmosphere), midground (subject), foreground
  (UI, type, sometimes an out-of-focus element framing the shot).
- Parallax depth should follow physics: farther layers move less. Speed ratios of 0.2 / 0.5 / 1.0
  read as real, while random ratios read as wobble.

## Static vs dynamic composition
- **Static:** horizontals, verticals and symmetry. It says calm, trust and permanence.
- **Dynamic:** diagonals, asymmetry, cropped subjects and implied motion. It says energy and speed. One
  diagonal in a calm layout is a strong accent.

## Density and breathing room
- Pick a density per register. Product UI is denser (8 to 16px gaps inside components). Cinematic is sparse,
  with one idea per viewport. Editorial sits in between, with generous measure and margins.
- **Density is not clutter.** Dense, well-aligned tables are calm. Sparse, misaligned cards are noisy.

## Responsive composition
- Re-compose for each breakpoint, don't just shrink. At 390px, a split hero becomes headline → visual →
  action, and the focal object may need a new crop or camera position.
- **Re-frame 3D per viewport:** set the camera distance or fov from the aspect ratio so the subject keeps
  the same share of the frame. Narrow screens need the camera farther back or the subject smaller.
- Hide nothing important on mobile. Simplify instead (fewer rows, a lighter scene).

## Evaluate
- [ ] A grid is visible in the alignment of edges, and breaks are deliberate and rare.
- [ ] Spacing comes from one scale, and inner-group spacing is ≤ half the inter-group spacing.
- [ ] Each viewport has one focal point, placed on purpose (thirds, center or golden).
- [ ] Text sits on calm space planned in the composition, not on busy image or 3D areas.
- [ ] Depth uses no more than three planes with physically ordered parallax.
- [ ] Mobile is re-composed (crop, camera, order), not scaled down.
