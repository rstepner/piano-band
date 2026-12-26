// The band leads: the clock, practice stretches after a few slips, and Hear it.

import {$, g, seq, setG, setPaused, src} from '../state.js';
import {barNo, octaveOff, top} from '../music.js';
import {click, ctx} from '../sound.js';
import {el, evs, mark, move, page, pg, pinks} from '../draw/sheet.js';
import {band, dance, hideKeys, say, show} from '../draw/stage.js';
import {aim} from '../piano/mic.js';
import {how, lineup} from './modes.js';
import {frame, got, raf, setLastName, setRaf, setShift, shift, slot, upTo} from './run.js';
import {loose, other, span, straight, swung} from './feel.js';
import {finish} from './finish.js';
import {pause} from '../screens/pause.js';

const dueAt = i => g.t0 + swung(g.p, g.ev[i].p) * g.per;

// how early or late a note may be, in seconds
const slack = () => Math.max(0.16, Math.min(0.4, 0.4 * g.per));
export const barsOf = (a, b) => new Set(g.ev.slice(a, b + 1).map(e => page.barOf[e.k]));

// the beat where the bar of event k starts, but not before the tune does
export const startOf = k => (k ? Math.max(g.p0, barNo(g.p, g.ev[k].p) * g.p.bar) : g.p0);

// forget everything from event k on, to play it again
function rewind(k) {
  const x = g.ev[k].p,
    E = evs();
  for (let i = k; i < g.ev.length; i++) {
    E[pg(i)].setAttribute('class', 'ev');
    if (g.st) g.st[i] = 0;
    g.cut.delete(g.laps.length + ':' + i);
  }
  g.st = g.st || [];
  g.at = [];
  g.have = {};
  g.err = [];
  g.r = g.r.filter(a => a.p < x);
  g.hold = null;
  g.grid = -99;
  g.stall = false;
  g.miss = 0;
  got.clear();
  hideKeys();
  g.i = k;
  $('prog').style.width = (k / g.ev.length) * 100 + '%';
}

// One bar of sticks (two when a bar is only two beats), then the band and you from the start of the bar that event k is in.
export function countIn(k, msg = '', wait = 0.3) {
  const P = startOf(k),
    n = g.p.bar < 3 ? 2 * g.p.bar : g.p.bar,
    c0 = Math.ceil(P - n - 1e-6);
  while (k && g.ev[k - 1].p > P - 1e-6) k--;
  rewind(k);
  g.i0 = k;
  roll(P, c0, wait);
  g.count = 0;
  g.msg = msg;
  if (msg) say(msg);
  g.n = band();
  show(g.n);
}
function roll(P, c0, wait) {
  g.lead = true;
  g.per = g.tp;
  g.t0 = ctx.currentTime + wait - c0 * g.per;
  g.c0 = c0;
  g.from = P;
  g.nx = c0;
  g.gi = g.gh.findIndex(h => h.p > P - 1e-6);
  if (g.gi < 0) g.gi = g.gh.length;
  g.c = g.v = -1;
  document.body.classList.add('led');
  clockMark((ctx.currentTime - g.t0) / g.per);
}
export function clock() {
  const now = ctx.currentTime,
    beat = (now - g.t0) / g.per,
    pos = straight(g.p, beat), // in beats as printed
    soon = straight(g.p, beat + 0.15 / g.per),
    end = g.ev[g.ev.length - 1].p;
  for (; g.nx < soon; g.nx += 0.5) {
    // sound, a moment ahead
    const x = g.nx,
      T = g.t0 + swung(g.p, x) * g.per;
    if (T < now - 0.12) continue;
    if (x < g.from - 1e-6 || x < 0) {
      if (x % 1 === 0 && !g.hear) click(Math.max(now, T), x % (g.p.big || g.p.bar) === 0, 0.5);
    } else if (x <= end + 1e-6) {
      slot(x, Math.max(now, T));
      if (!g.n && !g.hear && x % 1 === 0) click(Math.max(now, T), x % (g.p.big || g.p.bar) === 0, 0.2);
    }
  }
  for (; g.gi < g.gh.length && g.gh[g.gi].p < soon; g.gi++) {
    const h = g.gh[g.gi],
      T = g.t0 + swung(g.p, h.p) * g.per;
    if (T > now - 0.12) other(h, Math.max(now, T));
  }
  dance(pos, g.n);
  if (!g.hear && g.count !== null) {
    // the count is the only thing to read
    const c = pos < g.from ? Math.max(0, Math.floor(pos - g.c0) + 1) : null;
    if (c !== g.count) {
      g.count = c;
      if (c === null) say('');
      else say(c, g.msg);
    }
  }
  clockMark(pos);
  if (g.hear) {
    if (now > g.t0 + (end + g.ev[g.ev.length - 1].d) * g.per) hearEnd();
    return;
  }
  while (g.i < g.ev.length && (g.st[g.i] || now - lat() > dueAt(g.i) + slack())) {
    if (!g.st[g.i]) {
      if (g.ev[g.i].jam) {
        g.st[g.i] = 1; // in a solo nothing is missed
        continue;
      }
      g.st[g.i] = 2;
      el(g.i).setAttribute('class', 'ev skip');
      if (slip(g.i, 'skips')) return;
    }
    g.i++;
    hideKeys();
    $('prog').style.width = (g.i / g.ev.length) * 100 + '%';
  }
  if (g.i >= g.ev.length) g.o.slip ? round() : finish();
}

