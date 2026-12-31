// From reading to knowing. What you played on a ramp or a wall without a wrong key is known for the rest of the run, and the next time its sign holds the notes back: an empty place for each, which fills in as you play.
// After a wrong key they are all there again, at once, and have to be earned anew.
// run.known: the ids of what you know. A sign that can hold back has ids, one for each of its notes: 0 to 14 for a scale up and down, or the shape of a chord, as 'IV2' (inkey.js).

import {on} from './bus.js';

on('begin', ({run}) => {
  run.known = new Set();
});
// The places of these notes that stay empty. The first note of a sign is always there: it says where to begin, and which lane you mean.
export const held = (run, ids) => ids.map((id, i) => i > 0 && !!run.known?.has(id));
export const learn = (run, ids) => ids.forEach(id => run.known?.add(id));
// something went wrong: all that these signs ask for comes back
export function forget(run) {
  for (const s of run.signs?.list || []) {
    for (const one of s?.bars ? [s.bars[s.at]] : [s]) {
      one?.ids?.forEach(id => run.known?.delete(id));
      if (one?.blank) one.blank = null;
    }
  }
  run.look++;
}
on('wrong', ({run}) => forget(run));
on('hit', ({run}) => forget(run));
// Only a ramp or a wall makes something known, as there you see all of it. The lanes ask for it from then on.
on('pass', ({run, it, clean}) => {
  if (clean && it.ids) learn(run, it.ids);
});
