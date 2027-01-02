// How a tune is played: who leads, how fast, which hand, which bars.

import {cur, dreaming, md, save, seq, src} from '../state.js';
import {barFrom, barNo, duo, mine, reach, song, top} from '../music.js';

// in quarter notes a minute, like the best speeds
export const pm = p => (save.mode[p.id] = save.mode[p.id] || {});
// A scale you have not played steadily yet starts slowly, and gets faster as you do (ladder.js). Until your best is at the printed speed, it starts at your best.
// After that it starts a little under your best speed, so that the first laps can be steady ones.
const SLOW = 40;

// The tune of a lesson, and its parts, start at the first of these shares of the printed speed. It goes to the next one when you played it well, and stays there for the next day.
// A lesson has that one speed from watching a part to the whole tune.
// save.pace: the share of each tune, and for each part of a booking the one its first round in time has (speedUp() in finish.js).
const PACE = [0.7, 0.85, 1];
const printed = p => p.bpm / p.q;
const wholeId = p => p.whole || (p.part ? p.id.replace(/\.part$/, '') : p.id); // whole: of a layer (content/layers.js)
const grows = p => !!(p.taught || p.like); // like: a tune of the open mic has the speed of its lesson tune (content/duets.js)
function paceOf(p) {
  const id = p.like || wholeId(p);
  return save.pace?.[id] ?? (save.fin[id] ? 1 : PACE[0]);
}
// A gig tests nothing new, so a tune goes there at the share it has in your rehearsal. Your own song and the scale they ask for have none.
export const gigPace = p => (grows(p) ? paceOf(p) : 1);
export const partPace = p => save.pace?.[`${wholeId(p)}/${p.part}`] ?? 0.6;
export const keepPace = (p, x) => ((save.pace ||= {})[p.part ? `${wholeId(p)}/${p.part}` : p.id] = +x.toFixed(2));
// so many slips are still playing well
export const well = (slips, ev) => slips <= ev.length / 10;
// The tune of a lesson was played to its end at so many beats a minute. Call it before save.fin knows. Returns true when it goes faster from now on.
export function pickUp(p, bpm, good) {
  if (!p.taught) return false;
  const old = paceOf(p),
    next = good ? (PACE.find(x => x > bpm / printed(p) + 0.02) ?? 1) : old;
  keepPace(p, Math.max(old, next));
  return next > old;
}
// The band slowed down to so many beats a minute for a player whose notes were right: the next run of the tune starts there. Call it in place of pickUp(), which brings the speed up again in later runs. A speed you chose yourself goes before the share, so then that one changes.
export function keepSlow(p, bpm) {
  if (bpm >= tempo(p)) return;
  if (p.taught && !save.mode[wholeId(p)]?.bpm) keepPace(p, bpm / printed(p));
  else chosen(p).bpm = Math.round(bpm);
}
function start(p) {
  const best = save.best[p.id],
    share = gigPace(p);
  if (share < 1) return Math.round(share * printed(p));
  if (!scale(p)) return printed(p);
  if (!best) return Math.min(SLOW, printed(p));
  return Math.max(Math.min(best, printed(p)), Math.round(0.8 * best));
}
// The slowest speed that the game sets for a tune. A run counts for learning it in time with the band, and no slower. With the microphone no band leads, so there every run counts.
export const slowest = p => Math.round((grows(p) ? PACE[0] : 1) * printed(p));
export const inTime = (p, o) => src === 'mic' || (o.lead && o.bpm >= slowest(p));
// a tune that is not at its printed speed yet: it gets faster by itself
export const slowed = p => gigPace(p) < 1;
// The speed you choose for a part of a lesson's tune is that of the tune too.
export const chosen = p => pm(p.taught ? {id: wholeId(p)} : p);
export const tempo = p => save.mode[p.taught ? wholeId(p) : p.id]?.bpm || start(p);
// Slower, or one hand alone, for the next run only: practice for a tune that is not yours yet.
export function easier(p, hand) {
  md.once = true;
  if (hand) md.hand = hand;
  else md.bpm = Math.max(28, Math.round(0.8 * tempo(p)));
}
// Is this run such practice? Then it can't make the tune yours: it has one of two hands, or it is slower for this run only. near: that speed would count, if it were the tune's own.
export const practising = (p, o) =>
  duo(p) && o.hand !== 'b' ? 'hand' : !md.bpm ? '' : md.bpm < slowest(p) ? 'slow' : 'near';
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
  const own = p.one || (p.duet ? 'l' : 'b'); // the soloist has the tune, and you have the chords
  // at a gig the speed you have reached. A booking and the finale go at the printed one
  // speed: of an item of the set, when it goes faster than that (bookings.js)
  const share = (seq && !seq.booking ? gigPace(p) : 1) * (seq?.items?.[seq.k]?.speed || 1);
  // just you and the piano: the job of a booking (jobs.js)
  if (seq)
    return {
      song: true,
      lead: lead && seq.job?.id !== 'alone',
      hand: own,
      bpm: Math.round(share * printed(p)),
    };
  const o = {song: true, lead: lead && !m.me, hand: duo(p) ? md.hand : own, bpm: md.bpm ?? tempo(p)};
  if (md.slip && slipBars(p, o.hand).length) Object.assign(o, {slip: true, lead: false}); // the bit to fix is played slowly, and the band waits for you
  return o;
}

