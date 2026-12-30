// The things of the chase, each a picture of its own: node chase.mjs <thing> <file.svg>. "list" instead of a thing gives how large each one is.
// A thing stands with its foot at 0, 0. It is drawn about 100 wide, and ROAD says how many lanes of the road (js/chase/picture/view.js) 100 of its units are.
// What stands beside the road is drawn for the left side, seen from the middle of the road: the game mirrors it for the right one.
import fs from 'node:fs';
import {PLUM, R, arc, box, chain, circ, curve, ln, open, picture, row, rpoly} from './lib.mjs';
import {C, SET, kit} from './kit.mjs';

const [what, out] = process.argv.slice(2);
const SKIN = '#c98a63',
  GLASS = '#27325f',
  GLINT = '#6f86c4',
  LEAF = '#2f7d5a',
  LEAF_L = '#3f8f6d',
  GRASS = '#86bd72',
  STEEL = '#c9c2cf',
  VIOLET = '#4f3f94',
  VIOLET_D = '#3b2e78',
  RED = '#d9482b',
  HAIR = C.WINE_D;
const X = 520,
  Y = 420; // where 0, 0 is
const pic = picture(800, 640),
  {S, L, F, flat} = pic,
  K = kit(pic);
// a second tone on a shape: it is printed with the colour of the shape
const tone = (shape, path, fill) => F(path, fill, {clip: shape});
const flip = fn => {
  fn(1);
  pic.flipX(() => fn(-1));
};
const tuft = (x, y, k = 1) =>
  ln([x - 3 * k, y], [x - 1.6 * k, y - 7 * k], [x, y], [x + 2 * k, y - 9 * k], [x + 3 * k, y]);

// ---------- the rider, from behind ----------
// one leg, the right one. h: how high its foot is, 0 to 8
function leg(h) {
  const k = h / 8,
    foot = -13 - 29 * k,
    hip = [7, -88],
    knee = [14 + 3 * k, -54 - 23 * k],
    ankle = [11, foot - 7];
  L(ln([3, -27], [5, foot]), {lw: 2.6, ink: '#7f6f7c'});
  S(R(4, foot - 1.6, 17, foot + 2, 1), C.NIGHT, {lw: 0.7});
  const t = S(chain([hip, knee, ankle], [15, 12, 8.4], 'rf'), C.BLUE, {lw: 1.1});
  tone(t, chain([[hip[0] - 5, hip[1]], [knee[0] - 6, knee[1] + 3], [ankle[0] - 5, ankle[1]]], [8, 5, 4], 'ff'), '#21568a'); // prettier-ignore
  L(curve([[knee[0] - 4, knee[1] + 4], [knee[0], knee[1] + 5.4], [knee[0] + 3, knee[1] + 3.6]]), {lw: 0.6}); // prettier-ignore
  // the heel of the shoe
  S(rpoly([[6.6, foot - 9], [15.4, foot - 9], [16.4, foot - 1, 1], [5.6, foot - 1, 1]], 3), C.IVORY, {lw: 0.9}); // prettier-ignore
  flat(R(9.6, foot - 9, 12, foot - 4, 0.6), C.ROSE);
}
function bike() {
  // the tyre, with the mudguard round it
  const w = S(R(-3.6, -57, 3.6, 0, 3.4), C.NIGHT, {lw: 0.9});
  L(row(12, i => ln([-2.4, -4 - i * 3.6], [2.4, -5.4 - i * 3.6])), {lw: 0.5, ink: '#7a5a74', clip: w}); // prettier-ignore
  L([ln([-5.6, -30], [-5, -62], [-3, -80]), ln([5.6, -30], [5, -62], [3, -80])], {lw: 2.6, ink: C.TEAL});
  S(rpoly([[-5.4, -40], [-5.4, -62, 5], [5.4, -62, 5], [5.4, -40]], 1.4), C.TEAL, {lw: 0.9}); // prettier-ignore
  flat(R(1.6, -58, 4, -42, 1), '#176d66');
  S(circ(0, -47.6, 3.2), RED, {lw: 0.8});
  flat(circ(-1, -48.8, 0.9), C.PALE);
  S(R(-8.6, -31, 8.6, -25.6, 1.4), STEEL, {lw: 0.8});
  L(ln([0, -62], [0, -84]), {lw: 3.2, ink: '#7f6f7c'});
  S(rpoly([[-10, -91, 3], [10, -91, 3], [6, -81, 4], [-6, -81, 4]], 2), C.WOOD, {lw: 0.9}); // prettier-ignore
}
function body() {
  // the handlebar beyond, and the arms
  L(curve([[-31, -91], [-22, -95], [0, -97], [22, -95], [31, -91]]), {lw: 2.8, ink: '#7f6f7c'}); // prettier-ignore
  flip(() => {
    S(chain([[17, -127], [27, -110], [25.5, -96]], [10, 8, 6.4], 'rf'), SKIN); // prettier-ignore
    S(chain([[25, -92], [33, -90.4]], 5, 'rr'), C.NIGHT, {lw: 0.8}); // prettier-ignore
    S(circ(26.4, -92.6, 4.4, 4), SKIN, {lw: 0.8});
    S(chain([[15, -128], [23.6, -114.6]], [13.6, 12], 'rf'), C.IVORY, {lw: 1.1}); // prettier-ignore
    L(ln([19, -110.4], [28.6, -116.6]), {lw: 1.4, ink: C.ROSE});
  });
  S(rpoly([[-13, -99], [13, -99], [15.6, -86, 6], [8, -80, 4], [-8, -80, 4], [-15.6, -86, 6]], 3), C.BLUE, {lw: 1.1}); // prettier-ignore
  L(ln([0, -92], [0, -82]), {lw: 0.8});
  const t = S(rpoly([[-14.6, -91], [-19, -127, 6], [-9, -135, 4], [9, -135, 4], [19, -127, 6], [14.6, -91]], 2.4), C.IVORY); // prettier-ignore
  tone(
    t,
    open([
      [10, -138],
      [22, -130],
      [18, -88],
      [9, -88],
    ]),
    '#ecd9c6',
  );
  tone(
    t,
    open([
      [-22, -95.4],
      [22, -95.4],
      [22, -88],
      [-22, -88],
    ]),
    C.ROSE,
  );
  // the amp on its straps
  L([curve([[-10.6, -124], [-12.4, -132], [-9, -137]]), curve([[10.6, -124], [12.4, -132], [9, -137]])], {lw: 3.4, ink: C.ROSE}); // prettier-ignore
  const a = S(R(-15.6, -128, 15.6, -96, 2.4), C.DARK, {lw: 1.1});
  tone(a, box(10.6, -130, 17, -94), C.NIGHT);
  const g = S(R(-11.8, -120, 9.6, -99.4, 1.4), C.OCHRE, {lw: 0.8});
  K.hatch(g, [-12, -120, 10, -99], 45, 2.6);
  S(circ(-1.2, -109.8, 6.6), '#a86c30', {lw: 0.6});
  S(circ(-1.2, -109.8, 2.2), C.DARK, {lw: 0.5});
  flat([circ(-9, -124, 1.3), circ(-4.6, -124, 1.3)], C.BUTTER);
  flat(circ(6.6, -124, 1.3), C.PINK);
  S(R(-5, -131.4, 5, -128, 1.4), C.NIGHT, {lw: 0.6});
}
const neck = () => S(R(-4.6, -140, 4.6, -131, 1), SKIN, {lw: 0.9, z: 1});
const ears = () => flip(() => S(circ(10.6, -146, 2.6, 3.2), SKIN, {lw: 0.75}));
// the big headphones that you wear everywhere
const phones = () =>
  flip(() => {
    S(R(9.6, -152, 14, -140.6, 2.4), C.WINE, {lw: 0.9});
    flat(R(12, -150, 13.6, -143, 0.8), C.PINK);
  });
