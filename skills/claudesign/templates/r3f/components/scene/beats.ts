// Camera beats: one shot per section, shared by the camera rig and the scroll timeline.
// Shot card (reference/commands/scene.md). Rewrite it for the real subject before changing numbers.
//   Scene: hero → three beats        Job: reveal, then explain
//   Subject: a fanned stack of three bevelled slabs (stand-in, placeholder for the product asset)
//   Set: a seamless field (no floor, no horizon) and a soft contact shadow; nothing else
//   Light: RoomEnvironment for reflections, one warm key from the gold "sun" above right, no fill
//   Lens: 50mm for the hero, 85mm on beat 2, 35mm to pull back
//   Text safe area: left 45% in the hero, beats 1 and 3; right 45% on beat 2 (.text-right)
//   Portrait: subject centred above the text, lens widened to keep its width (CameraRig)
//   Budget: ≤ 10 draw calls, ≤ 50k triangles, no textures over 1024, render on demand

// fov from focal length on a full-frame sensor: 2·atan(24 / 2f)
export const fov = (mm: number) => (2 * Math.atan(24 / (2 * mm)) * 180) / Math.PI;

export type Beat = { id: string; pos: [number, number, number]; look: [number, number, number]; fov: number };

// To frame the subject right of centre, look at a point left of it (and the reverse).
// `id` is the section each beat belongs to; the hero beat is the pose at load.
export const BEATS: Beat[] = [
  { id: 'hero', pos: [3.6, 1.6, 6.2], look: [-0.9, 0.85, 0], fov: fov(50) },    // subject right, text left
  { id: 'beat-1', pos: [2.6, 0.45, 4.6], look: [-0.8, 0.9, 0], fov: fov(35) },  // low and close from the right
  { id: 'beat-2', pos: [-3.5, 1.3, 7.5], look: [1.0, 0.95, 0], fov: fov(85) },  // long lens from far, subject left
  { id: 'beat-3', pos: [2.5, 5.5, 10], look: [-1.2, 0.5, 0], fov: fov(35) },    // high and wide, subject right
];

// Where portrait screens aim: between the stack and the sun, so both stay in frame.
export const PORTRAIT_LOOK: [number, number, number] = [0.55, 0.95, -0.6];

// The live camera state. The scroll timeline tweens this object; the rig copies it to the camera each frame.
export type CameraState = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
export const toState = (b: Beat): CameraState => ({
  x: b.pos[0], y: b.pos[1], z: b.pos[2], lx: b.look[0], ly: b.look[1], lz: b.look[2], fov: b.fov,
});
