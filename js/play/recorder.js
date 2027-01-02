// What goes on the tape: every key you struck in a take in the studio, in a tune with a solo of your own, or in the tune of a lesson. tape.js plays it back.
// The microphone hears no lengths and may miss notes, so there it stays empty. Nothing here needs the browser, so the tests can load it.

import {g, save, seq, src, today} from '../state.js';
import {swung} from '../music.js';
import {many} from '../util.js';
import {goalFor} from './progress.js';

export let tape = null; // {p, per, n, take: it is one of the studio, notes: [{m, t, len, v}]}: t in seconds from beat 0
// all of the tune of a lesson, with the band: its first run is kept (keepFirst()). Also of one on the way to the tune the lesson is for, as that comes back too. Not of half a tune, a song you added or one with a road of its own
const ofLesson = p => !!goalFor(p.id) || (!!p.taught && !p.half && !p.added && !p.road);
const isLessonTune = ({p, o}) => o.lead && !o.slip && !p.part && !p.loop && (o.hand === 'b' || !!p.duet) && ofLesson(p);
const wanted = () => (seq ? seq.takes : g && (g.p.jam || isLessonTune(g)));
// key m went down at time t of the sound engine, so hard
export function record(m, t, v) {
  if (!wanted() || !g?.lead || src === 'mic') return;
  if (tape?.run !== g) tape = {run: g, p: g.p, per: g.per, take: !!seq, notes: []};
  tape.n = g.n;
  // not what you try during a count-in, also when the tune goes on from the middle
  if (t > g.t0 + g.from * g.per - 0.3) tape.notes.push({m, t: t - g.t0, len: 0.6, v});
}
export function lifted(m, t) {
  if (tape?.run !== g || !g) return;
  const n = tape.notes.findLast(n => n.m === m);
  if (n) n.len = Math.max(0.1, t - g.t0 - n.t);
}
// The band counts in again and goes on from beat P: what was on the tape from there on is played anew, also a key for beat P that came a little early.
// The band may be slower from now on. Then what stays on the tape gets that speed too, so that the drummer fits all of it.
const EARLY = 0.1; // seconds
export function rewound(P) {
  if (tape?.run !== g || !g) return;
  const from = swung(g.p, P) * tape.per - EARLY,
    by = g.per / tape.per;
  tape.notes = tape.notes.filter(n => n.t < from).map(n => ({...n, t: n.t * by, len: n.len * by}));
  tape.per = g.per;
}
// run: is it the tape of this one? Without it: is it the last take in the studio?
export const taped = run => !!tape?.notes.length && (run ? tape.run === run : tape.take);

// ---------- the first time ----------
// The first whole run of each lesson tune is kept in save.firsts, by id: {d: the day, r: the percent right first time, per: seconds a beat, n: how many of the band played, t: four whole numbers for each note, which are key, start and length in hundredths of a second, and loudness}.
// It is never made better or changed, and the browser drops all of them when it is full (store() in state.js).
const MOST = 400; // notes. A tune with more is not kept
export function keepFirst(id, r) {
  if (!taped(g) || tape.take || tape.notes.length > MOST) return;
  (save.firsts ||= {})[id] = {
    d: today(),
    r,
    per: +tape.per.toFixed(4), // so exact that the drummer is still with you at the end
    n: tape.n,
    t: tape.notes.flatMap(({m, t, len, v}) => [m, t * 100, Math.max(1, len * 100), v].map(Math.round)),
  };
}
// how long ago that day was, in words
export function ago(day) {
  const days = Math.round((Date.parse(today()) - Date.parse(day)) / 864e5);
  if (days < 1) return 'today';
  const [long, what] = days < 7 ? [1, 'day'] : days < 60 ? [7, 'week'] : days < 365 ? [30, 'month'] : [365, 'year'];
  return `${many(Math.floor(days / long), what)} ago`;
}
