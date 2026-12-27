// The band leads: the tune goes by at its speed and you keep up. Also practice stretches after a few slips, and Hear it.
// g.t0 is when beat 0 falls, on the sound engine's clock, so a pause stops it. g.st: 1 played, 2 missed, 3 the right note but far too late. g.err: slips since the last count-in.
// A few slips close together: the band stops, you go back a bar and play that stretch at your own speed (g.sec), once or twice. Then in time again.
// Each of these turns has a moment of its own, in which nothing sounds and no key counts: turn() says what comes now.

import {$, g, md, seq, setG, setPaused, src} from '../state.js';
import {barFrom, barLen, barNo, inBar as into, judged, octaveOff, top} from '../music.js';
import {click, ctx} from '../sound.js';
import {ic} from '../draw/art.js';
import {ahead, el, evs, feet, here, mark, move, page, pg, pinks, strayed, uncover} from '../draw/sheet.js';
import {offTime, offTimes, onTime} from '../draw/timing.js';
import {band, dance, hideKeys, say, show, showHand} from '../draw/stage.js';
import {aim} from '../piano/mic.js';
import {how, lineup, partPace, well} from './modes.js';
import {
  clearPage,
  end,
  frame,
  got,
  play,
  raf,
  setLastName,
  setRaf,
  setShift,
  shift,
  goAlong,
  comeBack,
  slot,
  struckAt,
  touch,
  upTo,
} from './run.js';
import {loose, other, span, straight, swung} from './feel.js';
import {finish, finishSpot, lap} from './finish.js';
import {onlySpot} from './rehearsal.js';
import {length, players} from './ladder.js';
import {even} from './score.js';
import {inStep} from './pedal.js';
import {closeRound, newRound, strayKey} from './tale.js';
import {stopTeaching} from './teach.js';
import {struck} from './touch.js';
import {pause} from '../screens/pause.js';

const dueAt = i => g.t0 + swung(g.p, g.ev[i].p) * g.per;

// How early a note may be, in seconds, and how late. The right note a little late is still the right note: only steady time tells the difference.
// On one key the rhythm is all there is to get right, so there late is as strict as early.
const slack = () => Math.max(0.16, Math.min(0.4, 0.4 * g.per));
const late = () => slack() * (g.p.tap ? 1 : 1.5);
export const barsOf = (a, b) => new Set(g.ev.slice(a, b + 1).map(e => page.barOf[e.k]));

// the beat where the bar of event k starts, but not before the tune does
export const startOf = k => (k ? Math.max(g.p0, barFrom(g.p, barNo(g.p, g.ev[k].p))) : g.p0);

// forget everything from event k on, to play it again
function rewind(k) {
  const x = g.ev[k].p,
    E = evs();
  for (let i = k; i < g.ev.length; i++) {
    E[pg(i)].setAttribute('class', 'ev');
    if (g.st) g.st[i] = 0;
    g.cut.delete(g.laps.length + ':' + i);
    delete g.when[i];
    onTime(i);
  }
  g.st = g.st || [];
  g.at = [];
  g.have = {};
  g.soon = {};
  g.err = [];
  g.lost.clear();
  g.r = g.r.filter((a, i) => i < g.lapR || a.p < x);
  g.hold = null;
  g.grid = -99;
  g.stall = false;
  g.miss = 0;
  got.clear();
  hideKeys();
  g.hush = 0;
  g.i = k;
  $('prog').style.width = (k / g.ev.length) * 100 + '%';
}

// how long to wait after the last note before the sticks come in
const breath = e => Math.min(2, 0.3 + e.d * g.per);

