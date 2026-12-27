// The tape of a take in the studio: every key you struck, and the band under it, so that you can hear yourself. Also the solo after a scale, with the bars of the guitarist.
// The microphone hears no lengths and may miss notes, so there it stays empty.

import {$, g, seq, src} from '../state.js';
import {bass, ctx, guitar, hat, kick, pluck, pno, root, snare, vol} from '../sound.js';
import {barLen, barNo, inBar, mine} from '../music.js';
import {span, swung} from './feel.js';

let tape = null; // {p, per, n, notes: [{m, t, len, v}]}: t in seconds from beat 0
// key m went down at time t of the sound engine, so hard
export function record(m, t, v) {
  if (g?.solo && src !== 'mic') return void soloNote(m, t, 0.35, v);
  if (!seq?.takes || !g?.lead || src === 'mic') return;
  if (tape?.run !== g) tape = {run: g, p: g.p, per: g.per, notes: []};
  tape.n = g.n;
  if (t > g.t0 - 0.3) tape.notes.push({m, t: t - g.t0, len: 0.6, v});
}
// A note in your solo, at time t. by: the guitarist played it.
export function soloNote(m, t, len, v, by) {
  const s = g.solo,
    beats = s.bars.length * 4,
    {p} = g;
  if (tape?.solo !== s) {
    const hb = p.hb || p.bar,
      h = Array.from({length: Math.ceil(beats / hb)}, (_, i) => p.h[i % p.h.length]);
    tape = {run: g, solo: s, p: {...p, h, change: '', ev: [{p: beats - 0.5, d: 0.5}]}, per: g.per, n: g.n, notes: []};
  }
  const x = t - s.t0;
  if (x > -0.3 && x < beats * g.per) tape.notes.push({m, t: x, len, v, by});
}
export const soloTaped = () => !!tape?.solo && tape.run === g && tape.notes.some(n => !n.by);
export function lifted(m, t) {
  if (tape?.run !== g || !g) return;
  const n = tape.notes.findLast(n => n.m === m && !n.by);
  if (n) n.len = Math.max(0.1, t - (tape.solo || g).t0 - n.t);
}
export const taped = () => !!tape?.notes.length;
export const wipe = () => {
  hush();
  tape = null;
};

let timer = 0,
  lit = null; // the button that is on while it sounds
export function hush() {
  clearInterval(timer);
  timer = 0;
  lit?.classList.remove('on');
}
// Play it, or stop it. The sounds are given out a moment ahead, so that it can stop at once.
export function playTape() {
  if (taped()) sound(tape, document.querySelector('[data-tape]'), $('res'));
}
// Piece p as it is written, before you play it, with n players of the band. button, box: as in sound()
export function playPiece(p, bpm, n, button, box) {
  const per = 60 / (bpm * p.q),
    from = Math.min(0, p.ev[0].p), // notes that lead in come before beat 0
    notes = p.ev.flatMap(e =>
      e.n
        .filter(x => !p.one || mine(p, x, p.one))
        .map(({m, len}) => ({m, t: swung(p, e.p) * per, len: span(p, e.p, e.p + (len ?? e.d)) * per, v: 90})),
    );
  sound({p, per, n, notes, from}, button, box);
}
// button: it is lit meanwhile, and a second tap stops the sound. box: the page it is on. The sound stops when that goes away.
function sound({p, per, n, notes, from = 0}, button, box) {
  if (timer) return hush();
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.2 - swung(p, from) * per,
    last = p.ev.at(-1),
    end = last.p + last.d,
    hb = p.hb || p.bar,
    todo = notes.map(({m, t, len, v, by}) => [
      t,
      at => (by ? pluck(m, at, len) : pno(m, at, len, 0.12 + 0.3 * (v / 127))),
    ]);
  for (let x = 0; x <= last.p; x += 0.5) {
    const b = inBar(p, x),
      on = b % 1 === 0,
      strong = b === 0 || (barLen(p, barNo(p, x)) === 4 && b === 2),
      beat = p.big ? b % p.big === 0 : on,
      ch = p.h[Math.min(p.h.length - 1, Math.floor(x / hb))];
    todo.push([
      swung(p, x) * per,
      at => {
        if (n > 0) {
          if (strong) kick(at);
          else if (beat) snare(at);
          hat(at, on ? 0.14 : 0.08);
        }
        if (n > 1 && (p.big ? beat : strong)) bass(root(ch), at, per * 1.6);
        if (n > 2 && on && b) guitar(ch, at);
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
    if (box.hidden || now > t0 + swung(p, end) * per + 0.5) hush();
  }, 40);
}
