// The band leads: the tune goes by at its speed and you keep up. Also practice stretches after a few slips, and Hear it.
// g.t0 is when beat 0 falls, on the sound engine's clock, so a pause stops it. g.st: 1 played, 2 missed, 3 the right note but far too late. g.err: slips since the last count-in.
// A few slips close together: the band stops, you go back a bar, and the tune goes on from there at the same speed. The third time at the same spot you play that stretch at your own speed (g.sec), until it was clean twice in a row, and after two rounds that went wrong only its hardest bar (smaller()). Then a little slower with the band (g.step), and then in time again. When it would not go, the band goes on slower (easeOff()).
// Right notes that come behind the band are no such slips: then the band takes your speed (slowDown()).
// Each of these turns has a moment of its own, in which nothing sounds and no key counts: turn() says what comes now.

import {$, byKeys, g, save, seq, src, to} from '../state.js';
import {
  barFrom,
  barLen,
  barName,
  barNo,
  inBar as into,
  lacking,
  left,
  octaveOff,
  span,
  straight,
  swung,
  top,
} from '../music.js';
import {click, ctx, hat, struckAt} from '../sound.js';
import {ic} from '../draw/art.js';
import {
  ahead,
  clearPage,
  downs,
  el,
  evs,
  here,
  mark,
  move,
  offTime,
  onTime,
  page,
  pg,
  pinks,
  strayed,
  uncover,
} from '../draw/sheet.js';
import {dance, hideKeys, placeKeys, say, show, showHand} from '../draw/stage.js';
import {aim} from '../piano/mic.js';
import {sounds} from '../piano/own.js';
import {free} from './chart.js';
import {beatAt, loose} from './feel.js';
import {length, players} from './ladder.js';
import {how} from './modes.js';
import {inStep, lastHeld} from './pedal.js';
import {lastOpen} from './progress.js';
import {rewound} from './recorder.js';
import {PAIRS, STEADY} from './score.js';
import {APART, WOBBLE, newRound, strayKey} from './tale.js';
import {inGap, inStay} from './jobs.js';
import {barOver, thinner} from './react.js';
import {heard as playing, struck} from './touch.js';
import {band} from '../draw/people.js';
import {LONG, other, silent, slot, startOf, stayOn, upTo} from './band.js';

// how many beats event i is further from g.t0 than printed: before the rest of the piece so far has begun, the notes after it are, and then those before it are so much nearer
const rested = i => (!g.rest || i >= g.rest.k === g.rest.on ? 0 : g.rest.on ? -g.rest.n : g.rest.n);
const dueAt = i => g.t0 + (swung(g.p, g.ev[i].p) + rested(i)) * g.per;

// How early a note may be, in seconds, and how late, to count as that note. The right note a little late is still the right note: whether it was in time is another question, and offBeat() asks it.
// On one key the rhythm is all there is to get right, so there late is as strict as early.
const slack = () => Math.max(0.16, Math.min(0.4, 0.4 * g.per));
const late = () => slack() * (g.p.tap ? 1 : 1.5);
// A note is in time a fifth of a beat before or after your usual place, but never less than 90 milliseconds, as a wireless piano is not exact, nor more than CEIL says, or a slow tune would forgive everything. Beyond that it gets a red mark.
// CEIL goes by the newest place that is open, and not by the place of the tune: wide in the garage, then tighter from place to place. From the studio on it stays at the last of these.
// Your usual place: what is always late by the same bit is the way of the sound, a piano or a speaker without wires, and not the player. Bad time is what lies around it. g.lag: how late that is, in seconds. Who did not check the delay has ASK at most, as so late may also be the player. Who did has what was measured and SOON, and never more than WAY.
// It is the mean of the middle half of the notes, so a few far off do not move it, and one early, one late has its middle on the beat. g.by: how late each note came, by lap and event. The first notes of a run go by the last run: save.lag keeps it for each kind of piano. The check of the delay (js/piano/delay.js) measures it too.
export const WAY = 0.25; // sound without wires can be this late: headphones, a speaker
const ASK = 0.12, // seconds. A number to tune
  TIGHT = 0.2,
  FLOOR = 0.09,
  CEIL = [0.15, 0.135, 0.12, 0.105],
  SOON = 0.05, // and so much too early, as most of us play a little before the beat
  FEW = 5, // from so many notes on this run knows better than the last one
  DRIFT = 0.06, // a piano is as late at the end of the tune as at its start. Who is not, slows down or speeds up
  TORN = 0.15; // two hands so far apart are not in time, wherever their middle is
