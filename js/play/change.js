// Once a scale goes steadily with the whole band, each lap has one change: short notes, a swell, long and short, soft notes, or no finger numbers.
// The weather over the stage goes with it (scene() in draw/stage.js).
// It is printed as in any other music, and the band plays that way too. You get a bar of the band to read it.
// A change stays on the page until you play it. Then the next one comes, also on another day (save.change: the one that is next).

import {cur, g, save, src, store} from '../state.js';
import {brush, guitar, hat, kick, bass, snare} from '../sound.js';
import {draw} from '../draw/sheet.js';
import {faded, levelFor} from './keys.js';
import {bassNote} from './ladder.js';
import {scale} from './modes.js';
import {lastLap} from './part.js';
import {played} from './score.js';

const swell = ({ev}) => {
  const top = ev[ev.length >> 1].p,
    half = ev[0].d;
  return [
    [0, 'p'],
    [half, '<'],
    [top, 'f'],
    [top + half, '>'],
    [ev.at(-1).p, 'p'],
  ];
};
const touchy = (p, r) => new Set(r.map(a => a.v)).size > 1; // a keyboard that can tell loud from soft
// fits: is it one for you now, in piece p, after the steps r? Without it, always. One that does not fit is left out, and the next one comes.
const CHANGES = [
  {name: 'short', print: () => ({short: true})},
  {name: 'swell', print: p => ({dyn: swell(p)}), fits: touchy},
  {name: 'swing', print: () => ({swing: true})},
  {name: 'rain', print: () => ({dyn: [[0, 'p']]}), fits: touchy},
  {name: 'night', print: () => ({dark: true}), fits: p => faded(p)}, // not where you asked for every number
];
// Not in chords, nor in a key that is new to you, nor with the microphone, which hears none of this.
function nextOne(p, r, level = levelFor(p)) {
  if (!p.side || level < 2 || src === 'mic') return null;
  const from = save.change || 0;
  return [...CHANGES.slice(from), ...CHANGES.slice(0, from)].find(c => !c.fits || c.fits(p, r));
}
// What the second visit to key p brings in the warm-up, by how the first one went. Its page and its run both ask here.
// change: the name of the next one, after a steady round, with r, the steps of that round. spot: the hardest note of a round that was not steady, which is practised first. late, slip: how the page says it. Nothing for a plain round, as when the first visit was by microphone and a keyboard came since.
export function secondVisit(p) {
  const was = lastLap(p.of);
  if (!was || src === 'mic' || !scale(p)) return null;
  if (!was.steady) return was.late ? {spot: was.hard[0], late: was.late, slip: was.slip} : null;
  const next = nextOne(p, was.r);
  return next ? {change: next.name, r: was.r} : null;
}

// A steady lap is over: was its change played? Ask before the next lap begins in g.r.
export function learnt() {
  const was = g.p.change;
  if (!was) g.plain = g.r.slice(g.lapR); // how loud you are when nothing is asked
  if (!was || !played[was](g)) return;
  save.change = (CHANGES.findIndex(c => c.name === was) + 1) % CHANGES.length;
  store();
}

// on: the next lap has a change, if there is one for this key. At the start of a run there are no steps yet, so those of the first visit tell of your keyboard.
// True when the page is another one now, with something new to read.
export function change(on) {
  const next = on ? nextOne(cur, g.r.length ? g.r : g.plain, g.level) : null;
  if (next?.name === g.p.change) return false;
  g.p = next ? {...cur, ...next.print(cur), change: next.name} : cur;
  draw(g.p);
  return !!next;
}

// What the band plays on half beat x of a lap with a change. False: there is none, play as always.
export function feel(x, ch, T) {
  const b = x % g.p.bar,
    on = b % 1 === 0,
    back = b % 2 === 1; // beats 2 and 4
  if (!g.p.change) return false;
  const low = (long, v) => g.n > 1 && bassNote(x, ch) && bass(bassNote(x, ch), T, g.per * long, v),
    strum = (len, v) => g.n > 2 && guitar(ch, T, len, v);
  if (g.p.change === 'swell') {
    // brushes, and chords that ring
    if (on) brush(T, back ? 0.16 : 0.09, g.per * 0.8);
    low(0.95);
    if (b % 2 === 0) strum(1.4 * g.per);
    return true;
  }
  if (g.p.change === 'rain') {
    // all of them at half their loudness, with drops between the beats
    if (on) brush(T, back ? 0.08 : 0.05, g.per * 0.5);
    else hat(T, 0.04);
    low(0.95, 0.5);
    if (back) strum(0.9 * g.per, 0.5);
    return true;
  }
  if (g.p.change === 'night') {
    // hardly anybody: the bass walks, and one chord rings through the bar
    if (back) hat(T, 0.09);
    low(0.95);
    if (!b) strum(2.6 * g.per);
    return true;
  }
  if (b % 2 === 0) kick(T);
  if (g.p.change === 'short') {
    // chops between the beats
    if (back) snare(T);
    hat(T, on ? 0.14 : 0.08);
    low(0.2);
    if (!on) strum(0.09);
    return true;
  }
  if (on || (b - 0.5) % 2 === 1) hat(T, on ? 0.15 : 0.1); // ding, ding-a ding
  if (back) brush(T, 0.16, 0.12);
  low(0.95);
  if (back) strum(0.2);
  return true;
}
