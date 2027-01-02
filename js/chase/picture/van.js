// The van of the rival band, between you and the eye: you look over its roof, so its nose comes up from the lower edge as it gains.
// s.gap: how far ahead of it you are (js/chase/van.js). When it has you, you lie on its bonnet. s.calm: it is not there yet.

import {calm} from '../../state.js';
import {drawRider} from './rider.js';
import {stamp} from './sprites.js';
import {c, at, view} from './view.js';

const WIDE = 0.95, // lanes: 100 units of its drawing
  FAR = 5;

// what its lamps throw on the road, in two tones. Its nose is at 0, 0
function light() {
  for (const s of [-1, 1])
    for (const [end, wide, fill] of [
      [54, 21, 'rgb(255 224 130 / .16)'],
      [36, 13, 'rgb(255 224 130 / .22)'],
    ]) {
      // prettier-ignore
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(s * 35 - 5, 2);
      c.lineTo(s * 38 - wide, -end);
      c.ellipse(s * 38, -end, wide, wide * 0.32, 0, Math.PI, 0);
      c.lineTo(s * 35 + 5, 2);
      c.fill();
    }
}
export function van(s, dt) {
  if (s.gap === undefined) return;
  if (s.calm) return void (s.van = {gap: FAR, x: s.x}); // it will come from behind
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
  light();
  stamp('van', 0, 0, 100 / WIDE);
  c.restore();
  if (!caught) return;
  const lies = Math.min(1, s.fell / 0.5);
  drawRider({...s, x: v.x - 0.3 * lies, lane: v.x + 1 - 0.3 * lies, jump: 0.1 * lies});
}
