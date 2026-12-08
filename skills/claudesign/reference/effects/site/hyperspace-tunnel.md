# Hyperspace tunnel

`id: hyperspace-tunnel` · family: site · cost: M · stack: three (LineSegments + ShaderMaterial)
Demo: `examples/site/hyperspace-tunnel.html` (tested in headful Chrome before the record was written)

## What it is
Streaks of light rush toward the viewer from a vanishing point, like a jump to hyperspace. Used as a
transition: a short burst of speed that carries the visitor from one chapter to the next. Between jumps,
the streaks drift slowly.

## Seen at
Not observed visually in the reference set. why.zero.university ships a "tunnel" sound among its
stage sounds, which suggests a tunnel stage, but the captured frames don't show one.

## Best for · never for
- **Best for:** one or two moments in a story about distance, speed or scale (a space, travel or
  infrastructure brand), triggered by the visitor.
- **Never for:** continuous backgrounds, every section change, or any page people read for long. Large
  peripheral motion causes discomfort for people with vestibular disorders (`UX-MOT-008`).

## Earned when
The jump marks a real change of place or scale in the story, and the visitor chooses to take it.

## Slop when
Streaks run behind the whole site, or fire on every scroll.

## Recipe
Line segments placed in a cylinder around the camera. The vertex shader moves them forward with one
`uTravel` uniform (wrapping with `mod`) and stretches each tail by `uSpeed`, so speed reads as length.

```glsl
p.z = mod(p.z + uTravel * (0.6 + aSeed), LEN) - LEN;      // loop forever
p.z -= aTail * (0.15 + uSpeed * 3.5);                     // the tail vertex trails by speed
vA = smoothstep(-LEN, -LEN * .55, p.z) * (.25 + min(uSpeed, 1.) * .75) * (1. - aTail * .9);   // fade in from the distance
```
```js
// the jump: a 1.2 s sine envelope, then a normal scroll to the target at the midpoint
const env = boost > 0 ? Math.sin(Math.PI * (1 - boost / 1.2)) : 0;
speed += (.04 + env * 1.6 - speed) * (1 - Math.exp(-10 * dt));
uniforms.uTravel.value += speed * 60 * dt;
```
- The jump is a real link (`href="#two"`). JS plays the burst, scrolls at the midpoint, updates the hash
  and moves focus to the target heading. Without JS it's an ordinary anchor.
- Colors: mostly text color, about 20% accent. Additive blending, `depthWrite: false`.
- **R3F:** `<lineSegments>` with the same shader; drive `uSpeed` from a ref.

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Burst | 1.2 s, sine in and out | Long enough to feel, short enough not to wait for |
| Scroll swap | at 0.6 s (peak speed) | The cut hides under the fastest frames |
| Idle speed | .04 | Barely moving; calm between jumps |
| Streaks | 2,400 desktop, 900 ≤ 760 px | Dense center, no clutter at the edges |
| Brightness | alpha ≤ 1 with no strobing | No flashes (`UX-MOT-007`) |

## Budget
One draw call, 4.8k vertices. Under 1 ms/frame. Antialiasing off (lines don't need it).

## Fallback ladder
- **Full:** idle drift with jump bursts and a Pause button.
- **Reduced** (low power): no idle drift; render only during bursts.
- **Static** (no WebGL): a radial glow in the structure color; the jump links work as anchors.

## Reduced motion
No canvas at all. The glow stays and the jump links scroll instantly.

## Accessibility
- The idle drift moves on its own, so a Pause button is required (`UX-MOT-005`); paused, links behave as
  normal anchors.
- After a jump, focus moves to the new chapter's heading (with `tabindex="-1"`), so keyboard and screen
  reader users arrive where the eye does (`UX-A11Y-007`).
- No flashing: brightness ramps and never strobes (`UX-MOT-007`).

## Mobile and touch
Fewer streaks. Keep the burst at 1.2 s or shorter; consider disabling it below 760 px, where the streaks
fill the whole field of view.

## Verify
- Click the jump: streaks stretch and brighten smoothly, the page lands on chapter two, focus is on its
  heading, and the hash updates.
- Pause, then jump: an instant anchor jump with no burst.
- Reduced motion: no canvas.

## Common failures
- Streaks pop in at the far end → fade alpha in over the far 45% of the tunnel.
- Looks like a screensaver → it runs fast all the time; idle must be nearly still.
- Motion sickness reports → bursts too long or too frequent; one per story, user-triggered only.
- Focus stays on the old link → move focus to the target heading after the scroll.