function head() {
  neck();
  ears();
  const h = S(rpoly([[-10.8, -156, 8], [0, -161, 9], [10.8, -156, 8], [10.4, -142, 4], [6, -136.6, 3], [-6, -136.6, 3], [-10.4, -142, 4]], 6), HAIR); // prettier-ignore
  tone(
    h,
    curve(
      [
        [4, -163],
        [13, -158],
        [12, -134],
        [5, -134],
        [8, -148],
      ],
      true,
    ),
    '#43183a',
  );
  L([curve([[-5, -156], [-7, -149], [-5.4, -141]]), curve([[1, -157], [1.6, -149], [0, -140]])], {lw: 0.6, ink: '#8a4a78'}); // prettier-ignore
  L({p: arc(0, -148, 11.6, 13.6, 190, 350), z: false}, {lw: 2.6, ink: C.WINE});
  phones();
}
function hat() {
  neck();
  ears();
  S(rpoly([[-9.6, -148], [9.6, -148], [8.4, -139, 3], [5, -136.6, 3], [-5, -136.6, 3], [-8.4, -139, 3]], 2), HAIR, {lw: 0.9}); // prettier-ignore
  const h = S({p: [...arc(0, -147.6, 14, 16.4, 180, 360), [13.4, -143.4], [0, -141.4], [-13.4, -143.4]], z: true}, C.PINK, {lw: 1.3}); // prettier-ignore
  tone(
    h,
    curve(
      [
        [4, -166],
        [16, -160],
        [16, -141],
        [8, -141],
        [9.6, -152],
      ],
      true,
    ),
    C.ROSE,
  );
  S(rpoly([[-2, -161], [2, -161], [2.6, -148], [-2.6, -148]], 1.4), C.DARK, {lw: 0.6}); // prettier-ignore
  flip(() => S(rpoly([[5.4, -159], [8, -157.6], [9.6, -148], [6.4, -147.4]], 1.4), C.DARK, {lw: 0.6})); // prettier-ignore
  L(curve([[-13.6, -145.6], [0, -143.6], [13.6, -145.6]]), {lw: 1.2, ink: C.IVORY}); // prettier-ignore
  L(curve([[-10.4, -154], [-8, -159], [-4.6, -161.6]]), {lw: 1.2, ink: '#ffb3c6'}); // prettier-ignore
}