// One bar of sticks (two when a bar is only two beats), then the band and you from the start of the bar that event k is in.
export function countIn(k, msg = '', wait = 0.3) {
  const P = startOf(k),
    len = barLen(g.p, barNo(g.p, P)),
    n = len < 3 ? 2 * len : len,
    c0 = Math.ceil(P - n - 1e-6);
  while (k && g.ev[k - 1].p > P - 1e-6) k--;
  rewind(k);
  g.i0 = k;
  roll(P, c0, wait);
  g.count = 0;
  g.msg = msg;
  if (msg) say(msg);
  g.n = players();
  show(g.n);
}
function roll(P, c0, wait) {
  g.lead = true;
  g.per = g.tp;
  g.t0 = ctx.currentTime + wait - c0 * g.per;
  g.c0 = c0;
  g.from = P;
  g.round = false;
  g.nx = c0;
  g.gi = g.gh.findIndex(h => h.p > P - 1e-6);
  if (g.gi < 0) g.gi = g.gh.length;
  g.c = g.v = -1;
  document.body.classList.add('led');
  clockMark((ctx.currentTime - g.t0) / g.per);
}
// A scale goes round without a break. The next lap starts when the last note of this one is over.
// wait: beats the band plays alone first, counted like a count-in.
export function goRound(wait = 0) {
  g.t0 += (length() + wait) * g.per;
  g.per = g.tp; // it may have changed
  g.nx -= length() + wait;
  g.wait = wait;
  g.from = wait ? 0 : -g.ev.at(-1).d;
  g.c0 = g.from - wait;
  g.round = true;
  g.i0 = 0;
  g.c = g.v = -1;
  g.st = [];
  g.at = [];
  g.have = {};
  g.soon = {};
  g.err = [];
  g.lost.clear();
  move(pg(0));
  if (!wait) el(0).classList.add('soon'); // where to go now, while the last note still sounds
}
// once a frame while the band leads
export function clock() {
  const now = ctx.currentTime,
    beat = (now - g.t0) / g.per,
    pos = straight(g.p, beat), // in beats as printed
    soon = straight(g.p, beat + 0.15 / g.per); // sound is asked for a moment ahead
  leadBeats(now, soon);
  leadNotes(now, soon);
  dance(pos, g.n);
  if (!g.hear) countAloud(pos);
  clockMark(pos);
  if (g.hear) {
    const e = g.ev.at(-1);
    if (now > g.t0 + swung(g.p, e.p + e.d) * g.per) hearEnd();
    return;
  }
  if (dropLate(now)) return;
  if (g.i < g.ev.length) return;
  if (g.p.loop && !seq) lap();
  else if (g.p.part && g.rate < 1) speedUp();
  else finish();
}

// 0 on the beats that the sticks play louder. The count-in goes by the bar that comes after it.
function strong(x, counting) {
  if (g.p.big) return x % g.p.big;
  if (!counting) return into(g.p, x);
  const b = barNo(g.p, g.from);
  return (x - barFrom(g.p, b)) % barLen(g.p, b);
}
// the sticks of the count-in, then the band, every half beat up to beat soon
function leadBeats(now, soon) {
  const end = g.p.loop ? length() - 0.5 : g.ev.at(-1).p;
  for (; g.nx < soon && !(g.p.loop && g.nx > end); g.nx += 0.5) {
    const x = g.nx,
      T = g.t0 + swung(g.p, x) * g.per,
      at = Math.max(now, T),
      stick = x % 1 === 0 && !g.hear,
      last = g.round && x < 0, // the end of the lap before
      counting = !last && (x < g.from - 1e-6 || x < 0);
    if (T < now - 0.12 || (!counting && x > end + 1e-6)) continue;
    if (!counting) slot(last ? x + length() + (x < -g.wait ? g.wait : 0) : x, at);
    if (stick && (counting || !g.n)) click(at, strong(x, counting) === 0, counting ? 0.5 : 0.2);
  }
}

// the notes the band plays for you
function leadNotes(now, soon) {
  for (; g.gi < g.gh.length && g.gh[g.gi].p < soon; g.gi++) {
    const h = g.gh[g.gi],
      T = g.t0 + swung(g.p, h.p) * g.per;
    if (T > now - 0.12) other(h, Math.max(now, T));
  }
}

// the count is the only thing to read
function countAloud(pos) {
  if (g.count === null) return;
  const c = pos < g.from ? Math.max(0, Math.floor(pos - g.c0) + 1) : null;
  if (c === g.count) return;
  g.count = c;
  if (c === null) say('');
  else say(c, g.msg);
}

// Go past the notes that were played and those that are too late now. True when that began a stretch to practise.
function dropLate(now) {
  while (g.i < g.ev.length && (g.st[g.i] || now - lat() > dueAt(g.i) + late())) {
    if (g.ev[g.i].jam || g.ev[g.i].land) g.st[g.i] ||= 1; // in a solo nothing is missed
    if (!g.st[g.i] && soonDone(g.i)) tooSoon(g.i);
    if (!g.st[g.i]) {
      g.st[g.i] = 2;
      if (!g.bad.has(g.i)) g.lost.add(g.i);
      el(g.i).setAttribute('class', 'ev skip');
      if (slip(g.i, 'skips')) return true;
    }
    g.i++;
    hideKeys();
    $('prog').style.width = (g.i / g.ev.length) * 100 + '%';
  }
  return false;
}

