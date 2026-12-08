# Camera choreography

The camera is the visitor's eyes. Every move should be one a cinematographer could justify.

## Vocabulary
| Move | What it does | Use for |
|---|---|---|
| Dolly in / out | Camera travels toward or away | Intimacy, focus, reveal of scale |
| Truck (lateral) | Camera slides sideways | Revealing a row, a timeline, a lineup |
| Pedestal / crane | Camera rises or falls | Scale, establishing, "rising above" |
| Pan / tilt | Camera rotates in place | Following a subject; whip pans as transitions |
| Orbit (arc) | Camera circles the subject | A product worth seeing from all sides, once |
| Push through | Dolly through an opening or surface | Chapter transitions (tunnels, portals, zoom-through) |
| Rack focus | Focus shifts between depths | Shifting attention without moving |
| Dolly zoom | Dolly one way, zoom the other | Vertigo; one dramatic beat at most |

## Lens choice
Full-frame vertical fov: 24mm ≈ 53°, 35mm ≈ 38°, 50mm ≈ 27°, 85mm ≈ 16°. Spaces and worlds use 24 to 35mm.
Natural use 50mm. Product heroes use 70 to 100mm (compressed, flattering). Animate fov sparingly, because a
change in fov is a zoom and reads as one.

## Paths and targets
- Animate the camera **position along a spline** (`CatmullRomCurve3`) and the **look-at target along its
  own spline**. Two curves give smooth, film-like moves and avoid gimbal surprises.
- Map scroll progress (0 to 1 per section) to `t` on the curves, eased by the beat sheet. Apply damping when
  reading it: `cam.position.lerp(curve.getPointAt(t), 1 - Math.exp(-2.5 * dt))`.
- Keep `up` fixed (0,1,0) unless a roll is intended.
- **Pointer parallax on top:** add a small offset from the pointer (±2 to 4% of the distance to the target) with its
  own damping (λ ≈ 3 to 4). Disable it under reduced motion and on touch devices.

```js
// R3F: scroll-driven camera on two splines, frame-rate independent
const posCurve = useMemo(() => new CatmullRomCurve3(points.position), []);
const lookCurve = useMemo(() => new CatmullRomCurve3(points.lookAt), []);
const look = useRef(new Vector3());
useFrame(({ camera, pointer }, dt) => {
  const t = progress.current;                       // 0..1, written by ScrollTrigger, never React state
  const k = 1 - Math.exp(-2.5 * dt);
  const p = posCurve.getPointAt(t);
  if (!reducedMotion) { p.x += pointer.x * 0.15; p.y += pointer.y * 0.08; }
  camera.position.lerp(p, k);
  look.current.lerp(lookCurve.getPointAt(t), 1 - Math.exp(-4 * dt));
  camera.lookAt(look.current);
});
```

## Pacing rules
- One primary move per beat. Combine moves only in the signature beat.
- Rotational speed: keep camera yaw below about 20°/s at normal scroll speed. Faster spins cause
  discomfort and are the main vestibular trigger.
- Ease the start and end of every non-scrubbed move. Scrubbed moves get their weight from `scrub: 0.5 to 1`.
- Hold frames: let 15 to 25% of each beat be static, so the text can be read.

## Never
- OrbitControls on a hero. Free cameras find ugly angles and break composition. If exploration is
  the point, constrain azimuth and polar angles and distance, and damp them.
- A camera that moves with no motivation, or that keeps drifting forever.
- Moving through geometry that clips (near plane 0.1 for close work, and test the path).

## Verify
Record a scroll pass (`audit --scroll`) and check screenshots per beat: subject in frame, text-safe
area clean, horizon level, no clipping. Check frame time during the fastest move.
