// The beat for the eye: a line over the road for each beat, wider on the first of four. It rolls towards you, and lights up under your wheels when the beat sounds. A beat without the band has none.

import {away} from '../moves.js';
import {CREAM, c, at, poly} from './view.js';

export function pulse(s) {
  const {p} = s;
  for (let b = Math.floor(p + 9); b > p - 0.6; b--) {
    if (away(s, b)) continue;
    const z = b - p,
      deep = b % 4 ? 0.025 : 0.05,
      lit = Math.max(0, 1 - Math.abs(z) / 0.25);
    c.globalAlpha = (b % 4 ? 0.16 : 0.26) + 0.6 * lit;
    poly([at(-1.48, z + deep), at(1.48, z + deep), at(1.48, z - deep), at(-1.48, z - deep)], CREAM);
  }
  c.globalAlpha = 1;
}
