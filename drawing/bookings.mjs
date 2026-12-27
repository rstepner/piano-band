// The rooms of the paid gigs, their guests, and what the band can put on its stage. node bookings.mjs <name> <room | guests | stage> <file.svg>
// room and guests: books party wedding lobby mall. stage: lights spots star, laid over any room, behind the band. 844 by 450, floor at y 238.
import fs from 'node:fs';
import {PLUM, arc, chain, circ, curve, frame, map, open, picture, rpoly} from './lib.mjs';
import {C, kit} from './kit.mjs';
const [name, what = 'room', out] = process.argv.slice(2);
const W = 844,
  HH = 450,
  Y = 238,
  SET = 0.95;
const pic = picture(W, HH),
  {S, L, F} = pic,
  K = kit(pic);
const GREEN = '#2f7d5a',
  BRASS = '#e3a23c';
const R = (x0, y0, x1, y1, r = 0.8) =>
  rpoly(
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    r,
  );
const box = (x0, y0, x1, y1) => R(x0, y0, x1, y1, 0);
const ln = (...p) => open(p);
const poly = (r, ...p) => rpoly(p, r);
const flat = (p, c, o = {}) => F(p, c, {still: true, ...o});
const row = (n, f) => Array.from({length: n}, (_, i) => f(i));
const pole = (x, y0, y1, w, col, lw = 0.8) =>
  S(
    chain(
      [
        [x, y0],
        [x, y1],
      ],
      w,
      'ff',
    ),
    col,
    {lw},
  );
// a rope from one point to another, and where its points are
const rope = (x0, y0, x1, y1, sag) => t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
const bulbs = (x0, y0, x1, y1, sag, k = 9, cols = [C.BUTTER, C.IVORY], s = 1) => {
  const q = rope(x0, y0, x1, y1, sag);
  L(curve(row(13, i => q(i / 12))), {lw: 0.9 * s});
  for (let i = 0; i < k; i++) {
    const p = q((i + 0.5) / k);
    S(circ(p[0], p[1] + 4.6 * s, 3 * s, 3.7 * s), cols[i % cols.length], {lw: 0.55 * s});
  }
};
const flags = (x0, y0, x1, y1, sag, k, cols, s = 1) => {
  const q = rope(x0, y0, x1, y1, sag);
  for (let i = 0; i < k; i++) {
    const [a, b] = [q((i + 0.12) / k), q((i + 0.88) / k)];
    S(poly(0.6, a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 19 * s]), cols[i % cols.length], {lw: 0.7});
  }
  L(curve(row(13, i => q(i / 12))), {lw: 1});
};
const boards = (y0, ys, col, dark, seed = 1) => {
  flat(box(-9, y0, W + 9, HH + 9), col);
  L(
    ys.map((y, i) => ln([-9, y], [W + 9, y + (i % 2 ? 0.8 : -0.6)])),
    {lw: 0.55, ink: dark},
  );
  const js = [];
  let v = seed * 77;
  ys.forEach((y, i) => {
    const t = i ? ys[i - 1] : y0;
    for (let x = (v = (v * 31 + 17) % 150); x < W; x += 170 + ((v * 7) % 90)) js.push(ln([x, t], [x - 1, y]));
  });
  L(js, {lw: 0.55, ink: dark});
};
const rug = (x, y, rx, ry, a, b, c) => {
  const r = S(circ(x, y, rx, ry), a, {lw: SET});
  S(circ(x, y, rx * 0.8, ry * 0.76), b, {lw: 0.6, clip: r});
  S(circ(x, y, rx * 0.52, ry * 0.46), c, {lw: 0.6, clip: r});
};
// a row of books, with a gap or a leaning one here and there
const books = (x0, x1, y, cols, h = 24, seed = 1) => {
  let u = x0,
    i = seed * 5;
  while (u < x1 - 5) {
    const w = 7.5 + ((i * 37) % 6),
      t = h - ((i * 23) % 8),
      c = cols[(i * 7 + ((i * i) % 5)) % cols.length];
    if (i % 11 === 6 && u + 16 < x1) {
      S(poly(0.4, [u + 1, y], [u + 6, y], [u + 14, y - t + 3], [u + 9, y - t + 1]), c, {lw: 0.6});
      u += 15;
    } else {
      S(R(u, y - t, Math.min(u + w, x1), y, 0.4), c, {lw: 0.6});
      if (i % 4 === 1) flat(R(u + 1, y - t + 4, u + w - 2, y - t + 7, 0), C.PALE);
      u += w + 0.4;
    }
    i++;
  }
};
const leaf = (x, y, a, l, w, col, s = 1, vein = true) => {
  const m = frame([x, y], a, 1, s);
  S(
    map(
      curve(
        [
          [0, 0],
          [l * 0.45, -w / 2],
          [l, 0],
          [l * 0.45, w / 2],
        ],
        true,
      ),
      m,
    ),
    col,
    {lw: 0.7},
  );
  if (vein) L(map(ln([2, 0], [l * 0.8, 0]), m), {lw: 0.4});
};
const pot = (x, y, s, col) =>
  S(poly(1, [x - 10 * s, y - 17 * s], [x + 10 * s, y - 17 * s], [x + 7.5 * s, y], [x - 7.5 * s, y]), col, {lw: SET});
