// Hands, instruments and the things of the club, drawn with the kit of lib.mjs. kit(pic) gives the drawing words for one picture.
import {PLUM, arc, chain, circ, curve, frame, map, open, rpoly} from './lib.mjs';
import {uprights} from './uprights.mjs';

export const C = {
  IVORY: '#fff6ea',
  BUTTER: '#ffd05a',
  PALE: '#ffecc2',
  PINK: '#f2577f',
  ROSE: '#d13d66',
  PEACH: '#f2a37c',
  TEAL: '#1f8f86',
  TEAL_L: '#2ba99c',
  WINE: '#7a2c5e',
  WINE_D: '#5a2348',
  BLUE: '#2c6fa8',
  WOOD: '#6b2a1a',
  // the room: close, dark, warm
  WALL: '#6d2233',
  WALL_D: '#571a2c',
  DARK: '#451428',
  NIGHT: '#2b0c22',
  BRICK: '#8a3338',
  CURT: '#9a2a3d',
  CURT_D: '#7c2036',
  CURT_L: '#c4404c',
  BROWN: '#7b3a24',
  BROWN_D: '#5c281e',
  OCHRE: '#c4853c',
  LIT: '#d9993f', // the wall where the stage light falls
  LIT_B: '#bf7a3c', // brick in that light
  BOARD: '#c68a4c', // stage boards in the light
  BOARD_D: '#9a5a34',
  BASS: '#b9592b',
  PIANO: '#4c1a2d',
  PIANO_L: '#6a2a3c',
  BRASS: '#e3a23c',
};
const THIN = 0.75,
  SET = 0.95;

