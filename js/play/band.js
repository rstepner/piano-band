// What the band plays: the drums, the bass and the chords of half a beat, and the notes of the other hand. When you lead it plays up to your next note, and waits.
// Under a song you added it is strings and nobody else (content/strings.js).

import {dreaming, g, seq, src} from '../state.js';
import {
  bass,
  bow,
  brush,
  crash,
  ctx,
  guitar,
  hat,
  horns,
  kick,
  orch,
  pluck,
  pno,
  root,
  snare,
  soloist,
  under,
} from '../sound.js';
import {barFrom, barLen, barNo, chordOf, inBar, mine, pc, song, span} from '../music.js';
import {band} from '../draw/people.js';
import {inStay} from './jobs.js';
import {heard} from './touch.js';
import {answers, backbeat, soundsIn} from './bought.js';
import {bassNote, earned, fill, more, rich} from './ladder.js';
import {turnIn} from './react.js';
import {feel} from './change.js';
import {GROOVES} from '../content/grooves.js';
import {SOLOIST} from '../content/members.js';
import {bows} from '../content/strings.js';
// How loud the other hand is, and in a part of a tune where you play one hand or only beat 1, as there it is a duet. Numbers to tune by ear. Not by microphone, which hears it too
const OTHER = 0.17,
  DUET = 0.28;
// a note the band plays: the other hand, softly, its own turn, on the guitar, or the tune of the soloist you play for
export const other = (h, T) =>
  (g.p.duet || h.solo) && src !== 'mic'
    ? soloist(h.solo ? h.m : h.m + 12, T, span(g.p, h.p, h.p + h.d) * g.per, 0.41)
    : h.call
      ? pluck(h.m, T, h.d * g.per)
      : pno(h.m, T, h.d * g.per, g.hear ? 0.3 : g.p.one && src !== 'mic' ? DUET : OTHER);
// the beat where the bar of event k starts, but not before the tune does, nor before the part that comes after a rest
export const startOf = k =>
  k ? Math.max(k >= g.rest?.k ? g.rest.p : g.p0, barFrom(g.p, barNo(g.p, g.ev[k].p))) : g.p0;
// the chord at beat x. The notes that lead in have the first one
const chordAt = (p, x) => p.h[Math.max(0, Math.min(p.h.length - 1, Math.floor(x / (p.hb || p.bar))))];
// What the bass plays in groove way on half beat x: [note, beats]. Where the chord changes on a beat it is the root, whatever the pattern says.
// But a new chord over the same low note does not strike it again where the pattern has none.
function low(way, p, x, ch) {
  const b = inBar(p, x),
    [, tone, long] = way.bass?.find(([at]) => at === b) || [],
    fresh = b % 1 === 0 && chordAt(p, x - 0.5) !== ch;
  if (!tone && (!fresh || root(ch) === root(chordAt(p, x - 0.5)))) return;
  if (fresh || tone === 'r') return [root(ch), long ?? 0.95];
  const m = 36 + ((pc(ch) + (tone === '5' ? 7 : chordOf(ch).mid)) % 12);
  return [m > 45 ? m - 12 : m, long]; // as low as root() is
}
// A tune that stops (stop in content/tune.js): is beat x one where no note of the page sounds, in either hand? It goes by the whole piece, so it is the same with one hand. Before the first note the band may play.
export const silent = (x, p = g.p) =>
  !!p.stop && x > p.ev[0].p - 1e-6 && !p.ev.some(e => e.n.some(n => e.p < x + 1e-6 && x < e.p + (n.len ?? e.d) - 1e-6));
