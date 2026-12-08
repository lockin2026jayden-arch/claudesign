'use client';
// Full tier only. Lenis smooths the wheel, ScrollTrigger maps each section to a camera move, and the moves
// tween a plain object (CameraState) that the rig reads in useFrame. Nothing here calls setState: scroll
// updates request a frame with invalidate(), so the canvas renders while the camera moves and never at rest.
import { type RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { BEATS, toState, type CameraState } from './beats';
import { gsapEase } from '../../lib/motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function useScrollTimeline(cam: RefObject<CameraState>, enabled: boolean) {
  const invalidate = useThree((s) => s.invalidate);
  const canvas = useThree((s) => s.gl.domElement);

  useGSAP(() => {
    if (!enabled) return;
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Each beat's section scrubs the camera from the previous pose to its own.
    // Request frames only while the stage is visible: scrub keeps easing after the stage has faded out.
    const draw = () => { if (canvas.style.visibility !== 'hidden') invalidate(); };
    BEATS.slice(1).forEach((beat, i) => {
      gsap.timeline({
        scrollTrigger: { trigger: `#${beat.id}`, start: 'top bottom', end: 'center center', scrub: 1 },
        onUpdate: draw,
      }).fromTo(cam.current, toState(BEATS[i]), {
        ...toState(beat), ease: gsapEase.inOut,
        immediateRender: false,                     // otherwise the last beat's start pose wins at load
      });
    });

    // After the last beat the stage fades out; once it is hidden, draw() requests nothing, so nothing renders.
    gsap.to(canvas, { autoAlpha: 0, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: '#end', start: 'top 80%', end: 'top 30%', scrub: true } });

    // In-page links: Lenis does the travel, focus moves to the target so keyboard and screen reader users land there.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const href = a?.getAttribute('href');
      if (!href || href === '#') return;
      const to = document.querySelector<HTMLElement>(href);
      if (!to) return;
      e.preventDefault();
      lenis.scrollTo(to, { duration: 1.2 });
      to.tabIndex = -1;
      to.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);

    return () => {                                  // useGSAP already reverts the tweens and triggers
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, { dependencies: [enabled, cam, canvas, invalidate] });
}
