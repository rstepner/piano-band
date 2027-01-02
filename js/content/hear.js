// The short bit of a lesson that you hear, copy by ear and then read (js/play/copy.js), and the hand that shows its fingers.
//
// The bit is picked from the first piece of the lesson: the place with its new thing, 2 to 4 notes, one bar, or one chord.
// A lesson picks another place with hear: {part, from, n}: which step of the lesson (0 when left out), its first event, how many events.

import {FLATS, SHARPS, barLen, barNo, left, pass, top} from '../music.js';
import './pieces.js'; // gives every event its beat, e.p
import {LESSONS} from './lessons.js';

const pieces = l => l.parts.filter(p => p.ev);
const before = l => LESSONS.slice(0, Math.max(0, LESSONS.indexOf(l)));

// Where the new thing is: the first sharp or flat no lesson had before, or the first time the thumb or a finger crosses.
function newSpot(l, p) {
  const k = p.k || 0,
    signs = k > 0 ? SHARPS : FLATS,
    had = Math.max(
      0,
      ...before(l)
        .flatMap(pieces)
        .map(o => (o.k || 0) * Math.sign(k)),
    ),
    fresh = signs.slice(had, Math.abs(k));
  const i = p.ev.findIndex(e => fresh.includes(top(e).step % 7));
  return i >= 0 ? i : p.ev.findIndex((_, j) => pass(p.ev, j));
}

// How many events from there on: a chord stands alone. Else up to 4 with not more than 4 keys to find, inside one bar.
// It stops on a longer note, and quick notes run on to the long one they land on.
function count(p, from) {
  const {ev} = p,
    first = ev[from];
  if (first.n.length > 2 || (first.n.length > 1 && first.d / p.q >= 2)) return 1;
  let n = 1,
    keys = first.n.length;
  for (let a = first, b; (b = ev[from + n]); a = b, n++) {
    const same = barNo(p, b.p) === barNo(p, first.p),
      longer = b.d > a.d && b.n.length === 1;
    if (n > 1 && !same) break;
    if (n === 4) return longer && a.d < p.q ? 5 : 4;
    if (n > 2 && a.d > ev[from + n - 2].d) break;
    keys += b.n.filter(x => !a.n.some(y => y.m === x.m)).length;
    if (keys > 4) break;
  }
  return n;
}

// The finger of each note of an event, {midi note: finger}, or null when the lesson does not say.
function fingers(l, p, e) {
  if (e.n.length === 1 && e.f) return {[e.n[0].m]: e.f};
  const shape = [p.hand?.keys, l.card.keys, ...(l.card.shapes || [])].find(s => s && e.n.every(n => s[n.m]));
  return shape ? Object.fromEntries(e.n.map(n => [n.m, shape[n.m]])) : null;
}
const side = (p, e) => (e.n.every(n => left(p, n)) ? 'left' : e.n.some(n => left(p, n)) ? 'both' : 'right');
const shapeOf = (l, p, e) => side(p, e) + JSON.stringify(fingers(l, p, e));

// The hand to show with the bit, or null: for one hand alone, when every finger is known and no lesson before began with these keys under these fingers.
function handOf(l, p, ev) {
  const hand = side(p, ev[0]),
    keys = {};
  for (const e of ev) {
    const f = fingers(l, p, e);
    if (!f || hand === 'both' || side(p, e) !== hand) return null;
    for (const m in f) if ((keys[m] ??= f[m]) !== f[m]) return null; // one key, two fingers: no single picture
  }
  const old = before(l).some(o => {
    const [q] = pieces(o),
      has = new Set(q.ev.map(e => shapeOf(o, q, e)));
    return ev.every(e => has.has(shapeOf(l, p, e)));
  });
  return old ? null : {keys, hand, steps: ev.map(e => e.n.map(n => n.m))};
}

const EPS = 1e-6;
// Dots or arcs of a piece, each [from, to] in beats, for the bit that begins at beat at: each from the first to the last of the events ev it covers.
// It has to cover at least so many of them. None left: undefined, as the page keeps room for a sign.
function cut(list, at, ev, least) {
  const out = list
    .map(([a, b]) => ev.filter(e => e.p >= a - at - EPS && e.p <= b - at + EPS))
    .filter(on => on.length >= least)
    .map(on => [on[0].p, on.at(-1).p]);
  return out.length ? out : undefined;
}

// The bit as a small piece of its own, ready to be printed: its first event is on beat 0. Its events also know the finger of each key. hand: what js/draw/fingering.js draws, or null.
export function bit(l) {
  const own = l.hear || {},
    p = own.part === undefined ? pieces(l)[0] : l.parts[own.part],
    spot = newSpot(l, p),
    from = own.from ?? (spot < 4 ? 0 : spot - 2),
    list = p.ev.slice(from, from + (own.n ?? count(p, from))),
    at = list[0].p,
    end = list.at(-1).p + list.at(-1).d - at;
  const ev = list.map((e, i) => ({
    ...e,
    p: e.p - at,
    pf: !!e.f && (e.pf || !i),
    fingers: fingers(l, p, e) || {},
    n: e.n.map(n => ({...n, l: left(p, n), len: Math.min(n.len ?? e.d, end - (e.p - at))})),
  }));
  const hb = p.hb || p.bar,
    short = end < p.bar && [2, 3, 4].includes(end / p.q); // less than a bar: a bar of just that length
  const dyn = (p.dyn || []).map(([t, m]) => [t - at, m]),
    past = dyn.findIndex(d => d[0] >= end);
  return {
    p: {
      id: 'hear',
      k: p.k,
      q: p.q,
      big: p.big,
      swing: p.swing,
      sym: p.sym,
      bpm: p.bpm,
      wide: p.wide,
      pick: 0,
      bar: short ? end : barLen(p, barNo(p, at)),
      hb,
      h: Array.from({length: Math.ceil(end / hb)}, (_, j) => p.h[Math.floor((at + j * hb) / hb)]),
      // a sign that grows or fades needs the one it leads to
      dyn: dyn.filter((d, j) => d[0] >= 0 && (past < 0 || j < past || (j === past && '<>'.includes(dyn[j - 1]?.[1])))),
      short: Array.isArray(p.short) ? cut(p.short, at, ev, 1) : p.short,
      // an arc is over the right hand, and over one note alone it says nothing
      phr:
        p.phr &&
        cut(
          p.phr,
          at,
          ev.filter(e => e.n.some(n => !n.l)),
          2,
        ),
      lclef: p.lclef && {0: Object.entries(p.lclef).reduce((c, [b, v]) => (+b <= barNo(p, at) ? v : c), 'bass')},
      ev,
    },
    hand: handOf(l, p, list),
  };
}
