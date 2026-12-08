'use client';
// The persistent sound toggle (sound.md rule 2): visible, keyboard reachable, states its state, remembered.
// Render it only when the site has sound: registerSounds() / setBed() somewhere in the app.
import { useEffect } from 'react';
import { restoreSound, setSound, useSound } from '../lib/sound';

export function SoundToggle() {
  const on = useSound();
  useEffect(restoreSound, []);
  return (
    <button className="btn" type="button" aria-pressed={on} onClick={() => setSound(!on)}>
      Sound: {on ? 'on' : 'off'}
    </button>
  );
}
