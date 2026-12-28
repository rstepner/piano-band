// Waking from the dream, 9.3 seconds. The hall draws back, is cut out as a thought and shrinks to its place over your head: you are at home, asleep at your piano, in the dark.
// Your head sinks until your hands fall on the keys. That wakes you, the thought bursts and the light goes on.
// Last comes a card with the level that the dream found.

import {DREAM, NIGHT, frame, standing} from '../draw/places.js';
import {look} from '../play/shop.js';
import {edge, win} from '../screens/edges.js';
import {calm} from '../state.js';
import {CARD_IN, FADE_OUT, HOP, leftToRight, nod, strike, turns, whole} from './set.js';
import {claps, lullaby, pop, settle, slump, snore, switchOn} from './sounds.js';

const CUT = 1700, // the lullaby has its sixth beat, and the hall is on its way to a thought
  STEP = 800, // it gets smaller in three goes, this far apart
  GO = 300, // one of them
  EDGE = 1100, // an edge closes in on the hall, and is there with the first of them
  HOME = CUT + 2 * STEP + GO, // the hall is all in the thought
  AWAKE = HOME + 2900, // your hands fall on the keys
  LIGHT = AWAKE + 750,
  PULSE = STEP / 3, // of the music, so each go lands on a beat
  CLOSE = 1.6; // how much nearer you are while you sleep
const SNAP = 'cubic-bezier(.34,1.56,.64,1)', // a little too far, and back
  BACK = 'cubic-bezier(.8,0,.7,1)'; // slow at first: the edge is there before the picture of the hall ends at the sides
const FACE = [22, -125]; // the middle of it, from where you stand
// a closed eye, over the open one in the drawing of your head
const LID =
  '<g class="w-lid" visibility="hidden"><path d="M19.800-124.600h6.400v5h-6.400z" fill="#c98a63"/><path d="M20.400-122q2.400 2.200 5 0" fill="none" stroke="#35102e" stroke-width="1.100" stroke-linecap="round"/></g>';
const seen = [{visibility: 'visible'}, {visibility: 'visible'}];

// ---------- the pen of the pictures ----------
// What is drawn here looks like the pictures in art/, as drawing/lib.mjs makes them: an edge wanders, the weight of its line
// swells and thins, and the colour is printed a little beside the line. In units of the drawings.
const OFF = [-1.3, -0.9],
  LINE = 1.2,
  RIM = 3.5; // the paper round the picture in a thought
const wave = t => 0.5 + 0.28 * Math.sin(t) + 0.22 * Math.sin(2.31 * t + 1.7);
const warp = ([x, y]) => [
  x +
    0.55 * Math.sin(0.11 * y + 1.3) +
    0.4 * Math.sin(0.067 * x + 0.05 * y + 4) +
    0.22 * Math.sin(0.33 * y + 0.19 * x + 2),
  y +
    0.5 * Math.sin(0.093 * x + 0.7) +
    0.4 * Math.sin(0.061 * y - 0.045 * x + 2.2) +
    0.22 * Math.sin(0.29 * x - 0.23 * y + 5),
];
// The points round a cloud, rx by ry, its middle at 0 0. No bump is as long as the next, and without bumps it is a pebble.
// nth: every shape wanders in its own way
function cloud(rx, ry, bumps, nth = 0) {
  const n = Math.ceil(24 + (rx + ry) * 1.4),
    flat = (rx - ry) / (rx + ry) / 2; // a bump is as long on the flat sides as on the ends
  return Array.from({length: n}, (_, i) => {
    const t = (i / n) * 2 * Math.PI,
      [c, s] = [Math.cos(t), Math.sin(t)],
      along = t - flat * Math.sin(2 * t) + 0.12 * Math.sin(3 * t + nth),
      dent = bumps && (ry * 0.13 * (1 - Math.abs(Math.sin((bumps / 2) * along)))) / Math.hypot(c / rx, s / ry),
      // squarer than an ellipse
      [x, y] = warp([
        Math.sign(c) * Math.abs(c) ** 0.8 * rx - (dent * c) / rx + nth * 40,
        Math.sign(s) * Math.abs(s) ** 0.8 * ry - (dent * s) / ry + nth * 25,
      ]);
    return [x - nth * 40, y - nth * 25];
  });
}
const outline = p => `M${p.map(q => q.map(v => v.toFixed(2)).join(' ')).join('L')}Z`;
// a shape as it is printed: the colour, and the line beside it
function printed(p, nth = 0) {
  const n = p.length,
    [L, R] = [[], []];
  let far = 0;
  p.forEach(([x, y], i) => {
    const [ax, ay] = p[(i + n - 1) % n],
      [bx, by] = p[(i + 1) % n],
      half = (LINE * (0.62 + 0.8 * wave(far / 7.5 + nth * 1.7))) / 2 / Math.hypot(bx - ax, by - ay),
      [u, v] = [(by - ay) * half, (bx - ax) * half];
    L.push([x - u, y + v]);
    R.push([x + u, y - v]);
    far += Math.hypot(bx - x, by - y);
  });
  return `<path class="w-fill" transform="translate(${OFF})" d="${outline(p)}"/><path class="w-line" d="${outline(L)}${outline(R.reverse())}"/>`;
}
// a drawing on the screen: its middle, half its size in units, and the pixels in a unit
const drawn = (cls, x, y, hw, hh, px, art) =>
  `<svg class="${cls}" viewBox="${[-hw, -hh, 2 * hw, 2 * hh]}" style="left:${x - hw * px}px;top:${y - hh * px}px;width:${2 * hw * px}px;height:${2 * hh * px}px">${art}</svg>`;

