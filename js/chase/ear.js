// What the ear tunnel asks for (kinds/tunnel.js): a few notes to play back, how they are heard, and what its signs tell of them. Nothing here touches the page.
// How hard they are goes by the step of your tunes by ear (js/content/ear.js), and the help is the one of those rounds: you see where to start, and a note missed twice is shown.

import {save} from '../state.js';
import {EARS} from '../content/ear.js';
import {up} from './key.js';
import {gap, pick} from './road.js';

const LONGEST = 3; // notes: the last beat of the bar is yours
// One note at the first two steps, then two, then three. The leaps are one smaller than in the tunes, as there is less time here.
export const size = step => Math.min(LONGEST, 1 + (step >> 1));
const leap = step => Math.max(1, EARS[step].leap - 1);

// shown: which of them the signs name. A single note is all there is to find, so for that one they tell only how far it can be.
export function tune({key, rnd}, step = save.ear[0]) {
  const five = up(key).slice(0, 5),
    n = size(step),
    at = [pick(rnd, n > 1 ? [0, 2, 4] : [0, 1, 2, 3, 4])];
  while (at.length < n) {
    const now = at.at(-1);
    at.push(pick(rnd, [0, 1, 2, 3, 4].filter(d => d !== now && Math.abs(d - now) <= leap(step)))); // prettier-ignore
  }
  return {notes: at.map(d => five[d]), shown: at.map((_, i) => !i && n > 1), from: five[0], to: five[4]};
}

// How long it is, in beats. The notes begin on every fourth beat before the end, the first time on HEAR.
export const HEAR = 16,
  INSIDE = 14; // here the tunnel begins, so you hear them for the first time as you ride up to it
const LEAST = HEAR + 3; // there is time to put up the signs, and for the chord of the key before the notes
// the room at this level of the run (run.level) when the obstacle before was at beat from: it ends on the first beat of a bar, so the bars of the notes are those of the band
export const room = (level, from) => Math.ceil((from + LEAST) / 4) * 4 - from - gap(level);
