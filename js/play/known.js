// What your lessons have taught so far, asked by the piece that taught it. The keys you practise (keys.js) ask here as well as progress.js, so nothing comes before its lesson: not in the rehearsal, not in the chase.

import {save} from '../state.js';
import {LESSONS} from '../content/lessons.js';

// save.from: the lesson the dream put you at. What comes before it is never asked for.
export const first = () => LESSONS.findIndex(l => l.id === save.from);
// Was the step with this piece played, or its lesson skipped by the dream?
export const knows = id => {
  const i = LESSONS.findIndex(l => l.parts.some(p => p.id === id)),
    l = LESSONS[i];
  return i < first() || !!save.pd[l.id]?.[l.parts.findIndex(p => p.id === id)];
};
// a scale with the left hand, alone or with the right one
export const leftScales = () => knows('L5a');
// how far the chords of a key may go: the last step of STEPS in content/scales.js that you know from a lesson. The three shapes come in the pop city, so until then the chords stay at the two steps before them
const CHORDS = ['L10a', 'L16a', 'chordsRight', 'L16a', 'L21a'];
export const chordMost = () => [...CHORDS.map(knows), false].indexOf(false);
