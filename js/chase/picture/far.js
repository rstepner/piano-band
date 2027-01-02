// What lies at the end of the road: the sky, the sun, two clouds and the hills. They move a little against each other when the rider changes lanes.

import {calm} from '../../state.js';
import {PARTS} from './parts.js';
import {stamp} from './sprites.js';
import {placeName} from '../story.js';
import {c, CREAM, PLUM, view} from './view.js';

const SKY = '#8fd0e6',
  MEADOW = '#79b76f'; // as in the lower edge of the hills
const size = () => Math.max((view.W * 1.08) / PARTS.hills[2], view.H / 900);
export function far({x = 0}, d) {
  const {W, HY} = view,
    k = size(),
    side = much => W / 2 - x * much * k,
    drift = (from, speed, way) => ((((from + d * speed) % way) + way) % way) - way / 2; // they come back on the other side
  c.fillStyle = SKY;
  c.fillRect(-30, -30, W + 60, HY + 60);
  stamp('sun', side(3) + 70 * k, HY - 66 * k, k * 0.9);
  stamp('cloud1', side(4) + drift(W * 0.24, -0.3, W * 1.6), HY - 100 * k, k * 1.1);
  stamp('cloud2', side(4) + drift(W * 1.12, -0.2, W * 1.6), HY - 84 * k, k * 0.9);
  c.fillStyle = MEADOW;
  c.fillRect(-30, HY, W + 60, 10);
  stamp('hills', side(6), HY + 1, k);
  stamp('woods', side(14), HY + 3, k);
}
// Where the street ends: the name of the place you are on the way to, on a board with two posts.
// It is a layer of its own, over the houses, or they would hide the name once it is large.
// secs, near: of a run with an end (../run.js). It grows to twice its size while you come near. Without motion it is large all the time
export function board({x: lane = 0, secs, near = 0}) {
  const {W, H, HY} = view,
    x = W / 2 - lane * 14 * size(),
    once = Math.max(13, Math.min(H * 0.036, W * 0.05)),
    high = once * (1 + (calm ? +!!secs : near)),
    name = placeName();
  c.save();
  c.font = `800 ${high}px Figtree, system-ui, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = 2;
  c.strokeStyle = PLUM;
  const wide = c.measureText(name).width + high * 1.2,
    // on a wide screen the signs to play hang right over it, so there it grows down over the street
    top = HY - (W > H ? once : high) * 1.5,
    foot = Math.max(HY + 3, top + high * 1.7);
  c.fillStyle = PLUM;
  for (const s of [-1, 1]) c.fillRect(x + (s * wide) / 3 - 1.5, top, 3, foot - top);
  c.fillStyle = CREAM;
  c.beginPath();
  c.roundRect(x - wide / 2, top, wide, high * 1.45, high * 0.3);
  c.fill();
  c.stroke();
  c.fillStyle = PLUM;
  c.fillText(name, x, top + high * 0.78);
  c.restore();
}