// the bars that went wrong last time, as far as this hand plays in them
export const slipBars = (p, hand) =>
  ((save.mode[p.id] || {}).slips || []).filter(b =>
    p.ev.some(e => barNo(p, e.p) === b && e.n.some(n => mine(p, n, hand, e))),
  );

// The bit to fix: one unbroken stretch of the tune, as written, with the bar before it to get in. Of bars far apart it takes the four with the most that went wrong.
const LONG = 4;
export function fixBars(p, hand) {
  const bad = slipBars(p, hand),
    from = b => bad.filter(x => x >= b && x < b + LONG),
    best = bad.map(from).reduce((a, b) => (b.length > a.length ? b : a), []);
  if (!best.length) return [];
  const first = Math.max(barNo(p, p.ev[0].p), best[0] - 1); // a pickup is a bar before the first
  return Array.from({length: best.at(-1) - first + 1}, (_, k) => first + k);
}

// The events of a run. k: the event on the page. sp: beats to your next note. gh: the notes the band plays for you.
// bars: only these, one after the other, when there is something to fix.
export function lineup(p, o, all) {
  const bars = o.slip ? fixBars(p, o.hand) : null,
    gh = [];
  let ev = p.ev.map((e, k) => ({...e, k}));
  if (bars) ev = ev.filter(e => bars.includes(barNo(p, e.p)));
  const solo = p.solo?.ev || [], // the soloist may start before you
    first = Math.min(p.ev[0].p, solo[0]?.p ?? Infinity),
    p0 = bars ? Math.max(first, barFrom(p, bars[0])) : first,
    yours = (n, e) => !all && !e.call && mine(p, n, o.hand, e); // in a call, the band plays every note
  for (const e of ev) for (const n of e.n) if (!yours(n, e)) gh.push({p: e.p, m: n.m, d: n.len ?? e.d, call: e.call});
  if (solo.length) {
    gh.push(...solo.filter(h => !bars || bars.includes(barNo(p, h.p))));
    gh.sort((a, b) => a.p - b.p);
  }
  if (!all && (o.hand !== 'b' || p.calls)) ev = ev.filter(e => oneHand(e, yours));
  // when you play only beat 1, the band has the rest of the last bar too, as long as your longest note sounds
  const rings = e => (o.hand === '1' ? Math.max(e.d, ...e.n.map(n => n.len ?? 0)) : e.d);
  ev.forEach((e, i) => (e.sp = ev[i + 1] ? ev[i + 1].p - e.p : rings(e)));
  return {ev, gh, p0, bars};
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
export const farKeys = () => cur && reach(cur)[0] > 38 && reach(cur)[1] < 82;
