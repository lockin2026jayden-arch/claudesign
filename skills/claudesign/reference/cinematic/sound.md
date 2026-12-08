# Sound

Four of the nine reference sites ship a sound file per interaction (hover, click, focus, page,
transition, impact), and every one of them gates audio behind a gesture. Sound done well is felt more
than heard. Done badly, it is the fastest way to make someone close the tab.

## Rules
1. **Opt-in.** Never autoplay. Browsers block it anyway until a user gesture. Offer the choice at the gate
   ("Enter with sound" / "Enter without sound", as Primland does) or through a persistent toggle.
2. **A persistent, visible toggle** with a clear state ("Sound: off"), keyboard accessible, and remembered
   in `localStorage`. WCAG 1.4.2 requires a way to stop audio that plays more than 3 s.
3. **Quiet by default.** The ambient bed sits at about −24 to −30 LUFS integrated and UI sounds about 6 to 10 dB under the
   bed's peaks. The visitor's own music or call shouldn't be disturbed.
4. **Short and soft UI sounds:** 30 to 150ms, with a soft attack (no clicks at start), filtered highs, and 2 to 4
   variations per action played round-robin with ±5% pitch variation so repetition doesn't grate.
5. **Sync to motion:** a whoosh peaks at the transition's midpoint, and an impact lands on the frame of
   contact. Off-sync sound feels broken.
6. **Respect context:** pause on `visibilitychange` (tab hidden), duck the bed during video, and stop
   all sound when the page is muted or reduced motion is on, unless the visitor turned sound on explicitly.

## Sound palette
Design a small palette per world, like a color palette:
| Role | Example | Count |
|---|---|---|
| Ambient bed | wind and creaks (ice world), room tone + distant city (studio) | 1 per chapter, looped seamlessly |
| Hover | soft tick, air puff | 2 to 4 variations |
| Click / confirm | wooden tap, glassy ping | 2 to 3 |
| Transition | whoosh, swell, tunnel rush | 1 per transition type |
| Signature | the moment's sound (a gear click, glass shatter) | 1 |

## Implementation
```js
// Howler: one sprite file for UI sounds, separate loop for the bed
import { Howl, Howler } from 'howler';
const ui = new Howl({ src: ['ui.webm', 'ui.mp3'], sprite: { hover1: [0, 90], hover2: [200, 90], click: [400, 140] }, volume: 0.35 });
const bed = new Howl({ src: ['bed.webm', 'bed.mp3'], loop: true, volume: 0 });

let soundOn = localStorage.getItem('sound') === 'on';
Howler.mute(!soundOn);
function enableSound() {                 // call from the gate or toggle click
  soundOn = true;
  Howler.mute(false);
  bed.play(); bed.fade(0, 0.25, 1200);
  localStorage.setItem('sound', 'on');
}
let i = 0;
function hoverSound() { if (soundOn) { const id = ui.play(i++ % 2 ? 'hover1' : 'hover2'); ui.rate(0.95 + Math.random() * 0.1, id); } }
document.addEventListener('visibilitychange', () => Howler.mute(document.hidden || !soundOn));
```
- Web Audio API directly is fine for small needs: one `AudioContext` created on the gesture, decoded buffers,
  and a gain node per channel (bed, UI, signature).
- Formats: WebM/Opus with an MP3 fallback. UI sprite under 150 KB, beds 300 KB to 1 MB per minute at modest bitrate.

## Sourcing
Licensed libraries, CC0 libraries (check each file's license), or generated sound. Keep a sources list
in `DIRECTION.md` under Assets. Never use sounds of unclear license in a public site.

## Verify
Load the page and confirm there is silence until opt-in. Toggle with the keyboard. Switch tabs and confirm
audio pauses. Reload and confirm the choice persisted. Confirm transitions and sounds are in sync on a
throttled CPU.
