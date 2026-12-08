# Composition in 3D: making objects belong to the frame

The most common failure in 3D websites is an object that floats in the middle of the screen, unrelated
to the text around it. A cinematic composition integrates the object, the type and the page into one
frame.

## The frame comes first
- Design the frame (1440×900, 834×1112, 390×844) as a 2D composition: where the subject sits, where the text
  sits, where the calm space is. Then position the camera so the 3D subject lands on that spot.
- **Screen-space placement:** offset the subject with the camera's view offset
  (`camera.setViewOffset`) or by shifting the camera and look-at target together, not by moving the
  object off-center in the world. Lighting stays correct and the subject keeps its intended framing.
- **Per-viewport framing:** compute the camera distance so the subject's bounding sphere fills a target
  fraction of the frame height. On portrait screens, move the subject above or below the text instead of
  beside it.
  ```js
  // distance at which a bounding sphere of `radius` fills `fill` of the frame height (vertical fov)
  const fitDistance = (radius, fovDeg, fill = 0.6) => radius / (fill * Math.tan((fovDeg * Math.PI / 180) / 2));
  ```

## Text and object together
- **Text-safe area:** a screen-space rectangle the subject never crosses on its busiest frame. Test it
  by recording the scroll pass.
- **Overlap on purpose:** type that passes behind the object (z-order trick: two DOM layers around the canvas,
  or text rendered in WebGL with depth) creates depth and belonging. Use it once, as a signature.
- **Refraction through type** (ActiveTheory's glass ring over its headline) binds object and text. It
  needs the text inside the WebGL scene (troika-three-text or drei `<Text>`) or the HTML-in-Canvas API, plus the DOM copy for accessibility.

## Horizon, scale and grounding
- Keep the horizon line consistent across beats, or move it deliberately. A jumping horizon reads as a cut.
- Ground objects with a contact shadow or reflection. Floating is allowed only when the world has no floor
  (space, abstract).
- Choose the scale cue: a known object, a human element (a hand, as in oryzo and why.zero), or
  atmospheric haze. Without one, size is ambiguous, which is fine for abstract worlds and bad for products.

## Color continuity between DOM and WebGL
- The canvas background, fog color and the page's `--field` are identical, so there are no visible canvas edges.
- The scene's key-light temperature agrees with the palette's temperature rule (a warm field takes a cool
  rim, and so on).
- Tone mapping shifts colors. Sample the rendered background color and set the CSS to match, not
  the other way around.

## Object as focal point vs set dressing
- **Focal object:** sharp, lit by the key, with highest contrast and the most detail. One per frame.
- **Set dressing:** lower contrast, softer, cooler, out of focus or fogged. It supports the focal object without
  competing with it. In Cartier's "Into the Wild", the leopard is full color against a greyscale set.

## Checklist per frame
- [ ] Subject on a planned point (thirds, center, golden), per viewport.
- [ ] Text on calm space, with the subject outside the text-safe area on the busiest frame.
- [ ] Canvas edge invisible (fog = background = field).
- [ ] Subject grounded or deliberately floating.
- [ ] One focal object, with the set dressing visibly secondary.
