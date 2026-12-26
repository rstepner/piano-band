// The keys you practise. A key grows by a level on each new day that you play its scale steadily, and the band plays it richer from then on.
// Nothing is lost on a day off. A level is shown as a ring of the key on the stats page, and locks nothing.

import {save, store} from '../state.js';
import {SC, SC1} from '../content/scales.js';

export const LEVELS = 4;
export const today = () => new Date().toLocaleDateString('en-CA');

// the key a scale belongs to, such as 'Am'. Other pieces have none.
const keyOf = p => (SC1.includes(p) || SC.includes(p) ? p.id.replace('1', '') : '');

// save.keys: the level of each key, and the last day it was played steadily. A key from before there were levels is at the first one.
export const levelOf = key => save.keys?.[key]?.level || (save.best[key + '1'] || save.best[key] ? 1 : 0);
export const levelFor = p => levelOf(keyOf(p));

// A scale is over, with so many steady laps. One brings a new key to its first level, three on a new day bring any other key further.
// Call it before the best speed is saved. Returns true when the band has more to play in this key from now on.
export function grow(p, steady) {
  const key = keyOf(p),
    level = levelOf(key);
  if (!key || steady < (level ? 3 : 1) || save.keys?.[key]?.day === today()) return false;
  save.keys = save.keys || {};
  save.keys[key] = {level: Math.min(LEVELS, level + 1), day: today()};
  store();
  return level > 0 && level < LEVELS;
}

// The scale to play today: the key you know that was left longest. The weakest one of those comes first.
export function dueKey() {
  const last = p => save.keys?.[keyOf(p)]?.day || '',
    known = SC1.filter(levelFor).sort((a, b) => last(a).localeCompare(last(b)) || levelFor(a) - levelFor(b));
  return (known[0] || SC1[0]).id;
}
