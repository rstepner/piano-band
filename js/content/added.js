// The songs a player opened from their own files (musicxml.js). They are kept in this browser only, and never go anywhere.
// Each becomes a piece like any other, with its parts. Its id begins with "my".

import {save, store} from '../state.js';
import {layout, note} from '../music.js';

const KEY = 'band-game-songs';
let kept = [];
try {
  kept = JSON.parse(localStorage.getItem(KEY) || '[]');
} catch (e) {}

// false: there is no room left in the browser
function keep(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch (e) {
    return false;
  }
  kept = list;
  return true;
}
// the newest first
export const addedSongs = () => kept.map(({id, t}) => ({id, t})).reverse();
// A song with the same name takes the place of the old one, and keeps what you did in it. Gives its id, or '' when there is no room.
export function addSong(song) {
  const old = kept.find(s => s.t === song.t),
    id = old?.id || 'my' + Date.now().toString(36);
  delete made[id];
  return keep([...kept.filter(s => s !== old), {...song, id}]) ? id : '';
}
export function dropSong(id) {
  keep(kept.filter(s => s.id !== id));
  delete made[id];
  for (const all of [save.fin, save.mode, save.best, save.last, save.back, save.pace, save.parts])
    for (const x in all) if (x === id || x.startsWith(id + '/') || x === id + '.part') delete all[x];
  if (save.piece === id) save.piece = 'L1';
  store();
}

const made = {};
export const isAdded = id => typeof id === 'string' && kept.some(s => s.id === id);
export function addedSong(id) {
  const s = kept.find(s => s.id === id);
  return s && (made[id] ||= build(s));
}

// A note as text: < on the lower staff, _ in the lower of two voices, its name, ~ how long, ^ its finger.
function read(txt) {
  const [, low, inner, name, len, f] = txt.match(/^(<?)(_?)([^~]+)~([\d.]+)(?:\^(\d))?$/);
  return [{...note(name), lh: !!low, ...(inner && {inner: true}), len: exact(+len)}, +f || undefined];
}
const exact = x => Math.round(x * 48) / 48; // thirds of a beat are cut off in the file
export function build(s) {
  const p = {...s, h: [...s.h], added: true, taught: true}; // taught: slower until you know it
  p.ev = s.ev.map(([beats, txt]) => {
    const d = exact(beats);
    const all = txt.split(' ').map(read),
      finger = lh => all.findLast(([n, f]) => f && n.lh === lh)?.[1],
      e = {n: all.map(([n]) => n), d};
    for (const n of e.n) if (Math.abs(n.len - d) < 1e-6) delete n.len;
    if (finger(false)) Object.assign(e, {f: finger(false), pf: true});
    if (finger(true)) Object.assign(e, {lf: finger(true), pl: true});
    return e;
  });
  layout(p);
  for (const e of p.ev) e.p = exact(e.p);
  p.parts = cut(p);
  return p;
}

// The parts to learn it in: 4 bars, or 8 where there are few notes. A part begins where a new one is marked, and not in the middle of a held note.
// Bars that came before are left out.
const FEW = 24;
export function cut(p) {
  const last = p.ev.at(-1),
    n = Math.round((last.p + last.d) / p.bar),
    bars = Array.from({length: n}, () => []),
    held = Array(n + 1).fill(false); // a note sounds on over the start of this bar
  for (const e of p.ev) {
    const b = Math.max(0, Math.floor(e.p / p.bar + 1e-6));
    bars[b].push(e);
    for (const x of e.n) for (let j = b + 1; j < n && j * p.bar < e.p + (x.len ?? e.d) - 1e-6; j++) held[j] = true;
  }
  const same = bars.map((ev, b) =>
      ev
        .map(e => [(e.p - b * p.bar).toFixed(2), ...e.n.map(x => x.m + ':' + (x.len ?? e.d).toFixed(2))].join())
        .join(' '),
    ),
    marks = new Map(p.cuts || []),
    starts = b => b >= n || (!held[b] && bars[b].length),
    out = [];
  // how many bars from b on came before, in one stretch
  const again = b => {
    let most = 0;
    for (let a = 0; a < b; a++) {
      let k = 0;
      while (b + k < n && same[a + k] === same[b + k]) k++;
      most = Math.max(most, k);
    }
    return most;
  };
  let b = 0;
  while (b < n) {
    if (!bars[b].length) {
      b++;
      continue;
    }
    const known = again(b);
    if (known >= 4 || b + known >= n) {
      b += Math.max(1, known);
      continue;
    }
    const mark = [...marks.keys()].filter(x => x > b + 1 && x <= b + 8 && starts(x)).sort((x, y) => x - y)[0],
      notes = to => bars.slice(b, to).reduce((a, ev) => a + ev.length, 0),
      fits = [8, 4, 5, 3, 6, 7, 2].filter(k => b + k <= n && (k < 5 || notes(b + k) <= FEW));
    let to =
      mark && (mark <= b + 5 || notes(mark) <= FEW) ? mark : b + (fits.find(k => starts(b + k)) || Math.min(4, n - b));
    if (n - to === 1 || (n - to < 3 && notes(n) <= FEW + 8)) to = n; // no bar alone at the end
    // the bars at its end in which nothing new is struck stay with it
    while (to < n && !bars[to].length) to++;
    const where = to === b + 1 ? `bar ${b + 1}` : `bars ${b + 1} to ${to}`,
      name = marks.get(b);
    out.push([
      name ? `${name}: ${where}` : where[0].toUpperCase() + where.slice(1),
      b + 1,
      to,
      b ? 0 : Math.max(0, p.pick), // what leads in to the first bar
    ]);
    b = to;
  }
  return out;
}
