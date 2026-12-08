'use client';
// The canvas cannot read CSS, so the tokens are bridged: read once per theme change (never in the frame loop),
// written into the materials through refs, then one frame is requested. No React state involved.
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

export type SceneColors = {
  slab: RefObject<THREE.MeshPhysicalMaterial | null>;
  sun: RefObject<THREE.MeshBasicMaterial | null>;
  key: RefObject<THREE.DirectionalLight | null>;
};

const WHITE = new THREE.Color(1, 1, 1);

export function useSceneTokens(): SceneColors {
  const slab = useRef<THREE.MeshPhysicalMaterial>(null);
  const sun = useRef<THREE.MeshBasicMaterial>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);

  useLayoutEffect(() => {
    const html = document.documentElement;
    function read() {
      const css = getComputedStyle(html);
      const c = (name: string) => new THREE.Color(css.getPropertyValue(name).trim());
      const field = c('--field');
      scene.background = field;                       // seamless: no floor, so no horizon line
      scene.fog = new THREE.Fog(field, 9, 24);        // distance haze on the subject in the wide shot
      slab.current?.color.copy(c('--structure'));
      sun.current?.color.copy(c('--accent'));
      key.current?.color.copy(c('--accent')).lerp(WHITE, 0.6);
      invalidate();
    }
    read();
    const watch = new MutationObserver(read);
    watch.observe(html, { attributes: true, attributeFilter: ['data-theme'] });
    return () => watch.disconnect();
  }, [scene, invalidate]);

  return { slab, sun, key };
}
