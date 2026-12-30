// The deck: what the signs of the chase can ask for. The obstacles take their notes here and nowhere else.
// To ask for something else, change what signs() and chord() give back. They get the run, and the obstacle with its open lanes (free).
// A sign is {notes, low}: notes as note() in js/music.js makes them, low: it is written in the bass clef. signs.js draws it.
// All chance is run.rnd(), or a route could not come out the same twice.

import {note} from '../music.js';
import {pick} from './road.js';

const LOW = ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3'],
  HIGH = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'];
const CHORDS = {
  easy: ['C4 E4 G4', 'F4 A4 C5', 'G4 B4 D5', 'A4 C5 E5'],
  more: ['D4 F4 A4', 'E4 G4 B4', 'E4 G4 C5', 'C4 F4 A4', 'D4 G4 B4', 'G4 C5 E5'],
};
const read = names => names.map(note);

// The notes of the three signs, one for each lane. No two signs begin with the same letter, so your first key already tells which one you mean.
// The letter you played last (run.last) does not come again at once. One note each, then two, then three. Later they may be in the bass clef.
export function signs({n, last, rnd}) {
  const long = n < 6 ? 1 : n < 14 ? 2 : 3,
    low = n >= 9 && rnd() < 0.4,
    row = low ? LOW : HIGH,
    starts = [];
  while (starts.length < 3) {
    const i = Math.floor(rnd() * row.length),
      letter = row[i][0];
    if (letter !== last && !starts.some(s => row[s][0] === letter)) starts.push(i);
  }
  return starts.map(i => {
    const up = i + long > row.length ? -1 : i - long < -1 ? 1 : pick(rnd, [-1, 1]);
    return {low, notes: read(Array.from({length: long}, (_, k) => row[i + up * k]))};
  });
}
// the sign of a wall: a chord, its lowest note first
export const chord = ({n, rnd}) => ({
  low: false,
  notes: read(pick(rnd, n < 8 ? CHORDS.easy : [...CHORDS.easy, ...CHORDS.more]).split(' ')),
});
