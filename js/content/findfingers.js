// Finger numbers for a song that has none, like one from your own file (added.js). They are worked out, not from a printed edition.
//
// Each hand goes through the song by itself. For every chord or note all the ways to play it are tried, and each way costs something: a stretch, a jump,
// a weak finger, the thumb on a black key, the thumb passing under. The cheapest way through the whole song wins.
// How far two fingers reach is after Parncutt, Sloboda, Clarke, Raekallio and Desain, "An ergonomic model of keyboard fingering" (Music Perception, 1997).
// Fingers that the file does have stay as they are.

import {barNo, left} from '../music.js';
import {chord} from './fingers.js';

// From a lower to a higher finger of the right hand, in half steps: [can, with ease from, with ease to, can]. Below 0: the thumb is under the hand.
const REACH = {
  12: [-5, 1, 5, 10],
  13: [-4, 3, 7, 12],
  14: [-3, 5, 9, 14],
  15: [-1, 7, 12, 15],
  23: [1, 1, 2, 5],
  24: [1, 3, 4, 7],
  25: [2, 5, 6, 10],
  34: [1, 1, 2, 4],
  35: [1, 3, 4, 7],
  45: [1, 1, 2, 5],
};
const WAYS = 24, // how many ways are kept from note to note
  WIDEST = 16, // no hand holds a wider chord
  JUMP = 7, // what it costs to lift the hand and set it down somewhere else
  HARD = 40;
const black = m => [1, 3, 6, 8, 10].includes(m % 12);

// Finger f on x, then or together with finger g on y. x and y rise from the thumb to the little finger, for either hand.
function stretch(f, x, g, y) {
  if (f > g) return stretch(g, y, f, x);
  const d = y - x;
  if (f === g) return d ? HARD : 0;
  const [least, from, to, most] = REACH[`${f}${g}`];
  if (d < least) return 10 + 2 * (least - d);
  if (d > most) return 10 + 2 * (d - most);
  return d < from ? 0.6 * (from - d) : d > to ? d - to : 0;
}
// one after the other
function step(a, b, time) {
  const jump = time > 3.9 ? JUMP / 5 : time > 1.9 ? JUMP / 2 : JUMP; // with time enough it hardly matters where the hand was
  if (a.f === b.f) return a.x === b.x ? 0 : jump + 1;
  if (a.x === b.x) return 2; // another finger on the same key
  let cost = Math.min(jump, stretch(a.f, a.x, b.f, b.x));
  if (a.f > b.f === b.x > a.x) {
    // the thumb passes under, or a finger over it: not from a white key to a thumb on a black one
    const [thumb, finger] = a.f === 1 ? [a, b] : [b, a];
    cost += 1 + (black(thumb.m) ? (black(finger.m) ? 1 : 3) : 0);
  }
  if (a.f + b.f === 7 && a.f !== 5 && b.f !== 5) cost += 0.5; // 3 and 4
  return cost;
}
// all at once: what the shape of a chord costs by itself
function shape(notes, usual) {
  let cost = 0;
  notes.forEach((a, i) => {
    for (const b of notes.slice(i + 1)) cost += stretch(a.f, a.x, b.f, b.x);
    cost += [0, 0, 0, 0, 0.3, 0.1][a.f];
    if (black(a.m)) cost += (a.f === 1 ? (notes.length > 1 ? 1 : 2) : a.f === 5 ? 0.8 : 0) / notes.length;
  });
  if (usual?.some((f, i) => f !== notes[i].f)) cost += 3;
  return cost;
}

// every way to give k notes a finger each, from the lowest note up
const SETS = Array.from({length: 32}, (_, bits) => [1, 2, 3, 4, 5].filter(f => bits & (1 << (f - 1))));
const setsOf = (k, lh) => SETS.filter(s => s.length === k).map(s => (lh ? [...s].reverse() : s));

