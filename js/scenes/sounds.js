// What the scenes sound like, all with the game's own instruments. Every sound takes the time to start at.
// None lasts much longer than a second, and longer ones are cued in pieces, so a skipped scene is quiet at once.

import {bass, clap, click, crash, guitar, hat, kick, orch, pno, root, snare, violins, voice} from '../sound.js';
import {pc} from '../music.js';

const some = (n, f) => Array.from({length: n}, (_, k) => f(k));

// half a second of a hall that claps, loud enough to follow a whole orchestra
export const claps = t => some(18, k => clap(t + Math.random() / 2, 0.2, [1200, 1600, 2000][k % 3]));
// the whole orchestra on one chord, sec seconds long, and one note of the violins over it
export const full = (ch, sec) => t => some(4, k => orch(k, ch, t, sec / 2, 0));
export const violin = (m, sec) => t => violins(m, t, sec);
export const hum = t => orch(1, 'C', t, 0.7, 0);
export const switchOn = t => click(t, true, 0.3);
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
export const held = t => orch(0, 'C', t, 0.7, 0);
export const swell = k => t => hat(t, 0.02 + 0.012 * k);

// everybody who is in, on one chord. You play it too.
export const chord = (ch, band) => t => {
  const r = 48 + ((pc(ch) + 12) % 12);
  [r, r + (/m(?!aj)/.test(ch) ? 3 : 4), r + 7, r + 12].forEach(m => pno(m, t, 1, 0.16));
  if (band.includes(0)) (kick(t), crash(t));
  if (band.includes(1)) bass(root(ch), t, 1);
  if (band.includes(2)) guitar(ch, t);
  if (band.includes(3)) voice(r + 19, t, 1, 0.09, 'a');
};

// How each member comes in, the rise: [ms, sound] in 1.2 s. And two bars alone, the fill, in 1.7 s.
export const RISE = [
  some(13, k => [k * 90, t => hat(t, 0.03 + 0.012 * k)]),
  some(10, k => [k * 120, t => bass(28 + k, t, 0.13)]),
  ['C', 'D', 'E', 'F'].map((ch, k) => [k * 300, t => guitar(ch, t)]),
  [55, 57, 59, 60].map((m, k) => [k * 300, t => voice(m, t, 0.32, 0.05 + 0.01 * k, 'u')]),
];
const beat = 212;
// the singer's fill: [note, when it starts, how long it is], in ms
export const SUNG = [
  [67, 0, 400],
  [69, 424, 190],
  [67, 636, 190],
  [64, 848, 400],
  [72, 1272, 640],
];
export const FILL = [
  some(8, k => [k * beat, t => ([0, 3, 6].includes(k) ? kick : snare)(t)]).concat([[8 * beat, crash]]),
  [36, 36, 43, 45, 48, 45, 43, 40].map((m, k) => [k * beat, t => bass(m, t, 0.18)]),
  ['C', 'C', 'F', 'F', 'C', 'G', 'G', 'G'].map((ch, k) => [k * beat, t => guitar(ch, t)]),
  SUNG.map(([m, at, ms]) => [at, t => voice(m, t, ms / 1000, 0.12, 'a')]),
];
