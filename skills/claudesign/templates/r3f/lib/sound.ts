'use client';
// Sound, by reference/cinematic/sound.md: off by default, on only by a gesture, a persistent toggle,
// remembered in localStorage, quiet, short UI sounds with round-robin variations, silent while the tab is hidden.
// Plain Web Audio: one AudioContext created on the first gesture, one gain per channel.
import { useSyncExternalStore } from 'react';

const KEY = 'sound';
type Channel = 'bed' | 'ui';

let on = false;
let ctx: AudioContext | null = null;
let gains: Record<Channel, GainNode> | null = null;
let bed: AudioBufferSourceNode | null = null;
let bedUrl: string | null = null;
const files = new Map<string, string[]>();        // name → variation URLs
const buffers = new Map<string, AudioBuffer>();   // URL → decoded audio
const turn = new Map<string, number>();           // name → next variation
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

// Levels: the bed sits low; UI sounds sit under it (sound.md rule 3). Tune by ear on real speakers.
const LEVEL: Record<Channel, number> = { bed: 0.25, ui: 0.18 };

function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    const g = (v: number) => { const n = ctx!.createGain(); n.gain.value = v; n.connect(ctx!.destination); return n; };
    gains = { bed: g(0), ui: g(LEVEL.ui) };
    document.addEventListener('visibilitychange', () => { if (document.hidden) ctx!.suspend(); else if (on) ctx!.resume(); });
  }
  return ctx;
}

async function buffer(url: string) {
  if (!buffers.has(url)) buffers.set(url, await audio().decodeAudioData(await (await fetch(url)).arrayBuffer()));
  return buffers.get(url)!;
}

/** Name the sounds once: `registerSounds({ hover: ['/sfx/hover-1.webm', '/sfx/hover-2.webm'], click: ['/sfx/click.webm'] })`. */
export function registerSounds(map: Record<string, string[]>) {
  for (const [name, urls] of Object.entries(map)) files.set(name, urls);
}

/** Play a UI sound if sound is on: next variation, pitch within ±5%. */
export async function play(name: string) {
  if (!on || !ctx || ctx.state !== 'running') return;
  const urls = files.get(name);
  if (!urls?.length) return;
  const i = turn.get(name) ?? 0;
  turn.set(name, i + 1);
  const src = ctx.createBufferSource();
  src.buffer = await buffer(urls[i % urls.length]);
  src.playbackRate.value = 0.95 + Math.random() * 0.1;
  src.connect(gains!.ui);
  src.start();
}

/** The looped ambient bed. It starts when sound turns on, fading in over about a second. */
export function setBed(url: string | null) {
  bedUrl = url;
  if (on) startBed();
}

async function startBed() {
  if (!ctx || !gains || !bedUrl || bed) return;
  bed = ctx.createBufferSource();
  bed.buffer = await buffer(bedUrl);
  bed.loop = true;
  bed.connect(gains.bed);
  bed.start();
  gains.bed.gain.setTargetAtTime(LEVEL.bed, ctx.currentTime, 0.4);
}

/** Turn sound on or off. Call it from a click or key handler: browsers only start audio inside a gesture. */
export async function setSound(next: boolean) {
  on = next;
  localStorage.setItem(KEY, next ? 'on' : 'off');
  emit();
  if (next) {
    await audio().resume();
    startBed();
  } else if (ctx && gains) {
    gains.bed.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    bed?.stop(ctx.currentTime + 0.4);
    bed = null;
    setTimeout(() => { if (!on) ctx?.suspend(); }, 450);
  }
}

/** On load: a stored "on" is shown at once, and audio starts on the visitor's next click or key press. */
export function restoreSound() {
  if (localStorage.getItem(KEY) !== 'on') return;
  on = true;
  emit();
  const resume = () => { if (on) setSound(true); };
  addEventListener('pointerdown', resume, { once: true });
  addEventListener('keydown', resume, { once: true });
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
/** React: whether sound is on. Server render says off. */
export const useSound = () => useSyncExternalStore(subscribe, () => on, () => false);
