// One set for each place, without the band: js/draw/people.js puts them in. node places.mjs <place> [room | guests] <file.svg>
// place: garage openmic bar studio van jazz pop classical. 844 by 450, floor at y 238.
import fs from 'node:fs';
import {PLUM, arc, chain, circ, curve, frame, map, open, picture, rpoly} from './lib.mjs';
import {C, kit} from './kit.mjs';
import {H, hallKit} from './hall.mjs';
const [place, what = 'room', out] = process.argv.slice(2);
const W = 844,
  HH = 450,
  Y = 238,
  SET = 0.95;
const pic = picture(W, HH),
  {S, L, F, G, at} = pic,
  K = kit(pic);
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
const box = (x0, y0, x1, y1) =>
  open([
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ]);
const ln = (...p) => open(p);
const flat = (p, c, o = {}) => F(p, c, {still: true, ...o});
const calm = false;
const plant = (x, y, s = 1, pot = C.OCHRE, col = '#2f7d5a') => {
  // a pot plant
  for (const [a, l, w] of [
    [-62, 30, 7],
    [-35, 36, 8],
    [-90, 40, 8],
    [-118, 34, 8],
    [-146, 28, 7],
  ]) {
    const m = frame([x, y - 14 * s], a, 1, s);
    S(
      map(
        curve(
          [
            [0, 0],
            [l * 0.5, -w / 2],
            [l, 0],
            [l * 0.5, w / 2],
          ],
          true,
        ),
        m,
      ),
      col,
      {lw: 0.7},
    );
    L(map(ln([2, 0], [l * 0.8, 0]), m), {lw: 0.4});
  }
  S(
    rpoly(
      [
        [x - 9 * s, y - 16 * s],
        [x + 9 * s, y - 16 * s],
        [x + 7 * s, y],
        [x - 7 * s, y],
      ],
      1,
    ),
    pot,
    {lw: SET},
  );
};
const hang = (x, y, l, col = '#2f7d5a', pot = C.OCHRE) => {
  // a hanging plant
  L([ln([x, y], [x - 8, y + l]), ln([x, y], [x + 8, y + l])], {lw: 0.5});
  for (const [dx, h] of [
    [-9, 24],
    [-3, 34],
    [4, 27],
    [9, 18],
  ]) {
    L(
      curve([
        [x + dx * 0.6, y + l],
        [x + dx * 1.3, y + l + h * 0.5],
        [x + dx, y + l + h],
      ]),
      {lw: 0.8},
    );
    flat(
      [0.4, 0.65, 0.9].flatMap(k => [
        circ(x + dx * 1.2 - 2.6, y + l + h * k, 2.8, 1.7),
        circ(x + dx * 1.2 + 2.6, y + l + h * k + 2, 2.8, 1.7),
      ]),
      col,
    );
  }
  S({p: [[x - 10, y + l], [x + 10, y + l], ...arc(x, y + l, 10, 9, 0, 180)], z: true}, pot, {lw: 0.8});
};
const bulbs = (x0, y0, x1, y1, sag, k = 9, cols = [C.BUTTER, C.IVORY]) => {
  const q = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
  L(curve(Array.from({length: 13}, (_, i) => q(i / 12))), {lw: 0.9});
  for (let i = 0; i < k; i++) {
    const p = q((i + 0.5) / k);
    S(circ(p[0], p[1] + 4.6, 3, 3.7), cols[i % cols.length], {lw: 0.55});
  }
};
const boards = (y0, ys, col, dark, x0 = -9, x1 = W + 9, seed = 1) => {
  flat(box(x0, y0, x1, HH + 9), col);
  L(
    ys.map((y, i) => ln([x0, y], [x1, y + (i % 2 ? 0.8 : -0.6)])),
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
const books = (x, y, w, cols, h = 20) => {
  let u = x,
    i = 0;
  while (u < x + w - 5) {
    const bw = 4.5 + ((i * 37) % 4),
      bh = h - ((i * 23) % 7);
    S(R(u, y - bh, u + bw, y, 0.4), cols[i++ % cols.length], {lw: 0.6});
    u += bw + 0.5;
  }
};
const spk = (x, y, w, h, col = C.NIGHT, cone = C.WINE) => {
  S(R(x, y - h, x + w, y, 1.5), col, {lw: SET});
  const r = w * 0.32;
  S(circ(x + w / 2, y - r - 6, r), cone, {lw: 0.7});
  S(circ(x + w / 2, y - r - 6, r * 0.4), col, {lw: 0.6});
  if (h > w * 1.25) S(circ(x + w / 2, y - 2 * r - 14 - r * 0.3, r * 0.5), cone, {lw: 0.6});
};
const things = {
  garage() {
    const w = calm ? '#8f4a36' : '#cf7043',
      d = '#b3552f';
    flat(box(-9, -9, W + 9, Y - 8), w);
    K.patch(
      [
        [96, 96],
        [130, 88],
        [146, 112],
        [130, 140],
        [98, 134],
      ],
      '#e08a58',
      '#a34a2a',
    );
    K.patch(
      [
        [724, 150],
        [752, 140],
        [768, 166],
        [748, 190],
        [722, 178],
      ],
      '#e08a58',
      '#a34a2a',
      1,
    );
    // the roll door, half its panels with a small window row
    S(R(238, 26, 640, Y - 8, 1), calm ? '#a98a72' : '#f0d3a6', {lw: 1});
    L(
      [62, 98, 134, 170, 206].map(y => ln([240, y], [638, y])),
      {lw: 0.8, ink: '#a8703f'},
    );
    for (let i = 0; i < 5; i++) {
      const x = 258 + i * 77;
      S(R(x, 70, x + 56, 91, 1.5), calm ? '#3d3f63' : '#2f3f7e', {lw: 0.8});
      L([ln([x + 10, 88], [x + 22, 73]), ln([x + 16, 88], [x + 28, 73])], {lw: 0.6, ink: '#6f86c4'});
    }
    L([ln([232, 24], [232, Y - 8]), ln([646, 24], [646, Y - 8])], {lw: 2.2});
    S(R(222, 14, 656, 27, 1), C.BROWN, {lw: SET});
    // shelf with paint tins, on the left; the dream on a poster
    S(R(92, 74, 226, 79, 0.6), C.BROWN, {lw: 0.9});
    L([ln([106, 79], [106, 88], [116, 79]), ln([210, 79], [210, 88], [200, 79])], {lw: 0.8});
    [
      [104, 18, 20, C.TEAL],
      [127, 16, 15, C.PINK],
      [148, 20, 22, C.IVORY],
      [176, 15, 14, C.BLUE],
    ].forEach(([x, ww, h, c]) => {
      S(R(x, 74 - h, x + ww, 74, 1), c, {lw: 0.8});
      L(ln([x, 74 - h + 5], [x + ww, 74 - h + 5]), {lw: 0.5});
    });
    K.hat(207, 73, C.BLUE, C.PINK, 4);
    // tools on a board
    S(R(662, 60, 770, 128, 1.5), '#e3b277', {lw: SET});
    flat(
      Array.from({length: 40}, (_, i) => circ(670 + (i % 10) * 10.4, 70 + Math.floor(i / 10) * 15, 0.7)),
      '#a8703f',
    );
    S(
      chain(
        [
          [680, 74],
          [680, 106],
        ],
        [4, 5.4],
        'fr',
      ),
      C.ROSE,
      {lw: 0.8},
    );
    S(R(672, 68, 690, 76, 1.4), C.NIGHT, {lw: 0.8});
    S(
      chain(
        [
          [706, 72],
          [706, 112],
        ],
        4,
        'rr',
      ),
      '#c9c2cf',
      {lw: 0.8},
    );
    S(circ(706, 72, 6), '#c9c2cf', {lw: 0.8});
    flat(circ(706, 69, 2.6), '#e3b277');
    S(
      rpoly(
        [
          [726, 74],
          [762, 78],
          [762, 88],
          [726, 98],
        ],
        1,
      ),
      '#c9c2cf',
      {lw: 0.8},
    );
    S(R(716, 72, 729, 99, 2), C.BROWN, {lw: 0.8});
    // a bicycle against the right wall
    const bk = (x, y, r) => {
      L(circ(x, y, r), {lw: 1.7});
      L(
        [0, 45, 90, 135].map(a => {
          const q = (a * Math.PI) / 180;
          return ln([x - r * Math.cos(q), y - r * Math.sin(q)], [x + r * Math.cos(q), y + r * Math.sin(q)]);
        }),
        {lw: 0.4},
      );
    };
    bk(722, 208, 24);
    bk(792, 208, 24);
    L(
      [
        ln([722, 208], [738, 172], [776, 172], [756, 208], [722, 208]),
        ln([738, 172], [756, 208]),
        ln([792, 208], [774, 164], [784, 160]),
      ],
      {lw: 3.2, ink: C.TEAL},
    );
    L([ln([738, 172], [735, 163])], {lw: 1.6});
    S(R(726, 158, 746, 163, 2), C.NIGHT, {lw: 0.7});
    // boxes on the left
    S(R(18, 176, 84, Y, 1), '#d9a066', {lw: SET});
    S(R(28, 134, 76, 176, 1), '#c98a4e', {lw: SET});
    L([ln([51, 176], [51, Y]), ln([52, 134], [52, 176])], {lw: 0.6});
    flat([R(44, 176, 58, 188), R(46, 134, 58, 144)], '#efc98f');
    S(circ(60, 124, 11), C.PINK, {lw: SET});
    L(
      [
        curve([
          [50, 120],
          [60, 127],
          [70, 120],
        ]),
        ln([60, 113], [60, 135]),
      ],
      {lw: 0.6},
    );
    // bare bulbs
    for (const x of [300, 560]) {
      L(ln([x, 27], [x, 46]), {lw: 0.9});
      S(R(x - 3, 44, x + 3, 50, 0.6), C.NIGHT, {lw: 0.6});
      S(circ(x, 55, 5.6, 6.4), calm ? C.OCHRE : C.BUTTER, {lw: 0.8});
    }
    flat(box(-9, Y - 8, W + 9, HH + 9), '#7d4a48');
    L(ln([-9, Y - 8], [W + 9, Y - 8]), {lw: 1.1});
    flat([circ(640, Y + 12, 40, 6), circ(250, 330, 90, 14)], '#6b3b3e');
    L(
      [
        curve([
          [60, Y + 4],
          [110, 262],
          [180, 280],
          [190, 330],
        ]),
        curve([
          [700, 250],
          [730, 290],
          [720, 350],
        ]),
      ],
      {lw: 0.6, ink: '#56292f'},
    );
    rug(444, Y + 6, 150, 17, C.ROSE, '#e7b663', C.TEAL);
  },
  openmic() {
    const w = calm ? '#1c5553' : '#25877d';
    flat(box(-9, -9, W + 9, Y), w);
    flat(box(-9, 172, W + 9, Y), '#7b4630');
    L(ln([-9, 172], [W + 9, 172]), {lw: 0.9});
    S(R(-9, 167, W + 9, 174, 1), '#96573a', {lw: SET});
    L(
      Array.from({length: 24}, (_, i) => ln([i * 37 + 8, 176], [i * 37 + 8.6, Y])),
      {lw: 0.5},
    );
    flat([circ(350, 134, 150, 112), circ(530, 134, 150, 112)], calm ? '#236662' : '#4fa892');
    // a round window with the night outside
    S(circ(444, 72, 44), '#96573a', {lw: 1});
    const wn = S(circ(444, 72, 37), '#27325f', {lw: 0.8});
    flat(circ(462, 58, 9), C.PALE, {clip: wn});
    flat(box(400, 88, 430, 120), '#1b2244', {clip: wn});
    flat(box(438, 82, 460, 120), '#1b2244', {clip: wn});
    L([ln([444, 35], [444, 109]), ln([407, 72], [481, 72])], {lw: 1.4});
    // chalk board: cups and prices as strokes
    S(R(100, 50, 176, 124, 1.4), '#96573a', {lw: SET});
    const cb = S(R(106, 56, 170, 118, 0.6), '#25363a', {lw: 0.7});
    L(
      [
        curve([
          [114, 66],
          [114, 74],
          [122, 74],
          [122, 66],
          [114, 66],
        ]),
        curve([
          [114, 84],
          [115, 92],
          [122, 92],
          [123, 84],
          [114, 84],
        ]),
        curve([
          [114, 102],
          [114, 110],
          [122, 110],
          [122, 102],
          [114, 102],
        ]),
        ...[70, 88, 106].flatMap(y => [ln([129, y], [150, y]), ln([156, y], [163, y])]),
      ],
      {lw: 1.1, ink: '#e9e2cf', clip: cb},
    );
    // shelf of cups and books, right
    S(R(668, 92, 778, 97, 0.8), '#96573a', {lw: 0.9});
    books(674, 92, 44, [C.PINK, C.PALE, C.BLUE, C.OCHRE, C.WINE]);
    [724, 742, 760].forEach((x, i) => {
      S(R(x, 81, x + 12, 92, 2), [C.IVORY, C.BUTTER, C.PINK][i], {lw: 0.75});
      L(
        curve([
          [x + 12, 84],
          [x + 16, 86],
          [x + 12, 89],
        ]),
        {lw: 0.9},
      );
    });
    S(R(684, 126, 782, 131, 0.8), '#96573a', {lw: 0.9});
    K.bottle(694, 126, 9, 20, C.WINE_D, C.PALE);
    K.bottle(708, 126, 9, 15, '#2f7d5a');
    books(726, 126, 48, [C.TEAL_L, C.ROSE, C.PALE, C.BROWN_D], 18);
    hang(222, 14, 34);
    hang(648, 14, 26);
    hang(60, 14, 44, '#2f7d5a', C.ROSE);
    bulbs(-9, 18, 300, 24, 20, 9);
    bulbs(300, 24, 590, 24, 14, 8);
    bulbs(590, 24, W + 9, 18, 20, 9);
    K.picture(300, 116, 22, 28, -4, 1, {frameCol: C.BROWN_D, mat: C.PALE, art: C.ROSE});
    K.picture(602, 118, 26, 20, 5, 4, {frameCol: C.BROWN_D, mat: C.PALE, art: C.TEAL});
    // counter with the coffee machine, far left
    S(R(-9, 178, 84, Y, 1), '#96573a', {lw: SET});
    S(R(-9, 172, 92, 180, 1.5), '#c98a4e', {lw: SET});
    S(R(14, 138, 62, 172, 3), '#d8d0d8', {lw: SET});
    S(R(20, 146, 56, 156, 1), C.ROSE, {lw: 0.6});
    L([ln([28, 156], [28, 163]), ln([48, 156], [48, 163])], {lw: 1.6});
    [24, 44].forEach(x => S(R(x, 164, x + 9, 172, 1), C.IVORY, {lw: 0.6}));
    S(R(778, 180, W + 9, 186, 1), '#c98a4e', {lw: SET});
    S(
      chain(
        [
          [812, 186],
          [812, Y],
        ],
        5,
        'ff',
      ),
      C.BROWN_D,
      {lw: SET},
    );
    K.candle(800, 180);
    K.glass(820, 180, 0.5, C.WINE);
    boards(Y, [Y + 14, Y + 32, Y + 54, Y + 80, Y + 112, Y + 150, Y + 200], '#8a4f33', '#5a2f22');
    S(
      rpoly(
        [
          [104, Y - 10],
          [764, Y - 10],
          [782, Y + 9],
          [86, Y + 9],
        ],
        1,
      ),
      calm ? '#93603f' : '#c98a4e',
      {lw: SET},
    );
    L([ln([97, Y - 1], [773, Y - 1])], {lw: 0.5, ink: C.BROWN});
    S(R(86, Y + 9, 782, Y + 20, 1), '#7b4630', {lw: SET});
  },
  bar() {
    const w = calm ? '#1f2a52' : '#2c4a96';
    flat(box(-9, -9, W + 9, Y), w);
    flat([circ(444, 150, 260, 120)], calm ? '#273765' : '#4166b8');
    // the back bar
    S(R(236, 34, 632, 152, 1.5), '#6b3324', {lw: 1});
    flat(R(244, 42, 624, 146), '#4a2030');
    S(R(228, 26, 640, 38, 2), '#8c4a2c', {lw: SET});
    for (const y of [76, 112, 146]) S(R(242, y, 626, y + 4.5, 0.6), '#a35c36', {lw: 0.8});
    const bc = [C.TEAL, C.OCHRE, C.ROSE, C.PALE, '#2f7d5a', C.CURT, C.BLUE, C.BRASS];
    let i = 0;
    for (const y of [76, 112, 146])
      for (let x = 254; x < 620; x += 13 + ((i * 13) % 7)) {
        const h = 17 + ((i * 29) % 13);
        if (i % 9 === 4) K.glass(x, y, 0, C.OCHRE, 1.1);
        else K.bottle(x, y, 7 + ((i * 7) % 3), h, bc[(i * 5 + 2) % 8], i % 2 ? C.PALE : null);
        i++;
      }
    // dart board, pennants, a sign with a glass on it
    S(circ(160, 82, 27), C.NIGHT, {lw: SET});
    S(circ(160, 82, 21), C.PALE, {lw: 0.7});
    S(circ(160, 82, 14), C.ROSE, {lw: 0.6});
    S(circ(160, 82, 8), C.PALE, {lw: 0.6});
    S(circ(160, 82, 3), C.ROSE, {lw: 0.5});
    L([ln([160, 82], [174, 70]), ln([152, 88], [140, 100])], {lw: 1.3});
    S(R(672, 52, 756, 112, 8), C.NIGHT, {lw: SET});
    L(
      rpoly(
        [
          [677, 57],
          [751, 57],
          [751, 107],
          [677, 107],
        ],
        6,
      ),
      {lw: 1.8, ink: C.PINK},
    );
    L(
      [
        ln([700, 68], [728, 68], [714, 86], [700, 68]),
        ln([714, 86], [714, 99]),
        ln([704, 100], [724, 100]),
        ln([716, 80], [736, 60]),
      ],
      {lw: 2, ink: calm ? C.OCHRE : C.BUTTER},
    );
    const pn = (x0, x1, y) => {
      L(
        curve([
          [x0, y],
          [(x0 + x1) / 2, y + 12],
          [x1, y],
        ]),
        {lw: 0.8},
      );
      const k = Math.round((x1 - x0) / 24);
      for (let j = 0; j < k; j++) {
        const t = (j + 0.5) / k,
          x = x0 + (x1 - x0) * t,
          yy = y + 48 * t * (1 - t);
        S(
          rpoly(
            [
              [x - 7, yy],
              [x + 7, yy],
              [x, yy + 14],
            ],
            0.4,
          ),
          [C.PINK, C.BUTTER, C.TEAL_L, C.IVORY][j % 4],
          {lw: 0.6},
        );
      }
    };
    pn(-9, 236, 14);
    pn(632, W + 9, 14);
    // juke box left, pictures right
    S(
      rpoly(
        [
          [34, Y],
          [34, 140, 28],
          [98, 140, 28],
          [98, Y],
        ],
        2,
      ),
      C.ROSE,
      {lw: 1},
    );
    S(
      rpoly(
        [
          [43, 190],
          [43, 150, 20],
          [89, 150, 20],
          [89, 190],
        ],
        1,
      ),
      C.BUTTER,
      {lw: 0.8},
    );
    K.record(66, 174, 13, C.TEAL);
    S(R(43, 197, 89, 228, 2), C.WINE_D, {lw: 0.7});
    L(
      [204, 212, 220].map(y => ln([48, y], [84, y])),
      {lw: 1, ink: C.PINK},
    );
    K.picture(692, 150, 26, 32, -4, 1, {frameCol: C.BROWN_D, mat: C.PALE, art: C.BLUE});
    K.picture(738, 146, 30, 22, 4, 3, {frameCol: C.BROWN_D, mat: C.PALE, art: C.ROSE});
    K.picture(800, 92, 26, 34, 3, 0, {frameCol: C.BROWN_D, mat: C.PALE, art: C.OCHRE});
    K.wallLamp(204, 134, calm ? '#273765' : '#5b7cc7');
    S(R(786, 178, W + 9, Y, 1), '#6b3324', {lw: SET});
    S(R(778, 170, W + 9, 180, 2), '#a35c36', {lw: SET});
    K.glass(796, 170, 0.8, C.BRASS, 1.5);
    K.glass(814, 170, 0.3, C.BRASS, 1.5);
    K.lamp(836, 170, 1);
    boards(Y, [Y + 12, Y + 28, Y + 48, Y + 72, Y + 102, Y + 140, Y + 190], '#5c281e', '#35131c', -9, W + 9, 2);
    S(
      rpoly(
        [
          [100, Y - 9],
          [768, Y - 9],
          [782, Y + 10],
          [86, Y + 10],
        ],
        1,
      ),
      calm ? '#7a4030' : '#a35c36',
      {lw: SET},
    );
    S(R(86, Y + 10, 782, Y + 22, 1), '#4a2030', {lw: SET});
    rug(444, Y + 1, 96, 7, C.WINE, C.OCHRE, C.WINE);
  },
  studio() {
    const w = calm ? '#3a3f54' : '#5d6a86';
    flat(box(-9, -9, W + 9, Y), w);
    // foam squares
    for (const [x0, y0, a, b] of [
      [96, 36, 4, 5],
      [664, 36, 4, 5],
    ])
      for (let i = 0; i < a; i++)
        for (let j = 0; j < b; j++) {
          const x = x0 + i * 27,
            y = y0 + j * 27;
          S(R(x, y, x + 24, y + 24, 1), (i + j) % 2 ? '#3f4966' : '#4b5674', {lw: 0.7});
          L(
            [6, 12, 18].map(k =>
              (i + j) % 2 ? ln([x + k, y + 2], [x + k, y + 22]) : ln([x + 2, y + k], [x + 22, y + k]),
            ),
            {lw: 0.5},
          );
        }
    // the window to the control room, someone at the desk
    S(R(232, 32, 636, 144, 2), '#c98a4e', {lw: 1});
    const g = S(R(241, 41, 627, 135, 1), calm ? '#4b3a4e' : '#f0c77e', {lw: 0.8});
    flat(box(241, 41, 627, 58), calm ? '#3c2c42' : '#d9a052', {clip: g});
    spk(258, 116, 30, 44, C.NIGHT, C.WINE);
    spk(580, 116, 30, 44, C.NIGHT, C.WINE);
    K.guest(400, 128, 3, C.PALE, {s: 0.95, col: '#6b2338'});
    K.guest(470, 128, 2, C.PALE, {s: 0.95, col: '#3b2b55', lean: 4});
    S(
      rpoly(
        [
          [300, 114],
          [570, 114],
          [584, 135],
          [286, 135],
        ],
        1,
      ),
      C.DARK,
      {lw: 0.9, clip: g},
    );
    flat(
      Array.from({length: 36}, (_, i) => circ(304 + (i % 18) * 15.4, 120 + Math.floor(i / 18) * 7, 1.6)),
      C.IVORY,
      {clip: g},
    );
    flat(
      [3, 8, 13, 22, 30].map(i => circ(304 + (i % 18) * 15.4, 120 + Math.floor(i / 18) * 7, 1.8)),
      C.PINK,
      {clip: g},
    );
    // the red lamp over the window
    S(R(410, 12, 466, 28, 4), C.NIGHT, {lw: SET});
    S(R(416, 16, 460, 24, 3), calm ? C.WINE : C.PINK, {lw: 0.7});
    // rack with tapes and a guitar on the wall, left; sofa right
    S(R(14, 96, 84, Y, 1), '#8c4a2c', {lw: SET});
    for (const y of [130, 164, 198]) L(ln([14, y], [84, y]), {lw: 0.9});
    books(19, 130, 60, [C.PALE, C.ROSE, C.TEAL_L, C.OCHRE], 24);
    books(19, 164, 60, [C.BLUE, C.PALE, C.WINE, C.PINK], 23);
    [30, 66].forEach(x => {
      S(circ(x, 182, 12), C.PALE, {lw: 0.8});
      S(circ(x, 182, 4), C.NIGHT, {lw: 0.5});
    });
    S(R(22, 206, 76, 232, 2), C.NIGHT, {lw: 0.7});
    flat(
      [0, 1, 2, 3].map(i => circ(31 + i * 12, 214, 2.4)),
      C.BUTTER,
    );
    K.record(806, 70, 19, C.BRASS);
    K.record(806, 116, 16, C.PINK);
    S(
      rpoly(
        [
          [748, 180, 6],
          [W + 9, 178, 4],
          [W + 9, Y],
          [748, Y],
        ],
        3,
      ),
      C.ROSE,
      {lw: SET},
    );
    S(
      rpoly(
        [
          [738, 194, 5],
          [758, 194, 5],
          [758, Y],
          [738, Y],
        ],
        2,
      ),
      C.PINK,
      {lw: SET},
    );
    L(ln([760, 212], [W, 212]), {lw: 0.8});
    // mics on booms
    for (const [x, y, d] of [
      [268, 200, 1],
      [610, 206, -1],
    ]) {
      L([ln([x, Y], [x, y - 62]), ln([x - 14, y - 50], [x + 30 * d, y - 78])], {lw: 1.4});
      S(
        chain(
          [
            [x + 28 * d, y - 77],
            [x + 36 * d, y - 70],
          ],
          7,
          'rr',
        ),
        '#c9c2cf',
        {lw: 0.7},
      );
      L([ln([x, Y - 8], [x - 11, Y]), ln([x, Y - 8], [x + 11, Y])], {lw: 1.2});
    }
    boards(
      Y - 8,
      [Y + 4, Y + 18, Y + 38, Y + 62, Y + 92, Y + 130, Y + 180],
      calm ? '#7a5140' : '#c08a5c',
      '#7d4a30',
      -9,
      W + 9,
      3,
    );
    L(ln([-9, Y - 8], [W + 9, Y - 8]), {lw: 1.1});
    rug(430, Y + 4, 260, 14, C.WINE, '#d9a052', C.ROSE);
    L(
      [
        curve([
          [268, Y],
          [240, 262],
          [330, 276],
          [420, 262],
        ]),
        curve([
          [610, Y],
          [650, 270],
          [560, 280],
          [500, 264],
        ]),
      ],
      {lw: 1.3},
    );
  },
  van() {
    flat(box(-9, -9, W + 9, HH), calm ? '#6f7fa8' : '#8fd0e6'); // evening light, open sky
    flat(circ(668, 60, 27), C.BUTTER);
    flat(
      [
        curve(
          [
            [60, 58],
            [90, 44],
            [120, 50],
            [150, 42],
            [176, 58],
            [120, 64],
          ],
          true,
        ),
        curve(
          [
            [500, 40],
            [530, 28],
            [560, 34],
            [590, 30],
            [612, 42],
            [560, 48],
          ],
          true,
        ),
      ],
      C.IVORY,
    );
    flat(
      curve(
        [
          [-30, 170],
          [80, 120],
          [210, 150],
          [360, 112],
          [520, 146],
          [680, 108],
          [880, 150],
          [880, 300],
          [-30, 300],
        ],
        true,
      ),
      '#5fae8f',
    );
    L(
      curve([
        [-9, 160],
        [80, 120],
        [210, 150],
        [360, 112],
        [520, 146],
        [680, 108],
        [W + 9, 146],
      ]),
      {lw: 0.9},
    );
    flat(
      curve(
        [
          [-30, 200],
          [150, 172],
          [330, 188],
          [560, 168],
          [760, 184],
          [880, 172],
          [880, 300],
          [-30, 300],
        ],
        true,
      ),
      '#3f8f6d',
    );
    L(
      curve([
        [-9, 192],
        [150, 172],
        [330, 188],
        [560, 168],
        [760, 184],
        [W + 9, 176],
      ]),
      {lw: 0.8},
    );
    for (const [x, y, s] of [
      [40, 176, 1.1],
      [78, 186, 0.8],
      [792, 172, 1.2],
      [828, 184, 0.9],
      [702, 164, 0.7],
    ]) {
      S(
        chain(
          [
            [x, y],
            [x, y + 26 * s],
          ],
          5 * s,
          'ff',
        ),
        C.BROWN,
        {lw: 0.7},
      );
      S(
        curve(
          [
            [x, y - 42 * s],
            [x + 15 * s, y - 20 * s],
            [x + 12 * s, y + 4 * s],
            [x - 12 * s, y + 4 * s],
            [x - 15 * s, y - 20 * s],
          ],
          true,
        ),
        '#2f7d5a',
        {lw: 0.85},
      );
    }
    // the van behind the band
    const vx = 246;
    S(
      rpoly(
        [
          [vx, 206],
          [vx, 74, 20],
          [vx + 330, 74, 16],
          [vx + 366, 128, 8],
          [vx + 404, 140, 10],
          [vx + 408, 206],
        ],
        5,
      ),
      C.IVORY,
      {lw: 1.1},
    );
    S(
      rpoly(
        [
          [vx, 206],
          [vx, 148],
          [vx + 405, 148],
          [vx + 408, 206],
        ],
        3,
      ),
      C.PINK,
      {lw: 0.9},
    );
    S(
      rpoly(
        [
          [vx, 142],
          [vx + 390, 142],
          [vx + 404, 151],
          [vx, 151],
        ],
        1,
      ),
      C.BUTTER,
      {lw: 0.8},
    );
    [
      [14, 60],
      [82, 60],
      [150, 60],
      [218, 60],
    ].forEach(([a, b], i) => {
      const q = S(
        rpoly(
          [
            [vx + a, 90],
            [vx + a + b, 90],
            [vx + a + b, 130],
            [vx + a, 130],
          ],
          5,
        ),
        '#27325f',
        {lw: 0.9},
      );
      if (i % 2) flat(R(vx + a, 90, vx + a + 14, 130), C.ROSE, {clip: q});
      else flat(R(vx + a + b - 14, 90, vx + a + b, 130), C.ROSE, {clip: q});
      L(ln([vx + a + 24, 126], [vx + a + 40, 94]), {lw: 0.7, ink: '#6f86c4'});
    });
    S(
      rpoly(
        [
          [vx + 292, 90],
          [vx + 322, 90],
          [vx + 350, 130],
          [vx + 292, 130],
        ],
        4,
      ),
      '#27325f',
      {lw: 0.9},
    );
    S(circ(vx + 396, 168, 6), C.BUTTER, {lw: 0.8});
    for (const x of [vx + 72, vx + 330]) {
      S(circ(x, 206, 26), C.NIGHT, {lw: 1});
      S(circ(x, 206, 12), C.IVORY, {lw: 0.8});
      S(circ(x, 206, 4), C.ROSE, {lw: 0.6});
    }
    // luggage on the roof
    L([ln([vx + 40, 74], [vx + 40, 66], [vx + 280, 66], [vx + 280, 74])], {lw: 1.4});
    S(R(vx + 52, 40, vx + 108, 66, 3), C.OCHRE, {lw: SET});
    S(R(vx + 112, 48, vx + 150, 66, 3), C.TEAL, {lw: SET});
    S(
      rpoly(
        [
          [vx + 158, 66],
          [vx + 160, 50, 8],
          [vx + 196, 52, 6],
          [vx + 262, 58, 4],
          [vx + 262, 66],
        ],
        2,
      ),
      C.NIGHT,
      {lw: SET},
    );
    L([ln([vx + 68, 40], [vx + 68, 66]), ln([vx + 92, 40], [vx + 92, 66])], {lw: 0.8});
    bulbs(96, 60, vx + 6, 84, 14, 6);
    bulbs(vx + 340, 92, 744, 60, 12, 5);
    L([ln([96, 56], [96, Y]), ln([744, 56], [744, Y])], {lw: 2});
    // sign post
    L(ln([40, 130], [40, Y]), {lw: 2.4});
    S(
      rpoly(
        [
          [14, 108],
          [70, 108],
          [80, 117],
          [70, 126],
          [14, 126],
        ],
        1,
      ),
      C.PALE,
      {lw: SET},
    );
    S(
      rpoly(
        [
          [66, 132],
          [16, 132],
          [6, 141],
          [16, 150],
          [66, 150],
        ],
        1,
      ),
      C.TEAL_L,
      {lw: SET},
    );
    L([ln([22, 117], [60, 117]), ln([26, 141], [58, 141])], {lw: 1.4});
    flat(
      curve(
        [
          [-30, Y - 10],
          [200, Y - 14],
          [500, Y - 9],
          [880, Y - 14],
          [880, 500],
          [-30, 500],
        ],
        true,
      ),
      calm ? '#5b8a63' : '#86bd72',
    );
    L(
      curve([
        [-9, Y - 11],
        [200, Y - 14],
        [500, Y - 9],
        [W + 9, Y - 13],
      ]),
      {lw: 1},
    );
    flat([circ(440, Y + 4, 300, 13)], calm ? '#8a7a52' : '#d9b574');
    L(
      Array.from({length: 40}, (_, i) => {
        const x = (i * 137) % 850,
          y = Y + 20 + ((i * 53) % 150);
        return ln([x, y], [x + 2, y - 7], [x + 4, y]);
      }),
      {lw: 0.6, ink: '#3f7d50'},
    );
    flat(
      Array.from({length: 16}, (_, i) => circ((i * 211) % 850, Y + 30 + ((i * 71) % 140), 2.2)),
      C.IVORY,
    );
    S(R(780, 206, 826, Y, 1), C.OCHRE, {lw: SET});
    L([ln([780, 222], [826, 222]), ln([794, 206], [794, Y])], {lw: 0.6});
    K.hat(803, 206, C.PINK, C.BUTTER, -3);
  },
  pop() {
    flat(box(-9, -9, W + 9, Y), calm ? '#231a52' : '#33277a');
    // the wall of light: a star on squares
    const wl = S(R(214, 28, 674, 196, 2), '#1b1440', {lw: 1});
    const cs = calm ? ['#3a2a78', '#4a3390'] : ['#e8447a', '#2b7fd0', '#5a3fb8', '#27a7a0'];
    for (let i = 0; i < 20; i++)
      for (let j = 0; j < 7; j++)
        flat(
          R(219 + i * 22.6, 33 + j * 23, 219 + i * 22.6 + 19, 33 + j * 23 + 19, 0.4),
          cs[(i * 3 + j * 5 + ((i * j) % 3)) % cs.length],
          {clip: wl},
        );
    S(
      {
        p: Array.from({length: 10}, (_, i) => {
          const a = -90 + i * 36,
            r = i % 2 ? 38 : 86;
          return [444 + r * Math.cos((a * Math.PI) / 180), 112 + r * Math.sin((a * Math.PI) / 180)];
        }),
        z: true,
      },
      calm ? C.OCHRE : C.IVORY,
      {lw: 1.2},
    );
    // truss with lamps and hard beams
    const tr = (x0, y, x1) => {
      L([ln([x0, y], [x1, y]), ln([x0, y + 11], [x1, y + 11])], {lw: 1.8, ink: '#a99cc9'});
      const z = [];
      for (let x = x0, i = 0; x <= x1; x += 13, i++) z.push([x, y + (i % 2 ? 11 : 0)]);
      L(open(z), {lw: 1, ink: '#a99cc9'});
    };
    if (!calm)
      flat(
        [
          [150, 20, 60, 236, 140],
          [730, 20, 700, 236, 800],
        ].map(([x, y, a, b, c]) => ({
          p: [
            [x - 4, y],
            [x + 4, y],
            [c, b],
            [a, b],
          ],
          z: true,
        })),
        '#5a4ab0',
      );
    tr(-9, 10, W + 9);
    [70, 150, 250, 340, 548, 640, 730, 800].forEach((x, i) => {
      S(
        rpoly(
          [
            [x - 6, 22],
            [x + 6, 22],
            [x + 9, 36],
            [x - 9, 36],
          ],
          1,
        ),
        C.NIGHT,
        {lw: 0.8},
      );
      S(circ(x, 36.6, 8, 2.6), [C.BUTTER, C.PINK, C.TEAL_L][i % 3], {lw: 0.6});
    });
    // speaker stacks
    for (const x of [14, 62, 742, 790]) {
      spk(x, Y - 6, 44, 60);
      spk(x + 1, Y - 66, 42, 54);
      spk(x + 3, Y - 120, 38, 40);
    }
    // screens at the sides show the band's sign
    S(R(120, 60, 204, 120, 2), C.NIGHT, {lw: SET});
    S(R(126, 66, 198, 114, 1), calm ? '#4a3390' : C.TEAL, {lw: 0.6});
    S(R(684, 60, 736, 120, 2), C.NIGHT, {lw: SET});
    S(R(689, 66, 731, 114, 1), calm ? '#4a3390' : C.PINK, {lw: 0.6});
    const oo = (x, y) =>
      S(
        {
          p: Array.from({length: 10}, (_, i) => {
            const a = -90 + i * 36,
              q = i % 2 ? 7 : 16;
            return [x + q * Math.cos((a * Math.PI) / 180), y + q * Math.sin((a * Math.PI) / 180)];
          }),
          z: true,
        },
        C.IVORY,
        {lw: 0.8},
      );
    oo(162, 90);
    oo(710, 90);
    boards(Y - 8, [Y + 6, Y + 24, Y + 46], '#4a3a8c', '#2a1f58', -9, W + 9, 4);
    L(ln([-9, Y - 8], [W + 9, Y - 8]), {lw: 1.1});
    S(R(300, 206, 590, Y, 2), '#6a55b8', {lw: SET});
    L([ln([300, 216], [590, 216])], {lw: 0.7});
    flat(R(304, 220, 586, 226), calm ? '#8a5a7a' : C.PINK);
    S(R(-9, Y + 50, W + 9, HH + 9, 0), '#1b1440', {lw: 1});
    flat(
      Array.from({length: 22}, (_, i) => circ(20 + i * 39, Y + 60, 3)),
      calm ? '#8a6a9a' : C.BUTTER,
    );
  },
  classical() {
    const st = calm ? '#a39a86' : '#f0e4c4',
      sh = calm ? '#8a8272' : '#d6c49a',
      gr = calm ? '#6d8573' : '#8fb79c';
    flat(box(-9, -9, W + 9, Y), gr); // an old court with arches, green evening
    flat(
      curve(
        [
          [-30, 130],
          [120, 90],
          [260, 120],
          [440, 84],
          [620, 118],
          [780, 88],
          [880, 120],
          [880, 260],
          [-30, 260],
        ],
        true,
      ),
      calm ? '#4f6b5a' : '#5f9478',
    );
    // houses far away
    for (const [x, w0, h, c] of [
      [262, 52, 60, C.OCHRE],
      [372, 40, 84, '#d98a6a'],
      [470, 54, 56, '#e0b088'],
      [560, 38, 72, C.PEACH],
    ]) {
      S(R(x, 150 - h, x + w0, 200, 0.6), calm ? '#8a7360' : c, {lw: 0.8});
      S(
        rpoly(
          [
            [x - 4, 150 - h],
            [x + w0 / 2, 150 - h - 18],
            [x + w0 + 4, 150 - h],
          ],
          0.6,
        ),
        C.CURT,
        {lw: 0.8},
      );
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++)
          S(
            R(x + 8 + i * (w0 - 24), 150 - h + 10 + j * 20, x + 16 + i * (w0 - 24), 150 - h + 22 + j * 20, 0.6),
            C.BUTTER,
            {lw: 0.6},
          );
    }
    // the arcade: arches cut from a stone wall
    const ar = [];
    const xs = [
      [-20, 74],
      [108, 218],
      [252, 434],
      [454, 636],
      [670, 780],
      [814, 900],
    ];
    S(
      [
        {
          p: [
            [-20, -9],
            [W + 20, -9],
            [W + 20, Y],
            [-20, Y],
          ],
          z: true,
        },
        ...xs.map(([a, b]) => ({
          p: [
            [a, Y + 4],
            [a, 92],
            ...arc((a + b) / 2, 92, (b - a) / 2, Math.min(54, (b - a) / 2), 180, 360),
            [b, 92],
            [b, Y + 4],
          ],
          z: true,
        })),
      ],
      st,
      {lw: 1.1, eo: true},
    );
    for (const x of [91, 235, 444, 653, 797]) {
      const h = x === 444 ? 10 : 17;
      S(R(x - h - 5, 88, x + h + 5, 97, 1), sh, {lw: 0.8});
      S(R(x - h - 5, 210, x + h + 5, Y, 1), sh, {lw: 0.8});
      L([ln([x - h * 0.4, 102], [x - h * 0.4, 206]), ln([x + h * 0.4, 102], [x + h * 0.4, 206])], {
        lw: 0.6,
        ink: '#a8926a',
      });
    }
    S(R(-9, 18, W + 9, 28, 1), sh, {lw: 0.9});
    L(
      Array.from({length: 30}, (_, i) => ln([i * 29, 19], [i * 29, 27])),
      {lw: 0.5, ink: '#a8926a'},
    );
    L(
      [
        ln([140, 40], [168, 40]),
        ln([154, 34], [154, 46]),
        curve([
          [340, 34],
          [360, 40],
          [352, 48],
        ]),
        curve([
          [700, 36],
          [716, 44],
          [728, 38],
        ]),
      ],
      {lw: 0.6, ink: '#a8926a'},
    );
    // ivy, lanterns, a bust in the left arch, a lemon tree
    for (const [x, y, l] of [
      [222, 28, 74],
      [246, 28, 48],
      [640, 28, 60],
      [662, 28, 86],
      [84, 28, 50],
    ]) {
      L(
        curve([
          [x, y],
          [x + 4, y + l / 2],
          [x - 2, y + l],
        ]),
        {lw: 0.9, ink: '#2b5c45'},
      );
      flat(
        Array.from({length: Math.round(l / 6)}, (_, i) =>
          circ(x + (i % 2 ? 4 : -3), y + 5 + i * 6, 4, 3, i % 2 ? 30 : -30),
        ),
        i => '#2f7d5a',
      );
      flat(
        Array.from({length: Math.round(l / 6)}, (_, i) =>
          circ(x + (i % 2 ? 4.6 : -3.6), y + 5 + i * 6, 4.2, 3, i % 2 ? 30 : -30),
        ),
        '#2f7d5a',
      );
    }
    for (const x of [343, 545]) {
      L(ln([x, 38], [x, 52]), {lw: 1});
      S(
        rpoly(
          [
            [x - 7, 56],
            [x - 4, 51],
            [x + 4, 51],
            [x + 7, 56],
            [x + 5, 72],
            [x - 5, 72],
          ],
          0.8,
        ),
        calm ? C.OCHRE : C.BUTTER,
        {lw: 0.9},
      );
      L([ln([x, 52], [x, 72])], {lw: 0.6});
    }
    S(R(26, 176, 62, Y, 1), sh, {lw: SET});
    S(R(22, 170, 66, 178, 1), st, {lw: SET});
    S(
      rpoly(
        [
          [27, 170],
          [31, 154, 6],
          [40, 150],
          [48, 150],
          [57, 154, 6],
          [61, 170],
        ],
        2,
      ),
      C.IVORY,
      {lw: 0.8},
    );
    S(circ(44, 138, 10, 12), C.IVORY, {lw: 0.8});
    S(
      curve(
        [
          [33, 136],
          [34, 124],
          [44, 121],
          [55, 125],
          [56, 142],
          [52, 134],
          [42, 130],
        ],
        true,
      ),
      C.IVORY,
      {lw: 0.8},
    );
    flat([circ(41, 138, 0.9), circ(48, 138, 0.9)], PLUM);
    plant(816, Y - 2, 1.5, C.ROSE);
    flat([circ(806, 188, 4), circ(824, 180, 4), circ(832, 196, 4)], C.BUTTER);
    // stone floor
    flat(box(-9, Y - 8, W + 9, HH + 9), calm ? '#8f8570' : '#e0cfa4');
    L(
      [ln([-9, Y - 8], [W + 9, Y - 8]), ...[Y + 8, Y + 30, Y + 60, Y + 100, Y + 150].map(y => ln([-9, y], [W + 9, y]))],
      {lw: 0.7, ink: '#a8926a'},
    );
    L(
      Array.from({length: 17}, (_, i) => ln([444 + (i - 8) * 58, Y - 8], [444 + (i - 8) * 140, HH])),
      {lw: 0.6, ink: '#a8926a'},
    );
    rug(436, Y + 3, 290, 11, C.CURT, C.OCHRE, C.CURT);
  },
};
if (what === 'guests') guests();
else things[place]();
function guests() {
  // people seen from behind, only when the band arrives
  const rim = {
    openmic: C.OCHRE,
    jazz: C.OCHRE,
    bar: C.PINK,
    studio: C.PALE,
    van: C.IVORY,
    pop: C.PINK,
    classical: C.IVORY,
  }[place];
  const g = {
    openmic: [
      [120, 392, 0, 1.7],
      [215, 380, 4, 1.4],
      [420, 400, 3, 1.7],
      [520, 384, 1, 1.4],
      [690, 396, 2, 1.7],
    ],
    bar: [
      [90, 400, 2, 1.9],
      [190, 388, 0, 1.5],
      [330, 402, 4, 1.7],
      [450, 392, 3, 1.5],
      [560, 404, 1, 1.8],
      [720, 396, 0, 1.7],
    ],
    studio: [],
    jazz: [
      [100, 398, 1, 1.8],
      [205, 386, 3, 1.5],
      [345, 402, 0, 1.7],
      [470, 390, 2, 1.5],
      [585, 402, 4, 1.8],
      [715, 394, 3, 1.6],
    ],
    van: [
      [130, 398, 3, 1.6],
      [240, 392, 2, 1.4],
      [600, 396, 4, 1.6],
      [730, 400, 0, 1.7],
    ],
    pop: Array.from({length: 17}, (_, i) => [
      90 + i * 44 + ((i * 17) % 13),
      392 - ((i * 29) % 22),
      (i * 3) % 5,
      1.2 + (i % 3) * 0.12,
    ]),
    classical: [
      [110, 396, 1, 1.7],
      [214, 388, 0, 1.5],
      [340, 400, 2, 1.6],
      [470, 392, 4, 1.5],
      [600, 398, 3, 1.6],
      [720, 394, 1, 1.6],
    ],
  }[place];
  for (const [x, y, k, s] of g) K.guest(x, y, k, rim, {s, lean: (x % 9) - 4});
  if (place === 'pop')
    for (const [x, y, r] of [
      [132, 330, -8],
      [300, 326, 10],
      [470, 332, -5],
      [640, 326, 8],
      [740, 334, -6],
    ]) {
      S(
        chain(
          [
            [x, y + 40],
            [x + r * 0.4, y],
          ],
          [9, 6],
          'rr',
        ),
        C.NIGHT,
        {lw: 0.6},
      );
    }
}
fs.writeFileSync(out, pic.svg());
