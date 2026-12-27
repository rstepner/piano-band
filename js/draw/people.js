// The band and you: everybody in the parts that move, and what your hands do. Every picture of the band comes from here.
// The drawings are in art/band, made by drawing/make.mjs, and parts.js says where each part goes. Everybody has their feet at 0, 0 and is about 150 high: places.js puts them on a stage.
// Class names start with b- for the parts that move. high and low are two ways to hold the arms: the class up on somebody around them shows the high ones.

import {SHELVES} from '../content/shop.js';
import {look} from '../play/shop.js';
import {PARTS, PIVOT} from './parts.js';

// Everybody in the band, in the order they join. This is the one place that says who they are.
// name, and plays: what the messages call them while you play. flag: its name in save.flag once they are in. why: what brought them. icon: the sign of that skill. art: the name of their drawings.
// dots: how much it takes to bring them, as play/progress.js counts it. from: the place in VENUE of the first venue where they can join, when they do not from the start.
export const MEMBERS = [
  {
    name: 'Drummer',
    plays: 'Drums',
    flag: 'beat',
    dots: 1,
    why: 'you held the beat through a whole tune',
    icon: 'bpm',
    art: 'drums',
  },
  {
    name: 'Bass player',
    plays: 'Bass',
    flag: 'chords',
    dots: 1,
    why: 'you changed chords cleanly in the left hand',
    icon: 'chords',
    art: 'bass',
  },
  {
    name: 'Guitarist',
    plays: 'Guitar',
    flag: 'scales',
    dots: 3,
    why: 'you played scales cleanly in several keys',
    icon: 'scales',
    art: 'guitar',
  },
  {
    name: 'Singer',
    plays: 'Singer',
    flag: 'lines',
    dots: 3,
    from: 3,
    why: 'you read fresh lines well in three hand positions',
    icon: 'read',
    art: 'singer',
  },
];
export const SINGER = 3;
export const LEFT_TO_RIGHT = [1, 0, 2, 3];

// ---------- the drawings ----------
// The clothes and the piano from the shop are other drawings of the same parts, with the name of the look after their own. A part that has none stays as it is.
const worn = key => {
  const other = `${key}-${look(key === 'you-piano' ? 'piano' : 'clothes')}`;
  return PARTS[other] ? other : key;
};
export const image = key => {
  const own = worn(key),
    [x, y, width, height] = PARTS[own];
  return `<image data-part="${key}" href="art/band/${own}.webp" x="${x}" y="${y}" width="${width}" height="${height}"/>`;
};
// everybody inside el puts on what is in use now
export const dress = el =>
  el.querySelectorAll('[data-part]').forEach(old => {
    const own = worn(old.dataset.part),
      box = PARTS[own];
    old.setAttribute('href', `art/band/${own}.webp`);
    ['x', 'y', 'width', 'height'].forEach((k, i) => old.setAttribute(k, box[i]));
  });
// a part that turns round its own point: a head, or an arm from the shoulder. more: what hangs on it
const turning = (cls, key, more = '') => {
  const [x, y] = PIVOT[key];
  return `<g class="${cls}" style="transform-origin:${x}px ${y}px" data-at="${x} ${y}">${image(key)}${more}</g>`;
};
const arm = (who, side, cls = '') =>
  turning(`b-arm${side} ${cls}`, `${who}-arm${side}`, turning(`b-fore${side}`, `${who}-fore${side}`));
const head = (key, cls = '') => turning('b-head ' + cls, key);

const ART = {
  drums: () =>
    `${image('drums-back')}<g class="b-body">${image('drums-torso')}${head('drums-head')}${arm('drums', 'L', 'low')}${arm('drums-up', 'L', 'high')}${arm('drums', 'R')}</g>${image('drums-front')}`,
  bass: () =>
    `<g class="b-body">${image('bass-body')}${head('bass-head')}${image('bass-front')}${arm('bass', 'L')}</g>`,
  guitar: () =>
    `<g class="b-body"><g class="b-head" style="transform-origin:5.4px -108px" data-at="5.4 -108">${image('guitar-hair')}</g>${image('guitar-body')}${head('guitar-head')}${image('guitar-front')}${arm('guitar', 'L')}</g>`,
  singer: () =>
    `<g class="b-body">${image('singer-body')}${head('singer-head', 'b-open')}${head('singer-shut-head', 'b-shut')}${image('singer-front')}${arm('singer', 'R', 'low')}${arm('singer-up', 'R', 'high')}</g>`,
};
export const member = i => ART[MEMBERS[i].art]();
// somebody who is still to come: a dark shape
export const shadow = i => image(MEMBERS[i].art);

// ---------- you ----------
// The white keys of the piano in your picture, and how far each hand goes, lowest first: outside the body, so it is always in sight.
const KEY = 5.5,
  FIRST = -55,
  REACH = {L: [-40, -22], R: [38, 53]},
  HANDS = {L: -29, R: 48}; // where each hand is in the drawing
