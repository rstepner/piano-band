// Reading practice: random notes, and four fresh bars in one hand position.

import {save} from '../state.js';
import {LET, keyNote, layout, note, parse} from '../music.js';
import {UNSEEN} from './unseen.js';
import {any} from '../util.js';

// a level's reading line: in the level's hand position, or an easier one while reading is still catching up (save.rp, set by the dream)
// i: the hand position, by its place in POS, or 'Am' or 'Em' for one of MINOR. These two are read in their lessons only.
// step: the rhythm that the lesson is about, by its place in STEPS. Then the line is always made up.
// most: the last step it may go to, so that the warm-up asks for no rhythm before its lesson (readMost() in play/progress.js).
// three: tunes with three beats may come too.
export const rl = (i, lh, step, most, three = true) => ({
  t: 'Reading line',
  kind: 'Read',
  gen() {
    if (MINOR[i]) return line(MINOR[i], lh, step);
    const at = Math.min(i, save.rp ?? 9);
    if (step !== undefined) return line(POS[at], lh, step);
    return {...((!save.unseen?.real && unseen(at, lh, most, three)) || line(POS[at], lh, stepNow(most))), most};
  },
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
// name: what is new, as the result says it.
// Then the notes get harder. pass: the other hand takes over halfway. move: the hand leaves its five keys halfway.
// both: the left hand holds a note under each bar. long: eight bars.
export const STEPS = [
  {name: 'quarters and halves on one key', tap: true, bars: ['1 1 2', '2 1 1', '2 2', '1 2 1', '1 1 1 1']},
  {name: 'quarters and halves that move', bars: []},
  {
    name: 'eighth notes on one key',
    tap: true,
    bars: ['.5 .5 1 1 1', '1 .5 .5 1 1', '1 1 .5 .5 1', '.5 .5 1 2'],
  },
  {name: 'eighth notes that move', bars: []},
  {
    name: 'dotted notes on one key',
    tap: true,
    bars: ['1.5 .5 1 1', '1.5 .5 2', '1 1 1.5 .5', '2 1.5 .5', '3 1'],
  },
  {name: 'dotted notes that move', bars: []},
  {name: 'one hand, then the other', bars: [], pass: true},
  {name: 'the hand moves', bars: [], move: true},
  {name: 'a left hand under it', bars: [], both: true},
  {name: 'eight bars, both hands', bars: [], both: true, long: true},
];
const LEFT = STEPS.findIndex(s => s.pass); // from here on the left hand reads too
// save.rs: [the step, good lines in a row, or poor ones when below 0]. It starts where the dream or earlier lines put your reading.
const climb = () => save.rs || [Math.min(save.rp || 0, 3), 0];
const stepNow = (most = STEPS.length) => Math.min(climb()[0], most);
// The rule of the steps, for reading lines and tunes by ear: two good ones in a row go up one, two poor ones go down one.
// Takes and returns what is saved: [the step, good ones in a row, or poor ones when below 0]. steps: how many there are
export function moved([step, run], good, poor, steps) {
  const now = good ? Math.max(run, 0) + 1 : poor ? Math.min(run, 0) - 1 : 0,
    turn = Math.abs(now) > 1;
  return [Math.max(0, Math.min(steps - 1, step + (turn ? Math.sign(now) : 0))), turn ? 0 : now];
}
// The furthest step of your reading lines (line) and of your tunes by ear (ear), for the profile: a step can go down again, and this does not.
// A save from before there was save.top has the step it is on.
export const raise = (what, step) => ((save.top ||= {})[what] = Math.max(save.top[what] ?? 0, step));
export const topStep = () => Math.max(save.top?.line ?? 0, climb()[0]);
// After a line. Returns 1 or -1 when the step changed. most: of the line, see rl()
export function climbed(good, poor, most = STEPS.length) {
  const [step] = climb();
  raise('line', step);
  if (good && step >= most) return 0;
  save.rs = moved(climb(), good, poor, STEPS.length);
  raise('line', save.rs[0]);
  return save.rs[0] - step;
}
// four bars for a step, as the beats of each note: a new rhythm in the second and the third, and a long last note
function rhythm(step) {
  const known = STEPS.slice(0, step + 1).filter(s => s.bars.length),
    old = known.flatMap(s => s.bars),
    fresh = step < 6 ? known.at(-1).bars : old,
    two = any(fresh),
    three = any(fresh.filter(b => b !== two));
  return [any(old), two, three, any(['1 1 2', '2 2'])].join(' ').split(' ').map(Number);
}

// A real tune you have not read yet, easy for your step, in one of the first keys of POS. None when you have read them all.
// save.unseen: {real: the last line was one, ids: the ones you have read}
function unseen(keys, lh, most, three) {
  const next = UNSEEN.find(
    x =>
      x.need <= stepNow(most) &&
      (!lh || x.lh) &&
      (three || x.bar !== 3) &&
      !(x.lh && most < LEFT) &&
      posFor(x) <= keys &&
      !(save.unseen?.ids || []).includes(x.id),
  );
  return next && realTune(next);
}
export function realTune(u) {
  const marks = [],
    x = u.x.replace(/\S+/g, w => {
      const [f, n] = w.split('=');
      marks.push(n && +f);
      return n || w;
    }),
    ev = parse(x, 1);
  ev.forEach((e, i) => {
    if (u.lh) e.lh = e.n[0].lh = true;
    if (marks[i]) Object.assign(e, {f: marks[i], pf: true});
  });
  const f = marks[0],
    moves = marks.filter(Boolean).length > 1,
    p = {
      id: 'line',
      t: 'Read a real tune',
      read: true,
      line: true,
      led: true,
      real: u,
      pi: SIGNS.indexOf(u.k),
      k: u.k,
      bar: u.bar,
      q: 1,
      pick: u.pick || 0,
      bpm: 60,
      h: u.h.split(' '),
      hb: u.hb,
      ev,
      hand: {
        keys: keysOf(ev[0].n[0].step - (u.lh ? 5 - f : f - 1), u.k, u.lh),
        text: `${u.lh ? 'Left' : 'Right'} hand, ${f === 1 ? 'the thumb' : `finger ${f}`} on ${ev[0].n[0].s[0]}.${moves ? ' It moves where a finger number is printed.' : ''}`,
      },
    };
  layout(p);
  return p;
}
// a line was read to its end
export function readLine({real}) {
  const ids = save.unseen?.ids || [];
  save.unseen = {real: !!real, ids: real ? [...ids, real.id] : ids};
}

// reading lines: fresh bars that move by step and skip, four of them, inside one hand position until the last steps. Each is read once, so the score is a first try.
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
// The minor ones, the same way. The warm-up, the dream and the list of lines go by POS, so they are not in it.
export const MINOR = {
  Am: [
    'A position',
    33,
    19,
    0,
    'Am Am E Am',
    'Thumb on the A over middle C, in the second space.',
    'Little finger on low A, the first space of the bass staff.',
  ],
  Em: [
    'E position',
    30,
    23,
    1,
    'Em Em B Em',
    'Thumb on E, the lowest line. Finger 2 is F sharp.',
    'Little finger on E, the third space of the bass staff. Finger 4 is F sharp.',
  ],
};
const SIGNS = POS.map(p => p[3]);
// The position a real tune comes with: the one with its signs, or the last one when it has a sharp or a flat that its key has not.
const posFor = ({k, x}) =>
  parse(x.replace(/\d=/g, ''), 1).every(({n: [n]}) => !n || n.m === keyNote(n.step, k).m)
    ? SIGNS.indexOf(k)
    : POS.length - 1;
const keysOf = (base, k, lh) =>
  Object.fromEntries([0, 1, 2, 3, 4].map(i => [keyNote(base + i, k).m, lh ? 5 - i : i + 1]));
export function line(pos, lh, step) {
  const [name, r, l, k, h, tr, tl] = pos,
    led = step !== undefined,
    {tap, pass, move, both, long} = STEPS[step] || {},
    beats = led ? [...rhythm(step), ...(long ? rhythm(step) : [])] : [...Array(14).fill(1), 2],
    last = beats.length - 1,
    chords = tap ? Array(4).fill(h.split(' ')[0]) : h.split(' ').concat(long ? h.split(' ') : []),
    ev = [];
  if (both) lh = false; // the right hand has the tune
  let d = lh ? 4 : 0,
    dir = lh ? -1 : 1, // start on the thumb
    low = 0, // the hand is over the keys low to low + 4, counted from the key note
    at = 0;
  for (let i = 0; i <= last; i++) {
    const half = at === 8 && (pass || move), // the third bar begins
      five = both && !(at % 4) && chords[at / 4] !== chords[0]; // the bar on chord 5
    if (half && pass) lh = !lh;
    if (half && move) low = 3;
    if (tap)
      d = lh ? 4 : 0; // the thumb, all the way
    else if (i === last)
      d = move ? 7 : lh && d > 2 ? 4 : 0; // end on the key note, or the left thumb when that is nearer
    else if (half && move)
      d = Math.max(low, d + 1); // up into the new place
    else if (five)
      d = d > 2 ? 4 : 1; // a note of that chord
    else if (i) {
      let o = [-2, -1, 1, 2].filter(
        x => d + x >= low && d + x <= low + 4 && (i < last - 1 || (move ? [5, 6] : [1, 2, lh ? 3 : 9]).includes(d + x)),
      );
      if (!o.length) o = [1]; // up at the top there is nowhere else to come from
      const w = o.map(x => (Math.abs(x) === 1 ? 2 : 1) * (x * dir > 0 ? 2 : 1));
      let x = Math.random() * w.reduce((a, b) => a + b),
        j = 0;
      while ((x -= w[j]) >= 0) j++;
      dir = Math.sign(o[j]);
      d += o[j];
    }
    const base = lh ? l : r,
      n = keyNote(base + d, k),
      e = {n: [n], d: beats[i]};
    n.lh = !!lh;
    if (lh) e.lh = true;
    // its finger where print has it: on the first note, and where a hand starts or moves
    if (!i || half) {
      e.f = lh ? 5 - (d - low) : d - low + 1;
      e.pf = true;
    }
    // under each bar the left hand holds the root of its chord, with the little finger or the thumb
    if (both && !(at % 4)) e.n.unshift({...keyNote(l + (five ? 4 : 0), k), lh: true, len: 4});
    at += beats[i];
    ev.push(e);
  }
  const two = pass || both,
    base = lh ? l : r,
    side = left => `${left ? 'Left' : 'Right'} hand, ${name}. ${left ? tl : tr}`;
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
    h: chords,
    ev,
    hand: {
      keys: tap ? {[ev[0].n[0].m]: 1} : two ? {...keysOf(l, k, true), ...keysOf(r, k)} : keysOf(base, k, lh),
      text: two ? `${side(false)} ${side(true)}` : side(lh),
    },
  };
  layout(p);
  return p;
}
export const LINES = [
  // new bars, when no tune is left for your step
  {
    id: 'lnreal',
    t: 'A real tune you have not seen',
    gen: () => unseen(POS.length - 1) || line(POS[0], false, stepNow()),
  },
  // named for one hand, so they stop before the steps where both read, and a good one does not move you on from there
  ...POS.flatMap((pos, i) =>
    [false, true].map(lh => ({
      id: `ln${i}${lh ? 'l' : 'r'}`,
      t: `${pos[0]}, ${lh ? 'left' : 'right'} hand`,
      gen: () => ({...line(pos, lh, Math.min(stepNow(), LEFT - 1)), most: LEFT}),
    })),
  ),
];
export const reader = () => READ.find(r => r.id === save.piece);