// mark the note the clock is on, and show its line
function clockMark(pos) {
  if (g.round && pos < 0) return; // the last note of the lap before still sounds
  let c = Math.max(g.i0 || 0, g.c);
  while (c + 1 < g.ev.length && g.ev[c + 1].p <= pos + 1e-6) c++;
  if (c !== g.c) {
    if (g.c >= 0) {
      const o = el(g.c);
      o.classList.remove('now');
      if (g.hear) o.classList.add('hit');
    }
    g.c = c;
    if (g.p.heart) uncover(page.barOf[pg(c)] - 1, true);
    el(c).classList.add('now');
  }
  const v = turnsAt(c, pos) ? c + 1 : c;
  if (v === g.v) return;
  g.v = v;
  move(pg(v));
}

// The next line is not in sight yet: turn the page as soon as the last note of this one is played, so you can read ahead.
function turnsAt(c, pos) {
  const e = g.ev[c],
    L = page.lineOf;
  if (!g.ev[c + 1] || L[pg(c + 1)] === L[pg(c)] || ahead(pg(c))) return false;
  return (g.st && g.st[c] === 1) || pos > e.p + e.d / 2;
}

// The bar you are in, and its beats: see here() in draw/sheet.js. Once a frame, after everything else.
export function inBar() {
  if (g.solo || ctx.currentTime < g.hush || g.p.ev.length !== page.lineOf.length) return here(-1);
  if (!g.lead) return here(page.barOf[pg(Math.min(g.i, g.ev.length - 1))]);
  const {ev} = g.p,
    now = straight(g.p, (ctx.currentTime - g.t0) / g.per);
  if (g.round && now < 0 && page.loop) return here(0); // the next round is about to begin, on the next line
  const x = g.round && now < -g.wait ? now + length() + g.wait : now, // the last note of the lap before still sounds
    from = g.round ? 0 : g.from,
    at = Math.max(from, Math.min(x, ev.at(-1).p + ev.at(-1).d - 0.01)),
    k = Math.max(
      0,
      ev.findLastIndex(e => e.p <= at + 1e-6),
    ),
    b = barNo(g.p, at);
  // a note may be held into the next bar. In the count-in, the dots at the clef are the only ones
  here(
    page.barOf[k] + b - barNo(g.p, ev[k].p),
    x < from - 1e-6 ? 0 : barLen(g.p, b),
    Math.floor(at - barFrom(g.p, b) + 1e-6) + 1,
  );
}

// what you hear is a little behind the clock, more so on a wireless speaker
const lat = () => Math.min(0.25, ctx.outputLatency || 0);

// key m was pressed at time ts of the page
export function key(m, ts) {
  const t = struckAt(ts),
    heard = t - lat();
  if (heard < g.t0 + g.from * g.per - slack()) return; // finding the keys during the count-in
  if (loose(m, heard)) return;
  if (shift === null) setShift(octaveOff(g.ev[g.i], m) ?? null);
  comeBack(m);
  const x = m - (shift || 0),
    {match, near, known, missed, next} = around(x, heard);
  if (match >= 0 || missed >= 0) g.off = 0;
  if (match >= 0) return played(match, x, m, t);
  if (missed >= 0) return played(missed, x, m, t);
  if (heard < g.t0 + g.from * g.per - 0.05) return; // still the count-in, or the end of your solo
  if (next >= 0) return early(next, x, t);
  if (known && !g.p.tap) return; // on one key, a tap too many is a wrong rhythm
  if (known) {
    if (g.st[near] !== 1) outOfTime(near, t);
    slip(near, 'wrong');
    return;
  }
  const octaves = (!g.p.read && octaveOff(g.ev[near], x)) || 0;
  if (octaves && octaves === g.off) {
    goAlong(octaves);
    return key(m, ts);
  }
  g.off = octaves;
  if (!g.st[near]) el(near).classList.add('help');
  strayed(near, x);
  strayKey(g, near, x);
  slip(near, 'wrong');
}

