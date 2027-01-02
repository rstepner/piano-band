// The game goes by the clock of the sound engine. A phone may stop that clock in the middle of a run: after a call, or while another app was in front.
// Then nothing here may go on as if you could play: a sign covers the screen, and a tap or a piano key wakes it.

import {$, cur, flow, g, paused, save, seq, setCur, setG, setPaused, sleep, src, store} from '../state.js';
import {ctx, moving, nudge, rouse} from '../sound.js';
import {hideKeys, hold, nap, say, strike, tell} from '../draw/stage.js';
import {wired} from '../piano/input.js';
import {encoring, freshPiece} from './part.js';
import {piece} from '../content/pieces.js';
import {draw} from '../draw/sheet.js';
import {roomNoise} from '../piano/mic.js';
import {pm} from './modes.js';
import {barNo} from '../music.js';
import {shutStrip} from './teach.js';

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
// back(): it runs again. shift(by): there is a new sound engine, and all times have to move by so many seconds.
export function ticking(back, shift = move) {
  const ok = moving(still);
  if (!ok && !still) ask();
  if (ok) {
    if (seen.ctx && seen.ctx !== ctx) shift(ctx.currentTime - seen.t);
    seen = {ctx, t: ctx.currentTime};
  }
  const awake = ok && still;
  still = !ok;
  if (ok || !asking) nap(still); // it often goes on by itself: the sign is for when it does not, and then stays until it does
  if (awake) back?.();
  return ok;
}
// the pause panel is open, or the run is over: no sign over that
export const signOff = () => {
  still = false;
  nap(false);
};
export const forget = () => {
  signOff();
  seen = {};
};

// a new sound engine counts from 0 again: all that was noted by the old one moves along
function move(by) {
  if (g.copy) return g.copy.move(by);
  for (const run of [g, g.held]) for (const k of ['t', 't0', 'last', 'hush']) if (run?.[k]) run[k] += by;
}

// ---------- before and after a run ----------
let wl = null;
// the sound, the piano, the notes and a quiet room. false: something is missing, and the player knows what
export async function getReady() {
  if (!(await wired())) return false;
  // a surprise scale and a reading line are new every time
  if (!seq && !cur.part && !cur.after && (save.piece === '?' || cur.read) && flow.played) {
    setCur(freshPiece() || piece());
    draw(cur);
  }
  flow.played = true;
  if (src === 'mic') {
    say('One moment of quiet', 'Checking the room.');
    await sleep(500);
    await roomNoise();
  }
  if (src) return true;
  tell('Lost the piano', 'Connect it again, then play on.', 'lost'); // the input went away while we were starting
  return false;
}
// keep the phone awake while you play: your hands are on the piano, not the screen
export const awake = async () => {
  try {
    wl = await navigator.wakeLock?.request('screen');
  } catch (e) {}
};
export const drowse = () => {
  wl?.release().catch(() => {});
  wl = null;
};
// the bars that went wrong are kept for next time, from runs of the whole tune only, and not from an encore. at: the events to take them from, if not the wrong ones
export function keepSlips(all, at) {
  if (
    !g ||
    !g.o.song ||
    g.p.part ||
    g.p.after ||
    g.hear ||
    g.o.slip ||
    g.p.kind === 'Jam' ||
    encoring() ||
    !(all || g.bad.size)
  )
    return;
  pm(g.p).slips = [...new Set([...(at || g.bad)].map(i => barNo(g.p, g.ev[i].p)))].sort((a, b) => a - b);
  store();
}
// on: a set goes on, so the screen stays as it is while you play
export function end(on) {
  const changed = g && g.p !== cur;
  cancelAnimationFrame(flow.raf);
  keepSlips();
  setG(null);
  forget();
  shutStrip();
  if (changed) draw(cur); // without the change of the last lap
  hold(!!on);
  document.body.classList.remove('led');
  if (paused) {
    setPaused(false);
    $('pause').hidden = true;
    if (ctx) ctx.resume().catch(() => {});
  }
  drowse();
  hideKeys();
  strike(on);
}
