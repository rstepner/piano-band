// How a tune is touched: is it louder than the left hand under it, and does it get loud and soft where the page says so?
// You are compared with yourself, as every keyboard has its own touch. The microphone tells none of this, nor does a keyboard that strikes every key alike.

import {byKeys, g, save, src} from '../state.js';
import {left, pedals, song, top} from '../music.js';
import {SOLOIST} from '../content/members.js';
import {namesShare} from './chart.js';
import {middle} from './score.js';

const mean = list => list.reduce((a, b) => a + b, 0) / list.length;

// The right key for note m of event e went down, at time t. Only the tune and the left hand count, not the notes between them.
export function struck(e, m, t) {
  if (!song(g.p) || g.sec || g.step) return;
  const n = e.n.find(n => n.m === m),
    low = left(g.p, n);
  if (!low && n !== top(e)) return;
  g.keys.push({at: g.p.ev[e.k].p, low, v: g.press, t});
  const by = over(g.keys, 6);
  if (by) g.covered = by < (g.covered ? 1 : 0.95);
}
// How much louder the tune is than the left hand, where they strike together: 1.2 is a fifth louder. pairs: how many such places it takes, the last ones.
// undefined: not enough of them yet, or a keyboard that can't tell.
function over(keys, pairs, all) {
  if (new Set(keys.map(a => a.v)).size < 3) return;
  const both = [];
  for (const at of new Set(keys.map(a => a.at))) {
    const [low, high] = [true, false].map(h => keys.filter(a => a.at === at && a.low === h).map(a => a.v));
    if (low.length && high.length) both.push([mean(high), mean(low)]);
  }
  if (both.length < pairs) return;
  const some = all ? both : both.slice(-pairs);
  return mean(some.map(b => b[0])) / mean(some.map(b => b[1]));
}

// does the soloist of your band play the tune of this piece, or one of its own? Then the others rest first (react.js)
export const soloLeads = () => g.n > SOLOIST && !!(g.p.duet || g.p.solo);
// how many of the band are heard: while the left hand covers the tune, the last one who joined stops to listen. So do those who rest after weak bars, but not in a bar where somebody has a turn. The drummer stays.
// g.out: the band is away, as the job of a booking has it (jobs.js).
export function heard(turn = typeof g.turn === 'number') {
  if (g.out) return 0;
  if (g.o?.encore) return g.n; // there all of them play to the end
  const rests = (!turn && g.rests) || 0,
    away = (g.covered ? 1 : 0) + rests + (rests && soloLeads() ? 1 : 0);
  return g.n > 1 ? Math.max(1, g.n - away) : g.n;
}

// How hard the keys of a run were struck, all in all. undefined: a keyboard that can't tell.
export function loudness({keys, r}) {
  if (new Set(keys.map(a => a.v)).size >= 3 && r.length) return mean(r.map(a => a.v));
}
// A tune is over: how hard you usually play, in save.touch. Each tune moves it by a tenth.
export function keepTouch() {
  const now = byKeys() && song(g.p) ? loudness(g) : 0;
  if (now) save.touch = +(save.touch ? 0.9 * save.touch + 0.1 * now : now).toFixed(1);
}

const LOUD = {pp: 0, p: 1, mp: 2, mf: 3, f: 4};
// How loud the page asks for beat x, by its signs (dyn in draw/engrave.js). A sign that grows or fades goes to the next letter, or by one step when none stands at its end.
export function asked(dyn, x) {
  let now = LOUD.mf;
  for (const [j, [t, m]] of dyn.entries()) {
    if (t > x + 1e-6) break;
    if (m in LOUD) now = LOUD[m];
    if (m !== '<' && m !== '>') continue;
    const [end, then] = dyn[j + 1],
      to = LOUD[then] ?? now + (m === '<' ? 1 : -1);
    now += (to - now) * Math.min(1, (x - t) / (end - t));
  }
  return now;
}
// How much louder the tune is where the page asks for the most than where it asks for the least. undefined: it asks for no change, or there are too few notes.
function shades(dyn, keys) {
  if (!dyn || new Set(keys.map(a => a.v)).size < 3) return;
  const tune = keys.filter(a => !a.low).map(a => ({v: a.v, want: asked(dyn, a.at)})),
    lo = Math.min(...tune.map(a => a.want)),
    hi = Math.max(...tune.map(a => a.want)),
    third = (hi - lo) / 3,
    [loud, soft] = [a => a.want >= hi - third, a => a.want <= lo + third].map(f => tune.filter(f).map(a => a.v));
  if (hi - lo > 0.9 && Math.min(loud.length, soft.length) >= 4) return mean(loud) / mean(soft);
}

