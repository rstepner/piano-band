// Tunes to play back by ear: inside one hand position, and made up anew, so that memory cannot help (play/ear.js). Only the last of a round is the start of a real one.

import {save, today} from '../state.js';
import {keyNote, layout} from '../music.js';
import {POS, moved, raise} from './reading.js';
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

// The starts of real tunes, for the last tune of a round. t: its name, as it is said after you found it, and as save.real keeps it. step: the least step of EARS at which it comes.
// d: how far each note is over the lowest key of the hand. beats: how long each one is. src: the tune of the game that it is the start of.
export const REAL = [
  {t: 'Hot Cross Buns', step: 0, d: '2 1 0', beats: '1 1 2', src: 'buns'},
  {t: 'Frère Jacques', step: 1, d: '0 1 2 0', beats: '1 1 1 1', src: 'L8c'},
  {t: 'When the Saints Go Marching In', step: 1, d: '0 2 3 4', beats: '1 1 1 1', src: 'saintsEven'},
  {t: 'Ode to Joy', step: 5, d: '2 2 3 4 4 3 2 1', beats: '1 1 1 1 1 1 1 1', src: 'L1b'},
  {t: 'Mary Had a Little Lamb', step: 4, d: '2 1 0 1 2 2 2', beats: '1 1 1 1 1 1 2', src: 'mary'},
];

// save.ear: [the step, tunes in a row right at the first try, or below 0 the ones that were too hard]. It starts where your reading is, but not past the third step.
save.ear ||= [Math.min(save.rp || 0, 2), 0];
// After a tune, by the rule of moved(). Returns 1 or -1 when the step changed.
export function heardWell(good, poor) {
  const [step] = save.ear;
  raise('ear', step);
  save.ear = moved(save.ear, good, poor, EARS.length);
  raise('ear', save.ear[0]);
  return save.ear[0] - step;
}

const events = (list, base, k) =>
  list.map(([d, beats]) => {
    const n = keyNote(base + d, k);
    return {n: [n], d: beats, fingers: {[n.m]: d + 1}};
  });

// One tune for the right hand: it starts and ends on a note of the first chord, and does not strike a key twice in a row.
export function earTune(i, step = save.ear[0]) {
  const {bars, leap, minor} = EARS[step],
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
  return built(i, at, beats, dark);
}
// The piece of it. at: its notes, counted from the lowest key of the hand. dark: in minor
function built(i, at, beats, dark) {
  const [, base, , major, h] = POS[i],
    k = dark ? major - 3 : major,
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

// A real one, x of REAL, in hand position i
export const realStart = (x, i) => built(i, x.d.split(' ').map(Number), x.beats.split(' ').map(Number));
// The one that comes now: of those for this step the one you had longest ago. save.real: {its name: the day it came last}
export function realNow(step) {
  const all = REAL.filter(x => x.step <= step),
    day = x => save.real?.[x.t] || '',
    first = all.map(day).sort()[0];
  return any(all.filter(x => day(x) === first));
}
export const realCame = x => ((save.real ||= {})[x.t] = today());

// A made-up one that is not yet in this round, and is no real one either. had: the sums of those that came before, and its own is added
const sumOf = p => p.ev.map(e => `${e.n[0].m}:${e.d}`).join(' ');
export function newTune(i, had, step) {
  const not = [...had, ...REAL.map(x => sumOf(realStart(x, i)))];
  let p;
  for (let tries = 0; tries < 50; tries++) if (!not.includes(sumOf((p = earTune(i, step))))) break;
  had.push(sumOf(p));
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
