// The drawn things of the chase, art/chase/<name>.webp: made by drawing/chase.mjs, and parts.js says how large each one is.
// They are fetched once, and nothing waits for them. Until one is there it is not drawn, or is a plain shape if it stands in your way.

import {PARTS} from './parts.js';
import {at, c, view} from './view.js';

const HAZE = '#a9d8d6', // the air between you and what is far away
  STEP = 0.1,
  pics = {}; // of each name: the picture, and the same at a half and a quarter of the size, so that small ones stay calm. Each is a list: more and more air lies over the later ones
let asked = false,
  left = 0,
  then = null;

const canvas = (w, h) => Object.assign(document.createElement('canvas'), {width: Math.ceil(w), height: Math.ceil(h)});
function smaller(from, k) {
  const to = canvas(from.width * k, from.height * k);
  to.getContext('2d').drawImage(from, 0, 0, to.width, to.height);
  return to;
}
function keep(name, img) {
  const full = smaller(img, 1),
    half = smaller(full, 0.5);
  pics[name] = [[full], [half], [smaller(half, 0.5)]];
}
// the same one with n steps of air before it, made when it is first asked for
function paler(list, n) {
  if (list[n]) return list[n];
  const to = smaller(list[0], 1),
    pen = to.getContext('2d');
  pen.globalCompositeOperation = 'source-atop';
  pen.globalAlpha = n * STEP;
  pen.fillStyle = HAZE;
  pen.fillRect(0, 0, to.width, to.height);
  return (list[n] = to);
}
// fetch them all. ready(): the last one is there
export function fetchAll(ready) {
  then = ready || then;
  if (asked) return;
  asked = true;
  const names = Object.keys(PARTS);
  left = names.length;
  for (const name of names) {
    const img = new Image(),
      done = () => --left || then?.();
    img.onload = () => {
      keep(name, img);
      done();
    };
    img.onerror = done;
    img.src = `art/chase/${name}.webp`;
  }
}
export const missing = () => !asked || left > 0;

// a picture at x, y on the screen, k pixels a lane. air: how much of it lies before the picture, 0 to 1
export function stamp(name, x, y, k, air = 0) {
  const pic = pics[name];
  if (!pic) return;
  const [px, py, w, h] = PARTS[name],
    dots = (w * k * view.dots) / pic[0][0].width,
    size = pic[dots > 0.55 ? 0 : dots > 0.28 ? 1 : 2];
  c.drawImage(paler(size, Math.round(air / STEP)), x + px * k, y + py * k, w * k, h * k);
}
export const airAt = z => Math.max(0, Math.min(0.5, (z - 1.5) * 0.055));
// a thing on the road, by its foot. x: lanes from the middle, z: beats ahead. mirror: turned round. high: lanes over the ground. plain: the colour of the shape that stands there while the picture is missing
export function put(name, x, z, {mirror = false, high = 0, air = airAt(z), size = 1, plain} = {}) {
  const [sx, sy, s] = at(x, z),
    k = view.LANE * s * size,
    [px, py, w, h] = PARTS[name],
    from = mirror ? sx - (px + w) * k : sx + px * k;
  if (from > view.W + 30 || from + w * k < -30) return;
  const y = sy - high * view.LANE * s;
  if (!pics[name]) {
    if (!plain) return;
    c.fillStyle = plain;
    return c.fillRect(from, y + py * k, w * k, h * k);
  }
  if (!mirror) return stamp(name, sx, y, k, air);
  c.save();
  c.translate(sx, 0);
  c.scale(-1, 1);
  stamp(name, 0, y, k, air);
  c.restore();
}
// the shadow on the road under a thing so many lanes wide
export function shadow(x, z, wide) {
  const [sx, sy, s] = at(x, z),
    r = (view.LANE * s * wide) / 2,
    deep = Math.min(r * 0.2, view.LANE * s * 0.08);
  c.fillStyle = 'rgb(43 12 34 / .32)';
  c.beginPath();
  c.ellipse(sx + r * 0.06, sy + deep * 0.1, r * 1.12, deep, 0, 0, 7);
  c.fill();
}

// they are on their way before the chase is opened, when the page has nothing better to do
globalThis.window?.addEventListener?.('load', () => setTimeout(fetchAll, 2500), {once: true});
