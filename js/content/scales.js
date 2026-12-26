// Scales and the three chords of each key, worked out from the key.

import {LET, SEMI, note} from '../music.js';

const F1 = '1231234';
const MAJ = {
  C: F1,
  G: F1,
  D: F1,
  A: F1,
  E: F1,
  B: F1,
  'F#': '2341231',
  Db: '2312341',
  Ab: '3412312',
  Eb: '3123412',
  Bb: '4123123',
  F: '1234123',
};
const MIN = {
  A: F1,
  E: F1,
  B: F1,
  'F#': '3412312',
  'C#': '3412312',
  'G#': '3412312',
  Eb: '3123412',
  Bb: '4123123',
  F: '1234123',
  C: F1,
  G: F1,
  D: F1,
};

// The left hand, from the lowest note up to the top one of one octave. Coming down is the same in reverse.
// Checked against "DPH Fingerings for Scales" of Wheaton College, as text, for all 24 keys.
const F5 = '54321321';
const LMAJ = {
  C: F5,
  G: F5,
  D: F5,
  A: F5,
  E: F5,
  B: '43214321',
  'F#': '43213214',
  Db: '32143213',
  Ab: '32143213',
  Eb: '32143213',
  Bb: '32143213',
  F: F5,
};
const LMIN = {
  A: F5,
  E: F5,
  B: '43214321',
  'F#': '43213214',
  'C#': '32143213',
  'G#': '32143213',
  Eb: '21432132',
  Bb: '21321432',
  F: F5,
  C: F5,
  G: F5,
  D: F5,
};

// sharps (+) or flats (-) in the key signature
const KSMAJ = {C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, Db: -5, Ab: -4, Eb: -3, Bb: -2, F: -1};
const KSMIN = {A: 0, E: 1, B: 2, 'F#': 3, 'C#': 4, 'G#': 5, Eb: -6, Bb: -5, F: -4, C: -3, G: -2, D: -1};
const END = {1231234: 5, 2341231: 2, 2312341: 2, 3412312: 3, 3123412: 3, 4123123: 4, 1234123: 4};

// A scale up and back down, over one or two octaves. Each note carries its finger number.
// side: 'r' the right hand, 'l' the left hand an octave lower, 'b' both together. Only the right hand has two octaves.
function scale(key, minor, octs, side) {
  const f = (minor ? MIN : MAJ)[key],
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
  const lf = i => +(minor ? LMIN : LMAJ)[key][Math.min(i, 14 - i)],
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
    k: (minor ? KSMIN : KSMAJ)[key],
    loop: true,
    allF: true,
    solo: true,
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
  [MAJ, MIN].flatMap((keys, minor) => Object.keys(keys).map(k => scale(k, !!minor, octs, side)));

// two-octave ids are the bare key, as before, so saved best speeds still load
export const SC1 = all(1, 'r');
export const SC = all(2, 'r');
// the same scales for the left hand and for both
export const SCL = all(1, 'l');
export const SCB = all(1, 'b');

// Left-hand chords 1, 4 and 5 of a key in close shapes, as in lesson 6: only one or two fingers move at each change.
function chords(sc, key, minor) {
  const up = sc.ev.slice(0, 7).map(e => e.n[0]),
    sh = Math.floor((51 - up[0].m) / 12),
    at = (d, x = 0) => {
      const n = note(up[d].s + (Math.floor(up[d].step / 7) + sh + x));
      n.lh = true;
      return n;
    };
  const m = minor ? 'm' : '',
    I = [at(0), at(2), at(4)],
    ev = [I, [at(0), at(3), at(5)], [at(6, -1), at(1), at(4)], I].map(n => ({n, d: 4, lh: true}));
  return {
    id: 'ch' + key + m,
    kind: 'Chords',
    t: 'Chords in ' + sc.t,
    k: sc.k,
    loop: true,
    bar: 4,
    q: 1,
    pick: 0,
    bpm: 60,
    h: [key + m, up[3].s + m, up[4].s, key + m].join(' '),
    ev,
    hand: {
      keys: {[I[0].m]: 5, [I[1].m]: 3, [I[2].m]: 1},
      text: 'Left hand. Chord 1, chord 4, chord 5, then chord 1 again. Keep the hand close.',
    },
  };
}
export const CH = SC1.map((sc, i) => chords(sc, Object.keys(i < 12 ? MAJ : MIN)[i % 12], i >= 12));