// how many beats a long note of the band may sound from beat x on, so that it is over when such a silence begins
function room(p, x) {
  for (let r = 0.5; p.stop && r < 4; r += 0.5) if (silent(x + r, p)) return r;
  return Infinity;
}
// The band without what you earn on top, on half beat x of piece p, with n players: the drums, the bass and the chords. The tape plays it too (tape.js).
// per: seconds a beat.
// more(): what a scale puts on top of the drums. True when that takes the place of the bass and the chords, and then this returns true.
// It is true as well for a song with strings: they are all of its band.
// A tune that names its groove has the pattern of it (content/grooves.js), if there is one for this length of bar.
// bare: no hi-hat. So the drummer alone plays less (react.js).
// own: the sounds from the shop that are heard in it (bought.js).
export function groove(p, x, ch, T, per, n, more, bare, own = soundsIn(p)) {
  if (p.strings) {
    if (n > 0) for (const [low, m, len, v] of bows(p, x)) bow(low, m, T, len * per, v);
    return true;
  }
  const b = inBar(p, x),
    len = barLen(p, barNo(p, x)),
    on = b % 1 === 0,
    beat = p.big ? b % p.big === 0 : on, // where you would tap your foot. big: the beats go in groups of so many
    strong = b === 0 || (len === 4 && b === 2),
    way = GROOVES[p.groove]?.[len];
  if (way) {
    const now = list => list?.find(([at]) => at === b);
    if (n > 0) {
      if (way.kick?.includes(b)) kick(T);
      if (way.snare?.includes(b)) snare(T);
      const h = !bare && now(way.hat),
        s = now(way.brush),
        a = (n === 1 || src === 'mic') && now(way.alone);
      if (h) hat(T, h[1]);
      if (s) brush(T, s[1], s[2]);
      if (a) brush(T, a[1], a[2]);
      if (more?.()) return true;
    }
    const deep = n > 1 && low(way, p, x, ch),
      strum = n > 2 && now(way.guitar);
    if (deep) bass(deep[0], T, deep[1] * per, way.soft);
    if (strum) guitar(ch, T, strum[1] * per, way.soft);
    return;
  }
  if (n > 0) {
    if (strong) kick(T);
    else if (beat) backbeat(own, T);
    if (!bare) hat(T, on ? 0.14 : 0.08);
    if (!bare && own.includes('horns') && answers(p, x, b, len)) horns(ch, T, per * 0.45);
    if (more?.()) return true;
  }
  // the walking bass counts in plain bars, and a chord with a low note of its own keeps that one
  if (own.includes('walk') && !p.big && !p.meters && !ch.includes('/')) {
    const m = n > 1 && bassNote(b, ch, p);
    if (m) bass(m, T, per * Math.min(0.95, room(p, x)));
  } else if (n > 1 && (p.big ? beat : strong))
    bass(root(ch), T, per * Math.min(p.big || len === 3 ? 2 : 1.6, room(p, x)));
  if (n > 2 && on && b % (p.big || len) !== 0) guitar(ch, T);
}
// The big ending from the shop, after the last note of piece p: the last chord once more, with a crash, by the n who play. chime() in sound.js has it on the piano.
const RING = 1.6; // seconds
export function bigEnd(p, T, n) {
  const ch = p.h.at(-1);
  kick(T);
  crash(T);
  if (n > 1) bass(root(ch), T, RING);
  if (n > 2) guitar(ch, T, RING);
}
// A friend from next door strums the chords under a tune of single notes, until the guitarist is in. The friend is no member: not on the stage, and not in band().
// Not by microphone, which hears the room. joined: how many of your band have joined
export const friendly = (p, joined) =>
  joined < 3 &&
  src !== 'mic' &&
  !p.strings &&
  !p.duet &&
  song(p) &&
  p.ev.every(e => e.n.filter(n => mine(p, n, p.one || 'b', e)).length < 2);