const UP = 4; // how high a hand waits above the keys

// at: '' at the upright piano, 'hall' at the grand piano, 'gala' in a tail coat at the piano of the dream
export const you = (at = '') => {
  const own = at === 'gala' ? 'you-gala' : 'you',
    seat = at ? 'you-' + at : 'you',
    key = side =>
      `<rect class="b-key${side}" x="${FIRST}" y="-91.500" width="${KEY}" height="12.500" rx=".800" fill="#3fb0a2" stroke="#35102e" stroke-width=".700" visibility="hidden"/>`;
  return (
    `<g class="b-board">${image(seat + '-piano')}${key('L')}${key('R')}</g>${image(seat + '-legs')}` +
    `<g class="b-body">${['L', 'R'].map(side => `<g class="b-hand${side}">${arm(own, side)}</g>`).join('')}${image(own + '-torso')}${head(own + '-head')}</g>`
  );
};

// change an attribute only when it is another one, so a frame in which nothing moves costs nothing
export const put = (el, k, v) => el.getAttribute(k) === v || el.setAttribute(k, v);
// turn every part in the list by so many degrees
export const turnBy = (list, deg) =>
  list.forEach(el => put(el, 'transform', deg ? `rotate(${deg.toFixed(1)} ${el.dataset.at})` : ''));
export const parts = (el, cls) => [...el.querySelectorAll('.b-' + cls)];

// Brings the drawing of you inside el to life. Call move() once a frame.
export function pianist(el) {
  const body = el.querySelector('.b-body'),
    heads = parts(el, 'head'),
    hands = {};
  for (const side of ['L', 'R'])
    hands[side] = {x: HANDS[side], line: el.querySelector('.b-hand' + side), key: el.querySelector('.b-key' + side)};
  const lay = (side, up) =>
    put(
      hands[side].line,
      'transform',
      `translate(${(hands[side].x - HANDS[side]).toFixed(1)} ${(-UP * up).toFixed(1)})`,
    );
  return {
    // a hand goes down on a key, which lights up. spot: 0 for the lowest note this hand has in the piece, 1 for the highest
    strike(side, spot) {
      const h = hands[side],
        [low, high] = REACH[side],
        to = low + (high - low) * spot;
      Object.assign(h, {from: h.x, to, at: performance.now()});
      put(h.key, 'x', String(FIRST + KEY * Math.floor((to - FIRST) / KEY)));
      put(h.key, 'visibility', 'inherit');
    },
    // 40 ms to get there, 160 ms down, 120 ms up again, to wait above the keys
    move() {
      for (const side in hands) {
        const h = hands[side];
        if (!h.at) continue;
        const t = performance.now() - h.at,
          up = Math.min(1, Math.max(0, (t - 200) / 120));
        h.x = h.from + (h.to - h.from) * Math.min(1, t / 40);
        lay(side, up);
        if (up) put(h.key, 'visibility', 'hidden');
        if (up === 1) h.at = 0;
      }
    },
    // the beat, 0 to 1, as the band gets it. The hands stay on the keys.
    dance(s) {
      put(body, 'transform', `translate(0 ${(-1.5 * s).toFixed(1)})`);
      turnBy(heads, 4 * s);
    },
    rest() {
      for (const side in hands) {
        hands[side].at = 0;
        lay(side, 1);
        put(hands[side].key, 'visibility', 'hidden');
      }
      this.dance(0);
    },
  };
}

// Brings the singer inside el to life. lean: -1 to 1, to the left or the right over the feet, with the free arm. open: the mouth.
export function singer(el) {
  const body = el.querySelector('.b-body'),
    arms = parts(el, 'foreR'),
    [open, shut] = ['.b-open', '.b-shut'].map(c => el.querySelector(c));
  return {
    move(lean, sings) {
      put(body, 'transform', lean ? `skewX(${(-2.5 * lean).toFixed(1)})` : '');
      turnBy(arms, 12 * lean);
      put(open, 'visibility', sings ? 'inherit' : 'hidden');
      put(shut, 'visibility', sings ? 'hidden' : 'inherit');
    },
  };
}

// The pictures have to be there before the first screen, or people come in piece by piece. The body has the class drawing until then.
// Of the looks in the shop, only the ones in use.
const LOOKS = SHELVES.flatMap(s => s.items).map(x => '-' + x.id),
  ofLook = key => LOOKS.some(x => key.endsWith(x));
const load = key => {
  const img = new Image();
  img.src = `art/band/${key}.webp`;
  return img.decode().catch(() => {});
};
const ready = Promise.all(
  Object.keys(PARTS)
    .filter(key => !ofLook(key))
    .map(key => load(worn(key))),
);
// the shop is open: everything it can show
export const allLooks = () => Object.keys(PARTS).filter(ofLook).forEach(load);
document.body.classList.add('drawing');
ready.then(() => document.body.classList.remove('drawing'));
