// The ghost of your best sprint: a pale second rider in the lane beside you, and the line on the road where the sprint ends.

import {c, CREAM, PLUM, at, onto, poly, view} from './view.js';
import {drawRider} from './rider.js';
import {put} from './sprites.js';

const GONE = -0.6, // so far behind you it is out of the picture
  NEAR = 2; // steps ahead: further off it seems nearer than it is, or it would soon be a dot
// It is drawn beside the screen first, so that it can be made pale as a whole.
let sheet = null;
const TALL = 1.5, // lanes that the sheet holds, as high as it is wide
  PALE = 0.52;
// s.ghostP: the step the ghost is at
export function ghost(s) {
  flags(s.all - s.p);
  const z = s.ghostP - s.p;
  if (!s.ghost || z <= GONE) return;
  sheet ??= document.createElement('canvas').getContext('2d');
  const at0 = z > NEAR ? NEAR + (z - NEAR) / 3 : z,
    [x, y, k] = at(1, at0),
    side = Math.ceil(view.LANE * k * TALL),
    left = x - side / 2,
    top = y - side * 0.9;
  sheet.canvas.width = sheet.canvas.height = Math.ceil(side * view.dots); // which clears it too
  sheet.setTransform(view.dots, 0, 0, view.dots, -left * view.dots, -top * view.dots);
  onto(sheet, () => drawRider({x: 1, z: at0, p: s.ghostP}));
  sheet.globalCompositeOperation = 'source-atop';
  sheet.globalAlpha = PALE;
  sheet.fillStyle = '#eef6ff';
  sheet.fillRect(left, top, side, side);
  c.globalAlpha = 0.82 * Math.min(1, (z - GONE) / -GONE); // it fades as it falls behind
  c.drawImage(sheet.canvas, left, top, side, side);
  c.globalAlpha = 1;
}
export const behind = s => !!s.ghost && s.ghostP - s.p < GONE / 2;

// a flag on each side of the line where it ends. The houses behind them are drawn before
function flags(z) {
  if (z > GONE && z < 14) for (const side of [-1, 1]) put('flag', side * 1.76, z, {mirror: side > 0, air: 0});
}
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
