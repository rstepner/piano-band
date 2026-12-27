// The keys you practise. A key grows by a level on each new day that you play its scale steadily, and the band plays it richer from then on.
// The hand changes with the level: right, left, right, left, and then both together.
// Nothing is lost on a day off. A level is shown as a ring of the key on the stats page, and locks nothing.

import {save, store, today} from '../state.js';
import {SC1, SCB, SCL} from '../content/scales.js';

export const LEVELS = 5;

// save.keys: the level of each key, and the last day it was played steadily. A key from before there were levels is at the first one.
export const levelOf = key => save.keys?.[key]?.level || (save.best[key + '1'] || save.best[key] ? 1 : 0);
export const levelFor = p => (p.of ? levelOf(p.of) : 0); // p.of: the key of a scale, such as 'Am'

// the same scale for another hand
export const forHand = (p, side) => ({r: SC1, l: SCL, b: SCB})[side].find(s => s.of === p.of);
// A scale of one octave, for the hand whose turn it is in that key. Any other piece stays as it is.
export const turn = p => (SC1.includes(p) ? forHand(p, 'rlrlb'[Math.min(4, levelFor(p))]) : p);

// A scale is over, with so many steady laps. One brings a new key to its first level, three on a new day bring any other key further.
// Call it before the best speed is saved. Returns true when the band has more to play in this key from now on.
export function grow(p, steady) {
  const key = p.of,
    level = levelFor(p),
    most = p.side === 'b' ? LEVELS : LEVELS - 1; // the last one is for both hands
  if (!key || steady < (level ? 3 : 1) || save.keys?.[key]?.day === today()) return false;
  save.keys = save.keys || {};
  save.keys[key] = {level: Math.max(level, Math.min(most, level + 1)), day: today()};
  store();
  return level > 0 && level < most;
}

// The scale to play today, for the hand whose turn it is: the key you know that was left longest. The weakest one of those comes first.
export function dueKey() {
  const last = p => save.keys?.[p.of]?.day || '',
    known = SC1.filter(levelFor).sort((a, b) => last(a).localeCompare(last(b)) || levelFor(a) - levelFor(b));
  return turn(known[0] || SC1[0]).id;
}

// The speed you are offered for a tune in a key you know: over the printed one, 4 beats a minute for each level of the key after the first.
export function lifted(p) {
  const minor = /m(?!aj)/.test(p.h[0]),
    key = SC1.find(s => s.k === (p.k || 0) && s.of.endsWith('m') === minor);
  return p.bpm / p.q + 4 * Math.max(0, levelFor(key) - 1);
}