const torn = k => Math.abs(g.apart.get(k) || 0) >= TORN;
const most = () => CEIL[lastOpen()] ?? CEIL.at(-1);
const wide = (by, from = g.lag) => Math.abs(by - from) > Math.max(FLOOR, Math.min(most(), TIGHT * g.per));
const median = all => [...all].sort((a, b) => a - b)[all.length >> 1] ?? 0;
export function midHalf(all) {
  const by = [...all].sort((a, b) => a - b),
    cut = by.length >> 2;
  return by.slice(cut, by.length - cut);
}
export function middle(all) {
  const half = midHalf(all);
  return half.reduce((a, b) => a + b, 0) / half.length;
}
const tapped = () => save.tapped?.[src]; // what the check measured, or undefined
const mostLag = () => (tapped() === undefined ? ASK : Math.min(WAY, tapped() + SOON));
export const allowed = x => Math.max(-SOON, Math.min(mostLag(), x));
// Sets g.lag. True when this run says how late the piano is. g.drift: by how much you fell behind from the first third of it to the last, less than nothing when you sped up.
function findLag() {
  const by = [...g.by.values()],
    n = by.length,
    kept = allowed(save.lag?.[src] || 0);
  g.drift = 0;
  g.lag = kept;
  if (n < FEW) {
    // so few notes only take back what was allowed before, when they lie close together
    if (n < 2 || Math.max(...by) - Math.min(...by) > DRIFT || Math.abs(middle(by)) >= Math.abs(kept)) return false;
    g.lag = allowed(middle(by));
    return true;
  }
  const third = Math.max(2, Math.round(n / 3)),
    first = middle(by.slice(0, third)),
    drift = middle(by.slice(-third)) - first;
  if (Math.abs(drift) >= DRIFT) {
    // the thirds lie two thirds of the run apart. The way there has to be clearer than what lies around it
    const start = first - drift / 4,
      around = median(by.map((x, i) => Math.abs(x - start - (1.5 * drift * i) / (n - 1))));
    if (Math.abs(drift) < 2 * around) return false;
    g.drift = drift;
    g.lag = allowed(start);
    return false;
  }
  g.lag = allowed(middle(by));
  // who is all over the place says nothing about the piano: then the last run knows better, if there was one. Later than is allowed, but always by the same bit, is not all over the place
  const from = Math.max(g.lag, middle(by));
  if (by.filter(x => wide(x, from)).length <= n * (1 - STEADY)) return true;
  g.lag = kept;
  return false;
}
function offBeat(k, t) {
  const by = t - heardLate() - dueAt(k);
  if (!g.step) {
    g.by.set(g.laps.length + ':' + k, by);
    findLag();
  }
  return wide(by) || torn(k);
}
// Were the pairs of a swing tune even? Then the notes between the beats came too soon, next to those on the beats. Comparing the two keeps a late piano out of it.
const EARLIER = 0.09; // beats. Even pairs are 0.17 too soon. A number to tune
function pairsEven() {
  if (!g.p.swing) return false;
  const on = [],
    off = [];
  for (const [at, x] of g.by) {
    const part = Math.abs(g.ev[+at.split(':')[1]].p % 1);
    if (!part) on.push(x);
    else if (part === 0.5) off.push(x);
  }
  return Math.min(on.length, off.length) >= PAIRS && middle(on) - middle(off) > EARLIER * g.per;
}
// The run, or a round of a part, is over: now your usual place is known, and every note is looked at once more. Half of what is new is kept for the next run, so it follows when you change your piano.
let measured = 0; // how late the notes of the last run came, all of it and not only what is allowed, when they say something about the piano
export function settle() {
  const sure = findLag() && median([...g.apart.values()].map(Math.abs)) < APART,
    by = [...g.by.values()];
  measured = sure ? middle(by) : 0;
  if (sure) {
    const was = allowed(save.lag?.[src] ?? g.lag);
    (save.lag ||= {})[src] = +((was + g.lag) / 2).toFixed(3);
  }
  const from = sure ? Math.max(g.lag, measured) : g.lag; // always late by the same bit is no wobble
  g.wobble = !g.drift && median(by.map(x => Math.abs(x - from))) >= WOBBLE;
  for (const [at, x] of g.by) {
    const apart = torn(+at.split(':')[1]);
    wide(x) || apart ? g.timing.set(at, x < g.lag && !apart ? 'early' : 'late') : g.timing.delete(at);
  }
  g.even = pairsEven();
  g.by.clear();
}
// What is said after every run in which your notes came later than a small delay explains, or than the check found: {words, check}. check: the delay was not measured yet, so a button for it stands beside the words. Null when there is nothing to say.
export function tellLag() {
  const known = tapped(),
    check = known === undefined && byKeys();
  if (!g.lead || src === 'mic' || measured <= (known === undefined ? ASK : known + SOON)) return null;
  const play = `lay with the ${band() ? 'drum' : 'click'}, not after it.`; // the drummer is the first to come
  return {
    words: `Your notes come a little after the beat. ${check ? `If your piano or speaker has no wire, check its delay. If not, p${play}` : `P${play}`}`,
    check,
  };
}
// Where you are in the tune, by the keys you strike: g.place. Three notes one after the other, each well before its time, and you got ahead of the band: g.rush is where that began. g.hasty: the same, since the last count-in only.
// g.behind: so many notes one after the other came well after their time, and g.own has them: the event, and when you struck it. True when this key is such a note.
const AHEAD = 0.4; // beats
function follow(x, heard) {
  const has = i => g.ev[i]?.n.some(n => n.m === x),
    pos = straight(g.p, (heard - g.t0) / g.per);
  if (has(g.place) && !g.near.has(x)) {
    g.near.add(x); // the rest of a chord
    return g.behind > 0;
  }
  if (!has(g.place + 1)) {
    const now = g.ev.findIndex(e => Math.abs(e.p - pos) < AHEAD && e.n.some(n => n.m === x));
    g.ahead = 0;
    keptUp();
    if (now < 0) return false;
    g.place = now;
  } else g.place++;
  g.near = new Set([x]);
  if (g.ev[g.place].p - pos < AHEAD) g.ahead = 0;
  else if (++g.ahead === 3) {
    g.hasty ??= g.place - 2;
    g.rush ??= g.hasty;
  }
  // as it sounds and not as it is printed: in swing the same delay is fewer printed beats on the beat than after it
  if (heard - dueAt(g.place) <= AHEAD * g.per) {
    keptUp();
    return false;
  }
  g.behind++;
  g.own.push({k: g.place, t: heard});
  return true;
}
function keptUp() {
  g.behind = 0;
  g.own = [];
}
// The speed you play at, in beats a minute, when your last notes were right and in order but behind the band, and you are too slow for it. Else 0.
// Who stopped playing is not slow: then the next note is long overdue, also at your own speed.
const BEHIND = 3, // notes, a number to tune
  SAME = 0.97; // from this share of the speed of the band on you are as fast as it is
