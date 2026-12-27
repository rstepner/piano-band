// What the concert hall needs on top of kit.mjs: the grand piano, the orchestra, the conductor, heads of the audience.
// An orchestra player is drawn like the band, round x 0 with the floor at y 164 (seat at 100), and placed small with at(x, y, fn, scale).
// They are a calm drawing: brown ink, two close pale colours, and only the instruments in gold and warm wood.
import {PLUM, arc, chain, circ, curve, frame, map, open, rpoly} from './lib.mjs';
import {C} from './kit.mjs';

export const H = {
  INK: '#2b0c22', // the orchestra's line
  SUIT: ['#5a2348', '#6b2338', '#4d2030'], // concert dress: plum, wine, deep brown
  SKIN: ['#ecc09a', '#d6a071', '#b27a52', '#8f5a3b', '#e2b089'],
  HAIR: ['#2b0c22', '#8c4a2c', '#d8c4ad', '#b9592b', '#3a1620', '#c79a5e'],
  GOLD: '#eeb02e',
  GOLD_D: '#c98a20',
  WOODC: '#c8642c',
  STAND: '#3a1620',
};

export function hallKit(pic, K) {
  const {S, L, F, G, at} = pic;
  const sheet = (x, y, w, h, r, o = {}) => {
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
        {lw: 0.7, ...o},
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
  K.sheet = sheet;

  // the grand piano from the player's side: lid up, desk with sheets, keys, legs
  K.grand = () => {
    const lid = S(
      rpoly(
        [
          [-63, 64],
          [-60, 33, 12],
          [-6, 9, 14],
          [60, 2, 4],
          [66.6, 8, 3],
          [66, 64],
        ],
        1,
      ),
      C.PIANO,
    );
    L(
      [
        curve([
          [-55, 60],
          [-52, 36],
          [-8, 15],
          [56, 8],
        ]),
        open([
          [60, 12],
          [61, 58],
        ]),
      ],
      {lw: 0.6},
    );
    K.grain([
      [-40, 40, 20, -0.7],
      [-20, 30, 22, -0.8],
      [8, 22, 20, -0.6],
      [34, 20, 16],
      [-46, 52, 14],
      [20, 34, 18, -0.6],
    ]);
    // the stick that holds the lid
    S(
      chain(
        [
          [44, 62],
          [52, 13],
        ],
        1.8,
        'ff',
      ),
      C.PIANO_L,
      {lw: 0.6},
    );
    S(
      rpoly(
        [
          [-64.6, 59],
          [64.6, 59],
          [64.6, 70],
          [-64.6, 70],
        ],
        1.6,
      ),
      C.PIANO_L,
    );
    S(
      rpoly(
        [
          [-37, 36],
          [35, 36],
          [37, 61],
          [-39, 61],
        ],
        1.2,
      ),
      C.PIANO_L,
      {lw: 0.95},
    );
    L(
      [
        open([
          [-30, 41],
          [-30, 57],
        ]),
        open([
          [29, 41],
          [29, 57],
        ]),
      ],
      {lw: 0.5},
    );
    sheet(-34, 34, 17, 24, -5);
    sheet(-20, 37.6, 17, 23, 5);
    sheet(17, 36, 18, 23.6, 3);
    for (const s of [-1, 1]) {
      S(
        chain(
          [
            [s * 57, 88],
            [s * 58, 154],
          ],
          [8.6, 5.6],
          'ff',
        ),
        C.PIANO,
      );
      S(circ(s * 58.2, 158.6, 3.4), C.BRASS, {lw: 0.7});
    }
    S(
      rpoly(
        [
          [-5, 89],
          [5, 89],
          [8, 150, 2],
          [-8, 150, 2],
        ],
        1,
      ),
      C.PIANO,
      {lw: 0.95},
    );
    F(
      [-4, 0, 4].map(x =>
        rpoly(
          [
            [x - 1.3, 150],
            [x + 1.3, 150],
            [x + 1.6, 157],
            [x - 1.6, 157],
          ],
          0.5,
        ),
      ),
      C.BRASS,
    );
    S(
      rpoly(
        [
          [-65.6, 69],
          [65.6, 69],
          [65.6, 89.6],
          [-65.6, 89.6],
        ],
        2,
      ),
      C.PIANO_L,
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
      {lw: 0.95},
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
  };

  // the piano of the dream: ivory and gold, a red lid with a gold scroll, turned legs, a candlestick
  K.galaGrand = () => {
    const GD = '#ffc42e',
      GD2 = '#e09a1c',
      IV = '#fffaf0',
      RED = '#a32a42';
    S(
      rpoly(
        [
          [-65, 64],
          [-62, 30, 13],
          [-6, 4, 15],
          [62, -4, 4],
          [69, 2, 3],
          [68, 64],
        ],
        1,
      ),
      GD,
    );
    const lid = S(
      rpoly(
        [
          [-60, 64],
          [-57, 33, 11],
          [-5, 9.6, 13],
          [60, 1.6, 3],
          [63.6, 5, 2],
          [63, 64],
        ],
        1,
      ),
      RED,
      {lw: 0.9},
    );
    L(
      [
        curve([
          [-47, 50],
          [-45, 38],
          [-34, 34],
          [-29, 41],
          [-35, 46],
          [-39, 41],
        ]),
        curve([
          [-34, 34],
          [-22, 24],
          [-9, 20],
          [2, 23],
          [3, 31],
          [-4, 32],
          [-5, 27],
        ]),
        curve([
          [2, 23],
          [14, 13],
          [30, 10],
          [39, 15],
          [37, 23],
          [30, 22],
          [31, 17],
        ]),
        curve([
          [-22, 24],
          [-25, 18.6],
        ]),
        curve([
          [14, 13],
          [12, 19],
          [17, 23],
        ]),
      ],
      {lw: 1.5, ink: GD},
    );
    F([circ(-25, 17.6, 1.8), circ(17.6, 24, 1.8), circ(-39, 41.4, 1.8), circ(-5, 27, 1.8), circ(31, 17.4, 1.8)], GD, {
      still: true,
    });
    S(
      chain(
        [
          [46, 62],
          [55, 9],
        ],
        2.4,
        'ff',
      ),
      GD,
      {lw: 0.7},
    );
    S(
      rpoly(
        [
          [-66, 59],
          [66, 59],
          [66, 70],
          [-66, 70],
        ],
        1.6,
      ),
      IV,
    );
    // the desk: a gilt frame with a curl at each end
    S(
      curve(
        [
          [-38, 61],
          [-43, 50],
          [-37, 38],
          [-20, 35.6],
          [0, 31],
          [20, 35.6],
          [35, 38],
          [41, 50],
          [36, 61],
        ],
        true,
      ),
      GD,
      {lw: 0.95},
    );
    sheet(-34, 36, 17, 23, -5);
    sheet(-20, 38.6, 17, 22, 5);
    sheet(18, 37.6, 17, 22, 3);
    // turned legs
    for (const q of [-1, 1]) {
      S(
        chain(
          [
            [q * 57, 88],
            [q * 57.4, 104],
            [q * 58, 128],
            [q * 58, 152],
          ],
          [12, 9, 6, 5],
          'ff',
        ),
        IV,
      );
      S([circ(q * 57.2, 96, 7.6, 4), circ(q * 57.6, 111, 6, 3)], GD, {lw: 0.8});
      S(
        rpoly(
          [
            [q * 58 - 5, 149],
            [q * 58 + 5, 149],
            [q * 58 + 4, 155],
            [q * 58 - 4, 155],
          ],
          1.4,
        ),
        GD,
        {lw: 0.8},
      );
      S(circ(q * 58, 159, 3.8), GD2, {lw: 0.7});
    }
    S(
      rpoly(
        [
          [-5, 89],
          [5, 89],
          [9, 150, 2],
          [-9, 150, 2],
        ],
        1,
      ),
      IV,
      {lw: 0.95},
    );
    F(
      [-4.4, 0, 4.4].map(x =>
        rpoly(
          [
            [x - 1.4, 150],
            [x + 1.4, 150],
            [x + 1.8, 158],
            [x - 1.8, 158],
          ],
          0.5,
        ),
      ),
      GD2,
    );
    S(
      rpoly(
        [
          [-67, 69],
          [67, 69],
          [67, 90],
          [-67, 90],
        ],
        2,
      ),
      IV,
    );
    F(
      rpoly(
        [
          [-66, 86.6],
          [66, 86.6],
          [66, 89.4],
          [-66, 89.4],
        ],
        0.6,
      ),
      GD,
      {still: true},
    );
    L(
      open([
        [-65, 86.4],
        [65, 86.4],
      ]),
      {lw: 0.5},
    );
    F([circ(-61, 78.4, 2.6), circ(61, 78.4, 2.6)], GD, {still: true});
    S(
      rpoly(
        [
          [-55, 72.4],
          [55, 72.4],
          [55, 85.4],
          [-55, 85.4],
        ],
        0.6,
      ),
      '#ffffff',
      {lw: 0.95},
    );
    L(
      Array.from({length: 19}, (_, i) =>
        open([
          [-49.5 + i * 5.5, 72.4],
          [-49.5 + i * 5.5, 85.4],
        ]),
      ),
      {lw: 0.5},
    );
    F(
      Array.from({length: 19}, (_, i) => i + 1)
        .filter(i => ![0, 3].includes(i % 7))
        .map(i =>
          rpoly(
            [
              [-55 + i * 5.5 - 1.6, 72.4],
              [-55 + i * 5.5 + 1.6, 72.4],
              [-55 + i * 5.5 + 1.6, 80],
              [-55 + i * 5.5 - 1.6, 80],
            ],
            0.3,
          ),
        ),
      PLUM,
      {still: true},
    );
    // the candlestick on the left end
    S(
      chain(
        [
          [-55, 60],
          [-55, 44],
        ],
        [3, 2.4],
        'ff',
      ),
      GD,
      {lw: 0.7},
    );
    S(
      rpoly(
        [
          [-60.6, 57.6],
          [-49.4, 57.6],
          [-50.6, 60.6],
          [-59.4, 60.6],
        ],
        1,
      ),
      GD,
      {lw: 0.7},
    );
    L(
      curve([
        [-63, 41],
        [-61.6, 48.4],
        [-55, 50],
        [-48.4, 48.4],
        [-47, 41],
      ]),
      {lw: 2.2, ink: GD2},
    );
    for (const [x, y] of [
      [-63, 41],
      [-55, 43],
      [-47, 41],
    ]) {
      S(
        chain(
          [
            [x, y],
            [x, y - 11],
          ],
          3,
          'ff',
        ),
        IV,
        {lw: 0.7},
      );
      S(
        curve(
          [
            [x, y - 18.6],
            [x + 2, y - 14],
            [x, y - 11.4],
            [x - 2, y - 14],
          ],
          true,
        ),
        '#f0613f',
        {lw: 0.6},
      );
    }
  };

  // ---------- the orchestra ----------
  const hand = (p, skin) => S(circ(p[0], p[1], 3.5, 3.3), skin, {lw: 0.7});
  const limb = (a, b, c, suit) => S(chain([a, b, c], [7.4, 6.4, 5.4], 'rr'), suit, {lw: 0.9});
  const head = (o, skin) => {
    const hc = o.hairCol,
      h = o.hair;
    if (h === 3)
      S(
        rpoly(
          [
            [-12.6, 26],
            [12.6, 26],
            [14.6, 60, 4],
            [-14.6, 60, 4],
          ],
          9,
        ),
        hc,
        {lw: 0.9},
      );
    if (h === 4) S(circ(0, 30, 16, 15), hc, {lw: 0.9});
    S(
      chain(
        [
          [0, 42],
          [0, 53],
        ],
        [7.4, 7.8],
        'fr',
      ),
      skin,
      {lw: 0.8},
    );
    S(circ(0, 34, 10.4, 11.4), skin, {lw: 0.9});
    if (h === 0 || h === 6) S({p: [...arc(0, 31.4, 11.2, 10.4, 180, 360)], z: true}, hc, {lw: 0.8});
    if (h === 1)
      S(
        [
          rpoly(
            [
              [-11.4, 30],
              [-8, 29],
              [-8.4, 37],
              [-11, 37],
            ],
            1.4,
          ),
          rpoly(
            [
              [11.4, 30],
              [8, 29],
              [8.4, 37],
              [11, 37],
            ],
            1.4,
          ),
        ],
        hc,
        {lw: 0.7},
      );
    if (h === 2) {
      S(circ(0, 19.6, 5.4, 5), hc, {lw: 0.8});
      S({p: [...arc(0, 31.4, 11.2, 10.6, 180, 360), ...arc(0, 31.4, 11.2, 3.6, 0, -180).slice(1, -1)], z: true}, hc, {
        lw: 0.8,
      });
    }
    if (h === 3 || h === 4)
      S({p: [...arc(0, 30.4, 11, 9.6, 180, 360), ...arc(0, 30.4, 11, 3, 0, -180).slice(1, -1)], z: true}, hc, {
        lw: 0.8,
      });
    if (h === 5)
      S(
        rpoly(
          [
            [-12.4, 43, 3],
            [-12, 26, 9],
            [12, 26, 9],
            [12.4, 43, 3],
            [8.6, 42],
            [8, 30, 4],
            [-2, 28, 2],
            [-8.4, 33],
            [-8.6, 42],
          ],
          2,
        ),
        hc,
        {lw: 0.8},
      );
    if (h === 6) S({p: [...arc(0, 38.6, 9.4, 8, 10, 170)], z: true}, hc, {lw: 0.7});
    if (o.glasses)
      L(
        [
          circ(-4.4, 35.4, 2.7),
          circ(4.4, 35.4, 2.7),
          open([
            [-1.7, 35.4],
            [1.7, 35.4],
          ]),
        ],
        {lw: 0.6},
      );
    else F([circ(-4.2 + (o.look || 0), 35.6, 1.3), circ(4.2 + (o.look || 0), 35.6, 1.3)], H.INK, {still: true});
    if (h !== 6)
      L(
        curve([
          [-2.6, 40.4],
          [0, 41.6],
          [2.6, 40.4],
        ]),
        {lw: 0.6},
      );
  };
  // a fiddle in a frame along its length: the chin end at u 0
  const fiddle = (m, big = 1) => {
    const hw = [
      [0.6, 2.4],
      [3, 5.4],
      [7.4, 4],
      [10.4, 4.2],
      [14.4, 5.8],
      [17.6, 2.6],
    ].map(([u, w]) => [u * big, w * big]);
    S(
      map(
        chain(
          [
            [16 * big, 0],
            [30 * big, 0],
          ],
          [2.4, 2],
          'ff',
        ),
        m,
      ),
      PLUM,
      {lw: 0.6},
    );
    S(
      map(
        curve(
          [
            ...hw,
            ...hw
              .slice()
              .reverse()
              .map(([u, w]) => [u, -w]),
          ],
          true,
        ),
        m,
      ),
      H.WOODC,
      {lw: 0.9},
    );
    S(map(circ(31 * big, 0, 2.1), m), H.WOODC, {lw: 0.7});
    F(
      map(
        open([
          [3 * big, 0],
          [30 * big, 0],
        ]),
        m,
      ),
      null,
      {stroke: C.PALE, sw: 0.7},
    );
  };
  const bow = (a, b) => {
    L(open([a, b]), {lw: 1.1});
    F(
      open([
        [a[0] + 0.3, a[1] + 1.3],
        [b[0] + 0.2, b[1] + 1],
      ]),
      null,
      {stroke: C.PALE, sw: 0.6},
    );
  };
  const gold = (path, o = {}) => S(path, H.GOLD, {lw: 0.9, ...o});

  // type: violin viola cello bass flute clarinet bassoon trumpet horn trombone tuba timpani harp.
  // o: hair 0..6, hairCol, skin, suit, dress, glasses, look, flip (mirror), page (turning a page)
  K.player = (type, o = {}) => {
    const skin = o.skin || H.SKIN[0],
      suit = o.suit || H.SUIT[0];
    o.hairCol = o.hairCol || H.HAIR[0];
    const stand = ['bass', 'timpani'].includes(type);
    pic.ink(H.INK, 1, () => {
      // chair and legs
      if (!stand) {
        L(
          [
            open([
              [-11, 102],
              [-12.6, 162],
            ]),
            open([
              [11, 102],
              [12.6, 162],
            ]),
          ],
          {lw: 1},
        );
        if (o.dress)
          S(
            rpoly(
              [
                [-13, 96],
                [13, 96],
                [16.6, 152],
                [-16.6, 152],
              ],
              3,
            ),
            suit,
            {lw: 0.9},
          );
        else
          for (const s of [-1, 1])
            S(
              chain(
                [
                  [s * 7.4, 100],
                  [s * 8.6, 154],
                ],
                [9, 7.6],
                'rf',
              ),
              suit,
              {lw: 0.9},
            );
        F(
          [-1, 1].map(s =>
            rpoly(
              [
                [s * 4, 153],
                [s * 13.6, 153],
                [s * 14.6, 160],
                [s * 4, 160],
              ],
              2,
            ),
          ),
          H.INK,
        );
      } else {
        for (const s of [-1, 1])
          S(
            chain(
              [
                [s * 6.6, 94],
                [s * 8.6, 156],
              ],
              [11, 8.6],
              'rf',
            ),
            suit,
            {lw: 0.9},
          );
        F(
          [-1, 1].map(s =>
            rpoly(
              [
                [s * 3, 155],
                [s * 14, 155],
                [s * 15, 163],
                [s * 3, 163],
              ],
              2,
            ),
          ),
          H.INK,
        );
      }
      S(
        rpoly(
          [
            [-15, 52, 7],
            [15, 52, 7],
            [13, 101],
            [-13, 101],
          ],
          2.5,
        ),
        suit,
        {lw: 1},
      );
      if (!o.dress) {
        // a white shirt front and a bow tie
        S(
          rpoly(
            [
              [-5, 52.4],
              [5, 52.4],
              [0, 74, 1],
            ],
            0.8,
          ),
          C.IVORY,
          {lw: 0.5},
        );
        F(
          rpoly(
            [
              [-4, 54],
              [0, 56],
              [4, 54],
              [4, 58.6],
              [0, 56.6],
              [-4, 58.6],
            ],
            0.4,
          ),
          H.INK,
          {still: true},
        );
      } else
        S(
          rpoly(
            [
              [-7, 52],
              [7, 52],
              [0, 61, 2],
            ],
            1,
          ),
          skin,
          {lw: 0.6},
        );
      head(o, skin);

      if (type === 'violin' || type === 'viola') {
        const big = type === 'viola' ? 1.12 : 1,
          m = frame([6.6, 47.6], 16, 1);
        limb([14, 57], [28, 73], m(25 * big, 2.4), suit);
        fiddle(m, big);
        hand(m(25 * big, 1.6), skin);
        const hp = o.page ? [-27, 86] : [-7.6, 62 + (o.bowAt || 0)];
        limb([-14, 57], o.page ? [-24, 72] : [-23, 71], hp, suit);
        if (!o.page) bow([-11, 63.6 + (o.bowAt || 0)], [36, 40 + (o.bowAt || 0) * 0.4]);
        hand(hp, skin);
      } else if (type === 'cello') {
        const m = frame([3, 152], -83, 1, 0.62);
        limb([14, 57], [27, 69], [14.6, 73], suit);
        pic.ink(H.INK, 0.8, () => K.doubleBass(m, H.WOODC));
        hand([13.6, 73.6], skin);
        limb([-14, 57], [-25, 84], [-21, 105], suit);
        bow([-27, 106], [27, 114]);
        hand([-21, 106], skin);
      } else if (type === 'bass') {
        const m = frame([30, 163], -95, 1, 0.94);
        limb([14, 57], [30, 64], [24.4, 53], suit);
        pic.ink(H.INK, 0.85, () => K.doubleBass(m, H.WOODC));
        hand([23.6, 52], skin);
        limb([-14, 57], [-19, 84], [5, 97], suit);
        bow([-3, 97], [50, 103]);
        hand([5, 97.6], skin);
      } else if (type === 'flute') {
        limb([14, 57], [29, 63], [24, 45], suit);
        limb([-14, 57], [-5, 68], [12, 46.6], suit);
        gold(
          chain(
            [
              [1, 42.6],
              [37, 40],
            ],
            2.4,
            'rr',
          ),
        );
        hand([24.4, 43], skin);
        hand([12, 44.4], skin);
      } else if (type === 'clarinet') {
        S(
          chain(
            [
              [0, 43],
              [1, 82],
            ],
            [2.2, 3],
            'ff',
          ),
          C.NIGHT,
          {lw: 0.6},
        );
        gold(
          rpoly(
            [
              [-2.4, 81],
              [4.4, 81],
              [5.6, 86.6],
              [-3.6, 86.6],
            ],
            0.8,
          ),
          {lw: 0.6},
        );
        F(
          [52, 64, 76].map(y => circ(0.6, y, 0.9)),
          H.GOLD,
          {still: true},
        );
        limb([14, 57], [17.6, 75], [3, 70], suit);
        limb([-14, 57], [-17.6, 73], [-2, 59], suit);
        hand([2.6, 70], skin);
        hand([-1.6, 59], skin);
      } else if (type === 'bassoon') {
        S(
          chain(
            [
              [-13, 104],
              [13, 16],
            ],
            [4.4, 3],
            'rr',
          ),
          H.WOODC,
          {lw: 0.8},
        );
        gold(
          rpoly(
            [
              [11.6, 13],
              [15, 12],
              [15.6, 19],
              [12, 20],
            ],
            0.6,
          ),
          {lw: 0.6},
        );
        L(
          curve([
            [1, 56],
            [-5, 50],
            [-2, 43.6],
          ]),
          {lw: 1, ink: H.GOLD_D},
        );
        limb([14, 57], [20, 74], [3.6, 50], suit);
        limb([-14, 57], [-21, 78], [-7.6, 86], suit);
        hand([3.6, 49.6], skin);
        hand([-7.6, 86], skin);
      } else if (type === 'trumpet') {
        limb([14, 57], [27, 66], [15, 47.6], suit);
        limb([-14, 57], [-5, 68], [8, 47.6], suit);
        gold(
          chain(
            [
              [1, 42.6],
              [26, 43.6],
            ],
            2.6,
            'rf',
          ),
        );
        gold(
          rpoly(
            [
              [24.6, 41.6],
              [34, 36.6, 1],
              [34.6, 51, 1],
              [24.6, 45.6],
            ],
            0.6,
          ),
        );
        gold(
          rpoly(
            [
              [9, 43],
              [18, 43],
              [18, 50],
              [9, 50],
            ],
            1.2,
          ),
          {lw: 0.7},
        );
        hand([14, 49], skin);
      } else if (type === 'horn') {
        L(
          curve([
            [0.6, 43],
            [5, 52],
            [8, 62],
          ]),
          {lw: 1.4, ink: H.GOLD_D},
        );
        limb([14, 57], [26, 72], [17, 80], suit);
        gold([circ(7, 74, 11.6), circ(7, 74, 7.4)], {eo: true, occ: false});
        gold(circ(-7, 86, 9.6, 8.6));
        S(circ(-7, 86, 5.6, 4.8), H.GOLD_D, {lw: 0.6});
        limb([-14, 57], [-21, 76], [-9, 83], suit);
        hand([17, 80], skin);
        hand([-10, 80], skin);
      } else if (type === 'trombone') {
        gold(
          rpoly(
            [
              [-5, 40.4],
              [-19, 31, 1],
              [-24.6, 45, 1],
              [-7, 44.6],
            ],
            0.6,
          ),
        );
        L(
          [
            open([
              [-8, 42],
              [40, 64],
            ]),
            open([
              [4, 51],
              [38, 67.6],
            ]),
            open([
              [40, 64],
              [38, 67.6],
            ]),
          ],
          {lw: 1.5, ink: H.GOLD_D},
        );
        limb([14, 57], [28, 66], [25, 58.6], suit);
        limb([-14, 57], [-7, 68], [5, 49.6], suit);
        hand([25, 58], skin);
        hand([5, 49.4], skin);
      } else if (type === 'tuba') {
        limb([14, 57], [27, 76], [16, 86], suit);
        gold(
          rpoly(
            [
              [-9, 64],
              [15, 60, 6],
              [19, 100, 8],
              [-7, 104, 8],
            ],
            5,
          ),
        );
        gold(
          rpoly(
            [
              [2.6, 62],
              [-6, 24, 1],
              [24, 26, 1],
              [12, 62],
            ],
            1,
          ),
        );
        S(circ(9, 25.6, 15.6, 4.6, 4), H.GOLD_D, {lw: 0.8});
        L(
          [
            curve([
              [-3, 76],
              [5, 80],
              [13, 76],
            ]),
            curve([
              [-2, 88],
              [6, 92],
              [14, 88],
            ]),
          ],
          {lw: 0.6},
        );
        limb([-14, 57], [-21, 76], [-7, 84], suit);
        hand([16, 86], skin);
        hand([-7, 84], skin);
      } else if (type === 'timpani') {
        limb([14, 57], [30, 66], [34, 80], suit);
        limb([-14, 57], [-29, 62], [-33, 46], suit);
        L(
          [
            open([
              [34, 80],
              [42, 97],
            ]),
            open([
              [-33, 46],
              [-45, 28],
            ]),
          ],
          {lw: 1},
        );
        F([circ(42.6, 98, 2.6), circ(-45.6, 27, 2.6)], C.PALE);
        hand([34, 80], skin);
        hand([-33, 46.6], skin);
        for (const x of [-34, 28]) {
          L(
            [
              open([
                [x - 14, 122],
                [x - 20, 162],
              ]),
              open([
                [x + 14, 122],
                [x + 20, 162],
              ]),
              open([
                [x, 132],
                [x, 162],
              ]),
            ],
            {lw: 1},
          );
          S({p: [[x - 28, 102], [x + 28, 102], ...arc(x, 102, 28, 30, 0, 180)], z: true}, H.WOODC, {lw: 1});
          S(circ(x, 102, 28, 5.4), C.PALE, {lw: 0.9});
          L(
            [
              curve([
                [x - 16, 114],
                [x - 12, 124],
              ]),
              curve([
                [x + 10, 116],
                [x + 7, 126],
              ]),
            ],
            {lw: 0.5},
          );
        }
      } else if (type === 'harp') {
        limb([14, 57], [18, 76], [-4, 74], suit);
        limb([-14, 57], [-20, 78], [-14, 94], suit);
        // the strings, then the frame over them
        const top = x => 30 + (x + 30) * 0.42 - 9 * Math.sin(((x + 30) / 58) * Math.PI),
          bot = x => 156 - (x + 30) * 1.86;
        const st = [];
        for (let x = -25; x < 24; x += 4.4)
          st.push(
            open([
              [x, top(x) + 2],
              [x, Math.min(156, bot(x))],
            ]),
          );
        L(st, {lw: 0.45, ink: H.GOLD_D});
        gold(
          chain(
            [
              [-31, 22],
              [-30, 158],
            ],
            [5, 5.6],
            'rf',
          ),
        );
        gold(
          curve(
            [
              [-33, 22],
              [-20, 26],
              [-6, 22],
              [12, 34],
              [28, 52],
              [31, 60],
              [26, 60],
              [10, 40],
              [-6, 29],
              [-20, 33],
              [-32, 30],
            ],
            true,
          ),
        );
        gold(
          chain(
            [
              [29, 56],
              [-22, 156],
            ],
            [5.6, 7],
            'ff',
          ),
        );
        gold(
          rpoly(
            [
              [-36, 156],
              [-14, 156],
              [-13, 163],
              [-37, 163],
            ],
            1.2,
          ),
        );
        F(circ(-31, 21, 2), H.GOLD_D, {still: true});
        hand([-4, 74], skin);
        hand([-14, 94], skin);
      }
    });
  };
  // a music stand for the orchestra, with its sheets. turn: a page half turned
  K.desk = (turn = false) => {
    pic.ink(H.INK, 1, () => {
      L(
        [
          open([
            [0, 104],
            [0, 160],
          ]),
          open([
            [0, 150],
            [-10, 162],
          ]),
          open([
            [0, 150],
            [10, 162],
          ]),
        ],
        {lw: 1.1},
      );
      S(
        rpoly(
          [
            [-17, 78],
            [17, 78],
            [18, 104],
            [-18, 104],
          ],
          1,
        ),
        H.STAND,
        {lw: 0.9},
      );
      S(
        rpoly(
          [
            [-15, 76],
            [-0.6, 76.6],
            [-0.6, 100],
            [-15, 100],
          ],
          0.5,
        ),
        C.PALE,
        {lw: 0.6},
      );
      S(
        turn
          ? rpoly(
              [
                [0.6, 76.6],
                [9, 70],
                [11, 95],
                [0.6, 100],
              ],
              0.5,
            )
          : rpoly(
              [
                [0.6, 76.6],
                [15, 76],
                [15, 100],
                [0.6, 100],
              ],
              0.5,
            ),
        C.PALE,
        {lw: 0.6},
      );
      L(
        [82, 87, 92].flatMap(y => [
          open([
            [-13, y],
            [-3, y],
          ]),
          ...(turn
            ? []
            : [
                open([
                  [3, y],
                  [13, y],
                ]),
              ]),
        ]),
        {lw: 0.4},
      );
    });
  };
  // the conductor: from behind, in tails, both arms up, the stick in the right hand
  K.conductor = () => {
    const coat = '#2b0c22',
      skin = H.SKIN[1];
    pic.ink(PLUM, 1, () => {
      for (const s of [-1, 1])
        S(
          chain(
            [
              [s * 6.6, 96],
              [s * 8, 156],
            ],
            [11, 8.6],
            'rf',
          ),
          coat,
          {lw: 0.9},
        );
      F(
        [-1, 1].map(s =>
          rpoly(
            [
              [s * 3, 155],
              [s * 13, 155],
              [s * 13.6, 163],
              [s * 3, 163],
            ],
            2,
          ),
        ),
        PLUM,
      );
      S(
        rpoly(
          [
            [-9, 96],
            [-1, 96],
            [-2, 132, 1],
            [-10, 124],
          ],
          1.6,
        ),
        coat,
        {lw: 0.9},
      );
      S(
        rpoly(
          [
            [9, 96],
            [1, 96],
            [2, 132, 1],
            [10, 124],
          ],
          1.6,
        ),
        coat,
        {lw: 0.9},
      );
      limb([-14, 57], [-30, 60], [-39, 40], coat);
      limb([14, 57], [31, 58], [40, 37], coat);
      S(
        rpoly(
          [
            [-16, 52, 7],
            [16, 52, 7],
            [12.6, 100],
            [-12.6, 100],
          ],
          2.5,
        ),
        coat,
        {lw: 1},
      );
      L(
        open([
          [0, 60],
          [0, 98],
        ]),
        {lw: 0.5, ink: '#5a2348'},
      );
      S(
        chain(
          [
            [0, 42],
            [0, 53],
          ],
          [7.6, 8],
          'fr',
        ),
        skin,
        {lw: 0.8},
      );
      S(circ(0, 34, 10.4, 11.4), skin, {lw: 0.9});
      // grey hair that flies
      S(
        curve(
          [
            [-12.6, 39],
            [-15, 30],
            [-12, 23],
            [-5, 19],
            [0, 21.6],
            [6, 18.6],
            [12.6, 23],
            [15.6, 30],
            [12.6, 40],
            [8, 43],
            [0, 44.6],
            [-8, 43],
          ],
          true,
        ),
        '#d8c4ad',
        {lw: 0.9},
      );
      L(
        open([
          [42, 34],
          [56, 17],
        ]),
        {lw: 1},
      );
      hand([-39.6, 39], skin);
      hand([40.6, 36], skin);
    });
  };
  // a head of the audience from behind: dark, with a rim. Returns nothing. kind as K.guest, plus 5 (bob) and 6 (bald)
  K.listener = (x, y, kind, rim, s = 1, col = C.NIGHT, lean = 0) => {
    const m = frame([x, y], lean, 1, s),
      parts = [
        map(
          rpoly(
            [
              [-17, 6],
              [-16, -24, 9],
              [-5, -31, 3],
              [5, -31, 3],
              [16, -24, 9],
              [17, 6],
            ],
            2,
          ),
          m,
        ),
        map(
          chain(
            [
              [0, -29],
              [0, -37],
            ],
            8,
            'ff',
          ),
          m,
        ),
      ];
    if (kind === 0 || kind === 6) parts.push(map(circ(0, -44, 10, 11), m));
    if (kind === 1) parts.push(map(circ(0, -44, 10, 11), m), map(circ(1, -57, 5.4, 5), m));
    if (kind === 2)
      parts.push(
        map(circ(0, -43, 9.6, 10.6), m),
        map(circ(0, -50, 16, 3.2), m),
        map(
          rpoly(
            [
              [-8.6, -50],
              [-7.6, -61, 3],
              [0, -59, 1],
              [7.6, -61, 3],
              [8.6, -50],
            ],
            1,
          ),
          m,
        ),
      );
    if (kind === 3) parts.push(map(circ(0, -46, 15, 14), m));
    if (kind === 4)
      parts.push(
        map(
          rpoly(
            [
              [-11, -29],
              [-11.6, -49, 9],
              [11.6, -49, 9],
              [11, -29],
            ],
            3,
          ),
          m,
        ),
        map(circ(0, -45, 10.6, 11.6), m),
      );
    if (kind === 5)
      parts.push(
        map(
          rpoly(
            [
              [-12.6, -33, 3],
              [-12.6, -50, 10],
              [12.6, -50, 10],
              [12.6, -33, 3],
            ],
            3,
          ),
          m,
        ),
      );
    for (const p of parts) F(p, rim, {off: [-1.5 * Math.min(1, s), -1.2 * Math.min(1, s)]});
    for (const p of parts) F(p, col, {still: true});
    if (kind === 6) F(map(circ(0, -47, 7.6, 7), m), rim === C.OCHRE ? '#3d1528' : '#3d1528', {still: true});
  };
  return K;
}

// The orchestra behind the music is only a pale shape: no faces, no colours. next: the group drawn after it
export function pale(svg, next) {
  const a = svg.indexOf('<g id="orchestra"'),
    b = svg.indexOf(`<g id="${next}"`),
    lines = ['#c79a55', '#2b0c22', '#35102e'],
    steps = ['#f7e0ae', '#f3d9a0', '#f9e6bb'];
  const colour = (m, c) => (steps.includes(c) ? m : `fill="${lines.includes(c) ? '#e6cb94' : '#eed6a3'}"`);
  return (
    svg.slice(0, a) +
    svg
      .slice(a, b)
      .replace(/fill="(#[0-9a-f]{6})"/g, colour)
      .replace(/stroke="#[0-9a-f]{6}"/g, 'stroke="#e6cb94"') +
    svg.slice(b)
  );
}
