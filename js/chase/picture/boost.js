// Lines of speed at the edges, for a moment, when you played right on the beat. s.boost goes from 1 to 0.

import {calm} from '../../state.js';
import {CREAM, YELLOW, c, view} from './view.js';

const LINES = 34;
export function boost({boost: left}) {
  if (!left) return;
  const {W, H, HY} = view;
  c.globalAlpha = Math.min(1, left * 1.4) * 0.9;
  for (const [color, part] of [
    [CREAM, 0],
    [YELLOW, 1],
  ]) {
    // prettier-ignore
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < LINES; i++) {
      if ((i % 4 === 3) !== !!part) continue;
      const a = ((i + 0.5 * (i % 3)) / LINES) * 2 * Math.PI,
        from = 0.76 + 0.13 * (i % 3) + (calm ? 0 : 0.4 * (1 - left)), // they fly outwards
        thin = 0.008 + 0.007 * (i % 3),
        ray = (r, side) => [W / 2 + (Math.cos(a + side) * r * W) / 2, HY + Math.sin(a + side) * r * (H - HY)];
      c.moveTo(...ray(from, 0));
      c.lineTo(...ray(1.2, thin));
      c.lineTo(...ray(1.6, 0));
      c.lineTo(...ray(1.2, -thin));
    }
    c.fill();
  }
  c.globalAlpha = 1;
}
