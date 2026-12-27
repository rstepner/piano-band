// The concert hall, the whole of it, 844 by 390, without the band. node hall-scene.mjs room|pale|audience|clap <file.svg>
// pale: the orchestra behind your music is only a shape. audience: the people in front alone, clap: with their hands up.
import fs from 'node:fs';
import {PLUM, arc, chain, circ, curve, frame, map, open, picture, rpoly} from './lib.mjs';
import {C, kit} from './kit.mjs';
import {H, hallKit, pale} from './hall.mjs';

const [MODE, out] = process.argv.slice(2);
const FRONT = MODE === 'audience' || MODE === 'clap';
Object.assign(H, {GOLD: '#ffc42e', GOLD_D: '#e09a1c'});
Object.assign(C, {LIT: '#fff3d8', BOARD: '#efcf97', BROWN: '#c98f55'});
const W = 844,
  HH = 390;
const pic = picture(W, HH),
  {S, L, F, G, at} = pic,
  K = hallKit(pic, kit(pic));
const RED = '#f3e2bd',
  RED_D = '#fffaf0',
  RED_N = '#a32a42';
const CX = 422;
const box = (x0, y0, x1, y1) =>
  open([
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ]);
// a row of the orchestra bends: its ends come forward, so they sit lower in the picture
const bend = x => 17 * ((x - CX) / 300) ** 2;
const archPts = (x0, x1, ytop, ybot, ry) => [
  [x0, ybot],
  [x0, ytop + ry],
  ...arc((x0 + x1) / 2, ytop + ry, (x1 - x0) / 2, ry, 180, 360),
  [x1, ybot],
];

let shell;
if (!FRONT)
  G('id="hall"', () => {
    F(box(-9, -9, W + 9, HH + 9), RED, {still: true, rigid: true});
    F(box(-9, -9, W + 9, 16), '#e6cd98', {still: true});
    L(
      open([
        [0, 16],
        [W, 16.6],
      ]),
      {lw: 0.9},
    );
    // the stage opening: a gilded arch, the lit wooden shell inside
    S({p: archPts(84, 760, 14, 330, 78), z: true}, H.GOLD, {lw: 1});
    shell = S({p: archPts(98, 746, 26, 330, 72), z: true}, C.LIT, {lw: 0.95});
    // a gilt crest over the middle of the arch
    S(
      curve(
        [
          [CX - 20, 15],
          [CX - 12, 4],
          [CX, 0],
          [CX + 12, 4],
          [CX + 20, 15],
          [CX + 9, 22],
          [CX, 27],
          [CX - 9, 22],
        ],
        true,
      ),
      H.GOLD,
      {lw: 0.9},
    );
    L(
      [
        curve([
          [CX - 9, 12],
          [CX, 7],
          [CX + 9, 12],
        ]),
        curve([
          [CX - 5, 17],
          [CX, 14.6],
          [CX + 5, 17],
        ]),
      ],
      {lw: 0.6},
    );
    // gilding: joints, and where it has worn off
    const jo = [];
    for (let a = 186; a < 358; a += 7) {
      const c = Math.cos((a * Math.PI) / 180),
        s = Math.sin((a * Math.PI) / 180);
      jo.push(
        open([
          [CX + 325 * c, 98 + 73 * s],
          [CX + 337 * c, 92 + 77 * s],
        ]),
      );
    }
    for (let y = 112; y < 300; y += 15)
      jo.push(
        open([
          [85, y],
          [97, y + 0.6],
        ]),
        open([
          [747, y],
          [759, y - 0.6],
        ]),
      );
    L(jo, {lw: 0.55});
    F(
      [
        [91, 150, 3, 8],
        [753, 200, 3, 7],
        [200, 44, 9, 3],
        [560, 25, 10, 2.6],
        [690, 58, 6, 4],
        [90, 250, 3, 9],
      ].map(([x, y, a, b]) => circ(x, y, a, b)),
      H.GOLD_D,
      {still: true},
    );
    // panels of the shell and the organ pipes at the top
    L(
      [150, 206, 262, 318, 374, 470, 526, 582, 638, 694].map((x, i) =>
        open([
          [x, 30],
          [x + (x - CX) * 0.03, 236],
        ]),
      ),
      {lw: 0.55, ink: '#dcbd82', clip: shell},
    );
    G('id="organ"', () => {
      for (let i = 0; i < 27; i++) {
        const x = 266 + i * 12,
          hgt = 20 + 13 * Math.abs(Math.sin((i / 26) * Math.PI * 2.5 + 0.6)) + (i % 3) * 2;
        S(
          rpoly(
            [
              [x - 4.4, 62],
              [x - 4.4, 62 - hgt, 2],
              [x + 4.4, 62 - hgt, 2],
              [x + 4.4, 62],
            ],
            0.4,
          ),
          H.GOLD,
          {lw: 0.7, ink: H.INK, clip: shell},
        );
      }
      L(
        Array.from({length: 27}, (_, i) =>
          open([
            [266 + i * 12 - 2.4, 56],
            [266 + i * 12 + 2.4, 56],
          ]),
        ),
        {lw: 0.6, ink: H.INK},
      );
      S(
        rpoly(
          [
            [256, 60],
            [588, 60],
            [590, 67],
            [254, 67],
          ],
          1,
        ),
        H.STAND,
        {lw: 0.8, ink: H.INK},
      );
    });
  });

