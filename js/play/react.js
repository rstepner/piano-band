// Who plays while you do: a member of the band rests after two weak bars and is back after a clean one. After a few clean bars the band plays more.
// It says nothing about it: you hear it, and who rests stands still on the stage (ADR 0002). The drummer always keeps the beat.
// g.rests: how many rest, see heard() in touch.js. g.clean: the clean bars in a row. g.weak: the weak bars in a row, and where you lead the wrong notes in a row.

import {dreaming, g, seq} from '../state.js';
import {barLen, barNo, inBar, song} from '../music.js';
import {bass, guitar, snare} from '../sound.js';
import {bassNote} from './ladder.js';
import {heard, soloLeads} from './touch.js';

const WEAK = 2, // bars in a row until somebody rests
  LOST = 3, // and where you lead, wrong notes in a row
  BACK = 4, // notes in time until they are back
  MORE = 4; // clean bars in a row until the band plays more

// Not in what you practise slowly, nor while you listen, nor in a round of a scale, which has its ladder, nor in a reading line. The dream and the finale go their own way, and the strings are no band.
const reacts = () =>
  !g.sec &&
  !g.step &&
  !g.hear &&
  !g.bars &&
  !g.o.line &&
  !g.p.strings &&
  !dreaming() &&
  !seq?.finale &&
  (song(g.p) || (!!seq && !!g.o.scale));
// is bar b one in which somebody has a turn? Nobody rests there, and it is not judged
export const turnIn = b => !!g.p.calls?.includes(b) || !!g.p.jam?.bars.includes(b);

// One more rests, as long as there is somebody who can. The drummer alone leaves out the hi-hat (slot() in band.js).
function rest() {
  const most = g.n > 1 ? g.n - 1 - soloLeads() : g.n;
  g.rests = Math.min(most, g.rests + 1);
  g.weak = 0;
}
// After the band stopped it comes back thinner, and your first clean bar fills it up.
export function thinner() {
  if (reacts()) rest();
}

// The band leads, and bar b is over: how did it go? g.err has the slips since the last count-in, so a bar that is played again is judged anew.
export function barOver(b) {
  if (!reacts() || turnIn(b)) return;
  const all = g.ev.flatMap((e, i) => (barNo(g.p, e.p) === b ? [i] : [])),
    slips = all.filter(i => g.err.includes(i)).length;
  if (!all.length) return;
  if (!slips) {
    g.weak = 0;
    g.clean++;
    g.rests = Math.max(0, g.rests - 1);
    return;
  }
  g.clean = 0;
  g.weak = slips >= all.length / 2 ? g.weak + 1 : 0;
  if (g.weak >= WEAK) rest();
}

// You lead, and a note got its first wrong key.
export function wrongOne() {
  if (!reacts() || g.o.scale || ++g.weak < LOST) return;
  rest();
  g.flow = 0;
}
// You lead, and somebody rests: a note in time brings them nearer. True when it counted for that, and not for a new member.
export function comesBack() {
  if (!g.rests) return false;
  if (g.flow >= BACK) {
    g.rests--;
    g.flow = 0;
  }
  return true;
}

// Half beat x at time T while it goes well: the bass walks, and the snare has a fill at the end of every fourth bar. True when it took the place of the plain bass and guitar.
// A tune whose beats go in groups or whose bars differ keeps the plain band, and so does one with a groove of its own.
export function more(x, ch, T) {
  const {p, n} = g,
    b = inBar(p, x),
    bar = barNo(p, x);
  if (g.clean < MORE || n < 2 || heard() < n || !reacts() || turnIn(bar)) return false;
  if (p.change || p.groove || p.big || p.meters) return false;
  if (bar % 4 === 3 && b >= barLen(p, bar) - 1) {
    if (x % 1) snare(T);
    if (!p.swing) snare(T + g.per / 4);
  }
  const m = bassNote(x, ch);
  if (m) bass(m, T, g.per * 0.95);
  if (n > 2 && b && b % 1 === 0) guitar(ch, T);
  return true;
}
