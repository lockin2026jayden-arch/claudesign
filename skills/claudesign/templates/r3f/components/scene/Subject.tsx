'use client';
// Stand-in subject: replace this component with the product asset, e.g.
//   const { nodes } = useGLTF('/model.glb');  useGLTF.preload('/model.glb');   (Meshopt or Draco, KTX2 textures)
// Keep what it does here: one instanced draw for repeats, materials whose colours come from the tokens,
// and a contact shadow so the object sits down instead of floating.
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { SceneColors } from './useSceneTokens';

const SLABS: [number, number][] = [[-0.5, -14], [-0.25, -6], [0, 3]];   // [z, roll in degrees]

export function Subject({ colors }: { colors: SceneColors }) {
  const slabs = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new RoundedBoxGeometry(1.3, 1.6, 0.12, 4, 0.05), []);   // bevelled: edges catch light

  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    SLABS.forEach(([z, deg], i) => {
      m.position.set(i * 0.18, 0.8, z);
      m.rotation.set(0, THREE.MathUtils.degToRad(-24), THREE.MathUtils.degToRad(deg));
      m.updateMatrix();
      slabs.current!.setMatrixAt(i, m.matrix);
    });
    slabs.current!.instanceMatrix.needsUpdate = true;
  }, []);

  // A radial gradient drawn once into a small canvas: cheaper than a shadow map and soft by construction.
  const shadow = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(0,0,0,.45)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  return (
    <group>
      <instancedMesh ref={slabs} args={[geometry, undefined, SLABS.length]}>
        <meshPhysicalMaterial ref={colors.slab} roughness={0.32} metalness={0} clearcoat={1} clearcoatRoughness={0.18} />
      </instancedMesh>
      <mesh rotation-x={-Math.PI / 2} position={[0.2, 0.005, -0.25]}>
        <planeGeometry args={[2.6, 1.4]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      {/* The one emissive source; the key light takes its colour. */}
      <mesh position={[1.2, 2.1, -1.6]}>
        <sphereGeometry args={[0.16, 24, 16]} />
        <meshBasicMaterial ref={colors.sun} />
      </mesh>
    </group>
  );
}