// list: {at, n: notes from the lowest up} for each time this hand plays. Gives the fingers for each, or nothing where no hand can.
function through(list, lh) {
  const side = lh ? -1 : 1;
  let ways = [{cost: 0, held: [], last: [], before: null, back: null}];
  for (const {at, n} of list) {
    const wide = n.at(-1).m - n[0].m > WIDEST || n.length > 5,
      usual = n.length > 1 ? chord(n, lh) : null,
      next = new Map();
    const sets = wide
      ? []
      : setsOf(n.length, lh).map(fs => {
          const now = n.map((x, i) => ({f: fs[i], x: x.m * side, m: x.m, until: at + x.len})),
            given = n.filter((x, i) => x.given && x.given !== fs[i]).length;
          return {fs, now, cost: shape(now, usual) + HARD * given};
        });
    for (const way of ways) {
      const held = way.held.filter(a => a.until > at + 0.01);
      if (wide) {
        const w = {cost: way.cost, held: [], last: [], before: null, fs: null, back: way};
        if (!next.has('') || next.get('').cost > w.cost) next.set('', w);
        continue;
      }
      for (const {fs, now, cost} of sets) {
        let c = way.cost + cost;
        for (const a of held) for (const b of now) if (a.m !== b.m) c += Math.min(HARD, stretch(a.f, a.x, b.f, b.x));
        const {last, before} = way;
        if (last.length) {
          let all = 0;
          for (const a of last) for (const b of now) all += step(a, b, at - way.at);
          c += (all / (last.length * now.length)) * (last.length + now.length > 2 ? 0.8 : 1);
          // over three notes: back on a key with the same finger, and no finger on two keys close together
          if (before && last.length + now.length === 2) {
            const a = before,
              b = now[0];
            if (a.x === b.x ? a.f !== b.f : a.f === b.f) c += 1.5;
          }
        }
        const keep = [...held.filter(a => now.every(b => b.m !== a.m)), ...now],
          key = keep.map(a => a.m + ':' + a.f).join() + '|' + fs + '|' + (last.length === 1 ? last[0].f : '');
        if (next.has(key) && next.get(key).cost <= c) continue;
        next.set(key, {cost: c, held: keep, last: now, at, before: last.length === 1 ? last[0] : null, fs, back: way});
      }
    }
    ways = [...next.values()].sort((a, b) => a.cost - b.cost).slice(0, WAYS);
  }
  const out = [];
  for (let w = ways[0]; w.back; w = w.back) out.unshift(w.fs);
  return out;
}

// Gives every note its finger, and every event the ones of its top notes: f for the right hand, lf for the left.
// pf, pl: to print them. The whole song has them where something new comes, its parts have them all (sections.js).
export function findFingers(p) {
  for (const lh of [false, true]) {
    const list = p.ev
        .map(e => ({
          e,
          at: e.p,
          n: e.n.filter(n => left(p, n) === lh).sort((a, b) => a.m - b.m),
        }))
        .filter(x => x.n.length),
      found = through(
        list.map(({e, at, n}) => ({at, n: n.map(x => ({m: x.m, step: x.step, given: x.given, len: x.len ?? e.d}))})),
        lh,
      ),
      seen = new Map(); // where these notes were last printed
    list.forEach(({e, at, n}, i) => {
      const fs = found[i];
      if (!fs) return;
      n.forEach((x, j) => (x.finger = fs[j]));
      e[lh ? 'lf' : 'f'] = fs.at(-1);
      const was = list[i - 1]?.n,
        a = was?.at(-1),
        b = n.at(-1),
        near =
          was?.length === 1 &&
          n.length === 1 &&
          barNo(p, at) === barNo(p, list[i - 1].at) &&
          Math.abs(b.step - a.step) < 2 &&
          a.finger,
        flows = near && (b.finger - a.finger) * (lh ? -1 : 1) === b.step - a.step,
        name = n.map(x => `${x.m}:${x.finger}`).join();
      if (flows || at - (seen.get(name) ?? -Infinity) < p.bar - 1e-6) return;
      seen.set(name, at);
      e[lh ? 'pl' : 'pf'] = true;
    });
    if (lh) for (const {e} of list) e.pl ??= false;
  }
}

// Song p with a finger on every note, for its lesson. The fingers it has already stay: the printed ones, and those of its hand picture, up to where a hand first leaves those keys.
// It is a copy, so the song itself is printed as before.
export function fingered(p) {
  const q = {...p, ev: p.ev.map(e => ({...e, n: e.n.map(n => ({...n}))}))};
  for (const lh of [false, true]) {
    let start = p.hand?.keys;
    for (const e of q.ev) {
      const own = e.n.filter(n => left(p, n) === lh).sort((a, b) => a.m - b.m),
        printed = lh ? e.lf : e.f;
      if (!own.length) continue;
      if (!own.every(n => start?.[n.m])) start = null;
      if (start) for (const n of own) n.given = start[n.m];
      if (printed) own.at(-1).given = printed; // the finger of the top note
    }
  }
  findFingers(q);
  return q;
}