// It goes on from the end of the dream: the whole orchestra has just played, and the hall claps.
// place: the garage. band: who is in already, when the dream is dreamt again. level: {name, says}, the words on the card
export function wake({place, band, level}) {
  // held upright: from further away, with room for the thought over your head
  const {w: W, h: H} = win,
    high = (420 * H) / W,
    view = win.up && [60, 238 - 0.66 * high, 420, high],
    [x, y, w] = view || frame(place, W / H, band.length),
    [px, py] = standing(place, W / H).you,
    u = W / w, // pixels in a unit of the drawing
    face = [(px + FACE[0] - x) * u, (py + FACE[1] - y) * u],
    // close by, your face is low on the left, clear of the thought. The picture still covers the screen.
    shift = [W * (win.up ? 0.34 : 0.2), H * (win.up ? 0.55 : 0.6)].map((to, i) =>
      Math.min(0, Math.max([W, H][i] * (1 - CLOSE), to - face[i] * CLOSE)),
    ),
    near = `translate(${shift[0]}px,${shift[1]}px) scale(${CLOSE})`,
    // where your face is while there is a thought. Who asked for no motion sees the thought in the still picture, from where that is seen.
    [size, fx, fy] = calm ? [u, ...face] : [u * CLOSE, ...face.map((v, i) => v * CLOSE + shift[i])],
    // the thought when it has come to rest: how big the hall is in it, and its middle
    [bw, bh] = win.up ? [W * 0.8, H * 0.21] : [W * 0.46, H * 0.52],
    [cx, cy] = [W * (win.up ? 0.5 : 0.64), H * (win.up ? 0.02 : 0.06) + edge.t + bh / 2],
    // The hall is in one layer all the way, as big as the screen, and its edge is drawn there once. At rest the layer is this small.
    z = Math.max(bw / W, bh / H),
    big = size / z, // pixels in a unit of the drawing, in that layer
    [rx, ry] = [bw / 2 / size, bh / 2 / size],
    hole = cloud(rx, ry, 11),
    // the hall is cut out along the points, so many times as wide and as high
    cut = (sx, sy) =>
      `polygon(${hole.map(([x, y]) => `${((x + OFF[0]) * big * sx + W / 2).toFixed(1)}px ${((y + OFF[1]) * big * sy + H / 2).toFixed(1)}px`)})`,
    // three puffs on the way from your head to the thought
    [dx, dy] = [fx - cx, fy - cy],
    rim = 1 / Math.hypot((dx * 2) / (bw + 2 * RIM * size), (dy * 2) / (bh + 2 * RIM * size)), // where the way crosses the edge
    skull = 1 - (26 * size) / Math.hypot(dx, dy),
    puffs = [10, 6.5, 4].map((r, i) => {
      const at = rim + (skull - rim) * [0.2, 0.55, 0.85][i];
      return drawn(
        'w-puff',
        cx + dx * at,
        cy + dy * at,
        r + 3,
        r + 3,
        size,
        printed(cloud(r * 1.08, r * 0.92, 0, i + 1), i + 1),
      );
    }),
    // what flies off when it bursts: shreds of its paper, all round
    shreds = Array.from({length: 13}, (_, i) => {
      const a = ((i + 0.35 * Math.sin(i * 5)) / 13) * 2 * Math.PI,
        [sx, sy] = [(rx + 9) * Math.cos(a), (ry + 9) * Math.sin(a)];
      return `<g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${((Math.atan2(sy, sx) * 180) / Math.PI + 12 * Math.sin(i * 3)).toFixed(1)})">${printed(cloud(5 + (i % 3) * 2, 2 + (i % 2) * 0.7, 0, i), i)}</g>`;
    }),
    // a start: three dashes over your head
    start = [-27, 0, 27].map(
      (a, i) => `<g transform="rotate(${a}) translate(0 -43)">${printed(cloud(2.2, 7.5, 0, i + 6), i)}</g>`,
    ),
    // the light is out, but for a little on you
    pool = cloud(70, 58, 0, 5).map(([x, y]) => [x + px + FACE[0] - 8, y + py + FACE[1] + 34]);
  return {
    html:
      `<div class="w-room">${whole(place, band.length, {
        view,
        extra: `<g class="w-night">${NIGHT}<path fill="#2b0c22" opacity=".6" fill-rule="evenodd" d="M-4000-4000h9000v9000h-9000z${outline(pool)}"/></g>`,
      })}</div>` +
      `<div class="w-thought${calm ? ' still' : ''}" aria-hidden="true">${puffs.join('')}` +
      `<div class="w-face" style="left:${fx}px;top:${fy}px;font-size:${size * 20}px"><b>z</b><b>z</b><b>z</b>${drawn('w-start', 0, 0, 60, 60, size, start.join(''))}</div>` +
      `<div class="w-bubble" style="translate:${cx - W / 2}px ${cy - H / 2}px;scale:${z}">` +
      drawn('w-cloud', W / 2, H / 2, W / 2 / big, H / 2 / big, big, printed(cloud(rx + RIM, ry + RIM, 11))) +
      `<div class="w-dream" style="clip-path:${cut(1, 1)}">${whole(DREAM, 0, {crowd: true, clap: true})}</div></div>` +
      drawn('w-burst', cx, cy, rx + 20, ry + 20, size, shreds.join('')) +
      `</div><div class="w-level"><h2>${level.name}</h2><p>${level.says}</p></div>`,
    length: LIGHT + 2050,
    act({all, move, cue}) {
      const me = '.w-room .me ',
        // the thought on its way: how far home from the middle of the screen, and how much of the way down to its size
        way = [
          [0, 0],
          [0.1, 0.25],
          [0.6, 0.62],
          [1, 1],
        ].map(
          ([far, small]) =>
            `translate(${((far - 1) * (cx - W / 2)) / z}px,${((far - 1) * (cy - H / 2)) / z}px) scale(${z ** (small - 1)})`,
        ),
        wide = [(1.6 * W * z) / bw, (1.6 * H * z) / bh]; // the edge is out of sight
      // ---------- the hall is cut out, and gets small in three goes ----------
      // It moves from the start, so that nothing stands still between the dream and this. The applause fades under the piano.
      [0.5, 0.4, 0.25, 0.12].forEach((v, k) => cue(t => claps(t, v), 100 + k * 500));
      for (const [k, sound] of lullaby(PULSE)) cue(sound, AWAKE + (k - 24) * PULSE);
      move('.w-dream .crowd', 0, CUT + 200, seen);
      move(
        '.w-dream .crowd',
        CUT - 200,
        400,
        [{transform: 'none'}, {transform: `translateY(${frame(DREAM, W / H, 0)[3] / 2}px)`}],
        {easing: 'ease-in'},
      );
      move('.w-dream .crowd', 0, 500, HOP, {iterations: 3, fill: 'none'});
      move('.w-dream', CUT + GO - EDGE, EDGE, [{clipPath: cut(...wide)}, {clipPath: cut(1, 1)}], {easing: 'ease-out'});
      move('.w-cloud', CUT + GO - EDGE, EDGE, [{transform: `scale(${wide})`}, {transform: 'none'}], {
        easing: 'ease-out',
      });
      move(
        '.w-bubble',
        0,
        HOME,
        way
          .flatMap((transform, i) => [
            {transform, offset: i ? (CUT + (i - 1) * STEP + GO) / HOME : 0},
            {transform, offset: i && (CUT + i * STEP) / HOME, easing: i ? SNAP : BACK},
          ])
          .slice(0, -1),
        {easing: 'linear'},
      );

      // ---------- asleep ----------
      move('.w-thought', 0, AWAKE + 900, seen);
      all('.w-puff')
        .reverse()
        .forEach((el, i) =>
          move(el, HOME + 100 + i * 160, 260, [
            {transform: 'scale(0)'},
            {transform: 'scale(1.3)'},
            {transform: 'none'},
          ]),
        );
      move(
        '.w-bubble',
        HOME,
        1200,
        [{transform: 'none'}, {transform: `translateY(${-5 / z}px)`}, {transform: 'none'}],
        {
          iterations: 2,
          fill: 'none',
        },
      );
      all('.w-face b').forEach((el, k) =>
        move(
          el,
          HOME + 100 + k * 450,
          1350,
          [
            {transform: 'translate(0,0) scale(.4)', opacity: 0},
            {opacity: 1, offset: 0.3},
            {transform: 'translate(-1.3em,-2.6em) scale(1.2)', opacity: 0},
          ],
          {fill: 'none', easing: 'linear'},
        ),
      );
      cue(snore, HOME + 100);
      cue(snore, HOME + 1300);
      // each of these stays as it begins until then: near, dark, eyes shut and the head down
      move('.w-room', LIGHT + 150, 1200, [{transform: near}, {transform: 'none'}]);
      move('.w-night', LIGHT, 90, FADE_OUT);
      if (look('clothes') !== 'sun') {
        // dark glasses hide it
        all(me + '.b-head')[0].insertAdjacentHTML('beforeend', LID);
        move('.w-lid', 0, AWAKE, seen);
        for (const at of [AWAKE + 350, LIGHT + 120]) move('.w-lid', at, 110, seen, {fill: 'none'});
      }
      move(me + '.b-head', AWAKE, 420, turns(38, -14, 0), {easing: 'ease-out'});
      move(me + '.b-head', 0, HOME + 2000, turns(20, 25, 20, 25, 20, 25, 20), {fill: 'none'});
      move(me + '.b-head', HOME + 2000, AWAKE - HOME - 2000, turns(20, 26, 24, 38), {fill: 'none'});

      // ---------- awake ----------
      move('.w-bubble', AWAKE - 400, 100, turns(-1.5, 1.5), {
        iterations: 4,
        direction: 'alternate',
        fill: 'none',
      });
      cue(slump, AWAKE);
      strike(move, AWAKE - 20);
      cue(pop, AWAKE + 60);
      const gone = {fill: 'forwards', easing: 'ease-out'};
      move(
        '.w-bubble',
        AWAKE + 40,
        120,
        [
          {transform: 'none', opacity: 1},
          {transform: 'scale(1.12)', opacity: 0},
        ],
        gone,
      );
      move(
        '.w-burst',
        AWAKE + 100,
        420,
        [
          {transform: 'scale(.85)', opacity: 1},
          {transform: 'scale(1.25)', opacity: 0},
        ],
        {
          fill: 'none',
          easing: 'ease-out',
        },
      );
      move(
        '.w-puff',
        AWAKE + 100,
        120,
        [
          {transform: 'none', opacity: 1},
          {transform: 'scale(1.6)', opacity: 0},
        ],
        gone,
      );
      move('.w-start', AWAKE + 60, 640, [{opacity: 1}, {opacity: 1, offset: 0.8}, {opacity: 0}], {fill: 'none'});
      move(me + '.b-body', AWAKE + 40, 320, HOP, {fill: 'none', easing: 'ease-out'});
      cue(switchOn, LIGHT);
      // where am I? A look over the shoulder, and back to the piano
      move(
        me + '.b-head',
        LIGHT + 350,
        1000,
        [
          {transform: 'none'},
          {transform: 'scaleX(-1)', offset: 0.15},
          {transform: 'scaleX(-1)', offset: 0.8},
          {transform: 'none'},
        ],
        {fill: 'none'},
      );
      leftToRight(band).forEach((i, k) => nod(move, '.m' + i, LIGHT + 700 + k * 200));
      cue(settle, LIGHT + 1500);
      strike(move, LIGHT + 1480, 'LR', 460);
      move('.w-level', LIGHT + 1480, 500, CARD_IN);
    },
  };
}
