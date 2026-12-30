// The sky, the grass and the road, as they are at beat p.

import {c, CREAM, at, poly, view} from './view.js';

export function road({p: beat, d: p = beat}) {
  const {W, H, HY} = view;
  c.fillStyle = '#8fd0e6';
  c.fillRect(-30, -30, W + 60, HY + 30);
  c.fillStyle = '#3f8f6c';
  c.fillRect(-30, HY, W + 60, H - HY + 30);
  // grass in stripes, so that the speed shows
  for (let k = 11; k >= -1; k -= 2) {
    const z = k - (((p % 2) + 2) % 2) + 1,
      a = at(0, z)[1],
      b = at(0, z - 1)[1];
    c.fillStyle = '#63b08f';
    c.fillRect(-30, a, W + 60, b - a);
  }
  poly([at(-1.65, 60), at(1.65, 60), at(1.65, -0.6), at(-1.65, -0.6)], '#6d5566', 3);
  const f = ((p % 1) + 1) % 1;
  for (const x of [-0.5, 0.5])
    for (let k = 12; k >= -1; k--) {
      const z = k - f + 0.5;
      poly([at(x - 0.02, z + 0.5), at(x + 0.02, z + 0.5), at(x + 0.02, z), at(x - 0.02, z)], CREAM);
    }
}
