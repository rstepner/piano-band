// The key of a run: the scale you know that was left longest (js/play/keys.js), or C major while you know none.
// A run has one key from its first beat to its last (run.key, a scale of SC1 in js/content/scales.js: of is its name, k its sharps or flats, ev its notes going up and down).
// The band plays in it, and what an obstacle asks for is taken from it.

import {SC1} from '../content/scales.js';
import {due} from '../play/keys.js';
import {on} from './bus.js';

on('begin', ({run}) => {
  run.key = due(SC1) || SC1[0];
});
// its eight notes going up, as note() in js/music.js makes them
export const up = key => key.ev.slice(0, 8).map(e => e.n[0]);
