// The ground, as it is at beat d of the way: the country behind it, the grass, the pavements and the road.

import {far} from './far.js';
import {c, CREAM, PLUM, at, poly, seeded, strip, view} from './view.js';

const GRASS = '#86bd72',
  GRASS_D = '#7ab267',
  ROAD = '#75606f',
  WORN = '#7b6675',
  PATCH = '#675262',
  CRACK = '#4c3548',
  KERB = '#e9dccb',
  PAVE = '#cbb7ab',
  JOINT = '#9c8580';

export function road(s) {
  const d = s.d ?? s.p,
    {W, H, HY} = view,
    first = Math.floor(d),
    f = d - first;
  far(s, d);
  c.fillStyle = GRASS;
  c.fillRect(-30, HY + 2, W + 60, H - HY + 30);
  // the grass is mown in stripes
  for (let k = 16; k >= -1; k--) {
    if ((first + k) % 2) continue;
    const a = at(0, k - f + 1)[1],
      b = at(0, Math.max(-0.6, k - f))[1];
    c.fillStyle = GRASS_D;
    c.fillRect(-30, a, W + 60, b - a);
  }
  tufts(first, f);
  // the pavements, with a joint for each stone
  for (const side of [-1, 1]) {
    strip(side * 1.6, side * 2.06, -0.6, 200, PAVE);
    strip(side * 1.6, side * 1.7, -0.6, 200, KERB);
  }
  c.strokeStyle = JOINT;
  for (let k = 16; k >= -1; k--) {
    const z = k / 2 - ((2 * d) % 1),
      [, y, big] = at(0, z);
    if (z < -0.6) continue;
    c.lineWidth = 1.1 * big;
    c.beginPath();
    for (const side of [-1, 1]) {
      c.moveTo(at(side * 1.6, z)[0], y);
      c.lineTo(at(side * 2.06, z)[0], y);
    }
    c.stroke();
  }
  strip(-1.6, 1.6, -0.6, 200, ROAD);
  // where the wheels go it is worn
  for (const x of [-1, 0, 1]) strip(x - 0.3, x + 0.3, -0.6, 30, WORN);
  for (let k = 9; k >= -1; k--) mend(first + k, k - f);
  // lines: along the edges, and in dashes between the lanes
  for (const side of [-1, 1]) {
    strip(side * 1.5, side * 1.535, -0.6, 60, CREAM);
    strip(side * 1.596, side * 1.612, -0.6, 200, PLUM);
    strip(side * 2.055, side * 2.067, -0.6, 200, '#54784f');
  }
  for (const x of [-0.5, 0.5])
    for (let k = 14; k >= -1; k--) strip(x - 0.022, x + 0.022, k - f + 0.25, k - f + 0.75, CREAM);
  // far away the air lies over it
  c.globalAlpha = 0.16;
  for (const z of [7, 11, 17, 28]) strip(-1.6, 1.6, z, 200, '#a9d8d6');
  c.globalAlpha = 1;
}

// grass and flowers beside the road, the same ones for the same beat
function tufts(first, f) {
  c.lineJoin = 'miter';
  for (let k = 8; k >= -1; k--) {
    const r = seeded(first + k);
    c.beginPath();
    let big = 0;
    const flowers = [];
    for (let i = 0; i < 10; i++) {
      const x = (i % 2 ? 1 : -1) * (2.2 + r() * 4.4),
        z = k - f + r(),
        kind = r();
      if (z < -0.55) continue;
      const [sx, sy, s] = at(x, z),
        u = view.LANE * s * 0.045;
      if (sx < -20 || sx > view.W + 20) continue;
      big = Math.max(big, s);
      if (kind > 0.62) flowers.push([sx, sy, u * 0.5]);
      else {
        c.moveTo(sx - u, sy);
        c.lineTo(sx - u * 0.5, sy - u * 1.7);
        c.lineTo(sx, sy);
        c.lineTo(sx + u * 0.7, sy - u * 2.2);
        c.lineTo(sx + u, sy);
      }
    }
    c.strokeStyle = '#3f7d50';
    c.lineWidth = 0.6 + 0.9 * big;
    c.stroke();
    c.fillStyle = (first + k) % 3 ? CREAM : '#ffd05a';
    c.beginPath();
    for (const [x, y, u] of flowers) {
      c.moveTo(x + u, y);
      c.ellipse(x, y, u, u * 0.75, 0, 0, 7);
      c.moveTo(x + u * 3.2, y - u * 1.4);
      c.ellipse(x + u * 2.4, y - u * 1.4, u * 0.8, u * 0.6, 0, 0, 7);
    }
    c.fill();
  }
}
// what the years did to the road in this beat: a patch, a crack, or the lid of a drain
function mend(b, z) {
  const r = seeded(b * 7 + 3),
    what = r(),
    x = -1.2 + r() * 2.2,
    q = z + r() * 0.5;
  if (q < -0.6) return;
  if (what < 0.3) {
    const w = 0.2 + r() * 0.3;
    poly([at(x, q), at(x + w, q + 0.02), at(x + w - 0.03, q + 0.3), at(x + 0.02, q + 0.27)], PATCH);
  } else if (what < 0.72) {
    c.strokeStyle = CRACK;
    c.lineWidth = 1.5 * at(0, q)[2];
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const [sx, sy] = at(x + i * 0.07, q + (i % 2 ? 0.05 : 0) + i * 0.035 * (what > 0.5 ? 1 : -0.4));
      i ? c.lineTo(sx, sy) : c.moveTo(sx, sy);
    }
    c.stroke();
  } else if (what < 0.84) {
    const [sx, sy, s] = at(x, q),
      u = view.LANE * s * 0.13,
      flat = at(0, q)[1] - at(0, q + 0.12)[1];
    c.fillStyle = '#5a4658';
    c.strokeStyle = CRACK;
    c.lineWidth = 1.6 * s;
    c.beginPath();
    c.ellipse(sx, sy, u, flat, 0, 0, 7);
    c.fill();
    c.stroke();
    c.beginPath();
    c.ellipse(sx, sy, u * 0.68, flat * 0.68, 0, 0, 7);
    c.stroke();
  }
}
