// Swing, bars where the band plays and you answer (calls), and solo bars where you make it up (jam).
// What a piece asks for is written with its notes (content/tune.js). layout() in music.js marks the events of such bars: e.call, e.jam.

import {$, g, src} from '../state.js';
import {barNo, pc, straight, swung} from '../music.js';
import {ctx} from '../sound.js';
import {SOLOIST} from '../content/members.js';
import {band} from '../draw/people.js';
import {el, move, pg} from '../draw/sheet.js';
import {hideKeys, placeKeys, show, showKeys, spot} from '../draw/stage.js';
import {aim} from '../piano/mic.js';

// ---------- swing ----------

// ---------- whose turn it is ----------
const barAt = x => barNo(g.p, x);
const turnAt = x => {
  const {jam, calls} = g.p,
    b = barAt(x);
  return jam?.bars.includes(b) ? 'jam' : calls?.includes(b) ? 'call' : '';
};

// Where the music is at time t, in beats as printed. When you lead it goes on from your last note, as far as the note that waits for you.
export function beatAt(t) {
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
    due = e => e && e.p - x <= 0.5 && e.n.some(n => n.m === m - (g.shift || 0));
  if (!turn || due(g.ev[g.i]) || due(g.ev[g.i + 1])) return false;
  if (turn === 'jam') {
    g.made.push({m, x});
    if (jamKeys().has(m % 12)) g.hits++;
  }
  return true;
}
const jamKeys = () => new Set(g.p.jam.notes.split(' ').map(n => (pc(n) + 12) % 12));

// The mic would take the band's turn for yours.
export function deaf() {
  if (src !== 'mic') return false;
  const x = beatAt(ctx.currentTime);
  return turnAt(x) === 'call';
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
    spot(turn === 'call' ? Math.min(band(), SOLOIST) - 1 : -1); // on the guitarist, or on who joined last. With nobody in, it stays on you
    if (was === 'jam') hideKeys();
    if (turn === 'jam') g.lit = false; // the last note of the tune took the keys away
    if (was === 'call' && !g.hear && !(g.lead && g.c < 0)) el(g.lead ? g.c : g.i).classList.add('now'); // before your first note the clock marks it
    if (was === 'call' && src === 'mic') aim(g.i);
  }
  if (bar !== g.turn) {
    g.turn = bar;
    move(turn ? g.p.ev.findIndex(e => barNo(g.p, e.p) === bar) : pg(g.lead ? Math.max(0, g.v) : g.i));
    if (turn === 'jam' && g.lit) placeKeys(); // the solo may be on another line now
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
    g.lit = true; // first, as their place goes by it
    showKeys([], lab, 'R');
  } else if (!turn && turnAt(x + 1) !== 'jam') g.lit = false;
}
