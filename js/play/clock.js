// The game goes by the clock of the sound engine. A phone may stop that clock in the middle of a run: after a call, or while another app was in front.
// Then nothing here may go on as if you could play: a sign covers the screen, and a tap or a piano key wakes it.

import {g, src} from '../state.js';
import {ctx, moving, nudge, rouse} from '../sound.js';
import {nap, say} from '../draw/stage.js';
import {countIn} from './lead.js';

let still = false,
  asking = false, // it was asked to go on, and the answer is not here yet
  seen = {}; // the engine and its time when it still ran
export const stopped = () => still;

const ask = async () => {
  if (asking) return;
  asking = true;
  await nudge();
  asking = false;
};
// Go on, please. tap: a finger on the screen, which is all that some phones listen to.
export const goOn = tap => (tap && src !== 'mic' ? rouse() : ask());

// Once a frame, before anything else. False: the clock stands still, so this frame does nothing.
export function ticking() {
  const ok = moving();
  if (!ok && !still) ask();
  if (ok) {
    if (seen.ctx && seen.ctx !== ctx) move(ctx.currentTime - seen.t);
    seen = {ctx, t: ctx.currentTime};
  }
  const back = ok && still;
  still = !ok;
  nap(still);
  if (back) pickUp();
  return ok;
}
export const forget = () => {
  still = false;
  seen = {};
  nap(false);
};

// a new sound engine counts from 0 again: all that was noted by the old one moves along
function move(by) {
  if (g.copy) return g.copy.move(by);
  for (const run of [g, g.held, g.solo]) for (const k of ['t', 't0', 'last', 'hush']) if (run?.[k]) run[k] += by;
}
// Back in the run: in time again from this bar, or from the note that waits for you.
function pickUp() {
  if (g.copy) return;
  g.hold = null;
  g.last = ctx.currentTime;
  if (g.hear) return;
  say('Carry on', '');
  if (g.lead && !g.solo) countIn(Math.min(g.i, g.ev.length - 1));
}