// ----- the orchestra, back row first
const ROWS = [
  [58, 0.44],
  [78, 0.48],
  [100, 0.52],
  [124, 0.56],
  [150, 0.6],
];
let n = 0;
const auto = (more = {}) => {
  n++;
  return {
    hair: (n * 5 + 1) % 7,
    hairCol: H.HAIR[(n * 5 + 2) % 6],
    skin: H.SKIN[(n * 7 + n * n) % 5],
    suit: H.SUIT[n % 3],
    dress: n % 3 === 1,
    glasses: n % 8 === 5,
    look: ((n % 3) - 1) * 0.6,
    ...more,
  };
};
const put = (r, type, x, more) => {
  const [y, sc] = ROWS[r];
  G('class="player"', () => at(x, y + bend(x) - 34 * sc, () => K.player(type, auto(more)), sc));
};
// the step in front of a row hides its legs, as from a seat below
const riser = r => {
  const [y, sc] = ROWS[r],
    top = [];
  for (let x = 90; x <= 754; x += 12) top.push([x, y + 76 * sc + bend(x)]);
  F({p: [...top, [760, 340], [84, 340]], z: true}, r % 2 ? '#f3d9a0' : '#f9e6bb', {still: true, clip: shell});
  L({p: top, z: false}, {lw: 0.6, ink: '#c79a55', clip: shell});
};
const desk = (r, x, turn) => {
  const [y, sc] = ROWS[r];
  G('class="desk"', () => at(x, y + bend(x) - 34 * sc + 8 * sc, () => K.desk(turn), sc));
};
if (!FRONT)
  G('id="orchestra"', () => {
    [
      ['horn', 262],
      ['horn', 292],
      ['timpani', 344],
      ['trumpet', 394],
      ['trumpet', 422],
      ['trombone', 452],
      ['trombone', 486],
      ['tuba', 522],
      ['bass', 562],
      ['bass', 598],
    ].forEach(([t, x]) => put(0, t, x));
    riser(0);
    [
      ['harp', 216],
      ['flute', 262],
      ['flute', 292],
      ['clarinet', 322],
      ['clarinet', 352],
      ['bassoon', 384],
      ['bassoon', 448],
      ['viola', 478],
      ['viola', 510],
      ['viola', 542],
      ['viola', 574],
      ['bass', 618],
      ['bass', 656],
    ].forEach(([t, x], i) => put(1, t, x, i === 8 ? {bowAt: 5} : {}));
    riser(1);
    [
      ['violin', 178],
      ['violin', 212],
      ['violin', 246],
      ['violin', 280],
      ['violin', 314],
      ['viola', 348],
      ['viola', 500],
      ['cello', 538],
      ['cello', 578],
      ['cello', 618],
      ['cello', 658],
      ['cello', 698],
    ].forEach(([t, x], i) => put(2, t, x, i === 1 ? {page: true} : i === 3 ? {bowAt: 6} : {}));
    desk(2, 229, true);
    desk(2, 297);
    desk(2, 598);
    desk(2, 678);
    riser(2);
    [
      ['violin', 152],
      ['violin', 190],
      ['violin', 228],
      ['violin', 316],
      ['cello', 530],
      ['cello', 640],
      ['cello', 684],
      ['cello', 724],
    ].forEach(([t, x], i) => put(3, t, x, i === 2 ? {bowAt: 4} : {}));
    desk(3, 209);
    desk(3, 662);
    riser(3);
    [
      ['violin', 236],
      ['cello', 646],
    ].forEach(([t, x]) => put(4, t, x));
    riser(4);
    // the conductor stands behind the piano
    G('id="conductor"', () => at(548, 58, () => K.conductor(), 0.82));
  });

