// The hole over the whole road, and the ramp of boards that leads over it (kinds/leap.js).

import {barrier} from './obstacles.js';
import {at, c, over, poly, view} from './view.js';

const WOOD = ['#d9a05e', '#c98b4c'],
  DONE = '#5aa833',
  NOW = '#2ba99c',
  HALF = 0.4, // lanes from the middle of the ramp to its edge
  EDGE = [[-1.6, 0], [-1.2, 0.07], [-0.86, -0.02], [-0.4, 0.06], [0.1, -0.04], [0.5, 0.05], [0.95, -0.03], [1.3, 0.05], [1.6, 0]]; // prettier-ignore

// from: where the ramp begins, in beats before z. high: lanes, its upper end. now: the board to play now, or -1
export function leap(it, z, {long, high, now}) {
  const x = it.lane - 1,
    near = z - 0.7,
    end = z + 0.4,
    n = it.notes.length;
  if (end > -0.6) hole(near, end);
  for (const l of [0, 1, 2]) if (l !== it.lane && near > -0.5) barrier(l, near);
  // its shadow, and its two sides
  const at0 = z - long;
  poly([at(x - HALF, at0), at(x + HALF, at0), at(x + HALF + 0.08, z), at(x - HALF - 0.02, z)], 'rgb(43 12 34 / .4)');
  for (const side of [-HALF, HALF])
    poly([over(x + side, at0, 0), over(x + side, z, high), over(x + side, z, high - 0.09)], '#7b3a24', 1);
  for (let i = 0; i < n; i++) {
    if (it.did[i] === false) continue; // this board is out
    const [a, b] = [(i + 0.06) / n, (i + 0.94) / n].map(k => [at0 + k * long, k * high]),
      s = at(0, a[0])[2];
    poly(
      [over(x - HALF, ...a), over(x + HALF, ...a), over(x + HALF, ...b), over(x - HALF, ...b)],
      it.did[i] ? DONE : i === now ? NOW : WOOD[i % 2],
      Math.max(0.8, 1.7 * s),
    );
    // two nails at each end
    if (a[0] > 3 || n > 8) continue;
    c.fillStyle = 'rgb(53 16 46 / .6)';
    for (const side of [-0.33, 0.33]) {
      const [nx, ny] = over(x + side, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      c.fillRect(nx - 1.4 * s, ny - s, 2.8 * s, 2 * s);
    }
  }
}
function hole(near, end) {
  const front = EDGE.map(([x, dz]) => at(x, near + dz)),
    back = EDGE.map(([x, dz]) => at(x, end - dz * 1.4)).reverse(),
    s = at(0, end)[2],
    deep = view.LANE * s * 0.16;
  poly([...front, ...back], '#2b0c22', Math.max(1, 2.2 * s));
  // the earth under the far edge
  c.save();
  c.beginPath();
  [...front, ...back].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.clip();
  poly([...back, ...back.map(([x, y]) => [x, y + deep]).reverse()], '#7d4a48');
  poly([...back, ...back.map(([x, y]) => [x, y + deep * 0.4]).reverse()], '#a98f96');
  c.restore();
}
