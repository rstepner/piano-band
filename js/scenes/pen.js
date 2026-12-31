// The pen of the pictures. What the scenes draw looks like the pictures in art/, as drawing/lib.mjs makes them: an edge wanders, the weight of its line
// swells and thins, and the colour is printed a little beside the line. In units of the drawings.
export const OFF = [-1.3, -0.9],
  LINE = 1.2;
const wave = t => 0.5 + 0.28 * Math.sin(t) + 0.22 * Math.sin(2.31 * t + 1.7);
const warp = ([x, y]) => [
  x +
    0.55 * Math.sin(0.11 * y + 1.3) +
    0.4 * Math.sin(0.067 * x + 0.05 * y + 4) +
    0.22 * Math.sin(0.33 * y + 0.19 * x + 2),
  y +
    0.5 * Math.sin(0.093 * x + 0.7) +
    0.4 * Math.sin(0.061 * y - 0.045 * x + 2.2) +
    0.22 * Math.sin(0.29 * x - 0.23 * y + 5),
];
// The points round a cloud, rx by ry, its middle at 0 0. No bump is as long as the next, and without bumps it is a pebble.
// nth: every shape wanders in its own way
export function cloud(rx, ry, bumps, nth = 0) {
  const n = Math.ceil(24 + (rx + ry) * 1.4),
    flat = (rx - ry) / (rx + ry) / 2; // a bump is as long on the flat sides as on the ends
  return Array.from({length: n}, (_, i) => {
    const t = (i / n) * 2 * Math.PI,
      [c, s] = [Math.cos(t), Math.sin(t)],
      along = t - flat * Math.sin(2 * t) + 0.12 * Math.sin(3 * t + nth),
      dent = bumps && (ry * 0.13 * (1 - Math.abs(Math.sin((bumps / 2) * along)))) / Math.hypot(c / rx, s / ry),
      // squarer than an ellipse
      [x, y] = warp([
        Math.sign(c) * Math.abs(c) ** 0.8 * rx - (dent * c) / rx + nth * 40,
        Math.sign(s) * Math.abs(s) ** 0.8 * ry - (dent * s) / ry + nth * 25,
      ]);
    return [x - nth * 40, y - nth * 25];
  });
}
export const outline = p => `M${p.map(q => q.map(v => v.toFixed(2)).join(' ')).join('L')}Z`;
// a shape as it is printed: the colour, and the line beside it. fill: the colour, cream if left out
export function printed(p, nth = 0, fill = '') {
  const n = p.length,
    [L, R] = [[], []];
  let far = 0;
  p.forEach(([x, y], i) => {
    const [ax, ay] = p[(i + n - 1) % n],
      [bx, by] = p[(i + 1) % n],
      half = (LINE * (0.62 + 0.8 * wave(far / 7.5 + nth * 1.7))) / 2 / Math.hypot(bx - ax, by - ay),
      [u, v] = [(by - ay) * half, (bx - ax) * half];
    L.push([x - u, y + v]);
    R.push([x + u, y - v]);
    far += Math.hypot(bx - x, by - y);
  });
  return `<path class="w-fill"${fill && ` style="fill:${fill}"`} transform="translate(${OFF})" d="${outline(p)}"/><path class="w-line" d="${outline(L)}${outline(R.reverse())}"/>`;
}
// a drawing on the screen: its middle, half its size in units, and the pixels in a unit
export const drawn = (cls, x, y, hw, hh, px, art) =>
  `<svg class="${cls}" viewBox="${[-hw, -hh, 2 * hw, 2 * hh]}" style="left:${x - hw * px}px;top:${y - hh * px}px;width:${2 * hw * px}px;height:${2 * hh * px}px">${art}</svg>`;

// ---------- props ----------
// points close enough together for the line to wander
const dense = pts =>
  pts.flatMap(([x, y], i) => {
    const [u, v] = pts[(i + 1) % pts.length],
      n = Math.max(1, Math.round(Math.hypot(u - x, v - y) / 5));
    return Array.from({length: n}, (_, k) => [x + ((u - x) * k) / n, y + ((v - y) * k) / n]);
  });
// a flat thing with corners, and a round one
export const shape = (fill, ...pts) => printed(dense(pts).map(warp), pts[0][0] / 9, fill);
export const box = (fill, x, y, w, h) => shape(fill, [x, y], [x + w, y], [x + w, y + h], [x, y + h]);
export const disc = (fill, x, y, rx, ry = rx) =>
  printed(
    cloud(rx, ry, 0).map(([u, v]) => [u + x, v + y]),
    x / 9,
    fill,
  );
// a line, or a bent one: d is the path
export const line = (d, width = 1.4, colour = '#35102e') =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
// words on a sign, x: their middle, y: the line they stand on
export const words = (text, x, y, size, fill = '#35102e') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${fill}">${text}</text>`;