const SOFT = [0.55, 0.55, 0.3]; // how loud, by how many have joined. Numbers to tune by ear
// Half beat x of piece p, like groove(). The tape plays it too. In a bar where the band has its turn the friend is silent.
export function friend(p, x, ch, T, per, joined) {
  const bar = barNo(p, x),
    b = inBar(p, x);
  if ((b === 0 || (b === 2 && barLen(p, bar) === 4)) && friendly(p, joined) && !p.calls?.includes(bar))
    guitar(ch, T, per * Math.min(1.8, room(p, x)), SOFT[joined]);
}
// The band stays on beat x for so many seconds, and only its chord sounds: the soloist, or the guitar of your band or of the friend, or the bass. more: it still does, and the note of the soloist is over, as it never lasts longer than LONG.
export const LONG = 3;
export function stayOn(x, T, secs, more) {
  const ch = chordAt(g.p, x),
    n = heard();
  if (n > SOLOIST) under(ch, T, secs);
  else if (more) return;
  else if (n > 2 || friendly(g.p, band())) guitar(ch, T, secs);
  else if (n > 1) bass(root(ch), T, secs);
}
// what the band plays at half beat x of the tune
export function slot(x, T) {
  if (inStay(g, x)) return; // stayOn() has its chord
  if (silent(x)) {
    g.broke ??= false;
    return;
  }
  const clean = g.broke === false; // a silence is just over, and no key broke it
  g.broke = null;
  const p = g.p,
    bar = barNo(p, x),
    turn = turnIn(bar),
    n = heard(turn),
    hb = p.hb || p.bar,
    b = inBar(p, x),
    len = barLen(p, bar),
    on = b % 1 === 0;
  const last = g.ev.at(-1),
    rest = last.p + last.d - x; // beats to the end
  const ch = p.h[Math.max(0, Math.min(p.h.length - 1, Math.floor(x / hb)))];
  seq?.beat?.(x);
  if (on) seq?.in?.forEach(k => orch(k, ch, T, g.per, b)); // the groups of the orchestra that are in, in the dream and in the finale
  if (dreaming()) return;
  if (!g.out) friend(p, x, ch, T, g.per, band()); // who has joined, and not who plays now
  // You kept the silence: the cymbal, with everybody on the beat. Not in a quiet piece, nor when you lead, as the band plays ahead to your next note then, nor by microphone, which would hear it.
  if (clean && n > 0 && p.groove !== 'quiet' && g.lead && (g.touched || g.hear) && src !== 'mic') crash(T);
  if (n > 0) {
    fill(x, T);
    if (feel(x, ch, T)) return;
  }
  const bare = n === 1 && g.n === 1 && g.rests > 0 && !turn;
  let full = false; // the band plays more in a tune, as it came back and held, or as it goes well
  const top = () => !bare && (rich(x, ch, T) || (full = earned(x, ch, T) || more(x, ch, T)));
  if (groove(p, x, ch, T, g.per, n, top, bare) && !full) return;
  // The soloist has one long, soft note on each chord of a tune, and leaves a bar alone in which somebody has a turn.
  if (n > SOLOIST && song(p) && !g.sec && !turn && (p.meters ? !b : x % hb === 0))
    under(ch, T, Math.min(p.meters ? len : hb, rest, room(p, x)) * g.per);
}
// The band plays up to your next note at your speed, then waits for you.
export function backing(e, t) {
  const now = ctx.currentTime,
    until = Math.min(e.p + e.sp, g.ev[g.ev.length - 1].p);
  for (let x = Math.ceil(e.p * 2 - 1e-6) / 2; x <= until + 1e-6; x += 0.5) {
    if (x <= g.grid || x < 0) continue;
    g.grid = x;
    const at = t + span(g.p, e.p, x) * g.per;
    if (at >= now - 0.12) slot(x, Math.max(now, at));
  }
}
// You lead: the other hand's notes from beat a up to beat b, with beat a at time t.
export function ghosts(a, b, t) {
  const c = ctx.currentTime;
  for (const h of g.gh) if (h.p > a - 1e-6 && h.p < b - 1e-6) other(h, Math.max(c, t + span(g.p, a, h.p) * g.per));
}
// You lead, and the other hand starts before yours does: the band plays up to your first note, then waits. All of it in so many seconds.
export function upTo(k, secs = 0) {
  const a = startOf(k),
    n = g.ev[k].p - a,
    t = ctx.currentTime + secs + 0.5;
  g.last = ctx.currentTime + secs;
  if (g.gh.some(h => h.p > a - 1e-6 && h.p < a + n - 1e-6)) {
    ghosts(a, a + n, t);
    g.last = t + span(g.p, a, a + n) * g.per;
    // bars of your own may come before your first printed note, and nobody makes up a solo in silence
    if (g.p.jam && n >= g.p.bar) {
      g.n = band();
      backing({p: a, sp: n}, t);
    }
  }
}
