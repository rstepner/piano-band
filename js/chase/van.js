// The van of a rival band is after you: this file says what lets it gain and what drops it back. The run is over when it has you (step() in run.js).
// In the very first run it comes with the third obstacle: until then (run.calm) nothing lets it gain.
// In a run with a goal it also gains by itself after a while, so that riding clean holds it and only boosts win ground.
// run.gap: how far ahead of it you are, in lengths. The picture is in picture/van.js, the small sign in hud.js.

import {bow, ctx, pluck, whoosh} from '../sound.js';
import {fire, on} from './bus.js';
import {up} from './key.js';
import {per} from './moves.js';

export const FAR = 5; // it never drops back further than this
const START = 3,
  DRIVE = [6, 2], // it gains by itself from this obstacle on, at every second one
  LAST = 1; // but never the last length: for that it takes a slip or a hit
// A wrong key costs more than a clean pass brings, so to guess is always worse than to read.
const MOVES = {slip: -0.5, hit: -2, helmet: -1, clean: 0.25, boost: 1, drive: -0.5};

const move = (run, what) => {
  run.gap = Math.max(0, Math.min(FAR, run.gap + MOVES[what]));
};
// Is it on the beat? off: seconds from it. When the beats go by faster there is less room, or a swerve at any time would do.
export const sharp = (off, per) => Math.abs(off) < Math.min(0.1, per / 6);

function honk(run, times) {
  const t = ctx.currentTime;
  if (t - run.honked < 0.4) return; // two wrong keys at once are one honk
  run.honked = t;
  for (let i = 0; i < times; i++) for (const m of [65, 69]) bow(false, m, t + i * 0.2, i === 1 ? 0.35 : 0.14, 0.9);
}

on('begin', ({run}) => {
  run.gap = START;
  run.honked = -1;
  run.facts.boosts = 0;
});
on('wrong', ({run}) => {
  if (run.calm) return;
  move(run, 'slip');
  honk(run, 1);
});
on('hit', ({run, saved}) => {
  if (run.calm) return;
  move(run, saved ? 'helmet' : 'hit');
  honk(run, 2);
});
// one for each obstacle, and only when you read it right the first time
function boost(run, it, off) {
  if (it.boosted || it.slips || off === null || !sharp(off, per(run))) return;
  it.boosted = true;
  move(run, 'boost');
  run.boost = 1;
  run.facts.boosts++;
  // up the chord of the key
  [0, 2, 4, 7].forEach((k, i) => pluck(up(run.key)[k].m + 12, ctx.currentTime + i * 0.05, 0.3));
  fire('boost', {run, it});
}
on('swerve', ({run, it, to, off}) => {
  if (it.free.includes(to)) boost(run, it, off);
});
// the air as you shoot past it
on('rush', ({secs}) => whoosh(ctx.currentTime, secs));
// what you do not swerve past, like a wall, is told here
on('pass', ({run, it, clean, off}) => {
  if (clean) move(run, 'clean');
  boost(run, it, off);
  const [from, every] = DRIVE,
    n = run.n + 1 - from; // run.n goes up after this
  if (!run.goal || n < 0 || n % every || run.gap <= LAST) return;
  move(run, 'drive');
  run.gap = Math.max(LAST, run.gap);
});