const plant = (x, y, s, col, green = GREEN) => {
  for (const [a, l] of [
    [-62, 30],
    [-35, 34],
    [-90, 40],
    [-118, 34],
    [-146, 30],
  ])
    leaf(x, y - 14 * s, a, l, 8, green, s);
  pot(x, y, s, col);
};
// a palm: bent leaf stalks with fingers
const palm = (x, y, h, s, col = GREEN) => {
  S(
    chain(
      [
        [x, y - 14],
        [x + 3 * s, y - h * 0.5],
        [x, y - h],
      ],
      [6 * s, 5 * s, 4 * s],
      'ff',
    ),
    C.OCHRE,
    {lw: 0.8},
  );
  L(
    row(5, i => ln([x - 2, y - h * (0.3 + i * 0.13)], [x + 5 * s, y - h * (0.3 + i * 0.13) + 1])),
    {lw: 0.5},
  );
  for (const [a, l] of [
    [-168, 42],
    [-12, 42],
    [-142, 46],
    [-38, 46],
    [-112, 42],
    [-68, 42],
  ]) {
    const e = (a * Math.PI) / 180,
      tip = [x + Math.cos(e) * l * s, y - h + Math.sin(e) * l * s + 20 * s * Math.abs(Math.cos(e))],
      mid = [x + Math.cos(e) * l * 0.55 * s, y - h + Math.sin(e) * l * 0.9 * s - 3 * s],
      q = t => [0, 1].map(d => (1 - t) ** 2 * [x, y - h][d] + 2 * t * (1 - t) * mid[d] + t * t * tip[d]);
    // one side smooth, the other cut like a comb
    const n = 7,
      low = [];
    for (let i = n; i > 0; i--) {
      const [a0, b0] = [q(i / n), q((i - 0.5) / n)],
        d = 13 * s * Math.sin((Math.PI * (i - 0.2)) / n) + 3;
      low.push([a0[0], a0[1] + d], [b0[0], b0[1] + d * 0.35]);
    }
    S(poly(0.6, ...row(9, i => q(i / 8)), ...low), col, {lw: 0.75});
  }
};
const flower = (x, y, r, col, mid = C.BUTTER) => {
  S(
    {
      p: arc(0, 0, r, r, 0, 360, 40)
        .slice(0, -1)
        .map(([a, b], i) => [
          x + a * (1 + 0.17 * Math.cos((i / 40) * Math.PI * 10)),
          y + b * (1 + 0.17 * Math.cos((i / 40) * Math.PI * 10)),
        ]),
      z: true,
    },
    col,
    {lw: 0.65},
  );
  flat(circ(x - 0.8, y - 0.6, r * 0.32), mid);
};
const balloon = (x, y, r, col, end, bend = 0) => {
  if (end) L(curve([[x, y + r * 1.2], [(x + end[0]) / 2 + bend, (y + end[1]) / 2], end]), {lw: 0.7});
  S(poly(0.3, [x - 2.6, y + r * 1.34], [x + 2.6, y + r * 1.34], [x, y + r * 1.1]), col, {lw: 0.6});
  S(circ(x, y, r, r * 1.18), col, {lw: 0.95});
  flat(circ(x - r * 0.42, y - r * 0.5, r * 0.13, r * 0.26, 28), C.IVORY);
};
const gift = (x, y, w, h, col, tie, bow = true) => {
  S(R(x, y - h, x + w, y, 1), col, {lw: SET});
  flat(R(x + w / 2 - 3.4, y - h, x + w / 2 + 1.6, y - 0.8, 0), tie);
  L([ln([x + w / 2 - 2.4, y - h], [x + w / 2 - 2.4, y]), ln([x + w / 2 + 2.6, y - h], [x + w / 2 + 2.6, y])], {
    lw: 0.45,
  });
  if (!bow) return;
  for (const d of [-1, 1])
    S(
      curve(
        [
          [x + w / 2, y - h],
          [x + w / 2 + d * 8, y - h - 9],
          [x + w / 2 + d * 12, y - h - 3],
        ],
        true,
      ),
      tie,
      {lw: 0.65},
    );
  S(circ(x + w / 2, y - h - 1, 2.4), tie, {lw: 0.6});
};
// a cake: layers from the bottom up, each [half its width, height, colour]
const cake = (x, y, layers, ice) => {
  for (const [w, h, col] of layers) {
    const b = S(R(x - w, y - h, x + w, y, 1.6), col, {lw: 0.85});
    const n = Math.max(3, Math.round(w / 4.6)),
      d = (2 * w) / n;
    if (ice)
      S(
        {
          p: [
            [x - w, y - h],
            ...row(n, i => arc(x - w + d * (i + 0.5), y - h + 3, d / 2, 4.6 + ((i * 7) % 3), 180, 0, 8)).flat(),
            [x + w, y - h],
          ],
          z: true,
        },
        ice,
        {lw: 0.6, clip: b},
      );
    y -= h;
  }
  return y;
};
const hills = (pts, col, lw = 0.8) => {
  flat(curve([[-30, pts[0][1]], ...pts, [880, pts.at(-1)[1]], [880, 300], [-30, 300]], true), col);
  L(curve([[-30, pts[0][1]], ...pts, [880, pts.at(-1)[1]]]), {lw});
};

