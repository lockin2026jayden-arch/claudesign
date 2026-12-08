# 13 · Photography and image direction

Composition and framing, camera angles, focal length, depth of field, lighting setups, natural vs
artificial light, color grading, exposure and contrast, texture and detail, sequencing, product photography,
cinematography, visual storytelling. These apply to photos, renders and video equally.

## Framing and angles
| Shot | Use |
|---|---|
| Extreme wide / establishing | Where are we? Opening beats, world-building |
| Wide | Subject in context |
| Medium | Subject and action |
| Close-up | Detail, emotion, material |
| Macro / extreme close-up | Texture, craft, precision (a watch's escapement, cork grain) |

- Alternate shot sizes in a sequence (wide → close → medium) to keep rhythm, as film editors do.
- **Angles:** eye level (honest), low (heroic), high (overview, vulnerability), top-down/flat lay
  (catalog, organization), Dutch tilt (unease; use almost never).

## Focal length and depth of field
- Wide (16 to 35mm) for space and drama, normal (40 to 60mm) for honesty, tele (85 to 200mm) for compression,
  products and portraits.
- **Shallow DOF** isolates the subject and suggests scale (miniature effect). Deep DOF shows context.
  In WebGL, DOF is a post effect with a cost. Use it for one or two beats, not throughout.

## Lighting setups
| Setup | Look | Use |
|---|---|---|
| Soft box key + fill | Clean, commercial | Product, SaaS imagery |
| Rembrandt (key 45° high, triangle on the shadow cheek) | Classic, dimensional | Portraits, founders |
| Rim / backlight | Separation, glow on edges | Dark sites, glass, hair, smoke |
| Hard single source | Graphic shadows, drama | Fashion, luxury, sport |
| Window light | Natural, editorial | Lifestyle, food, interiors |
| Golden hour | Warm, nostalgic, aspirational | Travel, outdoor, hospitality |
| Overcast / diffused | Even, calm | Nature, wellness, catalog consistency |

- **Natural vs artificial:** natural light tells time and place, and artificial light tells control and
  intention. Mix them only on purpose (a warm practical lamp against blue dusk).
- **Product photography:** a large soft key for broad highlights on glossy surfaces, flags (black cards)
  to add defining dark reflections on glass and metal, and a gradient background that falls off behind
  the product. The same logic applies to 3D product renders (black planes as reflection cards).

## Color grading, exposure and contrast
- Grade every image to the site's palette: shared white balance, a shared shadow tint (cool for tech,
  warm for craft), and shared contrast curve. A 3D LUT can apply the same grade to video and to WebGL
  output.
- Expose for the subject. Clipped highlights on a product are a defect, and crushed shadows are a choice.
- **Contrast style:** high-contrast and crunchy (sport, street, brutalist) vs low-contrast and lifted blacks
  (fashion, film, luxury). Choose once.

## Texture and detail
- Real materials show texture at close range. A macro shot of the material, real or rendered, builds
  trust in quality.
- Film grain (2 to 4% monochrome noise) unifies photos, renders and gradients, and hides banding.

## Image sequencing
- A sequence is a sentence: establishing → subject → detail → context → resolution.
- Avoid three images of the same shot size or angle in a row.
- In scroll-driven pages, an image sequence (frames scrubbed by scroll) is a cheap alternative to real-time
  3D for one complex object. Apple uses this technique on its product pages. Budget: about 60 to 120 frames, AVIF/WebP,
  1 to 2 MB per second of motion at desktop size, and a lower-resolution set for mobile.

## Cinematography principles for the web
- **The 180° rule:** keep the camera on one side of the action across cuts so direction stays
  consistent (objects moving right keep moving right).
- **Motivated camera moves:** the camera moves because something draws it (a reveal, following a subject),
  never just to move.
- **Match cuts:** cut between two shots that share a shape, position or motion. That's the film
  version of a shared-element transition.

## Evaluate
- [ ] Shot sizes and angles vary deliberately across a sequence.
- [ ] Lighting setup matches the direction's mood and the site's key direction.
- [ ] All imagery shares one grade (white balance, shadow tint, contrast).
- [ ] Products have defined highlights and edges (reflection cards), and no clipped highlights.
- [ ] Camera moves are motivated, and screen direction stays consistent.
