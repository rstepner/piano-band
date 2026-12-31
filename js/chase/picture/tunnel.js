// The tunnel of the ear (kinds/tunnel.js): the hill with its mouth, and its walls, stand on the road like any obstacle (walls()). The dark and the lamps lie over all of it (tunnel()).
// The obstacle says where: mouth, the beat it begins on, and beat, where it ends. out: the lane is found, and light comes in at the end.

import {calm} from '../../state.js';
import {airAt, put} from './sprites.js';
import {c, CREAM, PLUM, YELLOW, at, over, poly, strip, view} from './view.js';

const WIDE = 1.75, // lanes from the middle to its wall
  DARK = '24 8 22',
  NEAR = 0.6; // beats behind you, where nothing is seen any more

// how high it is, where you are, from the end of the road up
const high = () => Math.max(view.LANE * 1.2, view.H * 0.26);
// its round shape z beats ahead, a little larger with more
function arch(z, more = 1) {
  const {W, HY, LANE} = view,
    [, y, s] = at(0, z),
    w = WIDE * LANE * s * more,
    top = high() * s * more,
    side = HY - top * 0.3;
  c.moveTo(W / 2 - w, y);
  c.lineTo(W / 2 - w, side);
  c.ellipse(W / 2, side, w, top * 0.7, 0, Math.PI, 0);
  c.lineTo(W / 2 + w, y);
}
const all = () => c.rect(-30, -30, view.W + 60, view.H + 60);
const inside = z => Math.min(1, Math.max(0, -z / NEAR)); // 0 at the mouth, 1 when you are in
// how much light comes in at the end: on the last beat you see the way out in any case
const lit = ({light = 0}, end) => Math.max(light, Math.min(1, 1 - end / 1.2));

// what is behind the rider. s: the run
export function walls(it, s) {
  const z = it.mouth - s.p,
    end = it.beat - s.p,
    {W, H, HY} = view;
  if (end <= -NEAR) return;
  if (z > -NEAR) hill(z);
  c.save();
  if (z > -NEAR) {
    c.beginPath();
    arch(z);
    c.clip();
  }
  c.save();
  c.beginPath();
  all();
  arch(end);
  c.clip('evenodd');
  for (const side of [-1, 1]) {
    const edge = side < 0 ? -30 : W + 30;
    poly([at(side * 1.65, 60), at(side * 1.65, -NEAR), [edge, H + 30], [edge, -30], [W / 2, -30], [W / 2, HY]], '#4a2f48'); // prettier-ignore
  }
  inner(Math.max(-NEAR, z), end);
  c.restore();
  c.beginPath();
  arch(end);
  c.fillStyle = `rgb(${DARK} / ${1 - lit(it, end)})`;
  c.fill();
  c.fillStyle = `rgb(${DARK} / ${1 - inside(z)})`; // from outside nothing is seen of all this
  c.fillRect(-30, -30, W + 60, H + 60);
  c.restore();
}
// what is on its walls from one beat to another: a band of tiles, and a kerb along the road
function inner(from, to) {
  for (const side of [-1, 1]) {
    const x = side * 1.72,
      band = (low, high, fill) => poly([over(x, from, low), over(x, to, low), over(x, to, high), over(x, from, high)], fill); // prettier-ignore
    band(0.3, 0.62, '#6b4a63');
    band(0.4, 0.46, '#c4853c');
    strip(side * 1.6, side * 1.75, from, to, '#8d7484');
  }
}
// the hill it goes through, z beats ahead
function hill(z) {
  const {W, HY, LANE} = view,
    [, y, s] = at(0, z),
    top = y - HY + high() * 1.62 * s,
    // a round back, wide k times the hill, with its middle a little to one side
    back = (k, tall, dx) => {
      c.beginPath();
      c.ellipse(W / 2 + dx * LANE * s, y, 3.5 * k * LANE * s, top * tall, 0, Math.PI, 0);
    };
  // trees behind it
  for (const [name, x, up] of [
    ['tree', -2.1, 0.74],
    ['poplar', -1.2, 0.95],
    ['tree', 1.5, 0.9],
    ['poplar', 2.4, 0.66],
  ])
    // prettier-ignore
    put(name, x, z, {high: (top * up) / (LANE * s) - 0.12, size: 0.62, air: airAt(z)});
  c.save();
  // the mouth is left out
  c.beginPath();
  all();
  arch(z);
  c.clip('evenodd');
  c.lineJoin = 'round';
  c.strokeStyle = PLUM;
  c.lineWidth = 0.8 + 1.6 * s;
  back(1, 1, 0);
  c.fillStyle = '#4f9f74';
  c.fill();
  c.stroke();
  c.save();
  c.clip();
  // the side in the sun
  c.beginPath();
  c.ellipse(W / 2 - 1.6 * LANE * s, y - top * 0.62, 2.3 * LANE * s, top * 0.62, -0.3, 0, 7);
  c.fillStyle = '#6bb47f';
  c.fill();
  c.strokeStyle = '#2f6a4c';
  c.lineWidth = 0.6 + 0.8 * s;
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const tx = W / 2 + (i % 2 ? 1 : -1) * (0.3 + ((i * 0.37) % 2.7)) * LANE * s,
      ty = y - top * (0.12 + ((i * 0.29) % 0.8)),
      u = LANE * s * 0.05;
    c.moveTo(tx - u, ty);
    c.lineTo(tx - u * 0.4, ty - u * 1.8);
    c.lineTo(tx, ty);
    c.lineTo(tx + u * 0.7, ty - u * 2.2);
    c.lineTo(tx + u, ty);
  }
  c.stroke();
  c.restore();
  stones(z, y, s);
  c.restore();
}
// the stones round its mouth, the one in the middle larger
function stones(z, y, s) {
  const {W, HY, LANE} = view,
    w = WIDE * LANE * s,
    tall = high() * s,
    side = HY - tall * 0.3,
    N = 13,
    turn = i => Math.PI * (1 + i / N),
    p = (a, k) => [W / 2 + Math.cos(a) * w * k, side + Math.sin(a) * tall * 0.7 * k],
    line = Math.max(0.8, 2 * s);
  for (let i = 0; i < N; i++) {
    const key = i === (N - 1) / 2,
      [a, b, far] = [turn(i), turn(i + 1), key ? 1.24 : 1.14];
    poly([p(a, 0.99), p((a + b) / 2, 1), p(b, 0.99), p(b, far), p((a + b) / 2, far + 0.01), p(a, far)], key ? '#ffecc2' : i % 2 ? '#d8c4b4' : '#c4ada6', line); // prettier-ignore
  }
  const rows = 4;
  for (const k of [-1, 1])
    for (let i = 0; i < rows; i++) {
      const [y0, y1] = [i, i + 1].map(r => side + ((y - side) * r) / rows),
        x = W / 2 + k * w,
        more = k * w * (i % 2 ? 0.14 : 0.18);
      poly([[x, y0], [x + more, y0], [x + more, y1], [x, y1]], i % 2 ? '#c4ada6' : '#d8c4b4', line); // prettier-ignore
    }
}