// The events near time t, for a key that plays note x. match: the closest one that still waits for x, or -1. near: the closest of all.
// known: x is a note near here, but too early or too late. It is counted once, as the note you missed.
// missed: the last one that waited for x and was given up less than a beat ago, or -1.
// next: the event that comes next, when x is one of its notes, but too early by less than a beat. Else -1.
function around(x, t) {
  const w = late(),
    off = i => Math.abs(t - dueAt(i)),
    inTime = i => off(i) <= (t < dueAt(i) ? slack() : w);
  let match = -1,
    near = g.i,
    known = false,
    missed = -1,
    next = -1;
  for (let i = Math.max(0, g.i - 16); i < g.ev.length && dueAt(i) < t + g.per + w; i++) {
    if (g.ev[i].open) continue;
    if (off(i) < off(near)) near = i;
    if (!g.ev[i].n.some(n => n.m === x)) continue;
    if (off(i) <= g.per + w) known = true;
    if (g.have[i]?.has(x)) continue;
    if (g.st[i] === 2 && off(i) <= g.per + w && !g.p.tap) missed = i;
    if (g.st[i] || !inTime(i)) continue;
    if (match < 0 || off(i) < off(match)) match = i;
  }
  const n = g.st.length ? g.ev.findIndex((e, i) => i >= g.i && !g.st[i] && !e.open && dueAt(i) > t) : g.i;
  if (!g.p.tap && g.ev[n]?.n.some(e => e.m === x) && dueAt(n) - t <= g.per + slack()) next = n;
  return {match, near, known, missed, next};
}

// Note x of event k was played, with key m at time t. A chord counts once all of it is there.
// One that was given up already is no slip any more, but it was not in time.
function played(k, x, m, t) {
  const e = g.ev[k],
    have = (g.have[k] = g.have[k] || new Set());
  if (!have.size) have.from = t;
  struck(e, x, t);
  inStep(t);
  have.add(x);
  if (!e.n.every(n => have.has(n.m))) return;
  if (g.st[k] === 2) {
    forgive(k);
    outOfTime(k, t);
  } else {
    g.st[k] = 1;
    inTimeAfterAll(k);
  }
  g.at[k] = t;
  g.hold = {k, lap: g.laps.length, t, m};
  setLastName(top(e).s);
  el(k).setAttribute('class', 'ev hit');
  hideKeys();
  if (!g.at[k - 1]) return;
  const beats = span(g.p, g.ev[k - 1].p, e.p);
  const dt = Math.max(0.03, t - g.at[k - 1]);
  g.r.push({q: dt / beats, p: e.p, per: g.per, gap: t - have.from, ...touch(dt)});
}

// The right note at the wrong time: it gets a red mark, and the result counts it. No slip, since the note was right.
// g.when: the beat it was played at, by event, for this lap. g.timing: early or late, by lap and event, each note once in a run.
function outOfTime(k, t) {
  if (!judged(g.ev[k])) return;
  g.when[k] = straight(g.p, (t - lat() - g.t0) / g.per);
  g.timing.set(g.laps.length + ':' + k, g.when[k] < g.ev[k].p ? 'early' : 'late');
  offTime(k, g.when[k], true);
}
function inTimeAfterAll(k) {
  if (!(k in g.when)) return;
  delete g.when[k];
  g.timing.delete(g.laps.length + ':' + k);
  onTime(k);
}
// Note x of event k, which is not due for a while. When all of the event was struck like that, it was played too early. It may still be played in time.
function early(k, x, t) {
  const soon = (g.soon[k] = g.soon[k] || new Set());
  soon.at ??= t;
  soon.add(x);
  if (soonDone(k)) outOfTime(k, soon.at);
}
// was all of event k struck, some of it too early?
const soonDone = k => !!g.soon[k] && g.ev[k].n.every(n => g.soon[k].has(n.m) || g.have[k]?.has(n.m));
// its time has passed, and nothing better came: too early is as far from right as too late
function tooSoon(k) {
  const e = g.ev[k],
    t = g.soon[k].at;
  if (!(k in g.when)) outOfTime(k, t); // one hand was too early, the other in time
  g.st[k] = 3;
  el(k).setAttribute('class', 'ev hit');
  setLastName(top(e).s);
  g.at[k] = t;
  if (!g.at[k - 1]) return;
  const dt = Math.max(0.03, t - g.at[k - 1]);
  g.r.push({q: dt / span(g.p, g.ev[k - 1].p, e.p), p: e.p, per: g.per, gap: 0, held: 1, v: g.press});
}

