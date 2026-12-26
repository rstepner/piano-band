// Reading practice: random notes, and four fresh bars in one hand position.

import {save} from '../state.js';
import {LET, keyNote, layout, note} from '../music.js';

// a level's reading line: in the level's hand position, or an easier one while reading is still catching up (save.rp, set by the dream)
export const rl = (i, lh) => ({
  t: 'Reading line',
  kind: 'Read',
  gen: () => line(POS[Math.min(i, save.rp ?? 9)], lh, stepNow()),
});

// reading practice: random notes, with the ones you read slowly coming up more
export const READ = [
  ['r-treble', 'Treble staff', 28, 40],
  ['r-bass', 'Bass staff', 16, 28],
  ['r-both', 'Both staves', 16, 40],
].map(([id, t, lo, hi]) => ({id, t, lo, hi, read: true}));

// lowC: middle C belongs to the left hand, so it is drawn just over the bass staff
export function drill(r) {
  const ev = [];
  let last = -1;
  for (let i = 0; i < 24; i++) {
    const opts = [];
    for (let st = r.lo; st <= r.hi; st++)
      if (st !== last && (last < 0 || r.id === 'r-both' || Math.abs(st - last) <= 5)) {
        const n = note(LET[st % 7] + Math.floor(st / 7));
        opts.push([n, Math.min(8, save.read[n.id] || 2.5) ** 1.5]);
      }
    let x = Math.random() * opts.reduce((a, o) => a + o[1], 0),
      n = opts[0][0];
    for (const [o, w] of opts) {
      n = o;
      if ((x -= w) < 0) break;
    }
    last = n.step;
    ev.push({n: [n], d: 1});
  }
  const p = {
    id: r.id,
    t: r.t,
    read: true,
    lowC: r.id === 'r-bass',
    bar: 4,
    q: 1,
    pick: 0,
    bpm: 50,
    h: 'C Am F G C G'.split(' '),
    ev,
  };
  layout(p);
  return p;
}

// The steps a reading line climbs. Each new rhythm comes on one key first, then with moving notes.
// tap: one key. bars: the rhythms that are new at this step, one bar each, in beats. The ones of the steps before come back too.
export const STEPS = [
  {tap: true, bars: ['1 1 2', '2 1 1', '2 2', '1 2 1', '1 1 1 1']},
  {bars: []},
  {tap: true, bars: ['.5 .5 1 1 1', '1 .5 .5 1 1', '1 1 .5 .5 1', '.5 .5 1 2', '3 1']},
  {bars: []},
  {tap: true, bars: ['1.5 .5 1 1', '1.5 .5 2', '1 1 1.5 .5', '2 1.5 .5']},
  {bars: []},
];
// save.rs: [the step, good lines in a row, or poor ones when below 0]. It starts where the dream or earlier lines put your reading.
const climb = () => save.rs || [Math.min(save.rp || 0, 3), 0];
const stepNow = () => climb()[0];
// Two good lines in a row go up a step, two poor ones go down. Returns 1 or -1 when the step changed.
export function climbed(good, poor) {
  const [step, run] = climb(),
    now = good ? Math.max(run, 0) + 1 : poor ? Math.min(run, 0) - 1 : 0,
    to = Math.max(0, Math.min(STEPS.length - 1, step + (Math.abs(now) > 1 ? Math.sign(now) : 0)));
  save.rs = [to, Math.abs(now) > 1 ? 0 : now];
  return to - step;
}
const any = a => a[Math.floor(Math.random() * a.length)];
// four bars for a step, as the beats of each note: a new rhythm in the second and the third, and a long last note
function rhythm(step) {
  const fresh = STEPS[step].tap ? STEPS[step].bars : STEPS[step - 1].bars,
    old = STEPS.slice(0, step + 1).flatMap(s => s.bars),
    two = any(fresh),
    three = any(fresh.filter(b => b !== two));
  return [any(old), two, three, any(['1 1 2', '2 2'])].join(' ').split(' ').map(Number);
}

