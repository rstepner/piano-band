// The places you play in, and where everybody stands there. Every picture of a stage comes from here: the play screen (stage.js), home, the results and the scenes.
// Units are those of the drawings: a place is 844 wide and 450 high, its floor at y 238. The pictures in art/ are made by drawing/make.mjs.

import {HALL} from '../content/venues.js';
import {look} from '../play/shop.js';
import {MEMBERS} from '../content/members.js';
import {image, member, you} from './people.js';

// by their number in VENUE. wall and floor: the colours that go on where a tall screen shows more than the picture. mat: the shadow under everybody.
const PLACES = [
  {art: 'garage', wall: '#cf7042', floor: '#7c4a48', mat: '#8f3346'},
  {art: 'openmic', wall: '#26877d', floor: '#8a4f33', mat: '#a56a36'},
  {art: 'bar', wall: '#2b4a96', floor: '#5d281f', mat: '#7a4030'},
  {art: 'studio', wall: '#5c6a85', floor: '#c08a5d', mat: '#8a5a3c'},
  {art: 'van', wall: '#8fd0e5', floor: '#86bd72', mat: '#b08f55'},
  {art: 'jazz', wall: '#3b1025', floor: '#4b1a24', mat: '#a56a36'},
  {art: 'pop', wall: '#342573', floor: '#1b143f', mat: '#2a1f58'},
  {art: 'classical', wall: '#efe5c4', floor: '#e1cfa5', mat: '#8a2435'},
  {art: 'hall', wall: '#e6cc98', floor: '#f3e2bd', mat: '#c99a5c'},
];
// the places of the bookings, by their key in BOOKED. Everything here takes one where it takes a number in VENUE.
const DAY = {
  books: {art: 'books', wall: '#a5d6c7', floor: '#d49a62', mat: '#17706a'},
  party: {art: 'party', wall: '#f8c64f', floor: '#e88f80', mat: '#3f4796'},
  wedding: {art: 'wedding', wall: '#fadfd8', floor: '#bfd796', mat: '#d3a493'},
  lobby: {art: 'lobby', wall: '#2c6a47', floor: '#f3e6c8', mat: '#741f30'},
  mall: {art: 'mall', wall: '#cbb7e6', floor: '#efe1ee', mat: '#6b4c9c'},
};
const placeAt = v => DAY[v] || PLACES[v === DREAM ? HALL : v];
export const DREAM = -1; // the place of the dream: the concert hall, you alone, in a tail coat

// Where people stand, each [x, y, size]: the band in the order of MEMBERS. ends: how far to the right the picture has to reach for you, you and one more, and so on.
const ROOM = {
  size: [844, 450],
  you: [208, 238, 1],
  band: [
    [444, 238, 1],
    [326, 238, 1],
    [562, 238, 1],
    [674, 238, 1],
  ],
  left: 136,
  ends: [290, 516, 516, 620, 734],
};
const GRAND = {
  size: [844, 390],
  you: [430, 298, 1.2],
  band: [
    [274, 292, 1.2],
    [130, 284, 1.2],
    [604, 292, 1.2],
    [712, 284, 1.2],
  ],
  left: 90,
  ends: [780, 780, 780, 780, 780],
};
// the hall on the low strip over the music
const STRIP = {
  size: [844, 120],
  you: [412, 164, 1],
  band: [
    [252, 164, 1],
    [158, 170, 1], // low enough for a hat
    [566, 164, 1],
    [674, 164, 1],
  ],
};
const OVER = 50; // in the dream the strip is a part of the hall itself, which is there pale and in colour: this much of its top is cut off
const LOW = 5; // a stage this many times wider than high is a strip
const inHall = v => v === HALL || v === DREAM;
export const standing = (v, wide) => (inHall(v) ? (wide > LOW ? STRIP : GRAND) : ROOM);

// between the points of a list of [x, y]
const along = (list, x) => {
  const k = list.findIndex(p => p[0] >= x);
  if (k < 1) return (k ? list.at(-1) : list[0])[1];
  const [[x0, y0], [x1, y1]] = [list[k - 1], list[k]];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};
// The part of the picture to show, x y width height, in a window so many times wider than high. n: how many of the band are there.
// A low strip shows heads and hands, and what is higher shows the feet and more of the room. In a tall one everybody is still in sight.
export function frame(v, wide, n) {
  const s = standing(v, wide);
  if (s === STRIP) return [0, 0, 844, 844 / wide];
  if (s === GRAND) {
    // the dream has only you in it, so a tall window comes closer
    const w = Math.max(v === DREAM ? 420 : 660, Math.min(780, 390 * wide)),
      h = w / wide;
    return [
      422 - w / 2,
      h > 390
        ? (390 - h) / 2
        : along(
            [
              [172, 78],
              [390, 0],
            ],
            h,
          ),
      w,
      h,
    ];
  }
  const need = s.ends[n] - s.left + 24;
  let w =
    wide < 2.17
      ? Math.min(780, Math.max(need, 320 * wide))
      : along(
          [
            [2.17, 780],
            [4, 685],
            [7.9, 836], // the picture ends at 844
          ],
          wide,
        );
  const h = w / wide,
    middle =
      wide < 2.17
        ? (s.left + s.ends[n]) / 2 + ((w - need) / (780 - need || 1)) * (424 - (s.left + s.ends[n]) / 2)
        : 430;
  return [
    Math.max(4, Math.min(840 - w, middle - w / 2)),
    h > 430
      ? 225 - h / 2
      : wide < 2.17
        ? Math.max(0, Math.min(72, 238 - 0.75 * h)) // more wall than floor
        : along(
            [
              [46, 86], // two lines of music for two hands leave only this much: the faces
              [66, 74.5],
              [107, 72],
              [172, 66],
              [360, 26],
              [430, 10],
            ],
            h,
          ),
    w,
    h,
  ];
}