// the note and the bar the clock is on. One line on the page: turn to the next line as soon as the last note of this one is played, so you can read ahead.
function clockMark(pos) {
  let c = Math.max(g.i0 || 0, g.c);
  while (c + 1 < g.ev.length && g.ev[c + 1].p <= pos + 1e-6) c++;
  if (c !== g.c) {
    if (g.c >= 0) {
      const o = el(g.c);
      o.classList.remove('now');
      if (g.hear) o.classList.add('hit');
    }
    g.c = c;
    el(c).classList.add('now');
  }
  const e = g.ev[c],
    L = page.lineOf,
    v =
      page.K === 1 && g.ev[c + 1] && L[pg(c + 1)] !== L[pg(c)] && ((g.st && g.st[c] === 1) || pos > e.p + e.d / 2)
        ? c + 1
        : c;
  if (v !== g.v) {
    g.v = v;
    move(pg(v));
  }
}

// what you hear is a little behind the clock, more so on a wireless speaker
const lat = () => Math.min(0.25, ctx.outputLatency || 0);
export function key(m, ts) {
  const lag = (performance.now() - ts) / 1000,
    t = ctx.currentTime - (lag > 0 && lag < 0.1 ? lag : 0),
    h = t - lat(),
    w = slack();
  if (h < g.t0 + g.from * g.per - w) return; // finding the keys during the count-in
  if (loose(m, h)) return;
  if (shift === null) setShift(octaveOff(g.ev[g.i], m) ?? null);
  const x = m - (shift || 0),
    has = i => g.ev[i].n.some(n => n.m === x),
    off = i => Math.abs(h - dueAt(i));
  let b = -1,
    near = g.i,
    known = false;
  for (let i = Math.max(0, g.i - 16); i < g.ev.length && dueAt(i) < h + g.per + w; i++) {
    if (off(i) < off(near)) near = i;
    if (has(i) && off(i) <= g.per + w) known = true; // a note near here, but too early or late: it is counted once, as the note you missed
    if (!g.st[i] && off(i) <= w && has(i) && !g.have[i]?.has(x) && (b < 0 || off(i) < off(b))) b = i;
  }
  if (b >= 0) {
    (g.have[b] = g.have[b] || new Set()).add(x);
    if (!g.ev[b].n.every(n => g.have[b].has(n.m))) return;
    const e = g.ev[b];
    g.st[b] = 1;
    g.at[b] = t;
    g.hold = {k: b, lap: g.laps.length, t, m};
    setLastName(top(e).s);
    el(b).setAttribute('class', 'ev hit');
    hideKeys();
    if (g.at[b - 1]) g.r.push({q: Math.max(0.03, t - g.at[b - 1]) / span(g.p, g.ev[b - 1].p, e.p), p: e.p});
    return;
  }
  if (known) return;
  if (!g.st[near]) el(near).classList.add('help');
  slip(near, 'wrong');
}