function yourSpeed() {
  if (g.o.scale || g.behind < BEHIND) return 0;
  const {k, t} = g.own.at(-1),
    step = g.p.swing
      ? swingStep()
      : median(g.own.slice(1).map((a, i) => (a.t - g.own[i].t) / span(g.p, g.ev[a.k - 1].p, g.ev[a.k].p))),
    next = g.ev[k + 1];
  if (next && ctx.currentTime - lat() - t > 2 * step * span(g.p, g.ev[k].p, next.p)) return 0;
  return step * SAME > g.per ? 60 / (step * g.p.q) : 0;
}
// The same in a swing tune. Who plays its pairs even has steps that are too long and too short, so it takes the first and the last of these notes that lie at the same place in the beat.
function swingStep() {
  const half = a => Math.abs(g.ev[a.k].p % 1),
    [first, second] = g.own,
    last = g.own.findLast(a => half(a) === half(first)),
    [a, b] = last === first ? [second, g.own.at(-1)] : [first, last]; // then all the others lie at the other place
  return (b.t - a.t) / span(g.p, g.ev[a.k].p, g.ev[b.k].p);
}
const barsOf = (a, b) => new Set(g.ev.slice(a, b + 1).map(e => page.barOf[e.k]));

// forget everything from event k on, to play it again
function rewind(k) {
  const x = g.ev[k].p,
    E = evs();
  for (let i = k; i < g.ev.length; i++) {
    E[pg(i)].setAttribute('class', 'ev');
    if (g.st) g.st[i] = 0;
    g.cut.delete(g.laps.length + ':' + i);
    g.by.delete(g.laps.length + ':' + i);
    if (!g.bad.has(i)) g.gone.delete(i); // the result tells of the others
    delete g.when[i];
    onTime(i);
  }
  g.st = g.st || [];
  g.at = [];
  g.have = {};
  g.soon = {};
  g.err = [];
  g.fresh.clear();
  g.lost.clear();
  g.r = g.r.filter((a, i) => i < g.lapR || a.p < x);
  g.chart = g.chart.filter(a => a.x < x - 0.5); // these chords come again
  g.hold = null;
  g.grid = -99;
  g.stall = false;
  g.miss = 0;
  g.place = k - 1;
  g.ahead = 0;
  keptUp();
  g.hasty = null;
  g.near = new Set();
  g.got.clear();
  g.upper.clear();
  downs();
  hideKeys();
  g.hush = 0;
  g.i = k;
  $('prog').style.width = (k / g.ev.length) * 100 + '%';
}

// The notes to watch: every event from a to b that is in set is pink until you play it again. Call it after rewind(), which makes them all black.
function slipped(a, set, b = Infinity) {
  for (const i of set) if (i >= a && i <= b) el(i).classList.add('slip');
}

// How long to wait after the last note before the sticks come in. After the last one of a part for beat 1 the band still plays (lineup() in modes.js).
export const breath = e => Math.min(2, 0.3 + (g.p.one === '1' ? e.sp : e.d) * g.per);

// the beats of the rest before the newest part, which starts on beat P: one bar, or two when a bar is only two beats
function sticks(P) {
  const len = barLen(g.p, barNo(g.p, P));
  return len < 3 ? 2 * len : len;
}
// The beat a count-in before beat P starts on: always a bar line, so that beat 1 is beat 1. It lasts three beats or more, and four where the bar has four. In 6/8 five eighths are enough.
function countFrom(P) {
  const b = barNo(g.p, P),
    len = barLen(g.p, b);
  let c0 = barFrom(g.p, b);
  while (P - c0 < Math.max(3, Math.min(4, len)) - 1e-6) c0 -= len;
  return c0;
}
// The sticks, then the band and you from the start of the bar that event k is in.
export function countIn(k, msg = '', wait = 0.3) {
  const P = startOf(k),
    c0 = countFrom(P);
  while (k && g.ev[k - 1].p > P - 1e-6) k--;
  if (g.rest) g.rest.on = k >= g.rest.k;
  if (g.stay && P > g.stay.at) {
    g.stay.past = true; // after a pause: the long note is behind you, and the count is even
    g.p.holds = [];
  }
  rewind(k);
  g.i0 = k;
  roll(P, c0, wait);
  rewound(P);
  slipped(k, g.watch);
  g.made = g.made.filter(a => a.x < P - 1e-6); // of a solo too: these bars come again
  g.count = 0;
  g.msg = msg;
  if (msg) say(msg);
  g.rests = g.clean = g.weak = 0;
  g.n = players();
  show(g.n);
}
export function roll(P, c0, wait) {
  g.lead = true;
  g.per = g.tp;
  g.t0 = ctx.currentTime + wait - c0 * g.per;
  g.c0 = c0;
  g.from = P;
  g.round = g.touched = false;
  g.broke = null;
  g.nx = c0;
  g.gi = g.gh.findIndex(h => h.p > P - 1e-6);
  if (g.gi < 0) g.gi = g.gh.length;
  g.c = g.v = -1;
  document.body.classList.add('led');
  clockMark((ctx.currentTime - g.t0) / g.per);
}
// The rest before the newest part of the piece so far: a count-in, right on the beat. What you played before it stays, and its last note may still come.
function takeRest() {
  const {k, p, n} = g.rest,
    {gi} = g,
    c0 = Math.ceil(p - n - 1e-6);
  if (g.c >= 0) el(g.c).classList.remove('now');
  g.rest.on = true;
  g.i0 = k;
  g.at = [];
  roll(p, c0, g.t0 + (n + c0) * g.per - ctx.currentTime);
  g.gi = gi; // the soloist may lead in, over the end of the count
  g.count = 0;
  g.msg = '';
}
// A scale goes round without a break. The next lap starts when the last note of this one is over.
// wait: beats the band plays alone first, counted like a count-in.
function goRound(wait = 0) {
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
  g.fresh.clear();
  g.lost.clear();
  move(pg(0));
  if (!wait) el(0).classList.add('soon'); // where to go now, while the last note still sounds
}
const SOUND = 0.15; // seconds: sound is asked for a moment ahead
// Once a frame while the band leads. True when the last note is over.
export function clock() {
  if (g.rest && !g.rest.on && straight(g.p, (ctx.currentTime - g.t0 + SOUND) / g.per) >= g.rest.p) takeRest();
  const now = ctx.currentTime,
    beat = (now - g.t0) / g.per,
    pos = straight(g.p, beat), // in beats as printed
    soon = straight(g.p, beat + SOUND / g.per);
  leadBeats(now, soon);
  leadNotes(now, soon);
  if (g.stay && !g.stay.past) stays(now);
  dance(pos, playing());
  if (!g.hear) countAloud(pos);
  clockMark(pos);
  if (!g.hear) {
    if (dropLate(now)) return false;
    const over = g.i >= (g.step ? g.step.b + 1 : g.ev.length);
    if (untouched(pos, over)) return to.pause(true, true); // you were not there yet: any key, and it counts in again
    return over;
  }
  const e = g.ev.at(-1);
  return now > g.t0 + swung(g.p, e.p + e.d) * g.per;
}

