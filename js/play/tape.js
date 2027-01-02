// Plays the tape (recorder.js), with the band under it, so that you can hear yourself. Also a piece as it is written, before you play it.

import {save} from '../state.js';
import {chime, ctx, hornsUp, pno, vol} from '../sound.js';
import {mine, span, swung} from '../music.js';
import {byId} from '../content/pieces.js';
import {bigEnd, friend, groove, silent} from './band.js';
import {soundsIn, toHear} from './bought.js';
import {tape} from './recorder.js';

// Play it, or stop it. button, box: as in sound()
export function playFirst(id, button, box) {
  const {per, n, t} = save.firsts[id],
    notes = [];
  for (let i = 0; i < t.length; i += 4) notes.push({m: t[i], t: t[i + 1] / 100, len: t[i + 2] / 100, v: t[i + 3]});
  sound(leadIn({p: byId(id), per, n, notes}), button, box);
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
// start: the beat it begins at, if not at its start. own: with these sounds from the shop, and not with those in use.
export function playPiece(p, bpm, n, button, box, to, then, {start, own} = {}) {
  const per = 60 / (bpm * p.q),
    solo = (p.solo?.ev || []).map(h => ({m: h.m, t: swung(p, h.p) * per, len: span(p, h.p, h.p + h.d) * per, v: 90})),
    from = start ?? Math.min(0, p.ev[0].p, p.solo?.ev[0].p ?? 0), // notes that lead in come before beat 0
    notes = p.ev.flatMap(e =>
      e.n
        .filter(x => !p.one || mine(p, x, p.one, e))
        .map(({m, len}) => ({m, t: swung(p, e.p) * per, len: span(p, e.p, e.p + (len ?? e.d)) * per, v: 90})),
    );
  const all = [...notes, ...solo].filter(({t}) => t > swung(p, from) * per - 0.01);
  sound({p, per, n, notes: all, from, to, own}, button, box, then);
}
// Two bars of a tune of yours with sound id from the shop, and with own, all that would be in use then. n: how many play.
export function playSound(id, own, n, box) {
  const {p, from, to} = toHear(id);
  if (id === 'horns') hornsUp();
  playPiece(p, p.bpm / p.q, n, null, box, to, undefined, {start: from, own});
}
// button: it is lit meanwhile, and a second tap stops the sound. box: the page it is on. The sound stops when that goes away. then(): it came to its end by itself.
function sound({p, per, n, notes, from = 0, to, own}, button, box, then) {
  if (timer) return hush();
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.2 - swung(p, from) * per,
    last = p.ev.at(-1),
    end = to ?? last.p + last.d,
    hb = p.hb || p.bar,
    bought = soundsIn(p, own),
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
  for (let x = Math.max(0, from); x <= last.p && x < end; x += 0.5) {
    if (silent(x, p)) continue;
    const ch = p.h[Math.min(p.h.length - 1, Math.floor(x / hb))];
    todo.push([
      swung(p, x) * per,
      at => {
        friend(p, x, ch, at, per, n);
        groove(p, x, ch, at, per, n, undefined, undefined, bought);
      },
    ]);
  }
  // only in the shop: elsewhere your turn may come right after it
  if (own && to === undefined && bought.includes('ending'))
    todo.push([
      swung(p, end) * per,
      at => {
        chime(p, at);
        bigEnd(p, at, n);
      },
    ]);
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
