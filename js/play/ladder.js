// A scale is a ladder. The drummer sets the speed, and each steady lap adds to the groove: the bass, the guitar, a drum fill, then your solo.
// A ragged lap takes one of them away again. Three steady laps, and the band is a little faster next time. Two ragged ones in a row, and it slows down at once.

import {g, store} from '../state.js';
import {crash, snare} from '../sound.js';
import {band} from '../draw/stage.js';
import {pm, tempo} from './modes.js';

export const STEP = 4;
export const LIMIT = [40, 176]; // beats a minute

// the rung where all of your band plays, with fills. A steady lap up here brings the solo.
const full = () => Math.max(1, band());
// a reading line has the drummer only
export const players = () => (g.o.line ? Math.min(1, band()) : g.o.scale ? Math.min(band(), 1 + g.rung) : band());

// A lap is over. Returns what it brings: 'solo', 'slower' or nothing.
export function climb(steady) {
  const top = g.rung === full();
  g.rung = Math.max(0, Math.min(full(), g.rung + (steady ? 1 : -1)));
  g.ragged = steady ? 0 : g.ragged + 1;
  if (steady) return top ? 'solo' : '';
  if (!g.lead || g.ragged < 2) return '';
  g.ragged = 0;
  g.slowed = true;
  step(-STEP);
  g.tp = 60 / (tempo(g.p) * g.p.q);
  return 'slower';
}
function step(d) {
  pm(g.p).bpm = Math.max(LIMIT[0], Math.min(LIMIT[1], tempo(g.p) + d));
  store();
}

// At the end of a run: did it earn a faster band for the next time?
export function faster() {
  if (!g.lead || g.slowed || g.laps.filter(l => l.clean).length < 3) return false;
  step(STEP);
  return true;
}

// Half beat x at time T, on top of the groove: a roll into the next lap, and a crash on its first beat.
export function fill(x, T) {
  if (!g.o.scale || g.rung < full()) return;
  const left = length() - x;
  if (left <= 1.5 && x % 1) snare(T);
  if (left <= 1) snare(T + g.per / 4);
  if (!x && g.laps.length) crash(T);
}

// the beats of one lap, with the last note held to its end
export const length = () => g.ev.at(-1).p + g.ev.at(-1).d;
