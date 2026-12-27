// The five, built to be moved. Each person is a set of parts: legs, torso, head, each upper arm, each forearm with its hand, the instrument.
// Every part is a group of its own with a pivot (data-pivot, in picture units), drawn whole, also where another part lies over it.
// A person is drawn round x 0 with the floor at y 164. look: the way the eyes go, a unit vector to whoever they look at.
// hall: the pose for the concert hall, a little prouder than at the club. wear: a set of clothes from clothes.mjs, or none for the everyday ones.
import {PLUM, arc, chain, circ, curve, frame, map, open, rpoly} from './lib.mjs';
import {C} from './kit.mjs';
import {clothes} from './clothes.mjs';

const add = (a, b) => [a[0] + b[0], a[1] + b[1]],
  sub = (a, b) => [a[0] - b[0], a[1] - b[1]],
  mul = (a, k) => [a[0] * k, a[1] * k],
  unit = a => mul(a, 1 / (Math.hypot(a[0], a[1]) || 1)),
  lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// the unit vector from one place to another: the look of somebody at a to somebody at b
export const lookTo = (a, b) => unit(sub(b, a));

export function band(pic, K) {
  const {S, L, F, at} = pic;
  const B = {},
    {sets, glasses} = clothes(pic),
    // the clothes over the everyday ones: what was on the front before goes
    dress = (s, w) => (w.body ? Object.assign(s, {torso: null}, w.body) : s),
    worn = (set, who) => (set && sets[set][who]) || {};
  const ear = (x, y, skin) => S(circ(x, y, 2.6, 3), skin, {lw: 0.75});

  // ---------- the figure ----------
  // s: skin, top, sleeve (how far down the upper arm, 0 for none), hip, chest, sh (the spine, from the hips to between the shoulders),
  // arms {L, R}: [elbow, wrist] (L is the arm on the left of the picture), hands {L, R}: (wrist, elbow) => draws the hand,
  // legs, torso(shape, geo), head: functions, tilt: of the head. order: part names, or [class, pivot, draw] for anything else.
  const fig = (id, s) => {
    const dir = unit(sub(s.sh, s.chest)),
      perp = [-dir[1], dir[0]],
      W = s.w || [27, 28.5, 31],
      J = side => add(add(s.sh, mul(perp, side * (W[2] / 2 - 5.2))), mul(dir, -5.6)),
      P = add(s.sh, mul(dir, 2.5)),
      geo = {dir, perp, P, J, tilt: ang([0, 0], perp)};
    // a place on the front: x to the side of the spine, d down from the shoulders, r: how round a corner there is
    geo.q = (x, d, r) => {
      const p = d < 0 ? add(s.sh, mul(dir, -d)) : along(s, d);
      return [...add(p, mul(perp, x)), ...(r ? [r] : [])];
    };
    const used = {};
    const part = (cls, pivot, fn) => {
      used[cls] = (used[cls] || 0) + 1;
      pic.part(`${id}-${cls}${used[cls] > 1 ? used[cls] : ''}`, cls, pivot, fn);
    };
    const parts = {
      legs: () => part('legs', s.hip, s.legs),
      torso: () =>
        part('torso', s.hip, () => {
          const t = S(rpoly(chain([s.hip, s.chest, s.sh], W, 'ff').p, 4.6), s.top);
          if (s.torso) s.torso(t, geo);
          S(chain([add(P, mul(dir, 6)), add(s.sh, mul(dir, -3.6))], [7.8, 8.4], 'fr'), s.skin, {lw: 0.9});
          if (s.collar) s.collar(t, geo);
        }),
      head: () => part('head', P, () => pic.rot(P[0], P[1], s.tilt || 0, () => at(P[0], P[1] - 46, s.head))),
    };
    for (const [k, side] of [
      ['L', -1],
      ['R', 1],
    ]) {
      const [el, wr] = s.arms[k],
        sj = J(side);
      // the upper arm: its line is open at the shoulder, so it grows out of the body; the sleeve sits on it with a hem
      parts['u' + k] = () =>
        part(`arm${k}-upper`, sj, () => {
          S(chain([sj, el], [8, 6.8], 'rr'), s.skin, {linePath: {p: chain([sj, el], [8, 6.8], 'fr').p, z: false}});
          if (s.sleeve) {
            const e = lerp(sj, el, s.sleeve),
              ws = [10.6, 9.8 + (s.wide || 0)],
              t = S(chain([sj, e], ws, 'rf'), s.sleeveCol || s.top, {
                linePath: {p: chain([sj, e], ws, 'ff').p, z: false},
              });
            if (s.onSleeve) s.onSleeve(t, sj, e);
          }
          if (s.gloveUp) S(chain([lerp(sj, el, 0.66), el], [9, 8.6], 'fr'), s.gloveUp, {lw: 0.8});
          if (s.shoulder) s.shoulder(sj, el, side);
        });
      // the forearm tapers to the wrist; its line is open at the elbow
      parts['f' + k] = () =>
        part(`arm${k}-fore`, el, () => {
          if (s.held && s.held[k]) s.held[k]();
          S(chain([el, wr], [6.8, 5.2], 'rf'), s.skin, {linePath: {p: chain([el, wr], [6.8, 5.2], 'ff').p, z: false}});
          const d = unit(sub(wr, el)),
            back = v => add(wr, mul(d, -v));
          if (s.bracelet) S(chain([back(6.4), back(1.4)], [7.4, 7.2], 'ff'), s.cuff, {lw: 0.75});
          if (s.long) {
            // a long sleeve, with a cuff under it; without a cuff it is a glove
            const e = s.cuff ? back(6.8) : wr;
            if (s.cuff) S(chain([back(8), back(1.4)], [8, 7.6], 'ff'), s.cuff, {lw: 0.75});
            const ws = s.cuff ? [9.4, 8] : [8.4, 6];
            S(chain([el, e], ws, 'rf'), s.long, {linePath: {p: chain([el, e], ws, 'ff').p, z: false}});
            if (s.button) F(circ(...back(4), 1), s.button, {still: true});
          }
          s.hands[k](wr, el);
        });
    }
    for (const o of s.order) typeof o === 'string' ? parts[o]() : part(o[0], o[1], o[2]);
  };
  // standing legs. L and R: [knee, ankle, 1 or -1 for where the toes point, how far the toes are lifted in degrees]
  // from the clothes: shorts (bare legs under them), flare (how much wider at the foot), trim(leg, points, width, side), fold: the colour of a crease,
  // gown(m) and behind(m): what hangs over the legs or behind them
  const legs = o => () => {
    const m = frame(o.hip, o.tilt || 0),
      w = o.w || 13;
    if (o.behind) o.behind(m);
    for (const k of ['L', 'R']) {
      const [, ank, d, tap = 0] = o[k],
        fm = d > 0 ? frame(ank, -tap, 1) : frame(ank, 180 + tap, -1);
      S(
        map(
          rpoly(
            [
              [-5.6, -2.6],
              [5.4, -3],
              [11.8, 2.4, 2.6],
              [11.8, 6.4],
              [-5.6, 6.4],
            ],
            1.6,
          ),
          fm,
        ),
        o.shoe,
        {lw: 0.95},
      );
    }
    const mg = pic.newMerge(),
      done = [];
    for (const [k, sx] of [
      ['L', -1],
      ['R', 1],
    ]) {
      const pts = [m(sx * 6.6, 3), o[k][0], o[k][1]],
        ws = [w, w - 1.8 + (o.flare || 0) * 0.2, w - 3.6 + (o.flare || 0)];
      if (o.shorts) {
        S(chain(pts, [9.6, 8.8, 7], 'rf'), o.skin);
        S(chain([pts[0], lerp(pts[0], pts[1], 0.86)], [w + 0.6, w + 1.6], 'rf'), o.col, {merge: mg});
      } else done.push([S(chain(pts, ws, 'rf'), o.col, {merge: mg}), pts, w, sx]);
    }
    S(
      map(
        rpoly(
          [
            [-13.2, -6],
            [13.2, -6],
            [13.6, 4],
            [-13.6, 4],
          ],
          2,
        ),
        m,
      ),
      o.col,
      {merge: mg},
    );
    if (o.trim) done.forEach(a => o.trim(...a));
    if (o.fold)
      L(
        done.map(([, [a, b, c]]) =>
          curve([add(lerp(a, b, 0.4), [1, 0]), add(b, [1.6, 0]), add(lerp(b, c, 0.8), [1, 0])]),
        ),
        {lw: 0.8, ink: o.fold},
      );
    if (o.gown) o.gown(m);
  };
  const ang = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  // a point d below the shoulders, along the spine
  const along = (s, d) => {
    const l1 = Math.hypot(s.sh[0] - s.chest[0], s.sh[1] - s.chest[1]);
    return d <= l1
      ? lerp(s.sh, s.chest, d / l1)
      : lerp(s.chest, s.hip, Math.min(1, (d - l1) / Math.hypot(s.chest[0] - s.hip[0], s.chest[1] - s.hip[1])));
  };
  const across = (s, d, w = 22) => {
    const p = along(s, d),
      q = along(s, d + 1),
      n = unit([-(q[1] - p[1]), q[0] - p[0]]);
    return open([add(p, mul(n, -w)), add(p, mul(n, w))]);
  };

  // ---------- the bass player ----------
  B.bassist = (id, {look = [1, 0], hall = false, wear = ''} = {}) => {
    const w = worn(wear, 'bass');
    const skin = '#8a4c33',
      shirt = '#ffb84a';
    const m = frame([38, 163.4], -97, 1);
    const s = {
      skin,
      top: shirt,
      sleeve: 0.5,
      hip: [-8, 93],
      chest: hall ? [-6, 73] : [-7, 73],
      sh: hall ? [-1, 54] : [1, 54.6],
      tilt: hall ? 4 : 9,
      arms: {
        L: [
          [-15, 84],
          [14, 89],
        ],
        R: [
          [30, 69],
          [27.4, 50.4],
        ],
      },
      hands: {
        L: wr => K.handOpen(frame(add(wr, [0.8, 0]), 6, 1), skin, {spread: 2, long: 0.86}),
        R: wr => S(circ(wr[0] - 0.4, wr[1] - 1.4, 3.9, 3.5, 5), skin, {lw: 0.75}),
      },
    };
    s.legs = legs({
      hip: s.hip,
      tilt: -4,
      col: PLUM,
      shoe: C.IVORY,
      L: [[-18, 126], [-21, 157], -1],
      R: [[4, 124], [1, 156], 1, hall ? 0 : 13],
      skin,
      ...w.legs,
    });
    s.torso = (t, g) => {
      L(
        [
          curve([
            [-14, 72],
            [-11, 80],
            [-13, 88],
          ]),
          curve([
            [-6, 84],
            [-4, 90],
          ]),
        ],
        {lw: 0.5},
      );
    };
    s.collar = (t, g) => {
      if (hall)
        S(
          map(
            rpoly(
              [
                [-6.4, -3],
                [0, 0],
                [6.4, -3],
                [6.4, 3.6],
                [0, 0.8],
                [-6.4, 3.6],
              ],
              0.6,
            ),
            frame(add(s.sh, mul(g.dir, -2.4)), ang([0, 0], g.perp)),
          ),
          C.ROSE,
          {lw: 0.6},
        );
    };
    s.head = () => {
      const fx = look[0] * 2,
        fy = look[1] * 1.2,
        q = pts => pts.map(([x, y, r]) => [x + fx, y + fy, r]);
      S(circ(0, 27.6, 19.4, 18.4), C.WINE_D);
      if (fx < 1.2) ear(-10.6, 33, skin);
      if (fx > -1.2) ear(10.6, 33, skin);
      S(circ(0, 32, 10.6, 11.6), skin);
      S(
        {p: [...arc(0, 28.4, 11.4, 9.6, 180, 360), ...arc(0, 28.4, 11.4, 3.2, 0, -180).slice(1, -1)], z: true},
        C.WINE_D,
        {lw: 0.95},
      );
      if (w.shades) glasses(...w.shades)(fx, fy, 32);
      else {
        S(
          rpoly(
            q([
              [-10, 29.6],
              [-0.9, 29.6],
              [-1.6, 35.2, 2.6],
              [-8.6, 35.6, 2.6],
            ]),
            1.2,
          ),
          '#1d0719',
          {lw: 0.75},
        );
        S(
          rpoly(
            q([
              [10, 29.6],
              [0.9, 29.6],
              [1.6, 35.2, 2.6],
              [8.6, 35.6, 2.6],
            ]),
            1.2,
          ),
          '#1d0719',
          {lw: 0.75},
        );
      }
      L(
        [
          curve(
            q([
              [-9.4, 27.8],
              [-5.6, 26.4],
              [-2, 27.6],
            ]),
          ),
          curve(
            q([
              [2, 26.8],
              [5.8, 25.2],
              [9.4, 26.8],
            ]),
          ),
        ],
        {lw: 0.9},
      );
      L(
        curve([
          [-1.9 + fx * 1.5, 36.8 + fy],
          [fx * 1.5, 38.1 + fy],
          [1.9 + fx * 1.5, 36.8 + fy],
        ]),
        {lw: 0.7},
      );
      // a wide grin
      S({p: [[-4.6 + fx, 39.8 + fy], ...arc(fx, 39.8 + fy, 4.6, 3.2, 0, 180)], z: true}, C.IVORY, {lw: 0.75});
      if (w.hat) w.hat();
    };
    s.order = [
      'legs',
      'torso',
      'uR',
      'fR',
      'head',
      ['bass', [38, 163.4], () => K.doubleBass(m)],
      ['armR-fore', s.arms.R[0], () => K.fretFingers(m, 110.5, skin, 1)],
      'uL',
      'fL',
    ];
    fig(id, dress(s, w));
  };

  // ---------- the drummer ----------
  B.drummer = (id, {look = [-1, 0], hall = false, pose = '', wear = ''} = {}) => {
    const w = worn(wear, 'drums');
    const skin = '#b56d49';
    const HH = [-57, 76]; // the hi-hat
    const s = {
      skin,
      top: C.TEAL,
      sleeve: 0.5,
      hip: [2, 101],
      chest: [1, 81],
      sh: hall ? [-3, 60] : [-5, 61],
      tilt: (hall ? 5 : -8) + 0,
      arms:
        pose === 'up'
          ? {
              L: [
                [-32, 60],
                [-37, 40],
              ],
              R: [
                [27, 58],
                [33, 39],
              ],
            }
          : pose === 'calm'
            ? {
                L: [
                  [-24, 87],
                  [-27, 104],
                ],
                R: [
                  [21, 87],
                  [24, 104],
                ],
              }
            : {
                L: [
                  [-22, 88],
                  [-38, 74],
                ],
                R: [
                  [27, 58],
                  [33, 39],
                ],
              },
    };
    // each fist holds its stick: the stick is drawn first, the fist closes over it
    const stick = (c, a, flip, back, len) => {
      const v =
        flip > 0
          ? [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)]
          : [Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)];
      S(chain([add(c, mul(v, -back)), add(c, mul(v, len))], [1.9, 1.5]), C.IVORY, {lw: 0.75});
    };
    const up = pose === 'up',
      calm = pose === 'calm',
      hL = add(s.arms.L[1], up ? [-1.5, -4.6] : calm ? [-0.6, 4.6] : [-1.7, -4.7]),
      hR = add(s.arms.R[1], calm ? [0.6, 4.6] : [2.5, -4.3]),
      aL = up ? -115 : calm ? 100 : -110,
      aR = calm ? 80 : -60;
    s.held = {
      L: () => stick(hL, aL, up ? 1 : -1, 4, up ? 24 : 20),
      R: () => stick(hR, aR, calm ? 1 : -1, 4, calm ? 20 : 25),
    };
    s.hands = {L: () => K.fist(frame(hL, aL, up ? 1 : -1), skin), R: () => K.fist(frame(hR, aR, calm ? 1 : -1), skin)};
    s.legs = () => {
      S(
        chain(
          [
            [2, 106],
            [2, 150],
          ],
          3,
          'ff',
        ),
        C.NIGHT,
        {lw: 0.8},
      );
      S(
        rpoly(
          [
            [-13, 100],
            [17, 100],
            [16, 107],
            [-12, 107],
          ],
          2.6,
        ),
        C.WINE_D,
        {lw: 0.95},
      );
      for (const sx of [-1, 1]) {
        S(
          rpoly(
            [
              [2 + sx * 9, 152],
              [2 + sx * 20, 152],
              [2 + sx * 21, 159],
              [2 + sx * 9, 159],
            ],
            2,
          ),
          C.IVORY,
          {lw: 0.9},
        );
        S(
          chain(
            [
              [2 + sx * 7, 103],
              [2 + sx * 14, 128],
              [2 + sx * 15, 154],
            ],
            [11, 10, 8],
            'rf',
          ),
          PLUM,
          {lw: 1},
        );
      }
    };
    s.torso = () =>
      L(
        curve([
          [-4, 66],
          [0, 70],
          [5, 65],
        ]),
        {lw: 0.5},
      );
    s.head = () =>
      at(0, -4, () => {
        const fx = look[0] * 2.2,
          fy = look[1] * 1.2,
          q = pts => pts.map(([x, y]) => [x + fx, y + fy]);
        if (fx < 1.2) ear(-10.8, 37.4, skin);
        if (fx > -1.2) ear(10.8, 37.4, skin);
        S(circ(0, 36, 10.8, 11.6), skin);
        S({p: [...arc(0, 33, 11.6, 11, 180, 360)], z: true}, PLUM, {lw: 0.95});
        if (w.band !== null)
          S(
            rpoly(
              [
                [-11.8, 29.6],
                [11.8, 29.6],
                [11.6, 33.6],
                [-11.6, 33.6],
              ],
              1,
            ),
            w.band || C.PINK,
            {lw: 0.95},
          );
        F([circ(-4.4 + fx, 37.9 + fy, 1.3), circ(4.4 + fx, 37.9 + fy, 1.3)], PLUM, {still: true});
        L(
          [
            curve(
              q([
                [-7.4, 35.9],
                [-4.6, 34.7],
                [-2.2, 35.4],
              ]),
            ),
            curve(
              q([
                [1.8, 35.2],
                [4.4, 34.4],
                [7, 35.6],
              ]),
            ),
          ],
          {lw: 0.8},
        );
        L(
          curve([
            [fx * 1.5, 38.4 + fy],
            [fx * 1.5 + Math.sign(fx || 1) * 1.7, 40.2 + fy],
            [fx * 1.5 + Math.sign(fx || 1) * 0.2, 40.5 + fy],
          ]),
          {lw: 0.65},
        );
        if (pose === 'calm')
          L(
            curve(
              q([
                [-3.8, 42.4],
                [0, 44],
                [4, 42],
              ]),
            ),
            {lw: 0.95},
          );
        else S({p: [[-5 + fx, 41.6 + fy], ...arc(fx, 41.6 + fy, 5, 4.2, 0, 180)], z: true}, C.IVORY, {lw: 0.75});
        if (w.hat) w.hat();
      });
    const kitBack = () => {
      L(
        [
          open([HH, [HH[0], 150]]),
          open([
            [51, 69],
            [51, 150],
          ]),
        ],
        {lw: 1.1},
      );
      L(
        [
          open([
            [HH[0], 148],
            [HH[0] - 9, 163],
          ]),
          open([
            [HH[0], 148],
            [HH[0] + 8, 163],
          ]),
          open([
            [51, 148],
            [42, 163],
          ]),
          open([
            [51, 148],
            [60, 163],
          ]),
        ],
        {lw: 1},
      );
      S(circ(HH[0], HH[1] + 1.4, 13.6, 2.7), C.BRASS, {lw: 0.95});
      S(circ(HH[0], HH[1] - 1.2, 13.6, 2.7), C.BRASS, {lw: 0.95});
      S(circ(51, 68, 15.6, 3.2, -7), C.BRASS, {lw: 0.95});
      F([circ(HH[0], HH[1] - 2.6, 1.5, 1.1), circ(51, 66.4, 1.6, 1.2)], PLUM, {still: true});
    };
    const kitFront = () => {
      L(
        [
          open([
            [29, 128],
            [26, 163],
          ]),
          open([
            [45, 128],
            [49, 163],
          ]),
        ],
        {lw: 1},
      );
      S(
        rpoly(
          [
            [27, 102],
            [47, 102],
            [47, 138],
            [27, 138],
          ],
          2,
        ),
        C.ROSE,
      );
      S(
        rpoly(
          [
            [25.6, 99.6],
            [48.4, 99.6],
            [48.4, 104],
            [25.6, 104],
          ],
          1.6,
        ),
        C.IVORY,
        {lw: 0.95},
      );
      L(
        [
          open([
            [-36.5, 119],
            [-36.5, 146],
          ]),
          open([
            [-36.5, 146],
            [-46, 163],
          ]),
          open([
            [-36.5, 146],
            [-29, 163],
          ]),
        ],
        {lw: 1},
      );
      S(
        rpoly(
          [
            [-46, 105],
            [-27, 105],
            [-27, 119],
            [-46, 119],
          ],
          2,
        ),
        C.PINK,
      );
      S(
        rpoly(
          [
            [-47.4, 102.6],
            [-25.6, 102.6],
            [-25.6, 107],
            [-47.4, 107],
          ],
          1.6,
        ),
        C.IVORY,
        {lw: 0.95},
      );
      S(circ(0, 133, 31, 31), C.ROSE);
      S(circ(0, 133, 25.4, 25.4), C.IVORY, {lw: 0.95});
      S(circ(0, 133, 7.6, 7.6), C.PINK, {lw: 0.7});
      L(
        [
          curve([
            [-17, 122],
            [-19.6, 130],
            [-18.6, 139],
          ]),
          curve([
            [-13.6, 143],
            [-9, 148.6],
          ]),
        ],
        {lw: 0.5},
      );
      for (const sx of [-1, 1]) {
        S(
          rpoly(
            [
              [sx * 2.6, 89],
              [sx * 23.4, 89],
              [sx * 22.6, 103.4],
              [sx * 3.4, 103.4],
            ],
            2,
          ),
          C.PINK,
        );
        S(
          rpoly(
            [
              [sx * 1.4, 86.4],
              [sx * 24.6, 86.4],
              [sx * 24.6, 91],
              [sx * 1.4, 91],
            ],
            1.6,
          ),
          C.IVORY,
          {lw: 0.95},
        );
      }
      S(
        rpoly(
          [
            [-34, 160],
            [-27, 160],
            [-27, 164],
            [-34, 164],
          ],
          1,
        ),
        PLUM,
        {lw: 0.5},
      );
      S(
        rpoly(
          [
            [27, 160],
            [34, 160],
            [34, 164],
            [27, 164],
          ],
          1,
        ),
        PLUM,
        {lw: 0.5},
      );
    };
    s.order = [
      ['kit', [0, 133], kitBack],
      'legs',
      'torso',
      'head',
      'uL',
      'fL',
      'uR',
      'fR',
      ['kit', [0, 133], kitFront],
    ];
    fig(id, dress(s, w));
  };

  // ---------- the guitarist ----------
  B.guitarist = (id, {look = [1, 0], hall = false, wear = ''} = {}) => {
    const w = worn(wear, 'guitar');
    const skin = '#f3bd9c',
      hair = '#a82a2a';
    const o = [0, 90],
      m = frame(o, -36, 1, 1.25),
      m1 = frame(o, -36, 1);
    const s = {
      skin,
      top: C.IVORY,
      sleeve: 0.42,
      hip: [-4, 92],
      chest: hall ? [-3, 72] : [-2, 72],
      sh: hall ? [2, 54] : [5, 54.6],
      tilt: hall ? -5 : 9,
      arms: {
        L: [
          [-24, 75],
          [-9, 80.5],
        ],
        R: [
          [25, 83],
          [32.8, 71.8],
        ],
      },
      hands: {
        L: wr => K.handOpen(frame(add(wr, [0.7, 0.5]), 30, 1), skin, {spread: 2, long: 0.86}),
        R: wr => S(circ(wr[0] + 0.6, wr[1] - 1.4, 3.8, 3.4, -36), skin, {lw: 0.75}),
      },
    };
    s.legs = legs({
      hip: s.hip,
      tilt: 4,
      col: C.BLUE,
      shoe: C.ROSE,
      L: [[-16, 124], [-13, 156], -1, hall ? 0 : 14],
      R: [[4, 126], [5, 157], 1],
      skin,
      ...w.legs,
    });
    s.torso = t =>
      F(
        [10, 20, 30].map(d => across(s, d)),
        null,
        {stroke: C.ROSE, sw: 3.4, clip: t},
      );
    const hairBack = () => {
      S(
        rpoly(
          [
            [-13, 25],
            [-6, 20.6],
            [6, 20.6],
            [13, 25],
            [15.4, 46],
            [18, 66, 4],
            [6, 68],
            [-6, 68],
            [-18, 66, 4],
            [-15.4, 46],
          ],
          6,
        ),
        hair,
      );
      L(
        [
          curve([
            [-14.6, 44],
            [-15, 54],
            [-16, 62],
          ]),
          curve([
            [14.4, 46],
            [15.6, 56],
          ]),
        ],
        {lw: 0.5},
      );
    };
    s.head = () => {
      const fx = look[0] * 2.2,
        fy = look[1] * 1.2,
        q = pts => pts.map(([x, y]) => [x + fx, y + fy]);
      S(circ(0, 32, 10.6, 11.6), skin);
      S(
        rpoly(
          [
            [-12, 33, 1],
            [-11.6, 23],
            [-4.6, 18.4],
            [5, 18.4],
            [11.6, 23],
            [12, 33, 1],
            [8, 27.4, 3],
            [0.6, 23.6, 2],
            [-5, 28.6, 3],
          ],
          3,
        ),
        hair,
        {lw: 0.95},
      );
      F([circ(-4.4 + fx, 34.8 + fy, 1.25), circ(4.4 + fx, 34.8 + fy, 1.25)], PLUM, {still: true});
      L(
        [
          curve(
            q([
              [-7.4, 33.4],
              [-5.2, 32.8],
              [-3, 33.1],
            ]),
          ),
          curve(
            q([
              [1.8, 33.1],
              [4.4, 32.8],
              [6.6, 33.4],
            ]),
          ),
          curve(
            q([
              [-7.6, 30.9],
              [-5.2, 30.1],
              [-2.6, 30.8],
            ]),
          ),
          curve(
            q([
              [2, 30.6],
              [4.4, 30],
              [7, 31],
            ]),
          ),
        ],
        {lw: 0.6},
      );
      L(
        curve([
          [fx * 1.5, 35.8 + fy],
          [fx * 1.5 + Math.sign(fx || 1) * 1.4, 37.6 + fy],
          [fx * 1.5, 38 + fy],
        ]),
        {lw: 0.6},
      );
      L(
        curve(
          q([
            [-3.6, 39.4],
            [0, 41.4],
            [4, 39.2],
          ]),
        ),
        {lw: 0.9},
      );
      F(
        q([
          [-7.4, 37.4],
          [-8.4, 38.6],
          [-6.4, 38.8],
          [6.6, 37.2],
          [7.8, 38.4],
        ]).map(([x, y]) => circ(x, y, 0.45)),
        '#c97a5c',
        {still: true},
      );
      if (w.hat) w.hat();
    };
    const g = add(s.sh, mul(unit(sub(s.sh, s.chest)), 2.5));
    s.order = [
      ['head', g, () => pic.rot(g[0], g[1], s.tilt, () => at(g[0], g[1] - 46, hairBack))],
      'legs',
      'torso',
      'head',
      'uR',
      'fR',
      ['guitar', o, () => K.guitar(m)],
      ['armR-fore', s.arms.R[0], () => K.fretFingers(m1, 36, skin, 1)],
      'uL',
      'fL',
    ];
    fig(id, dress(s, w));
  };

  // ---------- the soloist ----------
  // plays: flute, violin, cello or sax. The body is the same for all of them, so only the head and what is in front of it are drawn anew.
  B.soloist = (id, {plays = 'flute', look = [-1, 0], wear = ''} = {}) => {
    const w = worn(wear, 'flute');
    const skin = '#e3b083';
    const s = {
      skin,
      top: C.PINK,
      sleeve: 0,
      hip: [5, 93],
      chest: [4, 73],
      sh: [-4, 55],
    };
    const grip = (x, y, turn, side = 1) => K.fist(frame([x, y], turn, side), w.glove || skin);
    // tilt: of the head. arms, hands: as in fig(). front: what lies over the body, from the back to the front
    const POSE = {
      // out to her right from just under the lip, hanging a little
      flute: {
        tilt: -10,
        arms: {
          L: [
            [-32, 79],
            [-39, 60.5],
          ],
          R: [
            [11, 80],
            [-19, 60],
          ],
        },
        hands: {L: () => grip(-39.3, 53.5, -8), R: () => grip(-21.4, 51.9, -8)},
        front: ['uR', ['flute', [1, 48.4], flute], 'fR', 'uL', 'fL'],
      },
      // on her left shoulder, under the chin
      violin: {
        tilt: 9,
        arms: {
          L: [
            [-27, 82],
            [-4, 85],
          ],
          R: [
            [31, 84],
            [36, 66],
          ],
        },
        hands: {L: () => grip(1, 83, -10), R: () => grip(37, 60.5, -80)},
        front: ['uR', ['violin', [3, 51], violin], 'fR', 'uL', ['bow', [2, 83], () => bow([0, 87], [31, 22])], 'fL'],
      },
      // it stands on the floor and leans on her
      cello: {
        tilt: 6,
        arms: {
          L: [
            [-29, 84],
            [-27, 105],
          ],
          R: [
            [31, 86],
            [16, 78],
          ],
        },
        hands: {L: () => grip(-26, 110, 80), R: () => grip(11.5, 76, 200)},
        front: [
          'uR',
          ['cello', [0, 163], () => at(0, 163.4, () => K.doubleBass(frame([0, 0], -84, 1), '#a8432b'), 0.78)],
          'fR',
          'uL',
          ['bow', [-26, 110], () => bow([-32, 113], [42, 108])],
          'fL',
        ],
      },
      sax: {
        tilt: -8,
        arms: {
          L: [
            [-30, 84],
            [-16, 92],
          ],
          R: [
            [17, 82],
            [-4, 70],
          ],
        },
        hands: {L: () => grip(-11.4, 91.4, 0), R: () => grip(-9.4, 68, 195)},
        front: ['uR', ['sax', [-3, 48], sax], 'fR', 'uL', 'fL'],
      },
    };
    const pose = POSE[plays];
    Object.assign(s, {
      tilt: pose.tilt,
      arms: pose.arms,
      hands: pose.hands,
      order: ['legs', 'torso', 'head', ...pose.front],
    });
    s.legs = legs({
      hip: s.hip,
      tilt: 3,
      w: 14.5,
      col: C.PINK,
      shoe: C.BUTTER,
      L: [[-3, 126], [-5, 157], -1],
      R: [[16, 124], [20, 155], 1, -9],
      skin,
      ...w.legs,
    });
    s.torso = (t, g) => {
      const d =
        Math.hypot(s.sh[0] - s.chest[0], s.sh[1] - s.chest[1]) +
        Math.hypot(s.chest[0] - s.hip[0], s.chest[1] - s.hip[1]);
      F(across(s, d - 2.9), null, {stroke: PLUM, sw: 6.2, clip: t});
      S(circ(...along(s, d - 3.4), 3, 3.2), C.BUTTER, {lw: 0.6});
      // the neckline
      S(
        map(
          rpoly(
            [
              [-6.6, -1],
              [6.6, -1],
              [0, 7.6, 2],
            ],
            1,
          ),
          frame(s.sh, ang([0, 0], g.perp)),
        ),
        skin,
        {lw: 0.75},
      );
    };
    s.head = () => {
      const fx = look[0] * 2.2,
        fy = look[1] * 1.2,
        q = pts => pts.map(([x, y]) => [x + fx, y + fy]);
      S(circ(0.6, 14.6, 6.4, 6), PLUM);
      if (fx < 1.2) {
        ear(-10.4, 33.4, skin);
        F(circ(-10.8, 37.4, 1.3), C.BUTTER);
      }
      if (fx > -1.2) {
        ear(10.4, 33.4, skin);
        F(circ(10.8, 37.4, 1.3), C.BUTTER);
      }
      S(circ(0, 32, 10.4, 11.6), skin);
      S(
        rpoly(
          [
            [-11.6, 32, 1],
            [-11.4, 24],
            [-5.6, 19],
            [0, 18.2],
            [5.6, 19],
            [11.4, 24],
            [11.6, 32, 1],
            [8.6, 26.6, 3],
            [2, 24, 2],
            [-5.4, 25.6, 3],
            [-9, 28.6],
          ],
          3,
        ),
        PLUM,
      );
      if (w.hat) w.hat();
      {
        // open eyes with lashes, to look at somebody
        F([circ(-4.4 + fx, 34.2 + fy, 1.3), circ(4.4 + fx, 34.2 + fy, 1.3)], PLUM, {still: true});
        L(
          [
            curve(
              q([
                [-7.2, 33],
                [-4.6, 32],
                [-2.2, 32.6],
              ]),
            ),
            curve(
              q([
                [2, 32.6],
                [4.4, 32],
                [7, 33],
              ]),
            ),
          ],
          {lw: 0.7},
        );
      }
      L(
        [
          curve(
            q([
              [-7.4, 30.6],
              [-5, 29.2],
              [-2.4, 28.8],
            ]),
          ),
          curve(
            q([
              [2.4, 28.8],
              [5, 29.2],
              [7.4, 30.6],
            ]),
          ),
        ],
        {lw: 0.8},
      );
      L(
        curve([
          [fx * 1.5, 35.6 + fy],
          [fx * 1.5 + Math.sign(fx || -1) * 1.3, 37.2 + fy],
          [fx * 1.5, 37.6 + fy],
        ]),
        {lw: 0.6},
      );
      F(circ(6 + fx, 39.4 + fy, 0.55), PLUM, {still: true});
      // the lips on the flute or the sax, or a small smile
      if (plays === 'flute' || plays === 'sax') F(circ(fx, 40.6 + fy, 1.7, 1.1), C.CORAL, {still: true});
      else
        L(
          curve(
            q([
              [-3, 39.6],
              [0, 41.2],
              [3.4, 39.2],
            ]),
          ),
          {lw: 0.85},
        );
    };
    function flute() {
      const from = [1, 48.4],
        to = [-55, 53.6],
        on = k => lerp(from, to, k);
      S(chain([from, to], [3.4, 3], 'ff'), C.IVORY, {lw: 0.8, wob: 0.2});
      const across2 = k => frame(on(k), ang(from, to));
      F(
        [0.3, 0.86].map(k =>
          map(
            rpoly(
              [
                [-1.1, -2.1],
                [1.1, -2.1],
                [1.1, 2.1],
                [-1.1, 2.1],
              ],
              0.4,
            ),
            across2(k),
          ),
        ),
        C.BUTTER,
      );
      L(
        [0.3, 0.86].map(k =>
          map(
            rpoly(
              [
                [-1.1, -2.1],
                [1.1, -2.1],
                [1.1, 2.1],
                [-1.1, 2.1],
              ],
              0.4,
            ),
            across2(k),
          ),
        ),
        {lw: 0.5},
      );
      S(
        [0.5, 0.56, 0.62, 0.8].map(k => circ(...add(on(k), [0, -1.5]), 1.5, 1.1)),
        C.BUTTER,
        {lw: 0.5},
      );
    }
    function violin() {
      const m = frame([3, 51], 13, 1),
        half = [
          [0, 3],
          [3, 7],
          [8, 7.6],
          [12.6, 4.8],
          [18, 6.6],
          [23, 5.6],
          [25.6, 1.4],
        ];
      S(
        map(
          chain(
            [
              [24, 0],
              [42, 0],
            ],
            [2.8, 2.4],
            'fr',
          ),
          m,
        ),
        PLUM,
        {lw: 0.6},
      );
      S(map(circ(43, 0, 2.3), m), '#b9592b', {lw: 0.7});
      S(map(curve([...half, ...half.toReversed().map(([u, v]) => [u, -v])], true), m), '#b9592b', {lw: 0.9});
      S(
        map(
          rpoly(
            [
              [1, -1.4],
              [8, -1.8],
              [8, 1.8],
              [1, 1.4],
            ],
            0.6,
          ),
          m,
        ),
        PLUM,
        {lw: 0.4},
      );
      L(
        [-1, 1].map(k =>
          map(
            curve([
              [10.6, k * 3.4],
              [12.8, k * 2.8],
              [15, k * 3.6],
            ]),
            m,
          ),
        ),
        {lw: 0.6},
      );
      L(
        [-0.7, 0.7].map(v =>
          map(
            open([
              [8, v],
              [41, v * 0.8],
            ]),
            m,
          ),
        ),
        {lw: 0.4, ink: C.IVORY},
      );
    }
    // from the hand to the tip
    function bow(from, to) {
      const m = frame(from, ang(from, to), 1),
        len = Math.hypot(...sub(to, from));
      L(
        map(
          open([
            [3, -2.4],
            [len - 1, -1.6],
          ]),
          m,
        ),
        {lw: 0.9, ink: C.IVORY},
      );
      L(
        map(
          curve([
            [0, 0],
            [len / 2, 0.8],
            [len, 0],
          ]),
          m,
        ),
        {lw: 1.5},
      );
      L(
        [
          [2, -2.6],
          [len, -2],
        ].map(([u, v]) =>
          map(
            open([
              [u, 0],
              [u, v],
            ]),
            m,
          ),
        ),
        {lw: 1.3},
      );
    }
    function sax() {
      const mg = pic.newMerge();
      S(
        chain(
          [
            [-2.4, 48.6],
            [-8, 49.4],
          ],
          [2.6, 3.2],
          'ff',
        ),
        PLUM,
        {lw: 0.6},
      );
      // the neck and the long tube, then the bow at the bottom and the bell that opens upwards
      S(
        chain(
          [
            [-7, 49.2],
            [-13, 49.6],
            [-15, 55],
            [-14, 76],
            [-13, 100],
            [-17, 108.6],
            [-25, 108],
            [-30, 100],
            [-33, 91],
            [-37, 81],
          ],
          [3, 3.4, 4.4, 6.4, 8.4, 9.6, 10, 10, 11, 18],
          'ff',
        ),
        C.BUTTER,
        {merge: mg},
      );
      S(map(circ(0, 0, 2.2, 8.6), frame([-37.2, 80.6], -114, 1)), C.BRASS, {lw: 0.8});
      S(
        [62, 76, 82, 99].map(y => circ(-14.2 + (y - 60) * 0.03, y, 1.9)),
        C.IVORY,
        {lw: 0.6},
      );
    }
    fig(id, dress(s, w));
  };

  // ---------- you, from behind at the piano ----------
  B.you = (id, {grand = false, hall = false, face = 1, gala = false, piano = '', wear = ''} = {}) => {
    const w = worn(wear, 'you');
    const skin = '#c98a63';
    const s = {
      skin,
      top: C.IVORY,
      sleeve: 0.5,
      w: [32, 32, 34],
      hip: [-3, 97],
      chest: [2, 77],
      sh: [11, 56.5],
      tilt: 15,
      arms: {
        L: [
          [-21, 82],
          [-29, 85.5],
        ],
        R: [
          [41, 74],
          [48, 85],
        ],
      },
      hands: {
        L: wr =>
          K.handOpen(frame(add(wr, [-0.4, -0.9]), -84, -1), skin, {spread: 2, lw: 0.75, long: 0.42, thumb: false}),
        R: wr => K.handOpen(frame(add(wr, [0.4, -0.9]), -96, 1), skin, {spread: 2, lw: 0.75, long: 0.42, thumb: false}),
      },
    };
    const {col: cloth = C.BLUE, shoe = C.IVORY, shorts, fold, trim} = w.legs || {};
    const limb = pts => {
      const side = Math.sign(pts[1][0]);
      if (shorts) {
        S(chain(pts, [9, 8.4, 6.8], 'ff'), skin);
        S(chain([pts[0], lerp(pts[0], pts[1], 0.9)], [12, 13], 'ff'), cloth);
        return;
      }
      const t = S(chain(pts, [11, 10, 8.4], 'ff'), cloth);
      if (trim) trim(t, pts, 11, side);
      if (fold) L(curve(pts.map(([x, y]) => [x + side * 1.6, y])), {lw: 0.8, ink: fold});
    };
    s.legs = () => {
      // the left foot is tucked back under the stool on its toes, the right one is out to the side, keeping time
      S(
        rpoly(
          [
            [-19, 150],
            [-10, 153],
            [-9.4, 163.6],
            [-17, 163.6],
          ],
          2.4,
        ),
        shoe,
        {lw: 0.95},
      );
      limb([
        [-9, 104],
        [-18, 131],
        [-14, 154],
      ]);
      S(
        map(
          rpoly(
            [
              [-5, -4],
              [6, -4.4],
              [15, 1.8, 2.6],
              [15, 5.6],
              [-5, 5.6],
            ],
            1.8,
          ),
          frame([26, 157], -14),
        ),
        shoe,
        {lw: 0.95},
      );
      limb([
        [7, 104],
        [27, 128],
        [26, 156],
      ]);
      const bw = grand ? 21 : 12.6;
      for (const sx of [-1, 1])
        S(
          chain(
            [
              [sx * bw, 108],
              [sx * (bw + (grand ? 1.5 : 4.4)), 163.6],
            ],
            [3.6, 3],
            'ff',
          ),
          grand ? C.PIANO : C.BROWN_D,
          {lw: 0.95},
        );
      if (!grand)
        S(
          chain(
            [
              [-15.6, 136],
              [15.6, 136],
            ],
            2.4,
            'ff',
          ),
          C.BROWN_D,
          {lw: 0.7},
        );
      S(
        grand
          ? rpoly(
              [
                [-25, 101],
                [25, 101],
                [24, 109.6],
                [-24, 109.6],
              ],
              2.4,
            )
          : rpoly(
              [
                [-17.6, 101],
                [17.6, 101],
                [16.6, 109.6],
                [-16.6, 109.6],
              ],
              3,
            ),
        C.ROSE,
      );
      S(
        rpoly(
          [
            [-17, 88],
            [14.5, 88],
            [17.5, 104, 5],
            [-19, 104, 5],
          ],
          2,
        ),
        cloth,
      );
    };
    s.torso = (t, g) => {
      const mid = along(s, 18),
        low = along(s, 44);
      F([open([add(g.J(-1), mul(g.perp, 3)), mid, add(g.J(1), mul(g.perp, -3))]), open([mid, low])], null, {
        stroke: C.ROSE,
        sw: 3.2,
        clip: t,
        cap: 'round',
      });
      F(across(s, 40.5), null, {stroke: C.ROSE, sw: 4.4, clip: t});
      L(
        [
          curve([
            [-12, 78],
            [-9.6, 84],
            [-10.6, 89],
          ]),
          curve([
            [11.6, 79],
            [10, 85],
          ]),
        ],
        {lw: 0.5},
      );
    };
    s.head = () =>
      at(0, -2, () => {
        // seen from behind, the face in profile: to the right, or with face -1 to the left
        const X = x => x * face,
          P = pts => pts.map(([x, y, r]) => [X(x), y, r]);
        const mg = pic.newMerge();
        S(
          rpoly(
            P([
              [9.5, 32.5],
              [14.8, 37.6, 1],
              [10, 39.6],
            ]),
            0.6,
          ),
          skin,
          {merge: mg},
        );
        S(circ(0, 34, 11.6, 12.2), skin, {merge: mg});
        S(
          rpoly(
            P([
              [-12.4, 29],
              [-3, 29],
              [-3.4, 40],
              [-6.4, 46.6],
              [-11.4, 42.6],
            ]),
            2.6,
          ),
          C.WINE_D,
          {lw: 0.95},
        );
        F(circ(X(6.8), 35, 1.25), PLUM, {still: true});
        S(
          {
            p: P([
              [4.4, 40.2],
              [10.4, 39.8],
              [9.4, 42.6],
              [6.6, 43.6],
            ]),
            z: true,
          },
          C.IVORY,
          {lw: 0.7},
        );
        L(
          curve(
            P([
              [4.4, 32],
              [7, 31],
              [9.6, 31.6],
            ]),
          ),
          {lw: 0.8},
        );
        const {capCol = [C.ROSE, C.PINK], phones = [C.WINE, C.PINK]} = w;
        if (w.cap) w.cap();
        else {
          S(
            rpoly(
              P([
                [7, 25.6],
                [21.6, 27.6, 1.2],
                [22, 30.4, 1.2],
                [7, 30.6],
              ]),
              0.6,
            ),
            capCol[0],
            {lw: 0.95},
          );
          S({p: [[-12.6, 30.6], ...arc(0, 30.6, 12.4, 12.6, 180, 360), [12.4, 30.6]], z: true}, capCol[0]);
          S(
            rpoly(
              [
                [-12.6, 26.4],
                [12.4, 26.4],
                [12.4, 30.8],
                [-12.6, 30.8],
              ],
              0.8,
            ),
            capCol[1],
            {lw: 0.95},
          );
        }
        if (w.hat) w.hat();
        if (phones) {
          S(
            chain(
              P([
                [-1.6, 34],
                [-2.2, 17.6],
              ]),
              3.2,
              'ff',
            ),
            C.WINE_D,
            {lw: 0.95},
          );
          S(circ(X(-1.6), 36.6, 5.2, 5.6), phones[0], {lw: 0.95});
          S(circ(X(-1.6), 36.6, 2.4, 2.7), phones[1], {lw: 0.6});
        } else S(circ(X(-1.6), 37.4, 2.8, 3.4), skin, {lw: 0.75});
      });
    if (gala) {
      // the dream: tails, white cuffs and collar, a bow tie, hair combed back, no cap
      const SUIT = '#2f2358',
        FOLD = '#8d80c4',
        HAIR = C.WINE_D;
      s.top = SUIT;
      s.sleeve = 1;
      const cuff = (side, r) => (wr, el) => {
        const d = unit(sub(wr, el)),
          e = add(wr, mul(d, -7.6));
        S(chain([add(wr, mul(d, -8.4)), add(wr, mul(d, -1.6))], [8, 7.8], 'ff'), C.IVORY, {lw: 0.75});
        S(chain([el, e], [9, 8], 'rf'), SUIT, {linePath: {p: chain([el, e], [9, 8], 'ff').p, z: false}});
        F(circ(...add(wr, mul(d, -5)), 1.1), '#e09a1c', {still: true});
        K.handOpen(frame(add(wr, [r * 0.4, -0.9]), r < 0 ? -84 : -96, side), skin, {
          spread: 2,
          lw: 0.75,
          long: 0.42,
          thumb: false,
        });
      };
      s.hands = {L: cuff(-1, -1), R: cuff(1, 1)};
      s.legs = () => {
        S(
          rpoly(
            [
              [-19, 150],
              [-10, 153],
              [-9.4, 163.6],
              [-17, 163.6],
            ],
            2.4,
          ),
          PLUM,
          {lw: 0.95},
        );
        S(
          chain(
            [
              [-9, 104],
              [-18, 131],
              [-14, 154],
            ],
            [11, 10, 8.6],
            'ff',
          ),
          SUIT,
        );
        S(
          map(
            rpoly(
              [
                [-5, -4],
                [6, -4.4],
                [15, 1.8, 2.6],
                [15, 5.6],
                [-5, 5.6],
              ],
              1.8,
            ),
            frame([26, 157], -14),
          ),
          PLUM,
          {lw: 0.95},
        );
        S(
          chain(
            [
              [7, 104],
              [27, 128],
              [26, 156],
            ],
            [11, 10, 8.6],
            'ff',
          ),
          SUIT,
        );
        L(
          [
            curve([
              [-21, 118],
              [-22.4, 131],
              [-17.6, 152],
            ]),
            curve([
              [20, 113],
              [31, 127],
              [29.6, 154],
            ]),
          ],
          {lw: 0.9, ink: FOLD},
        );
        // a buttoned velvet bench with gold legs
        for (const x of [-22, 22]) {
          S(
            chain(
              [
                [x, 108],
                [x * 0.94, 128],
                [x * 1.08, 158],
              ],
              [5.4, 3.4, 3],
              'ff',
            ),
            '#ffc42e',
            {lw: 0.95},
          );
          S(circ(x * 1.08, 160.6, 3), '#ffc42e', {lw: 0.75});
        }
        S(
          rpoly(
            [
              [-28, 100],
              [28, 100],
              [27, 108.6],
              [-27, 108.6],
            ],
            3.4,
          ),
          C.ROSE,
        );
        S(
          rpoly(
            [
              [-28, 107.6],
              [28, 107.6],
              [28, 111],
              [-28, 111],
            ],
            1,
          ),
          '#ffc42e',
          {lw: 0.75},
        );
        F(
          [-18, -6, 6, 18].map(x => circ(x, 104, 1.1)),
          '#ffc42e',
          {still: true},
        );
      };
      s.torso = (t, g) => {
        L(open([along(s, 6), along(s, 42)]), {lw: 0.8, ink: FOLD});
        L(
          [
            curve([
              [-12, 78],
              [-9.6, 84],
              [-10.6, 89],
            ]),
            curve([
              [11.6, 79],
              [10, 85],
            ]),
          ],
          {lw: 0.6, ink: FOLD},
        );
      };
      s.collar = (t, g) => {
        const q = (k, r) => add(add(g.P, mul(g.dir, k)), mul(g.perp, r));
        S(chain([q(-2.4, 0), q(3, 0)], [14.4, 12.4], 'ff'), C.IVORY, {lw: 0.8});
        S(rpoly([q(-11.5, -9), q(-11.5, 9), q(-1, 9.4), q(-3.4, 0), q(-1, -9.4)], 1.4), SUIT, {lw: 0.8});
      };
      const tails = () => {
        // the coat opens at the waist and hangs over the bench in two points
        S(
          rpoly(
            [
              [-20, 92],
              [-1.4, 95],
              [-3.4, 130],
              [-10, 143, 1],
              [-17, 128],
            ],
            2,
          ),
          SUIT,
        );
        S(
          rpoly(
            [
              [14, 91],
              [-1.4, 95],
              [1.4, 130],
              [9, 143, 1],
              [15, 127],
            ],
            2,
          ),
          SUIT,
        );
        L(
          [
            curve([
              [-14, 98],
              [-13, 114],
              [-11, 130],
            ]),
            curve([
              [9.6, 98],
              [10, 114],
              [9, 130],
            ]),
          ],
          {lw: 0.6, ink: FOLD},
        );
        S([circ(-8, 95.4, 1.7), circ(4.6, 95, 1.7)], '#ffc42e', {lw: 0.6});
      };
      s.head = () =>
        at(0, -2, () => {
          const mg = pic.newMerge();
          S(
            rpoly(
              [
                [9.5, 32.5],
                [14.8, 37.6, 1],
                [10, 39.6],
              ],
              0.6,
            ),
            skin,
            {merge: mg},
          );
          S(circ(0, 34, 11.6, 12.2), skin, {merge: mg});
          F(circ(7, 34.4, 1.25), PLUM, {still: true});
          S(
            {
              p: [
                [4.4, 40.2],
                [10.4, 39.8],
                [9.4, 42.6],
                [6.6, 43.6],
              ],
              z: true,
            },
            C.IVORY,
            {lw: 0.7},
          );
          L(
            curve([
              [4.8, 30.8],
              [7.2, 29.8],
              [9.8, 30.6],
            ]),
            {lw: 0.9},
          );
          // hair, combed back from the brow
          S(
            curve(
              [
                [10.6, 27.4],
                [8.6, 21],
                [1.6, 17.6],
                [-6.6, 18.6],
                [-13.4, 25],
                [-15, 34],
                [-13.6, 42.6],
                [-9, 46.4],
                [-5.4, 43],
                [-4.4, 36.6],
                [-1.6, 34],
                [-0.6, 29.4],
                [4.4, 27.6],
              ],
              true,
            ),
            HAIR,
          );
          L(
            [
              curve([
                [6, 23.6],
                [-1, 22],
                [-8, 26.4],
                [-11, 34],
              ]),
              curve([
                [2, 26],
                [-4.4, 27.4],
                [-7.6, 33.6],
                [-8.6, 41],
              ]),
            ],
            {lw: 0.6, ink: '#b06a96'},
          );
          S(circ(-1.6, 36.8, 2.8, 3.4), skin, {lw: 0.75});
          // the bow tie, under the chin
          S(
            [
              rpoly(
                [
                  [6.6, 49.6],
                  [13.4, 46],
                  [13.8, 53.4],
                ],
                1,
              ),
            ],
            C.PINK,
            {lw: 0.8},
          );
        });
      s.tilt = 10;
      s.order = [
        ['piano', [0, 86], K.galaGrand],
        'legs',
        'uL',
        'fL',
        'uR',
        'fR',
        'torso',
        ['tails', s.hip, tails],
        'head',
      ];
      return fig(id, s);
    }
    s.order = [
      ['piano', [0, 86], grand ? K.grand : () => K.upright(piano)],
      'legs',
      'uL',
      'fL',
      'uR',
      'fR',
      'torso',
      'head',
    ];
    fig(id, dress(s, w));
  };
  return B;
}