// ----- the stage boards in front, scuffed, and what lies on them
if (!FRONT)
  G('id="boards"', () => {
    const edge = [];
    for (let a = 0; a <= 180; a += 4)
      edge.push([CX + 372 * Math.cos((a * Math.PI) / 180), 262 + 58 * Math.sin((a * Math.PI) / 180)]);
    // the round front of the stage and its edge
    const apron = S({p: [[CX + 372, 250], ...edge.map(([x, y]) => [x, y + 46]), [CX - 372, 250]], z: true}, C.BROWN, {
      lw: 1,
    });
    L(
      Array.from({length: 19}, (_, i) =>
        open([
          [70 + i * 39, 262],
          [70 + i * 39 + (i % 2 ? 1 : -1), 372],
        ]),
      ),
      {lw: 0.5, clip: apron},
    );
    const top = S({p: [[CX + 372, 236], ...edge, [CX - 372, 236]], z: true}, C.BOARD, {lw: 1});
    const ls = [];
    for (let x = 70; x < 780; x += 34)
      ls.push(
        open([
          [CX + (x - CX) * 0.86, 236],
          [CX + (x - CX) * 1.06, 324],
        ]),
      );
    L(ls, {lw: 0.5, ink: '#c79a55', clip: top});
    K.grain(
      [
        [150, 272, 16],
        [246, 300, 20, -0.6],
        [330, 306, 18],
        [520, 308, 20, -0.6],
        [640, 296, 16],
        [700, 276, 14],
      ],
      {ink: '#c79a55'},
    );
    // scuffs where people have stood for years
    F([circ(350, 300, 24, 3.6), circ(540, 304, 20, 3), circ(214, 284, 16, 2.6)], '#f8e0b4', {still: true, clip: top});
    // gilt rail along the edge
    L({p: edge.map(([x, y]) => [x, y + 8]), z: false}, {lw: 0.8, ink: H.GOLD});
    // a sheet somebody dropped
    K.sheet(508, 306, 13, 9, -14);
  });

// ----- the sides: two balconies each, with people
if (!FRONT)
  G('id="balconies"', () => {
    for (const s of [-1, 1]) {
      const f = (a, b) => [s < 0 ? a : W - a, b];
      // the dark under the lower balcony
      F({p: [f(-9, 236), f(86, 196), f(86, 336), f(-9, 336)], z: true}, RED_N, {still: true});
      [
        [
          66,
          34,
          [
            [6, 0],
            [27, 4],
            [47, 1],
            [64, 5],
            [78, 6],
          ],
        ],
        [
          176,
          40,
          [
            [4, 3],
            [26, 0],
            [37, 5],
            [57, 2],
            [74, 4],
          ],
        ],
      ].forEach(([y, hh, ppl], t) => {
        // the front bends away to the stage: near us it is lower and deeper
        const top = a => y + 22 * (1 - a / 86) ** 1.6,
          dep = a => hh * (0.62 + 0.38 * (1 - a / 86));
        ppl.forEach(([a, kind], i) => {
          const sc = 0.66 - a * 0.0032,
            [x, y0] = f(a, top(a));
          const whisper = t === 1 && (i === 1 || i === 2);
          K.listener(
            x,
            y0 + 10 * sc,
            kind,
            [C.OCHRE, C.CURT_L, C.PEACH][(i + t) % 3],
            sc,
            C.NIGHT,
            whisper ? (i === 1 ? 10 : -10) * -s : 0,
          );
        });
        const as = [-9, 8, 24, 40, 56, 72, 86];
        S(
          {
            p: [
              ...as.map(a => f(a, top(a))),
              ...as
                .slice()
                .reverse()
                .map(a => f(a, top(a) + dep(a))),
            ],
            z: true,
          },
          RED_D,
          {lw: 1},
        );
        S(
          {
            p: [
              ...as.map(a => f(a, top(a) - 2.6)),
              ...as
                .slice()
                .reverse()
                .map(a => f(a, top(a) + 3)),
            ],
            z: true,
          },
          H.GOLD,
          {lw: 0.8},
        );
        S(
          {
            p: [
              ...as.map(a => f(a, top(a) + dep(a) - 4.6)),
              ...as
                .slice()
                .reverse()
                .map(a => f(a, top(a) + dep(a))),
            ],
            z: true,
          },
          H.GOLD,
          {lw: 0.8},
        );
        L(
          [10, 31, 52, 71].map(a =>
            curve([f(a - 9, top(a - 9) + 8), f(a, top(a) + dep(a) * 0.62), f(a + 9, top(a + 9) + 8)]),
          ),
          {lw: 0.7, ink: H.GOLD},
        );
        F(
          [f(20, top(20) + 0.4), f(62, top(62) + dep(62) - 2.2)].map(([x, yy]) => circ(x, yy, 5, 1.5)),
          H.GOLD_D,
          {still: true},
        );
        // a coat over the rail
        if (s < 0 && t === 1) {
          S(
            rpoly(
              [
                [40, top(40) - 4],
                [55, top(55) - 5],
                [57, top(55) + 19, 3],
                [43, top(40) + 22, 3],
              ],
              2,
            ),
            C.BROWN,
            {lw: 0.8},
          );
          L(
            curve([
              [48, top(47) - 3],
              [49, top(47) + 8],
              [50, top(47) + 19],
            ]),
            {lw: 0.5},
          );
        }
      });
    }
  });

