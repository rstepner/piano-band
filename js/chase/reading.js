// What a run says about your reading: for each note you had to read, how long you looked for it, and whether a wrong key came first.
// Only the signs that you swerve by count, while you are not in a free lane yet. A wall goes by the beat, so its times say nothing, and a sign without notes has none to read. A piece of the scale or a chord is no reading either.
// save.chase.runs: the last few runs, each {note: [looks, slow ones, missed ones]}. save.chase.slow: up to three notes that stand out in them, the worst first.
// save.chase.look: how many seconds you take to find the first note of a sign. The signs come with the time for it (reading() in road.js).
// A note is its clef and its name: 'lA' in the bass clef, 'hF#' in the treble clef. The deck (deck.js) asks for the slow ones again.

import {save, store} from '../state.js';
import {on} from './bus.js';
import {LOOK} from './road.js';

// A short run asks for most notes once or twice. So a note is judged over a few runs, and one bad look is never enough.
const KEEP = 5, // runs
  ENOUGH = 6, // looks that say how long you usually take. With fewer, no look is slow
  TIMES = 2, // a slow look takes so many times as long as the usual one,
  LONGER = 1, // and so many seconds more
  BAD = 2, // so many bad looks make a note stand out, when they are half of its looks or more
  MOST = 3; // notes that are kept as slow

// looks: those of this run, {id, took, first, slip}. took: seconds, or none when the right key never came. first: the first note of its sign, which takes longer than the ones after it.
// list: the signs that are up, or null when you need not read them. half: the sign you are in the middle of, k: how many of its notes you have. slips: wrong keys since the last right one.
let looks, list, half, slips;
const idOf = (sign, note) => (sign.low ? 'l' : 'h') + note.s;
const missed = (sign, k) => looks.push({id: idOf(sign, sign.notes[k]), slip: true});

on('begin', () => {
  looks = [];
  list = null;
});
on('sign', ({run, it, list: signs}) => {
  list = signs.length > 1 && !it.free?.includes(run.lane) && !signs.some(s => s?.ids) ? signs : null;
  half = null;
  slips = 0;
});
on('right', ({sign, note, took}) => {
  if (!list || sign.html) return;
  const k = half?.sign === sign && note === sign.notes[half.k] ? half.k + 1 : 1;
  looks.push({id: idOf(sign, note), took, first: k === 1, slip: slips > 0});
  half = k < sign.notes.length ? {sign, k} : null;
  slips = 0;
});
// In the middle of a sign it is clear which note was meant. At its start it is the one you find next.
on('wrong', () => {
  if (!list) return;
  if (half) missed(half.sign, half.k);
  else slips++;
  half = null;
});
// You tried, and did not get there in time. With one lane free, it is clear which sign you needed.
on('hit', ({it}) => {
  const sign = it.free?.length === 1 && list?.[it.free[0]];
  if (sign && !sign.html && (half || slips)) missed(sign, half?.sign === sign ? half.k : 0);
  list = null;
});

const middle = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
// how long a look takes in this run, at the first note of a sign and at the ones after it. Infinity: too few to say
const usually = () =>
  [true, false].map(first => {
    const all = looks.filter(l => l.first === first).map(l => l.took);
    return all.length < ENOUGH ? Infinity : middle(all);
  });
// the looks of one run as {note: [looks, slow ones, missed ones]}
function counted(usual) {
  const out = {};
  for (const {id, took, first, slip} of looks) {
    const most = usual[first ? 0 : 1],
      n = (out[id] ||= [0, 0, 0]);
    n[0]++;
    if (slip) n[2]++;
    else if (took > most * TIMES && took > most + LONGER) n[1]++;
  }
  return out;
}
const bad = ([, slow, miss]) => slow + miss;
// the notes that stand out in these runs, the worst first, as [note, [looks, slow, missed]]
function worst(runs) {
  const all = {};
  for (const [id, n] of runs.flatMap(Object.entries)) all[id] = n.map((x, i) => x + (all[id]?.[i] || 0));
  return Object.entries(all)
    .filter(([, n]) => bad(n) >= BAD && bad(n) * 2 >= n[0])
    .sort(([, a], [, b]) => bad(b) - bad(a) || bad(b) / b[0] - bad(a) / a[0]);
}
const nameOf = id =>
  `${id[0] === 'l' ? 'bass' : 'treble'} ${id[1]}${{'#': ' sharp', b: ' flat'}[id.slice(2)] || id.slice(2)}`;

on('over', ({facts}) => {
  if (!looks.length) return;
  const usual = usually(),
    now = counted(usual),
    runs = (save.chase.runs = [...(save.chase.runs || []), now].slice(-KEEP)),
    out = worst(runs);
  save.chase.slow = out.slice(0, MOST).map(([id]) => id);
  // one run moves it by a third
  if (usual[0] < Infinity) save.chase.look = +((2 * (save.chase.look ?? LOOK) + usual[0]) / 3).toFixed(2);
  store();
  // the page after the run names one, and only when it went wrong in this run too
  const [id, n] = out.find(([id]) => now[id] && bad(now[id])) || [];
  if (id) facts.slow = `${n[2] > n[1] ? 'Missed' : 'Slow on'} ${nameOf(id)}.`;
});
