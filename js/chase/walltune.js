// A real tune on the walls of a run for chords: the walls ask for its chords, one a bar, and the guitarist plays the tune over them.
// The tunes are the short ones that come after a scale (js/content/aftertune.js). One can stand here when it has eight bars of four beats, a chord in each, and only chords 1, 4 and 5.

import {pluck} from '../sound.js';
import {MAJOR, MINOR, inKey} from '../content/aftertune.js';
import {on} from './bus.js';
import {changes} from './inkey.js';
import {pick} from './road.js';

const BAR = 4;
const fits = ({bar, h, hb}) => bar === BAR && !hb && h.split(' ').length === 8 && new Set(h.split(' ')).size > 1;

// The next tune of a run in its key, not the one before if there is another: {name, chords, notes: [{m, p, d}]}, or undefined where none fits, as in a minor key today.
// p: the beat it starts on, below 0 for what leads in, d: how many beats it lasts.
export function tuneFor({key, rnd, tune}) {
  const own = changes(key, 0, 0).chords.map(c => c.name),
    all = (key.of.endsWith('m') ? MINOR : MAJOR)
      .filter(fits)
      .map(u => inKey(u, key))
      .filter(p => p.h.every(c => own.includes(c.replace(/7$/, '')))),
    other = all.filter(p => p.t !== tune?.name),
    p = pick(rnd, other.length ? other : all);
  return p && {name: p.t, chords: p.h, notes: p.ev.map(({n, p, d}) => ({m: n.at(-1).m, p, d}))};
}
// The notes that start within a beat of the run. Wall k stands on the first beat of bar k of the tune. on: how far into the beat.
export function notesAt({tune, k, beat: stands}, beat) {
  const from = beat - stands + k * BAR;
  return tune.notes.filter(({p}) => p >= from && p < from + 1).map(n => ({...n, on: n.p - from}));
}

on('beat', ({run, beat, t, per}) => {
  const wall = [run.gone, run.it].find(w => w?.tune && beat < w.beat + BAR);
  // each wall brings its own bar, and the first one what leads in. So after a pause the tune waits for the wall too.
  if (!wall || (wall.k && beat < wall.beat)) return;
  for (const {m, d, on} of notesAt(wall, beat)) pluck(m, t + on * per, d * per);
});
