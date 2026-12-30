// Scales and the chords of each key, worked out from the key.

import {LET, SEMI, note} from '../music.js';

// Each key: the fingers of the right hand for its seven notes, those of the left hand from the lowest note up to the top one of one octave, and the sharps (+) or flats (-) in the key signature.
// Coming down is the same in reverse. The left hand is checked against "DPH Fingerings for Scales" of Wheaton College, as text, for all 24 keys.
const KEYS = {
  major: {
    C: ['1231234', '54321321', 0],
    G: ['1231234', '54321321', 1],
    D: ['1231234', '54321321', 2],
    A: ['1231234', '54321321', 3],
    E: ['1231234', '54321321', 4],
    B: ['1231234', '43214321', 5],
    'F#': ['2341231', '43213214', 6],
    Db: ['2312341', '32143213', -5],
    Ab: ['3412312', '32143213', -4],
    Eb: ['3123412', '32143213', -3],
    Bb: ['4123123', '32143213', -2],
    F: ['1234123', '54321321', -1],
  },
  minor: {
    A: ['1231234', '54321321', 0],
    E: ['1231234', '54321321', 1],
    B: ['1231234', '43214321', 2],
    'F#': ['3412312', '43213214', 3],
    'C#': ['3412312', '32143213', 4],
    'G#': ['3412312', '32143213', 5],
    Eb: ['3123412', '21432132', -6],
    Bb: ['4123123', '21321432', -5],
    F: ['1234123', '54321321', -4],
    C: ['1231234', '54321321', -3],
    G: ['1231234', '54321321', -2],
    D: ['1231234', '54321321', -1],
  },
};
const END = {1231234: 5, 2341231: 2, 2312341: 2, 3412312: 3, 3123412: 3, 4123123: 4, 1234123: 4};

// A scale up and back down, over one or two octaves. Each note carries its finger number.
// side: 'r' the right hand, 'l' the left hand an octave lower, 'b' both together. Only the right hand has two octaves.
function scale(key, minor, octs, side) {
  const [f, lefts, signs] = KEYS[minor ? 'minor' : 'major'][key],
    iv = minor ? [0, 2, 3, 5, 7, 8, 11] : [0, 2, 4, 5, 7, 9, 11],
    li = LET.indexOf(key[0]);
  let r = note(key + 4);
  if (r.m > 66) r = note(key + 3);
  const oct = Math.floor(r.step / 7),
    up = [];
  for (let k = 0; k <= 7 * octs; k++) {
    const st = oct * 7 + li + k,
      l = LET[st % 7],
      o = Math.floor(st / 7),
      want = r.m + 12 * Math.floor(k / 7) + iv[k % 7],
      df = want - (SEMI[l] + 12 * (o + 1));
    const e = note(l + ({2: 'x', 1: '#', '-1': 'b'}[df] || '') + o);
    e.f = k === 7 * octs ? END[f] : +f[k % 7];
    up.push(e);
  }
  const seq = [...up, ...up.slice(0, -1).reverse()],
    name = `${key.replace('b', ' flat').replace('#', ' sharp')} ${minor ? 'harmonic minor' : 'major'}`;
  // The band changes chord every two beats: chord 1, 4 or 5 of the key, whichever fits the notes on the beats best.
  const tone = d => [0, 2, 4].map(j => (r.m + iv[(d + j) % 7]) % 12),
    ch = [
      [key + (minor ? 'm' : ''), tone(0)],
      [up[4].s, tone(4)],
      [up[3].s + (minor ? 'm' : ''), tone(3)],
    ];
  const h = Array.from({length: 4 * octs}, (_, k) => {
    if (!k || k === 4 * octs - 1) return ch[0][0];
    const a = seq[4 * k].m % 12,
      b = seq[4 * k + 2].m % 12;
    return ch.map(([n, t]) => [n, 2 * t.includes(a) + t.includes(b)]).sort((x, y) => y[1] - x[1])[0][0];
  }).join(' ');
  const lf = i => +lefts[Math.min(i, 14 - i)],
    low = n => ({...note(n.s + (Math.floor(n.step / 7) - 1)), lh: true}),
    hands = {
      r: n => ({n: [n], f: n.f}),
      l: (n, i) => ({n: [low(n)], f: lf(i), lh: true}),
      b: (n, i) => ({n: [low(n), {...n, lh: false}], f: n.f, lf: lf(i)}),
    };
  return {
    id: key + (minor ? 'm' : '') + (octs > 1 ? '' : '1') + (side === 'r' ? '' : side),
    of: key + (minor ? 'm' : ''),
    side,
    kind: 'Scale',
    t: name + (octs > 1 ? ', two octaves' : {r: '', l: ', left hand', b: ', both hands'}[side]),
    k: signs,
    loop: true,
    allF: true,
    bar: 4,
    hb: 2,
    q: 1,
    pick: 0,
    bpm: {r: 70, l: 60, b: 50}[side],
    h,
    ev: seq.map((n, i) => ({...hands[side](n, i), d: i === seq.length - 1 ? octs : 0.5})),
  };
}
const all = (octs, side) =>
  Object.values(KEYS).flatMap((keys, minor) => Object.keys(keys).map(k => scale(k, !!minor, octs, side)));

// two-octave ids are the bare key, as before, so saved best speeds still load
export const SC1 = all(1, 'r');
export const SC = all(2, 'r');
// the same scales for the left hand and for both
export const SCL = all(1, 'l');
export const SCB = all(1, 'b');

