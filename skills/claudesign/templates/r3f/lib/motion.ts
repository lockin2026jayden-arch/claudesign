// One motion vocabulary for the whole page, so DOM, scroll and camera feel like one physical system.
// Family: "precise" (data/easings.json). Swap the family here, nowhere else.

// Cubic-bezier control points: CSS (`cubic-bezier(...)`) and Framer Motion (`ease: ease.out`).
export const ease = {
  out: [0.25, 1, 0.5, 1],          // out-quart: entrances, things arriving and settling
  inOut: [0.76, 0, 0.24, 1],       // in-out-quart: camera moves between beats, page transitions
  in: [0.5, 0, 0.75, 0],           // in-quart: exits only
} as const;

// The same curves by GSAP name.
export const gsapEase = { out: 'power3.out', inOut: 'power3.inOut', in: 'power3.in' } as const;

// Seconds (GSAP and Framer both take seconds).
export const dur = { micro: 0.14, small: 0.22, medium: 0.36, large: 0.56, page: 0.9 } as const;

// Frame-rate independent smoothing for render loops: damp(current, target, lambda, delta).
// Never lerp by a fixed factor per frame: that runs twice as fast at 120 Hz.
export const lambda = { cameraPosition: 2.5, cameraLook: 4, cursor: 12, hoverTilt: 8 } as const;
export const damp = (a: number, b: number, l: number, dt: number) => a + (b - a) * (1 - Math.exp(-l * dt));

// Framer Motion variants for ordinary UI. Wrap the app in <MotionConfig reducedMotion="user">
// and these drop their movement under reduced motion; WebGL and scroll work need their own guard (the tier).
export const fadeRise = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: dur.large, ease: ease.out } },
};
export const stagger = (each = 0.06) => ({ shown: { transition: { staggerChildren: each } } });
export const viewportOnce = { once: true, amount: 0.4 } as const;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