// ----- the audience: rows of heads from behind, dark with a rim, bigger the nearer they are
if (FRONT)
  G('id="audience"', () => {
    F(box(-9, 334, W + 9, HH + 9), '#8b2036', {still: true});
    const RIM = [C.OCHRE, C.CURT_L, C.PEACH, C.OCHRE, H.GOLD];
    const rowsA = [
      [350, 0.56, 33, 9, 12],
      [372, 0.78, 46, 20, 16],
      [404, 1.08, 62, -6, 22],
    ];
    let k = 0;
    rowsA.forEach(([y, sc, step, x0, dip], r) => {
      // the backs of the seats of this row
      const yy = x => y - dip * ((x - CX) / 422) ** 2;
      const back = [];
      for (let x = -10; x <= W + 10; x += 16) back.push([x, yy(x) - 8 * sc]);
      F({p: [...back, [W + 10, HH + 20], [-10, HH + 20]], z: true}, r % 2 ? '#8b2036' : '#a32a42', {still: true});
      L({p: back, z: false}, {lw: 0.8});
      for (let x = x0, i = 0; x < W + 20; x += step * (0.9 + 0.22 * Math.abs(Math.sin(k * 1.7))), i++) {
        k++;
        // a seat nobody took, with a coat over its back
        if ((r === 1 && i === 4) || (r === 2 && i === 9) || (r === 0 && i === 15)) {
          if (r === 1) {
            S(
              rpoly(
                [
                  [x - 12, yy(x) - 16],
                  [x + 11, yy(x) - 17],
                  [x + 13, yy(x) + 12],
                  [x - 13, yy(x) + 12],
                ],
                3,
              ),
              C.BROWN,
              {lw: 0.8},
            );
            L(
              curve([
                [x - 1, yy(x) - 16],
                [x - 2, yy(x) - 4],
                [x, yy(x) + 10],
              ]),
              {lw: 0.5},
            );
          }
          continue;
        }
        const kind = [0, 4, 1, 6, 3, 5, 0, 2, 4, 1, 5, 0, 3][k % 13];
        K.listener(
          x,
          yy(x) + 6 * sc,
          kind,
          RIM[k % 5],
          sc,
          k % 4 === 0 ? '#3a1028' : C.NIGHT,
          [0, 4, -3, 0, 7, -6, 0, 2][k % 8],
        );
      }
    });
  });

if (MODE === 'clap')
  G('id="clap"', () => {
    for (let i = 0; i < 15; i++) {
      const x = 30 + i * 56 + ((i * 13) % 17),
        y = 366 - ((i * 7) % 13);
      for (const s of [-1, 1]) {
        S(
          chain(
            [
              [x + s * 12, y + 34],
              [x + s * 14, y + 14],
              [x + s * 5, y],
            ],
            [7, 6, 5],
            'rr',
          ),
          C.NIGHT,
          {lw: 0.5},
        );
        S(circ(x + s * 3.4, y - 4, 4, 5.4), H.SKIN[(i * 3) % 5], {lw: 0.7});
      }
    }
  });
fs.writeFileSync(out, MODE === 'pale' ? pale(pic.svg(), 'boards') : pic.svg());
