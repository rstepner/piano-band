// Pieces that fly through the air: of a wall, of whatever you ran into. Only for the eye, so their chance is not the one of the route.

import {calm} from '../../state.js';
import {c, PLUM, at, view} from './view.js';

const EDGE = [[-1, -0.35], [-0.3, -0.62], [0.75, -0.5], [1, 0.2], [0.35, 0.6], [-0.8, 0.46]]; // prettier-ignore
// n pieces in these colours. s: the run. x: lanes from the middle, wide: pixels they start in
export function burst(s, colors, n, {x = s.lane - 1, wide = 90} = {}) {
  const [px, py] = at(x, 0.2);
  for (let i = 0; i < (calm ? 8 : n); i++)
    s.bits.push({
      x: px + (Math.random() - 0.5) * wide,
      y: py - Math.random() * view.H * 0.3,
      vx: (Math.random() - 0.5) * 700,
      vy: -Math.random() * 520,
      a: Math.random() * 6,
      r: 5 + Math.random() ** 2 * 17,
      color: colors[i % colors.length],
      life: 1,
    });
}
export function bits(s, dt) {
  if (!s.bits) return;
  s.bits = s.bits.filter(b => (b.life -= dt * 1.1) > 0);
  c.lineJoin = 'round';
  c.strokeStyle = PLUM;
  c.lineWidth = 1.4;
  for (const b of s.bits) {
    b.vy += 1500 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.a += dt * 8;
    c.save();
    c.translate(b.x, b.y);
    c.rotate(b.a);
    c.globalAlpha = Math.min(1, b.life * 4);
    c.beginPath();
    EDGE.forEach(([x, y], i) => (i ? c.lineTo(x * b.r, y * b.r) : c.moveTo(x * b.r, y * b.r)));
    c.closePath();
    c.fillStyle = b.color;
    c.fill();
    c.stroke();
    // its lower side is in the shade
    c.beginPath();
    EDGE.slice(2).forEach(([x, y], i) => (i ? c.lineTo(x * b.r, y * b.r) : c.moveTo(x * b.r, y * b.r)));
    c.fillStyle = 'rgb(53 16 46 / .22)';
    c.fill();
    c.restore();
  }
}
