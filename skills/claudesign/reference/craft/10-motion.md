# 10 · Motion and animation design

Twelve principles, timing and spacing, easing, anticipation and follow-through, squash and stretch,
staging, secondary motion, choreography, motion hierarchy, transitions, scroll storytelling, kinetic
type, physics, and continuity. Curves and durations live in `data/easings.json`.

## The twelve principles, applied to web and 3D
| Principle | On the web | In 3D scenes |
|---|---|---|
| Squash and stretch | Buttons compress 2 to 4% on press; a dot stretches along a fast path | Soft objects deform on impact; keep volume constant |
| Anticipation | A card dips 2px before lifting; a menu icon rotates slightly before opening | Camera pulls back slightly before a push-in |
| Staging | One thing moves at a time; dim the rest | Light and camera direct the eye to the subject |
| Straight ahead vs pose to pose | Keyframed UI is pose to pose; physics is straight ahead | Simulations (particles, cloth) are straight ahead |
| Follow-through and overlap | Children of a moving panel settle 30 to 60ms later | Parts of an exploded product arrive staggered |
| Slow in, slow out | Ease-out for arrivals, ease-in for exits, ease-in-out for moves between rests | Damped camera; never linear unless scrubbed |
| Arcs | Elements travelling far move on slight curves | Camera paths are splines, not straight lines |
| Secondary action | A count-up as a card enters; a shadow that grows as an object lifts | Dust settling after an object lands |
| Timing | Durations by distance and size (see easings) | Heavier objects take longer to start and stop |
| Exaggeration | One delight moment per page may overshoot | Stylized scenes can push scale and speed |
| Solid drawing | Consistent perspective and light in motion | Consistent light direction across shots |
| Appeal | Motion that matches the brand's character | Shapes and timing with personality |

## Timing and spacing
- **Timing** is how long. **Spacing** is how the distance is distributed across frames (the easing).
- UI feedback: 100 to 200ms. Entrances: 250 to 500ms. Large panels and page transitions: 500 to 900ms.
  Cinematic moments: 800 to 1600ms. Anything above about 400ms that blocks input is a wait, so let input
  interrupt it.
- **Exits are faster than entrances** (about 75% of the duration), because the visitor already decided to leave.

## Easing as character
- One easing family per site (glacial, precise, snappy, mechanical, material in `easings.json`).
- Linear is for scroll-scrubbed timelines (scroll is the easing), continuous rotation and marquees.
- Bounce and elastic are for a single, declared delight moment, never for routine UI. Overshoot on
  dialogs and menus reads as toy-like and slows perceived response.

## Choreography and motion hierarchy
- **Order by importance:** the primary element moves first, and secondary elements follow with 30 to 60ms
  staggers. Cap total stagger so the group finishes within about 600ms.
- **Direction carries meaning:** elements enter from where they come from (a menu from its button, a
  detail view from its card). Shared-element transitions (FLIP, View Transitions API) preserve continuity.
- **Never move everything.** In each beat, one thing moves a lot, a few things move a little, and most things hold.

## Transitions
- **Continuity:** the next state should feel like the same space. Shared elements, consistent direction
  (forward = right or down), and a camera that moves through rather than cutting.
- **Cut, dissolve, wipe, morph, camera move:** cuts are honest and fast for product UI. Dissolves suit mood
  changes. Wipes (blinds, curtains) mark chapters. Morphs are for the same object in a new state. Camera
  moves are for traveling through a world.
- The **View Transitions API** (same-document in all current engines, cross-document in Chromium and Safari)
  gives cheap, interruptible page transitions. Respect reduced motion by switching to a crossfade or a cut.

## Scroll-driven storytelling
- Scroll is the playhead: map progress to the beat sheet (see `commands/choreograph.md`).
- **Scrub, don't trigger,** for anything spatial (camera, object transforms), so the visitor controls the time.
  **Trigger once** for content reveals that should just arrive.
- CSS scroll-driven animations (`animation-timeline: scroll()` / `view()`) run off the main thread for
  simple reveals. Chromium and Safari 26+ support them; Firefox had them behind a flag at the time of writing. Use them as progressive enhancement and check caniuse before relying on them.

## Physics-based motion
- Springs (stiffness, damping, mass) for anything a hand touches: drags, toggles, cursor followers.
  They are interruptible by nature, and velocity carries over.
- **Frame-rate independence:** `damp(a, b, λ, dt) = lerp(a, b, 1 − e^(−λ·dt))`. A per-frame lerp factor
  runs twice as fast on 120Hz screens.
- **Inertia** after drag: carry the release velocity and decay it exponentially (friction 0.92 to 0.96 per 16ms frame
  equivalent). Rubber-band at the bounds with about a 0.3 to 0.5 resistance factor.

## Kinetic typography
See `effects/type/`. Rules: motion follows reading direction, resting state is readable, never animate
body paragraphs, and limit kinetic treatment to display lines.

## Reduced motion
Under `prefers-reduced-motion: reduce`, replace travel with opacity or instant changes, stop loops,
stop parallax and autoplay, and keep feedback (color and state changes are fine). Make the reduced tier
a design, not an afterthought.

## Evaluate
- [ ] One easing family and a small duration set are used throughout.
- [ ] Feedback lands within 100 to 200ms; nothing over ~400ms blocks input.
- [ ] Each beat has one primary motion; staggers are capped.
- [ ] Transitions preserve spatial continuity (shared elements, consistent direction).
- [ ] Spatial motion is scrubbed; simple reveals trigger once.
- [ ] Render-loop smoothing is frame-rate independent.
- [ ] The reduced-motion tier is designed and tested.
