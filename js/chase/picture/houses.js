// Houses fly by on both sides, one for each beat.

import {YELLOW, box, poly, stand} from './view.js';

const HOUSE = ['#f0b9a0', '#bfe3dc', '#f6dd9b', '#d8c3ea'];
export function houses({p: beat, d: p = beat}) {
  for (let k = 13; k >= 0; k--) {
    const b = Math.floor(p) + k,
      z = b - p;
    if (z < -0.5) continue;
    stand(b % 2 ? -2.6 : 2.6, z, 1.2, () => {
      box(-45, -70, 90, 70, HOUSE[((b % 4) + 4) % 4]);
      poly([[-52, -70], [0, -106], [52, -70]], '#8a2338', 4); // prettier-ignore
      box(-28, -50, 20, 20, YELLOW);
      box(8, -50, 20, 20, YELLOW);
    });
  }
}