// ---------- what stands in a lane ----------
const cone = (x, y, r) => {
  S(circ(x, y, r), '#3a1026', {lw: 0.9});
  S(circ(x, y, r * 0.76), '#8c6a5a', {lw: 0.6});
  flat({p: arc(x, y, r * 0.62, r * 0.62, 200, 300), z: false}, 'none', {stroke: '#c7a48e', sw: 1.3});
  S(circ(x, y, r * 0.3), C.DARK, {lw: 0.6});
};
const corner = (x, y, sx, sy) => S(rpoly([[x, y], [x + 7 * sx, y], [x, y + 7 * sy]], 0.6), C.BRASS, {lw: 0.6}); // prettier-ignore
function amps() {
  const b = S(R(-42, -50, 42, 0, 3), C.WINE_D, {lw: 1.5});
  tone(b, box(33, -52, 44, 2), '#43183a');
  const g = S(R(-37, -45, 33, -5, 2), C.OCHRE, {lw: 0.9});
  K.hatch(g, [-37, -45, 33, -5], 45, 3);
  cone(-19, -25, 14.6);
  cone(15, -25, 14.6);
  for (const [x, y, sx, sy] of [[-41, -49, 1, 1], [41, -49, -1, 1], [-41, -1, 1, -1], [41, -1, -1, -1]]) corner(x, y, sx, sy); // prettier-ignore
  const h = S(R(-34, -84, 32, -50, 3), RED, {lw: 1.5});
  tone(h, box(24, -86, 34, -48), '#b03322');
  S(R(-29, -79.6, 23, -66, 1.4), C.PALE, {lw: 0.8});
  S(
    row(6, i => circ(-23.6 + i * 8, -73, 2.3)),
    C.NIGHT,
    {lw: 0.5},
  );
  const m = S(R(-29, -63.4, 23, -53, 1.4), C.DARK, {lw: 0.8});
  L(
    row(12, i => ln([-27 + i * 4.4, -63], [-27 + i * 4.4, -53])),
    {lw: 0.6, ink: '#8a3b52', clip: m},
  );
  flat(circ(28.4, -58, 1.8), C.BUTTER);
  S(
    rpoly(
      [
        [-12, -84],
        [-10, -89.6, 2],
        [8, -89.6, 2],
        [10, -84],
      ],
      1.4,
    ),
    C.NIGHT,
    {lw: 0.8},
  );
  L(curve([[32, -62], [47, -52], [43, -22], [50, -2], [62, 1]]), {lw: 1.8, ink: C.NIGHT}); // prettier-ignore
}
function car() {
  flip(() => S(R(24, -17, 40, 1, 3), C.NIGHT, {lw: 1}));
  // the cabin
  const r = S(rpoly([[-39, -44], [-29, -74, 7], [29, -74, 7], [39, -44]], 4), '#f0a22e', {lw: 1.5}); // prettier-ignore
  tone(
    r,
    open([
      [16, -78],
      [34, -78],
      [44, -42],
      [28, -42],
    ]),
    '#d5831c',
  );
  const g = S(rpoly([[-32, -46], [-24.6, -68, 4], [24.6, -68, 4], [32, -46]], 3), GLASS, {lw: 1.1}); // prettier-ignore
  tone(g, [R(-19, -58, -7, -44, 3), R(7, -58, 19, -44, 3)], '#141b3d');
  tone(
    g,
    open([
      [-20, -70],
      [-11, -70],
      [-20, -44],
      [-29, -44],
    ]),
    '#4a5c9c',
  );
  L([ln([-24, -49], [-17, -65]), ln([-19, -49], [-14, -60])], {lw: 0.8, ink: '#a9b8e6'});
  // the body
  const b = S(rpoly([[-46, -10], [-47, -36, 7], [-39, -47, 5], [39, -47, 5], [47, -36, 7], [46, -10]], 4), '#f0a22e', {lw: 1.6}); // prettier-ignore
  tone(b, box(-50, -24, 50, -6), '#d5831c');
  L(curve([[-39, -43.6], [0, -45], [39, -43.6]]), {lw: 1, ink: '#ffd388'}); // prettier-ignore
  L([ln([-30, -46], [-28.6, -21], [28.6, -21], [30, -46])], {lw: 0.8});
  flip(() => {
    S(R(33, -39, 44.6, -26, 2.6), RED, {lw: 1.1});
    flat(R(34.4, -31.6, 43, -28, 1), C.BUTTER);
    flat(R(34.8, -37.6, 38, -34.6, 1), '#ff9d86');
  });
  S(R(-12, -36, 12, -26.4, 1.4), C.IVORY, {lw: 0.9});
  L([ln([-8, -31], [-3, -31]), ln([-0.6, -31], [2, -31]), ln([4.6, -31], [8, -31])], {lw: 2.2});
  S(R(-50, -18, 50, -8, 3.4), STEEL, {lw: 1.2});
  flat(R(-46, -16.6, 46, -14.6, 1), C.IVORY);
  L(ln([22, -5], [30, -5]), {lw: 3, ink: '#7f6f7c'});
}
function drum() {
  L([ln([-30, -20], [-45, 0]), ln([30, -20], [45, 0])], {lw: 2.4, ink: '#7f6f7c'});
  S(circ(3.4, -42, 41), C.CURT_D, {lw: 1.3});
  const r = S(circ(0, -42, 42), C.ROSE, {lw: 1.6});
  tone(r, curve([[14, -86], [44, -66], [46, -20], [16, 4], [36, -26], [34, -62]], true), C.CURT); // prettier-ignore
  const h = S(circ(0, -42, 34), C.IVORY, {lw: 1.2});
  tone(h, curve([[8, -78], [30, -64], [36, -30], [14, -6], [25, -28], [24, -56]], true), '#ecd9c6'); // prettier-ignore
  S(circ(0, -42, 11), C.ROSE, {lw: 1});
  flat(circ(-3, -46, 2.6), '#ff9db5');
  L([curve([[-26, -52], [-28, -42], [-25, -32]]), ln([-15, -20], [-10, -14])], {lw: 0.8}); // prettier-ignore
  for (const a of [0, 45, 90, 135, 180, 225, 270, 315]) {
    const q = ((a + 22) * Math.PI) / 180;
    S(circ(38 * Math.cos(q), -42 + 38 * Math.sin(q), 2.8), C.BRASS, {lw: 0.7});
  }
}
// the small ramp in a free lane
function ramp() {
  S(open([[-50, 0], [-40, -30], [40, -30], [50, 0]]), C.BUTTER, {lw: 0.1}); // prettier-ignore
  const t = S(rpoly([[-46, 0], [-38, -31], [38, -31], [46, 0]], 1), C.BUTTER, {lw: 1.6}); // prettier-ignore
  tone(t, box(-50, -7, 50, 2), '#e9ae33');
  L([ln([-44, -8], [44, -8]), ln([-42, -16.6], [42, -16.6]), ln([-40, -24.4], [40, -24.4])], {lw: 0.8, ink: '#b57a1c'});
  // up, says an arrow
  S(rpoly([[0, -29], [15, -16], [7, -16], [8.6, -3], [-8.6, -3], [-7, -16], [-15, -16]], 0.8), C.IVORY, {lw: 1}); // prettier-ignore
  flip(() => S(chain([[47.6, 0], [39, -31]], [6, 4.6], 'ff'), RED, {lw: 1.1})); // prettier-ignore
}
function helmet() {
  const h = S({p: [...arc(0, -12, 37, 36, 180, 360), [36, -6], [20, -2], [-34, -5]], z: true}, C.PINK, {lw: 1.8});
  tone(
    h,
    curve(
      [
        [10, -52],
        [42, -38],
        [42, 0],
        [14, 0],
        [25, -20],
      ],
      true,
    ),
    C.ROSE,
  );
  for (const [x, w] of [[-20, 8], [-3, 9], [14, 8]]) S(rpoly([[x, -40 + Math.abs(x + 3) * 0.3], [x + w, -40 + Math.abs(x + 3) * 0.3], [x + w * 1.2, -20], [x - w * 0.2, -20]], 2), C.DARK, {lw: 0.9}); // prettier-ignore
  L(curve([[-35, -11], [0, -8], [36, -11]]), {lw: 2.4, ink: C.IVORY}); // prettier-ignore
  L(curve([[-29, -22], [-24, -34], [-16, -41]]), {lw: 2, ink: '#ffb3c6'}); // prettier-ignore
  L([curve([[-26, -5], [-18, 3], [-8, -1]]), curve([[20, -4], [12, 4], [2, 1]])], {lw: 1.8, ink: C.NIGHT}); // prettier-ignore
}
const lampOn = x => {
  S(R(x - 5, -45, x + 5, -41, 1), C.NIGHT, {lw: 0.8});
  S(circ(x, -49, 5.6, 6), C.BUTTER, {lw: 1.1});
  flat(circ(x - 1.6, -51, 1.7), C.IVORY);
};
const stripes = (board, x0, x1, y0, y1, w = 9) => {
  for (let x = x0 - 20; x < x1 + 20; x += 2 * w) tone(board, open([[x, y1], [x + w, y1], [x + w + 9, y0], [x + 9, y0]]), RED); // prettier-ignore
};
// before the hole in the road
function barrier() {
  flip(() => {
    S(chain([[34, -2], [34, -42]], 5, 'ff'), C.WOOD, {lw: 1.1}); // prettier-ignore
    S(R(25, -4, 43, 0, 1), C.WOOD, {lw: 1});
  });
  for (const [y0, y1] of [
    [-40, -25],
    [-19, -9],
  ]) {
    const b = S(R(-47, y0, 47, y1, 1.6), C.IVORY, {lw: 1.5});
    stripes(b, -47, 47, y0, y1, 9);
  }
  flip(() => lampOn(36));
}
// a lane of the tunnel that is closed
function gate() {
  flip(() => {
    S(chain([[36, 0], [36, -76]], 6, 'ff'), STEEL, {lw: 1.2}); // prettier-ignore
    S(R(27, -5, 45, 0, 1), C.NIGHT, {lw: 1});
  });
  const b = S(R(-48, -70, 48, -40, 2), C.IVORY, {lw: 1.7});
  stripes(b, -48, 48, -70, -40, 12);
  const d = S(R(-46, -30, 46, -18, 1.4), C.IVORY, {lw: 1.4});
  stripes(d, -46, 46, -30, -18, 12);
  S(circ(0, -82, 13), RED, {lw: 1.6});
  S(R(-8, -85, 8, -79, 0.6), C.IVORY, {lw: 0.8});
}
// a wall over the whole road, 300 long
const HIGH = 74;
function wall() {
  const w = S(R(-150, -HIGH + 8, 150, 0, 1), '#c9553a', {lw: 1.7}),
    ls = [];
  for (let r = 0; r < 6; r++) {
    const y = -11 * r;
    if (r) ls.push(ln([-150, y], [150, y]));
    for (let i = 0; i < 13; i++) {
      const x = -162 + i * 25 + (r % 2) * 12.5,
        n = (i * i * 7 + r * r * 5 + i * r * 3 + r) % 13;
      ls.push(ln([x, y], [x, y - 11]));
      if (n < 4) tone(w, R(x + 0.8, y - 10.4, x + 24.4, y - 0.6, 0.6), ['#dd7450', '#a83f2e', '#e08a58', '#b84a34'][n]);
    }
  }
  tone(w, box(-160, -10, 160, 4), 'rgb(90 24 32 / .28)');
  L(ls, {lw: 0.9, ink: '#7a2430', clip: w});
  // the flat stones on top
  for (let i = 0; i < 8; i++) {
    const x = -153 + i * 38.25;
    const s = S(R(x, -HIGH, x + 38.25, -HIGH + 10, 1.4), '#d8c4b4', {lw: 1.2});
    tone(s, box(x, -HIGH + 5.4, x + 40, -HIGH + 12), '#b49a92');
  }
  // the band has been here: a bill with a note
  pic.rot(74, -36, -5, () => {
    S(R(60, -55, 90, -15, 0.8), C.PALE, {lw: 0.9});
    L(ln([79, -27], [79, -47], [85, -42]), {lw: 1.8});
    flat(circ(75.6, -26, 4.4, 3.4, -18), PLUM);
  });
  L(
    [-146, -118, -60, 20, 112, 143].map((x, i) => tuft(x, 1, 1 + (i % 3) * 0.25)),
    {lw: 1, ink: LEAF},
  );
}
// where the chord went in, but not hard enough
function crack() {
  const ways = [
    [[-6, -64], [-10, -54], [-2, -46], [-8, -37], [2, -29], [-4, -18], [4, -10], [0, -1]],
    [[-2, -46], [10, -50], [17, -43], [30, -47]],
    [[2, -29], [13, -25], [19, -31], [34, -24]],
    [[-8, -37], [-19, -34], [-26, -40], [-37, -33]],
    [[-4, -18], [-15, -13], [-22, -17], [-31, -9]],
  ]; // prettier-ignore
  // bricks that fell out
  S([R(-2, -44, 13, -34, 1), R(-22, -33, -8, -23.4, 1)], C.DARK, {lw: 1.1});
  ways.forEach((w, i) => S(chain(w.map(([x, y]) => [x, y]), i ? [3.4, 2.8, 2, 0.6] : [2, 3.4, 4.4, 5, 5, 4.4, 3.4, 2], 'ff'), C.DARK, {lw: 0.5})); // prettier-ignore
  L(
    ways.map(w => open(w.map(([x, y]) => [x + 2.6, y + 0.6]))),
    {lw: 1, ink: '#f0b08e'},
  );
}

