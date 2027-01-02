// The rules of the sprint: a scale of one octave up and down, three times without a stop, against the ghost of your best one. No page and no picture here: sprint.js brings both.
// All times are in milliseconds, and counted from your first right key.

import {save, store} from '../state.js';
import {same} from './road.js';

export const ROUNDS = 3;
const DEAD = 500, // after a wrong key no key counts for so long
  EVEN = 0.22, // how far a step may be off, as in a steady lap (js/play/score.js), or 75 milliseconds when you play fast
  CLEAN = 2 / 3; // of the steps must be without a wrong key, or nothing is said about how even they were

// Your best sprints: save.chase.ghost.Am.r is the one of A minor with the right hand (l: the left, b: both). It is a list of when each note fell, in tenths of a second, so the last one is its time.
// Of two devices the shorter time counts, and its list comes with it (join() in js/sync.js).
const notesIn = p => p.ev.length * ROUNDS;
export const ghostOf = p => {
  const list = save.chase.ghost?.[p.of]?.[p.side];
  return list?.length === notesIn(p) ? list : null;
};
const keep = ({p, times}) => {
  const all = (save.chase.ghost ||= {});
  (all[p.of] ||= {})[p.side] = times.map(tenths);
  store();
};
const tenths = ms => Math.round(ms / 100);

// k: how many notes have fallen, times: when. all: how many there are. ran: how long the clock went before it stood still, from: since when it goes again, or null while it stands. slip: up to when no key counts.
// down: the keys of the note that is due. flaws: the notes that say nothing about how even you play. ghost: when each of its notes fell.
// For the picture: p, the step you are at, ghostP, the one of the ghost, x, your lane from the middle, hurt goes from 1 to 0. No field may be called fell: in the chase that is the fall, and then you are not drawn (picture/rider.js).
export const sprint = p => ({
  ...{p: 0, ghostP: 0, x: 0, hurt: 0},
  ...{
    piece: p,
    all: notesIn(p),
    k: 0,
    times: [],
    ran: 0,
    from: null,
    slip: 0,
    down: [],
    flaws: new Set(),
    ghost: ghostOf(p),
  },
});
export const clock = (s, t) => s.ran + (s.from === null ? 0 : t - s.from);
const due = s => s.piece.ev[s.k % s.piece.ev.length].n;
// any octave will do
export const fits = (s, m) => s.k < s.all && due(s).some(n => same(m, n.m));
export const stand = (s, t) => {
  s.ran = clock(s, t);
  s.from = null;
  s.flaws.add(s.k); // your hands were away before this note
};

// A key goes down. '': it does not count, 'slip', 'right', or 'over' with the last note. The clock starts with a right key, at first and after a pause.
// Both hands play the same note, an octave apart: it falls when two keys with its name are down, one after the other in any order, and its time is the one of the second key.
export function key(s, m, t) {
  if (s.k >= s.all) return '';
  const now = clock(s, t);
  if (now < s.slip) return '';
  if (!fits(s, m)) {
    s.down = [];
    s.flaws.add(s.k);
    if (s.from !== null) s.slip = now + DEAD;
    return 'slip';
  }
  if (s.from === null) s.from = t;
  if (!s.down.includes(m)) s.down.push(m);
  if (s.down.length < due(s).length) return 'right';
  s.down = [];
  s.slip = 0;
  s.times.push(now);
  s.k++;
  return s.k < s.all ? 'right' : 'over';
}

// How many seconds you were ahead of the ghost at your last note. Below 0: behind
export const lead = s => (s.ghost && s.k ? (s.ghost[s.k - 1] - tenths(s.times[s.k - 1])) / 10 : 0);
// how many notes of the ghost have fallen at time t
export const ghostK = (s, t) => (s.from === null && !s.ran ? 0 : s.ghost.filter(x => x * 100 <= clock(s, t)).length);

// 1: your notes were clearly even, -1: clearly not, 0: neither, or too few of them to tell.
// Each round is measured by its own usual step, so a faster last round is no fault. The first note of a round is left out, as the hand strikes one key twice there.
function evenness({times, flaws, piece, all}) {
  const n = piece.ev.length,
    off = [],
    limits = [];
  for (let r = 0; r < all; r += n) {
    const steps = [];
    for (let i = r + 1; i < r + n; i++) if (!flaws.has(i)) steps.push(Math.max(1, times[i] - times[i - 1]));
    if (!steps.length) continue;
    const usual = [...steps].sort((a, b) => a - b)[steps.length >> 1];
    limits.push(Math.max(EVEN, 75 / usual));
    off.push(...steps.map(d => Math.log(d / usual) ** 2));
  }
  if (off.length < CLEAN * (all - ROUNDS)) return 0;
  const spread = Math.sqrt(off.reduce((a, b) => a + b) / off.length),
    limit = limits.reduce((a, b) => a + b) / limits.length;
  return spread <= limit ? 1 : spread > 2 * limit ? -1 : 0;
}

// The last note fell. secs: your time, by: how many seconds faster than the ghost, or null when there was none. The best one is the next ghost.
// rounds: how many of the three were without a wrong key, when the notes were even: as many steady rounds as that (practice.js).
export function result(s) {
  const by = s.ghost ? lead(s) : null;
  if (by === null || by > 0) keep({p: s.piece, times: s.times});
  const n = s.piece.ev.length,
    even = evenness(s),
    clean = [...Array(ROUNDS).keys()].filter(r => ![...s.flaws].some(k => Math.floor(k / n) === r)).length;
  return {secs: tenths(s.times.at(-1)) / 10, by, even, rounds: even === 1 ? clean : 0};
}