// Your notes went by for a bar since the count-in, and no key yet. It goes back to where it began, as if nothing had happened. over: that was the last of them.
// It is asked of anything the band leads for you to learn, but not of a gig, a booking or the test: there it goes on without you. Nor of a solo, where you may keep silent.
const AWHILE = 2; // seconds, for a very short bar
function untouched(pos, over) {
  const first = g.ev[g.i0];
  if (g.touched || seq || first.jam || (!over && pos < first.p + Math.max(g.p.bar, AWHILE / g.per))) return false;
  for (const k of g.lost) g.bad.delete(k);
  g.skips -= g.lost.size;
  g.lost.clear();
  g.i = g.i0;
  return true;
}

// 0 on the beats that the sticks play louder. The count-in goes by the bar that comes after it.
function strong(x, counting) {
  if (g.p.big) return x % g.p.big;
  if (!counting) return into(g.p, x);
  const b = barNo(g.p, g.from);
  return (x - barFrom(g.p, b)) % barLen(g.p, b);
}
const SOFT = 0.2, // how loud the sticks are on each beat where no drummer plays
  CLEAR = 0.35; // and for a part that comes once more as its beat was shaky: then also with a drummer. Numbers to tune
// the sticks of the count-in, then the band, every half beat up to beat soon
function leadBeats(now, soon) {
  const end = g.p.loop ? length() - 0.5 : g.ev.at(-1).p;
  for (; g.nx < soon && !(g.p.loop && g.nx > end); g.nx += 0.5) {
    const x = g.nx,
      T = g.t0 + swung(g.p, x) * g.per,
      at = Math.max(now, T),
      stick = x % 1 === 0 && !g.hear,
      last = g.round && x < 0, // the end of the lap before
      counting = !last && (x < g.from - 1e-6 || x < 0),
      alone = (!g.n || g.beat) && !g.out && !silent(x) && !inStay(g, x); // no drummer yet: the sticks keep the beat
    // at a bar line the bar before the last one is judged: the last notes of the one just over may still come
    if (!counting && !last && !into(g.p, x) && barNo(g.p, x) - 2 >= barNo(g.p, g.from)) barOver(barNo(g.p, x) - 2);
    if (g.gap) g.out = inGap(g, barNo(g.p, x));
    if (T < now - 0.12 || (!counting && x > end + 1e-6)) continue;
    if (!counting) slot(last ? x + length() + (x < -g.wait ? g.wait : 0) : x, at);
    if (stick && (counting || alone)) click(at, strong(x, counting) === 0, counting ? 0.5 : g.beat ? CLEAR : SOFT);
  }
}

// The band stays on the long note of the wedding (jobs.js). One beat before it goes on there is a stroke on the hi-hat, or the sticks where no drummer is in yet: that is what you listen for.
const CUE = 0.35, // how loud. A number to tune
  EDGE = 0.15; // seconds: a key let go so shortly before is held
function stays(now) {
  const s = g.stay,
    [from, on] = [s.at, s.to].map(x => g.t0 + swung(g.p, x) * g.per),
    ring = from + LONG * s.rings,
    cue = on - g.per;
  if (now + SOUND < from) return Object.assign(s, {rings: 0, cued: false, held: false}); // also when it comes again after a pause
  if (ring < on - 0.5 && now + SOUND >= ring) stayOn(s.at, Math.max(now, ring), on - ring, s.rings++ > 0);
  if (!s.cued && now + SOUND >= cue) {
    s.cued = true;
    g.n ? hat(Math.max(now, cue), CUE) : click(Math.max(now, cue), false, CUE);
  }
  if (now > on - EDGE && now < on + Math.max(0, lat())) s.held ||= s.keys.some(m => sounds(m + (g.shift || 0)));
}

// the notes the band plays for you
function leadNotes(now, soon) {
  const end = g.rest && !g.rest.on ? Math.min(soon, g.rest.p - (g.p.solo?.up || 0) - 1e-6) : soon;
  for (; g.gi < g.gh.length && g.gh[g.gi].p < end; g.gi++) {
    const h = g.gh[g.gi],
      T = g.t0 + swung(g.p, h.p) * g.per;
    if (T > now - 0.12) other(h, Math.max(now, T));
  }
}

// The count is the only thing to read. It says the beat of the bar, also before a tune that starts ahead of beat 1.
// When the soloist starts before you, it goes on up to your first note, for one bar at most.
function countAloud(pos) {
  if (g.count === null) return;
  const b = barNo(g.p, g.from),
    len = barLen(g.p, b),
    end = g.round ? g.from : Math.min(Math.max(g.from, g.ev[g.i0].p), g.from + len),
    beat = (((pos - barFrom(g.p, b)) % len) + len) % len,
    c = pos >= end ? null : pos < g.c0 ? 0 : Math.floor(beat) + 1;
  if (c === g.count) return;
  g.count = c;
  if (c === null) say('');
  else say(c, g.msg);
}