// ---------- chords ----------
// Chords 1, 4 and 5 of a key, each in its three shapes: the notes of the scale it takes, counted from 0, from the lowest to the highest.
// The chase takes its chords from here too (js/chase/inkey.js), so both teach the same shapes and fingers.
export const SHAPES = {
  I: [
    [0, 2, 4],
    [2, 4, 7],
    [4, 7, 9],
  ],
  IV: [
    [3, 5, 7],
    [5, 7, 10],
    [0, 3, 5],
  ],
  V: [
    [4, 6, 8],
    [-1, 1, 4],
    [1, 4, 6],
  ],
};
// The fingers of the three shapes. Four notes: the right hand, with the lowest note again on top.
export const RIGHT = ['135', '125', '135'],
  LEFT = ['531', '531', '521'];
const FOUR = ['1235', '1245', '1245'];
// The chords next to each other: only one or two fingers move at each change, as in L6a. The seventh chord 5 is without its root in the left hand.
export const CLOSE = [
  ['I', 0],
  ['IV', 2],
  ['V', 1],
];
const SEVENTH = {low: [-1, 1, 3], high: [4, 6, 8, 10], f: '1235'};

// What a key asks for, one step for each level it can have (js/play/keys.js). All go over the same four bars: chord 1, 4, 5 and 1.
const STEPS = [
  {t: '', bpm: 60, text: 'Left hand. Chord 1, chord 4, chord 5, then chord 1 again. Keep the hand close.'},
  {t: ', note by note', bpm: 50, text: 'Left hand. The same three chords, one note after the other.'},
  {t: ', three shapes', bpm: 50, text: 'Right hand. Each chord in its three shapes.'},
  {t: ', both hands', bpm: 50, text: 'The left hand holds each chord, the right hand plays its three shapes.'},
  {t: ', from hand to hand', bpm: 50, text: 'The left hand begins each chord, and the right hand takes it on upwards.'},
  {t: ', with a seventh', bpm: 50, text: 'From hand to hand. Chord 5 has one more note: the seventh.'},
];
function chords(sc, step) {
  const up = sc.ev.slice(0, 7).map(e => e.n[0]),
    minor = sc.of.endsWith('m'),
    m = minor ? 'm' : '',
    base = step > 3 ? 56 : 51, // the left hand's chord 1 is this high at most. Where the right hand goes on from it, it sits a little higher.
    lift = lh => (lh ? Math.floor((base - up[0].m) / 12) : step > 3 ? lift(true) + 1 : 0);
  // The notes at these places of the scale, each with its finger
  const chord = (places, fingers, lh) =>
    places.map((d, i) => {
      const n = up[(d + 7) % 7];
      return {...note(n.s + (Math.floor(n.step / 7) + Math.floor(d / 7) + lift(lh))), f: +fingers[i], lh};
    });
  const low = ([c, inv]) => chord(SHAPES[c][inv], LEFT[inv], true),
    high = (c, inv) => chord(SHAPES[c][inv], RIGHT[inv], false),
    one = (n, d = 0.5) => ({n: [n], f: n.f, d, lh: n.lh}),
    end = low(CLOSE[0]);
  const all = {
    // whole chords
    0: () => [...CLOSE, CLOSE[0]].map(c => ({n: low(c), d: 4, lh: true})),
    // low, middle, high, middle
    1: () => [
      ...CLOSE.flatMap(c => [0, 1, 2, 1, 0, 1, 2, 1].map(i => one(low(c)[i]))),
      ...[0, 1, 2, 1].map(i => one(end[i])),
      one(end[0], 2),
    ],
    // up to the third shape and one back. The hand starts each chord near the last one.
    2: () => [
      ...[
        ['I', 0, 1, 2, 1],
        ['IV', 2, 0, 1, 0],
        ['V', 1, 2, 0, 2],
      ].flatMap(([c, ...shapes]) => shapes.map(inv => ({n: high(c, inv), f: 5, d: 1}))),
      {n: high('I', 0), f: 5, d: 4},
    ],
    3: () => {
      const held = [...CLOSE, CLOSE[0]].map(c => low(c).map(n => ({...n, len: 4})));
      return all[2]().map(({n, d}, i) => ({n: i % 4 ? n : [...held[i / 4], ...n], d}));
    },
    4: () => spread(false),
    5: () => spread(true),
  };
  // three notes for the left hand, four for the right, and one back
  function spread(seventh) {
    const bars = CLOSE.map(([c, inv]) => {
      if (seventh && c === 'V') return [...chord(SEVENTH.low, LEFT[0], true), ...chord(SEVENTH.high, SEVENTH.f, false)];
      const s = SHAPES[c][inv];
      return [...low([c, inv]), ...chord([...s, s[0] + 7], FOUR[inv], false)];
    });
    return [...bars.flatMap(b => [...b, b[5]].map(n => one(n))), ...bars[0].map((n, i) => one(n, i === 6 ? 1 : 0.5))];
  }
  const ev = all[step](),
    id = 'ch' + sc.of;
  return {
    id: id + (step ? step + 1 : ''),
    of: id,
    step,
    kind: 'Chords',
    t: `Chords in ${sc.t}${STEPS[step].t}`,
    k: sc.k,
    loop: true,
    allF: step !== 3,
    sym: step > 0,
    bar: 4,
    q: 1,
    pick: 0,
    bpm: STEPS[step].bpm,
    h: [sc.of, up[3].s + m, up[4].s + (step === 5 ? '7' : ''), sc.of].join(' '),
    ev,
    hand: {
      keys: Object.fromEntries(
        (ev[0].n.length > 1 ? ev[0].n : ev.slice(0, step > 3 ? 7 : 3).flatMap(e => e.n)).map(n => [n.m, n.f]),
      ),
      text: STEPS[step].text,
    },
  };
}
// CHS[step]: one piece for each key, in the order of SC1
export const CHS = STEPS.map((_, step) => SC1.map(sc => chords(sc, step)));
export const CH = CHS[0];
