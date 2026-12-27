// The jazz club, without the band. node jazz.mjs <file.svg>
import fs from 'node:fs';
import {PLUM, arc, chain, circ, curve, frame, map, open, picture, rpoly} from './lib.mjs';
import {C, kit} from './kit.mjs';

const out = process.argv[2];
const W = 844,
  H = 450;
const pic = picture(W, H),
  {S, L, F, G, at} = pic,
  K = kit(pic);
const SET = 0.95;
const X = {you: 208, bass: 326, drums: 444, guitar: 562, singer: 652},
  FLOOR = 252, // where the band stands
  DY = FLOOR - 164;
const FLOORC = '#4a1a24',
  FLOOR_L = '#632629';
const box = (x0, y0, x1, y1) =>
  open([
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ]);

const UP = -14;
G('id="room"', () =>
  at(0, UP, () => {
    F(box(-9, -9, W + 9, H + 9), C.WALL, {still: true, rigid: true});
    // ceiling
    F(box(-9, -40, W + 9, 30), C.DARK, {still: true});
    L(
      open([
        [0, 30],
        [W, 30],
      ]),
      {lw: 1},
    );
    L(
      [
        open([
          [0, 34],
          [128, 34],
        ]),
        open([
          [738, 34],
          [W, 34],
        ]),
      ],
      {lw: 0.5},
    );

    // ----- the stage: back wall, light, floor
    G('id="stage"', () => {
      const back = F(box(124, 30, 740, 240), '#9c4a3c', {still: true});
      // the light: two lamps make one pool on the wall
      F([circ(350, 150, 172, 150), circ(520, 150, 172, 150)], C.LIT, {still: true, clip: back});
      F(box(124, 236, 740, 266), C.BOARD_D, {still: true});
      F(circ(432, 252, 276, 17), C.BOARD, {still: true});
      // plaster and bricks
      K.patch(
        [
          [282, 62],
          [306, 56],
          [318, 70],
          [310, 88],
          [290, 86],
          [278, 74],
        ],
        C.LIT_B,
        '#96522c',
      );
      K.patch(
        [
          [590, 150],
          [612, 144],
          [624, 160],
          [616, 180],
          [596, 182],
          [586, 166],
        ],
        C.LIT_B,
        '#96522c',
        1,
      );
      K.patch(
        [
          [420, 52],
          [440, 56],
          [446, 68],
          [430, 74],
          [416, 64],
        ],
        C.LIT_B,
        '#96522c',
        1,
      );
      K.patch(
        [
          [146, 150],
          [160, 140],
          [170, 156],
          [164, 178],
          [148, 174],
        ],
        '#a8543f',
        '#7c3030',
      );
      K.patch(
        [
          [700, 70],
          [716, 66],
          [722, 84],
          [712, 98],
          [700, 90],
        ],
        '#a8543f',
        '#7c3030',
        1,
      );
      L(
        [
          curve([
            [300, 86],
            [304, 104],
            [298, 120],
            [303, 140],
          ]),
          curve([
            [298, 120],
            [288, 127],
          ]),
          curve([
            [540, 52],
            [536, 70],
            [542, 84],
          ]),
          curve([
            [624, 160],
            [632, 172],
            [630, 190],
          ]),
          curve([
            [404, 190],
            [400, 206],
            [405, 220],
          ]),
        ],
        {lw: 0.45, ink: '#96522c'},
      );
      // things hung on the lit wall, pale
      K.picture(286, 150, 17, 21, -5, 1, {frameCol: C.BOARD_D, mat: '#e7b663', art: C.BOARD_D});
      K.record(540, 122, 9, C.LIT_B);
      K.picture(192, 86, 16, 19, 6, 4, {frameCol: C.BOARD_D, mat: '#e7b663', art: C.BOARD_D});
      K.picture(676, 150, 14, 17, -6, 3, {frameCol: C.BOARD_D, mat: '#e7b663', art: C.BOARD_D});
      // a clock without numbers, stopped
      S(circ(398, 84, 10.6), '#e7b663', {lw: SET, ink: C.BOARD_D});
      L(
        [
          open([
            [398, 84],
            [398, 77],
          ]),
          open([
            [398, 84],
            [403.6, 86.6],
          ]),
          ...[0, 90, 180, 270].map(a =>
            open([
              [398 + 8 * Math.cos((a * Math.PI) / 180), 84 + 8 * Math.sin((a * Math.PI) / 180)],
              [398 + 9.6 * Math.cos((a * Math.PI) / 180), 84 + 9.6 * Math.sin((a * Math.PI) / 180)],
            ]),
          ),
        ],
        {lw: 0.7, ink: C.BOARD_D},
      );
      K.picture(592, 82, 21, 16, 4, 2, {frameCol: C.BOARD_D, mat: '#e7b663', art: C.BOARD_D});
      // stage boards: gaps, joints, nails
      L(
        [
          open([
            [128, 244],
            [736, 244.6],
          ]),
          open([
            [128, 254],
            [736, 254],
          ]),
        ],
        {lw: 0.5, ink: C.BROWN},
      );
      L(
        [
          [180, 236, 244],
          [262, 244, 254],
          [330, 254, 266],
          [398, 236, 244],
          [452, 244, 254],
          [520, 236, 244],
          [575, 254, 266],
          [640, 244, 254],
          [700, 236, 244],
        ].map(([x, a, b]) =>
          open([
            [x, a],
            [x + 0.5, b],
          ]),
        ),
        {lw: 0.5, ink: C.BROWN},
      );
      F(
        [
          [183, 240],
          [265, 249],
          [401, 240],
          [455, 249],
          [523, 240],
          [643, 249],
          [333, 260],
          [578, 260],
        ].flatMap(([x, y]) => [circ(x, y, 0.7), circ(x - 6, y, 0.7)]),
        C.BROWN,
        {still: true},
      );
    });

    // ----- side walls
    G('id="wall-left"', () => {
      K.wallLamp(96, 64, '#86303a');
      K.picture(40, 70, 30, 36, -4, 1, {mat: C.WALL_D, art: C.BRICK});
      K.picture(78, 122, 22, 18, 5, 4, {frameCol: C.BROWN, mat: C.DARK, art: C.OCHRE});
      K.record(28, 124, 13);
      K.picture(54, 164, 26, 20, -3, 3, {frameCol: C.BROWN_D, mat: C.DARK, art: C.BRICK});
      K.picture(100, 168, 15, 19, 7, 0, {mat: C.WALL_D, art: C.OCHRE});
      K.picture(16, 180, 13, 15, 3, 2, {frameCol: C.BROWN, mat: C.WALL_D, art: C.OCHRE, wire: false});
      K.picture(104, 124, 13, 16, -6, 2, {frameCol: C.BROWN_D, mat: C.DARK, art: C.BRICK});
      K.patch(
        [
          [60, 96],
          [74, 92],
          [80, 102],
          [70, 110],
          [58, 106],
        ],
        C.BRICK,
        '#5a1c2c',
      );
      // wood below
      S(
        rpoly(
          [
            [-9, 214],
            [126, 214],
            [126, 300],
            [-9, 300],
          ],
          0.5,
        ),
        C.BROWN_D,
        {lw: SET},
      );
      L(
        [22, 50, 79, 104].map(x =>
          open([
            [x, 218],
            [x + 0.6, 296],
          ]),
        ),
        {lw: 0.5},
      );
      K.grain([
        [3, 232, 14],
        [27, 250, 16, -0.6],
        [55, 228, 17],
        [83, 262, 14, -0.5],
        [56, 276, 13],
        [5, 280, 12],
        [106, 240, 13],
      ]);
      S(
        rpoly(
          [
            [-9, 210],
            [126, 210],
            [126, 215.6],
            [-9, 215.6],
          ],
          1,
        ),
        C.BROWN,
        {lw: SET},
      );
    });
    G('id="wall-right"', () => {
      K.poster(752, 56, 34, 46, 3);
      K.wallLamp(818, 60, '#86303a');
      S(
        rpoly(
          [
            [760, 149],
            [838, 146],
            [838, 150],
            [760, 153],
          ],
          0.5,
        ),
        C.BROWN,
        {lw: 0.8},
      );
      L(
        [
          open([
            [770, 152],
            [770, 160],
            [779, 152],
          ]),
          open([
            [826, 150],
            [826, 158],
            [833, 150],
          ]),
        ],
        {lw: 0.6},
      );
      K.bottle(772, 148.6, 8, 24, C.NIGHT, C.OCHRE);
      K.bottle(784, 148.2, 10, 16, C.CURT_D);
      K.glass(797, 147.6, 0, C.OCHRE);
      K.bottle(810, 147.2, 7.4, 27, C.DARK, C.BRICK);
      K.bottle(822, 146.8, 9, 14, C.BROWN_D);
      K.record(800, 116, 10, C.BRICK);
      K.patch(
        [
          [748, 120],
          [760, 116],
          [764, 128],
          [756, 136],
          [746, 130],
        ],
        C.BRICK,
        '#5a1c2c',
        1,
      );
      // coat and hat on a hook
      S(
        chain(
          [
            [757, 178],
            [752, 198],
            [754, 214],
          ],
          [8, 7, 6],
        ),
        C.BROWN_D,
        {lw: SET},
      );
      S(
        rpoly(
          [
            [760, 168],
            [772, 168],
            [781, 178, 4],
            [783, 222],
            [757, 223],
            [755, 180, 4],
          ],
          2,
        ),
        C.BROWN,
        {lw: SET},
      );
      L(
        [
          curve([
            [766, 169],
            [762, 181],
            [767, 194],
            [766, 221],
          ]),
          curve([
            [772, 169],
            [774, 178],
            [768, 193],
          ]),
          curve([
            [777, 190],
            [778, 212],
          ]),
        ],
        {lw: 0.55},
      );
      K.hat(770, 167.6, C.NIGHT, C.OCHRE, 4);
      // the end of the bar
      S(
        rpoly(
          [
            [790, 236],
            [W + 9, 236],
            [W + 9, 300],
            [790, 300],
          ],
          0.5,
        ),
        C.BROWN_D,
        {lw: SET},
      );
      L(
        [812, 834].map(x =>
          open([
            [x, 240],
            [x - 0.6, 298],
          ]),
        ),
        {lw: 0.5},
      );
      K.grain([
        [793, 252, 13],
        [815, 266, 14, -0.6],
        [794, 284, 12],
      ]);
      S(
        rpoly(
          [
            [784, 229],
            [W + 9, 228.4],
            [W + 9, 236.6],
            [784, 236.6],
          ],
          2,
        ),
        C.BROWN,
        {lw: SET},
      );
      K.lamp(826, 229, 1);
      K.wineGlass(800, 229, C.CURT);
      S(
        rpoly(
          [
            [748, 214],
            [788, 214],
            [788, 300],
            [748, 300],
          ],
          0.5,
        ),
        C.BROWN_D,
        {lw: SET, occ: true},
      );
    });

    // ----- curtain and stage front
    G('id="curtain"', () => {
      for (const [x, s] of [
        [140, 1],
        [724, -1],
      ]) {
        const f = (a, b) => [x + s * a, b];
        const d = S(
          rpoly([f(-17, 30), f(20, 30), f(18, 100), f(6, 150, 4), f(17, 210), f(21, 240), f(-17, 240)], 6),
          C.CURT,
          {lw: SET},
        );
        F({p: [f(-18, 28), f(-4, 28), f(-5, 150), f(-2, 242), f(-18, 242)], z: true}, C.CURT_D, {clip: d});
        L(
          [
            curve([f(-6, 44), f(-4, 100), f(-3, 148)]),
            curve([f(7, 44), f(6, 96), f(2, 146)]),
            curve([f(13, 40), f(12, 80)]),
            curve([f(-4, 160), f(-1, 200), f(0, 236)]),
            curve([f(4, 160), f(9, 204), f(11, 236)]),
            curve([f(-11, 164), f(-10, 226)]),
          ],
          {lw: 0.7},
        );
        K.hatch(d, [x - 17, 158, x + 20, 240], s > 0 ? 62 : 118, 3.4, {lw: 0.4});
        S(rpoly([f(-17, 147), f(8, 148), f(8, 155.6), f(-17, 155)], 1.6), C.OCHRE, {lw: 0.75});
        L([open([f(-10, 148), f(-9.4, 155)]), open([f(-2, 148), f(-1.6, 155.4)])], {lw: 0.4});
      }
      const x0 = 120,
        x1 = 744,
        n = 13,
        w = (x1 - x0) / n,
        p = [
          [x0, 26],
          [x1, 26],
          [x1, 44],
        ];
      for (let i = n - 1; i >= 0; i--)
        p.push(...arc(x0 + (i + 0.5) * w, 44 + (i % 3 === 1 ? 1.2 : 0), w / 2, 7 + (i % 2) * 1.2, 0, 180, 10).slice(1));
      S({p, z: true}, C.CURT_D, {lw: SET});
      const fr = [];
      for (let x = x0 + 3; x < x1; x += 5)
        fr.push(
          open([
            [x, 40 + 3.6 * Math.abs(Math.sin(((x - x0) / w) * Math.PI))],
            [x + 0.3, 43.6 + 6.6 * Math.abs(Math.sin(((x - x0) / w) * Math.PI))],
          ]),
        );
      L(fr, {lw: 0.45});
      // the beam the curtain hangs from, and the lamps on their bar
      S(
        rpoly(
          [
            [116, 22],
            [748, 22],
            [748, 30],
            [116, 30],
          ],
          1,
        ),
        C.BROWN_D,
        {lw: SET},
      );
      K.grain([
        [150, 26, 18],
        [260, 25.6, 22, -0.5],
        [420, 26.4, 16],
        [560, 25.6, 20, -0.5],
        [680, 26, 17],
      ]);
      L(
        open([
          [250, 17],
          [620, 17.6],
        ]),
        {lw: 1.4},
      );
      L(
        [
          [262, 0],
          [434, 0],
          [606, 0],
        ].map(([x]) =>
          open([
            [x, 8],
            [x, 17],
          ]),
        ),
        {lw: 0.8},
      );
      [
        [286, -18, C.BUTTER],
        [338, -8, C.PALE],
        [392, 6, C.CURT_L],
        [478, -6, C.BUTTER],
        [530, 10, C.PALE],
        [584, 20, C.CURT_L],
      ].forEach(([x, r, lens], i) => {
        const m = frame([x, 18], 90 + r);
        S(
          map(
            rpoly(
              [
                [0, -3.6],
                [9 + (i % 2) * 2, -4.6],
                [9 + (i % 2) * 2, 4.6],
                [0, 3.6],
              ],
              1.2,
            ),
            m,
          ),
          C.NIGHT,
          {lw: 0.7},
        );
        S(
          map(
            rpoly(
              [
                [8.6 + (i % 2) * 2, -4],
                [11.6 + (i % 2) * 2, -4.4],
                [11.6 + (i % 2) * 2, 4.4],
                [8.6 + (i % 2) * 2, 4],
              ],
              0.6,
            ),
            m,
          ),
          lens,
          {lw: 0.5},
        );
      });
    });

    // the front of the stage: old planks, and steps up
    G('id="front"', () => {
      const fr = S(
        rpoly(
          [
            [122, 264],
            [742, 264],
            [742, 300],
            [122, 300],
          ],
          0.5,
        ),
        C.BROWN,
        {lw: SET},
      );
      const ls = [];
      for (let x = 150, i = 0; x < 740; x += 26 + (i++ % 3) * 5)
        ls.push(
          open([
            [x, 268],
            [x + (i % 2 ? 0.8 : -0.6), 299],
          ]),
        );
      L(ls, {lw: 0.5});
      K.grain([
        [128, 276, 14],
        [160, 288, 16, -0.6],
        [300, 280, 15],
        [350, 290, 14, -0.5],
        [452, 276, 16],
        [520, 288, 13],
        [600, 278, 15, -0.6],
        [660, 290, 16],
        [708, 276, 14],
      ]);
      F(
        [172, 268, 402, 498, 634, 700].flatMap(x => [circ(x, 270, 0.8), circ(x + 1, 296, 0.8)]),
        PLUM,
        {still: true},
      );
      S(
        rpoly(
          [
            [118, 259],
            [746, 259],
            [746, 266],
            [118, 266],
          ],
          1.6,
        ),
        C.BOARD_D,
        {lw: SET},
      );
      // steps
      S(
        rpoly(
          [
            [452, 284],
            [530, 284],
            [530, 300],
            [452, 300],
          ],
          0.6,
        ),
        C.BROWN_D,
        {lw: SET},
      );
      S(
        rpoly(
          [
            [460, 271],
            [522, 271],
            [522, 285],
            [460, 285],
          ],
          0.6,
        ),
        C.BROWN_D,
        {lw: SET},
      );
      S(
        rpoly(
          [
            [448, 281],
            [534, 281],
            [534, 286],
            [448, 286],
          ],
          1.2,
        ),
        C.BROWN,
        {lw: SET},
      );
      S(
        rpoly(
          [
            [456, 268],
            [526, 268],
            [526, 273],
            [456, 273],
          ],
          1.2,
        ),
        C.BROWN,
        {lw: SET},
      );
    });

    // ----- the floor of the room: boards with gaps and nails, worn where people walk
    G('id="floor"', () => {
      F(box(-9, 300, W + 9, H + 60), FLOORC, {still: true});
      F(
        {
          p: [
            [250, 300],
            [730, 300],
            [810, 420],
            [190, 420],
          ],
          z: true,
        },
        FLOOR_L,
        {still: true},
      );
      L(
        open([
          [0, 300],
          [W, 300],
        ]),
        {lw: 1},
      );
      const ys = [312, 326, 342, 361, 383, 409];
      L(
        ys.map((y, i) =>
          open([
            [0, y],
            [W, y + (i % 2 ? 0.8 : -0.6)],
          ]),
        ),
        {lw: 0.6},
      );
      const joints = [
        [80, 0],
        [300, 0],
        [560, 0],
        [760, 0],
        [190, 1],
        [430, 1],
        [690, 1],
        [60, 2],
        [340, 2],
        [600, 2],
        [240, 3],
        [520, 3],
        [780, 3],
        [110, 4],
        [400, 4],
        [660, 4],
        [220, 5],
        [540, 5],
      ];
      const top = i => (i ? ys[i - 1] : 300);
      L(
        joints.map(([x, i]) =>
          open([
            [x, top(i)],
            [x - 1, ys[i]],
          ]),
        ),
        {lw: 0.6},
      );
      F(
        joints.flatMap(([x, i]) => [circ(x - 3.6, top(i) + 3, 0.8), circ(x + 3.4, top(i) + 3.4, 0.8)]),
        PLUM,
        {still: true},
      );
      K.grain(
        [
          [20, 306, 22],
          [150, 320, 26, -0.7],
          [330, 307, 20],
          [480, 318, 24],
          [640, 306, 22, -0.6],
          [40, 334, 26],
          [270, 336, 22, -0.6],
          [560, 334, 28],
          [130, 352, 30],
          [450, 351, 26, -0.7],
          [700, 350, 24],
          [30, 372, 28, -0.6],
          [300, 374, 30],
          [610, 372, 26],
        ],
        {lw: 0.55},
      );
      // a gap where a board has shrunk
      F(
        open([
          [362, 326.4],
          [420, 326.8],
        ]),
        null,
        {stroke: C.NIGHT, sw: 1.6},
      );
    });
  }),
);

// ----- on the stage, behind and between the band
G('id="stage-things"', () =>
  at(0, UP, () => {
    // a stool with a hat and a spare stand
    // cables over the boards
    L(
      [
        curve([
          [508, 246],
          [498, 256],
          [470, 262],
          [420, 259],
          [396, 263],
        ]),
        curve([
          [538, 246],
          [552, 258],
          [600, 262],
          [640, 258],
          [700, 262],
          [716, 256],
        ]),
        curve([
          [262, 252],
          [290, 261],
          [330, 263],
          [372, 260],
        ]),
      ],
      {lw: 1.2},
    );
    // the set list, taped down
    S(
      map(
        rpoly(
          [
            [0, 0],
            [13, 0],
            [13, 6],
            [0, 6],
          ],
          0.3,
        ),
        frame([516, 255], -8),
      ),
      C.PALE,
      {lw: 0.5},
    );
  }),
);

fs.writeFileSync(out, pic.svg());
