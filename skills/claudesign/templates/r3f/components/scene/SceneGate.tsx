'use client';
// The decision layer. The server renders the loader and the poster; the head script has already set
// html[data-tier], so CSS shows the right one before paint. After hydration the gate loads the WebGL tier
// on demand. Without JS, or without WebGL, the page is the HTML plus the poster.
import { Component, useCallback, useEffect, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { Fallback } from './Fallback';
import { Loader } from './Loader';
import { fallToStatic, readTier, type Tier } from '../../lib/tier';

const Experience = dynamic(() => import('./Experience'), { ssr: false });

export function SceneGate() {
  const [tier, setTier] = useState<Tier | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setTier(readTier()), []);         // once, after hydration; never per frame
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => { fallToStatic(); setTier('static'); setReady(true); }, []);

  return (
    <>
      <Loader ready={ready} />
      <Fallback />
      {tier && tier !== 'static' && (
        <SceneBoundary onError={onError}>
          <Experience tier={tier} onReady={onReady} />
        </SceneBoundary>
      )}
    </>
  );
}

// A scene that throws (a bad asset, a shader error) drops the page to the poster instead of a blank hero.
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error(error); this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}
