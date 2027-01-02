// What an obstacle can do to a run, and where the run is in time. The kinds of obstacles use this, and so can whoever listens (bus.js).
// Keep times in beats (pos()), not in seconds: after a call the sound engine may count from 0 again.

import {ctx} from '../sound.js';
import {fire} from './bus.js';
import {speed} from './road.js';

// is there something in this run that has to stay even?
export const even = run => !!run.focus && run.focus !== 'reading';
// seconds a beat, now
export const per = run => 60 / speed(run.level, run.start, even(run));
// the beat the run is at, or was at time t
export function pos(run, t = ctx.currentTime) {
  const s = run.seg.findLast(s => s.t <= t) || run.seg[0];
  return s.b + (t - s.t) / s.per;
}
// is the band silent at this beat, as the obstacle wants it so?
export const away = ({it}, beat) => !!it?.kind?.away?.(it, it.beat - beat);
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

// ---------- the rush ----------
// Being right pays at once: the way to the obstacle is cut short, and the road shoots by until you are past it. run.beat and the band know nothing of it, only the road does.
// So there are two ways to say where you are. run.p: the beat, for all that goes with the music. run.d: the road under you, in beats of road, which is run.p and what the rushes skipped.
// run.fast: how much faster than the beat that road goes by, 0 when there is no rush.
const SEE = 0.35, // seconds that a rush takes at least, or you would not see what you got past
  FAST = 10, // and at least one beat for so many beats of road
  UP = 0.4, // the part of the way in which it gains speed
  OUT = 0.6; // beats after it in which it loses its speed again. This road is a gift

// The obstacle is solved: it asks for nothing more, and comes at you now. You get there on a beat, but not before the band begins.
// It gives how many beats were cut out, 0 when it was near anyway. A kind that keeps beats of its own beside it.beat has to move them by as many.
export function rush(run, it) {
  const p = pos(run),
    left = it.beat - p,
    to = Math.max(0, Math.ceil(p + Math.max(SEE / per(run), left / FAST))),
    cut = it.beat - to;
  it.solved = true;
  if (cut <= 0) return 0;
  const [from] = rushed(run, p), // the rush before may not be quite over
    by = cut + (run.rush?.all ?? 0) - from,
    long = to - p,
    speed = by / (long * (1 - UP / 2));
  it.beat = to;
  it.stands = to + from + by;
  run.rush = {p, from, by, long, speed, all: from + by + (speed * OUT) / 2};
  fire('rush', {run, it, cut, secs: long * per(run)});
  return cut;
}
// How many beats of road the rushes have skipped at beat p, and how much faster than the beat the road goes by there.
function rushed({rush}, p) {
  if (!rush) return [0, 0];
  const {from, by, long, speed} = rush,
    on = p - rush.p,
    up = UP * long,
    out = Math.min(OUT, on - long);
  if (on <= 0) return [from, 0];
  if (on < up) return [from + (speed * on * on) / up / 2, (speed * on) / up];
  if (out < 0) return [from + speed * (on - up / 2), speed];
  return [from + by + speed * (out - (out * out) / OUT / 2), speed * (1 - out / OUT)];
}
// once a frame, when run.p is known
export function ride(run) {
  const [more, fast] = rushed(run, run.p);
  Object.assign(run, {d: run.p + more, fast});
}
// How far ahead of you an obstacle is on the road, in beats. It is it.beat - run.p, but in a rush it is still on its way.
export const far = (run, it) =>
  it.stands === undefined ? it.beat - run.p + (run.rush ? run.rush.all - (run.d - run.p) : 0) : it.stands - run.d;
