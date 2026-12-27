// A scale is a ladder. The drummer sets the speed, and each steady lap adds to the groove: the bass, the guitar, a drum fill, then your solo.
// A ragged lap takes one of them away again. Three steady laps, and the band is a little faster next time. Two ragged ones in a row, and it slows down at once.

import {g, seq, src, store} from '../state.js';
import {chordOf} from '../music.js';
import {bass, crash, guitar, hat, root, snare} from '../sound.js';
import {SINGER} from '../draw/people.js';
import {band} from '../draw/stage.js';
import {pm, tempo} from './modes.js';

export const STEP = 4;
export const LIMIT = [40, 176]; // beats a minute

// the rung where all of your band plays, with fills. A steady lap up here brings the solo. The singer has nothing to sing in a scale, so is no rung, and comes on at the top.
export const full = () => Math.max(1, Math.min(SINGER, band()));
// While you drill a weak spot, nobody plays. A reading line has the drummer only. In a set there is one lap only, so there a scale has everybody.
export function players() {
  if (g.sec?.drill) return 0;
  if (g.o.line) return Math.min(1, band());
  return g.o.scale && !seq && g.rung < full() ? Math.min(band(), 1 + g.rung) : band();
}

// A lap is over. Returns what it brings: 'solo', 'slower' or nothing. spot: the weak spot, if it has one. Then you practise that and the speed stays.
export function climb(steady, spot) {
  const top = g.rung === full();
  g.rung = Math.max(0, Math.min(full(), g.rung + (steady ? 1 : -1)));
  g.ragged = steady ? 0 : g.ragged + 1;
  if (steady) return top ? 'solo' : '';
  if (!g.lead || spot >= 0 || g.ragged < 2) return '';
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
  if (!g.o.lead || g.slowed || g.laps.filter(l => l.clean).length < 3) return false;
  step(STEP);
  return true;
}

// Half beat x at time T, on top of the groove: a roll into the next lap, and a crash on its first beat.
export function fill(x, T) {
  if (!g.o.scale || seq || g.rung < full()) return;
  const left = length() - x;
  if (left <= 1.5 && x % 1) snare(T);
  if (left <= 1 && !g.p.swing) snare(T + g.per / 4);
  if (!x && g.laps.length) crash(T);
}

// What the bass and the guitar play in a scale, richer with the level of its key (see keys.js): from level 2 the bass walks,
// from level 3 the guitar plays between the beats and the hat goes twice as fast. x: the beat. False: play it plain, as always with the mic open, which would hear it.
export function rich(x, ch, T) {
  const b = x % g.p.bar,
    m = bassNote(x, ch);
  if ((g.level < 2 && !yours(x)) || src === 'mic') return false;
  if (g.n > 1 && m) bass(m, T, g.per * (yours(x) ? 0.48 : 0.95));
  if (g.level > 2) hat(T + g.per / 4, 0.05);
  if (g.n > 2 && (g.level > 2 ? [1, 1.5, 2.5, 3] : [1, 2, 3]).includes(b)) guitar(ch, T);
  return true;
}
// The note of the bass on half beat x, if it has one: it walks along the chord, and when your left hand plays it plays those notes with you.
const yours = x => g.p.side !== 'r' && !g.solo && g.ev.find(e => e.p === x)?.n[0].m;
export const bassNote = (x, ch) => {
  const b = x % g.p.bar;
  if (yours(x)) return yours(x) - 12;
  return b % 1 === 0 && root(ch) + [0, chordOf(ch).mid, 0, 7][b % 4];
};
// From level 4 your solo is twice as long, and at the last level the whole band plays from the first note.
export const soloBars = () => (g.level > 3 ? 8 : 4);

// the beats of one lap, with the last note held to its end
export const length = () => g.ev.at(-1).p + g.ev.at(-1).d;
