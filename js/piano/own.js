// Your own keys, sounded by the game on every screen: a keyboard with headphones or with its speaker off is silent otherwise.
// A note rings while its key or the pedal is down. A keyboard that is heard by itself can do without: its switch is in the menu of sounds.

import {$, save, src, store} from '../state.js';
import {hz} from '../sound.js';
import * as rec from '../samples.js';

// Not wanted: you hear the piano itself. The keyboard on the screen has no sound but this one.
const off = () => src === 'mic' || (save.mute && src !== 'screen');
const ringing = new Map(); // key -> what lets it go
const waiting = new Set(); // keys that came up while the pedal was down
const held = new Set(); // keys that are down
let foot = false;

// The keys have a sound engine of their own: the one of the game stands still in a pause.
let engine, out;
let seen = {}; // its clock when it was last looked at
const look = () => (seen = {t: engine.currentTime, at: performance.now()});
// It says that it runs, but its clock stands still, as on an iPhone after another app was in front.
const dead = () => engine.state === 'running' && engine.currentTime === seen.t && performance.now() - seen.at > 300;

function close() {
  silence();
  engine?.close().catch(() => {});
  engine = null;
}
// Have the sound ready. A phone may let it start only from a tap, so every tap asks again.
export function tuneKeys() {
  if (off()) return;
  if (engine && dead()) close(); // only a new one helps
  if (!engine) {
    engine = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'});
    out = engine.createDynamicsCompressor(); // many keys at once do not crackle
    out.threshold.value = -8;
    out.ratio.value = 8;
    out.connect(engine.destination);
  }
  rec.load(engine, 'piano');
  look();
  if (engine.state !== 'running') engine.resume().catch(() => {});
}
// back from another app: when it says that it runs already, it has to stop first
export async function wakeKeys() {
  if (!engine) return;
  try {
    if (engine.state === 'running') await engine.suspend();
  } catch (e) {}
  if (engine) tuneKeys();
}
// the microphone may change the sample rate of a phone, so the next engine is made after it
export const restKeys = close;

// One key, as hard as you struck it (v, 0 to 127). Returns what lets it go.
function strike(m, v) {
  const t = engine.currentTime,
    x = v / 127,
    hard = 0.25 + 0.95 * x ** 1.5,
    soft = engine.createBiquadFilter(), // a soft touch is a darker sound
    mine = engine;
  soft.type = 'lowpass';
  soft.frequency.value = 1200 * 16 ** x;
  soft.connect(out);
  let s, g;
  if (rec.ready('piano')) ({s, g} = rec.piano(soft, m, t, hard));
  else {
    s = engine.createOscillator();
    g = engine.createGain();
    s.type = 'triangle';
    s.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(hard * 0.4, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 4);
    s.connect(g).connect(soft);
    s.start(t);
    s.stop(t + 4);
  }
  return () => {
    g.gain.setTargetAtTime(0, mine.currentTime, 0.06);
    s.stop(mine.currentTime + 0.5);
  };
}

const damp = m => {
  ringing.get(m)?.();
  ringing.delete(m);
  waiting.delete(m);
};
export function keyDown(m, v) {
  damp(m);
  held.add(m);
  if (off()) return;
  if (engine?.state === 'running') return ringing.set(m, strike(m, v));
  // It rests: some browsers let a key wake it. A note that would come late does not sound, or they would all come at once.
  tuneKeys();
  const at = performance.now(),
    e = engine;
  e.resume()
    .then(() => {
      if (e === engine && performance.now() - at < 150 && !ringing.has(m)) ringing.set(m, strike(m, v));
      if (!held.has(m)) keyUp(m);
    })
    .catch(() => {});
}
export function keyUp(m) {
  held.delete(m);
  if (!foot) damp(m);
  else if (ringing.has(m)) waiting.add(m);
}
// does key m still sound, as it is down or the pedal is?
export const sounds = m => foot || held.has(m);
export function footTo(down) {
  foot = down;
  if (!down) [...waiting].forEach(damp);
}
// another piano, or none
export function silence() {
  foot = false;
  held.clear();
  [...ringing.keys()].forEach(damp);
}

export const ownSign = () => $('own').setAttribute('aria-pressed', !save.mute);
$('own').onclick = () => {
  save.mute = save.mute ? 0 : 1;
  store();
  save.mute ? close() : tuneKeys();
  ownSign();
};
