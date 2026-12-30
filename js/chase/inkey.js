// What the ramp and the walls ask for, out of the key of the run (key.js) and how far the player is in it. Nothing here touches the page.

import {CHS} from '../content/scales.js';
import {note} from '../music.js';
import {up} from './key.js';
import {holds, pick, same} from './road.js';

// The same notes in the octave where the lowest is the first one from this step on. Any octave counts, so it is the one that is easy to read.
const from = (low, notes) => {
  const by = Math.floor((low + 6 - notes[0].step) / 7);
  return notes.map(n => note(n.s + (Math.floor(n.step / 7) + by)));
};
const TREBLE = 27, // B3: one short line under the staff
  BASS = 18; // G2: the lowest line

// Five notes in a row of the scale. The first two times of a run they go up from the key note, later from any step of it, up or down.
export function five(key, time, rnd) {
  const scale = up(key),
    first = time < 2 ? 0 : Math.floor(rnd() * 7),
    notes = from(
      TREBLE,
      Array.from({length: 5}, (_, i) => {
        const n = scale[(first + i) % 7],
          o = Math.floor(n.step / 7) + (first + i > 6);
        return note(n.s + o);
      }),
    );
  return time >= 2 && rnd() < 0.5 ? notes.reverse() : notes;
}

// How a wall takes its chord. A wall has to be right in time, so it asks for what the player has done steadily: the level of the chords is one ahead of that (STEPS in js/content/scales.js).
// block: all at once. row: note by note. shape: the lowest note printed is the lowest you play. both: the key note of the chord for the left hand, and the chord above it.
const WAYS = ['block', 'block', 'row', 'shape', 'both', 'both'],
  SEVENTH = 5; // from this level on chord 5 has four notes

// Chords 1, 4 and 5 of a key, each in its three shapes, the plain one first. They are those of the rehearsal: a bar for each chord, for the right hand.
export function shapes(key) {
  const {ev} = CHS[2].find(p => p.of === 'ch' + key.of);
  return [
    [0, 1, 2],
    [5, 6, 4],
    [10, 8, 9],
  ].map(bar => bar.map(i => from(TREBLE, ev[i].n)));
}
// chord 5 with its seventh
export const seventh = key =>
  from(
    TREBLE,
    CHS[5]
      .find(p => p.of === 'ch' + key.of)
      .ev.slice(19, 23)
      .map(e => e.n[0]),
  );

// What a wall asks for: {way, notes}, the lowest note first. In both hands the first note is the one of the left hand.
export function wall(key, level, rnd) {
  const way = WAYS[level],
    i = Math.floor(rnd() * 3),
    three = shapes(key)[i];
  if (way === 'shape') return {way, notes: pick(rnd, three)};
  if (way !== 'both') return {way, notes: three[0]};
  const chord = i === 2 && level >= SEVENTH ? seventh(key) : three[0];
  return {way, notes: [...from(BASS, [chord[0]]), ...chord]};
}
// Do these keys play it, all together? A key that is not in the chord may be a slip, so it does not count as the lowest one.
export function struck(keys, {way, notes}) {
  const low = Math.min(...keys.filter(k => notes.some(n => same(k, n.m)))),
    right = same(low, notes[0].m);
  if (way === 'both')
    return (
      right &&
      holds(
        keys.filter(k => k !== low),
        notes.slice(1),
      )
    );
  return holds(keys, notes) && (way !== 'shape' || right);
}
