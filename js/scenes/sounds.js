// What the scenes sound like, all with the game's own instruments. Every sound takes the time to start at.
// None lasts much longer than a second, and longer ones are cued in pieces, so a skipped scene is quiet at once.

import {
  bass,
  brush,
  clap,
  click,
  crash,
  soloist,
  guitar,
  hat,
  kick,
  orch,
  pno,
  root,
  snare,
  violins,
  whoosh,
} from '../sound.js';
import {pc} from '../music.js';

const some = (n, f) => Array.from({length: n}, (_, k) => f(k));

export {claps} from '../sound.js';
// the whole orchestra on one chord, sec seconds long, and one note of the violins over it
export const full = (ch, sec) => t => some(4, k => orch(k, ch, t, sec / 2, 0));
export const violin = (m, sec) => t => violins(m, t, sec);
export const switchOn = t => click(t, true, 0.3);
// The dream as a piano remembers it, high and soft: the tune of the orchestra, then Brahms' lullaby up to its highest note, in one pulse of so many ms.
// [pulse, sound], for the 24 pulses until your hands fall on the keys. Each note of the tunes: [pulse, note, how many pulses]
const TUNES = [
  ...[76, 76, 77, 79, 79, 77, 76, 74].map((m, k) => [k, m, 1]),
  ...[
    [8, 76, 1],
    [9, 76, 1],
    [10, 79, 3],
    [13, 76, 1],
    [14, 76, 2],
    [16, 79, 4],
    [20, 76, 1],
    [21, 79, 1],
    [22, 84, 2],
  ],
];
const UNDER = [
  [0, 48],
  [1, 55],
  [2, 64],
  [3, 55],
  [4, 47],
  [5, 55],
  [6, 62],
  [7, 55],
  [8, 59],
  [10, 48],
  [12, 55],
  [14, 64],
  [16, 48],
  [18, 55],
  [20, 62],
  [22, 48],
  [23, 55],
];
export const lullaby = ms => [
  ...TUNES.map(([k, m, d]) => {
    const len = Math.max(0.5, (d * ms) / 1000);
    // the octave over it is what makes it a music box
    return [k, t => (pno(m, t, len, 0.14), pno(m + 12, t, len * 0.7, 0.03))];
  }),
  ...UNDER.map(([k, m]) => [k, t => pno(m, t, 0.9, 0.065)]),
];
// awake: one last chord, from the bottom to the top
export const settle = t => [48, 55, 60, 64, 67, 76].forEach((m, k) => pno(m, t + k * 0.07, 1.2, 0.09));
// asleep: a slow breath. Then both hands fall on the keys, and the thought bursts.
export const snore = t => brush(t, 0.05, 0.8);
export const slump = t => [46, 47, 50, 53, 58, 59, 61, 64].forEach(m => pno(m, t, 0.9, 0.2));
export const pop = t => clap(t, 0.5, 900);
export const tap = t => click(t, false, 0.4);
export const note =
  (m, v = 0.22) =>
  t =>
    pno(m, t, 0.7, v);

// wheels on the road, a quarter of a second long
export const wheels = t => {
  pno(33, t, 0.1, 0.12);
  hat(t, 0.03);
  hat(t + 0.125, 0.02);
};
export const sweep = t => some(9, k => pno([48, 52, 55, 60, 64, 67, 72, 76, 79][k], t + k * 0.075, 0.2, 0.12));
export const stamp = k => t => {
  kick(t);
  pno([60, 64, 67, 72, 76][k], t, 0.4, 0.22);
};

// everybody who is in, on one chord. You play it too.
export const chord = (ch, band) => t => {
  const r = 48 + ((pc(ch) + 12) % 12);
  [r, r + (/m(?!aj)/.test(ch) ? 3 : 4), r + 7, r + 12].forEach(m => pno(m, t, 1, 0.16));
  if (band.includes(0)) (kick(t), crash(t));
  if (band.includes(1)) bass(root(ch), t, 1);
  if (band.includes(2)) guitar(ch, t);
  if (band.includes(3)) soloist(r + 19, t, 1, 0.3);
};

// How each member comes in, the rise: [ms, sound] in 1.2 s. And two bars alone, the fill, in 1.7 s.
export const RISE = [
  some(13, k => [k * 90, t => hat(t, 0.03 + 0.012 * k)]),
  some(10, k => [k * 120, t => bass(28 + k, t, 0.13)]),
  ['C', 'D', 'E', 'F'].map((ch, k) => [k * 300, t => guitar(ch, t)]),
  [67, 69, 71, 72].map((m, k) => [k * 300, t => soloist(m, t, 0.32, 0.2 + 0.05 * k)]),
];
const beat = 212;
// the soloist's fill: [note, when it starts, how long it is], in ms
const TRILL = [
  [79, 0, 400],
  [81, 424, 190],
  [79, 636, 190],
  [76, 848, 400],
  [84, 1272, 640],
];
export const FILL = [
  some(8, k => [k * beat, t => ([0, 3, 6].includes(k) ? kick : snare)(t)]).concat([[8 * beat, crash]]),
  [36, 36, 43, 45, 48, 45, 43, 40].map((m, k) => [k * beat, t => bass(m, t, 0.18)]),
  ['C', 'C', 'F', 'F', 'C', 'G', 'G', 'G'].map((ch, k) => [k * beat, t => guitar(ch, t)]),
  TRILL.map(([m, at, ms]) => [at, t => soloist(m, t, ms / 1000, 0.41)]),
];

// ---------- before a gig (openings.js) ----------
export const count =
  (hi = false) =>
  t =>
    click(t, hi, 0.45); // one stroke of the sticks that count in
export const hiss = t => hat(t, 0.3); // the same on the hi-hat
// a roll door goes up by one more slat, and is at the top
export const rattle = t => (brush(t, 0.16, 0.12), click(t + 0.05, false, 0.1));
export const thud = t => kick(t);
export const swish = sec => t => whoosh(t, sec, 0.12); // a curtain, or a lamp that turns
export const clack = t => (clap(t, 0.7, 1500), click(t, true, 0.4));
export const buzz = t => clap(t, 0.25, 6000); // a neon light that is not sure yet
export const snap = t => clap(t, 0.6, 2300); // fingers
export const low = (m, sec) => t => bass(m, t, sec);
export const horn = t => orch(3, 'F', t, 0.16, 0); // of the van
export const cough = t => (brush(t, 0.14, 0.1), brush(t + 0.17, 0.09, 0.14));
export const murmur = t => some(3, k => brush(t + k * 0.13, 0.03, 0.11));
export const lead = (m, sec) => t => soloist(m, t, sec, 0.3);
export const strings = (ch, sec) => t => [0, 1].forEach(k => orch(k, ch, t, sec / 2, 0));