// ---------- beside the road ----------
// The front of a house looks at the road, so it runs away from the eye: u is how far along it, from 0 at the near corner to 1, y how high.
const EYE = [172, -88],
  far = u => 1 - 1 / (1 + 0.5 * u),
  front = (u, y, x = 0) => [x + (EYE[0] - x) * far(u), y + (EYE[1] - y) * far(u)],
  pane = (u0, y0, u1, y1, x) => open([front(u0, y0, x), front(u1, y0, x), front(u1, y1, x), front(u0, y1, x)]);
const closed = p => ({...p, z: true});
function window(x, y, w, h, {lit, curtain, sill = true, frameCol = C.IVORY} = {}) {
  S(R(x - 2.4, y - 2.4, x + w + 2.4, y + h + 2.4, 0.8), frameCol, {lw: 1});
  const g = S(R(x, y, x + w, y + h, 0.6), lit ? C.BUTTER : GLASS, {lw: 0.8});
  if (curtain) tone(g, [box(x, y, x + w * 0.26, y + h), box(x + w * 0.76, y, x + w, y + h)], curtain);
  if (!lit) L(ln([x + w * 0.36, y + h - 3], [x + w * 0.66, y + 4]), {lw: 0.8, ink: GLINT});
  L([ln([x + w / 2, y], [x + w / 2, y + h]), ln([x, y + h * 0.42], [x + w, y + h * 0.42])], {lw: 0.9, ink: frameCol});
  if (sill) S(R(x - 4, y + h + 2, x + w + 4, y + h + 5.4, 0.6), '#d8c4b4', {lw: 0.8});
}
function sideWindow(u0, y0, u1, y1, lit) {
  S(closed(pane(u0 - 0.03, y0 - 3, u1 + 0.03, y1 + 3)), C.IVORY, {lw: 0.9});
  const g = S(closed(pane(u0, y0, u1, y1)), lit ? C.BUTTER : GLASS, {lw: 0.7});
  if (!lit) tone(g, pane(u0, y0, u0 + (u1 - u0) * 0.35, y1), '#3d4c88');
}
// w: how wide its end is, h: up to the roof, top: the ridge. wall, shade: the end and the front, roof, roofD
function house({w = 158, h, top, wall, shade, roof, roofD, timber, chimney = true, bricks, more}) {
  const m = -w / 2,
    slope = (top - h) / (w / 2);
  flat(circ(m + 14, 1, w / 2 + 22, 6), 'rgb(40 60 40 / .28)');
  // the front
  const f = S(closed(pane(0, 0, 1, -h)), shade, {lw: 1.3});
  // the end that looks at you
  const e = S(rpoly([[-w, 0], [-w, -h], [m, -top], [0, -h], [0, 0]], 0.6), wall, {lw: 1.3}); // prettier-ignore
  if (chimney) {
    const [cx, cy] = [m - 26, -top + slope * 26 + 8];
    S(R(cx - 9, cy - 34, cx + 9, cy, 0.8), '#c9694a', {lw: 1.1});
    S(R(cx - 11.6, cy - 38, cx + 11.6, cy - 32, 1), '#a34a2a', {lw: 1});
  }
  if (bricks) {
    const ls = [];
    for (let i = 0; i < 26; i++) {
      const x = -w + 8 + ((i * 53) % (w - 26)),
        y = -10 - ((i * 37) % (h - 16));
      ls.push(ln([x, y], [x + 11, y], [x + 11, y - 5]));
    }
    L(ls, {lw: 0.6, ink: bricks, clip: e});
  }
  tone(e, box(-w - 4, -9, 4, 4), shade);
  L(ln([-w, -9], [0, -9]), {lw: 0.7});
  if (timber) {
    L([ln([-w, -h], [0, -h]), ln([m, -h], [m, -top + 10]), ln([m, -h - 4], [m - 34, -h - 4 + slope * 4]), ln([-w * 0.72, -h], [-w * 0.72, -h - (top - h) * 0.5]), ln([-w * 0.28, -h], [-w * 0.28, -h - (top - h) * 0.5])], {lw: 4, ink: timber, clip: e}); // prettier-ignore
  }
  more?.(e, f);
  // the roof: its slope to the road, and the board along the edge of the end
  const over = 9,
    lo = [over, -h + over * slope],
    hi = [m, -top - 5];
  const at = (p, u) => [p[0] + (EYE[0] - p[0]) * far(u), p[1] + (EYE[1] - p[1]) * far(u)];
  const r = S(closed(open([hi, at(hi, 1.06), at(lo, 1.06), lo])), roofD, {lw: 1.3});
  L([0.25, 0.5, 0.75].map(k => { const p = [hi[0] + (lo[0] - hi[0]) * k, hi[1] + (lo[1] - hi[1]) * k]; return ln(p, at(p, 1.06)); }), {lw: 0.8, ink: C.NIGHT, clip: r}); // prettier-ignore
  S(rpoly([hi, lo, [lo[0] - 1, lo[1] + 8], [m, -top + 6], [-w - over + 1, -h + over * slope + 8], [-w - over, -h + over * slope]], 0.8), roof, {lw: 1.3}); // prettier-ignore
}
const flowers = (x, y, w) => {
  S(R(x, y, x + w, y + 7, 1), C.WOOD, {lw: 0.8});
  flat(
    row(Math.round(w / 5), i => circ(x + 3 + i * 5, y - 1.6 - (i % 2) * 1.6, 3.2)),
    LEAF,
  );
  flat(
    row(Math.round(w / 7), i => circ(x + 4 + i * 7, y - 3 - (i % 2) * 2, 2)),
    C.PINK,
  );
};
const bush = (x, y, rx, ry) => {
  const b = S(curve([[x - rx, y], [x - rx * 1.04, y - ry * 0.6], [x - rx * 0.4, y - ry], [x + rx * 0.3, y - ry * 0.94], [x + rx, y - ry * 0.55], [x + rx * 0.96, y]], true), LEAF, {lw: 1.1}); // prettier-ignore
  tone(b, curve([[x - rx, y - ry], [x + rx * 0.2, y - ry * 1.1], [x + rx * 0.1, y - ry * 0.7], [x - rx * 0.8, y - ry * 0.5]], true), LEAF_L); // prettier-ignore
};
const door = (u0, u1, h, col) => {
  S(closed(pane(u0 - 0.03, 0, u1 + 0.03, -h - 4)), C.IVORY, {lw: 0.9});
  const d = S(closed(pane(u0, 0, u1, -h)), col, {lw: 0.8});
  tone(d, pane(u0 + 0.05, -h + 5, u1 - 0.05, -h + 17), GLASS);
  flat(circ(...front(u1 - 0.05, -h * 0.45), 1.3), C.BRASS);
};
const things = {
  ...Object.fromEntries(row(9, h => [`leg${h}`, () => leg(h)])),
  bike,
  body,
  head,
  hat,
  amps,
  car,
  drum,
  ramp,
  helmet,
  barrier,
  gate,
  wall,
  crack,
  // a cottage
  cottage: () =>
    house({
      h: 84,
      top: 146,
      wall: C.IVORY,
      shade: '#e6cfb4',
      roof: C.CURT_L,
      roofD: C.CURT,
      more() {
        window(-128, -66, 28, 32, {curtain: C.ROSE});
        window(-62, -66, 28, 32, {lit: true});
        window(-91, -112, 22, 22, {sill: false});
        flowers(-132, -30, 36);
        sideWindow(0.12, -62, 0.32, -34);
        door(0.46, 0.66, 56, C.TEAL);
        sideWindow(0.76, -62, 0.92, -34, true);
        bush(-140, 1, 20, 20);
        bush(-40, 1, 26, 17);
      },
    }),
  // two floors, with beams
  tall: () =>
    house({
      w: 134,
      h: 142,
      top: 204,
      wall: '#f6dd9b',
      shade: '#deb765',
      roof: '#b8623c',
      roofD: '#944628',
      timber: C.BROWN,
      more(e) {
        L(ln([-134, -76], [0, -76]), {lw: 4, ink: C.BROWN, clip: e});
        for (const [x, l] of [[-112, 0], [-50, 1]]) window(x, -60, 28, 34, {lit: l, curtain: l ? null : C.IVORY, frameCol: C.BROWN}); // prettier-ignore
        for (const x of [-112, -50]) window(x, -126, 28, 32, {curtain: C.ROSE, frameCol: C.BROWN});
        window(-78, -174, 22, 20, {sill: false, frameCol: C.BROWN});
        flowers(-54, -92, 36);
        for (const [a, b, l] of [[0.1, 0.32, 1], [0.44, 0.62, 0], [0.74, 0.92, 0]]) sideWindow(a, -126, b, -92, l); // prettier-ignore
        door(0.1, 0.32, 58, C.CURT);
        sideWindow(0.46, -60, 0.64, -26);
        sideWindow(0.76, -60, 0.92, -26, true);
        bush(-120, 1, 18, 16);
      },
    }),
  // the music shop on the corner
  shop: () =>
    house({
      w: 150,
      h: 132,
      top: 176,
      wall: '#a9d8cf',
      shade: '#6fb3ab',
      roof: '#5d6a86',
      roofD: '#46526e',
      chimney: false,
      more() {
        window(-122, -118, 28, 32, {curtain: C.IVORY});
        window(-56, -118, 28, 32, {lit: true});
        S(R(-136, -58, -14, -10, 1), C.BROWN_D, {lw: 1.1});
        const g = S(R(-131, -54, -19, -14, 1), '#f0c77e', {lw: 0.9});
        // in its window a guitar, a drum and a keyboard
        tone(g, box(-131, -22, -19, -14), C.BROWN);
        S(circ(-112, -29, 7, 7.6), C.BASS, {lw: 0.8});
        S(circ(-112, -39, 5, 5), C.BASS, {lw: 0.7});
        L(ln([-112, -42], [-112, -53]), {lw: 2.2});
        S(R(-93, -36, -73, -21, 1.6), C.ROSE, {lw: 0.8});
        S(R(-94.6, -38, -71.4, -34, 1.2), C.IVORY, {lw: 0.7});
        S(R(-62, -32, -28, -26, 1), C.IVORY, {lw: 0.8});
        L(
          row(7, i => ln([-58 + i * 4.4, -32], [-58 + i * 4.4, -28.6])),
          {lw: 1.4},
        );
        L([ln([-56, -26], [-36, -15]), ln([-36, -26], [-56, -15])], {lw: 1});
        L(ln([-30, -18], [-44, -50]), {lw: 1, ink: C.IVORY, clip: g});
        // the awning
        const a = S(rpoly([[-138, -76], [-12, -76], [-6, -56], [-144, -56]], 0.8), C.IVORY, {lw: 1.1}); // prettier-ignore
        for (let i = 0; i < 6; i++) tone(a, open([[-138 + i * 23, -78], [-126.6 + i * 23, -78], [-127 + i * 24, -54], [-139.6 + i * 24, -54]]), C.PINK); // prettier-ignore
        S(circ(8, -92, 13), C.BUTTER, {lw: 1.2});
        L(ln([10, -88], [10, -100], [14.6, -97]), {lw: 1.7});
        flat(circ(7.4, -87.4, 3.4, 2.6, -18), PLUM);
        for (const [a, b, l] of [[0.36, 0.56, 0], [0.7, 0.9, 1]]) sideWindow(a, -118, b, -86, l); // prettier-ignore
        door(0.2, 0.42, 58, C.WOOD);
        sideWindow(0.54, -56, 0.9, -18, true);
      },
    }),
  // red bricks, one floor and an attic
  brick: () =>
    house({
      w: 150,
      h: 104,
      top: 176,
      wall: '#d98a6a',
      shade: '#b9654a',
      roof: '#6d5a7c',
      roofD: '#544262',
      bricks: '#8f3f30',
      more() {
        window(-124, -84, 30, 44, {lit: true});
        window(-56, -84, 30, 44, {curtain: C.TEAL_L});
        S(circ(-75, -132, 13), C.IVORY, {lw: 1});
        S(circ(-75, -132, 10), GLASS, {lw: 0.8});
        L([ln([-75, -142], [-75, -122]), ln([-85, -132], [-65, -132])], {lw: 1, ink: C.IVORY});
        sideWindow(0.1, -84, 0.32, -44, true);
        door(0.46, 0.66, 62, LEAF);
        sideWindow(0.76, -84, 0.92, -44);
        bush(-76, 1, 18, 18);
        bush(-140, 1, 16, 26);
      },
    }),
  tree() {
    flat(circ(6, 0, 44, 6), 'rgb(40 60 40 / .28)');
    const t = S(chain([[1, 0], [0, -30], [1, -62]], [12, 9, 8], 'ff'), C.BROWN, {lw: 1.2}); // prettier-ignore
    tone(t, box(2, -70, 9, 2), C.BROWN_D);
    L(ln([1, -50], [13, -66]), {lw: 4, ink: C.BROWN_D});
    const c = S(curve([[-40, -66], [-48, -92], [-34, -112], [-24, -132], [2, -140], [26, -130], [40, -108], [46, -84], [34, -62], [10, -54], [-18, -56]], true), LEAF, {lw: 1.4}); // prettier-ignore
    tone(c, curve([[-50, -96], [-26, -142], [18, -144], [20, -120], [-6, -112], [-18, -88], [-40, -78]], true), LEAF_L); // prettier-ignore
    L([[-26, -104], [-8, -124], [14, -100], [-14, -78], [24, -78], [4, -70]].map(([x, y]) => curve([[x, y], [x + 4, y + 4], [x + 9, y + 1]])), {lw: 0.9, ink: '#1f5a43'}); // prettier-ignore
  },
  // like the ones behind the van
  poplar() {
    flat(circ(4, 0, 24, 4), 'rgb(40 60 40 / .28)');
    S(chain([[0, 0], [0, -34]], 8, 'ff'), C.BROWN, {lw: 1.1}); // prettier-ignore
    const c = S(curve([[0, -150], [17, -112], [25, -64], [16, -28], [-16, -28], [-25, -64], [-17, -112]], true), LEAF, {lw: 1.4}); // prettier-ignore
    tone(
      c,
      curve(
        [
          [-2, -152],
          [6, -116],
          [-4, -70],
          [-10, -26],
          [-30, -30],
          [-28, -80],
        ],
        true,
      ),
      LEAF_L,
    );
    L([[4, -96], [-8, -78], [8, -58], [-6, -46]].map(([x, y]) => curve([[x, y], [x + 3, y + 5], [x + 7, y + 3]])), {lw: 0.9, ink: '#1f5a43'}); // prettier-ignore
  },
  hedge() {
    flat(circ(0, 0, 60, 5), 'rgb(40 60 40 / .28)');
    const h = S(curve([[-56, 0], [-58, -20], [-46, -33], [-28, -30], [-12, -36], [8, -31], [26, -36], [46, -31], [57, -18], [55, 0]], true), LEAF, {lw: 1.4}); // prettier-ignore
    tone(
      h,
      curve(
        [
          [-60, -22],
          [-44, -38],
          [28, -40],
          [50, -32],
          [20, -24],
          [-20, -22],
          [-40, -18],
        ],
        true,
      ),
      LEAF_L,
    );
    flat(
      [
        [-38, -14],
        [-14, -20],
        [12, -10],
        [34, -20],
        [44, -8],
        [-26, -7],
      ].map(([x, y]) => circ(x, y, 2.6)),
      C.PINK,
    );
    L(
      [-50, -4, 40].map(x => tuft(x, 2, 1.1)),
      {lw: 1, ink: '#1f5a43'},
    );
  },
  // a street lamp: its arm reaches over the road
  lamp() {
    flat(circ(3, 0, 11, 2.4), 'rgb(40 40 40 / .28)');
    S(chain([[0, 0], [0, -190]], [6, 3.6], 'ff'), '#4d6a6a', {lw: 1.1}); // prettier-ignore
    S(R(-5, -16, 5, 0, 1), '#3b5252', {lw: 1});
    L(curve([[0, -188], [4, -201], [20, -205], [34, -201]]), {lw: 3, ink: '#33484a'}); // prettier-ignore
    S(rpoly([[24, -203], [44, -200], [47, -194], [22, -196]], 1), '#4d6a6a', {lw: 1}); // prettier-ignore
    flat(rpoly([[25, -195.6], [45, -193.6], [40, -190], [29, -191.6]], 1), C.BUTTER); // prettier-ignore
  },
  // where the bus stops: a roof, a bench, a sign
  stop() {
    flat(circ(-46, 1, 62, 5), 'rgb(40 60 40 / .28)');
    S(R(-98, -78, -14, 0, 1), '#bfe3dc', {lw: 1.1});
    tone(
      S(R(-94, -74, -18, -14, 1), '#8fc9cf', {lw: 0.8}),
      open([
        [-80, -76],
        [-62, -76],
        [-84, -12],
        [-98, -12],
      ]),
      '#d6f0ee',
    );
    S(R(-84, -24, -32, -19, 1), C.OCHRE, {lw: 1});
    L([ln([-78, -19], [-78, 0]), ln([-38, -19], [-38, 0])], {lw: 2});
    S(
      rpoly(
        [
          [-106, -84],
          [-8, -84],
          [4, -74],
          [-102, -74],
        ],
        1,
      ),
      C.ROSE,
      {lw: 1.2},
    );
    L([ln([-98, -74], [-98, 1]), ln([-13, -74], [-13, 1])], {lw: 2.6, ink: '#33484a'});
    S(chain([[14, 0], [14, -92]], 3.4, 'ff'), STEEL, {lw: 0.9}); // prettier-ignore
    S(R(3, -104, 25, -80, 3), C.BLUE, {lw: 1.1});
    S(R(7, -98, 21, -88, 1.6), C.IVORY, {lw: 0.7});
    flat([circ(10, -86.4, 1.6), circ(18, -86.4, 1.6)], C.IVORY);
  },
  // a post for letters, and one with the ways to go
  signpost() {
    flat(circ(3, 0, 11, 2.4), 'rgb(40 60 40 / .28)');
    S(chain([[0, 0], [0, -92]], 5, 'ff'), C.BROWN, {lw: 1}); // prettier-ignore
    S(rpoly([[-34, -88], [22, -88], [33, -79], [22, -70], [-34, -70]], 1), C.PALE, {lw: 1.2}); // prettier-ignore
    S(rpoly([[30, -65], [-22, -65], [-33, -56], [-22, -47], [30, -47]], 1), C.TEAL_L, {lw: 1.2}); // prettier-ignore
    L([ln([-26, -79], [16, -79]), ln([-16, -56], [22, -56])], {lw: 1.8});
  },
  letters() {
    flat(circ(4, 0, 18, 3), 'rgb(40 60 40 / .28)');
    const b = S(rpoly([[-13, 0], [-13, -46, 12], [13, -46, 12], [13, 0]], 1), RED, {lw: 1.3}); // prettier-ignore
    tone(b, box(6, -50, 16, 2), '#b03322');
    S(R(-8, -34, 8, -30, 1), C.NIGHT, {lw: 0.6});
    S(R(-7, -25, 7, -14, 0.8), C.IVORY, {lw: 0.8});
    L(ln([-7, -25], [0, -19], [7, -25]), {lw: 0.7});
  },

  // where the sprint ends
  flag() {
    flat(circ(2, 0, 9, 2.4), 'rgb(40 40 40 / .28)');
    S(chain([[0, 0], [0, -110]], 3.6, 'ff'), STEEL, {lw: 1}); // prettier-ignore
    const f = S(curve([[1, -108], [18, -112], [34, -106], [52, -110], [51, -92], [52, -76], [34, -72], [18, -78], [1, -74], [1, -92]], true), C.IVORY, {lw: 1.3}); // prettier-ignore
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) tone(f, box(1 + i * 8.6, -114 + j * 11 + (i % 4 > 1 ? 2 : 0), 9.8 + i * 8.6, -103 + j * 11 + (i % 4 > 1 ? 2 : 0)), PLUM); // prettier-ignore
  },

  // ---------- far away ----------
  sun: () => flat(circ(0, -30, 30), C.BUTTER),
  cloud1: () => flat(curve([[-60, 0], [-34, -15], [-6, -8], [24, -17], [56, 0], [0, 6]], true), C.IVORY), // prettier-ignore
  cloud2: () => flat(curve([[-46, 0], [-26, -9], [-14, -20], [10, -20], [20, -10], [46, -2], [30, 5], [-20, 5]], true), C.IVORY), // prettier-ignore
};
// The country at the end of the road, 1000 wide with the horizon at 0. In two parts, so that the near one can move a little more.
const wide = picture(1000, 170);
function hills() {
  const {F, L, flat} = wide;
  const one = [[-30, 116], [60, 88], [170, 104], [300, 66], [420, 92], [500, 104], [610, 78], [740, 50], [860, 86], [960, 70], [1040, 90]], // prettier-ignore
    two = [[-30, 128], [90, 118], [220, 130], [360, 108], [480, 126], [560, 130], [690, 108], [820, 124], [940, 106], [1040, 118]]; // prettier-ignore
  const down = [[1040, 200], [-30, 200]]; // prettier-ignore
  flat(curve([...one, ...down], true), '#8ccab4');
  L(curve(one), {lw: 0.9, ink: '#4f8f86'});
  // fields on the hill
  flat([curve([[250, 100], [300, 76], [352, 84], [330, 104]], true), curve([[700, 86], [740, 62], [786, 74], [770, 98]], true)], '#a5d6ae'); // prettier-ignore
  flat(curve([...two, ...down], true), '#6fb795');
  L(curve(two), {lw: 0.9, ink: '#3f7d70'});
  // a village with its tower
  for (const [x, y, w, h, c] of [
    [212, 128, 13, 9, C.IVORY],
    [228, 127, 11, 11, '#f0b9a0'],
    [262, 122, 12, 9, C.PALE],
    [806, 122, 13, 9, C.IVORY],
    [824, 124, 11, 10, '#f0b9a0'],
    [778, 118, 11, 8, C.PALE],
  ]) {
    // prettier-ignore
    wide.S(R(x, y - h, x + w, y, 0.3), c, {lw: 0.6, ink: '#6a4a66'});
    wide.S(rpoly([[x - 2, y - h], [x + w / 2, y - h - 7], [x + w + 2, y - h]], 0.3), '#c0606a', {lw: 0.6, ink: '#6a4a66'}); // prettier-ignore
  }
  wide.S(R(245, 100, 254, 126, 0.3), C.IVORY, {lw: 0.6, ink: '#6a4a66'});
  wide.S(rpoly([[243, 100], [249.5, 84], [256, 100]], 0.3), '#5f8fa8', {lw: 0.6, ink: '#6a4a66'}); // prettier-ignore
}
function woods() {
  const {S, L, flat} = wide;
  const edge = [[-30, 150], [120, 144], [280, 149], [430, 146], [570, 147], [720, 143], [880, 149], [1040, 145]]; // prettier-ignore
  for (let i = 0; i < 62; i++) {
    const x = -6 + i * 16.6 + ((i * 7) % 5),
      n = (i * 37) % 10;
    if (n === 3 || n === 8) continue;
    const s = 0.62 + ((i * 53) % 7) * 0.07,
      y = 152;
    if (n % 3)
      S(curve([[x, y - 40 * s], [x + 9 * s, y - 22 * s], [x + 8 * s, y], [x - 8 * s, y], [x - 9 * s, y - 22 * s]], true), n % 2 ? '#4f9f80' : '#459374', {lw: 0.7, ink: '#2f6a5c'}); // prettier-ignore
    else
      S(curve([[x - 13 * s, y], [x - 14 * s, y - 14 * s], [x - 4 * s, y - 25 * s], [x + 9 * s, y - 22 * s], [x + 14 * s, y - 9 * s], [x + 12 * s, y]], true), '#57a888', {lw: 0.7, ink: '#2f6a5c'}); // prettier-ignore
  }
  flat(curve([...edge, [1040, 200], [-30, 200]], true), '#79b76f');
  L(curve(edge), {lw: 0.8, ink: '#3f7d50'});
}
// the van of the rival band, from behind and above: its nose at 0, 0, the rest below it
things.van = () => {
  flip(() => {
    // wheels, lamps, mirrors
    S(R(43, 12, 53, 34, 3), C.NIGHT, {lw: 1.2});
    L(ln([56, 45], [63, 43]), {lw: 2.6});
    const m = S(rpoly([[61, 36, 3], [74, 38, 3], [73, 50, 3], [61, 48, 3]], 3), VIOLET, {lw: 1.4}); // prettier-ignore
    tone(m, box(60, 45, 76, 54), VIOLET_D);
  });
  S(R(-49, -1, 49, 9, 4), STEEL, {lw: 1.5});
  flat(R(-44, 1, 40, 3, 1), C.IVORY);
  const b = S(rpoly([[-41, 3, 8], [41, 3, 8], [54, 38], [-54, 38]], 4), VIOLET, {lw: 1.7}); // prettier-ignore
  tone(
    b,
    open([
      [24, 0],
      [46, 0],
      [58, 40],
      [34, 40],
    ]),
    VIOLET_D,
  );
  tone(
    b,
    open([
      [-34, 4],
      [-27, 4],
      [-34, 38],
      [-44, 38],
    ]),
    '#7564bd',
  );
  L([curve([[-20, 5], [-24, 20], [-26, 37]]), curve([[20, 5], [24, 20], [26, 37]])], {lw: 1}); // prettier-ignore
  flip(() => {
    S(circ(35, 3.6, 8.4, 7.4), C.BUTTER, {lw: 1.5});
    flat(circ(33, 1.6, 2.6, 2), C.IVORY);
  });
  S(rpoly([[6, 7], [-11, 22], [-2, 22], [-7, 34], [12, 18], [3, 18]], 0.6), C.IVORY, {lw: 1.1}); // prettier-ignore
  const g = S(rpoly([[-52, 37, 4], [52, 37, 4], [60, 64, 4], [-60, 64, 4]], 3), GLASS, {lw: 1.7}); // prettier-ignore
  tone(
    g,
    open([
      [-40, 36],
      [-24, 36],
      [-38, 66],
      [-56, 66],
    ]),
    '#4a5c9c',
  );
  tone(
    g,
    open([
      [-17, 36],
      [-12, 36],
      [-24, 66],
      [-30, 66],
    ]),
    '#4a5c9c',
  );
  L([ln([-8, 38], [-34, 46]), ln([34, 38], [8, 46])], {lw: 1.5});
  const r = S(rpoly([[-60, 63, 5], [60, 63, 5], [84, 170], [-84, 170]], 3), '#d9cff0', {lw: 1.7}); // prettier-ignore
  tone(
    r,
    open([
      [44, 60],
      [64, 60],
      [90, 172],
      [62, 172],
    ]),
    '#b3a4da',
  );
  L([curve([[-58, 68], [0, 66], [58, 68]])], {lw: 0.8}); // prettier-ignore
  // the rack, with the things of their band
  L([ln([-50, 78], [50, 78]), ln([-55, 98], [55, 98]), ln([-61, 122], [61, 122]), ln([-49, 74], [-68, 168]), ln([49, 74], [68, 168])], {lw: 2.4, ink: '#6a5a80'}); // prettier-ignore
  const s = S(R(-46, 82, -8, 112, 3), C.OCHRE, {lw: 1.5});
  tone(s, box(-48, 104, -6, 114), '#a0672a');
  L([ln([-36, 82], [-36, 112]), ln([-18, 82], [-18, 112])], {lw: 2.2, ink: C.WOOD});
  S(circ(25, 99, 21), RED, {lw: 1.5});
  S(circ(25, 97, 17), C.IVORY, {lw: 1.1});
  S(circ(25, 97, 5), VIOLET, {lw: 0.8});
  S(
    rpoly(
      [
        [-52, 126],
        [46, 120],
        [50, 134],
        [-50, 146],
      ],
      5,
    ),
    C.TEAL,
    {lw: 1.4},
  );
};

