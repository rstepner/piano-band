// The tape of a take in the studio, of a tune with a solo of your own, or of the tune of a lesson: every key you struck, and the band under it, so that you can hear yourself.
// The microphone hears no lengths and may miss notes, so there it stays empty.

import {g, save, seq, src, today} from '../state.js';
import {ctx, pno, vol} from '../sound.js';
import {mine, span, swung} from '../music.js';
import {byId} from '../content/pieces.js';
import {many} from '../util.js';
import {friend, groove, silent} from './band.js';
import {goalFor} from './progress.js';

let tape = null; // {p, per, n, take: it is one of the studio, notes: [{m, t, len, v}]}: t in seconds from beat 0
// all of the tune of a lesson, with the band: its first run is kept (keepFirst())
const isLessonTune = ({p, o}) =>
  o.lead && !o.slip && !p.part && !p.loop && (o.hand === 'b' || !!p.duet) && !!goalFor(p.id);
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
// Play it, or stop it. button, box: as in sound()
export function playFirst(id, button, box) {
  const {per, n, t} = save.firsts[id],
    notes = [];
  for (let i = 0; i < t.length; i += 4)
    notes.push({m: t[i], t: t[i + 1] / 100, len: t[i + 2] / 100, v: t[i + 3]});
  sound(leadIn({p: byId(id), per, n, notes}), button, box);
}
// how long ago that day was, in words
export function ago(day) {
  const days = Math.round((Date.parse(today()) - Date.parse(day)) / 864e5),
    [n, what] =
      days < 7 ? [days, 'day'] : days < 60 ? [days / 7, 'week'] : days < 365 ? [days / 30, 'month'] : [days / 365, 'year'];
  return days < 1 ? 'today' : `${many(Math.floor(n), what)} ago`;
}

let timer = 0,
  lit = null, // the button that is on while it sounds
  rung = 0; // when the last note given out has died away
export const taping = () => !!timer;
export const ringing = () => rung;
export function hush() {
  clearInterval(timer);
  timer = 0;
  lit?.classList.remove('on');
}
// Play it, or stop it. button, box: as in sound(). The sounds are given out a moment ahead, so that it can stop at once.
export function playTape(button, box) {
  if (tape?.notes.length) sound(leadIn(tape), button, box);
}
// with notes that lead in, it starts before beat 0
const leadIn = x => ({...x, from: x.notes.some(n => n.t < 0) ? Math.min(0, x.p.ev[0].p) : 0});
// Piece p as it is written, before you play it, with n players of the band. button, box, then: as in sound(). to: the beat it stops at, if not at its end.
export function playPiece(p, bpm, n, button, box, to, then) {
  const per = 60 / (bpm * p.q),
    solo = (p.solo?.ev || []).map(h => ({m: h.m, t: swung(p, h.p) * per, len: span(p, h.p, h.p + h.d) * per, v: 90})),
    from = Math.min(0, p.ev[0].p, p.solo?.ev[0].p ?? 0), // notes that lead in come before beat 0
    notes = p.ev.flatMap(e =>
      e.n
        .filter(x => !p.one || mine(p, x, p.one, e))
        .map(({m, len}) => ({m, t: swung(p, e.p) * per, len: span(p, e.p, e.p + (len ?? e.d)) * per, v: 90})),
    );
  sound({p, per, n, notes: [...notes, ...solo], from, to}, button, box, then);
}
// button: it is lit meanwhile, and a second tap stops the sound. box: the page it is on. The sound stops when that goes away. then(): it came to its end by itself.
function sound({p, per, n, notes, from = 0, to}, button, box, then) {
  if (timer) return hush();
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.2 - swung(p, from) * per,
    last = p.ev.at(-1),
    end = to ?? last.p + last.d,
    hb = p.hb || p.bar,
    todo = notes
      .filter(({t}) => to === undefined || t < swung(p, to) * per - 0.01)
      .map(({m, t, len, v}) => [
        t,
        at => {
          pno(m, at, len, 0.12 + 0.3 * (v / 127));
          rung = Math.max(rung, at + Math.min(3, len) + 0.4);
        },
      ]);
  rung = 0;
  for (let x = 0; x <= last.p && x < end; x += 0.5) {
    if (silent(x, p)) continue;
    const ch = p.h[Math.min(p.h.length - 1, Math.floor(x / hb))];
    todo.push([
      swung(p, x) * per,
      at => {
        friend(p, x, ch, at, per, n);
        groove(p, x, ch, at, per, n);
      },
    ]);
  }
  todo.sort((a, b) => a[0] - b[0]);
  vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
  lit = button;
  lit?.classList.add('on');
  let i = 0;
  timer = setInterval(() => {
    const now = ctx.currentTime;
    for (; todo[i] && t0 + todo[i][0] < now + 0.15; i++) todo[i][1](Math.max(now, t0 + todo[i][0]));
    if (box.hidden) return hush();
    if (now <= t0 + swung(p, end) * per + 0.5) return;
    hush();
    then?.();
  }, 40);
}
