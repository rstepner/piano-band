// The upright pianos from the shop. K.upright in kit.mjs draws the case and the keys, the same for all; here are the colours and the ornaments.
// body, light, edge: the case, its lid and key bed, the feet and ledge. under and over: what is painted on the lower and the upper case. top: what stands on the lid and rises over it.
import {PLUM, circ, curve, open, rpoly} from './lib.mjs';
import {C} from './kit.mjs';
import {leaf, petals, star} from './clothes.mjs';

const GOLD = '#ffc42e',
  GOLD_D = '#d98f1e',
  SHINE = '#ffeeb0',
  CORAL = '#ff7448';

export function uprights(pic) {
  const {S, L, F, flipX} = pic;
  const both = fn => {
    fn();
    flipX(0, fn);
  };
  const box = (x, y, w, h, r = 1) =>
    rpoly(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      r,
    );
  // a flat flower with its heart
  const flower = (x, y, r, col, heart, o = {}) => {
    F(petals(x, y, r, x * 7), col, o);
    F(circ(x, y, r * 0.27), heart, o);
  };
  const cloud = (x, y, k, o) =>
    F(
      [
        circ(x - 6 * k, y, 4.4 * k, 3.2 * k),
        circ(x, y - 2 * k, 5.6 * k, 4.8 * k),
        circ(x + 6.4 * k, y, 4.8 * k, 3.4 * k),
        rpoly(
          [
            [x - 9 * k, y],
            [x + 10 * k, y],
            [x + 9 * k, y + 3.6 * k],
            [x - 8.6 * k, y + 3.6 * k],
          ],
          1.6 * k,
        ),
      ],
      C.IVORY,
      o,
    );
  // a curl of carving: it rolls up at its end
  const curl = (x, y, r, a0, turn = 1) => {
    const p = [];
    for (let i = 0; i <= 22; i++) {
      const a = ((a0 + turn * i * 24) * Math.PI) / 180,
        k = r * (1 - i / 26);
      p.push([x + k * Math.cos(a), y + k * Math.sin(a)]);
    }
    return {p, z: false};
  };
  const carved = (list, col, sw, o = {}) => F(list, null, {stroke: col, sw, cap: 'round', ...o});
  const vase = (x, y, col) =>
    S(
      rpoly(
        [
          [x - 3, y],
          [x - 5.4, y - 6, 3],
          [x - 3, y - 10.6],
          [x + 3, y - 10.6],
          [x + 5.4, y - 6, 3],
          [x + 3, y],
        ],
        1,
      ),
      col,
      {lw: 0.8},
    );
  const bloom = (x, y, r, col, heart) => {
    const mg = pic.newMerge();
    for (const p of petals(x, y, r, x * 9)) S(p, col, {lw: 0.6, merge: mg});
    F(circ(x, y, r * 0.4), col);
    F(circ(x, y, r * 0.27), heart, {still: true});
  };
  const stem = (x0, y0, x1, y1) =>
    F(
      curve([
        [x0, y0],
        [(x0 + x1) / 2 + 1.4, (y0 + y1) / 2],
        [x1, y1],
      ]),
      null,
      {stroke: '#2f8a4f', sw: 1.6, cap: 'round'},
    );

  const blue = {
    body: '#3f8fd0',
    light: '#ffd05a',
    edge: '#2c6fa8',
    under: () => {
      both(() => {
        const p = S(box(-53, 95, 32, 57, 2), '#a6dcec', {lw: 0.8});
        const o = {clip: p};
        F(circ(-37, 158, 26, 16), '#58b368', o);
        F(
          [
            [-46, 143, -47, 126],
            [-36, 143, -35, 134],
            [-27, 145, -26, 124],
          ].map(([a, b, c, d]) =>
            open([
              [a, b],
              [c, d],
            ]),
          ),
          null,
          {stroke: '#2f8a4f', sw: 1.6, ...o},
        );
        F([leaf(-46, 139, 7, -30), leaf(-27, 140, 7, 215), leaf(-36, 142, 6, -20)], '#2f8a4f', o);
        flower(-47, 124, 7, C.PINK, C.BUTTER, o);
        flower(-35, 133, 5.6, C.IVORY, '#f08a2c', o);
        flower(-26.4, 122, 6.2, C.BUTTER, C.ROSE, o);
        cloud(-37, 105, 0.9, o);
      });
    },
    over: () => {
      const p = S(box(-53, 35, 106, 28, 2), '#a6dcec', {lw: 0.8});
      cloud(-8, 44, 1, {clip: p});
      cloud(46, 41, 0.7, {clip: p});
      cloud(-50, 40, 0.6, {clip: p});
    },
    front: () => {
      both(() => flower(-59.2, 79.4, 3.8, C.PINK, C.IVORY));
      F(
        [-52, -39, -26, -13, 0, 13, 26, 39, 52].map(x => circ(x, 28.2, 1.3)),
        C.PINK,
        {still: true},
      );
    },
    top: () => {
      stem(-46, 16, -52, 4);
      stem(-45, 16, -45, 0);
      stem(-44, 16, -37.6, 5);
      bloom(-52.4, 5, 5.4, C.PINK, C.BUTTER);
      bloom(-37.4, 6, 5, C.IVORY, '#f08a2c');
      bloom(-45, -1.6, 5.8, CORAL, C.IVORY);
      vase(-45, 25.6, C.TEAL);
      F(
        open([
          [-49, 19.6],
          [-41, 19.6],
        ]),
        null,
        {stroke: C.IVORY, sw: 1.8},
      );
    },
    clock: C.PINK,
  };

  const white = {
    body: C.IVORY,
    light: '#fbe3b4',
    edge: '#f3d9a4',
    under: () => {
      both(() => {
        S(box(-53, 95, 32, 57, 2), '#f6d9cd', {lw: 0.7});
        carved([box(-50, 98, 26, 51, 4)], GOLD_D, 1.6);
        // a carved bunch in the middle of the panel
        carved(
          [
            curl(-42.6, 114, 5, 60, 1),
            curl(-31.4, 114, 5, 120, -1),
            curl(-42.6, 134, 5, -60, -1),
            curl(-31.4, 134, 5, 240, 1),
          ],
          GOLD_D,
          1.7,
        );
        F([leaf(-37, 124, 11, -90), leaf(-37, 124, 11, 90), leaf(-37, 124, 8, 0), leaf(-37, 124, 8, 180)], GOLD);
        F(circ(-37, 124, 2.2), C.IVORY, {still: true});
        // a round fluted column at the end of the case
        S(box(-61.4, 90, 6.4, 68, 1.6), C.IVORY, {lw: 0.8});
        L(
          [
            open([
              [-59.4, 97],
              [-59.4, 151],
            ]),
            open([
              [-57, 97],
              [-57, 151],
            ]),
          ],
          {lw: 0.6, ink: GOLD_D},
        );
        S([box(-62.4, 89, 8.4, 5, 1)], GOLD, {lw: 0.7});
        S([box(-62.4, 154, 8.4, 5, 1)], GOLD, {lw: 0.7});
      });
    },
    over: () => {
      S(box(-53, 35, 106, 28, 2), '#f6d9cd', {lw: 0.7});
      carved([box(-50.6, 37.4, 101.2, 23.4, 3)], GOLD_D, 1.5);
      both(() => {
        carved([curl(-9, 46, 4.4, 30, -1)], GOLD_D, 1.6);
      });
    },
    front: () => {
      F([box(-63, 87.2, 126, 1.9, 0.4)], GOLD);
      both(() => {
        S(circ(-59.2, 79, 3.2), GOLD, {lw: 0.7});
        F(circ(-59.2, 79, 1.2), C.IVORY, {still: true});
      });
      F([box(-60.6, 27.6, 121.4, 1.8, 0.4)], GOLD);
    },
    top: () => {
      // a low carved crest with a shell
      S(
        {
          p: curve([
            [-34, 25.8],
            [-29, 19.6],
            [-19, 20.4],
            [-12, 14],
            [0, 9.6],
            [12, 14],
            [19, 20.4],
            [29, 19.6],
            [34, 25.8],
          ]).p,
          z: true,
        },
        C.IVORY,
      );
      both(() => carved([curl(-26, 22.4, 2.4, 0, 1)], GOLD_D, 1.4));
      F(
        [-64, -32, 0, 32, 64].map(a => leaf(0, 24.4, 11.6, a - 90)),
        GOLD,
      );
      F(circ(0, 24, 2.4), GOLD_D);
      stem(-46, 16, -51.6, 7);
      stem(-44.6, 16, -38.4, 8);
      bloom(-51.6, 7.6, 4.8, '#f7a3b5', C.BUTTER);
      bloom(-38.6, 8.6, 4.6, '#f7a3b5', C.BUTTER);
      bloom(-45, 3.4, 5.2, C.PINK, C.BUTTER);
      vase(-45, 25.6, GOLD);
    },
    clock: GOLD,
  };

  const candles = () =>
    both(() => {
      // an arm from the upper case, a dish and a candle
      carved(
        [
          curve([
            [-55, 60],
            [-62, 63],
            [-66.6, 57],
            [-66.4, 51],
          ]),
        ],
        PLUM,
        3.8,
      );
      carved(
        [
          curve([
            [-55, 60],
            [-62, 63],
            [-66.6, 57],
            [-66.4, 51],
          ]),
        ],
        GOLD,
        2.2,
      );
      S(circ(-55.6, 59.6, 3, 4.2), GOLD, {lw: 0.7});
      S(box(-68.6, 33.6, 4.6, 16, 0.8), C.IVORY, {lw: 0.7});
      S(circ(-66.4, 50.4, 5.4, 1.9), GOLD, {lw: 0.75});
      S(
        curve(
          [
            [-66.4, 23.4],
            [-63.8, 29.4],
            [-66.4, 32.8],
            [-69, 29.4],
          ],
          true,
        ),
        '#ff9b2f',
        {lw: 0.6},
      );
      F(circ(-66.4, 30, 1.2, 1.8), SHINE, {still: true});
    });
  const gold = {
    body: '#b3173a',
    light: GOLD,
    edge: GOLD,
    under: () => {
      both(() => {
        S(box(-53, 95, 32, 57, 2), '#7d0f2c', {lw: 0.8});
        carved([box(-50.4, 97.6, 26.8, 51.8, 5)], GOLD, 2.2);
        // a lyre in leaves
        carved(
          [
            curve([
              [-44.6, 107],
              [-41, 111],
              [-45, 120],
              [-41, 129],
              [-37, 131],
              [-33, 129],
              [-29, 120],
              [-33, 111],
              [-29.4, 107],
            ]),
            open([
              [-42, 112.6],
              [-32, 112.6],
            ]),
          ],
          GOLD,
          2.4,
        );
        L(
          [-39.4, -37, -34.6].map(x =>
            open([
              [x, 113],
              [x, 129],
            ]),
          ),
          {lw: 0.7, ink: GOLD},
        );
        F([leaf(-37, 133, 13, 205), leaf(-37, 133, 13, -25), leaf(-37, 134, 11, 155), leaf(-37, 134, 11, 25)], GOLD);
        F(circ(-37, 134, 2.2), SHINE, {still: true});
        F(star(-37, 105, 3.4), GOLD);
        // twisted columns
        const c = S(box(-62, 90, 7.4, 68, 1.6), GOLD, {lw: 0.85});
        F(
          [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i =>
            open([
              [-64, 99 + i * 7],
              [-52, 93 + i * 7],
            ]),
          ),
          null,
          {stroke: GOLD_D, sw: 2.2, clip: c},
        );
        S(box(-63.4, 88.6, 10, 5.4, 1.2), GOLD, {lw: 0.75});
        S(box(-63.4, 153.6, 10, 5.6, 1.2), GOLD, {lw: 0.75});
      });
    },
    over: () => {
      S(box(-53, 35, 106, 28, 2), '#7d0f2c', {lw: 0.8});
      carved([box(-50.6, 37.4, 101.2, 23.4, 3)], GOLD, 1.8);
      both(() => {
        carved([curl(-9.4, 46.6, 5, 30, -1)], GOLD, 1.9);
        F([leaf(-6, 52, 8, 160), leaf(-4, 42, 7, 210)], GOLD);
      });
    },
    front: () => {
      F([box(-62.6, 86.8, 125.2, 1.9, 0.4), box(-61, 28.4, 122, 1.7, 0.4)], GOLD_D);
      F([box(-60, 26.4, 70, 1, 0.4)], SHINE, {still: true});
      both(() => {
        S(circ(-59.2, 79, 3.4), '#b3173a', {lw: 0.7});
        F(star(-59.2, 79, 2.2), SHINE, {still: true});
      });
      candles();
    },
    top: () => {
      // the carved top: two great curls that meet under a star, and a knob at each end
      both(() => {
        S(
          rpoly(
            [
              [-59, 25.6],
              [-60, 20.6],
              [-57, 18],
              [-59, 13, 3],
              [-55, 8.6, 3],
              [-51, 13, 3],
              [-53, 18],
              [-50, 20.6],
              [-51, 25.6],
            ],
            1,
          ),
          GOLD,
          {lw: 0.85},
        );
        F(circ(-56.4, 12, 1.2), SHINE, {still: true});
      });
      S(
        {
          p: curve([
            [-46, 25.8],
            [-42, 18.6],
            [-32, 19.4],
            [-23, 13],
            [-14, 4.6],
            [0, 0.6],
            [14, 4.6],
            [23, 13],
            [32, 19.4],
            [42, 18.6],
            [46, 25.8],
          ]).p,
          z: true,
        },
        GOLD,
      );
      S(
        {
          p: curve([
            [-30, 25.8],
            [-22, 18],
            [-11, 9],
            [0, 6],
            [11, 9],
            [22, 18],
            [30, 25.8],
          ]).p,
          z: true,
        },
        '#b3173a',
        {lw: 0.8},
      );
      both(() => {
        carved([curl(-38.4, 22, 2.6, 0, 1)], GOLD_D, 1.6);
        carved([curl(-14.6, 19.2, 4, 40, -1)], GOLD, 1.8);
      });
      S(star(0, 16.4, 8), GOLD, {lw: 0.8});
      F(
        open([
          [-3, 14.6],
          [-0.8, 11.4],
        ]),
        null,
        {stroke: SHINE, sw: 1.4, cap: 'round'},
      );
      S(
        curve(
          [
            [0, -8.4],
            [3.6, -3],
            [0, 2],
            [-3.6, -3],
          ],
          true,
        ),
        GOLD,
        {lw: 0.8},
      );
    },
  };
  return {blue, white, gold};
}