// Go past the notes that were played and those that are too late now. True when that stopped the band.
function dropLate(now) {
  while (g.i < (g.step ? g.step.b + 1 : g.ev.length) && (g.st[g.i] || now - lat() > dueAt(g.i) + late())) {
    if (g.i === g.ev.length - 1 && lastHeld()) break;
    if (g.ev[g.i].jam) g.st[g.i] ||= 1; // in a solo nothing is missed
    if (!g.st[g.i] && soonDone(g.i)) tooSoon(g.i);
    if (!g.st[g.i]) {
      g.st[g.i] = 2;
      leftOut(g.i);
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

// Event k is given up: which of its notes were not struck, not even too early? The first time in a run counts. What goes wrong in the slower stretch is not held against you.
function leftOut(k) {
  if (g.step || g.gone.has(k)) return;
  g.gone.set(k, unstruck(k));
}
const unstruck = k => lacking(g.p, g.ev[k], m => g.have[k]?.has(m) || g.soon[k]?.has(m));
// Note x of it came after all, but not yet the whole chord.
function cameLate(k, x) {
  const lack = lacking(g.p, g.ev[k], m => m === x || g.have[k].has(m)),
    still = g.gone.get(k)?.filter(n => lack.includes(n));
  if (!g.step && still?.length) g.gone.set(k, still);
}

// mark the note the clock is on, and show its line. No note is marked before your first one is due: not in the count-in, nor while the soloist leads in
function clockMark(pos) {
  if (g.round && pos < 0) return; // the last note of the lap before still sounds
  if (!g.round && !g.hear && pos < g.ev[g.i0].p - 1e-6) {
    if (g.v !== g.i0) move(pg((g.v = g.i0)));
    return;
  }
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
  if (ctx.currentTime < g.hush || g.p.ev.length !== page.lineOf.length) return here(-1);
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
  // the first bar of the next line has come into sight: the keyboard makes room for it
  const q = page.peek?.q ?? -1;
  if (q >= 0 && q !== g.peekAt && !$('keys').hidden) placeKeys();
  g.peekAt = q;
}

// what you hear is a little behind the clock, more so on a wireless speaker
export const heardLate = () => Math.min(0.25, ctx.outputLatency || 0);
const lat = () => heardLate() + g.lag; // and so is your piano, see g.lag

// key m was pressed at time ts of the page
export function key(m, ts) {
  if (lastHeld()) return; // all the notes are played
  const t = struckAt(ts),
    heard = t - lat(),
    before = g.rest?.on && g.i < g.rest.k; // the last note before the rest may still come
  if (!before && heard < g.t0 + g.from * g.per - slack()) return; // finding the keys during the count-in
  if (!before) g.touched = true;
  if (g.broke === false && breaks(heard)) g.broke = true;
  if (loose(m, heard)) return;
  if (g.p.chart && free(m, beatAt(heard))) return;
  if (g.shift === null) g.shift = octaveOff(g.ev[g.i], m) ?? null;
  comeBack(m);
  const x = m - (g.shift || 0);
  const behind = !g.step && !before && follow(x, heard);
  const {match, near, known, missed, next, upper} = around(x, heard);
  if (match >= 0 || missed >= 0 || upper >= 0) g.off = 0;
  if (match >= 0) return played(match, x, m, t);
  if (upper >= 0) return void g.have[upper].add(x);
  if (missed >= 0) return played(missed, x, m, t);
  if (g.stay?.keys.includes(x) && inStay(g, straight(g.p, (heard - g.t0) / g.per))) return; // the long note, struck again while the band stays on it
  if (heard < g.t0 + g.from * g.per - 0.05) return; // still the count-in
  if (next >= 0) return early(next, x, t);
  if (known && !g.p.tap) return; // on one key, a tap too many is a wrong rhythm
  if (known) {
    if (g.st[near] !== 1) outOfTime(near, t);
    slip(near, 'wrong');
    return;
  }
  // the next note of the tune, only very late: no wrong key, so none is shown. It stops the band as a slip would, see slowDown()
  if (behind) return void slip(near, 'wrong');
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

// Does a key at time t break the silence of a tune that stops? Not within half a beat of a note of yours: then it was meant for that one.
function breaks(t) {
  const x = straight(g.p, (t - g.t0) / g.per);
  return silent(x) && !g.ev.some(e => Math.abs(e.p - x) <= 0.5);
}

// The events near time t, for a key that plays note x. match: the closest one that still waits for x, or -1. near: the closest of all.
// known: x is a note near here, but too early or too late. It is counted once, as the note you missed.
// missed: the last one that waited for x and was given up less than a beat ago, or -1.
// upper: the closest one that counted already without x, as the low note of its octave was enough, or -1.
// next: the event that comes next, when x is one of its notes, but too early by less than a beat. Else -1.
function around(x, t) {
  const w = late(),
    off = i => Math.abs(t - dueAt(i)),
    inTime = i => off(i) <= (t < dueAt(i) ? slack() : w);
  let match = -1,
    near = g.i,
    known = false,
    missed = -1,
    upper = -1,
    next = -1;
  for (let i = Math.max(0, g.i - 16); i < g.ev.length && dueAt(i) < t + g.per + w; i++) {
    if (off(i) < off(near)) near = i;
    if (!g.ev[i].n.some(n => n.m === x)) continue;
    if (off(i) <= g.per + w) known = true;
    if (g.have[i]?.has(x)) continue;
    if (g.st[i] === 2 && off(i) <= g.per + w && !g.p.tap) missed = i;
    // only a tune that is wide counts an event before all its notes are down
    if (g.p.wide && g.st[i] === 1 && off(i) <= g.per + w && (upper < 0 || off(i) < off(upper))) upper = i;
    if (g.st[i] || !inTime(i)) continue;
    if (match < 0 || off(i) < off(match)) match = i;
  }
  const n = g.st.length ? g.ev.findIndex((e, i) => i >= g.i && !g.st[i] && dueAt(i) > t) : g.i;
  if (!g.p.tap && g.ev[n]?.n.some(e => e.m === x) && dueAt(n) - t <= g.per + slack()) next = n;
  return {match, near, known, missed, next, upper};
}

// Note x of event k was played, with key m at time t. A chord counts once all of it is there.
// One that was given up already is no slip any more, but it was not in time.
function played(k, x, m, t) {
  const e = g.ev[k],
    have = (g.have[k] = g.have[k] || new Set());
  if (!have.size) have.from = t;
  const note = e.n.find(n => n.m === x);
  have[left(g.p, note) ? 'l' : 'r'] ??= t; // when each hand came
  struck(e, x, t);
  inStep(t);
  have.add(x);
  if (lacking(g.p, e, m => have.has(m)).length) return g.st[k] === 2 ? cameLate(k, x) : undefined;
  if (g.st[k] === 2) {
    forgive(k);
    if (!g.step) g.by.set(g.laps.length + ':' + k, t - heardLate() - dueAt(k));
    outOfTime(k, t);
  } else {
    g.st[k] = 1;
    g.watch.delete(k);
    // of two hands the middle counts
    const both = have.l && have.r,
      at = both ? (have.l + have.r) / 2 : have.from;
    if (both && !g.step) g.apart.set(k, have.l - have.r);
    offBeat(k, at) ? outOfTime(k, at) : inTimeAfterAll(k);
  }
  g.at[k] = t;
  g.hold = {k, lap: g.laps.length, t, m};
  g.lastName = top(e).s;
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
  g.when[k] = straight(g.p, (t - lat() - g.t0) / g.per - rested(k));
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
const soonDone = k => !!g.soon[k] && !lacking(g.p, g.ev[k], m => g.soon[k].has(m) || g.have[k]?.has(m)).length;
// its time has passed, and nothing better came: too early is as far from right as too late
function tooSoon(k) {
  const e = g.ev[k],
    t = g.soon[k].at;
  if (!g.step) g.by.set(g.laps.length + ':' + k, t - heardLate() - dueAt(k));
  if (!(k in g.when)) outOfTime(k, t); // one hand was too early, the other in time
  g.st[k] = 3;
  g.watch.delete(k);
  el(k).setAttribute('class', 'ev hit');
  g.lastName = top(e).s;
  g.at[k] = t;
  if (!g.at[k - 1]) return;
  const dt = Math.max(0.03, t - g.at[k - 1]);
  g.r.push({q: dt / span(g.p, g.ev[k - 1].p, e.p), p: e.p, per: g.per, gap: 0, held: 1, guess: true, v: g.press});
}

function forgive(k) {
  g.st[k] = 3;
  g.watch.delete(k);
  if (!g.lost.delete(k)) return; // it had a wrong key too
  g.skips--;
  g.bad.delete(k);
  g.gone.delete(k);
  g.fresh.delete(k);
  g.err = g.err.filter(i => i !== k);
}

// Count a slip on event k in g.wrong or g.skips. A note counts once in a run, however often it went wrong.
// True when it stopped the band: three notes within two bars, not before your first key, and at most STOPS times in a run: then the tune just goes on, and the result has the bit to fix. A gig is one take, and so are the tune after a scale and the encore.
// The first BACK times at a spot the tune goes back a bar, the next time it is practised slowly, and after that the spot does not stop the band again. A scale and the chords of a key have the practice at once, and at most LOOPS of them.
const STOPS = 4,
  BACK = 2;
export const LOOPS = 2;
function slip(k, tally) {
  if (g.err.includes(k)) return false;
  g.err.push(k);
  if (g.p.heart) uncover(page.barOf[pg(k)]);
  if (!g.bad.has(k)) {
    g[tally]++;
    g.fresh.set(k, tally);
  }
  g.bad.add(k);
  if (seq || !g.touched || g.step || g.o.line || g.p.after || g.o.encore || g.err.length < 3) return false;
  if (g.stops >= (g.o.scale ? LOOPS : STOPS)) return false;
  const [a, , b] = g.err.slice(-3).sort((x, y) => x - y);
  if (g.ev[b].p - g.ev[a].p >= 2 * g.p.bar) return false;
  const own = yourSpeed();
  if (own) {
    slowDown(a, b, own);
    return true;
  }
  const spot = spotOf(a, b),
    back = g.o.scale ? 0 : BACK;
  if (spot.times > back) return false;
  spot.times++;
  g.stops++;
  const [from, to] = barsAround(a, b),
    now = g.err.filter(i => i >= from && i <= to);
  for (let i = from; i <= to; i++) if (!g.spots.has(i)) g.spots.set(i, spot);
  if (spot.times > back) stretch(from, to, g.bad);
  else goBack(from, g.ev[b], now, whyStop(from, to, a, b));
  return true;
}
// You know the notes and the band is too fast for you. It goes back a bar as after slips, and on at your speed. It is the speed that was the trouble and not the bars, so this is no time at a spot, and no slow stretch.
function slowDown(a, b, bpm) {
  const [from] = barsAround(Math.min(a, g.place), b);
  g.stops++;
  onlyLate();
  easeOff(bpm);
  goBack(from, g.ev[b], [], '', true);
}
// What was only late is no slip (ADR 0006): your late notes, and those you had not come to yet. One for which a key outside the tune was struck stays a slip.
function onlyLate() {
  for (const [k, tally] of g.fresh) {
    if (k < g.own[0].k || g.stray.has(k)) continue;
    g[tally]--;
    g.bad.delete(k);
    g.gone.delete(k);
  }
}
// Why the band stopped, and what to do about it, in one line. Its bars begin with event from and end with event to, and its slips lie from event a to b.
function whyStop(from, to, a, b) {
  if (g.hasty !== null && g.hasty >= from && g.hasty <= to) return 'You were ahead of the band. Wait for the beat.';
  const hand = handOut(a, b);
  return hand ? `The ${hand} hand was missing.` : 'Watch the pink notes.';
}
// The hand that struck none of its notes from event a to b, while the other one played. Nothing when a wrong key was struck there, as that hand did play.
// It goes by this time through only: g.gone keeps what was missing the first time.
function handOut(a, b) {
  const out = new Set(),
    played = new Set();
  for (let i = a; i <= b; i++) {
    if (g.stray.has(i)) return '';
    if (g.ev[i].jam) continue;
    const lack = unstruck(i);
    for (const n of g.ev[i].n) (lack.includes(n) ? out : played).add(left(g.p, n) ? 'left' : 'right');
  }
  const [hand] = out;
  return out.size === 1 && played.size && !played.has(hand) ? hand : '';
}
// The spot that slips from event a to event b are at: an old one when the tune went back over both of them before, and of two such the one with more times.
function spotOf(a, b) {
  const [x, y] = [a, b].map(i => g.spots.get(i));
  if (!x || !y) return {times: 0};
  return x.times < y.times ? y : x;
}
// From the bar before event a, or two where a bar has only two beats, to the end of the bar of event b: the first event and the last.
function barsAround(a, b) {
  const p = g.p,
    bar = i => barNo(p, g.ev[i].p),
    from = bar(a) - (p.bar < 3 ? 2 : 1),
    to = bar(b);
  while (a && bar(a - 1) >= from) a--;
  while (b + 1 < g.ev.length && bar(b + 1) === to) b++;
  return [a, b];
}

// What comes now, in a few words over the music, for so many seconds. The music is faint until then. name: of the piece that comes, on a line below. why: the band stopped, smaller, on a line below
export function turn(sign, words, secs, name, why = '') {
  g.hush = ctx.currentTime + secs;
  $('turn').innerHTML =
    `${ic(sign)}<b>${words}${name ? ` <i>${name}</i>` : ''}${why && ` <i class="why">${why}</i>`}</b>`;
  say(name ? `${words}: ${name}` : words, why);
}
export const TURN = 1.8; // seconds: long enough to read, and to take your hands back
const WHY = 2.6; // and with a second line to read. A number to tune
// in time again from event k, after the last note, which event e is. first: the stretch would not go, and this is said before that. Then the band is slower, see easeOff()
// slower: it goes on at your speed, and nothing went wrong
export function inTime(k, e, first = '', slower = !!first) {
  const drums = band() && !g.p.strings, // the strings have none
    words = `${first}Now ${slower ? 'a little slower, ' : ''}${drums ? 'with the band' : 'in time'}`,
    wait = Math.max(first ? 1.6 * TURN : TURN, breath(e));
  countIn(k, words, wait);
  turn(drums ? 'drum' : 'bpm', words, wait);
}
// The first round of a drill went at your own pace, and the drummer keeps time from the next one on (drum in content/tune.js). It does not stop for a slip.
export function drumIn() {
  const words = band() ? 'Now with the drummer' : 'Now in time',
    wait = Math.max(TURN, breath(g.ev.at(-1)));
  g.stops = STOPS;
  clearPage();
  g.bad.clear();
  countIn(0, words, wait);
  turn(band() ? 'drum' : 'bpm', words, wait);
}

// The same run goes on from event k, at the same speed, after the last note, which event e is. bad: the events that went wrong. why: see whyStop(). slower: the speed was the trouble, see slowDown(). Then the whole band plays on
function goBack(k, e, bad, why, slower) {
  const bar = `rom bar ${barName(barNo(g.p, g.ev[k].p))}`,
    words = slower ? 'The band slows down for you' : `Once more f${bar}`,
    wait = Math.max(WHY, breath(e));
  for (const i of bad) g.watch.add(i);
  countIn(k, words, wait);
  if (slower) return turn('bpm', words, wait, `F${bar}`);
  thinner();
  turn('again', words, wait, '', why);
}
// Between your own speed and the band's: the stretch, events a to b, goes by in time at this share of the speed. What goes wrong in it is not held against you, as in the stretch itself.
const STEP = 0.8;
export function stepUp(a, b, last) {
  const {wrong, skips, bad, timing, cut, r} = g;
  g.step = {a, b, times: 0, was: {wrong, skips, bad, timing, cut, r}};
  g.tint = barsOf(a, b);
  g.rate = STEP;
  g.tp /= STEP;
  again('Slower, with the band', last);
}
function again(words, last) {
  const {bad, timing, cut, r} = g.step.was;
  Object.assign(g, {bad: new Set(bad), timing: new Map(timing), cut: new Set(cut), r: [...r]});
  const wait = Math.max(TURN, breath(last));
  countIn(g.step.a, band() && !g.p.strings ? words : 'Slower, in time', wait);
  turn('bpm', words, wait);
}
// The end of it. One slip, or more than one note in four out of time, and it comes once more. True when it does.
export function stepAgain() {
  const {a, b} = g.step,
    off = Object.keys(g.when).filter(k => k >= a && k <= b).length,
    clean = !g.err.length && off <= (b - a + 1) / 4;
  if (clean || ++g.step.times > 1) return false;
  again('Once more', g.ev[b]);
  return true;
}
// back to the speed of the band, and the run is as it was
export function stepOver() {
  Object.assign(g, g.step.was, {step: null, rate: 1, tp: 60 / (g.o.bpm * g.p.q)});
}
// The band goes on at this speed to the end of the run, by itself at a share of the one it had. It is not the speed you chose, so it is not in md.bpm: see practising() in modes.js.
// bpm: the speed you play at, when your notes were right and the band was too fast. It is kept for the next run (g.fits, see keepSlow() in modes.js).
const EASE = 0.8, // numbers to tune, all three
  LESS = 0.9, // the band takes at least this much off, so that you hear it
  LEAST = 0.5; // of the printed speed: no slower for your sake
export function easeOff(bpm) {
  const now = 60 / (g.tp * g.p.q);
  g.eased = how(g.p).bpm;
  g.slowed = true;
  g.o.bpm = bpm ? Math.min(LESS * now, Math.max((LEAST * g.p.bpm) / g.p.q, bpm)) : EASE * now;
  if (bpm) g.fits = g.o.bpm;
  g.tp = 60 / (g.o.bpm * g.p.q);
}
// The band stops, and you play events a to b at your own speed. all: the same two, as a and b may become one bar of it. hard: the slips in each bar. fails: the rounds that went wrong. own: your speed in the last clean round of all of it, in beats a minute. bad: the pink notes. keys: the wrong key struck at an event, the last one. one: 'l' or 'r' when only that hand is yours and the band plays the other, see lend(). alone: the rounds with one hand. The stretch has its own copy, and its own r, so that nothing in here is held against you.
function stretch(a, b, bad, drill) {
  g.lead = false;
  document.body.classList.remove('led');
  g.sec = {a, b, w: g.wrong, s: g.skips, bad: new Set(bad), r: [], times: 0, clean: 0, drill};
  Object.assign(g.sec, {all: [a, b], hard: new Map(), fails: 0, small: false, full: false, own: 0});
  Object.assign(g.sec, {keys: new Map(), one: '', alone: 0});
  g.watch.clear(); // the stretch has its own, in bad
  g.tint = barsOf(a, b);
  g.per = g.tp * 1.25;
  secGo(FIX);
}
function bounds(a, b) {
  Object.assign(g.sec, {a, b});
  g.tint = barsOf(a, b);
}
// The stretch gets smaller: only its hardest bar, the one with the most slips, and of two alike the first. With too few notes in it the next bar comes too, or at the end the one before it, but never the whole stretch again.
// Returns what is said about it, or nothing when the stretch is one bar already.
const SMALL = 3; // notes, a number to tune
export function smaller() {
  const [a, b] = g.sec.all,
    bars = new Map(); // the events of each
  for (let i = a; i <= b; i++) {
    const x = barNo(g.p, g.ev[i].p);
    bars.set(x, [...(bars.get(x) || []), i]);
  }
  if (bars.size < 2) return '';
  const all = [...bars.keys()],
    slips = x => g.sec.hard.get(x) || 0,
    worst = all.reduce((x, y) => (slips(y) > slips(x) ? y : x)),
    k = all.indexOf(worst),
    now = [worst];
  if (bars.get(worst).length < SMALL && bars.size > 2) {
    if (k + 1 < all.length) now.push(all[k + 1]);
    else now.unshift(all[k - 1]);
  }
  bounds(bars.get(now[0])[0], bars.get(now.at(-1)).at(-1));
  g.sec.small = true;
  const names = [...new Set(now.map(barName))]; // the notes that lead in are in bar 1 too
  return `Only bar${names.length > 1 ? 's' : ''} ${names.join(' and ')} now`;
}
// the small one is clean, and all of the stretch comes once more
export function larger() {
  bounds(...g.sec.all);
  Object.assign(g.sec, {small: false, full: true});
}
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
// The stretch for one hand (g.sec.one). Is note n one of the other hand?
const theirs = n => !!g.sec?.one && left(g.p, n) !== (g.sec.one === 'l');
// The notes of event e that are yours, and those the band plays for you. A key that both hands have is yours.
export const yours = e => e.n.filter(n => !theirs(n));
export const lent = e => e.n.filter(n => theirs(n) && !yours(e).some(a => a.m === n.m));
// The run comes to an event: the keys of the other hand count as down at once, so it is whole as soon as your hand has played.
export function lend() {
  if (!g.sec?.one) return;
  for (const n of lent(g.ev[g.i])) g.got.add(n.m);
  g.got.from = 0; // none of yours yet
}
const FIX = 'Fix this bit, slowly';
// tip: a word about how you sit, see posture() in draw/hands.js. other: these are not the bars of the round before, so there is more time to read
export function secGo(msg = FIX, sign = 'again', tip = '', other = false) {
  const a = g.sec?.a || 0; // without a stretch: from the top
  rewind(a);
  lend();
  if (g.sec?.drill) pinks();
  else if (g.sec) slipped(a, g.sec.bad, g.sec.b);
  g.rests = g.clean = g.weak = 0;
  g.n = players();
  show(g.n);
  mark();
  const secs = !other && (g.sec?.times || g.sec?.drill?.times || (g.bars && g.laps.length)) ? 1 : TURN;
  turn(sign, msg, secs);
  if (tip) say(msg, tip);
  upTo(a, secs);
}
// struck: your first note is what began it (teach.js)
export function ownPace(struck) {
  g.stops = STOPS;
  g.lead = false;
  g.rate = 0;
  g.sec = {a: 0, b: g.ev.length - 1, w: 0, s: 0, bad: new Set(), r: [], times: 0, clean: 0};
  g.per = g.tp * 1.25;
  g.rounds = [newRound()];
  if (!g.teach) secGo('At your own pace', 'read');
  else begins(struck);
  if (src === 'mic') aim(0);
}
// The parts you know, joined (growing() in content/sections.js): in time from the start, and without a stop.
// The piece so far has a rest before its newest part the first time. When that was not clean it goes by once more, without the rest (speedUp() in finish.js). A layer of a big piece has no such rest.
export function together() {
  g.stops = STOPS;
  g.rounds = [newRound()];
  const {joint} = g.p,
    k = joint === undefined ? 0 : g.ev.findIndex(e => e.p > joint - 1e-6);
  if (k > 0) g.rest = {k, p: joint, n: sticks(joint), on: false};
  countIn(0, g.p.part, TURN);
  turn('whole', g.p.part, TURN);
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

// back to the first note, with no marks on the page. wait: beats for the band alone
export function fromTop(wait) {
  clearPage();
  g.bad.clear();
  g.gone.clear();
  if (g.lead) goRound(wait);
  g.i = 0;
  g.grid = -99;
  $('prog').style.width = 0;
}

// ---------- a key, as it is judged here and in run.js ----------
// how the step to this note was played, after dt seconds: see score.js
export function touch(dt) {
  const held = Math.min(1, g.held / dt);
  g.held = Infinity;
  return {held, v: g.press};
}
// Two keys running the same octave off: your hand has moved, so follow it.
export function goAlong(octaves) {
  g.home = g.shift || 0;
  g.off = 0;
  g.shift = g.home + octaves;
}
// A key that does not fit in the octave you are followed in, but is just what is printed, or fits where you were before, brings you back.
// So one stray key can't make the right ones wrong: with two hands, a C for the left is also the C of the right an octave off.
export function comeBack(m) {
  if (!g.shift && g.home === undefined) return;
  const fits = s => [g.ev[g.i], g.ev[g.i - 1]].some(e => e?.n.some(n => n.m === m - s)),
    back = [0, g.home].find(s => s !== undefined && fits(s));
  if (back === undefined || fits(g.shift || 0)) return;
  g.shift = back;
  delete g.home;
}
