// The clothes from the shop: three sets for all five, worn over the same figures as the everyday ones in band.mjs.
// sun: holiday shirts and straw. night: plum and midnight blue with butter yellow. show: pink and gold with stars.
// A person in a set has: body (what the figure in band.mjs wears: top, sleeves, what is on the front), legs, and for the head hat, shades, cap, phones.
import {PLUM, arc, chain, circ, curve, map, frame, open, rpoly} from './lib.mjs';
import {C} from './kit.mjs';

const GOLD = '#ffc42e',
  GOLD_D = '#e09a1c',
  SHINE = '#ffeeb0',
  HOT = '#ff3f86',
  HOT_L = '#ff9dbd',
  MID = '#2c3c86',
  MID_L = '#5a6fc4',
  NIGHT = '#5f2a6b',
  NIGHT_L = '#9a5aa6',
  STRAW = '#f6cf78',
  STRAW_D = '#c98f3a',
  LEAF = '#2f9e63',
  SEA = '#28b3b0',
  SKY = '#3f9fd8',
  CORAL = '#ff7448';

export const star = (x, y, r, turn = 0) => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = ((i * 36 - 90 + turn) * Math.PI) / 180,
      k = i % 2 ? r * 0.46 : r;
    p.push([x + k * Math.cos(a), y + k * Math.sin(a)]);
  }
  return {p, z: true};
};
// five round petals
export const petals = (x, y, r, turn = 0) =>
  [0, 1, 2, 3, 4].map(i => {
    const a = ((i * 72 - 90 + turn) * Math.PI) / 180;
    return circ(x + r * 0.55 * Math.cos(a), y + r * 0.55 * Math.sin(a), r * 0.48, r * 0.4, (a * 180) / Math.PI);
  });
export const leaf = (x, y, l, turn) =>
  map(
    curve(
      [
        [0, 0],
        [l * 0.45, -l * 0.25],
        [l, 0],
        [l * 0.45, l * 0.25],
      ],
      true,
    ),
    frame([x, y], turn),
  );