export const placeFile = v => `art/${placeAt(v).art}.webp`;
const far = (y, h, fill) => `<path d="M-4000 ${y}h9000v${h}h-9000z" fill="${fill}"/>`;
// The room without anybody. quiet: behind the music, where the orchestra of the hall is only a pale shape. guests: the people in front of the stage.
// What you bought for the stage stands behind the band, everywhere but in the hall.
const STAGE = ['star', 'spots', 'lights']; // from the back to the front
export function room(v, wide, {quiet} = {}) {
  const s = standing(v, wide),
    {art, wall, floor} = placeAt(v),
    cut = s === STRIP && v === DREAM,
    [w, h] = cut ? GRAND.size : s.size,
    file = s === STRIP && !cut ? 'strip-hall' : inHall(v) && quiet ? 'hall-pale' : art;
  return `${far(-4000, 4236, wall)}${far(236, 4000, floor)}<image href="art/${file}.webp"${cut ? ` y="${-OVER}"` : ''} width="${w}" height="${h}"/>${
    s === ROOM
      ? STAGE.filter(x => look('stage').includes(x))
          .map(x => `<image href="art/stage-${x}.webp" width="${w}" height="${h}"/>`)
          .join('')
      : ''
  }`;
}
export const guests = (v, clap) => {
  const {art} = placeAt(v);
  return art === 'garage' || art === 'studio'
    ? ''
    : `<image href="art/${art}-${clap ? 'clap' : 'guests'}.webp" width="844" height="${inHall(v) ? 390 : 450}"/>`;
};
// what stands where nobody is yet, and the amplifier in front once the guitarist is there
export function things(v, n) {
  if (inHall(v)) return '';
  const at = (x, key) => `<g transform="translate(${x} 238)">${image(key)}</g>`;
  return (
    (n < 3 ? at(546, 'amp') : at(506, 'amp2')) +
    (n < 2 ? at(330, 'stand') : '') +
    (n < 4 ? at(664, 'chair') : '') +
    (n < 1 ? at(440, 'chair') : '')
  );
}
const move = ([x, y, size]) => `translate(${x} ${y})${size === 1 ? '' : ` scale(${size})`}`;
const mat = (v, [x, y, size], half) =>
  `<ellipse cx="${x}" cy="${y + 1}" rx="${half * size}" ry="${3.6 * size}" fill="${placeAt(v).mat}"/>`;
const HALF = [50, 40, 24, 34]; // of the shadow under each
export const matYou = (v, wide) => mat(v, standing(v, wide).you, inHall(v) ? 66 : 30);
export const matOf = (v, wide, i) => {
  const at = standing(v, wide).band[i];
  return mat(v, i === 1 ? [at[0] + 14 * at[2], at[1], at[2]] : at, HALF[i]);
};
export const spotOf = (v, wide, i) => move(i < 0 ? standing(v, wide).you : standing(v, wide).band[i]);

// a light from above on one place on the floor, as wide as the size it stands in
export const beam = ([x, y, size], cls = '') =>
  `<g class="beam ${cls}" transform="translate(${x} ${y}) scale(${size})"><path d="M-16-1200H16L84 4H-84z" fill="#ffd05a" opacity=".34"/><ellipse cy="3" rx="84" ry="9" fill="#b9804a"/></g>`;
export const NIGHT = `<path class="night" d="M-4000-4000h9000v9000h-9000z" fill="#2b0c22"/>`;

const svg = ([x, y, w, h], art, cls = '') =>
  `<svg class="scn ${cls}" viewBox="${[x, y, w, h].map(v => +v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art}</svg>`;

// A picture of the band at place v, for a window so many times wider than high.
// n: how many are in. up: arms in the air. quiet, guests, clap: see room() and guests(). dim: the lights are low.
// only: the light is on these alone, -1 for you. extra: more on top. back: more behind the band. view: another part of the picture. who: these of the band, not the first n.
export function scene(v, wide, n, {up, quiet, crowd, clap, dim, only, extra = '', back = '', view, who} = {}) {
  const st = standing(v, wide),
    band = v === DREAM ? [] : MEMBERS.map((_, i) => i).filter(i => (who ? who.includes(i) : i < n)),
    me = `<g class="me"><g transform="${move(st.you)}">${you(v === DREAM ? 'gala' : v === HALL ? 'hall' : '')}</g></g>`,
    one = i =>
      i < 0 ? me : `<g class="m m${i}${up ? ' up' : ''}"><g transform="${move(st.band[i])}">${member(i)}</g></g>`,
    all = inHall(v) ? [0, 1, -1, 2, 3] : [-1, 0, 1, 2, 3],
    here = all.filter(i => i < 0 || band.includes(i)),
    lit = i => only?.includes(i);
  return svg(
    view || frame(v, wide, n),
    `<g class="room">${room(v, wide, {quiet})}</g>${back}${things(v, n)}` +
      here.map(i => (i < 0 ? matYou(v, wide) : matOf(v, wide, i))).join('') +
      here
        .filter(i => !lit(i))
        .map(one)
        .join('') +
      (dim ? NIGHT.replace('night', 'dim') : '') +
      (only
        ? NIGHT +
          only.map(i => beam(i < 0 ? st.you : st.band[i], 'beam' + i)).join('') +
          here.filter(lit).map(one).join('')
        : '') +
      (crowd ? `<g class="crowd">${guests(v, clap)}</g>` : '') +
      extra,
  );
}
