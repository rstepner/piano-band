// A scale is a ladder. The drummer sets the speed, and each steady lap adds to the groove: the bass, the guitar, a drum fill.
// With few rounds to go, a steady lap brings more than one of them. A ragged lap takes one of them away again. Three steady laps, and the band is a little faster next time. Two ragged ones in a row, and it slows down at once.

import {dreaming, g, seq, src, store} from '../state.js';
import {barLen, barNo, chordOf, inBar} from '../music.js';
import {bass, crash, guitar, hat, pluck, root, snare} from '../sound.js';
import {SOLOIST} from '../content/members.js';
import {band, bandOf} from '../draw/people.js';
import {pm, tempo} from './modes.js';
import {rounds, tuneLast} from './part.js';
import {backbeat, soundsIn} from './bought.js';
import {canGrow, heldNow, heldOf} from './progress.js';
import {goesWell} from './react.js';
import {heard} from './touch.js';

export const STEP = 4;
export const LIMIT = [28, 176]; // beats a minute

// the rung where all of your band plays, with fills. A steady lap up here brings a change (change.js). The soloist has no part in a scale, so is no rung, and comes on at the top.
export const full = () => Math.max(1, Math.min(SOLOIST, band()));
// While you drill a weak spot, nobody plays. A reading line has the drummer only. In a set there is one lap only, so there a scale has everybody.
export function players() {
  if (g.sec?.drill || seq?.job?.id === 'alone') return 0; // or a booking asks for you alone (jobs.js)
  if (g.p.strings) return bandOf(g.p);
  if (g.o.line) return Math.min(1, band());
  return g.o.scale && !seq && g.rung < full() ? Math.min(band(), 1 + g.rung) : band();
}

// A lap is over. Returns what it brings: 'change', 'slower' or nothing. spot: the weak spot, if it has one. Then you practise that and the speed stays.
export function climb(steady, spot) {
  const top = g.rung === full();
  g.rung = Math.max(0, Math.min(full(), g.rung + (steady ? stride() : -1)));
  g.ragged = steady ? 0 : g.ragged + 1;
  if (steady) return top ? 'change' : '';
  if (!g.lead || spot >= 0 || g.ragged < 2) return '';
  g.ragged = 0;
  g.slowed = true;
  step(-STEP);
  if (g.eased) {
    g.eased = tempo(g.p);
    return ''; // it is slower than that already
  }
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
  if (!g.o.scale || seq || g.rung < full() || g.p.change === 'rain') return; // too loud for a soft lap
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
  if (heard() > 1 && m) bass(m, T, g.per * (yours(x) ? 0.48 : 0.95));
  if (g.level > 2) hat(T + g.per / 4, 0.05);
  if (heard() > 2 && (g.level > 2 ? [1, 1.5, 2.5, 3] : [1, 2, 3]).includes(b)) guitar(ch, T);
  return true;
}
// The note of the bass on half beat x, if it has one: it walks along the chord, and when your left hand plays it plays those notes with you.
const yours = (x, p = g.p) => /[lb]/.test(p.side || '') && g.ev.find(e => e.p === x)?.n[0].m;
export const bassNote = (x, ch, p = g.p) => {
  const b = x % p.bar;
  if (yours(x, p)) return yours(x, p) - 12;
  return b % 1 === 0 && root(ch) + [0, chordOf(ch).mid, 0, 7][b % 4];
};

// A tune goes well (react.js): the bass walks, and the snare has a fill at the end of every fourth bar. True when it took the place of the plain bass and guitar.
// A tune whose beats go in groups or whose bars differ keeps the plain band, and so does one with a groove of its own.
export function more(x, ch, T) {
  const {p} = g,
    b = inBar(p, x),
    bar = barNo(p, x);
  if (!goesWell(bar) || p.change || p.groove || p.big || p.meters) return false;
  if (bar % 4 === 3 && b >= barLen(p, bar) - 1) {
    const own = soundsIn(p);
    if (x % 1) backbeat(own, T);
    if (!p.swing) backbeat(own, T + g.per / 4);
  }
  const m = bassNote(x, ch);
  if (m) bass(m, T, g.per * 0.95);
  if (g.n > 2 && b && b % 1 === 0) guitar(ch, T);
  return true;
}

// The level of a tune in a run: how often it came back and held. A return that is due has already what it is about to earn, but not at a gig or a booking.
export const levelOfTune = p =>
  !canGrow(p) || src === 'mic' || dreaming() || seq?.finale ? 0 : seq ? heldOf(p) : heldNow(p);
// What a tune earned by coming back: from level 1 a roll at the end of every fourth bar, from level 2 the bass walks, and from level 3 the guitar plays between the beats and the hat goes twice as fast.
// Not in what you practise slowly. True when it took the place of the plain bass and guitar. SOFTER: how loud it is next to a scale, until the tune goes well (react.js). A number to tune.
const SOFTER = 0.8;
export function earned(x, ch, T) {
  const {p} = g;
  if (g.o.scale || !g.level || src === 'mic' || g.sec || g.step || g.bars) return false;
  const b = inBar(p, x),
    bar = barNo(p, x),
    well = goesWell(bar),
    v = well ? 1 : SOFTER;
  if (g.level < 2 && well) return false; // more() has the same roll
  if (bar % 4 === 3 && b >= barLen(p, bar) - 1) {
    const own = soundsIn(p);
    if (x % 1) backbeat(own, T, v);
    backbeat(own, T + g.per / 4, v);
  }
  if (g.level < 2) return false;
  const m = bassNote(b, ch);
  if (heard() > 1 && m) bass(m, T, g.per * 0.95, v);
  if (g.level > 2) hat(T + g.per / 4, 0.05 * v);
  if (heard() > 2 && (g.level > 2 ? [1, 1.5, 2.5, 3] : [1, 2, 3]).includes(b)) guitar(ch, T, undefined, v);
  return true;
}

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

// Does a tune in the same key follow this run (after.js)? After every scale of the circle that goes round, but not after chords, and not in a lesson. The scales written for a lesson have no key there (of), so no tune fits them.
export const tuneComes = () => !!g.o.scale && !seq && g.p.kind === 'Scale' && !!g.p.of && tuneLast();
