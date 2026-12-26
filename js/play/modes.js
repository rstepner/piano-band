// How a tune is played: who leads, how fast, which hand, which bars.

import {dreaming, md, save, seq, src} from '../state.js';
import {barNo, duo, mine, song, top} from '../music.js';

// in quarter notes a minute, like the best speeds
export const pm = p => (save.mode[p.id] = save.mode[p.id] || {});
export const tempo = p => (save.mode[p.id] || {}).bpm || p.bpm / p.q;
export function how(p) {
  if (!song(p) || dreaming()) return {hand: 'b'};
  // The mic cannot hear a wrong key, and the band at full speed would drown the right ones: with the mic, you lead.
  const lead = src !== 'mic',
    m = save.mode[p.id] || {};
  if (seq) return {song: true, lead, hand: 'b', bpm: p.bpm / p.q};
  const o = {song: true, lead: lead && !m.me, hand: duo(p) ? md.hand : 'b', bpm: tempo(p)};
  if (md.slip && slipBars(p, o.hand).length) o.slip = true;
  return o;
}

// the bars that went wrong last time, as far as this hand plays in them
export const slipBars = (p, hand) =>
  ((save.mode[p.id] || {}).slips || []).filter(b =>
    p.ev.some(e => barNo(p, e.p) === b && e.n.some(n => mine(p, n, hand))),
  );

// The events of a run. k: the event on the page. sp: beats to your next note. gh: the notes the band plays for you.
// For the slips, the chosen bars are moved next to each other, and bm remembers where they came from.
export function lineup(p, o, all) {
  const bm = o.slip ? slipBars(p, o.hand) : null,
    gh = [];
  let ev = p.ev.map((e, k) => ({...e, k}));
  if (bm)
    ev = ev
      .filter(e => bm.includes(barNo(p, e.p)))
      .map(e => {
        const b = barNo(p, e.p);
        return {...e, p: e.p + (bm.indexOf(b) - b) * p.bar};
      });
  const p0 = ev[0].p;
  ev = ev.filter(e => {
    const t = top(e),
      own = e.n.filter(n => mine(p, n, o.hand));
    for (const n of e.n) if (all || !own.includes(n)) gh.push({p: e.p, m: n.m, d: n.len ?? e.d});
    if (all) return true;
    if (!own.includes(t)) e.f = undefined;
    e.n = own;
    if (!own.length) return false;
    if (o.hand !== 'b') e.d = top(e).len ?? e.d; // a hand that holds a note under the tune holds it for its own length
    return true;
  });
  ev.forEach((e, i) => (e.sp = ev[i + 1] ? ev[i + 1].p - e.p : e.d));
  return {ev, gh, p0, bm};
}

// the band leads: the tune goes by at its speed, and you keep up
// g.t0 is when beat 0 falls, on the sound engine's clock, so a pause stops it. st: 1 played, 2 missed. err: slips since the last count-in.
// A few slips close together: the band stops, you go back a bar and play that stretch at your own speed (g.sec). Once it is clean, in time again.
export const okey = p => {
  const o = how(p);
  return [o.lead, o.hand, o.slip].join();
};
