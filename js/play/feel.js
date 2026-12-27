// Swing, bars where the band plays and you answer (calls), and solo bars where you make it up (jam).
// What a piece asks for is written with its notes (content/tune.js). layout() in music.js marks the events of such bars: e.call, e.jam.

import {$, g, src} from '../state.js';
import {barNo, pc} from '../music.js';
import {ctx, soloist, pluck, pno} from '../sound.js';
import {SOLOIST} from '../draw/people.js';
import {el, evs, move, pg} from '../draw/sheet.js';
import {band, hideKeys, show, showKeys, spot} from '../draw/stage.js';
import {aim} from '../piano/mic.js';
import {advance, backing, ghosts, shift} from './run.js';

// ---------- swing ----------
// Printed as two even eighths, played long and short: the second one falls two thirds into the beat.
// swung: from the beats as printed to the beats as they sound. straight: the way back. span: how long it sounds from beat a to beat b.
const bend = (x, from, to) => {
  const i = Math.floor(x),
    f = x - i;
  return i + (f < from ? (f * to) / from : to + ((f - from) * (1 - to)) / (1 - from));
};
export const swung = (p, x) => held(p, p.swing ? bend(x, 1 / 2, 2 / 3) : x);
export const straight = (p, x) => ((x = freed(p, x)), p.swing ? bend(x, 2 / 3, 1 / 2) : x);
// holds: the soloist stays on a beat, so it sounds longer than it is printed, and all that comes after it is later (content/duets.js)
const held = (p, x) => (p.holds || []).reduce((y, [b, more]) => y + more * Math.max(0, Math.min(1, x - b)), x);
function freed(p, y) {
  let late = 0;
  for (const [b, more] of p.holds || []) {
    const from = b + late;
    if (y <= from) break;
    if (y < from + 1 + more) return b + (y - from) / (1 + more);
    late += more;
  }
  return y - late;
}
export const span = (p, a, b) => swung(p, b) - swung(p, a);

// ---------- whose turn it is ----------
const barAt = x => barNo(g.p, x);
const turnAt = x => {
  const {jam, calls} = g.p,
    b = barAt(x);
  return jam?.bars.includes(b) ? 'jam' : calls?.includes(b) ? 'call' : '';
};

// Where the music is at time t, in beats as printed. When you lead it goes on from your last note, as far as the note that waits for you.
function beatAt(t) {
  if (g.lead) return Math.max(g.from, straight(g.p, (t - g.t0) / g.per));
  const e = g.ev[g.i],
    from = g.i && g.i !== g.sec?.a ? g.ev[g.i - 1].p : e.p;
  return Math.min(e.p, straight(g.p, swung(g.p, from) + (t - g.last) / g.per));
}

// Is key m, struck at time t, one that nobody judges? Any key is while the band has its turn, or while you make up your solo.
// The printed notes are not: they count from half a beat before they are due. Your solo may start half a beat early too.
export function loose(m, t) {
  const {jam, calls} = g.p;
  if (!jam && !calls) return false;
  const x = beatAt(t),
    turn = turnAt(x) || turnAt(x + 0.5),
    due = e => e && !e.open && e.p - x <= 0.5 && e.n.some(n => n.m === m - (shift || 0));
  if (!turn || due(g.ev[g.i]) || due(g.ev[g.i + 1])) return false;
  if (turn === 'jam' && jamKeys().has(m % 12)) g.hits++;
  return true;
}
const jamKeys = () => new Set(g.p.jam.notes.split(' ').map(n => (pc(n) + 12) % 12));

// a note the band plays: the other hand, softly, its own turn, on the guitar, or the tune of the soloist you play for
export const other = (h, T) =>
  g.p.duet && src !== 'mic'
    ? soloist(h.m + 12, T, span(g.p, h.p, h.p + h.d) * g.per, 0.41)
    : h.call
      ? pluck(h.m, T, h.d * g.per)
      : pno(h.m, T, h.d * g.per, g.hear ? 0.3 : 0.17);

// The mic would take the band's turn for yours.
export function deaf() {
  if (src !== 'mic') return false;
  const x = beatAt(ctx.currentTime);
  if (turnAt(x) === 'call') return true;
  // in a solo with nothing printed it hears only the note you land on
  return !!g.p.gift && (!!g.ev[g.i]?.open || (turnAt(x) === 'jam' && turnAt(x + 0.5) === 'jam'));
}

// Once a frame. The light is on whoever has the solo, the keys for your solo are lit, and the page is at the bar of the turn.
export function turns() {
  if (!g.p.jam && !g.p.calls) return;
  const st = $('stage').classList,
    was = ['call', 'jam'].find(c => st.contains(c)) || '',
    x = beatAt(ctx.currentTime),
    turn = turnAt(x),
    bar = turn && barAt(x);
  if (turn !== was) {
    st.toggle('call', turn === 'call');
    st.toggle('jam', turn === 'jam');
    if (turn === 'jam') g.n = band(); // nobody makes up a solo in silence
    show(g.n);
    spot(turn === 'call' ? Math.max(0, Math.min(band(), SOLOIST) - 1) : -1); // on the guitarist, or on who joined last
    if (was === 'jam') hideKeys();
    if (turn === 'jam') g.lit = false; // the last note of the tune took the keys away
    if (was === 'call' && !g.hear) el(g.lead ? g.c : g.i).classList.add('now');
    if (was === 'call' && src === 'mic') aim(g.i);
  }
  if (bar !== g.turn) {
    g.turn = bar;
    move(turn ? g.p.ev.findIndex(e => barNo(g.p, e.p) === bar) : pg(g.lead ? Math.max(0, g.v) : g.i));
  }
  // while the band has its turn, no note asks you to play it
  if (turn === 'call' && !g.hear) {
    $('lane').classList.remove('yours');
    for (const e of $('score').querySelectorAll('.now')) e.classList.remove('now');
  }
  // the keys come up a beat before the solo, but not over the picture of where your hands start
  if (!g.lit && !g.hear && x > g.ev[0].p && [turn, turnAt(x + 1)].includes('jam')) {
    const keys = jamKeys(),
      lab = {};
    for (let m = 60; m < 84; m++) if (keys.has(m % 12)) lab[m] = '•';
    showKeys([], lab, 'R');
    g.lit = true;
  } else if (!turn && turnAt(x + 1) !== 'jam') g.lit = false;
  if (!g.lead && !g.hear) carryOn();
}

// You lead, but a solo keeps its beat: a printed note you leave out there goes by, and the band plays on.
function carryOn() {
  const e = g.ev[g.i],
    pv = g.ev[g.i - 1];
  if (!e.jam || !pv || g.i === g.sec?.a) return;
  const due = g.last + span(g.p, pv.p, e.p) * g.per;
  if (ctx.currentTime < due + 0.4 * g.per) return;
  evs()[pg(g.i)].setAttribute('class', 'ev');
  backing(e, due);
  if (g.gh) ghosts(e.p, e.p + e.sp, due);
  advance(g.i + 1, due);
}
