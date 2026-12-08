'use client';
// The WebGL tier. Loaded with next/dynamic (ssr: false) by SceneGate, so three.js never blocks first paint.
// frameloop="demand": a frame renders only when something calls invalidate() (scroll, theme, resize).
// That also covers offscreen and hidden tabs: nothing asks for frames there. If you add continuous motion,
// switch to frameloop="always" and pause it offscreen (IntersectionObserver) and under reduced motion.
import { useLayoutEffect, useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BEATS, PORTRAIT_LOOK, toState, type CameraState } from './beats';
import { Subject } from './Subject';
import { useSceneTokens } from './useSceneTokens';
import { useScrollTimeline } from './useScrollTimeline';
import { fallToStatic } from '../../lib/tier';

type Props = { tier: 'full' | 'reduced'; onReady: () => void };

export default function Experience({ tier, onReady }: Props) {
  return (
    <Canvas
      className="stage"
      aria-hidden="true"
      // R3F's wrapper sets position inline, so the stage's layout goes here, not in CSS:
      // fixed behind the scroll story in full; a still that scrolls away with the hero in reduced.
      style={{ position: tier === 'full' ? 'fixed' : 'absolute', inset: 0, height: '100svh', pointerEvents: 'none' }}
      dpr={[1, 2]}
      frameloop="demand"
      camera={{ position: BEATS[0].pos, fov: BEATS[0].fov, near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.AgXToneMapping;
        gl.domElement.addEventListener('webglcontextlost', fallToStatic);
        // Expose the renderer to `claudesign audit` (draw calls, triangles) on local and debug builds only.
        if (location.hostname === 'localhost' || location.search.includes('debug'))
          (window as unknown as { __claudesign: object }).__claudesign = { renderer: gl };
      }}
    >
      <Scene tier={tier} onReady={onReady} />
    </Canvas>
  );
}

function Scene({ tier, onReady }: Props) {
  const colors = useSceneTokens();
  const cam = useRef<CameraState>(toState(BEATS[0]));
  useRoomEnvironment();
  useScrollTimeline(cam, tier === 'full');
  useReady(onReady);
  return (
    <>
      <directionalLight ref={colors.key} position={[3, 5, 2]} intensity={2.2} />
      <CameraRig cam={cam} />
      <Subject colors={colors} />
    </>
  );
}

// Reflections from a procedural room: no HDR download. Swap for drei <Environment files=...> with a studio HDR.
function useRoomEnvironment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    pmrem.dispose();
    return () => { scene.environment = null; env.dispose(); };
  }, [gl, scene]);
}

// Ready when fonts are in and every shader is compiled, so the first visible frame does not hitch.
function useReady(onReady: () => void) {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    let live = true;
    Promise.all([document.fonts.ready, gl.compileAsync(scene, camera)]).then(() => {
      if (!live) return;
      invalidate();
      onReady();
    });
    return () => { live = false; };
  }, [gl, scene, camera, invalidate, onReady]);
}

// Copies CameraState to the camera every rendered frame. Portrait screens: the beats' side framing would crop
// the subject, so aim between subject and sun, widen the lens to keep its width, and lift it above the text
// with a view offset (keeps the camera angle).
function CameraRig({ cam }: { cam: React.RefObject<CameraState> }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const target = useMemo(() => new THREE.Vector3(), []);
  const portrait = size.width / size.height < 0.9;

  useLayoutEffect(() => {
    if (portrait) camera.setViewOffset(size.width, size.height, 0, size.height * 0.2, size.width, size.height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, portrait, invalidate]);

  useFrame(() => {
    const c = cam.current;
    camera.position.set(c.x, c.y, c.z);
    if (portrait) camera.lookAt(target.set(...PORTRAIT_LOOK));
    else camera.lookAt(target.set(c.lx, c.ly, c.lz));
    const f = portrait ? Math.min(c.fov * 1.8, 62) : c.fov;
    if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); }
  });
  return null;
}
