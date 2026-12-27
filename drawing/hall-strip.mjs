// The concert hall behind your music on a phone, 844 by 120, without the band. node hall-strip.mjs band|dream <file.svg>
// dream: the band is not there, so more strings are in sight.
import fs from 'node:fs';
import {PLUM, arc, chain, circ, curve, frame, map, open, picture, rpoly} from './lib.mjs';
import {C, kit} from './kit.mjs';
import {H, hallKit, pale} from './hall.mjs';

const [MODE, out] = process.argv.slice(2);
Object.assign(H, {GOLD: '#ffc42e', GOLD_D: '#e09a1c'});
Object.assign(C, {LIT: '#fff3d8'});
const W = 844,
  HH = 120;
const pic = picture(W, HH),
  {S, L, F, G, at} = pic,
  K = hallKit(pic, kit(pic));
const RED = '#f3e2bd',
  RED_D = '#a32a42';

G('id="hall"', () => {
  F(
    open([
      [-9, -9],
      [W + 9, -9],
      [W + 9, HH + 9],
      [-9, HH + 9],
    ]),
    C.LIT,
    {still: true, rigid: true},
  );
  // the wooden shell behind the orchestra: tall panels, a little uneven
  L(
    [112, 171, 226, 283, 339, 452, 508, 566, 621, 678, 735, 790].map((x, i) =>
      open([
        [x, 8],
        [x + (i % 2 ? 0.8 : -0.6), 122],
      ]),
    ),
    {lw: 0.6, ink: '#dcbd82'},
  );
  K.grain(
    [
      [130, 30, 20],
      [240, 16, 18, -0.6],
      [300, 52, 16],
      [470, 26, 20, -0.7],
      [580, 20, 18],
      [690, 12, 22],
      [750, 50, 16, -0.6],
    ],
    {ink: '#dcbd82'},
  );
  // the gilded frieze along the top, worn in places
  const fr = S(
    rpoly(
      [
        [60, -6],
        [816, -6],
        [816, 7.6],
        [60, 7.6],
      ],
      0.5,
    ),
    H.GOLD,
    {lw: 0.9},
  );
  const dent = [];
  for (let x = 66; x < 814; x += 7.4)
    dent.push(
      open([
        [x, 3.6],
        [x + 0.3, 7],
      ]),
    );
  L(dent, {lw: 0.5, clip: fr});
  L(
    open([
      [60, 3.2],
      [816, 3.4],
    ]),
    {lw: 0.5},
  );
  F(
    [
      [150, 1],
      [151, 5.6],
      [310, 5],
      [498, 1.6],
      [640, 5.4],
      [641, 1],
      [770, 4.6],
    ].map(([x, y]) => circ(x, y, 4.6, 1.6)),
    H.GOLD_D,
    {clip: fr, still: true},
  );
});

