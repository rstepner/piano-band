// Lines of speed at the edges, for a moment, when you played right on the beat. s.boost goes from 1 to 0.

import {calm} from '../../state.js';
import {CREAM, c, poly, view} from './view.js';

const LINES = 28;
export function boost({boost: left}) {
  if (!left) return;
  const {W, H, HY} = view;
  c.globalAlpha = Math.min(1, left * 1.4) * 0.85;
  for (let i = 0; i < LINES; i++) {
    const a = ((i + 0.5 * (i % 3)) / LINES) * 2 * Math.PI,
      from = 0.72 + 0.12 * (i % 3) + (calm ? 0 : 0.4 * (1 - left)), // they fly outwards
      ray = (r, side) => [W / 2 + (Math.cos(a + side) * r * W) / 2, HY + Math.sin(a + side) * r * (H - HY)];
    poly([ray(from, 0), ray(1.5, 0.035), ray(1.5, -0.035)], CREAM);
  }
  c.globalAlpha = 1;
}
