// What a run was good for: how many runs of the scale and how many chords of the changes there were, and how many of them were clean. The page after the run says it in one line (end.js).
// Clean is without a wrong key and with every note, and in a scale for both hands with both of them.

import {on} from './bus.js';
import {nameOf, sideOf, HANDS} from './inkey.js';

const kindOf = it => (it.kind.id === 'leap' && it.scale ? 'scales' : it.kind.id === 'wall' ? 'chords' : '');
let done;
on('begin', () => {
  done = {scales: [0, 0], chords: [0, 0]};
});
const count = (it, clean) => {
  const n = done[kindOf(it)];
  if (!n) return;
  n[0] += +clean;
  n[1]++;
};
on('pass', ({it, clean}) => count(it, clean && !it.thin));
on('hit', ({it}) => count(it, false));

export function practised({key}, {scales, chords}) {
  const name = nameOf(key),
    runs = `${scales[0]} of ${scales[1]} scale ${scales[1] === 1 ? 'run' : 'runs'} clean`,
    changes = `${chords[0]} of ${chords[1]} ${chords[1] === 1 ? 'chord' : 'chords'} clean`;
  if (!scales[1]) return chords[1] ? `Chords in ${name}: ${changes}.` : '';
  return `${name}, ${HANDS[sideOf(key)]}: ${runs}${chords[1] ? `, ${changes}` : ''}.`;
}
on('over', ({run, facts}) => {
  facts.practised = practised(run, done);
});
