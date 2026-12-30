// What the player reads, for the signs of the chase: which notes, and how many on a sign. It comes from the reading lines (js/content/reading.js).

import {save} from '../state.js';
import {keyNote, note} from '../music.js';
import {POS, STEPS} from '../content/reading.js';
import {readAt} from '../play/progress.js';

// how far the reading lines have come, as they tell it themselves
const step = () => save.rs?.[0] ?? Math.min(save.rp || 0, 3);
// How many notes a sign has. n: the obstacles before it. One, then two, then three: the better you read, the sooner.
export function long(n) {
  const s = step();
  return n < 14 - s ? 1 : n < 28 - 2 * s ? 2 : 3;
}
// The steps of the staff that the hand positions you read in cover, from the lowest to the highest. From the reading step where the hand moves on, three more.
// low: those of the left hand. It has none until you have played a tune with it, and the G position comes after that.
export function steps(low) {
  if (low && !readAt() && !save.fin.maryLeft) return [];
  const from = POS.slice(0, readAt() + 1).map(p => p[low ? 2 : 1]),
    a = Math.min(...from),
    b = Math.max(...from) + (step() >= STEPS.findIndex(s => s.move) ? 7 : 4);
  return Array.from({length: b - a + 1}, (_, i) => a + i);
}
// the note on a step of the staff, as scale key has it. A minor one has its seventh note raised.
export const inScale = (step, key) => {
  const own = key.ev.map(e => e.n[0]).find(n => (n.step - step) % 7 === 0);
  return note(own.s + Math.floor(step / 7));
};
export const plain = step => keyNote(step, 0);
// a note you are slow on (save.chase.slow: 'l' or 'h' for the clef, and its name)
export const slow = (n, low) => !!save.chase.slow?.includes((low ? 'l' : 'h') + n.s);