// The dark, with a little light round the rider. deep: from 0 to 1
function shade(deep, x) {
  const {W, H, LANE} = view,
    [sx, sy] = at(x, 0),
    g = c.createRadialGradient(sx, sy - LANE * 0.3, LANE * 0.3, sx, sy - LANE * 0.3, LANE * 1.05);
  g.addColorStop(0, `rgb(${DARK} / ${0.25 * deep})`);
  g.addColorStop(1, `rgb(${DARK} / ${deep})`);
  c.fillStyle = g;
  c.fillRect(-30, -30, W + 60, H + 60);
}
// the light round a lamp, made once
let glow = null;
function makeGlow() {
  const pen = document.createElement('canvas').getContext('2d');
  pen.canvas.width = pen.canvas.height = 96;
  const g = pen.createRadialGradient(48, 48, 8, 48, 48, 48);
  g.addColorStop(0, 'rgb(255 208 90 / .5)');
  g.addColorStop(1, 'rgb(255 208 90 / 0)');
  pen.fillStyle = g;
  pen.fillRect(0, 0, 96, 96);
  return pen.canvas;
}
// lamps on both walls, one every two beats, and the arch they hang on
function lamps(p, end, deep) {
  const {W, HY, LANE} = view;
  c.globalAlpha = deep;
  for (let k = 7; k >= 0; k--) {
    const z = (Math.floor(p / 2) + k) * 2 - p;
    if (z < -NEAR || z > end) continue;
    const s = at(0, z)[2],
      r = LANE * 0.07 * s,
      y = HY - high() * 0.3 * s;
    c.strokeStyle = 'rgb(255 246 234 / .14)';
    c.lineWidth = LANE * 0.05 * s;
    c.beginPath();
    arch(z);
    c.stroke();
    for (const side of [-1, 1]) {
      const x = W / 2 + side * (WIDE - 0.08) * LANE * s,
        cage = r * 0.55;
      c.drawImage((glow ??= makeGlow()), x - r * 6, y - r * 6, r * 12, r * 12);
      c.strokeStyle = PLUM;
      c.lineWidth = 0.6 + 1.2 * s;
      c.fillStyle = '#c4853c';
      c.fillRect(x - cage, y - r * 1.7, cage * 2, r * 0.8);
      c.fillStyle = YELLOW;
      c.beginPath();
      c.ellipse(x, y, r * 0.85, r * 1.1, 0, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = CREAM;
      c.fillRect(x - r * 0.4, y - r * 0.5, r * 0.3, r * 0.6);
    }
  }
  c.globalAlpha = 1;
}
export function tunnel(s, dt) {
  const {it, p, x = 0} = s;
  if (it?.mouth === undefined || p <= it.mouth) return;
  const {W, H} = view,
    deep = inside(it.mouth - p),
    end = it.beat - p;
  it.light = Math.min(1, (it.light || 0) + (it.out ? dt * 1.5 : 0));
  const day = lit(it, end);
  // dark, but for the way out
  c.save();
  c.beginPath();
  all();
  arch(end);
  c.clip('evenodd');
  shade(deep, x);
  if (!calm) lamps(p, end, deep);
  c.restore();
  c.save();
  c.beginPath();
  arch(end);
  c.clip();
  shade(deep * (1 - day), x);
  c.restore();
  if (!day) return;
  // the light falls in
  const [, y, k] = at(0, end),
    r = WIDE * view.LANE * k,
    g = c.createRadialGradient(W / 2, y - r * 0.6, r * 0.5, W / 2, y - r * 0.6, r * 2.4);
  g.addColorStop(0, 'rgb(255 246 234 / .22)');
  g.addColorStop(1, 'rgb(255 246 234 / 0)');
  c.save();
  c.globalAlpha = deep * day * Math.min(1, Math.max(0, end / 1.5));
  c.fillStyle = g;
  c.fillRect(-30, -30, W + 60, H + 60);
  c.strokeStyle = CREAM;
  c.lineWidth = 4 * k + 1;
  c.beginPath();
  arch(end);
  c.stroke();
  c.restore();
}
