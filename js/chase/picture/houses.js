// What stands beside the road: houses, gardens with trees, street lamps, a bus stop. All of it goes by the number of the beat, so the same things stand there in every picture.

import {airAt, put as place} from './sprites.js';
import {seeded} from './view.js';

// a little air lies before all of it, so that it stands behind what is on the road
const put = (name, x, z, more) => place(name, x, z, {air: Math.min(0.5, 0.1 + airAt(z)), ...more}),
  HOUSES = ['cottage', 'tall', 'shop', 'brick'],
  LONG = 13; // beats: further off nothing is seen
// a house or a garden on this side, from this beat to the next but one. n: which one it is along the road
function plot(n, side, z) {
  const r = seeded(n * 2 + (side > 0 ? 1 : 0)),
    mirror = side > 0,
    many = r();
  if (r() < 0.7) put(r() < 0.5 ? 'tree' : 'poplar', side * (4.7 + r()), z + 0.9, {mirror, size: 1.15});
  // one after the other, now and then with one left out: two neighbours are never the same
  const house = HOUSES[(((n + (side > 0 ? 2 : 0)) % 4) + 4) % 4];
  if (many < 0.74) return put(house, side * 2.32, z, {mirror});
  put('tree', side * 3.7, z + 0.7, {mirror: !mirror});
  put(r() < 0.5 ? 'poplar' : 'tree', side * 2.75, z + 0.35, {mirror});
  const what = r();
  if (what < 0.4) put('stop', side * 2.5, z, {mirror});
  else put('hedge', side * 3, z, {mirror});
  if (what > 0.7) put('signpost', side * 2.25, z, {mirror});
}
// what stands on the pavement
function street(b, side, z) {
  if ((b + (side > 0 ? 3 : 0)) % 6 === 0) return put('lamp', side * 1.86, z, {mirror: side > 0});
  const r = seeded(b * 2 + 7777 + side)();
  if (r < 0.07) put('letters', side * 1.94, z, {mirror: side > 0});
}
export function houses(s) {
  const d = s.d ?? s.p;
  for (let k = LONG; k >= -1; k--) {
    const b = Math.floor(d) + k,
      z = b - d;
    if (z < -0.6) continue;
    for (const side of [-1, 1]) {
      const first = side < 0 ? 0 : 1; // the two sides take turns
      if ((((b - first) % 2) + 2) % 2 === 0) plot((b - first) / 2, side, z);
      street(b, side, z);
    }
  }
}
