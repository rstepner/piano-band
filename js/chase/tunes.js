// Tunes on the signs of the chase: the bars that went wrong in the one you played last, and the beginning of one you know.
// Both come as parts of one to three notes, a sign each. No part begins with the key that the one before it ended on.

import {save, store} from '../state.js';
import {LET, SEMI, barNo, left, note, spell} from '../music.js';
import {byId, kind, short} from '../content/pieces.js';
import {keyOf} from '../play/keys.js';
import {lastDay} from '../play/progress.js';
import {same} from './road.js';

const MOST = 3, // notes on a sign
  TUNE = 18, // notes of a tune you know, for about six obstacles
  LEAST = 8, // a tune with fewer is none
  [LOW, MID, HIGH] = [26, 33, 40]; // the steps a moved tune stays in, from A below middle C two octaves up
// can one of them not follow the other from sign to sign? It is the same key, or the same letter: a sign with a sharp more is easily mistaken.
export const near = (a, b) => same(a.m, b.m) || a.step % 7 === b.step % 7;

// the right hand of a tune, its highest note where it has more. at: the bar it is in
const right = p =>
  p.ev.flatMap(e => {
    const n = e.n.filter(n => !left(p, n)).at(-1);
    return n ? [{...note(n.id), at: barNo(p, e.p)}] : [];
  });
// a note that comes over and over is asked three times
const few = notes => {
  let times = 0;
  return notes.filter((n, i) => (times = i && near(notes[i - 1], n) ? times + 1 : 1) <= MOST);
};
// in parts of so many notes, or one or two more or fewer where the next part would begin as this one ends
export function inParts(notes, many) {
  const all = [];
  for (let i = 0; i < notes.length;) {
    const n =
      [many, many + 1, many + 2, 2].find(
        n => n <= MOST && i + n <= notes.length && (i + n === notes.length || !near(notes[i + n - 1], notes[i + n])),
      ) || 1;
    all.push(notes.slice(i, i + n));
    i += n;
  }
  return all;
}

// ---------- the bars you missed ----------
// The bars that went wrong in the tune you played last (js/play/clock.js keeps them). Each comes once: save.chase.shown has the bars of each tune that did.
// signs: they go on so many, if they can. Returns {name, parts, k(part), shown()}, or undefined. shown(): call it once, when the first of them is up.
export function missedBars(signs) {
  const all = Object.keys(save.mode)
      .filter(id => save.mode[id].slips?.length)
      .map(id => ({id, day: lastDay(id), bars: save.mode[id].slips})),
    day = all.map(x => x.day).sort().at(-1); // prettier-ignore
  for (const {id, bars} of all.filter(x => x.day === day)) {
    const p = byId(id);
    if (!p || save.chase.shown?.[id] === bars.join()) continue;
    const notes = few(right(p).filter(n => bars.includes(n.at)));
    if (notes.length)
      return {
        name: short(p),
        parts: inParts(notes, Math.min(MOST, Math.ceil(notes.length / signs))),
        k: ([{at}]) => (p.keyAt || []).findLast(([bar]) => bar <= at)?.[1] ?? (p.k || 0),
        shown() {
          (save.chase.shown ||= {})[id] = bars.join();
          store();
        },
      };
  }
}

// ---------- a tune you know ----------
const minor = s => s.of.endsWith('m');
const ACC = {2: 'x', 1: '#', 0: '', '-1': 'b', '-2': 'bb'};
// The notes, moved from one key to another, into the octave nearest to the middle of the staff. Undefined where they reach too far.
function moved(notes, from, to) {
  const [a, b] = [from, to].map(s => note(s.of.replace('m', '') + 4)),
    of = [-14, -7, 0, 7, 14].map(up => ({
      steps: b.step - a.step + up,
      half: b.m - a.m + (up / 7) * 12,
    })),
    at = notes.map(n => n.step),
    [low, high] = [Math.min(...at), Math.max(...at)],
    far = o => Math.abs((low + high) / 2 + o.steps - MID),
    way = of.filter(o => low + o.steps >= LOW && high + o.steps <= HIGH).sort((x, y) => far(x) - far(y))[0];
  return (
    way &&
    notes.map(n => {
      const step = n.step + way.steps,
        m = n.m + way.half,
        l = LET[step % 7],
        acc = ACC[m - SEMI[l] - 12 * (Math.floor(step / 7) + 1)];
      if (acc !== undefined) return note(l + acc + Math.floor(step / 7));
      const s = spell(m, {ev: []}, to.k); // it would need three sharps
      return note(LET[s.step % 7] + s.acc + Math.floor(s.step / 7));
    })
  );
}
// The beginnings of the tunes you know that can be moved into this key: major stays major. A tune with one note four times in a row can not be told in parts.
// told: the ones that were on the signs already, by their first notes, as this gives them. Returns {first notes: {name, notes}}: the same tune for one hand and for both is there once.
export function known(key, told) {
  const all = {};
  for (const id of [...Object.keys(save.fin), ...Object.keys(save.mine)]) {
    const p = byId(id);
    if (!p?.ev || kind(p) !== 'Tune' || p.loop || p.jam || p.duet || p.guest || !p.h?.[0]) continue;
    const from = keyOf(p),
      end = p.keyAt?.[0][0] ?? Infinity, // its first key only
      notes = right(p).filter(n => n.at < end).slice(0, TUNE); // prettier-ignore
    if (!from || minor(from) !== minor(key) || notes.length < LEAST || few(notes).length < notes.length) continue;
    const there = moved(notes, from, key),
      first = there && there.slice(0, LEAST).map(n => n.id).join(' '); // prettier-ignore
    if (there && !told.includes(first)) all[first] = {name: short(p), notes: there};
  }
  return all;
}
