# choreograph: scroll and camera as a storyboard

Scroll is the playhead. Choreography decides what happens at each part of it.

## 1. Beat sheet first, code second
Write a table before any code:

| Beat | Scroll range (vh) | Camera | Subject | DOM | Sound | Easing |
|---|---|---|---|---|---|---|
| 1 Arrive | 0 to 100 | dolly in 10% | rotates 15° | headline holds | none | none (scrub) |
| 2 Reveal | 100 to 250 | truck right | explodes into layers | labels fade in per layer | soft whoosh at 140 | power2.inOut |

Rules of thumb (from [cinematic/scroll-physics.md](../cinematic/scroll-physics.md)):
- **About 100 to 150vh per beat** at normal reading speed. Under 60vh feels rushed, and over 250vh
  feels stuck. Give a pinned sequence a total of at most 400 to 500vh before offering a skip.
- **One primary motion per beat.** The camera moves *or* the object transforms. Both at once is for the
  signature beat only.
- **Hold frames.** Leave 15 to 25% of each beat with nothing changing, so text can be read.
- **Rhythm:** alternate long and short beats, like editing a film.

## 2. Camera language
From [cinematic/camera-choreography.md](../cinematic/camera-choreography.md): dolly (in or out) for intimacy,
truck (sideways) for revealing a row, crane for scale, orbit only around a subject worth circling, and
whip pans only as transitions. Animate the camera along a spline, with a separate damped look-at target.
Damping comes from `damp(current, target, λ, dt)`, never a raw lerp per frame, because a raw lerp runs
faster on 120Hz screens.

## 3. Implementation
- **Lenis + GSAP ScrollTrigger** for DOM-led pages: one Lenis instance driving `ScrollTrigger.update`,
  and `scrub: true` (or `scrub: 0.5` to `1` for weight) on timelines.
- **Scroll progress → WebGL:** keep one normalized `progress` (0 to 1) per section in a ref, and read it
  in the render loop. Never set React state per scroll frame.
- **Pins:** `pin: true` with `anticipatePin: 1` to avoid the jump, plus `invalidateOnRefresh` when
  values depend on viewport size.
- **Snapping:** only between chapters, never inside a beat. Snapping mid-beat fights the hand.

## 4. Wayfinding inside choreography
Long sequences need: a progress indicator, chapter labels that are real links (deep links via hash),
a visible skip, and working keyboard scrolling (Space, PgDn, arrows). See the cinematic UX section of
[ux/implementation.md](../ux/implementation.md).

## 5. Reduced motion
Turn the beat sheet into a sequence of still frames: each beat's key frame, crossfaded on scroll, with
no camera travel. Same content, same order.

## 6. Verify
Record a scroll pass with `claudesign.mjs audit <url> --scroll` for frame times and screenshots
per beat. Check: does every beat hold long enough to read? Does the frame time stay under budget in the
heaviest beat? Does Space or PgDn land on a sensible frame?
