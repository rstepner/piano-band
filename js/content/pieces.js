// Every piece in the game, and how to find one.

import {flow, save} from '../state.js';
import {layout, pass, top} from '../music.js';
import {addedSong} from './added.js';
import {BOOKINGS} from './bookings.js';
import {EARLINES} from './ear.js';
import {addFingers} from './fingers.js';
import {FINALE} from './finale.js';
import {STYLE, own} from './own.js';
import {SONGS} from './songs.js';
import {DUETS} from './duets.js';
import {CHS, SC, SC1, SCB, SCL} from './scales.js';
import {turn} from '../play/keys.js';
import {LINES, READ, drill, reader} from './reading.js';
import {LESSONS, lesson} from './lessons.js';
import {any} from '../util.js';

const TUNES = LESSONS.flatMap(l => l.parts).filter(p => p.id);
export const ALL = [...SONGS, ...SC1, ...SC, ...SCL, ...SCB, ...TUNES, ...CHS.flat(), FINALE, ...BOOKINGS, ...DUETS];
const set = s => {
  s.h = s.h.split(' ');
  layout(s);
  return s;
};
ALL.forEach(set);
for (const l of LESSONS) l.parts = l.parts.map(p => (typeof p === 'string' ? ALL.find(s => s.id === p) : p));

// The tune of a lesson that is taught in parts first. Until you have played it once, it goes slower (play/modes.js).
for (const p of LESSONS.flatMap(l => l.parts)) if (p.parts) p.taught = true;

// Which hand a note is for: the staff it is printed on, except in the Prelude, where the left hand takes the first two notes of every eight.
{
  const ev = SONGS[1].ev;
  ev.slice(0, -1).forEach((e, i) => e.n.forEach(n => (n.l = i % 8 < 2)));
}

// Print a finger number where print would: at the start, where the hand moves, after a skip, and on every note of a scale or first drill.
// So only steps and repeated notes under one hand go without, and a broken chord always has all its numbers.
const skip = (a, b) => Math.abs(a.step - b.step) > 1;
// The parts of a tune have them all (sections.js). pf: the right hand, or the only one. pl: the left hand under it.
for (const p of ALL) {
  addFingers(p);
  let was = null;
  for (const e of p.ev.filter(e => e.lf && !p.kind)) {
    e.pl = !was || was.lf - e.lf !== e.n[0].step - was.n[0].step || skip(e.n[0], was.n[0]);
    was = e;
  }
  p.ev.forEach((e, i) => {
    const a = p.ev[i - 1];
    if (!e.f) return;
    e.pf =
      p.allF ||
      !a ||
      !a.f ||
      !!pass(p.ev, i) ||
      (e.lh ? a.f - e.f : e.f - a.f) !== top(e).step - top(a).step ||
      skip(top(e), top(a));
  });
}
// your own song in one of its styles, as you have written it by now (own.js)
let mine = {};
function ownSong(id) {
  const now = JSON.stringify(save.song || '');
  if (mine.now !== now) mine = {now};
  return (mine[id] ||= set(own(id)));
}
export const piece = () => {
  const l = lesson();
  if (l) {
    const p = l.parts[flow.part];
    return p.gen ? p.gen() : p;
  }
  const ln = [...LINES, ...EARLINES].find(x => x.id === save.piece);
  if (ln) return ln.gen();
  if (STYLE[save.piece]) return ownSong(save.piece);
  const added = addedSong(save.piece);
  if (added) return added;
  const r = reader();
  if (r) return drill(r);
  return turn(save.piece === '?' ? any(SC1) : ALL.find(s => s.id === save.piece) || ALL[0]);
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
export const byId = id => (STYLE[id] ? ownSong(id) : ALL.find(x => x.id === id) || addedSong(id));
export const short = p => p.t.split(',')[0].split(' (')[0];

// what kind of step a part of a lesson is, for its sign on home: Scale, Chords, Drill or Read. One that names none is a tune.
export const kind = p => p.kind || 'Tune';

// The songbook: every tune, with its name without what it is for, where no other one has the same name.
const BOOK = [
    {id: 'own', t: 'Your song'},
    ...SONGS,
    ...TUNES.filter(p => !p.loop && /[bc]$/.test(p.id)),
    ...BOOKINGS,
    ...DUETS,
  ],
  name = p => p.t.split(',')[0];
export const SONGBOOK = BOOK.map(p => ({
  id: p.id,
  t: BOOK.filter(x => name(x) === name(p)).length > 1 ? p.t : name(p),
}));
// Can save.piece be this? One that is gone can not.
export const isPiece = id =>
  id === '?' ||
  !!STYLE[id] ||
  !!addedSong(id) ||
  [...LESSONS, ...ALL, ...LINES, ...EARLINES, ...READ].some(p => p.id === id);
