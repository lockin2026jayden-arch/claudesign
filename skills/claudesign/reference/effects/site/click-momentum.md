# Click momentum

`id: click-momentum` · family: site · cost: M · stack: three (InstancedMesh + a small custom solver; Rapier for more bodies)
Demo: `examples/site/click-momentum.html` (tested in headful Chrome before the record was written)

## What it is
A cluster of solid 3D objects that behaves physically. A click is an impulse: everything near it scatters
away from the click point, collides, then springs back into the cluster. The pointer pushes what it
touches.

## Seen at
lusion.co: the hero is a framed canvas with a physics-driven cluster of 3D cross shapes in blue, black and
white, and a separate sound for each interaction (captured 2026-12-08). The physics response itself needs
a human hand to judge.

## Best for · never for
- **Best for:** studios, creative tools, and brands whose identity is play and craft. A hero that invites
  one touch.
- **Never for:** heroes that also hold the primary call to action (clicks go to the physics), dense
  product pages, or anything people use repeatedly.

## Earned when
The objects are the brand's own shapes (a logo mark, product parts), and touching them says something
true: this company makes things that respond.

## Slop when
Generic spheres bounce behind a SaaS headline, or every section has its own physics toy.

## Recipe
For up to about 60 bodies, a tiny solver is enough: spring to a home point, push from the pointer, pairwise
separation, exponential damping. Draw them all with one `InstancedMesh`.

```js
for (let i = 0; i < N; i++) {
  V[i].addScaledVector(d.subVectors(home, P[i]), 3.2 * dt);            // spring to the cluster center
  d.subVectors(P[i], pointer); const pl = d.length();                   // pointer is a soft obstacle
  if (pl < R[i] + .9) V[i].addScaledVector(d.normalize(), (R[i] + .9 - pl) * 14 * dt);
  for (let j = i + 1; j < N; j++) { /* push overlapping pairs apart, exchange normal velocity */ }
  V[i].multiplyScalar(Math.exp(-2.4 * dt));                             // damping, frame-rate independent
  P[i].addScaledVector(V[i], dt);
  mesh.setMatrixAt(i, m4.compose(P[i], q, s.setScalar(R[i])));
}
// click: an impulse away from the hit point that falls off with distance
V[i].addScaledVector(dir, 26 / (1 + distSq * .35));
```
- **Sleep:** when total kinetic energy falls below a threshold and the pointer is away, stop the render
  loop; the next pointer move wakes it. A resting hero costs nothing.
- **Settle first:** run about 400 fixed steps before the first frame so the page never opens mid-collapse.
- **Lighting:** an environment map (`RoomEnvironment` via PMREM) and a clearcoat material read as solid
  objects with one draw call.
- **More bodies or real shapes:** use Rapier (`@react-three/rapier` in R3F) with convex hulls; keep the same
  home-spring idea as a force each step.
- **Sound** (as lusion does): only after a user gesture, off by default, with a visible toggle
  (`UX-A11Y-011`).

## Choreography numbers
| Parameter | Value | Why |
|---|---|---|
| Bodies | 40 desktop, 22 ≤ 760 px | Dense cluster; O(n²) separation stays cheap |
| Home spring | 3.2 /s² | Returns in about 2 s, with a little overshoot |
| Damping | 2.4 /s | Lively without jitter |
| Click impulse | 26 / (1 + .35 d²) | Strong near the click, gentle at the far side |
| Step cap | dt ≤ 1/30 s | No explosions after a tab switch |

## Budget
One draw call. The solver is about 800 pair checks per frame at 40 bodies (well under 1 ms). Pause when
offscreen, hidden or settled (the demo does all three).

## Fallback ladder
- **Full:** physics with pointer push and click impulse.
- **Reduced** (touch, low power): click impulse only; no pointer push; fewer bodies.
- **Static** (no WebGL): a CSS poster of the cluster in the same palette and position.

## Reduced motion
A resting cluster rendered once (after the settle pass). Clicks do nothing.

## Accessibility
- The canvas is `aria-hidden`; the heading and copy say what the hero is (`UX-A11Y-005`).
- The copy layer has `pointer-events: none`, so text can't block the effect. But because the copy then
  can't be selected, keep links and buttons outside the physics area (`UX-INT-001`).
- No flashing; the motion is caused by the user and settles in about 2 s (`UX-MOT-005`, `UX-MOT-007`).

## Mobile and touch
Tap = impulse. Keep `touch-action: pan-y` on the hero so vertical scrolling still works (the demo does).
There's no hover push on touch, and that's fine (`UX-RSP-004`).

## Verify
- Load: the cluster is at rest on the first frame.
- Click near the cluster's edge: the near bodies fly further than the far ones, and everything returns
  within about 2 s.
- Leave it alone: the render loop stops (check the Performance panel).

## Common failures
- Bodies explode after switching tabs → cap dt.
- Endless jitter → no damping or the separation over-corrects; halve the push and damp velocities.
- The page opens mid-collapse → run the settle pass first.
- Heavy GPU use at rest → no sleep; stop the loop when settled.
