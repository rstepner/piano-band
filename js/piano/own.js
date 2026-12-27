// Your own keys, sounded by the game: a keyboard with headphones or with its speaker off is silent otherwise.
// A note rings while its key or the pedal is down. A keyboard that is heard by itself can do without: the menu has a switch.

import {$, paused, save, src, store} from '../state.js';
import {ctx, strike} from '../sound.js';
import {stopped} from '../play/clock.js';

const ringing = new Map(); // key -> what lets it go
const waiting = new Set(); // keys that came up while the pedal was down
let foot = false;

const damp = m => {
  ringing.get(m)?.();
  ringing.delete(m);
  waiting.delete(m);
};
export function keyDown(m, v) {
  damp(m);
  // While the sound engine rests, notes would pile up and all sound when it goes on.
  if (save.mute || src === 'mic' || paused || ctx?.state !== 'running' || stopped()) return;
  ringing.set(m, strike(m, v));
}
export const keyUp = m => (foot ? ringing.has(m) && waiting.add(m) : damp(m));
export function footTo(down) {
  foot = down;
  if (!down) [...waiting].forEach(damp);
}
// another piano, or none
export function silence() {
  foot = false;
  [...ringing.keys()].forEach(damp);
}

export const ownSign = () => {
  $('ownt').textContent = 'My piano ' + (save.mute ? 'off' : 'on');
  $('own').setAttribute('aria-pressed', !save.mute);
};
$('own').onclick = () => {
  save.mute = save.mute ? 0 : 1;
  store();
  silence();
  ownSign();
};
