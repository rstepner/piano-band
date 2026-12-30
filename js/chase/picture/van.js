// The van of the rival band, between you and the eye: you look over its roof, so its nose comes up from the lower edge as it gains.
// s.gap: how far ahead of it you are (js/chase/van.js). When it has you, you lie on its bonnet.

import {calm} from '../../state.js';
import {drawRider} from './rider.js';
import {c, CREAM, PLUM, YELLOW, at, box, disc, poly, view} from './view.js';

const BODY = '#4f3f94', // violet: your own band's van is pink
  ROOF = '#cfc3ec',
  GLASS = '#26315e',
  WIDE = 0.95, // lanes
  FAR = 5;

// its nose at 0, 0, and the rest of it below. It is wider where it is nearer
function drawVan() {
  for (const s of [-1, 1]) {
    // the light of a lamp on the road
    const light = c.createLinearGradient(0, 0, 0, -48);
    light.addColorStop(0, 'rgb(255 224 130 / .75)');
    light.addColorStop(1, 'rgb(255 224 130 / 0)');
    poly([[s * 25, 0], [s * 43, 0], [s * 58, -48], [s * 12, -48]], light); // prettier-ignore
    disc(s * 34, 1, 9, YELLOW);
  }
  box(-49, 1, 98, 9, PLUM);
  poly([[-44, 3], [44, 3], [53, 34], [-53, 34]], BODY, 4); // prettier-ignore
  poly([[5, 7], [-10, 21], [-1, 21], [-6, 31], [11, 17], [2, 17]], CREAM, 2); // prettier-ignore
  for (const s of [-1, 1]) box(s * 63 - 7, 36, 14, 10, BODY); // the mirrors
  poly([[-53, 34], [53, 34], [59, 60], [-59, 60]], GLASS, 4); // prettier-ignore
  poly([[-36, 38], [-27, 38], [-36, 56], [-45, 56]], '#6f7fb8'); // prettier-ignore
  poly([[-59, 60], [59, 60], [84, 160], [-84, 160]], ROOF, 4); // prettier-ignore
  box(-44, 76, 40, 30, '#c4823c');
  disc(28, 94, 20, '#d9482b');
  disc(28, 94, 14, CREAM);
}
export function van(s, dt) {
  if (s.gap === undefined) return;
  const {H, LANE} = view,
    caught = s.fell !== undefined,
    k = (LANE * WIDE) / 100,
    low = (H * 0.07) / k + 8, // here it is out of sight
    v = (s.van ??= {gap: s.gap, x: s.x}), // where it is in the picture: it takes a moment to get there
    ease = (from, to, speed) => from + (to - from) * Math.min(1, dt * speed);
  v.gap = ease(v.gap, s.gap, caught ? 9 : 3);
  v.x = ease(v.x, s.x, caught ? 9 : 4);
  const [x, y] = at(v.x, 0),
    bob = calm || caught ? 0 : Math.sin(s.p * 2 * Math.PI) * 0.8;
  c.save();
  c.translate(x, y + k * (low - (1 - v.gap / FAR) * (low + 46) + bob));
  c.scale(k, k);
  c.lineWidth = 4;
  c.strokeStyle = PLUM;
  c.lineJoin = c.lineCap = 'round';
  drawVan();
  c.restore();
  if (!caught) return;
  const lies = Math.min(1, s.fell / 0.5);
  drawRider({...s, x: v.x - 0.3 * lies, lane: v.x + 1 - 0.3 * lies, jump: 0.1 * lies});
}
