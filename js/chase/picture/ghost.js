// The ghost of your best sprint: a pale second rider in the lane beside you, and the line on the road where the sprint ends.

import {c, CREAM, PLUM, at, poly} from './view.js';
import {drawRider} from './rider.js';

const GONE = -0.6, // so far behind you it is out of the picture
  NEAR = 2; // steps ahead: further off it seems nearer than it is, or it would soon be a dot
// s.ghostP: the step the ghost is at
export function ghost(s) {
  const z = s.ghostP - s.p;
  if (!s.ghost || z <= GONE) return;
  c.save();
  c.globalCompositeOperation = 'screen'; // its dark lines let the road through, so it is pale all over
  c.globalAlpha = 0.8 * Math.min(1, (z - GONE) / -GONE); // it fades as it falls behind
  drawRider({x: 1, z: z > NEAR ? NEAR + (z - NEAR) / 3 : z, p: s.ghostP});
  c.restore();
}
export const behind = s => !!s.ghost && s.ghostP - s.p < GONE / 2;

// chequers over all three lanes. s.all: how many steps there are
export function line(s) {
  const z = s.all - s.p;
  if (z < GONE || z > 14) return;
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 12; i++) {
      const x = -1.5 + i / 4,
        near = z + row * 0.12,
        far = near + 0.12;
      poly([at(x, near), at(x + 0.25, near), at(x + 0.25, far), at(x, far)], (i + row) % 2 ? PLUM : CREAM);
    }
}