export function clothes(pic) {
  const {S, L, F} = pic;

  // ---------- prints: flat shapes that end where the cloth ends ----------
  // list: [x, y, size, turn], each put in its place by to
  const flowers =
    (list, col, heart, green) =>
    (t, to = (x, y) => [x, y]) => {
      if (green)
        F(
          list.flatMap(([x, y, r, turn = 0]) => {
            const p = to(x, y);
            return [leaf(...p, r * 1.75, turn + 25), leaf(...p, r * 1.75, turn + 200)];
          }),
          green,
          {clip: t},
        );
      F(
        list.flatMap(([x, y, r, turn = 0]) => petals(...to(x, y), r, turn)),
        col,
        {clip: t},
      );
      F(
        list.map(([x, y, r]) => circ(...to(x, y), r * 0.26)),
        heart,
        {clip: t},
      );
    };
  // a fan of long leaves
  const palms =
    (list, col) =>
    (t, to = (x, y) => [x, y]) =>
      F(
        list.flatMap(([x, y, r, turn = 0]) => [-64, -32, 0, 32, 64].map(a => leaf(...to(x, y), r, turn + a))),
        col,
        {clip: t},
      );
  const stars =
    (list, col) =>
    (t, to = (x, y) => [x, y]) =>
      F(
        list.map(([x, y, r, turn = 0]) => star(...to(x, y), r, turn)),
        col,
        {clip: t},
      );
  // the same print on a sleeve: one mark on it
  const onSleeve = print => (t, a, b) => print(t, () => [a[0] * 0.45 + b[0] * 0.55, a[1] * 0.45 + b[1] * 0.55]);

  // ---------- fronts. q(x, d): x to the side of the spine, d down from the shoulders ----------
  const opened = (q, skin, col) => {
    // an open collar
    S(rpoly([q(-5.4, 0), q(5.4, 0), q(0.4, 11)], 1), skin, {lw: 0.6});
    for (const k of [-1, 1])
      S(rpoly([q(k * 4.4, -3.6), q(k * 9.6, 0.4), q(k * 7.4, 7.6), q(k * 0.8, 10.4), q(k * 4.6, 3)], 0.8), col, {
        lw: 0.75,
      });
  };
  const bow = (c, col, r = 0, k = 1) => {
    const m = frame(c, r, 1, k);
    for (const s of [-1, 1])
      S(
        map(
          rpoly(
            [
              [0, -0.6],
              [s * 6.4, -3.8],
              [s * 6.8, 3.8],
              [0, 0.8],
            ],
            1,
          ),
          m,
        ),
        col,
        {lw: 0.75},
      );
    S(circ(...m(0, 0), 1.7 * k, 1.9 * k), col, {lw: 0.65});
  };
  const suit = (g, {deep = 25, lapel, shine, tie, bowTie, buttons = GOLD, shirt = C.IVORY, open: free, skin}) => {
    const {q} = g;
    S(rpoly([q(-7, -1.4), q(7, -1.4), q(0.4, deep)], 1), shirt, {lw: 0.75});
    if (free) S(rpoly([q(-4.6, -1), q(4.6, -1), q(0.2, deep * 0.55)], 1), skin, {lw: 0.6});
    if (tie) {
      S(rpoly([q(-1.4, 4), q(1.6, 4), q(3, deep - 9), q(0.4, deep - 3.6), q(-2.4, deep - 9)], 0.5), tie, {lw: 0.7});
      S(rpoly([q(-2.6, 0.6), q(2.8, 0.6), q(1.6, 5), q(-1.4, 5)], 0.8), tie, {lw: 0.7});
    }
    for (const k of [-1, 1]) {
      if (!free)
        S(rpoly([q(k * 4.6, -3.8), q(k * 7.4, -0.8), q(k * 4.6, 4.4), q(k * 0.6, 0.8)], 0.6), shirt, {lw: 0.65});
      const w = S(
        rpoly(
          [
            q(k * 6, -3.2),
            q(k * 11, 3),
            q(k * 12, 9.4),
            q(k * 8.6, 9.4),
            q(k * 10, 13),
            q(k * 0.6, deep + 3),
            q(k * 5.6, 6),
          ],
          0.8,
        ),
        lapel,
        {lw: 0.8},
      );
      if (shine)
        F([open([q(k * 9.4, 4), q(k * 9.8, 8)]), open([q(k * 7.4, 13.4), q(k * 4, 20)])], null, {
          stroke: shine,
          sw: 1.5,
          cap: 'round',
          clip: w,
        });
    }
    if (bowTie) bow(q(0, 2.6), bowTie, g.tilt);
    if (buttons) F([circ(...q(0.6, deep + 6), 1.3), circ(...q(0.6, deep + 11.4), 1.3)], buttons, {still: true});
  };

  // ---------- hats ----------
  // a hat seen from the front or the side: r the half width of the brim, w that of the crown, h its height
  const hat = (
    x,
    y,
    {r = 19, w = 10.6, h = 11, col = STRAW, band = HOT, turn = 0, weave = STRAW_D, flat, dent} = {},
  ) => {
    const m = frame([x, y], turn);
    S(map(circ(0, 0, r, r * 0.2), m), col, {lw: 0.95});
    if (weave) L(map({p: arc(0, 0, r * 0.82, r * 0.13, 15, 165), z: false}, m), {lw: 0.5, ink: weave});
    const top = flat
      ? [
          [-w * 0.94, -h, 2],
          [w * 0.94, -h, 2],
        ]
      : dent
        ? [
            [-w * 0.86, -h * 0.94, 4],
            [-w * 0.1, -h * 0.8, 4],
            [w * 0.7, -h * 1.08, 4],
          ]
        : [
            [-w * 0.86, -h, 7],
            [w * 0.86, -h, 7],
          ];
    const crown = S(map(rpoly([[-w, 0.6, 0.4], ...top, [w, 0.6, 0.4], [0, 2.2, 6]], 1), m), col, {lw: 0.95});
    F(
      map(
        open([
          [-w - 2, -1.4],
          [0, -0.4],
          [w + 2, -1.4],
        ]),
        m,
      ),
      null,
      {stroke: band, sw: 3.6, clip: crown},
    );
    if (weave)
      L(
        [
          map(
            open([
              [-w * 0.66, -h * 0.62],
              [w * 0.3, -h * 0.66],
            ]),
            m,
          ),
        ],
        {lw: 0.5, ink: weave},
      );
    return m;
  };
  const blossom = (x, y, r, col, heart = C.BUTTER, turn = 0) => {
    const mg = pic.newMerge();
    for (const p of petals(x, y, r, turn)) S(p, col, {lw: 0.65, merge: mg});
    F(circ(x, y, r * 0.42), col);
    F(circ(x, y, r * 0.28), heart, {still: true});
  };
  // glasses for a face from the front, where the eyes look
  const glasses =
    (rim, glass, kind = 'round') =>
    (fx, fy, y = 35) => {
      const c = [-4.9, 4.9].map(x => [x + fx, y + fy]);
      L(open([add2(c[0], [3, -0.6]), add2(c[1], [-3, -0.6])]), {lw: 1.4});
      for (const [x, yy] of c) {
        if (kind === 'star') {
          S(star(x, yy, 6.6), rim, {lw: 0.75});
          F(star(x, yy, 3.6), glass, {still: true});
        } else {
          S(circ(x, yy, 5, 4.7), rim, {lw: 0.75});
          F(circ(x - 0.5, yy - 0.4, 3.9, 3.6), glass, {still: true});
          F(
            open([
              [x - 2.4, yy + 0.8],
              [x + 0.6, yy - 2.2],
            ]),
            null,
            {stroke: C.WINE, sw: 1.2, cap: 'round', still: true},
          );
        }
      }
    };
  const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
  // a gold shoulder with a fringe
  const epaulette = (sj, el, side) => {
    const x = sj[0] + side * 1.6,
      y = sj[1] - 3.2;
    const a = side * 24;
    const m = frame([x, y], a);
    for (let i = -2; i <= 2; i++)
      S(
        map(
          chain(
            [
              [i * 2.5, 1],
              [i * 2.7, 6.4],
            ],
            [2.3, 1.9],
          ),
          m,
        ),
        GOLD_D,
        {lw: 0.5},
      );
    S(map(circ(0, 0, 7.4, 2.9), m), GOLD, {lw: 0.8});
  };
  // a stripe down the side of each trouser leg
  const stripe =
    col =>
    (t, [a, b, c], w, side) =>
      F(
        open([
          [a[0] + side * (w / 2 - 2.6), a[1]],
          [b[0] + side * (w / 2 - 2.8), b[1]],
          [c[0] + side * (w / 2 - 4), c[1] + 3],
        ]),
        null,
        {
          stroke: col,
          sw: 3.2,
          clip: t,
        },
      );

  // ---------- the sets ----------
  const sun = {
    you: {
      body: {
        top: SEA,
        sleeve: 0.62,
        wide: 1.6,
        torso: (t, g) => {
          flowers(
            [
              [-9, 9, 7.4, 10],
              [8, 17, 8.4, 40],
              [-8, 30, 8.2, 60],
              [11, 38, 6.4, 0],
            ],
            C.PINK,
            C.BUTTER,
            C.PALE,
          )(t, g.q);
        },
        collar: (t, g) => {
          S(rpoly([g.q(-8, -4), g.q(8, -4), g.q(10, 5), g.q(0, 10.4), g.q(-10, 5)], 1.6), SEA, {lw: 0.8});
        },
        onSleeve: onSleeve(flowers([[0, 0, 5.4, 20]], C.PINK, C.BUTTER)),
      },
      legs: {col: C.PALE, shoe: CORAL, shorts: true},
      phones: false,
      cap: () => {
        hat(0.4, 28, {r: 21, w: 11.8, h: 12.4, band: C.PINK, turn: 3});
        S(circ(7.6, 35, 4.2, 4), CORAL, {lw: 0.7});
        F(circ(7.2, 34.6, 3.1, 2.9), '#1d0719', {still: true});
        F(
          open([
            [5.6, 35.4],
            [7.8, 33],
          ]),
          null,
          {stroke: C.WINE, sw: 1.1, cap: 'round', still: true},
        );
        L(
          open([
            [4, 34.6],
            [-1.4, 34.8],
          ]),
          {lw: 1.2},
        );
      },
    },
    drums: {
      body: {
        top: C.BUTTER,
        sleeve: 0.66,
        wide: 1.4,
        torso: (t, g) =>
          flowers(
            [
              [-10, 14, 6.6, 0],
              [9, 11, 7, 30],
              [1, 24, 6.8, 50],
              [-12, 31, 6],
              [13, 27, 6, 10],
            ],
            CORAL,
            C.IVORY,
            C.TEAL,
          )(t, g.q),
        collar: (t, g) => opened(g.q, '#b56d49', C.BUTTER),
        onSleeve: onSleeve(flowers([[0, 0, 5, 20]], CORAL, C.IVORY)),
      },
      hat: () => {
        // a cloth hat with a soft brim
        S(
          rpoly(
            [
              [-9.6, 19.4, 5],
              [9.6, 19.4, 5],
              [11.6, 30],
              [-11.6, 30],
            ],
            1,
          ),
          SKY,
        );
        S(
          rpoly(
            [
              [-11.4, 28],
              [11.4, 28],
              [17, 34.4, 2.4],
              [0, 32.4, 8],
              [-17, 34.4, 2.4],
            ],
            1.4,
          ),
          SKY,
          {lw: 0.95},
        );
        blossom(-5.4, 25, 5, C.IVORY);
      },
    },
    bass: {
      body: {
        top: LEAF,
        sleeve: 0.62,
        wide: 1.6,
        torso: (t, g) => {
          palms(
            [
              [-12, 12, 14, 40],
              [12, 26, 14, 190],
              [-10, 38, 13, 330],
            ],
            '#a8dc7a',
          )(t, g.q);
          flowers(
            [
              [-9, 25, 5.4, 10],
              [6, 14, 4.8, 40],
            ],
            C.IVORY,
            C.BUTTER,
          )(t, g.q);
        },
        collar: (t, g) => opened(g.q, '#8a4c33', LEAF),
        onSleeve: onSleeve(palms([[0, 0, 9, 260]], '#a8dc7a')),
      },
      legs: {col: C.PALE, shoe: CORAL, shorts: true},
      shades: [CORAL, '#1d0719'],
      hat: () => hat(-1.4, 12.6, {r: 17, w: 9.6, h: 9, band: CORAL, turn: -9, flat: true}),
    },
    guitar: {
      body: {
        top: SKY,
        sleeve: 0.6,
        wide: 1.4,
        torso: (t, g) =>
          flowers(
            [
              [-9, 11, 6.6, 0],
              [8, 14, 6.6, 30],
              [-2, 25, 6.6, 50],
              [-13, 32, 6],
              [12, 31, 6, 10],
            ],
            C.IVORY,
            C.BUTTER,
          )(t, g.q),
        collar: (t, g) => opened(g.q, '#f3bd9c', SKY),
        onSleeve: onSleeve(flowers([[0, 0, 4.8, 20]], C.IVORY, C.BUTTER)),
      },
      legs: {col: C.PINK, shoe: C.IVORY, shorts: true},
      hat: () => {
        hat(0, 25.4, {r: 23, w: 11.4, h: 11, band: SEA, turn: -4});
        blossom(8, 21.6, 4.6, C.PINK);
      },
    },
    singer: {
      body: {
        top: CORAL,
        torso: (t, g) => {
          flowers(
            [
              [-8, 14, 6.4],
              [7, 23, 6.8, 30],
              [-9, 33, 6.2, 10],
            ],
            C.IVORY,
            C.BUTTER,
          )(t, g.q);
          F(open([g.q(-20, 36), g.q(20, 36)]), null, {stroke: SEA, sw: 5, clip: t});
          S(rpoly([g.q(-7, -1), g.q(7, -1), g.q(5, 8, 3), g.q(-5, 8, 3)], 2), '#e3b083', {lw: 0.75});
        },
        collar: () => {},
      },
      legs: {
        col: CORAL,
        shoe: SEA,
        shorts: true,
        gown: m => {
          const d = S(
            rpoly(
              [
                m(-13.4, -7),
                m(13.4, -7),
                m(16, 8),
                m(25, 40, 2),
                [...m(9, 43.6), 8],
                [...m(-9, 43), 8],
                m(-23, 38, 2),
                m(-15.6, 8),
              ],
              2,
            ),
            CORAL,
          );
          flowers(
            [
              [-9, 12, 7.4, 20],
              [9, 9, 7, 50],
              [0, 28, 8, 0],
              [-19, 32, 7, 30],
              [18, 30, 8, 10],
            ],
            C.IVORY,
            C.BUTTER,
          )(d, m);
          F(open([m(-26, 37), m(-9, 41.4), m(9, 41.8), m(27, 38.4)]), null, {stroke: C.BUTTER, sw: 3, clip: d});
        },
      },
      hat: () => {
        blossom(-8.4, 21.4, 7, C.PINK, C.BUTTER, 10);
      },
    },
  };

  const night = {
    you: {
      body: {
        top: MID,
        sleeveCol: C.IVORY,
        sleeve: 1,
        long: C.IVORY,
        cuff: C.IVORY,
        button: GOLD_D,
        torso: (t, g) => {
          const {q} = g;
          L(open([q(0, 5), q(0, 42)]), {lw: 0.8, ink: MID_L});
          F([open([q(-20, 27), q(-4, 28.6)]), open([q(4, 28.6), q(20, 27)])], null, {stroke: C.BUTTER, sw: 3, clip: t});
          S(rpoly([q(-4.4, 25.6), q(4.4, 25.6), q(4.4, 31.6), q(-4.4, 31.6)], 1), C.BUTTER, {lw: 0.8});
          F(rpoly([q(-2, 27.4), q(2, 27.4), q(2, 29.8), q(-2, 29.8)], 0.4), MID, {still: true});
          L([curve([q(-12, 14), q(-9.6, 20), q(-11, 24)]), curve([q(12, 14), q(9.8, 20)])], {lw: 0.6, ink: MID_L});
        },
        collar: (t, g) => {
          const {q} = g;
          S(rpoly([q(-7, -5.6), q(7, -5.6), q(9, 4.4), q(0, 9.8), q(-9, 4.4)], 1.4), C.IVORY, {lw: 0.8});
        },
        onSleeve: (t, a, b) => {
          const d = [(b[0] - a[0]) * 0.62, (b[1] - a[1]) * 0.62],
            c = [a[0] + d[0], a[1] + d[1]],
            n = Math.hypot(...d),
            v = [(-d[1] / n) * 9, (d[0] / n) * 9];
          F(open([add2(c, v), add2(c, [-v[0], -v[1]])]), null, {stroke: C.BUTTER, sw: 3, clip: t});
        },
      },
      legs: {col: MID, shoe: PLUM, fold: MID_L},
      phones: false,
      cap: () => {
        hat(0.6, 28.6, {r: 18.6, w: 11.6, h: 12.6, col: MID, band: C.BUTTER, weave: null, dent: true, turn: 4});
        bow([10.6, 49.6], C.BUTTER, -14, 0.9);
      },
    },
    drums: {
      body: {
        top: NIGHT,
        sleeveCol: C.IVORY,
        sleeve: 0.86,
        collar: (t, g) => suit(g, {deep: 21, lapel: NIGHT_L, bowTie: C.BUTTER}),
      },
      band: null,
      hat: () => hat(1, 25, {r: 15.6, w: 10.4, h: 8.6, col: NIGHT, band: C.BUTTER, weave: null, flat: true, turn: 5}),
    },
    bass: {
      body: {
        top: MID,
        sleeve: 1,
        long: MID,
        cuff: C.IVORY,
        button: GOLD_D,
        collar: (t, g) => {
          suit(g, {lapel: MID_L, tie: C.BUTTER});
          S(rpoly([g.q(-12.6, 14), g.q(-8.4, 12), g.q(-7.4, 16), g.q(-11.6, 17.6)], 0.6), C.BUTTER, {lw: 0.6});
        },
      },
      legs: {col: MID, shoe: PLUM, fold: MID_L},
      hat: () => hat(-1, 13, {r: 16, w: 9.6, h: 9.6, col: MID, band: C.BUTTER, weave: null, dent: true, turn: -8}),
    },
    guitar: {
      body: {
        top: NIGHT,
        sleeve: 1,
        long: NIGHT,
        cuff: C.IVORY,
        button: GOLD_D,
        collar: (t, g) => suit(g, {lapel: NIGHT_L, bowTie: C.BUTTER}),
      },
      legs: {col: NIGHT, shoe: PLUM, fold: NIGHT_L},
      hat: () => bow([9.4, 20.6], C.BUTTER, 24, 0.95),
    },
    singer: {
      glove: C.BUTTER,
      body: {
        top: MID,
        long: C.BUTTER,
        gloveUp: C.BUTTER,
        torso: (t, g) => {
          const {q} = g;
          S(rpoly([q(-8, -1), q(8, -1), q(6.4, 6), q(0.4, 13), q(-5.6, 6)], 1.6), '#e3b083', {lw: 0.75});
          F(open([g.q(-20, 36), g.q(20, 36)]), null, {stroke: C.BUTTER, sw: 5, clip: t});
          L([curve([q(-9, 24), q(-2, 27), q(9, 25)]), curve([q(-8, 29), q(0, 32), q(8, 30)])], {lw: 0.7, ink: MID_L});
        },
        collar: (t, g) => {
          const b = [-5.4, -3.2, -1, 1.2, 3.4, 5.4].map((x, i) =>
            g.q(x, 1.6 + 2.6 * Math.sin(((i + 0.5) / 6) * Math.PI)),
          );
          F(
            b.map(p => circ(...p, 1.4)),
            C.BUTTER,
            {still: true},
          );
        },
      },
      legs: {
        col: MID,
        shoe: C.BUTTER,
        gown: m => {
          const d = S(
            curve(
              [
                m(-13.4, -7),
                m(0, -7.4),
                m(13.4, -7),
                m(15, 8),
                m(13.6, 30),
                m(20, 52),
                m(32, 65),
                m(16, 68.4),
                m(-4, 68),
                m(-20, 69.4),
                m(-28, 67),
                m(-17, 50),
                m(-13.4, 28),
                m(-15, 8),
              ],
              true,
            ),
            MID,
          );
          L(
            [
              curve([m(-8, 4), m(-7, 30), m(-14, 60)]),
              curve([m(2, 10), m(2, 34), m(-2, 62)]),
              curve([m(9, 6), m(9, 32), m(18, 60)]),
            ],
            {lw: 0.9, ink: MID_L},
          );
          F(
            [
              [-9, 20],
              [6, 24],
              [-3, 40],
              [12, 46],
              [-14, 54],
              [5, 56],
              [20, 60],
              [-5, 9],
              [10, 12],
              [-20, 63],
            ].map(([x, y]) => star(...m(x, y), 2.3, x * 9)),
            C.BUTTER,
            {clip: d, still: true},
          );
        },
      },
      hat: () => {
        F([circ(-10.8, 39.6, 1.6, 2.6)], C.BUTTER, {still: true});
        S(star(7.4, 17.4, 4.6, 12), C.BUTTER, {lw: 0.65});
      },
    },
  };

  const show = {
    you: {
      body: {
        top: HOT,
        sleeve: 1,
        long: HOT,
        cuff: GOLD,
        button: HOT,
        torso: (t, g) => {
          const {q} = g;
          S(star(...q(0, 23), 13, g.tilt), GOLD, {lw: 0.95});
          F(open([q(-4.4, 21), q(-1.6, 15.6)]), null, {stroke: SHINE, sw: 2, cap: 'round'});
          stars(
            [
              [-13, 37, 3.6, 10],
              [13, 37, 3.6, -10],
            ],
            GOLD,
          )(t, q);
          F(open([q(-18, 43.4), q(18, 43.4)]), null, {stroke: GOLD, sw: 4.4, clip: t});
        },
        collar: (t, g) => {
          const {q} = g;
          S(rpoly([q(-7.4, -6), q(7.4, -6), q(11, 4.6), q(0, 10), q(-11, 4.6)], 1.4), GOLD, {lw: 0.8});
          F(open([q(-7, -0.6), q(-3, 0.8)]), null, {stroke: SHINE, sw: 1.6, cap: 'round'});
        },
        shoulder: epaulette,
      },
      legs: {col: GOLD, shoe: C.IVORY, trim: stripe(HOT)},
      phones: [HOT, C.IVORY],
      capCol: [GOLD, HOT],
      cap: null,
      hat: () => S(star(6.4, 23.4, 4.6, 8), HOT, {lw: 0.65}),
    },
    drums: {
      body: {
        top: GOLD,
        sleeve: 0.62,
        wide: 1,
        torso: (t, g) =>
          stars(
            [
              [-13, 21, 4.4, 10],
              [14, 19, 4.4, -10],
            ],
            HOT,
          )(t, g.q),
        collar: (t, g) => suit(g, {deep: 20, lapel: HOT, shine: HOT_L, shirt: C.IVORY, bowTie: HOT, buttons: null}),
        onSleeve: onSleeve(stars([[0, 0, 4, 10]], HOT)),
      },
      band: HOT,
      hat: () => {
        S(star(-1, 24.6, 9.4, -8), GOLD, {lw: 0.85});
        F(
          open([
            [-4.4, 23],
            [-2, 19.6],
          ]),
          null,
          {stroke: SHINE, sw: 1.6, cap: 'round'},
        );
      },
    },
    bass: {
      body: {
        top: HOT,
        sleeve: 1,
        long: HOT,
        cuff: GOLD,
        button: HOT,
        torso: (t, g) =>
          stars(
            [
              [-11.6, 22, 4, 10],
              [-8, 34, 3.6, -10],
            ],
            GOLD,
          )(t, g.q),
        collar: (t, g) => suit(g, {lapel: GOLD, shine: SHINE, open: true, skin: '#8a4c33'}),
        shoulder: epaulette,
      },
      legs: {col: GOLD, shoe: C.IVORY, trim: stripe(HOT), flare: 5},
      shades: [GOLD, '#1d0719', 'star'],
    },
    guitar: {
      body: {
        top: HOT,
        sleeve: 1,
        long: HOT,
        cuff: GOLD,
        button: HOT,
        torso: (t, g) =>
          stars(
            [
              [-12, 21, 4, 10],
              [12.4, 21, 4, -10],
            ],
            GOLD,
          )(t, g.q),
        collar: (t, g) => suit(g, {lapel: GOLD, shine: SHINE, bowTie: GOLD}),
        shoulder: epaulette,
      },
      legs: {col: GOLD, shoe: C.IVORY, trim: stripe(HOT), flare: 5},
      hat: () => {
        // a rider's hat: the brim turned up at both sides
        S(
          rpoly(
            [
              [-9.6, 26, 0.4],
              [-9, 12.6, 4],
              [-1, 15.4, 3],
              [7.4, 11.6, 4],
              [10.4, 26, 0.4],
            ],
            1,
          ),
          HOT,
        );
        S(
          curve(
            [
              [-22, 18.6],
              [-13, 24.4],
              [0, 25.6],
              [13, 24],
              [22, 17.4],
              [18, 27],
              [8, 30],
              [-8, 30.4],
              [-18, 28],
            ],
            true,
          ),
          HOT,
          {lw: 0.95},
        );
        F(
          open([
            [-17.4, 25],
            [-9, 28.2],
            [0, 28.6],
          ]),
          null,
          {stroke: HOT_L, sw: 1.5, cap: 'round'},
        );
        S(star(0.6, 20.4, 5.2, 4), GOLD, {lw: 0.65});
      },
    },
    singer: {
      body: {
        top: GOLD,
        torso: (t, g) => {
          const {q} = g;
          stars(
            [
              [-10, 17, 4.4, 0],
              [10, 20, 4.4, 20],
              [-1, 26, 4.4, 40],
            ],
            HOT,
          )(t, q);
          S(rpoly([q(-7, -1), q(7, -1), q(0, 15, 2)], 1), '#e3b083', {lw: 0.75});
          for (const k of [-1, 1])
            S(rpoly([q(k * 5.6, -2.6), q(k * 13, 1), q(k * 9.6, 9), q(k * 0.4, 18), q(k * 5, 5)], 1), HOT, {lw: 0.8});
          F([open([q(-9.4, 3), q(-7.4, 7.6)]), open([q(9.4, 3), q(7.4, 7.6)])], null, {
            stroke: HOT_L,
            sw: 1.6,
            cap: 'round',
          });
          F(open([q(-20, 35.6), q(20, 35.6)]), null, {stroke: HOT, sw: 6.4, clip: t});
          S(star(...q(0, 35), 5.4, 6), C.IVORY, {lw: 0.65});
        },
        collar: () => {},
        cuff: HOT,
        bracelet: true,
      },
      legs: {
        col: GOLD,
        shoe: HOT,
        flare: 9,
        trim: (t, [a, b, c]) =>
          stars(
            [
              [a[0], a[1] + 13, 4.4, 10],
              [b[0] + 1, b[1] + 1, 4.4, -14],
              [(b[0] + c[0]) / 2 - 1, (b[1] + c[1]) / 2 + 4, 4.4, 24],
            ],
            HOT,
          )(t),
        // a long pink cloak behind it all
        behind: m => {
          const d = S(
            curve(
              [
                m(-14, -38),
                m(6, -40),
                m(17, -34),
                m(24, -8),
                m(31, 26),
                m(38, 55),
                m(22, 59),
                m(4, 57),
                m(-14, 58),
                m(-24, 56),
                m(-19, 24),
                m(-16, -8),
              ],
              true,
            ),
            HOT,
          );
          F(curve([m(-26, 53), m(-14, 54.4), m(4, 53.4), m(22, 55.4), m(40, 51.4)]), null, {
            stroke: GOLD,
            sw: 3.4,
            clip: d,
          });
        },
      },
      hat: () => {
        S(star(-5.6, 18.6, 7, -14), GOLD, {lw: 0.8});
        S(star(5.4, 18.4, 4.4, 16), HOT, {lw: 0.65});
      },
    },
  };
  return {glasses, sets: {sun, night, show}};
}