// ----- the orchestra: two rows in dark concert dress, placed where they show between the five
const put = (y, sc, type, x, o = {}) => G('class="player"', () => at(x, y - 34 * sc, () => K.player(type, o), sc));
const P = (h, hc, sk, su, more = {}) => ({hair: h, hairCol: H.HAIR[hc], skin: H.SKIN[sk], suit: H.SUIT[su], ...more});
// the step in front of a row hides its legs
const riser = (y, tone) => {
  F(
    open([
      [-9, y],
      [W + 9, y],
      [W + 9, 130],
      [-9, 130],
    ]),
    tone,
    {still: true},
  );
  L(
    open([
      [60, y],
      [816, y + 0.6],
    ]),
    {lw: 0.6, ink: '#c79a55'},
  );
};
G('id="orchestra"', () => {
  // back row: brass in the middle, basses and tuba on the right
  put(25, 0.56, 'trumpet', 186, P(5, 3, 0, 0, {dress: true}));
  put(24, 0.56, 'trumpet', 306, P(0, 0, 3, 1));
  put(25, 0.56, 'horn', 486, P(1, 2, 0, 2, {glasses: true}));
  put(24, 0.56, 'trombone', 520, P(2, 4, 4, 0, {dress: true}));
  put(22, 0.56, 'bass', 714, P(0, 5, 0, 1));
  put(23, 0.56, 'bass', 752, P(3, 1, 2, 0, {dress: true}));
  put(25, 0.56, 'tuba', 792, P(6, 2, 1, 2));
  riser(67, '#f7e0ae');
  // front row: strings, a harp at the end
  put(53, 0.62, 'violin', 312, P(2, 4, 2, 1, {dress: true}));
  if (MODE === 'dream') {
    put(53, 0.62, 'violin', 120, P(1, 0, 3, 0));
    put(54, 0.62, 'violin', 168, P(3, 1, 0, 1, {dress: true}));
    put(53, 0.62, 'viola', 216, P(0, 2, 4, 2));
    put(54, 0.62, 'violin', 264, P(4, 3, 1, 0, {dress: true}));
    put(53, 0.62, 'cello', 566, P(2, 0, 2, 2));
    put(54, 0.62, 'cello', 618, P(0, 4, 0, 0));
    put(53, 0.62, 'cello', 662, P(5, 5, 3, 1, {dress: true}));
  }
  put(54, 0.62, 'cello', 490, P(1, 2, 0, 0, {glasses: true}));
  put(53, 0.62, 'violin', 706, P(0, 0, 3, 2, {page: true}));
  put(54, 0.62, 'cello', 754, P(3, 3, 4, 1, {dress: true}));
  put(52, 0.62, 'harp', 796, P(2, 1, 0, 0, {dress: true}));
  G('class="desk"', () => at(729, 54 - 34 * 0.62 + 6, () => K.desk(true), 0.62));
  G('class="desk"', () => at(516, 54 - 34 * 0.62 + 6, () => K.desk(), 0.62));
});

// ----- the sides of the hall: red wall and a gilded column at each end
G('id="sides"', () => {
  for (const [x0, x1, cx] of [
    [-9, 62, 62],
    [814, W + 9, 814],
  ]) {
    S(
      rpoly(
        [
          [x0, -9],
          [x1, -9],
          [x1, 130],
          [x0, 130],
        ],
        0.5,
      ),
      RED,
      {lw: 0.95},
    );
    F(
      open([
        [x0, 86],
        [x1, 86],
        [x1, 130],
        [x0, 130],
      ]),
      RED_D,
      {still: true},
    );
    const col = S(
      rpoly(
        [
          [cx - 6, -9],
          [cx + 6, -9],
          [cx + 6, 130],
          [cx - 6, 130],
        ],
        0.5,
      ),
      H.GOLD,
      {lw: 0.95},
    );
    L(
      [-2.6, 0.6, 3.4].map(d =>
        open([
          [cx + d, 14],
          [cx + d + 0.4, 128],
        ]),
      ),
      {lw: 0.5},
    );
    S(
      rpoly(
        [
          [cx - 8.6, 6],
          [cx + 8.6, 6],
          [cx + 7, 13],
          [cx - 7, 13],
        ],
        1,
      ),
      H.GOLD,
      {lw: 0.8},
    );
    F(
      [
        [cx - 3, 40],
        [cx + 2, 71],
        [cx - 1, 98],
        [cx + 3, 24],
      ].map(([x, y]) => circ(x, y, 2.4, 4.6)),
      H.GOLD_D,
      {clip: col, still: true},
    );
  }
  // on the red: a gilded moulding and a wall light on each side, off
  L(
    [
      open([
        [0, 86],
        [56, 86],
      ]),
      open([
        [820, 86],
        [W, 86],
      ]),
    ],
    {lw: 0.8},
  );
  S(
    rpoly(
      [
        [8, 92],
        [50, 92],
        [50, 130],
        [8, 130],
      ],
      1,
    ),
    RED,
    {lw: 0.7},
  );
  S(
    rpoly(
      [
        [824, 20],
        [840, 20],
        [840, 76],
        [824, 76],
      ],
      1,
    ),
    RED_D,
    {lw: 0.7},
  );
  S(
    rpoly(
      [
        [826, 92],
        [860, 92],
        [860, 130],
        [826, 130],
      ],
      1,
    ),
    RED,
    {lw: 0.7},
  );
});

fs.writeFileSync(out, pale(pic.svg(), 'sides'));