function forgive(k) {
  g.st[k] = 3;
  if (!g.lost.delete(k)) return; // it had a wrong key too
  g.skips--;
  g.bad.delete(k);
  g.err = g.err.filter(i => i !== k);
}

// Count a slip on event k in g.wrong or g.skips. A note counts once in a run, however often it went wrong.
// True when it began a stretch to practise: three notes within two bars, not all practised before in this run, and at most STOPS times: then the tune just goes on, and the result has the bit to fix. A gig is one take.
export const STOPS = 2;
function slip(k, tally) {
  if (!judged(g.ev[k])) return false;
  if (g.err.includes(k)) return false;
  g.err.push(k);
  if (g.p.heart) uncover(page.barOf[pg(k)]);
  if (!g.bad.has(k)) g[tally]++;
  g.bad.add(k);
  if (seq || g.o.line || g.stops >= STOPS || g.err.length < 3) return false;
  const [a, , b] = g.err.slice(-3).sort((x, y) => x - y);
  if (g.ev[b].p - g.ev[a].p >= 2 * g.p.bar || (g.practised.has(a) && g.practised.has(b))) return false;
  g.stops++;
  practise(a, b);
  return true;
}

// What comes now, in a few words over the music, for so many seconds. The music is faint until then.
export function turn(sign, words, secs) {
  g.hush = ctx.currentTime + secs;
  $('turn').innerHTML = `${ic(sign)}<b>${words}</b>`;
  say(words);
}
const TURN = 1.8; // seconds: long enough to read, and to take your hands back
// in time again from event k, after the last note, which event e is
function inTime(k, e) {
  const wait = Math.max(TURN, breath(e)),
    words = band() ? 'Now with the band' : 'Now in time';
  countIn(k, words, wait);
  turn(band() ? 'drum' : 'bpm', words, wait);
}

// The band stops. You play from the bar before event a to the end of the bar of event b, at your own speed.
function practise(a, b) {
  const p = g.p,
    bar = i => barNo(p, g.ev[i].p),
    from = bar(a) - (p.bar < 3 ? 2 : 1),
    to = bar(b);
  while (a && bar(a - 1) >= from) a--;
  while (b + 1 < g.ev.length && bar(b + 1) === to) b++;
  for (let i = a; i <= b; i++) g.practised.add(i);
  stretch(a, b, g.bad);
}
// bad: the pink notes. The stretch has its own copy, and its own r, so that nothing in here is held against you.
function stretch(a, b, bad, drill) {
  g.lead = false;
  document.body.classList.remove('led');
  g.sec = {a, b, w: g.wrong, s: g.skips, bad: new Set(bad), r: [], times: 0, drill};
  g.tint = barsOf(a, b);
  g.per = g.tp * 1.25;
  secGo(FIX);
}
// A scale or chords went round twice with note k late or wrong. The band stops, and you play the four notes around it, up to two even times.
const EVEN = 2,
  ENOUGH = 4; // even or not, after so many times the scale comes back
