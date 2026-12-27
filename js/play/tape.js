// The tape of a take in the studio: every key you struck, and the band under it, so that you can hear yourself.
// The microphone hears no lengths and may miss notes, so there it stays empty.

import {$, g, seq, src} from '../state.js';
import {bass, ctx, guitar, hat, kick, pno, root, snare, vol} from '../sound.js';
import {swung} from './feel.js';

let tape = null; // {p, per, n, notes: [{m, t, len, v}]}: t in seconds from beat 0
// key m went down at time t of the sound engine, so hard
export function record(m, t, v) {
  if (!seq?.takes || !g?.lead || src === 'mic') return;
  if (tape?.run !== g) tape = {run: g, p: g.p, per: g.per, notes: []};
  tape.n = g.n;
  if (t > g.t0 - 0.3) tape.notes.push({m, t: t - g.t0, len: 0.6, v});
}
export function lifted(m, t) {
  if (tape?.run !== g || !g) return;
  const n = tape.notes.findLast(n => n.m === m);
  if (n) n.len = Math.max(0.1, t - g.t0 - n.t);
}
export const taped = () => !!tape?.notes.length;
export const wipe = () => {
  hush();
  tape = null;
};

let timer = 0;
export function hush() {
  clearInterval(timer);
  timer = 0;
  document.querySelector('[data-tape]')?.classList.remove('on');
}
// Play it, or stop it. The sounds are given out a moment ahead, so that it can stop at once.
export function playTape() {
  if (timer) return hush();
  if (!ctx || !taped()) return;
  const {p, per, n, notes} = tape,
    t0 = ctx.currentTime + 0.2,
    last = p.ev.at(-1),
    end = last.p + last.d,
    hb = p.hb || p.bar,
    todo = notes.map(({m, t, len, v}) => [t, at => pno(m, at, len, 0.12 + 0.3 * (v / 127))]);
  for (let x = 0; x <= last.p; x += 0.5) {
    const b = x % p.bar,
      on = b % 1 === 0,
      strong = b === 0 || (p.bar === 4 && b === 2),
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
  document.querySelector('[data-tape]')?.classList.add('on');
  let i = 0;
  timer = setInterval(() => {
    const now = ctx.currentTime;
    for (; todo[i] && t0 + todo[i][0] < now + 0.15; i++) todo[i][1](Math.max(now, t0 + todo[i][0]));
    if ($('res').hidden || now > t0 + swung(p, end) * per + 0.5) hush();
  }, 40);
}
