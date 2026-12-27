// Tunes to play back by ear: always new, inside one hand position, so that memory cannot help (play/ear.js).

import {save} from '../state.js';
import {keyNote, layout} from '../music.js';
import {POS} from './reading.js';

// The steps they climb. bars: the rhythms in beats, most of them a note longer than at the step before. leap: the widest step from note to note. minor: some are in minor.
// Add at the end: the step you are on is saved by its place.
export const EARS = [
  {bars: ['1 1 2', '2 1 1'], leap: 1},
  {bars: ['1 1 1 1', '1 .5 .5 2', '.5 .5 1 2'], leap: 2},
  {bars: ['1 .5 .5 1 1', '.5 .5 1 1 1', '1 1 .5 .5 1'], leap: 2},
  {bars: ['1 1 2 1 1 2', '1 1 1 1 2 2', '1.5 .5 2 1 1 2'], leap: 2, minor: true},
  {bars: ['1 1 .5 .5 1 2 2', '1.5 .5 1 1 1 1 2', '1 1 2 .5 .5 1 2'], leap: 3, minor: true},
  {bars: ['1 1 .5 .5 1 1 1 2', '1.5 .5 1 1 .5 .5 1 2', '.5 .5 1 1 1 .5 .5 3'], leap: 4, minor: true},
];

// save.ear: [the step, tunes in a row right at the first try, or below 0 the ones that were too hard]. It starts where your reading is, but not past the third step.
save.ear ||= [Math.min(save.rp || 0, 2), 0];
// Two in a row go up a step or down. Returns 1 or -1 when the step changed.
export function heardWell(good, poor) {
  const [step, run] = save.ear,
    now = good ? Math.max(run, 0) + 1 : poor ? Math.min(run, 0) - 1 : 0,
    turn = Math.abs(now) > 1,
    to = Math.max(0, Math.min(EARS.length - 1, step + (turn ? Math.sign(now) : 0)));
  save.ear = [to, turn ? 0 : now];
  return to - step;
}

const any = a => a[Math.floor(Math.random() * a.length)];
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

// What stands on the page before you play: only the chord of the key, as the tunes are not to be seen.
function page(i) {
  const [name, base, , k, h] = POS[i],
    n = [0, 2, 4].map(d => keyNote(base + d, k));
  const p = {
    id: 'ear',
    t: `Play it back, ${name}`,
    kind: 'Ear',
    read: true, // new every time, like reading
    ear: i,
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
export const er = i => ({t: 'Play it back', kind: 'Ear', gen: () => page(i)});
export const EARLINES = POS.map(([name], i) => ({id: `ear${i}`, t: name, gen: () => page(i)}));
