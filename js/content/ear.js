// Tunes to play back by ear: always new, inside one hand position, so that memory cannot help (play/ear.js).

import {save} from '../state.js';
import {keyNote, layout} from '../music.js';
import {POS, moved} from './reading.js';
import {any} from '../util.js';

// The steps they climb. name: how long the tunes are, in words. bars: the rhythms in beats, most of them a note longer than at the step before. leap: the widest step from note to note. minor: some are in minor.
// Add at the end: the step you are on is saved by its place.
export const EARS = [
  {name: 'three notes', bars: ['1 1 2', '2 1 1'], leap: 1},
  {name: 'four notes', bars: ['1 1 1 1', '1 .5 .5 2', '.5 .5 1 2'], leap: 2},
  {name: 'five notes', bars: ['1 .5 .5 1 1', '.5 .5 1 1 1', '1 1 .5 .5 1'], leap: 2},
  {name: 'six notes', bars: ['1 1 2 1 1 2', '1 1 1 1 2 2', '1.5 .5 2 1 1 2'], leap: 2, minor: true},
  {
    name: 'seven notes',
    bars: ['1 1 .5 .5 1 2 2', '1.5 .5 1 1 1 1 2', '1 1 2 .5 .5 1 2'],
    leap: 3,
    minor: true,
  },
  {
    name: 'eight notes',
    bars: ['1 1 .5 .5 1 1 1 2', '1.5 .5 1 1 .5 .5 1 2', '.5 .5 1 1 1 .5 .5 3'],
    leap: 4,
    minor: true,
  },
];

// save.ear: [the step, tunes in a row right at the first try, or below 0 the ones that were too hard]. It starts where your reading is, but not past the third step.
save.ear ||= [Math.min(save.rp || 0, 2), 0];
// After a tune, by the rule of moved(). Returns 1 or -1 when the step changed.
export function heardWell(good, poor) {
  const [step] = save.ear;
  save.ear = moved(save.ear, good, poor, EARS.length);
  return save.ear[0] - step;
}

const events = (list, base, k) =>
  list.map(([d, beats]) => {
    const n = keyNote(base + d, k);
    return {n: [n], d: beats, fingers: {[n.m]: d + 1}};
  });

// One tune for the right hand: it starts and ends on a note of the first chord, and does not strike a key twice in a row.
export function earTune(i, step = save.ear[0]) {
  const [, base, , major, h] = POS[i],
    {bars, leap, minor} = EARS[step],
    dark = minor && Math.random() < 0.5,
    beats = any(bars).split(' ').map(Number),
    at = [step < 2 ? 0 : any([0, 2, 4])];
  while (at.length < beats.length) {
    const now = at.at(-1),
      left = beats.length - 1 - at.length, // notes still to come after this one
      home = d => (left ? left > 1 || [0, 2, 4].some(x => x !== d && Math.abs(x - d) <= leap) : d % 2 === 0),
      open = [0, 1, 2, 3, 4].filter(d => d !== now && Math.abs(d - now) <= leap && home(d));
    at.push(any(open.flatMap(d => (Math.abs(d - now) === 1 ? [d, d] : [d])))); // steps come more often than leaps
  }
  const k = dark ? major - 3 : major,
    all = beats.reduce((a, b) => a + b, 0),
    chord = h.split(' ')[0] + (dark ? 'm' : '');
  const p = {
    id: 'ear',
    k,
    bar: 4,
    q: 1,
    pick: 0,
    bpm: 88,
    h: Array(all / 4).fill(chord),
    dyn: [],
    ev: events(
      at.map((d, j) => [d, beats[j]]),
      base,
      k,
    ),
  };
  layout(p);
  return p;
}

// What stands on the page before you play: only the chord of the key, as the tunes are not to be seen. most: the last step it may go to
function page(i, most = EARS.length) {
  const [name, base, , k, h] = POS[i],
    n = [0, 2, 4].map(d => keyNote(base + d, k));
  const p = {
    id: 'ear',
    t: `Play it back, ${name}`,
    kind: 'Ear',
    read: true, // new every time, like reading
    ear: i,
    most,
    k,
    bar: 4,
    q: 1,
    pick: 0,
    bpm: 88,
    h: [h.split(' ')[0]],
    ev: [{n, d: 4}],
  };
  layout(p);
  return p;
}
// the step of a lesson, in hand position i of POS
export const er = (i, most) => ({t: 'Play it back', kind: 'Ear', gen: () => page(i, most)});
export const EARLINES = POS.map(([name], i) => ({id: `ear${i}`, t: name, gen: () => page(i)}));