const rooms = {
  books() {
    const wall = '#a5d6c7',
      wood = '#fbeccb',
      edge = '#e6c994',
      back = '#3f8f86',
      cols = [C.TEAL, C.IVORY, C.ROSE, C.BUTTER, '#1c5b63', C.PEACH, C.PALE, C.OCHRE],
      soft = ['#5fae9f', C.IVORY, '#7fc0b0', C.PALE, '#3f8f86', '#f3cf9a'];
    flat(box(-9, -9, W + 9, Y), wall);
    flat([circ(400, 176, 150, 72), circ(560, 176, 150, 72)], '#bde3d6');
    // high along the wall: two long shelves
    for (const [y, x0, x1, s] of [
      [54, 262, 656, 2],
      [90, 262, 656, 5],
    ]) {
      books(x0 + 5, x1 - (s === 2 ? 90 : 8), y, soft, 25, s);
      if (s === 2) {
        S(circ(610, 38, 13), C.TEAL_L, {lw: 0.8});
        flat([circ(605, 34, 5, 4), circ(614, 42, 4, 3)], C.PALE);
        L(
          [
            curve([
              [606, 23],
              [596, 38],
              [610, 53],
            ]),
            ln([610, 52], [610, 54]),
          ],
          {lw: 1.2},
        );
        S(R(602, 51, 618, 54, 0.6), C.BROWN, {lw: 0.6});
      }
      S(R(x0, y, x1, y + 5, 0.8), wood, {lw: 0.9});
      L(
        [x0 + 24, (x0 + x1) / 2, x1 - 24].map(x => ln([x, y + 5], [x, y + 11], [x + 6, y + 5])),
        {lw: 0.8},
      );
    }
    // a low case behind the band
    S(R(270, 184, 652, Y, 1), wood, {lw: SET});
    S(R(278, 194, 644, Y - 6, 0.6), back, {lw: 0.7});
    books(284, 640, Y - 8, soft, 27, 3);
    S(R(264, 178, 658, 186, 1.2), edge, {lw: SET});
    // the two tall cases
    const tall = (x0, x1, seed) => {
      S(R(x0, 14, x1, Y, 1.2), wood, {lw: 1});
      S(R(x0 + 7, 24, x1 - 7, Y - 8, 0.6), back, {lw: 0.8});
      [56, 92, 128, 164, 198, 230].forEach((y, i) => {
        books(x0 + 10, x1 - 9 - ((i * 29 + seed * 13) % 34), y, cols, 26, seed + i * 3);
        if (i < 5) S(R(x0 + 5, y, x1 - 5, y + 4.6, 0.5), wood, {lw: 0.75});
      });
      S(R(x0 - 6, 8, x1 + 6, 17, 1.4), edge, {lw: SET});
    };
    tall(-14, 182, 1);
    tall(674, 862, 4);
    // the ladder on its rail
    L(ln([668, 34], [W + 9, 34]), {lw: 2.4});
    for (const x of [712, 744])
      S(
        chain(
          [
            [x - 12, Y + 1],
            [x + 8, 30],
          ],
          5,
          'ff',
        ),
        C.OCHRE,
        {lw: SET},
      );
    for (let i = 0; i < 8; i++) {
      const y = 50 + i * 24,
        x = 712 + 8 - ((y - 30) / 209) * 20;
      S(R(x - 1, y, x + 33, y + 4.6, 0.8), '#d99a50', {lw: 0.7});
    }
    [720, 752].forEach(x => S(circ(x, 34, 4.4), C.NIGHT, {lw: 0.6}));
    [701, 733].forEach(x => S(circ(x, Y + 1, 4), C.NIGHT, {lw: 0.6}));
    // the sign on its arm, with an open book
    L(
      [
        ln([182, 60], [252, 60]),
        curve([
          [182, 82],
          [196, 76],
          [204, 61],
        ]),
      ],
      {lw: 2},
    );
    L([ln([208, 60], [208, 68]), ln([240, 60], [240, 68])], {lw: 0.9});
    S(R(199, 67, 249, 98, 5), C.ROSE, {lw: 1});
    for (const d of [-1, 1])
      S(
        curve(
          [
            [224, 76],
            [224 + d * 9, 72.5],
            [224 + d * 18, 75],
            [224 + d * 18, 89],
            [224 + d * 9, 87],
            [224, 90.5],
          ],
          true,
          5,
        ),
        C.IVORY,
        {lw: 0.8},
      );
    L(
      [
        ln([224, 76], [224, 90]),
        ln([211, 78], [219, 79.5]),
        ln([211, 82.5], [219, 84]),
        ln([229, 79.5], [237, 78]),
        ln([229, 84], [237, 82.5]),
      ],
      {lw: 0.7},
    );
    // table, a pile of books, the cat on top, and a lamp bent over it
    pic.at(8, 0, () => {
      pole(80, 206, Y, 4, C.BROWN);
      pole(142, 206, Y, 4, C.BROWN);
      S(R(68, 200, 154, 207, 1.4), C.OCHRE, {lw: SET});
      [
        [82, 144, C.ROSE],
        [88, 140, C.PALE],
        [80, 138, '#1c5b63'],
        [86, 146, C.BUTTER],
      ].forEach(([a, b, c], i) => {
        const y = 200 - i * 9;
        S(R(a, y - 9, b, y, 1), c, {lw: 0.8});
        flat(R(b - 7, y - 7, b - 1, y - 2.4, 0), C.IVORY);
      });
      const fur = '#e58b4e';
      S(
        curve(
          [
            [84, 163],
            [85, 150],
            [98, 141],
            [116, 140],
            [130, 145],
            [138, 156],
            [136, 164],
            [110, 165],
          ],
          true,
        ),
        fur,
        {lw: 1},
      );
      L([ln([112, 141], [111, 148]), ln([119, 141], [118.4, 149]), ln([126, 144], [124.6, 150])], {
        lw: 1.5,
        ink: '#a8502a',
      });
      S(
        chain(
          [
            [137, 158],
            [128, 163.4],
            [112, 163.6],
            [104, 162],
          ],
          [6, 6, 5.4, 4.6],
        ),
        fur,
        {lw: 0.85},
      );
      S(poly(1.4, [84, 147], [84.5, 137], [91, 142]), fur, {lw: 0.8});
      S(poly(1.4, [96, 142], [102, 137.4], [103, 147]), fur, {lw: 0.8});
      S(circ(93.6, 151, 11, 9.4), fur, {lw: 0.95});
      L(
        [
          curve([
            [86, 151],
            [88.4, 153],
            [91, 151],
          ]),
          curve([
            [96, 151],
            [98.6, 153],
            [101, 151],
          ]),
        ],
        {lw: 0.9},
      );
      flat(circ(93.4, 154.4, 1.3, 1), C.ROSE);
      L([ln([83, 155], [76, 154]), ln([83, 157], [77, 159])], {lw: 0.45});
      L(
        curve([
          [52, Y - 2],
          [48, 150],
          [50, 92],
          [74, 70],
          [104, 76],
        ]),
        {lw: 2.4},
      );
      S(circ(52, Y - 1, 15, 3.4), C.NIGHT, {lw: 0.8});
      S(circ(108, 101, 5, 4.4), C.IVORY, {lw: 0.7});
      S(poly(2, [101, 76], [113, 76], [130, 101], [86, 101]), C.BUTTER, {lw: 1});
    });
    // arm chair at the right
    S(poly(4, [790, 176, 12], [W + 9, 172, 10], [W + 9, Y], [790, Y]), C.ROSE, {lw: SET});
    S(poly(3, [778, 198, 7], [800, 198, 7], [800, Y], [778, Y]), C.PINK, {lw: SET});
    L(ln([802, 214], [W, 214]), {lw: 0.8});
    boards(Y - 2, [Y + 12, Y + 30, Y + 52, Y + 80, Y + 114, Y + 154, Y + 202], '#d49a62', '#8f5a35', 2);
    L(ln([-9, Y - 2], [W + 9, Y - 2]), {lw: 1.1});
    rug(436, Y + 8, 296, 16, C.TEAL, C.PALE, '#7fc0b0');
    // a few left on the floor
    S(R(34, 292, 78, 301, 1), C.TEAL, {lw: 0.8});
    S(R(38, 283, 74, 292, 1), C.ROSE, {lw: 0.8});
    S(poly(1, [772, 300], [796, 294], [820, 300], [796, 309]), C.IVORY, {lw: 0.8});
    L([ln([796, 294], [796, 309]), ln([780, 300], [791, 298]), ln([801, 299], [812, 301])], {lw: 0.6});
  },
  party() {
    const wall = '#f8c64f',
      five = [C.PINK, C.TEAL_L, C.IVORY, '#5a63c4', C.PEACH];
    flat(box(-9, -9, W + 9, Y), wall);
    flat(
      row(60, i => circ(((i * 71) % 860) - 4, 18 + ((i * 43) % 190), 2.4)),
      '#fbd674',
    );
    // window to the garden
    S(R(330, 18, 566, 152, 2), C.IVORY, {lw: 1});
    const g = S(R(339, 27, 557, 143, 1), '#a9dcec', {lw: 0.8});
    flat(
      curve(
        [
          [320, 116],
          [390, 100],
          [470, 112],
          [580, 98],
          [580, 170],
          [320, 170],
        ],
        true,
      ),
      '#8cc98a',
      {clip: g},
    );
    S(circ(402, 84, 24, 22), '#5fae7a', {lw: 0.7, clip: g});
    L(ln([402, 92], [402, 130]), {lw: 2, clip: g});
    flat(
      curve(
        [
          [480, 52],
          [500, 44],
          [524, 50],
          [536, 58],
          [500, 62],
        ],
        true,
      ),
      C.IVORY,
      {clip: g},
    );
    for (const x of [444]) S(R(x, 24, x + 7, 146, 0.4), C.IVORY, {lw: 0.8});
    S(R(322, 148, 574, 156, 1), C.IVORY, {lw: 0.9});
    for (const d of [-1, 1]) {
      const x = v => 448 + d * v;
      S(poly(3, [x(142), 14], [x(96), 14], [x(100), 90], [x(122), 124], [x(116), 172], [x(146), 172]), C.PINK, {lw: 1});
      L([ln([x(130), 18], [x(134), 168]), ln([x(114), 18], [x(118), 110])], {lw: 0.6});
      S(R(...(d < 0 ? [x(146), 122, x(114), 129] : [x(114), 122, x(146), 129]), 2), C.BUTTER, {lw: 0.7});
    }
    L(ln([292, 13], [604, 13]), {lw: 3});
    // sofa behind the band
    S(poly(8, [286, 166, 14], [610, 166, 14], [610, Y], [286, Y]), '#3fa79b', {lw: 1});
    L([ln([448, 170], [448, 212]), ln([300, 212], [600, 212])], {lw: 0.8});
    // bunting over the whole wall
    flags(-14, 34, 156, 48, 20, 8, five);
    flags(156, 48, 312, 48, 18, 7, five);
    flags(312, 48, 584, 48, 16, 12, five);
    flags(584, 48, 700, 48, 14, 5, five);
    flags(700, 48, W + 14, 34, 20, 7, five);
    [156, 312, 584, 700].forEach(x => S(circ(x, 48, 3), C.ROSE, {lw: 0.6}));
    // presents with balloons tied to them
    gift(20, Y + 2, 58, 50, '#5a63c4', C.BUTTER);
    gift(84, Y + 4, 56, 40, C.PINK, C.IVORY, false);
    const knot = [112, 162];
    [
      [66, 92, 21, C.TEAL_L],
      [148, 84, 18, C.IVORY],
      [92, 122, 18, '#5a63c4'],
      [108, 84, 22, C.PINK],
      [134, 118, 17, C.CURT_L],
    ].forEach(([x, y, r, c]) => balloon(x, y, r, c, knot));
    gift(92, Y - 36, 40, 34, C.IVORY, C.TEAL_L);
    // the cake on its table
    S(R(690, 186, W + 9, Y, 1), C.IVORY, {lw: SET});
    S(
      {
        p: [
          [684, 180],
          [W + 9, 180],
          [W + 9, 194],
          ...row(7, i => arc(W + 9 - 12 - i * 24.4, 194, 12.2, 9, 0, 180, 8)).flat(),
          [684, 194],
        ],
        z: true,
      },
      C.PINK,
      {lw: 0.9},
    );
    S(R(732, 176, 750, 181, 0.6), C.TEAL_L, {lw: 0.7});
    S(circ(741, 174, 38, 3.6), C.TEAL_L, {lw: 0.8});
    const top = cake(
      741,
      173,
      [
        [31, 22, C.PEACH],
        [21, 18, C.IVORY],
      ],
      C.ROSE,
    );
    row(5, i => 725 + i * 8).forEach((x, i) => {
      S(R(x - 1.6, top - 13, x + 1.6, top, 0.3), [C.TEAL_L, C.IVORY, '#5a63c4'][i % 3], {lw: 0.55});
      S(
        curve(
          [
            [x, top - 22],
            [x + 2.6, top - 16],
            [x, top - 13.4],
            [x - 2.6, top - 16],
          ],
          true,
        ),
        C.PINK,
        {lw: 0.6},
      );
    });
    [800, 818].forEach((x, i) => {
      S(poly(1, [x - 5, 166], [x + 5, 166], [x + 4, 180], [x - 4, 180]), [C.TEAL_L, C.BUTTER][i], {lw: 0.7});
      L(ln([x + 1, 166], [x + 5, 156]), {lw: 1.2});
    });
    balloon(714, 88, 16, C.TEAL_L, [728, 178], -8);
    balloon(782, 92, 21, '#5a63c4', [776, 180], 6);
    balloon(818, 114, 18, C.CURT_L, [790, 180], 6);
    // floor with a rug and paper snow
    boards(Y - 6, [Y + 10, Y + 30, Y + 54, Y + 84, Y + 120, Y + 162], '#e88f80', '#b05a55', 3);
    L(ln([-9, Y - 6], [W + 9, Y - 6]), {lw: 1.1});
    rug(436, Y + 7, 300, 16, '#5a63c4', C.IVORY, C.PINK);
    row(46, i => {
      const x = (i * 193) % 850,
        y = Y + 30 + ((i * 67) % 170);
      flat(
        map(R(-3, -1.6, 3, 1.6, 0.2), frame([x, y], (i * 47) % 180)),
        [C.BUTTER, C.IVORY, C.TEAL_L, '#5a63c4', C.ROSE][i % 5],
      );
    });
  },
  wedding() {
    const sky = '#fadfd8',
      cloth = '#fffaf2',
      fold = '#e9cfc6',
      blooms = [C.PINK, C.IVORY, C.PEACH, C.IVORY, C.ROSE];
    flat(box(-9, -9, W + 9, HH), sky);
    flat(circ(236, 74, 20), '#fff1c4');
    flat(
      [
        curve(
          [
            [560, 52],
            [590, 42],
            [624, 48],
            [650, 58],
            [600, 62],
          ],
          true,
        ),
        curve(
          [
            [150, 40],
            [176, 32],
            [206, 40],
            [180, 48],
          ],
          true,
        ),
      ],
      '#fff3ec',
    );
    hills(
      [
        [60, 136],
        [190, 112],
        [330, 138],
        [500, 116],
        [660, 134],
        [790, 108],
      ],
      '#c3d9b4',
    );
    hills(
      [
        [80, 164],
        [240, 152],
        [430, 166],
        [620, 150],
        [780, 160],
      ],
      '#a3c896',
    );
    for (const [x, y, s, c] of [
      [250, 146, 0.8, '#86b383'],
      [276, 152, 0.6, '#6fa377'],
      [610, 142, 0.8, '#6fa377'],
      [638, 148, 0.6, '#86b383'],
      [690, 148, 1, '#86b383'],
    ]) {
      pole(x, y, y + 20 * s, 4 * s, C.BROWN, 0.7);
      S(circ(x, y - 12 * s, 16 * s, 19 * s), c, {lw: 0.8});
    }
    // two posts with white cloth, and the bulbs between them
    const posts = [166, 676];
    bulbs(-9, 40, 166, 52, 16, 7);
    bulbs(166, 52, 352, 60, 16, 7);
    bulbs(536, 60, 676, 52, 14, 6);
    bulbs(676, 52, W + 9, 40, 16, 7);
    for (const x of posts) pole(x, 44, Y, 5, '#b9835a');
    for (const [x, d] of [
      [166, -1],
      [676, 1],
    ]) {
      S(
        curve(
          [
            [x, 46],
            [x + d * 50, 74],
            [x + d * 104, 62],
            [x + d * 190, 36],
            [x + d * 190, 14],
            [x + d * 100, 34],
            [x + d * 40, 40],
          ],
          true,
        ),
        cloth,
        {lw: 0.95},
      );
      L(
        [
          curve([
            [x + d * 6, 46],
            [x + d * 60, 62],
            [x + d * 120, 50],
            [x + d * 186, 28],
          ]),
          curve([
            [x + d * 8, 45],
            [x + d * 60, 52],
            [x + d * 120, 41],
          ]),
        ],
        {lw: 0.6, ink: '#b98f8a'},
      );
      S(
        curve(
          [
            [x - 4, 46],
            [x + 6, 46],
            [x + 9, 96],
            [x + 5, 140],
            [x - 9, 142],
            [x - 6, 96],
          ],
          true,
        ),
        cloth,
        {lw: 0.9},
      );
      L(ln([x + 1, 52], [x, 134]), {lw: 0.6, ink: '#b98f8a'});
      leaf(x - 2, 48, 150, 15, 7, GREEN);
      leaf(x + 2, 48, 30, 15, 7, GREEN);
      flower(x - 5, 45, 7, C.PINK);
      flower(x + 6, 47, 6, C.PEACH);
    }
    // the arch of flowers
    const A = [
      [356, Y - 4],
      [354, 160],
      [360, 96],
      [392, 56],
      [444, 40],
      [496, 56],
      [528, 96],
      [534, 160],
      [532, Y - 4],
    ];
    S(
      chain(
        curve(A).p.filter((_, i) => i % 3 === 0 || i === 64),
        6,
        'ff',
      ),
      cloth,
      {lw: 0.9},
    );
    S(
      curve(
        [
          [364, 92],
          [390, 62],
          [444, 48],
          [412, 76],
          [388, 108],
          [376, 150],
          [366, 156],
        ],
        true,
      ),
      cloth,
      {lw: 0.8},
    );
    S(
      curve(
        [
          [524, 92],
          [498, 62],
          [444, 48],
          [476, 76],
          [500, 108],
          [512, 150],
          [522, 156],
        ],
        true,
      ),
      cloth,
      {lw: 0.8},
    );
    L(
      [
        curve([
          [374, 146],
          [380, 104],
          [402, 74],
        ]),
        curve([
          [514, 146],
          [508, 104],
          [486, 74],
        ]),
      ],
      {lw: 0.6, ink: '#b98f8a'},
    );
    const on = curve(A).p;
    for (let i = 5; i < on.length - 5; i += 3) {
      const [x, y] = on[i];
      leaf(x, y, (i * 67) % 360, 15, 7, i % 2 ? GREEN : '#5a9a6a', 1, false);
      leaf(x, y, (i * 67 + 170) % 360, 14, 7, i % 2 ? '#5a9a6a' : GREEN, 1, false);
    }
    for (let i = 6, k = 0; i < on.length - 6; i += 4, k++)
      flower(
        on[i][0] + ((k * 5) % 7) - 3,
        on[i][1] + ((k * 3) % 5) - 2,
        6 + ((k * 3) % 4),
        blooms[k % 5],
        k % 5 === 1 || k % 5 === 3 ? C.BUTTER : C.PALE,
      );
    // left: a stand with a vase of flowers
    S(poly(1, [98, 186], [134, 186], [130, Y], [102, Y]), cloth, {lw: SET});
    L([ln([110, 192], [111, Y - 6]), ln([122, 192], [121, Y - 6])], {lw: 0.6, ink: '#b98f8a'});
    S(R(92, 179, 140, 187, 1.4), cloth, {lw: SET});
    for (const [a, l] of [
      [-170, 30],
      [-10, 30],
      [-140, 32],
      [-40, 32],
      [-112, 30],
      [-66, 30],
      [-90, 34],
    ])
      leaf(116, 150, a, l, 10, a % 4 ? GREEN : '#5a9a6a');
    [
      [96, 140, 9, C.PINK],
      [136, 139, 9, C.PEACH],
      [106, 124, 9, C.IVORY],
      [127, 122, 9.5, C.ROSE],
      [116, 138, 10, C.IVORY],
      [116, 110, 7.5, C.PINK],
    ].forEach(([x, y, r, c]) => flower(x, y, r, c, c === C.IVORY ? C.BUTTER : C.PALE));
    S(
      curve(
        [
          [106, 150],
          [126, 150],
          [128, 160],
          [121, 172],
          [124, 179],
          [108, 179],
          [111, 172],
          [104, 160],
        ],
        true,
        5,
      ),
      C.TEAL_L,
      {lw: 0.9},
    );
    // chairs for the guests far left
    for (const x of [22, 60]) {
      S(R(x, 158, x + 26, 164, 1), cloth, {lw: 0.8});
      L(
        [
          ln([x + 2, 160], [x + 2, Y]),
          ln([x + 24, 160], [x + 24, Y]),
          ln([x + 9, 164], [x + 9, 196]),
          ln([x + 17, 164], [x + 17, 196]),
        ],
        {lw: 1.3},
      );
      S(R(x - 2, 196, x + 28, 203, 1.6), C.PEACH, {lw: 0.8});
    }
    // right: the tall cake on a white cloth
    S(poly(2, [698, 184], [W - 22, 184], [W - 14, Y], [690, Y]), cloth, {lw: SET});
    L(
      row(6, i => ln([712 + i * 20, 194], [708 + i * 21, Y - 2])),
      {lw: 0.6, ink: '#b98f8a'},
    );
    S(circ(759, 184, 65, 4.6), cloth, {lw: 0.9});
    S(circ(748, 180, 33, 3.6), BRASS, {lw: 0.8});
    const t = cake(
      748,
      179,
      [
        [28, 24, C.IVORY],
        [21, 22, C.PEACH],
        [14.5, 20, C.IVORY],
        [8.5, 15, C.PEACH],
      ],
      cloth,
    );
    [
      [728, 154, 5, C.PINK],
      [735, 157, 4, C.ROSE],
      [764, 133, 5, C.PINK],
      [737, 112, 4.4, C.ROSE],
      [748, t - 5, 6.4, C.PINK],
    ].forEach(([x, y, r, c]) => flower(x, y, r, c, C.PALE));
    [800, 812].forEach(x => {
      S(poly(1, [x - 4, 156], [x + 4, 156], [x + 1.4, 170], [x - 1.4, 170]), C.BUTTER, {lw: 0.7});
      L([ln([x, 170], [x, 181]), ln([x - 4, 181.6], [x + 4, 181.6])], {lw: 0.8});
    });
    // grass, and a white cloth to play on
    flat(
      curve(
        [
          [-30, Y - 8],
          [200, Y - 12],
          [500, Y - 8],
          [880, Y - 12],
          [880, 500],
          [-30, 500],
        ],
        true,
      ),
      '#bfd796',
    );
    L(
      curve([
        [-9, Y - 9],
        [200, Y - 12],
        [500, Y - 8],
        [W + 9, Y - 11],
      ]),
      {lw: 1},
    );
    S(poly(2, [122, Y - 6], [738, Y - 6], [768, Y + 18], [92, Y + 18]), '#f0c9b8', {lw: SET});
    L([ln([112, Y + 4], [748, Y + 4]), ln([104, Y + 11], [756, Y + 11])], {lw: 0.5, ink: '#b98f8a'});
    L(
      row(38, i => {
        const x = (i * 137) % 850,
          y = Y + 36 + ((i * 53) % 150);
        return ln([x, y], [x + 2, y - 7], [x + 4, y]);
      }),
      {lw: 0.6, ink: '#6f9a5e'},
    );
    row(26, i =>
      flat(
        circ((i * i * 37 + i * 211) % 850, Y + 34 + ((i * 97) % 160), 3, 1.8, (i * 40) % 180),
        [C.PINK, C.IVORY, '#f7b8a8'][i % 3],
      ),
    );
  },
  lobby() {
    const wall = '#2c6a47',
      panel = '#357a53',
      dark = '#6b2a24',
      stone = '#f3e6c8',
      lit = '#ffe9b0';
    flat(box(-9, -9, W + 9, Y), wall);
    for (const [a, b] of [
      [250, 272],
      [618, 664],
    ])
      S(R(a, 56, b, 176, 1), panel, {lw: 0.6, ink: '#1c4a33'});
    S(R(-9, 10, W + 9, 20, 1), BRASS, {lw: 0.9});
    L(ln([-9, 28], [W + 9, 28]), {lw: 0.6, ink: '#1c4a33'});
    // tall windows with the street outside
    for (const x of [338, 550]) {
      const hole = d => ({
        p: [
          [x - 40 + d, 204 - d],
          [x - 40 + d, 72],
          ...arc(x, 72, 40 - d, 40 - d, 180, 360, 16),
          [x + 40 - d, 204 - d],
        ],
        z: true,
      });
      S(hole(-6), BRASS, {lw: 1});
      const g = S(hole(0), lit, {lw: 0.8});
      flat(
        [
          poly(0, [x - 44, 210], [x - 44, 112], [x - 26, 98], [x - 8, 112], [x - 8, 210]),
          poly(0, [x + 6, 210], [x + 6, 92], [x + 44, 92], [x + 44, 210]),
        ],
        '#f3c877',
        {clip: g},
      );
      flat(
        [
          R(x - 8, 128, x + 6, 210),
          R(x - 24, 116, x - 17, 128),
          R(x + 13, 102, x + 19, 113),
          R(x + 13, 122, x + 19, 133),
        ],
        '#e2a65c',
        {clip: g},
      );
      L([ln([x, 34], [x, 202]), ln([x - 39, 72], [x + 39, 72]), ln([x - 39, 138], [x + 39, 138])], {lw: 1.6, clip: g});
      for (const d of [-1, 1]) {
        const q = v => x + d * v;
        S(
          curve(
            [
              [q(48), 34],
              [q(28), 34],
              [q(33), 90],
              [q(41), 132],
              [q(38), 206],
              [q(56), 206],
              [q(54), 120],
            ],
            true,
          ),
          C.CURT,
          {lw: 0.9},
        );
        L(
          curve([
            [q(44), 38],
            [q(47), 120],
            [q(47), 200],
          ]),
          {lw: 0.6},
        );
        S(circ(q(45), 133, 6, 3), C.BUTTER, {lw: 0.6});
      }
      S(R(x - 58, 26, x + 58, 38, 2), C.CURT_D, {lw: 0.9});
    }
    // the great lamp
    L(ln([444, -9], [444, 42]), {lw: 1.8});
    S(R(434, 36, 454, 43, 1.5), BRASS, {lw: 0.8});
    for (const [y, w] of [
      [42, 24],
      [58, 40],
      [75, 26],
    ]) {
      S(R(444 - w, y, 444 + w, y + 15, 2), C.PALE, {lw: 0.9});
      L(
        row(Math.round(w / 4), i => ln([444 - w + 5 + i * 8, y + 3], [444 - w + 5 + i * 8, y + 13])),
        {lw: 0.5, ink: '#c4853c'},
      );
      S(R(444 - w - 2, y - 1, 444 + w + 2, y + 3, 1), BRASS, {lw: 0.7});
    }
    S(circ(444, 93, 4.4), BRASS, {lw: 0.7});
    // left: pigeonholes with keys and letters
    S(R(8, 40, 238, 146, 1.6), dark, {lw: 1});
    S(R(0, 33, 246, 43, 1.6), BRASS, {lw: SET});
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 9; c++) {
        const x = 15 + c * 24.4,
          y = 48 + r * 24;
        S(R(x, y, x + 21, y + 20, 0.6), '#3f1a20', {lw: 0.6});
        const k = (c * 5 + r * 7) % 6;
        if (k < 3) {
          flat(circ(x + 10, y + 5, 1.5), C.IVORY);
          L(ln([x + 10, y + 5], [x + 10, y + 9]), {lw: 1, ink: BRASS});
          S(R(x + 7, y + 8, x + 13, y + 17, 1.6), [BRASS, C.CURT_L, BRASS][k], {lw: 0.5});
        } else if (k === 4)
          S(poly(0.4, [x + 4, y + 19], [x + 7, y + 6], [x + 17, y + 8], [x + 15, y + 19]), C.IVORY, {lw: 0.5});
      }
    // the desk, the bell, a lamp and the guest book
    S(R(-9, 176, 152, Y, 1), dark, {lw: SET});
    for (const x of [6, 56, 106]) S(R(x, 186, x + 40, Y - 8, 1), '#8a3a2c', {lw: 0.7});
    S(R(-9, 168, 158, 178, 2), stone, {lw: SET});
    S({p: [...arc(118, 164, 15, 14, 180, 360, 14)], z: true}, BRASS, {lw: 0.95});
    S(R(100, 163, 136, 168, 1.6), C.NIGHT, {lw: 0.7});
    S(circ(118, 148.6, 3), BRASS, {lw: 0.8});
    flat(circ(111, 156, 1.6, 3.4, 24), C.IVORY);
    K.lamp(36, 168, 1.6, C.BUTTER);
    S(poly(1, [60, 168], [66, 159], [88, 159], [92, 168]), C.IVORY, {lw: 0.8});
    // right: palms, and the cart with the bags
    palm(700, Y, 128, 1.05, '#69ad62');
    pot(700, Y, 1.5, C.CURT_L);
    palm(822, Y, 150, 1.25, '#69ad62');
    pot(822, Y, 1.6, C.CURT_L);
    const cart = {lw: 3.6, ink: BRASS};
    S(R(716, 214, 806, 222, 1.4), C.CURT, {lw: SET});
    S(R(724, 176, 778, 214, 3), C.OCHRE, {lw: SET});
    L([ln([736, 177], [736, 213]), ln([766, 177], [766, 213])], {lw: 0.9});
    S(R(782, 166, 800, 214, 2.4), C.BLUE, {lw: SET});
    S(R(730, 150, 774, 176, 3), C.PINK, {lw: SET});
    L(
      [
        curve([
          [744, 150],
          [752, 144],
          [760, 150],
        ]),
        ln([730, 162], [774, 162]),
      ],
      {lw: 1.3},
    );
    S(circ(752, 162, 3), BRASS, {lw: 0.6});
    K.hat(788, 165, C.IVORY, C.ROSE, 3);
    const hoop = {p: [[720, 216], [720, 128], ...arc(761, 128, 41, 34, 180, 360, 18), [802, 216]], z: false};
    L(hoop, {lw: 5.4});
    L(hoop, cart);
    S(circ(761, 94, 4), BRASS, {lw: 0.8});
    [730, 792].forEach(x => {
      S(circ(x, Y - 7, 8), C.NIGHT, {lw: 0.8});
      S(circ(x, Y - 7, 3), BRASS, {lw: 0.6});
    });
    // a floor of stone, light and dark
    flat(box(-9, Y - 2, W + 9, HH + 9), stone);
    const ys = [Y - 2, Y + 14, Y + 36, Y + 66, Y + 106, Y + 158, Y + 222],
      px = (i, y) => 444 + (i - 9) * (66 + (y - Y) * 0.42);
    for (let r = 0; r < 6; r++)
      for (let i = 0; i < 18; i++)
        if ((i + r) % 2)
          flat(
            {
              p: [
                [px(i, ys[r]), ys[r]],
                [px(i + 1, ys[r]), ys[r]],
                [px(i + 1, ys[r + 1]), ys[r + 1]],
                [px(i, ys[r + 1]), ys[r + 1]],
              ],
              z: true,
            },
            '#cfd9b4',
          );
    L([...ys.map(y => ln([-9, y], [W + 9, y])), ...row(19, i => ln([px(i, Y - 2), Y - 2], [px(i, HH), HH]))], {
      lw: 0.55,
      ink: '#8f9a78',
    });
    L(ln([-9, Y - 2], [W + 9, Y - 2]), {lw: 1.1});
    rug(436, Y + 7, 292, 15, C.CURT, BRASS, C.CURT_L);
  },
  mall() {
    const wall = '#cbb7e6',
      wall2 = '#b39ad6',
      white = '#fbf5ff',
      glass = '#bfe6ee',
      steel = '#8d7fb5';
    flat(box(-9, -9, W + 9, Y), wall);
    // glass roof
    const roof = S(poly(0.6, [-9, -9], [W + 9, -9], [W + 9, 46], [600, 46], [444, 14], [288, 46], [-9, 46]), glass, {
      lw: 1,
    });
    flat(
      [
        curve(
          [
            [60, 20],
            [100, 10],
            [140, 18],
            [100, 26],
          ],
          true,
        ),
        curve(
          [
            [640, 16],
            [690, 8],
            [730, 18],
            [690, 24],
          ],
          true,
        ),
      ],
      white,
      {clip: roof},
    );
    L([...row(24, i => ln([444 + (i - 11.5) * 30, -9], [444 + (i - 11.5) * 44, 60])), ln([-9, 18], [W + 9, 18])], {
      lw: 1.2,
      ink: steel,
      clip: roof,
    });
    L(ln([-9, 47], [288, 47], [444, 15], [600, 47], [W + 9, 47]), {lw: 3.4});
    const awning = (x0, x1, y, h, a, b) => {
      const n = Math.round((x1 - x0) / 15),
        d = (x1 - x0) / n;
      for (let i = 0; i < n; i++) {
        const x = x0 + i * d;
        S(
          {
            p: [
              [x + 3, y],
              [x + d + 3 * (i === n - 1 ? -1 : 1), y],
              [x + d, y + h],
              ...arc(x + d / 2, y + h, d / 2, 6, 0, 180, 8),
              [x, y + h],
            ],
            z: true,
          },
          i % 2 ? a : b,
          {lw: 0.7},
        );
      }
      S(R(x0, y - 5, x1, y + 1, 1), a, {lw: 0.8});
    };
    // the wide shop behind the band, quiet
    S(R(280, 60, 612, Y, 1), wall2, {lw: SET});
    const mid = S(R(292, 92, 600, 214, 1), '#efe6fa', {lw: 0.9});
    flat(box(280, 170, 620, 220), '#ddcff0', {clip: mid});
    L([ln([395, 96], [395, 212]), ln([498, 96], [498, 212])], {lw: 1.2});
    L([ln([410, 150], [440, 104]), ln([300, 160], [318, 132]), ln([574, 130], [592, 104])], {lw: 0.8, ink: wall2});
    // a shoe and a bag on their blocks
    S(R(366, 172, 392, 214, 1), white, {lw: 0.8});
    S(poly(1.4, [367, 172], [367, 157], [375, 157], [379, 164], [391, 167, 3], [391, 172]), C.ROSE, {lw: 0.85});
    S(R(502, 168, 530, 214, 1), white, {lw: 0.8});
    L(
      curve([
        [509, 150],
        [516, 139],
        [523, 150],
      ]),
      {lw: 1.6},
    );
    S(poly(1.6, [505, 149], [527, 149], [530, 168], [502, 168]), C.TEAL_L, {lw: 0.85});
    K.lamp(330, 214, 2.6, C.BUTTER);
    S(R(550, 186, 588, 214, 1), white, {lw: 0.8});
    S(R(556, 176, 582, 186, 1.4), C.PEACH, {lw: 0.8});
    K.hat(569, 174, '#5a63c4', C.IVORY, 0);
    awning(276, 616, 66, 20, '#8f6cc4', white);
    // left: a shop with two people of wood in the window
    S(R(-9, 56, 166, Y, 1), wall2, {lw: SET});
    const win = S(R(-2, 88, 156, 212, 1), C.PALE, {lw: 0.9});
    flat(box(-9, 186, 170, 220), '#f3cf9a', {clip: win});
    const body = (x, coat, skirt) => {
      const m = '#e9b98f';
      pole(x, 178, 212, 3, C.BROWN, 0.6);
      S(circ(x, 212, 11, 2.6), C.BROWN, {lw: 0.6});
      S(poly(3, [x - 7, 148], [x + 7, 148], [x + 17, 190], [x - 17, 190]), skirt, {lw: 0.9});
      S(
        chain(
          [
            [x - 11, 128],
            [x - 17, 144],
            [x - 9, 156],
          ],
          [6, 5, 4],
        ),
        m,
        {lw: 0.8},
      );
      S(
        chain(
          [
            [x + 11, 128],
            [x + 17, 144],
            [x + 18, 160],
          ],
          [6, 5, 4],
        ),
        m,
        {lw: 0.8},
      );
      S(poly(4, [x - 13, 122], [x + 13, 122], [x + 8, 150], [x - 8, 150]), coat, {lw: 0.95});
      pole(x, 114, 123, 5, m, 0.7);
      S(circ(x, 107, 7.6, 9.4), m, {lw: 0.9});
    };
    body(48, C.TEAL_L, C.BUTTER);
    body(118, C.PINK, '#5a63c4');
    K.hat(118, 101, C.BUTTER, C.ROSE, -5);
    S(R(76, 192, 92, 212, 1), C.ROSE, {lw: 0.8});
    awning(-14, 170, 64, 20, C.TEAL_L, white);
    // the clock
    L(ln([226, 47], [226, 65]), {lw: 2.4});
    S(circ(226, 82, 18), '#5a3f8a', {lw: 1});
    S(circ(226, 82, 13.6), C.IVORY, {lw: 0.8});
    L([ln([226, 82], [226, 73]), ln([226, 82], [233, 85])], {lw: 1.7});
    L(
      row(12, i => {
        const a = (i * Math.PI) / 6;
        return ln([226 + 11 * Math.cos(a), 82 + 11 * Math.sin(a)], [226 + 12.6 * Math.cos(a), 82 + 12.6 * Math.sin(a)]);
      }),
      {lw: 0.8},
    );
    // right: the floor above, and the moving stairs that go up to it
    S(R(790, 116, W + 9, 130, 1), white, {lw: SET});
    flat(box(794, 131, W + 9, Y), wall2);
    const up = (x, dy = 0) => [x, 226 - (x - 632) * 0.71 + dy]; // the slope
    S(poly(4, [600, Y], [622, 226], [632, 226], up(782), [W + 9, 119], [W + 9, 136], up(796, 26), [676, Y]), white, {
      lw: 1,
    });
    const side = S(
      poly(5, [612, 226], [612, 196, 12], [636, 194, 8], up(778, -32), [W + 9, 87], [W + 9, 119], up(782), [632, 226]),
      '#d8f0f4',
      {lw: 0.8},
    );
    const st = [];
    for (let x = 634; x < 782; x += 11) st.push(up(x, -4), [x + 11, up(x, -4)[1]]);
    S(poly(0, ...st, up(782), [632, 226]), '#7f6bb0', {lw: 0.8, clip: side});
    L(
      [660, 700, 740].map(x => ln(up(x, -30), up(x, -6))),
      {lw: 0.8, ink: steel},
    );
    const rail = open([[620, 224], [610, 208], [618, 194], [638, 192], up(778, -34), [W + 9, 86]], 8);
    L(rail, {lw: 5.4});
    L(rail, {lw: 2, ink: C.PINK});
    // somebody's shopping goes up alone
    const [bx, by] = up(735, -5);
    S(R(bx - 8, by - 21, bx + 9, by, 1), C.BUTTER, {lw: 0.85});
    L(
      curve([
        [bx - 4, by - 21],
        [bx + 0.5, by - 29],
        [bx + 5, by - 21],
      ]),
      {lw: 1},
    );
    // plants in a long box
    [716, 742, 768, 794, 820].forEach((x, i) => {
      for (const [a, l] of [
        [-60, 26],
        [-120, 26],
        [-90, 34],
      ])
        leaf(x, 212, a + i * 3 - 6, l + ((i * 5) % 8), 10, i % 2 ? '#3f9a6c' : GREEN);
    });
    S(R(698, 210, 838, Y + 2, 3), C.PEACH, {lw: SET});
    L(ln([700, 217], [836, 217]), {lw: 0.7});
    // shining floor
    flat(box(-9, Y - 4, W + 9, HH + 9), '#efe1ee');
    const ys = [Y + 12, Y + 34, Y + 64, Y + 104, Y + 156];
    flat(
      row(5, i => ({
        p: [
          [90 + i * 150, Y - 4],
          [130 + i * 150, Y - 4],
          [78 + i * 200, HH],
          [0 + i * 200, HH],
        ],
        z: true,
      })),
      '#f8eff8',
    );
    L(
      [
        ...ys.map(y => ln([-9, y], [W + 9, y])),
        ...row(17, i => ln([444 + (i - 8) * 60, Y - 4], [444 + (i - 8) * 142, HH])),
      ],
      {lw: 0.55, ink: '#b79fc4'},
    );
    L(ln([-9, Y - 4], [W + 9, Y - 4]), {lw: 1.1});
    rug(436, Y + 6, 290, 14, '#8f6cc4', C.IVORY, C.PINK);
  },
};

