// What the band plays: the drums, the bass and the chords of half a beat, and the notes of the other hand. When you lead it plays up to your next note, and waits.
// Under a song you added it is strings and nobody else (content/strings.js).

import {dreaming, g, seq, src} from '../state.js';
import {bass, bow, ctx, guitar, hat, kick, orch, pluck, pno, root, snare, soloist, under} from '../sound.js';
import {barFrom, barLen, barNo, inBar, song, span} from '../music.js';
import {heard} from './touch.js';
import {fill, rich} from './ladder.js';
import {more as busy, turnIn} from './react.js';
import {feel} from './change.js';
import {SOLOIST} from '../content/members.js';
import {bows} from '../content/strings.js';
// a note the band plays: the other hand, softly, its own turn, on the guitar, or the tune of the soloist you play for
export const other = (h, T) =>
  (g.p.duet || h.solo) && src !== 'mic'
    ? soloist(h.solo ? h.m : h.m + 12, T, span(g.p, h.p, h.p + h.d) * g.per, 0.41)
    : h.call
      ? pluck(h.m, T, h.d * g.per)
      : pno(h.m, T, h.d * g.per, g.hear ? 0.3 : 0.17);
// the beat where the bar of event k starts, but not before the tune does, nor before the part that comes after a rest
export const startOf = k =>
  k ? Math.max(k >= g.rest?.k ? g.rest.p : g.p0, barFrom(g.p, barNo(g.p, g.ev[k].p))) : g.p0;
// The plain band on half beat x of piece p, with n players: the drums, the bass and the chords. The tape plays it too (tape.js).
// per: seconds a beat.
// more(): what a scale puts on top of the drums. True when that takes the place of the bass and the chords, and then this returns true.
// It is true as well for a song with strings: they are all of its band.
// bare: no hi-hat. So the drummer alone plays less (react.js).
export function groove(p, x, ch, T, per, n, more, bare) {
  if (p.strings) {
    if (n > 0) for (const [low, m, len, v] of bows(p, x)) bow(low, m, T, len * per, v);
    return true;
  }
  const b = inBar(p, x),
    len = barLen(p, barNo(p, x)),
    on = b % 1 === 0,
    beat = p.big ? b % p.big === 0 : on, // where you would tap your foot. big: the beats go in groups of so many
    strong = b === 0 || (len === 4 && b === 2);
  if (n > 0) {
    if (strong) kick(T);
    else if (beat) snare(T);
    if (!bare) hat(T, on ? 0.14 : 0.08);
    if (more?.()) return true;
  }
  if (n > 1 && (p.big ? beat : strong)) bass(root(ch), T, per * (p.big || len === 3 ? 2 : 1.6));
  if (n > 2 && on && b % (p.big || len) !== 0) guitar(ch, T);
}
// what the band plays at half beat x of the tune
export function slot(x, T) {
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
  if (n > 0) {
    fill(x, T);
    if (feel(x, ch, T)) return;
  }
  const bare = n === 1 && g.n === 1 && g.rests > 0 && !turn;
  let full = false; // the band plays more, as it goes well
  const top = () => !bare && (rich(x, ch, T) || (full = busy(x, ch, T)));
  if (groove(p, x, ch, T, g.per, n, top, bare) && !full) return;
  // The soloist has one long, soft note on each chord of a tune, and leaves a bar alone in which somebody has a turn.
  if (n > SOLOIST && song(p) && !g.sec && !turn && (p.meters ? !b : x % hb === 0))
    under(ch, T, Math.min(p.meters ? len : hb, rest) * g.per);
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
  }
}
