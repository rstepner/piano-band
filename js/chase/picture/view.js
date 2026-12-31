// The canvas of the road, and how to draw on it: from the road to the screen, and a few shapes with a plum line round them.
// Nothing here knows of a run, so another game can use the same road: fit() its own canvas, then paint() with the layers it wants (layers.js).

export const PLUM = '#35102e',
  CREAM = '#fff6ea',
  YELLOW = '#ffd05a',
  PINK = '#f2577f';

export let c = null; // the pen
// W, H: the size in pixels. HY: how far down the sky ends. LANE: how wide a lane is where the rider is. dots: how many the screen has in a pixel
export const view = {W: 0, H: 0, HY: 0, LANE: 0, dots: 1};
// draw on this canvas from now on, w by h pixels
export function fit(canvas, w, h) {
  const k = Math.min(2, devicePixelRatio || 1);
  canvas.width = w * k;
  canvas.height = h * k;
  c = canvas.getContext('2d');
  c.setTransform(k, 0, 0, k, 0, 0);
  Object.assign(view, {W: w, H: h, HY: h * 0.42, LANE: Math.min(w * 0.26, h * 0.62), dots: k});
}

// From the road to the screen: [x, y, how large things are there]. x: lanes from the middle, z: beats ahead. Behind -0.6 there is nothing to see.
export function at(x, z) {
  const {W, H, HY, LANE} = view,
    s = 1 / (1 + Math.max(-0.6, z) * 0.6);
  return [W / 2 + x * LANE * s, HY + (H * 0.93 - HY) * s, s];
}
export function poly(pts, fill, line) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (!line) return;
  c.strokeStyle = PLUM;
  c.lineWidth = line;
  c.lineJoin = 'round';
  c.stroke();
}
// a flat piece of the ground, from x0 to x1 and from z0 to z1
export function strip(x0, x1, z0, z1, fill) {
  if (z1 <= -0.6) return;
  poly([at(x0, z1), at(x1, z1), at(x1, z0), at(x0, z0)], fill);
}
// a point so many lanes over the road
export function over(x, z, high) {
  const [X, Y, s] = at(x, z);
  return [X, Y - high * view.LANE * s];
}
// chance that is the same each time for the same whole number: what stands at a beat of the road stays there
export function seeded(n) {
  let a = (n * 2654435761) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// draw on something else for a moment
export function onto(pen, draw) {
  const was = c;
  c = pen;
  draw();
  c = was;
}
// a thing that stands on the road, so many lanes wide: draw() works in a box 100 wide, with its foot in the middle at 0, 0
export function stand(x, z, wide, draw) {
  const [sx, sy, s] = at(x, z),
    k = (view.LANE * s * wide) / 100;
  c.save();
  c.translate(sx, sy);
  c.scale(k, k);
  c.lineWidth = 4;
  c.strokeStyle = PLUM;
  c.lineJoin = c.lineCap = 'round';
  draw();
  c.restore();
}
export function box(x, y, w, h, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.rect(x, y, w, h);
  c.fill();
  c.stroke();
}
export function disc(x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
  c.stroke();
}
