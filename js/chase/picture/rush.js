// The air in a rush: streaks beside the road and over it, which shoot by with it (rush() in js/chase/moves.js). s.fast: how much faster than the beat the road goes by.

import {calm} from '../../state.js';
import {CREAM, at, c, poly, view} from './view.js';

const MOST = 6, // so much faster, and they are as bright as they get
  EACH = 0.6, // beats of road from one to the next
  // where they fly: lanes from the middle, and lanes over the road
  PLACES = [[-1.8, 0.3], [2.1, 0.9], [-1.9, 1.5], [1.75, 0.1], [-2.3, 0.8], [1.8, 1.4], [-0.5, 0.02], [0.5, 1.9]]; // prettier-ignore
export function rush({fast, d}) {
  if (!fast || calm) return;
  const k = Math.min(1, fast / MOST),
    long = 0.5 + 2 * k,
    point = (x, high, z) => {
      const [X, Y, s] = at(x, z);
      return [X, Y - high * view.LANE * s];
    };
  c.globalAlpha = 0.75 * k;
  for (let b = Math.floor(d / EACH) + 14; b * EACH > d - 0.5; b--) {
    const [x, high] = PLACES[((b % 8) + 8) % 8],
      z = b * EACH - d;
    poly([point(x, high, z + long), point(x, high + 0.035, z), point(x, high - 0.035, z)], CREAM);
  }
  c.globalAlpha = 1;
}
