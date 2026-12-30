// The key of a run: the scale you know that was left longest (js/play/keys.js), or C major while you know none. In a run for chords it goes by the chords you know.
// A run has one key from its first beat to its last (run.key, a scale of SC1 in js/content/scales.js: of is its name, k its sharps or flats, ev its notes going up and down).
// The band plays in it, and what an obstacle asks for is taken from it. begin() in run.js can be given one, by its name: 'Am'.

import {CH, SC1} from '../content/scales.js';
import {dues} from '../play/keys.js';
import {on} from './bus.js';

export const named = of => SC1.find(s => s.of === of);
// the keys you know for this focus, the one left longest first. Never empty
export function keysFor(focus) {
  const all = dues(focus === 'chords' ? CH : SC1).map(p => named(p.of.replace(/^ch/, '')));
  return all.length ? all : [SC1[0]];
}
on('begin', ({run}) => {
  run.key = named(run.key) || keysFor(run.focus)[0];
});
// its eight notes going up, as note() in js/music.js makes them
export const up = key => key.ev.slice(0, 8).map(e => e.n[0]);
