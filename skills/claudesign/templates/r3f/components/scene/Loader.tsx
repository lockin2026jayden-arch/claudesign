'use client';
// The loader, by reference/cinematic/loading-screens.md: real progress (drei's useProgress counts every asset
// loaded through useGLTF / useTexture / useLoader), held at 90% until the scene is ready, a 6 s cap and a Skip.
// It is server-rendered, so it covers the page from the first paint; CSS shows it in the full tier only.
// The page underneath is real HTML the whole time. Progress writes to the DOM through refs, not state.
import { useEffect, useRef } from 'react';
import { useProgress } from '@react-three/drei';

const CAP_MS = 6000;

export function Loader({ ready }: { ready: boolean }) {
  const { progress, active } = useProgress();
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const said = useRef(-1);

  const finish = () => root.current?.classList.add('done');
  const p = ready && !active ? 1 : Math.min(progress / 100, 0.9);

  useEffect(() => {
    root.current!.style.setProperty('--p', String(p));
    count.current!.textContent = String(Math.round(p * 100));
    const step = Math.floor(p * 4) * 25;                // announce in quarters, not every number
    if (step !== said.current) {
      said.current = step;
      status.current!.textContent = step === 100 ? 'Loaded' : `Loading, ${step}%`;
    }
    if (p === 1) {
      const t = setTimeout(finish, 450);                // let the bar reach the end before the fade
      return () => clearTimeout(t);
    }
  }, [p]);

  useEffect(() => {
    const t = setTimeout(finish, CAP_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="loader" ref={root}>
      <div className="count" aria-hidden="true"><span ref={count}>0</span></div>
      <div className="bar" aria-hidden="true"><i /></div>
      <p className="sr-only" role="status" ref={status}>Loading</p>
      <button className="btn" type="button" onClick={finish}>Skip</button>
    </div>
  );
}