// What came of it once the tune is over, as signs for the result: [sign, what, done]. A sign is left out when it can't be told.
export function touched({p, keys = [], foot, chart}) {
  const marks = pedals(p).filter(x => keys.some(a => Math.abs(a.at - x) < 0.01)).length;
  return [
    ['shade', 'Loud and soft', shades(p.dyn, keys), 1.15],
    ['over', 'Tune over the left hand', over(keys, 6, true), 1.1],
    ['ped', 'Pedal', foot?.used && foot.ok.size / marks, 0.6],
    ['chart', 'Chords from the names', namesShare({p, chart}), 0.6],
  ]
    .filter(x => x[2])
    .slice(-2) // there is room for two beside the stars
    .map(([sign, what, by, least]) => [sign, what, by >= least]);
}

// Numbers to tune. SHORT, SMOOTH: how much of its step a note with a dot is held at most, and one under an arc at least. LOUDER: so many times as hard is a surprise. FEW: with fewer notes nothing is said.
const SHORT = 0.6,
  SMOOTH = 0.85,
  LOUDER = 1.3,
  FEW = 4;
// What was heard of the new thing of a tune with hears (content/tune.js), once it is over: {ok, words}. null: nothing to say. ok is not there when it can't be told: that is said once for each save.
export function touchSays(g) {
  const by = {touch: dotsAndArcs, surprise}[g.p.hears];
  if (!by) return null;
  if (src === 'mic') return unheard("I can't hear touch by microphone. Listen for it yourself.");
  return by(g);
}
function unheard(words) {
  if (save.flag.soft) return null;
  save.flag.soft = 1;
  return {words};
}
// Only notes that the right hand plays alone: where the left one comes too, it may be its key that was held. The last note of an arc may be let go.
function dotsAndArcs({p, ev, r}) {
  const dots = [],
    arcs = [],
    short = e =>
      (top(e).len ?? e.d) < 1 && p.short.some(([from, to]) => e.p > from - 0.01 && e.p < to + 0.01),
    under = e => p.phr.some(([from, to]) => e.p > from - 0.01 && e.p < to - 0.01);
  for (const a of r) {
    const e = ev[ev.findIndex(e => e.p === a.p) - 1]; // held tells of the note before
    if (!e || a.wait || a.guess || e.n.some(n => left(p, n))) continue;
    if (short(e)) dots.push(a.held);
    if (under(e)) arcs.push(a.held);
  }
  if (Math.min(dots.length, arcs.length) < FEW) return null;
  if (middle(dots) > SHORT)
    return {ok: false, words: 'The notes were right. The dots were as long as the rest. Let go at once.'};
  return middle(arcs) < SMOOTH
    ? {
        ok: false,
        words: 'Your dots were short. Under the arc there were gaps: hold each key until the next goes down.',
      }
    : {ok: true, words: 'Your dots were short, your arcs were smooth.'};
}
// Was the last chord much louder than the notes that the page asks to be pp?
function surprise({p, keys}) {
  const end = p.ev.at(-1).p,
    last = keys.filter(a => a.at === end).map(a => a.v),
    soft = keys.filter(a => asked(p.dyn, a.at) === LOUD.pp).map(a => a.v);
  if (!last.length || soft.length < FEW) return null;
  if (src === 'screen' || new Set(keys.map(a => a.v)).size < 3)
    return unheard("I can't hear loud and soft from this piano. Listen for it yourself.");
  return mean(last) >= LOUDER * middle(soft)
    ? {ok: true, words: 'Your surprise was much louder than the rest. They jumped.'}
    : {
        ok: false,
        words: 'The notes were right. The surprise was as soft as the rest. Once more, and make them jump?',
      };
}
