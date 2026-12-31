// What is said about a wrong key, in the drills (run.js) and in the first steps of a lesson (copy.js): the same words in both.

import {NN} from '../music.js';

export const pitch = x => ((x % 12) + 12) % 12;
export const notThat = x => `Not ${NN[pitch(x)]}`;
// lit: the keyboard shows it. finger: the one that plays it, if it is known
export const needed = (name, lit, finger) =>
  `You need ${name}${lit ? `, the lit key${finger ? ', with finger ' + finger : ''}` : ''}.`;
