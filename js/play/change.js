// Once a scale goes steadily with the whole band, each lap has one change: short notes, a swell, or long and short.
// It is printed as in any other music, and the band plays that way too. You get a bar of the band, or the last bar of your solo, to read it.
// A change stays on the page until you play it. Then the next one comes, also on another day (save.change: the one that is next).

import {cur, g, save, src, store} from '../state.js';
import {brush, guitar, hat, kick, bass, snare} from '../sound.js';
import {draw} from '../draw/sheet.js';
import {bassNote} from './ladder.js';
import {played} from './score.js';
import {chords} from './solo.js';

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
const CHANGES = [
  {name: 'short', print: () => ({short: true})},
  {name: 'swell', print: p => ({dyn: swell(p)})},
  {name: 'swing', print: () => ({swing: true})},
];

// A steady lap is over: was its change played? Ask before the next lap begins in g.r.
export function learnt() {
  const was = g.p.change;
  if (!was || !played[was](g)) return;
  save.change = (CHANGES.findIndex(c => c.name === was) + 1) % CHANGES.length;
  store();
}

// on: the next lap has a change. Not in chords, nor in a key that is new to you, nor with the microphone, which hears none of this.
// True when the page is another one now, with something new to read.
export function change(on) {
  let next = on && g.p.side && g.level > 1 && src !== 'mic' ? CHANGES[save.change || 0] : null;
  if (next?.name === 'swell' && new Set(g.r.map(a => a.v)).size < 2) next = CHANGES[2]; // a keyboard that can't tell loud from soft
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
  const low = long => g.n > 1 && bassNote(x, ch) && bass(bassNote(x, ch), T, g.per * long),
    strum = len => g.n > 2 && chords(x) && guitar(ch, T, len);
  if (g.p.change === 'swell') {
    // brushes, and chords that ring
    if (on) brush(T, back ? 0.16 : 0.09, g.per * 0.8);
    low(0.95);
    if (b % 2 === 0) strum(1.4 * g.per);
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
