// How a tune is played: who leads, how fast, which hand, which bars.

import {dreaming, md, save, seq, src} from '../state.js';
import {barNo, duo, mine, song, top} from '../music.js';

// in quarter notes a minute, like the best speeds
export const pm = p => (save.mode[p.id] = save.mode[p.id] || {});
// A scale you know from before starts a little under your best speed, so that the first laps can be steady ones.
const start = p => Math.max(p.bpm / p.q, scale(p) ? Math.round(0.8 * (save.best[p.id] || 0)) : 0);
export const tempo = p => (save.mode[p.id] || {}).bpm || start(p);
// a scale, or chords that go on from the first step: the drummer leads, and the band has its ladder (ladder.js)
export const scale = p => !!p.loop && (p.kind === 'Scale' || p.step > 0);
export function how(p) {
  // A reading line: the drummer keeps the beat and does not wait. One take, so nothing is practised in between.
  if (p.led && src !== 'mic') return {line: true, lead: true, hand: 'b'};
  if (dreaming() || !(song(p) || scale(p))) return {hand: 'b'};
  // The mic cannot hear a wrong key, and the band at full speed would drown the right ones: with the mic, you lead.
  const lead = src !== 'mic',
    m = save.mode[p.id] || {};
  if (scale(p)) return {scale: true, lead: lead && (!!seq || !m.me), hand: 'b', bpm: tempo(p)};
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
  if (bm) {
    ev = ev.filter(e => bm.includes(barNo(p, e.p)));
    for (const e of ev) {
      const b = barNo(p, e.p);
      e.p += (bm.indexOf(b) - b) * p.bar;
    }
  }
  const p0 = ev[0].p,
    yours = (n, e) => !all && !e.call && mine(p, n, o.hand); // in a call, the band plays every note
  for (const e of ev) for (const n of e.n) if (!yours(n, e)) gh.push({p: e.p, m: n.m, d: n.len ?? e.d, call: e.call});
  if (!all && (o.hand !== 'b' || p.calls)) ev = ev.filter(e => oneHand(e, yours));
  ev.forEach((e, i) => (e.sp = ev[i + 1] ? ev[i + 1].p - e.p : e.d));
  return {ev, gh, p0, bm};
}

// Keep only the notes of event e that are yours. False when it has none.
function oneHand(e, yours) {
  const melody = top(e);
  e.n = e.n.filter(n => yours(n, e));
  if (!e.n.length) return false;
  if (top(e) !== melody) e.f = undefined; // the finger was for the note on top
  e.d = top(e).len ?? e.d; // a note held under the tune lasts longer than the step of the tune
  return true;
}

// what a run cannot change while it goes on: with another leader, hand or choice of bars it starts from the top
export const okey = p => {
  const o = how(p);
  return [o.lead, o.hand, o.slip].join();
};
