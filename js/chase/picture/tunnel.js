// The tunnel of the ear (kinds/tunnel.js): the hill with its mouth, and its walls, stand on the road like any obstacle (walls()). The dark and the lamps lie over all of it (tunnel()).
// The obstacle says where: mouth, the beat it begins on, and beat, where it ends. out: the lane is found, and light comes in at the end.

import {calm} from '../../state.js';
import {c, CREAM, PLUM, YELLOW, at, poly, view} from './view.js';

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
  c.restore();
  c.beginPath();
  arch(end);
  c.fillStyle = `rgb(${DARK} / ${1 - lit(it, end)})`;
  c.fill();
  c.fillStyle = `rgb(${DARK} / ${1 - inside(z)})`; // from outside nothing is seen of all this
  c.fillRect(-30, -30, W + 60, H + 60);
  c.restore();
}
// the hill it goes through, z beats ahead
function hill(z) {
  const {W, HY, LANE} = view,
    [, y, s] = at(0, z);
  c.save();
  c.lineJoin = 'round';
  c.strokeStyle = PLUM;
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(W / 2, y, 2.9 * LANE * s, y - HY + high() * 1.6 * s, 0, Math.PI, 0);
  c.closePath();
  arch(z);
  c.closePath();
  c.fillStyle = '#2f7a5b';
  c.fill('evenodd');
  c.stroke();
  // the stones round it
  c.beginPath();
  arch(z, 1.12);
  c.closePath();
  arch(z);
  c.closePath();
  c.fillStyle = '#b8a6b4';
  c.fill('evenodd');
  c.stroke();
  c.restore();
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
        g = c.createRadialGradient(x, y, r, x, y, r * 6);
      g.addColorStop(0, 'rgb(255 208 90 / .5)');
      g.addColorStop(1, 'rgb(255 208 90 / 0)');
      c.fillStyle = g;
      c.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
      c.fillStyle = YELLOW;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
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
