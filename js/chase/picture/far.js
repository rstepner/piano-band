// What lies at the end of the road: the sky, the sun, two clouds and the hills. They move a little against each other when the rider changes lanes.

import {PARTS} from './parts.js';
import {stamp} from './sprites.js';
import {c, view} from './view.js';

const SKY = '#8fd0e6',
  MEADOW = '#79b76f'; // as in the lower edge of the hills
export function far({x = 0}, d) {
  const {W, H, HY} = view,
    k = Math.max((W * 1.08) / PARTS.hills[2], H / 900),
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