// reading lines: four fresh bars inside one hand position, moving by step and skip. Each is read once, so the score is a first try.
// Without a step, as in the dream: quarter notes, and you lead. With one the drummer leads, see how() in play/modes.js.
// a position: name, staff step under the right thumb, staff step under the left little finger, key signature, chords, where the first finger sits on the page
export const POS = [
  [
    'C position',
    28,
    21,
    0,
    'C C G C',
    'Thumb on middle C, the short line under the staff.',
    'Little finger on C, the second space of the bass staff.',
  ],
  [
    'G position',
    32,
    18,
    1,
    'G G D G',
    'Thumb on G, the second line, where the treble sign curls.',
    'Little finger on low G, the bottom line of the bass staff.',
  ],
  [
    'F position',
    31,
    17,
    -1,
    'F F C F',
    'Thumb on F, the first space. Finger 4 is B flat.',
    'Little finger on low F, just under the bass staff. Finger 2 is B flat.',
  ],
  [
    'D position',
    29,
    22,
    2,
    'D D A D',
    'Thumb on D, just under the staff. Finger 3 is F sharp.',
    'Little finger on D, the middle line of the bass staff. Finger 3 is F sharp.',
  ],
];
export function line(pos, lh, step) {
  const [name, r, l, k, h, tr, tl] = pos,
    base = lh ? l : r,
    led = step !== undefined,
    tap = led && !!STEPS[step].tap,
    beats = led ? rhythm(step) : [...Array(14).fill(1), 2],
    last = beats.length - 1,
    ev = [],
    keys = {};
  let d = lh ? 4 : 0,
    dir = lh ? -1 : 1; // start on the thumb
  for (let i = 0; i < 5; i++) keys[keyNote(base + i, k).m] = lh ? 5 - i : i + 1;
  for (let i = 0; i <= last; i++) {
    if (tap)
      d = lh ? 4 : 0; // the thumb, all the way
    else if (i === last)
      d = lh && d > 2 ? 4 : 0; // end on the key note, or the left thumb when that is nearer
    else if (i) {
      let o = [-2, -1, 1, 2].filter(
        x => d + x >= 0 && d + x <= 4 && (i < last - 1 || [1, 2, lh ? 3 : 9].includes(d + x)),
      );
      const w = o.map(x => (Math.abs(x) === 1 ? 2 : 1) * (x * dir > 0 ? 2 : 1));
      let x = Math.random() * w.reduce((a, b) => a + b),
        j = 0;
      while ((x -= w[j]) >= 0) j++;
      dir = Math.sign(o[j]);
      d += o[j];
    }
    const e = {n: [keyNote(base + d, k)], d: beats[i]};
    if (lh) e.lh = true;
    ev.push(e);
  }
  ev[0].f = keys[ev[0].n[0].m]; // its first finger, as print has it
  ev[0].pf = true;
  const p = {
    id: 'line',
    t: tap ? 'Read the rhythm' : led ? 'Read it in time' : 'Read it once, slowly',
    read: true,
    line: true,
    led,
    tap,
    pi: POS.indexOf(pos),
    k,
    bar: 4,
    q: 1,
    pick: 0,
    bpm: 60,
    h: tap ? Array(4).fill(h.split(' ')[0]) : h.split(' '),
    ev,
    hand: {keys: tap ? {[ev[0].n[0].m]: 1} : keys, text: `${lh ? 'Left' : 'Right'} hand, ${name}. ${lh ? tl : tr}`},
  };
  layout(p);
  return p;
}
export const LINES = POS.flatMap((pos, i) =>
  [false, true].map(lh => ({
    id: `ln${i}${lh ? 'l' : 'r'}`,
    t: `${pos[0]}, ${lh ? 'left' : 'right'} hand`,
    gen: () => line(pos, lh, stepNow()),
  })),
);
export const reader = () => READ.find(r => r.id === save.piece);
