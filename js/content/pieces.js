// Every piece in the game, and how to find one.

import {flow, save} from '../state.js';
import {layout, pass, top} from '../music.js';
import {SONGS} from './songs.js';
import {CH, SC, SC1} from './scales.js';
import {LINES, drill, reader} from './reading.js';
import {LESSONS, lesson} from './lessons.js';

export const TUNES = LESSONS.flatMap(l => l.parts).filter(p => p.id);
export const ALL = [...SONGS, ...SC1, ...SC, ...TUNES, ...CH];
for (const s of ALL) {
  s.h = s.h.split(' ');
  layout(s);
}
for (const l of LESSONS) l.parts = l.parts.map(p => (typeof p === 'string' ? ALL.find(s => s.id === p) : p));

// Which hand a note is for: the staff it is printed on, except in the Prelude, where the left hand takes the first two notes of every eight.
{
  const ev = SONGS[1].ev;
  ev.slice(0, -1).forEach((e, i) => e.n.forEach(n => (n.l = i % 8 < 2)));
}

// Print a finger number where print would: at the start, where the hand moves, and on every note of a scale or first drill.
for (const p of ALL)
  p.ev.forEach((e, i) => {
    const a = p.ev[i - 1];
    if (!e.f) return;
    e.pf = p.allF || !a || !a.f || !!pass(p.ev, i) || (e.lh ? a.f - e.f : e.f - a.f) !== top(e).step - top(a).step;
  });
export const piece = () => {
  const l = lesson();
  if (l) {
    const p = l.parts[flow.part];
    return p.gen ? p.gen() : p;
  }
  const ln = LINES.find(x => x.id === save.piece);
  if (ln) return ln.gen();
  const r = reader();
  if (r) return drill(r);
  if (save.piece !== '?') return ALL.find(s => s.id === save.piece) || ALL[0];
  return SC1[(Math.random() * SC1.length) | 0];
};

// home: the circle of fifths. A key fills in three steps: its scale, its three chords, its tune.
export const CIRCLE = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
export const REL = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'Ebm', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'];
export const KEYTUNE = {
  C: ['L6b', 'L1b', 'L2b', 'L3b', 'L4b'],
  G: ['L7b', 'minuet'],
  F: ['L8c'],
  D: ['L11b'],
  Am: ['elise'],
  Bm: ['king'],
};
export const byId = id => ALL.find(x => x.id === id);
export const short = p => p.t.split(',')[0].split(' (')[0];

// home: the path. Levels in a row, as in a game; a level opens into its steps. Nothing is locked.
// what kind of step a part of a level is
export const kind = p =>
  p.kind ||
  (p.gen
    ? 'Read'
    : /^ch|^L6a/.test(p.id)
      ? 'Chords'
      : p.loop
        ? /scale/i.test(p.t) || SC1.includes(p) || SC.includes(p)
          ? 'Scale'
          : 'Drill'
        : 'Tune');