export function drill(k) {
  const chords = g.p.kind === 'Chords',
    whole = chords && g.ev[k].n.length > 1,
    a = Math.max(0, Math.min(chords ? k - (k % 4) : k - 2, g.ev.length - 4)); // chords go by four: in the same hand position
  for (let i = a; i < a + 4; i++) g.drilled.add(i);
  g.stops++;
  g.bad.clear();
  clearPage();
  stretch(a, a + 3, [k], {even: 0, times: 0});
  showHand(whole ? [g.ev[k]] : g.ev.slice(a, a + 4));
}
// one time through the four notes is over
function drillEnd(ok) {
  const {drill: d} = g.sec;
  d.times++;
  if (ok) d.even++;
  if (d.even < EVEN && d.times < ENOUGH) return secGo('Once more');
  secOver();
}
const FIX = 'Fix this bit, slowly';
export function secGo(msg = FIX, sign = 'again') {
  const a = g.sec?.a || 0; // without a stretch: from the top
  rewind(a);
  if (g.sec?.drill) pinks();
  g.n = players();
  show(g.n);
  mark();
  const secs = g.sec?.times || g.sec?.drill?.times || (g.bars && g.laps.length) ? 1 : TURN;
  turn(sign, msg, secs);
  upTo(a, secs);
}
// A part of a song (content/sections.js): all of it is a stretch at your own speed first. Then it goes by in time, without a stop: slowly, and up to the real speed.
// When the slow round went well the real speed comes next. When it did not, that is enough for today: nothing goes round again, and the next time starts at that speed.
// Only the last round counts for its stars. The speed of the slow round is a share of the printed speed (partPace() in modes.js), and never faster than yours.
function speedUp() {
  const last = g.ev.at(-1),
    full = g.o.bpm / (g.p.bpm / g.p.q), // your speed, as a share of the printed one
    first = !g.rate,
    wait = Math.max(TURN, breath(last));
  if (!first && !well(g.wrong + g.skips, g.ev)) return finish();
  closeRound(g);
  g.rate = first && !g.p.quick ? Math.min(1, partPace(g.p) / full) : 1; // quick: a reminder has one round in time
  const words = g.rate < 1 ? 'Slowly, in time' : full >= 1 ? 'Full speed' : first ? 'In time' : 'A little faster';
  g.rounds.push(newRound(g.rate < 1));
  g.tp = 60 / (g.o.bpm * g.p.q) / g.rate;
  g.wrong = g.skips = 0;
  g.bad.clear();
  g.cut.clear();
  g.timing.clear();
  countIn(0, words, wait);
  turn(first ? 'drum' : 'bpm', words, wait);
}
// struck: your first note is what began it (teach.js)
export function ownPace(struck) {
  g.stops = STOPS;
  g.lead = false;
  g.rate = 0;
  g.sec = {a: 0, b: g.ev.length - 1, w: 0, s: 0, bad: new Set(), r: [], times: 0};
  g.per = g.tp * 1.25;
  g.rounds = [newRound()];
  if (!g.teach) secGo('At your own pace', 'read');
  else begins(struck);
  if (src === 'mic') aim(0);
}
// The strip over the music has said what comes, so it begins at once.
function begins(struck) {
  rewind(0);
  mark();
  g.n = players();
  show(g.n);
  if (struck) g.last = ctx.currentTime;
  else upTo(0);
}
// The practice is over, or you had enough of it: back to the tune or the scale.
function secOver() {
  const {a, b, drill} = g.sec;
  stopTeaching();
  g.sec = null;
  g.tint = g.bars && new Set(g.bars);
  if (g.o.lead && g.p.part) return speedUp();
  if (g.o.lead) return inTime(drill ? 0 : a, g.ev[b]);
  secGo('Now from the top');
  if (src === 'mic') aim(0, true);
}
// the button beside the pause: enough of these bars, on with the tune
export function onward() {
  if (!g.sec) return whole();
  g.wrong = g.sec.w;
  g.skips = g.sec.s;
  secOver();
}

// Slips in the practice stretch do not count in the result, they only decide whether it goes round again.
// It need not be perfect: four notes in five right is good enough, and after the second time you go on anyway.
const TIMES = 2;
export function secEnd() {
  const s = g.sec,
    slips = g.wrong - s.w + g.skips - s.s,
    steady = even({r: s.r, lapR: 0, ev: g.ev});
  g.wrong = s.w;
  g.skips = s.s;
  s.r = [];
  if (s.drill) return drillEnd(!slips && steady);
  if (++s.times < TIMES && slips > (s.b - s.a + 1) / 5) {
    secGo('Once more');
    if (src === 'mic') aim(s.a, true);
    return;
  }
  secOver();
}

// The bit to fix is over: as good as a practice stretch has to be, or twice, and the whole tune follows.
export function round() {
  const slips = g.wrong + g.skips - g.lapMiss;
  g.laps.push({clean: !slips});
  if (g.laps.length >= TIMES || slips <= g.ev.length / 5) return whole();
  g.lapMiss = g.wrong + g.skips;
  g.bad.clear(); // a slip in the second round counts again
  secGo('Once more');
  if (src === 'mic') aim(0, true);
}
async function whole() {
  if (onlySpot()) return finishSpot();
  md.slip = false;
  end();
  clearPage();
  await play();
  if (!g) return; // no piano, and the player knows
  if (g.lead) countIn(0, '', TURN);
  else upTo(0, TURN);
  turn('whole', 'Now the whole tune', TURN);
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
  clearPage();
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
  feet();
  offTimes();
  document.body.classList.toggle('led', !!g.lead);
  show(g.n);
  move(pg(g.lead ? Math.max(0, g.v) : g.i));
  pause(true);
}