// people seen from behind: x, the foot, who, size
const guests = {
  books: [
    C.PALE,
    [
      [104, 394, 1, 1.6],
      [214, 386, 3, 1.4],
      [452, 398, 0, 1.6],
      [700, 392, 2, 1.7],
    ],
  ],
  party: [
    C.BUTTER,
    [
      [92, 398, 4, 1.7],
      [196, 384, 2, 1.3],
      [300, 398, 1, 1.6],
      [470, 382, 0, 1.25],
      [590, 398, 3, 1.7],
      [722, 392, 2, 1.5],
    ],
  ],
  wedding: [
    C.IVORY,
    [
      [110, 396, 3, 1.6],
      [204, 392, 0, 1.6],
      [330, 400, 1, 1.5],
      [580, 394, 4, 1.6],
      [676, 398, 2, 1.5],
      [764, 392, 3, 1.4],
    ],
  ],
  lobby: [
    BRASS,
    [
      [120, 398, 2, 1.7],
      [330, 390, 1, 1.5],
      [426, 398, 3, 1.6],
      [610, 394, 4, 1.6],
      [728, 400, 0, 1.7],
    ],
  ],
  mall: [
    C.PINK,
    [
      [84, 396, 0, 1.6],
      [180, 388, 3, 1.4],
      [310, 400, 4, 1.7],
      [540, 390, 2, 1.4],
      [628, 398, 1, 1.6],
      [748, 394, 0, 1.5],
    ],
  ],
};
const stage = {
  lights() {
    // four thin poles, two of them behind the bass player and the guitarist, and coloured bulbs between
    const top = [
        [158, 68],
        [322, 64],
        [566, 64],
        [698, 68],
      ],
      cols = [C.PINK, C.BUTTER, C.TEAL_L, C.IVORY, '#5f8fe0'];
    for (const [x, y] of top) {
      pole(x, y - 4, Y - 1, 3.4, C.OCHRE, 0.8);
      S(circ(x, Y - 1, 11, 2.6), C.BROWN, {lw: 0.7});
    }
    const string = (a, b, sag, n) => {
      F(curve(row(13, i => rope(...a, ...b, sag)(i / 12))), null, {stroke: C.PALE, sw: 1.8});
      bulbs(...a, ...b, sag, n, cols, 1.5);
    };
    string(top[0], top[1], 18, 7);
    string(top[1], top[2], 18, 11);
    string(top[2], top[3], 15, 6);
    for (const [x, y] of top) S(circ(x, y - 4, 4), C.ROSE, {lw: 0.8});
  },
  spots() {
    // a stand at each side with two lamps. where: the x of the lamp and of the middle of its light on the floor
    const lamps = [
      [64, 330, C.BUTTER],
      [102, 206, C.PINK],
      [750, 560, C.BUTTER],
      [790, 660, C.TEAL_L],
    ].map(([x, to, col]) => ({x, to, col, m: frame([x, 82], (Math.atan2(Y - 82, to - x) * 180) / Math.PI)}));
    for (const {to, col, m} of lamps) {
      const [a, b] = [m(14, -9), m(14, 9)];
      flat({p: [a, b, [to - 62, Y - 3], [to + 62, Y - 3]], z: true}, col + '52', {rigid: true});
    }
    for (const x of [78, 782]) {
      L([ln([x, 200], [x - 22, Y - 1]), ln([x, 200], [x + 22, Y - 1])], {lw: 3});
      pole(x, 60, 216, 5, '#8d86a8');
      S(R(x - 4.6, 150, x + 4.6, 157, 1), C.NIGHT, {lw: 0.6});
      S(R(x < 400 ? 52 : 738, 56, x < 400 ? 114 : 802, 62, 1), '#8d86a8', {lw: 0.9});
    }
    for (const {x, col, m} of lamps) {
      L([ln([x, 62], [x - 7, 70], [x - 5, 82]), ln([x, 62], [x + 7, 70], [x + 5, 82])], {lw: 1.6});
      S(map(poly(2, [-13, -7, 4], [3, -8.4], [14, -11], [14, 11], [3, 8.4], [-13, 7, 4]), m), '#4a3f6b', {lw: 1});
      L(map(ln([3, -8], [3, 8]), m), {lw: 0.8});
      S(map(circ(14, 0, 3.4, 11), m), col, {lw: 0.9});
    }
  },
  star() {
    // it stands on two legs behind the drummer
    const [X, YY] = [444, 108],
      spike = (R0, r0, k = 5) =>
        row(k * 2, i => {
          const a = ((i * 180) / k - 90) * (Math.PI / 180),
            q = i % 2 ? r0 : R0;
          return [X + q * Math.cos(a), YY + q * Math.sin(a)];
        });
    for (const d of [-1, 1])
      S(
        chain(
          [
            [X + d * 34, 160],
            [X + d * 44, Y - 1],
          ],
          5,
          'ff',
        ),
        C.BROWN,
        {lw: 0.9},
      );
    L(ln([X - 38, 206], [X + 38, 206]), {lw: 2.4});
    S(rpoly(spike(96, 58), 7), C.ROSE, {lw: 1.3});
    S(rpoly(spike(73, 44), 5), '#4b2a6e', {lw: 1});
    // bulbs along the edge
    const e = spike(82.5, 50);
    e.forEach((a, i) => {
      const b = e[(i + 1) % e.length];
      for (const t of [0, 1 / 3, 2 / 3])
        S(
          circ(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 3.7),
          (i * 3 + Math.round(t * 3)) % 2 ? C.IVORY : C.BUTTER,
          {lw: 0.65},
        );
    });
    // two notes on one beam
    const m = pic.newMerge();
    for (const [x, y] of [
      [425, 99],
      [459, 94],
    ])
      S(circ(x, y, 8.4, 6.2, -20), C.BUTTER, {lw: 1, merge: m});
    S(
      poly(0.6, [429, 100], [429, 68], [467, 62], [467, 94], [462.4, 94], [462.4, 74], [433.6, 78.6], [433.6, 100]),
      C.BUTTER,
      {lw: 1, merge: m},
    );
  },
};
if (what === 'guests') {
  const [rim, list] = guests[name];
  list.forEach(([x, y, k, s], i) => K.guest(x, y, k, rim, {s, lean: (x % 9) - 4}));
} else (what === 'stage' ? stage : rooms)[name]();
fs.writeFileSync(out, pic.svg());