export function kit(pic) {
  const {S, L, F} = pic;
  const K = {},
    shop = uprights(pic);

  // ---------- hands ----------
  // m: a frame with the wrist at 0 0, the fingers along u, the thumb on the side of -v
  K.handOpen = (m, skin, {spread = 9, long = 1, thumb = true, lw = THIN} = {}) => {
    const mg = pic.newMerge();
    if (thumb)
      S(
        map(
          chain(
            [
              [1.6, -2.6],
              [4.6, -6.2],
              [7.4, -8],
            ],
            [3, 2.7, 2.1],
          ),
          m,
        ),
        skin,
        {lw, merge: mg},
      );
    const LEN = [6.4, 7.6, 7, 5.3],
      tips = [];
    for (let i = 3; i >= 0; i--) {
      const a = (((i - 1.5) * spread) / 180) * Math.PI,
        b = [7, -2.85 + i * 1.9],
        t = [b[0] + Math.cos(a) * LEN[i] * long, b[1] + Math.sin(a) * LEN[i] * long];
      tips[i] = [b, t];
      S(map(chain([[b[0] - 1.5 * Math.cos(a), b[1] - 1.5 * Math.sin(a)], t], [2.3, 1.9]), m), skin, {lw, merge: mg});
    }
    S(
      map(
        rpoly(
          [
            [-2.6, -3.7],
            [7.6, -4],
            [8, 4],
            [-2.6, 3.7],
          ],
          1.6,
        ),
        m,
      ),
      skin,
      {lw, merge: mg},
    );
    if (spread < 5)
      for (let i = 0; i < 3; i++) {
        const [b0, t0] = tips[i],
          [b1, t1] = tips[i + 1];
        L(
          map(
            open([
              [(b0[0] + b1[0]) / 2 + 0.6, (b0[1] + b1[1]) / 2],
              [(b0[0] + b1[0]) / 2 + (Math.min(t0[0], t1[0]) - 7) * 0.78, (t0[1] + t1[1]) / 2],
            ]),
            m,
          ),
          {lw: 0.55},
        );
      }
  };
  // a closed hand round something. The wrist is at -5 0, the thing it holds goes through 0 0 along v
  K.fist = (m, skin, {lw = THIN} = {}) => {
    S(
      map(
        rpoly(
          [
            [-5.5, -3],
            [1.6, -4.1],
            [4.2, -2.6, 2.2],
            [4.4, 2.6, 2.2],
            [1.8, 4.1],
            [-5.5, 3],
          ],
          1.6,
        ),
        m,
      ),
      skin,
      {lw},
    );
    L(
      [-1.6, 0.4, 2.4].map(v =>
        map(
          open([
            [4.2, v],
            [1.7, v],
          ]),
          m,
        ),
      ),
      {lw: 0.55},
    );
    S(
      map(
        chain(
          [
            [-2.4, -3.2],
            [0.6, -4.6],
            [3.2, -4.3],
          ],
          [2.5, 2.4, 2],
        ),
        m,
      ),
      skin,
      {lw},
    );
  };
  // short ink marks: hatching or wood grain inside a shape
  K.hatch = (clip, [x0, y0, x1, y1], ang, gap, o = {}) => {
    const c = Math.cos((ang * Math.PI) / 180),
      s = Math.sin((ang * Math.PI) / 180),
      cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      r = Math.hypot(x1 - x0, y1 - y0) / 2,
      ls = [];
    let k = 0;
    for (let d = -r; d <= r; d += gap * (0.75 + 0.5 * Math.abs(Math.sin(k++ * 2.3))))
      ls.push(
        open([
          [cx - s * d - c * r, cy + c * d - s * r],
          [cx - s * d + c * r, cy + c * d + s * r],
        ]),
      );
    return L(ls, {lw: 0.5, clip, ...o});
  };
  K.grain = (list, o = {}) =>
    L(
      list.map(([x, y, l, b = 0.7]) =>
        curve([
          [x, y],
          [x + l * 0.35, y + b],
          [x + l * 0.7, y - b * 0.4],
          [x + l, y + b * 0.3],
        ]),
      ),
      {lw: 0.5, ...o},
    );

  // ---------- instruments ----------
  K.guitar = m => {
    S(
      map(
        chain(
          [
            [9, 0],
            [42, 0],
          ],
          [4.8, 4],
          'ff',
        ),
        m,
      ),
      C.WOOD,
      {lw: SET},
    );
    S(
      map(
        rpoly(
          [
            [41, -2.6],
            [50, -3.6],
            [51.5, 0],
            [50, 3.6],
            [41, 2.6],
          ],
          1.4,
        ),
        m,
      ),
      PLUM,
      {lw: SET},
    );
    F(
      [
        [44.5, -4.4],
        [48, -4.8],
        [44.5, 4.4],
        [48, 4.8],
      ].map(([u, v]) => map(circ(u, v, 1), m)),
      C.IVORY,
    );
    const mg = pic.newMerge();
    S(map(circ(-8, 0, 11.6, 12.2), m), C.BUTTER, {merge: mg});
    S(map(circ(5.5, 0, 8.6, 9.2), m), C.BUTTER, {merge: mg});
    S(map(circ(2.6, 0, 3.7), m), PLUM, {lw: 0.5});
    S(
      map(
        rpoly(
          [
            [-12.6, -4],
            [-10.4, -4],
            [-10.4, 4],
            [-12.6, 4],
          ],
          0.5,
        ),
        m,
      ),
      C.WOOD,
      {lw: 0.5},
    );
    F(
      [-1.2, 1.2].map(v =>
        map(
          open([
            [-11.4, v],
            [42, v * 0.8],
          ]),
          m,
        ),
      ),
      null,
      {stroke: C.IVORY, sw: 0.55},
    );
    L(
      [
        map(
          curve([
            [-16, 5.5],
            [-12, 8.6],
            [-7, 9.6],
          ]),
          m,
        ),
        map(
          curve([
            [-17.6, 2],
            [-17, 4.6],
          ]),
          m,
        ),
      ],
      {lw: 0.5},
    );
  };
  K.fretFingers = (m, u0, skin, under = 1) => {
    const mg = pic.newMerge();
    for (let k = 0; k < 4; k++)
      S(
        map(
          chain(
            [
              [u0 + k * 2.55, under * 4],
              [u0 + k * 2.55 + 0.5, under * -2 + (k === 3 ? under * 0.8 : 0)],
            ],
            [2.3, 2],
          ),
          m,
        ),
        skin,
        {lw: 0.6, merge: mg},
      );
  };
  // a double bass in a frame whose u runs up the instrument from the floor and v goes to the right
  K.doubleBass = (m, wood = C.BASS) => {
    const hw = [
      [16, 0.5],
      [18.5, 13],
      [28, 23.6],
      [44, 26],
      [60, 22.6],
      [71, 14.6],
      [80, 12.6],
      [90, 16.4],
      [99, 14.6],
      [105.5, 4.8],
    ];
    S(
      map(
        chain(
          [
            [0, 0],
            [17, 0],
          ],
          1.5,
          'ff',
        ),
        m,
      ),
      PLUM,
      {lw: 0.6},
    );
    S(
      map(
        chain(
          [
            [102, 0],
            [141, 0],
          ],
          [4, 3.2],
          'ff',
        ),
        m,
      ),
      wood,
      {lw: SET},
    );
    const body = S(
      map(
        curve(
          [
            ...hw.map(([u, w]) => [u, w]),
            ...hw
              .slice()
              .reverse()
              .map(([u, w]) => [u, -w]),
          ],
          true,
        ),
        m,
      ),
      wood,
    );
    L(
      [
        map(
          curve([
            [20, 17],
            [30, 21],
            [42, 22.6],
          ]),
          m,
        ),
        map(
          curve([
            [24, -19],
            [36, -23],
            [50, -23],
          ]),
          m,
        ),
        map(
          curve([
            [88, 13],
            [95, 12.6],
          ]),
          m,
        ),
        map(
          curve([
            [58, 19],
            [66, 15],
          ]),
          m,
        ),
      ],
      {lw: 0.5},
    );
    // f holes
    for (const s of [-1, 1])
      L(
        map(
          curve([
            [46, s * 14.6],
            [49.6, s * 12.4],
            [57, s * 12],
            [63.6, s * 10.6],
            [66, s * 8.4],
          ]),
          m,
        ),
        {lw: 1},
      );
    S(
      map(
        rpoly(
          [
            [20, -2.4],
            [46, -3.4],
            [47, 3.4],
            [20, 2.4],
          ],
          1.2,
        ),
        m,
      ),
      PLUM,
      {lw: 0.5},
    );
    S(
      map(
        rpoly(
          [
            [50.6, -6.4],
            [53.6, -5.4],
            [53.6, 5.4],
            [50.6, 6.4],
          ],
          0.6,
        ),
        m,
      ),
      C.PALE,
      {lw: 0.6},
    );
    S(
      map(
        chain(
          [
            [76, 0],
            [141.5, 0],
          ],
          [5, 3.4],
          'ff',
        ),
        m,
      ),
      PLUM,
      {lw: 0.6},
    );
    F(
      [-1.5, 0, 1.5].map(v =>
        map(
          open([
            [46, v * 1.2],
            [141, v * 0.6],
          ]),
          m,
        ),
      ),
      null,
      {stroke: C.PALE, sw: 0.5},
    );
    // peg box and scroll
    S(
      map(
        rpoly(
          [
            [140.5, -2.6],
            [151, -2.2],
            [151, 2.2],
            [140.5, 2.6],
          ],
          0.8,
        ),
        m,
      ),
      wood,
      {lw: SET},
    );
    S(map(circ(153, -0.6, 3, 3), m), wood, {lw: SET});
    F(map(circ(153, -0.6, 1, 1), m), PLUM, {still: true});
    L(
      [
        [143.6, 1],
        [147.6, 1],
        [143.6, -1],
        [147.6, -1],
      ].map(([u, s]) =>
        map(
          open([
            [u, s * 2.4],
            [u + 0.6, s * 6],
          ]),
          m,
        ),
      ),
      {lw: 1.3},
    );
    return body;
  };

  // ---------- the five ----------
  // you: seen from behind at an upright piano, looking over to the band
  // the upright piano, seen from the player's side
  // look: one from the shop (uprights.mjs), or none for the old brown one
  K.upright = (look = '') => {
    const {
      body = C.PIANO,
      light = C.PIANO_L,
      edge = C.PIANO,
      under,
      over,
      front,
      top,
      clock = C.BROWN,
    } = shop[look] || {};
    // the upright: lower case, key bed, upper case, lid
    S(
      rpoly(
        [
          [-60, 86],
          [60, 86],
          [60.6, 161],
          [-60.6, 161],
        ],
        1,
      ),
      body,
    );
    S(
      rpoly(
        [
          [-62, 159],
          [-52, 159],
          [-52, 164],
          [-62, 164],
        ],
        1,
      ),
      edge,
      {lw: SET},
    );
    S(
      rpoly(
        [
          [52, 159],
          [62, 159],
          [62, 164],
          [52, 164],
        ],
        1,
      ),
      edge,
      {lw: SET},
    );
    if (under) under();
    else {
      L(
        [
          rpoly(
            [
              [-52, 96],
              [-22, 96],
              [-22, 150],
              [-52, 150],
            ],
            1,
          ),
          rpoly(
            [
              [22, 96],
              [52, 96],
              [52, 150],
              [22, 150],
            ],
            1,
          ),
        ],
        {lw: 0.6},
      );
      K.grain([
        [-48, 104, 20],
        [-46, 121, 16, -0.6],
        [-49, 138, 22],
        [27, 108, 18, -0.7],
        [30, 127, 16],
        [26, 143, 21],
      ]);
    }
    S(
      rpoly(
        [
          [-58, 30],
          [58, 30],
          [58.4, 72],
          [-58.4, 72],
        ],
        1,
      ),
      body,
    );
    if (over) over();
    else {
      L(
        rpoly(
          [
            [-52, 36],
            [52, 36],
            [52, 62],
            [-52, 62],
          ],
          1,
        ),
        {lw: 0.6},
      );
      K.grain([
        [-49, 41, 22],
        [-40, 47, 14, -0.6],
        [30, 40, 17, -0.6],
        [36, 46, 12],
        [-50, 57, 12],
        [38, 58, 11, -0.5],
      ]);
    }
    S(
      rpoly(
        [
          [-61.6, 26],
          [62, 25.4],
          [62, 30.6],
          [-61.6, 30.6],
        ],
        1.2,
      ),
      light,
    );
    // loose sheets on the desk, one slipping
    const sheet = (x, y, w, h, r) => {
      const m = frame([x, y], r),
        sh = S(
          map(
            rpoly(
              [
                [0, 0],
                [w, 0],
                [w, h],
                [0, h],
              ],
              0.4,
            ),
            m,
          ),
          C.PALE,
          {lw: 0.7},
        );
      L(
        [0.2, 0.36, 0.52, 0.68, 0.84].map(k =>
          map(
            open([
              [1.6, h * k],
              [w - 1.6, h * k],
            ]),
            m,
          ),
        ),
        {lw: 0.4},
      );
      F(
        [
          [0.3, 0.24],
          [0.62, 0.4],
          [0.45, 0.56],
          [0.75, 0.72],
          [0.28, 0.76],
        ].map(([a, b]) => map(circ(w * a, h * b, 0.9, 0.7), m)),
        PLUM,
        {still: true},
      );
      return sh;
    };
    sheet(-45, 42, 17, 23, -4);
    sheet(-33, 45, 17, 23, 7);
    sheet(27, 43.6, 18, 22.4, 3);
    S(
      rpoly(
        [
          [-50, 65],
          [50, 65],
          [50, 68],
          [-50, 68],
        ],
        0.6,
      ),
      light,
      {lw: 0.6},
    );
    // key bed and keys
    S(
      rpoly(
        [
          [-63.6, 69],
          [63.6, 69],
          [63.6, 89.6],
          [-63.6, 89.6],
        ],
        2,
      ),
      light,
    );
    S(
      rpoly(
        [
          [-55, 72.4],
          [55, 72.4],
          [55, 85.6],
          [-55, 85.6],
        ],
        0.6,
      ),
      C.IVORY,
      {lw: SET},
    );
    const ks = [];
    for (let i = 1; i < 20; i++)
      ks.push(
        open([
          [-55 + i * 5.5, 72.4],
          [-55 + i * 5.5, 85.6],
        ]),
      );
    L(ks, {lw: 0.5});
    const bl = [];
    for (let i = 1; i < 20; i++)
      if (![0, 3].includes(i % 7))
        bl.push(
          rpoly(
            [
              [-55 + i * 5.5 - 1.6, 72.4],
              [-55 + i * 5.5 + 1.6, 72.4],
              [-55 + i * 5.5 + 1.6, 80],
              [-55 + i * 5.5 - 1.6, 80],
            ],
            0.3,
          ),
        );
    F(bl, PLUM, {still: true});
    if (front) front();
    if (top) top();
    // on the lid: a glass half drunk and a metronome
    if (look === 'gold') return;
    if (!look) K.glass(-44, 26, 0.5);
    S(
      rpoly(
        [
          [40, 26],
          [50, 26],
          [47, 10.6, 1],
          [43, 10.6, 1],
        ],
        0.6,
      ),
      clock,
      {lw: SET},
    );
    L(
      open([
        [45, 24],
        [47.4, 13],
      ]),
      {lw: 0.6},
    );
    F(circ(46.4, 17.6, 1.2), C.BRASS, {still: true});
  };

  // ---------- things of the club ----------
  // a tumbler with something left in it. full: 0 to 1
  K.glass = (x, y, full = 0.5, col = C.OCHRE, s = 1) => {
    const g = S(
      rpoly(
        [
          [x - 3 * s, y - 8 * s],
          [x + 3 * s, y - 8 * s],
          [x + 2.4 * s, y],
          [x - 2.4 * s, y],
        ],
        0.5,
      ),
      '#e8c9b0',
      {lw: 0.6},
    );
    F(
      open([
        [x - 4 * s, y - 8 * s * full],
        [x + 4 * s, y - 8 * s * full],
        [x + 4 * s, y + 1],
        [x - 4 * s, y + 1],
      ]),
      col,
      {clip: g},
    );
  };
  K.wineGlass = (x, y, col = C.ROSE) => {
    S(
      chain(
        [
          [x, y],
          [x, y - 6],
        ],
        0.9,
        'ff',
      ),
      C.PALE,
      {lw: 0.5},
    );
    S(circ(x, y, 2.8, 0.9), C.PALE, {lw: 0.5});
    const b = S({p: [[x - 3.2, y - 13], [x + 3.2, y - 13], ...arc(x, y - 9.6, 3.2, 4, 0, 180)], z: true}, '#e8c9b0', {
      lw: 0.6,
    });
    F(
      open([
        [x - 5, y - 10],
        [x + 5, y - 10],
        [x + 5, y - 4],
        [x - 5, y - 4],
      ]),
      col,
      {clip: b},
    );
  };
  K.bottle = (x, y, w, h, col, label) => {
    const n = w * 0.19;
    S(
      rpoly(
        [
          [x - w / 2, y],
          [x - w / 2, y - h * 0.58, 1.6],
          [x - n, y - h * 0.78, 0.8],
          [x - n, y - h, 0.3],
          [x + n, y - h, 0.3],
          [x + n, y - h * 0.78, 0.8],
          [x + w / 2, y - h * 0.58, 1.6],
          [x + w / 2, y, 0.6],
        ],
        0.6,
      ),
      col,
      {lw: 0.65},
    );
    if (label)
      F(
        rpoly(
          [
            [x - w / 2 + 0.3, y - h * 0.42],
            [x + w / 2 - 0.3, y - h * 0.42],
            [x + w / 2 - 0.3, y - h * 0.15],
            [x - w / 2 + 0.3, y - h * 0.15],
          ],
          0.2,
        ),
        label,
      );
  };
  // a candle in a jar: the one bright point of a table
  K.candle = (x, y) => {
    S(
      rpoly(
        [
          [x - 3, y - 6.4],
          [x + 3, y - 6.4],
          [x + 2.6, y],
          [x - 2.6, y],
        ],
        0.8,
      ),
      C.OCHRE,
      {lw: 0.6},
    );
    S(
      curve(
        [
          [x, y - 12.6],
          [x + 1.7, y - 8.6],
          [x, y - 6.6],
          [x - 1.7, y - 8.6],
        ],
        true,
      ),
      C.BUTTER,
      {lw: 0.5},
    );
  };
  // a small lamp with a bright shade
  K.lamp = (x, y, s = 1, shade = C.BUTTER) => {
    S(
      chain(
        [
          [x, y],
          [x, y - 13 * s],
        ],
        2 * s,
        'ff',
      ),
      C.NIGHT,
      {lw: 0.6},
    );
    S(circ(x, y, 4.6 * s, 1.5 * s), C.NIGHT, {lw: 0.6});
    S(
      rpoly(
        [
          [x - 5.4 * s, y - 25 * s],
          [x + 5 * s, y - 25.4 * s],
          [x + 9.4 * s, y - 12 * s],
          [x - 9.6 * s, y - 11.6 * s],
        ],
        1.4,
      ),
      shade,
      {lw: SET},
    );
  };
  K.hat = (x, y, col = C.DARK, band = C.OCHRE, r = 0) => {
    const m = frame([x, y], r);
    S(map(circ(0, 0, 11.6, 2.6), m), col, {lw: SET});
    S(
      map(
        rpoly(
          [
            [-6.4, 0],
            [-5.6, -8.6, 2.6],
            [-1, -7.4, 1],
            [4.4, -9, 2.6],
            [6.4, 0],
          ],
          1,
        ),
        m,
      ),
      col,
      {lw: SET},
    );
    F(
      map(
        open([
          [-6.3, -1.6],
          [6.3, -1.6],
        ]),
        m,
      ),
      null,
      {stroke: band, sw: 1.7},
    );
  };
  // a framed picture, hung a little askew. kind picks what is in it
  K.picture = (x, y, w, h, r, kind, {frameCol = C.DARK, mat = C.WALL_D, art = C.BRICK, wire = true} = {}) => {
    const m = frame([x, y], r);
    if (wire) {
      L(
        [
          map(
            open([
              [-w * 0.3, -h / 2],
              [0, -h / 2 - 5],
            ]),
            m,
          ),
          map(
            open([
              [w * 0.3, -h / 2],
              [0, -h / 2 - 5],
            ]),
            m,
          ),
        ],
        {lw: 0.45},
      );
      F(map(circ(0, -h / 2 - 5, 0.9), m), PLUM, {still: true});
    }
    S(
      map(
        rpoly(
          [
            [-w / 2, -h / 2],
            [w / 2, -h / 2],
            [w / 2, h / 2],
            [-w / 2, h / 2],
          ],
          0.6,
        ),
        m,
      ),
      frameCol,
      {lw: SET},
    );
    const b = Math.min(w, h) * 0.14,
      inn = S(
        map(
          rpoly(
            [
              [-w / 2 + b, -h / 2 + b],
              [w / 2 - b, -h / 2 + b],
              [w / 2 - b, h / 2 - b],
              [-w / 2 + b, h / 2 - b],
            ],
            0.3,
          ),
          m,
        ),
        mat,
        {lw: 0.55},
      );
    const u = Math.min(w, h) / 2 - b;
    if (kind === 0) {
      // a horn
      S(
        map(
          rpoly(
            [
              [-u * 0.8, -u * 0.12],
              [u * 0.2, -u * 0.2],
              [u * 0.8, -u * 0.62],
              [u * 0.8, u * 0.62],
              [u * 0.2, u * 0.2],
              [-u * 0.8, u * 0.12],
            ],
            0.6,
          ),
          m,
        ),
        art,
        {lw: 0.5, clip: inn},
      );
    } else if (kind === 1) {
      // somebody's head and shoulders
      F(map(circ(0, -u * 0.25, u * 0.36), m), art, {clip: inn});
      F(
        map(
          rpoly(
            [
              [-u * 0.8, u * 1.4],
              [-u * 0.6, u * 0.3, u * 0.3],
              [u * 0.6, u * 0.3, u * 0.3],
              [u * 0.8, u * 1.4],
            ],
            1,
          ),
          m,
        ),
        art,
        {clip: inn},
      );
    } else if (kind === 2) {
      // a row of keys
      L(
        [-0.6, -0.3, 0, 0.3, 0.6].map(k =>
          map(
            open([
              [u * k * 1.3, -u * 0.5],
              [u * k * 1.3, u * 0.5],
            ]),
            m,
          ),
        ),
        {lw: 0.5, clip: inn},
      );
      F(
        [-0.45, -0.15, 0.45].map(k =>
          map(
            rpoly(
              [
                [u * k * 1.3 - 1, -u * 0.5],
                [u * k * 1.3 + 1, -u * 0.5],
                [u * k * 1.3 + 1, u * 0.05],
                [u * k * 1.3 - 1, u * 0.05],
              ],
              0.2,
            ),
            m,
          ),
        ),
        art,
        {clip: inn},
      );
    } else if (kind === 3) {
      // a moon over roofs
      F(map(circ(u * 0.3, -u * 0.3, u * 0.32), m), art, {clip: inn});
      F(
        map(
          open([
            [-u * 2, u * 2],
            [-u * 2, u * 0.4],
            [-u * 0.5, u * 0.4],
            [-u * 0.5, 0],
            [u * 0.1, 0],
            [u * 0.1, u * 0.5],
            [u * 2, u * 0.5],
            [u * 2, u * 2],
          ]),
          m,
        ),
        art,
        {clip: inn},
      );
    } else if (kind === 4) {
      // two notes
      F(
        [map(circ(-u * 0.35, u * 0.35, u * 0.22, u * 0.17), m), map(circ(u * 0.35, u * 0.2, u * 0.22, u * 0.17), m)],
        art,
        {clip: inn},
      );
      L(
        [
          map(
            open([
              [-u * 0.16, u * 0.35],
              [-u * 0.16, -u * 0.5],
              [u * 0.54, -u * 0.64],
              [u * 0.54, u * 0.2],
            ]),
            m,
          ),
        ],
        {lw: 0.8, clip: inn},
      );
    }
    return inn;
  };
  // a record on a nail
  K.record = (x, y, r, label = C.OCHRE) => {
    S(circ(x, y, r), C.NIGHT, {lw: SET});
    L(
      [
        {p: arc(x, y, r * 0.78, r * 0.78, 200, 290), z: false},
        {p: arc(x, y, r * 0.62, r * 0.62, 20, 110), z: false},
        {p: arc(x, y, r * 0.8, r * 0.8, 40, 80), z: false},
      ],
      {lw: 0.45, ink: C.WALL},
    );
    S(circ(x, y, r * 0.36), label, {lw: 0.5});
    F(circ(x, y, r * 0.07 + 0.4), PLUM, {still: true});
  };
  // a poster stuck up with tape, one corner torn off, another curling. No words: only shapes and bars
  K.poster = (x, y, w, h, r, {paper = '#c9a070', a = C.CURT, b = C.DARK} = {}) => {
    const m = frame([x, y], r);
    const p = S(
      map(
        {
          p: [
            [0, 0],
            [w * 0.74, 0],
            [w * 0.8, h * 0.05],
            [w * 0.86, h * 0.03],
            [w * 0.9, h * 0.1],
            [w, h * 0.13],
            [w, h],
            [w * 0.16, h],
            [0, h * 0.9],
          ],
          z: true,
        },
        m,
      ),
      paper,
      {lw: 0.7},
    );
    S(
      map(
        rpoly(
          [
            [0, h * 0.9],
            [w * 0.16, h],
            [w * 0.13, h * 0.86],
          ],
          0.3,
        ),
        m,
      ),
      '#a5804f',
      {lw: 0.5},
    );
    F(map(circ(w * 0.5, h * 0.36, w * 0.3), m), a, {clip: p});
    F(
      map(
        rpoly(
          [
            [w * 0.22, h * 0.62],
            [w * 0.5, h * 0.3],
            [w * 0.78, h * 0.62],
          ],
          0.4,
        ),
        m,
      ),
      b,
      {clip: p},
    );
    F(
      [0.72, 0.8, 0.88].map((k, i) =>
        map(
          open([
            [w * 0.16, h * k],
            [w * (0.84 - i * 0.16), h * k],
          ]),
          m,
        ),
      ),
      null,
      {stroke: b, sw: 1.2, clip: p},
    );
    for (const [u, v, t] of [
      [0.02, 0.02, 40],
      [0.5, 0.0, -6],
    ])
      S(
        map(
          rpoly(
            [
              [-2.6, -1.1],
              [2.6, -1.1],
              [2.6, 1.1],
              [-2.6, 1.1],
            ],
            0.2,
          ),
          frame(m(w * u + 1, h * v + 0.6), r + t),
        ),
        '#e6cfa4',
        {lw: 0.4},
      );
  };
  // a wall lamp: a bright shade on a bracket and one flat pool of light on the wall
  K.wallLamp = (x, y, pool = '#8a2f3a') => {
    F(
      {
        p: [
          [x - 5, y - 4],
          [x + 5, y - 4],
          [x + 22, y + 40],
          [x - 22, y + 40],
        ],
        z: true,
      },
      pool,
      {still: true},
    );
    L(
      curve([
        [x, y - 13],
        [x - 5, y - 11],
        [x - 4.6, y - 5],
      ]),
      {lw: 1},
    );
    F(circ(x, y - 13.6, 1.6), PLUM, {still: true});
    S(
      rpoly(
        [
          [x - 8, y - 6],
          [x - 1.6, y - 6],
          [x + 3, y + 5.6],
          [x - 12.6, y + 5.6],
        ],
        1.2,
      ),
      C.BUTTER,
      {lw: SET},
    );
  };
  // plaster fallen off: the bricks show. cols: brick, joint ink
  K.patch = (pts, col, ink, seed = 0) => {
    const p = F(curve(pts, true), col, {still: true});
    const [x0, y0, x1, y1] = pts.reduce(
      ([a, b, c, d], [x, y]) => [Math.min(a, x), Math.min(b, y), Math.max(c, x), Math.max(d, y)],
      [1e9, 1e9, -1e9, -1e9],
    );
    const ls = [];
    let r = seed;
    for (let y = y0 + 2; y < y1; y += 5.4, r++) {
      ls.push(
        open([
          [x0 - 2, y],
          [x1 + 2, y],
        ]),
      );
      for (let x = x0 - 6 + (r % 2) * 5.6; x < x1; x += 11.2)
        ls.push(
          open([
            [x, y],
            [x, y + 5.4],
          ]),
        );
    }
    L(ls, {lw: 0.45, ink, clip: p});
    L(curve(pts, true), {lw: 0.5, ink});
  };
  // a bentwood chair seen from the back or the front
  K.chair = (x, y, col = C.DARK, s = 1) => {
    S(
      [
        {
          p: [
            [x - 13 * s, y],
            [x - 13 * s, y - 30 * s],
            ...arc(x, y - 30 * s, 13 * s, 13 * s, 180, 360),
            [x + 13 * s, y],
          ],
          z: true,
        },
        {
          p: [
            [x - 9.6 * s, y],
            [x - 9.6 * s, y - 29 * s],
            ...arc(x, y - 29 * s, 9.6 * s, 9.6 * s, 180, 360),
            [x + 9.6 * s, y],
          ],
          z: true,
        },
      ],
      col,
      {lw: SET, eo: true, occ: false},
    );
    S(
      chain(
        [
          [x, y - 39 * s],
          [x, y - 8 * s],
        ],
        2.6 * s,
        'ff',
      ),
      col,
      {lw: 0.7},
    );
    S(
      rpoly(
        [
          [x - 15 * s, y - 9 * s],
          [x + 15 * s, y - 9 * s],
          [x + 14 * s, y - 4 * s],
          [x - 14 * s, y - 4 * s],
        ],
        1.6,
      ),
      col,
      {lw: SET},
    );
  };
  // a music stand with loose sheets
  K.musicStand = (x, y, h = 60) => {
    L(
      [
        open([
          [x, y],
          [x, y - h],
        ]),
        open([
          [x, y - 6],
          [x - 9, y],
        ]),
        open([
          [x, y - 6],
          [x + 9, y],
        ]),
      ],
      {lw: 1.1},
    );
    const m = frame([x, y - h], -8);
    S(
      map(
        rpoly(
          [
            [-11, -12],
            [11, -12],
            [11, 3],
            [-11, 3],
          ],
          0.6,
        ),
        m,
      ),
      C.NIGHT,
      {lw: SET},
    );
    for (const [a, b, r] of [
      [-9.6, -15, -5],
      [-2, -14, 6],
    ]) {
      const n = frame(m(a, b), r - 8),
        sh = S(
          map(
            rpoly(
              [
                [0, 0],
                [11, 0],
                [11, 15],
                [0, 15],
              ],
              0.3,
            ),
            n,
          ),
          C.PALE,
          {lw: 0.6},
        );
      L(
        [3, 6, 9, 12].map(v =>
          map(
            open([
              [1.4, v],
              [9.6, v],
            ]),
            n,
          ),
        ),
        {lw: 0.4, clip: sh},
      );
    }
  };
  // an amplifier with a cloth front
  K.amp = (x, y, w, h, col = C.DARK) => {
    S(
      rpoly(
        [
          [x, y - h],
          [x + w, y - h],
          [x + w, y],
          [x, y],
        ],
        1.6,
      ),
      col,
    );
    const g = S(
      rpoly(
        [
          [x + 3, y - h + 8],
          [x + w - 3, y - h + 8],
          [x + w - 3, y - 3],
          [x + 3, y - 3],
        ],
        1,
      ),
      C.BROWN_D,
      {lw: 0.6},
    );
    K.hatch(g, [x, y - h, x + w, y], 45, 2.6, {lw: 0.4});
    F(
      [0.2, 0.36, 0.52].map(k => circ(x + w * k, y - h + 4, 1.1)),
      C.OCHRE,
      {still: true},
    );
    S(
      rpoly(
        [
          [x + w * 0.3, y - h - 2.6],
          [x + w * 0.7, y - h - 2.6],
          [x + w * 0.7, y - h],
          [x + w * 0.3, y - h],
        ],
        1,
      ),
      C.NIGHT,
      {lw: 0.5},
    );
  };
  // a guest: a dark flat shape with one hard rim of colour, from behind. kind: the hair or hat
  K.guest = (x, y, kind, rim, {s = 1, col = C.NIGHT, lean = 0} = {}) => {
    const m = frame([x, y], lean, 1, s),
      parts = [];
    // shoulders and back, down behind the table
    parts.push(
      map(
        rpoly(
          [
            [-17, 0],
            [-16, -27, 9],
            [-5, -33, 3],
            [5, -33, 3],
            [16, -27, 9],
            [17, 0],
          ],
          2,
        ),
        m,
      ),
    );
    parts.push(
      map(
        chain(
          [
            [0, -30],
            [0, -38],
          ],
          8,
          'ff',
        ),
        m,
      ),
    );
    if (kind === 0) parts.push(map(circ(0, -45, 10, 11), m));
    if (kind === 1) {
      // a bun
      parts.push(map(circ(0, -45, 10, 11), m), map(circ(1, -58, 5.4, 5), m));
    }
    if (kind === 2) {
      // a hat
      parts.push(
        map(circ(0, -44, 9.6, 10.6), m),
        map(circ(0, -51, 16, 3.2), m),
        map(
          rpoly(
            [
              [-8.6, -51],
              [-7.6, -62, 3],
              [0, -60, 1],
              [7.6, -62, 3],
              [8.6, -51],
            ],
            1,
          ),
          m,
        ),
      );
    }
    if (kind === 3) parts.push(map(circ(0, -47, 15, 14), m)); // big hair
    if (kind === 4) {
      // long hair
      parts.push(
        map(
          rpoly(
            [
              [-11, -30],
              [-11.6, -50, 9],
              [11.6, -50, 9],
              [11, -30],
            ],
            3,
          ),
          m,
        ),
        map(circ(0, -46, 10.6, 11.6), m),
      );
    }
    for (const p of parts) F(p, rim, {off: [-1.5, -1.2]});
    for (const p of parts) F(p, col, {still: true});
  };
  return K;
}