// Count a slip on event k. A note counts once, however it went wrong. Three notes within two bars: go and practise. A gig is one take.
function slip(k, how) {
  g.bad.add(k);
  if (g.err.includes(k)) return false;
  g.err.push(k);
  g[how]++;
  const a = g.err.slice(-3).sort((x, y) => x - y);
  if (seq || a.length < 3 || g.ev[a[2]].p - g.ev[a[0]].p >= 2 * g.p.bar) return false;
  const p = g.p,
    bar = i => barNo(p, g.ev[i].p),
    from = bar(a[0]) - (p.bar < 3 ? 2 : 1);
  let lo = a[0],
    hi = a[2];
  while (lo && bar(lo - 1) >= from) lo--;
  while (hi + 1 < g.ev.length && bar(hi + 1) === bar(a[2])) hi++;
  g.lead = false;
  document.body.classList.remove('led');
  g.sec = {a: lo, b: hi, w: g.wrong, s: g.skips};
  g.tint = barsOf(lo, hi);
  g.per = g.tp * 1.25;
  secGo('Slow it down');
  return true;
}
function secGo(msg) {
  rewind(g.sec.a);
  pinks();
  g.n = band();
  show(g.n);
  mark();
  say(msg);
  upTo(g.sec.a);
}

// Slips in the practice stretch do not count in the result, they only decide whether it goes round again.
export function secEnd() {
  const s = g.sec,
    clean = g.wrong === s.w && g.skips === s.s;
  g.wrong = s.w;
  g.skips = s.s;
  if (!clean) return secGo('Once more');
  const e = g.ev[s.b];
  g.sec = null;
  g.tint = g.o.slip ? barsOf(0, g.ev.length - 1) : null;
  countIn(s.a, band() ? 'Again, with the band' : 'Again, in time', Math.min(2, 0.3 + e.d * g.per));
}

// the slips go round and round until you stop
export function round() {
  if (g.lead) {
    const e = g.ev[g.ev.length - 1];
    return countIn(0, '', Math.min(2, 0.3 + e.d * g.per));
  }
  rewind(0);
  mark();
  upTo(0);
  if (src === 'mic') aim(0, true);
}

// Hear it: the band and a piano play the tune. The run you paused is put aside and comes back, still paused.
export function hear() {
  const held = g,
    cls = evs().map(e => e.getAttribute('class')),
    p = g.p,
    o = how(p),
    q = 60 / (o.bpm * p.q);
  if (!o.song || seq) return;
  setPaused(false);
  $('pause').hidden = true;
  ctx.resume().catch(() => {});
  setG({p, o, hear: true, held, cls, t: ctx.currentTime, ...lineup(p, o, true), tp: q, laps: [], n: band()});
  evs().forEach(e => e.setAttribute('class', 'ev'));
  hideKeys();
  say('');
  show(g.n);
  const P = g.p0;
  roll(P, Math.floor(P), 0.3);
  setRaf(requestAnimationFrame(frame));
}
export function hearEnd() {
  const h = g;
  cancelAnimationFrame(raf);
  setG(h.held);
  g.last += ctx.currentTime - h.t;
  const E = evs();
  h.cls.forEach((c, i) => E[i].setAttribute('class', c));
  document.body.classList.toggle('led', !!g.lead);
  show(g.n);
  move(pg(g.lead ? Math.max(0, g.v) : g.i));
  pause(true);
}
