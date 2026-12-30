// What an obstacle can do to a run, and where the run is in time. The kinds of obstacles use this, and so can whoever listens (bus.js).
// Keep times in beats (pos()), not in seconds: after a call the sound engine may count from 0 again.

import {ctx} from '../sound.js';
import {fire} from './bus.js';
import {speed} from './road.js';

// seconds a beat, now
export const per = run => 60 / speed(run.n, run.start, !!run.focus && run.focus !== 'reading');
// the beat the run is at, or was at time t
export function pos(run, t = ctx.currentTime) {
  const s = run.seg.findLast(s => s.t <= t) || run.seg[0];
  return s.b + (t - s.t) / s.per;
}
// how many seconds from the nearest beat, below 0 when early
export const offBeat = (run, t) => {
  const p = pos(run, t);
  return (p - Math.round(p)) * per(run);
};

// New signs. list: one for each lane with null for none, or with wide a single one. A sign: see deck.js.
// It may also have done: how many of its notes are played, and html: what it shows in place of notes.
export function show(run, list, wide = false) {
  run.signs = {list, wide, state: ''};
  run.look++;
  run.asked = pos(run);
  fire('sign', {run, it: run.it, list});
}
// The same signs, drawn anew. state: '' as always, 'now' play it now, 'hit' it was right, 'slip' a wrong key
export function mark(run, state) {
  run.signs.state = state;
  run.look++;
}
export function right(run, {note, sign, m, v, t}) {
  const p = pos(run, t),
    took = (p - run.asked) * per(run);
  run.asked = p;
  fire('right', {run, it: run.it, note, sign, m, v, t, took});
}
export function wrong(run, {m, v, t}) {
  run.it.slips++;
  fire('wrong', {run, it: run.it, m, v, t});
}
export function swerve(run, lane, t) {
  const from = run.lane,
    off = offBeat(run, t);
  run.lane = lane;
  run.it.off = off;
  fire('swerve', {run, it: run.it, from, to: lane, off});
}
