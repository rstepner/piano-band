// A scale is a ladder. The drummer sets the speed, and each steady lap adds to the groove: the bass, the guitar, a drum fill, then your solo.
// With few rounds to go, a steady lap brings more than one of them. A ragged lap takes one of them away again. Three steady laps, and the band is a little faster next time. Two ragged ones in a row, and it slows down at once.

import {g, seq, src, store} from '../state.js';
import {chordOf} from '../music.js';
import {bass, crash, guitar, hat, pluck, root, snare} from '../sound.js';
import {SOLOIST} from '../content/members.js';
import {band} from '../draw/people.js';
import {pm, tempo} from './modes.js';
import {rounds, soloLast} from './part.js';

export const STEP = 4;
export const LIMIT = [28, 176]; // beats a minute

// the rung where all of your band plays, with fills. A steady lap up here brings the solo. The soloist has no part in a scale, so is no rung, and comes on at the top.
export const full = () => Math.max(1, Math.min(SOLOIST, band()));
// While you drill a weak spot, nobody plays. A reading line has the drummer only. In a set there is one lap only, so there a scale has everybody.
export function players() {
  if (g.sec?.drill) return 0;
  if (g.o.line) return Math.min(1, band());
  return g.o.scale && !seq && g.rung < full() ? Math.min(band(), 1 + g.rung) : band();
}

// A lap is over. Returns what it brings: 'solo', 'slower' or nothing. spot: the weak spot, if it has one. Then you practise that and the speed stays.
export function climb(steady, spot) {
  const top = g.rung === full();
  g.rung = Math.max(0, Math.min(full(), g.rung + (steady ? stride() : -1)));
  g.ragged = steady ? 0 : g.ragged + 1;
  if (steady) return top ? 'solo' : '';
  if (!g.lead || spot >= 0 || g.ragged < 2) return '';
  g.ragged = 0;
  g.slowed = true;
  step(-STEP);
  g.tp = 60 / (tempo(g.p) * g.p.q);
  return 'slower';
}
// rungs for a steady lap: all of the band is in for the last round
const stride = () => Math.ceil(full() / Math.max(1, rounds() - 1));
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
  if (tuneOver()) {
    if (m) bass(m, T, g.per * 0.95);
    tune(x, ch, T);
    return true;
  }
  if ((g.level < 2 && !yours(x)) || src === 'mic') return false;
  if (g.n > 1 && m) bass(m, T, g.per * (yours(x) ? 0.48 : 0.95));
  if (g.level > 2) hat(T + g.per / 4, 0.05);
  if (g.n > 2 && chords(x) && (g.level > 2 ? [1, 1.5, 2.5, 3] : [1, 2, 3]).includes(b)) guitar(ch, T);
  return true;
}
// The note of the bass on half beat x, if it has one: it walks along the chord, and when your left hand plays it plays those notes with you.
const yours = x => /[lb]/.test(g.p.side || '') && !g.solo && g.ev.find(e => e.p === x)?.n[0].m;
export const bassNote = (x, ch) => {
  const b = x % g.p.bar;
  if (yours(x)) return yours(x) - 12;
  return b % 1 === 0 && root(ch) + [0, chordOf(ch).mid, 0, 7][b % 4];
};

// Your chords carry a tune: with everybody in, the guitarist plays one over them for as long as your laps are steady.
export const tuneOver = () =>
  g.p.step > 0 && !seq && src !== 'mic' && band() >= SOLOIST && g.rung === full() && !!g.laps.at(-1)?.clean;
let last = 72; // the last note of it
// On the beats, and between them more often as the level of the chords goes up: a note of the chord near the last one. It breathes at the end of a lap.
function tune(x, ch, T) {
  if (x > length() - 2 || (x % 1 && Math.random() > g.level / 8)) return;
  const {mid} = chordOf(ch),
    near = [0, mid, 7]
      .flatMap(d => [60, 72].map(o => o + ((root(ch) + d) % 12)))
      .filter(m => m !== last)
      .sort((a, b) => Math.abs(a - last) - Math.abs(b - last));
  last = near[Math.floor(Math.random() * 2)];
  pluck(last, T, g.per * 0.9);
}

// the beats of one lap, with the last note held to its end
export const length = () => g.ev.at(-1).p + g.ev.at(-1).d;

// ---------- your solo, as the band and the stage see it ----------
// the bar you are in: 'c', 'y', 's' or 'a'
export const barOf = beat => g.solo.bars[Math.max(0, Math.min(g.solo.bars.length - 1, Math.floor(beat / 4)))];
export const chords = x => !g.solo || 'ys'.includes(barOf(x)); // the guitarist plays the chords, but not while a lick is on
// Is there one still to come in this run? Not with the microphone, which would hear the band.
export const soloComes = () => !!g.o.scale && !!g.p.solo && !g.soloed && src !== 'mic' && soloLast();