// How many lanes 100 units are, and how many dots a unit is saved with. The country at the horizon is as wide as the screen instead.
const ROAD = {
  ...Object.fromEntries([...row(9, h => `leg${h}`), 'bike', 'body', 'head', 'hat'].map(k => [k, [0.44, 3]])),
  ...Object.fromEntries(['amps', 'car', 'drum'].map(k => [k, [0.76, 3]])),
  ramp: [0.8, 3],
  helmet: [0.6, 3],
  barrier: [0.9, 2.5],
  gate: [0.84, 2.5],
  wall: [1.1, 3],
  crack: [1.1, 3],
  van: [0.95, 3.5],
  ...Object.fromEntries(['cottage', 'tall', 'shop', 'brick'].map(k => [k, [1.25, 2.1]])),
  ...Object.fromEntries(['tree', 'poplar', 'lamp', 'stop', 'flag'].map(k => [k, [1.1, 2]])),
  ...Object.fromEntries(['hedge', 'signpost', 'letters'].map(k => [k, [1, 2]])),
  ...Object.fromEntries(['sun', 'cloud1', 'cloud2'].map(k => [k, [0, 2.5]])),
  hills: [0, 2],
  woods: [0, 2],
};
const FAR = {hills, woods};
if (what === 'list') fs.writeFileSync(out, JSON.stringify({ROAD, X, Y}));
else if (FAR[what]) {
  FAR[what]();
  fs.writeFileSync(out, wide.svg());
} else {
  pic.at(X, Y, things[what]);
  fs.writeFileSync(out, pic.svg());
}
