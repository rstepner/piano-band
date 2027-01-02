// What a key of your piano does, wherever you are: it is judged, or it starts, goes on or goes back.

import {chaseKey, chasing} from '../chase/chase.js';
import {sprintKey, sprinting} from '../chase/sprint.js';
import {cur, flow, g, paused, seq, src, to} from '../state.js';
import {met} from '../scenes/scenes.js';
import {away, firstLesson, pause, restart} from './pause.js';
import {goOn, stopped} from '../play/clock.js';
import {onward} from '../play/dream.js';
import {offered} from '../play/offer.js';
import {record} from '../play/recorder.js';
import {taping} from '../play/tape.js';
import {ctx, struckAt, vol} from '../sound.js';
import {firstKey, notYet} from '../play/teach.js';
import {key} from '../play/lead.js';
import {free} from '../play/chart.js';
import {beatAt, loose} from '../play/feel.js';
import {farKeys} from '../play/modes.js';
import {judge} from '../play/run.js';
import {reach, top} from '../music.js';
import {checking, tapKey} from '../piano/delay.js';
import {between, keyBetween} from '../play/rehearsal.js';
import {again, next, resting} from './cards.js';
import {naming} from './bandname.js';
import {obKey} from './first-run.js';
import {trying} from './setlist.js';
import {finish} from '../play/finish.js';

// The game plays something for you to hear. Your keys are off meanwhile: they make no sound and start nothing, so that you do not play over it.
to.hearing = () =>
  !paused && !!(g?.hear || g?.teach?.step === 'watch' || g?.copy?.hearing() || (!g && (taping() || trying())));

const LOW = 36, // the second C of a long piano, and the keys under it
  TOP = 84; // the C two octaves over middle C, and the keys above it
// a key goes down: m the key, ts when, v how hard
to.onKey = function (m, ts, v) {
  if (checking()) return tapKey(ts); // the check of the delay lies over the page
  if (naming()) return; // the page for the name of the band lies over everything, and wants a tap
  if (sprinting()) return sprintKey(m, ts); // it is opened from the page of the chase, which waits under it
  if (chasing()) return chaseKey(m, ts, v);
  if (!g && (met() || onward())) return; // a scene is on, or the orchestra plays: any key moves on
  if (paused) return away ? pause(false) : undefined;
  if (g && stopped()) return goOn(); // the sound sleeps, and this key wakes it
  if (to.hearing()) return;
  if (!src || src === 'mic') return;
  if (g?.copy) return g.copy.key(m, ts); // hear it, copy it, read it (copy.js)
  if (flow.ob >= 0) return obKey(m);
  if (offered() && m <= 36) return firstLesson();
  if (g) loudness(v);
  if (g) record(m, struckAt(ts), v);
  if (g?.hold?.m === m) g.hold.up = false;
  if (isFar(m)) return farKey(m);
  if (!g || ctx.currentTime < g.hush) return;
  if (notYet() && !firstKey(m)) return;
  if (g.lead) return key(m, ts);
  if (loose(m, ctx.currentTime)) return;
  if (g.p.chart && free(m, beatAt(ctx.currentTime))) return;
  judge(m, ts);
};
// the band plays as loud as you do: its volume follows how hard the last few keys were struck
function loudness(v) {
  g.press = v;
  g.vel = g.vel ? g.vel * 0.7 + v * 0.3 : v;
  vol.gain.setTargetAtTime(Math.max(0.3, Math.min(1, 0.25 + g.vel / 110)), ctx.currentTime, 0.25);
}
function isFar(m) {
  if (m > LOW && m < TOP) return false;
  if (!g && between()) return true; // nothing is played, so no piece needs these keys
  if (!farKeys()) return false;
  if (!g) return true;
  if (g.p.chart && m <= LOW) return false; // a low note of the left hand, which plays what it likes
  // not a far key when it is a note of the piece in the octave the player is using
  if (g.shift === null) return (m - top(g.ev[g.i]).m) % 12 !== 0;
  const [lo, hi] = reach(cur);
  return m < lo + g.shift || m > hi + g.shift;
}
function farKey(m) {
  const low = m <= LOW;
  if (!g && between()) return keyBetween(low);
  if (resting()) return;
  if (!g && !flow.gapT) return low ? again() : next();
  if (low) return restart();
  if (g?.p.loop && !seq) finish(); // a set is not cut short by a stray key
}
