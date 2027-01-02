// Every piece in the game, and how to find one.

import {flow, save} from '../state.js';
import {layout, pass, top} from '../music.js';
import {addedSong, cut} from './added.js';
import {BOOKINGS} from './bookings.js';
import {EARLINES} from './ear.js';
import {addFingers} from './fingers.js';
import {fingered} from './findfingers.js';
import {FINALE} from './finale.js';
import {ALL_LAYERS} from './layers.js';
import {MORE} from './more.js';
import {STYLE, own, riffSong} from './own.js';
import {SONGS} from './songs.js';
import {SMALL_SOLOS} from './jazz.js';
import {DUETS} from './duets.js';
import {STYLES} from './pop.js';
import {FACES} from './studio.js';
import {CHS, SC, SC1, SCB, SCL} from './scales.js';
import {turn} from '../play/keys.js';
import {LINES, READ, drill, reader} from './reading.js';
import {LESSONS, allOf, lesson, stepsOf} from './lessons.js';
import {any} from '../util.js';

const TUNES = LESSONS.flatMap(allOf).filter(p => p.id);
const LAST = ALL_LAYERS.filter(p => !SONGS.includes(p) && !TUNES.includes(p)); // those in no lesson. The piece itself is a song
export const ALL = [
  ...SONGS,
  ...SC1,
  ...SC,
  ...SCL,
  ...SCB,
  ...TUNES,
  ...LAST,
  ...MORE.flatMap(x => x.layers),
  ...CHS.flat(),
  FINALE,
  ...BOOKINGS,
  ...DUETS,
  ...SMALL_SOLOS,
  ...FACES.filter(p => !TUNES.includes(p)), // not in the songbook: there they would look like one song three times
  ...STYLES,
];
const set = s => {
  s.h = s.h.split(' ');
  layout(s);
  return s;
};
ALL.forEach(set);
for (const l of LESSONS) l.parts = l.parts.map(p => (typeof p === 'string' ? ALL.find(s => s.id === p) : p));

// The tune of a lesson that is taught in parts first. Until you have played it once, it goes slower (play/modes.js).
for (const p of LESSONS.flatMap(allOf)) if (p.parts) p.taught = true;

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
// your riff, or nothing before you have one
let riff = {};
function myRiff() {
  if (!save.riff) return undefined;
  const now = JSON.stringify(save.riff);
  if (riff.now !== now) {
    const p = set(riffSong(save.riff));
    p.ev.forEach((e, i) => (e.pf = !i || skip(top(e), top(p.ev[i - 1])))); // the hand never moves
    riff = {now, p};
  }
  return riff.p;
}
export const piece = () => {
  const l = lesson();
  if (l) {
    const p = stepsOf(l)[flow.part];
    return p.gen ? p.gen() : p;
  }
  const ln = [...LINES, ...EARLINES].find(x => x.id === save.piece);
  if (ln) return ln.gen();
  if (STYLE[save.piece]) return ownSong(save.piece);
  if (save.piece === 'riff' && save.riff) return myRiff();
  const added = addedSong(save.piece);
  if (added) return added;
  if (hasRoad(save.piece)) return roadSong(save.piece);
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
  D: ['nowell', 'L11b'],
  Am: ['chorale', 'elise'],
  Bm: ['king'],
};
export const byId = id =>
  STYLE[id] ? ownSong(id) : id === 'riff' ? myRiff() : ALL.find(x => x.id === id) || addedSong(id);
export const short = p => p.t.split(',')[0].split(' (')[0];

// what kind of step a part of a lesson is, for its sign on home: Scale, Chords, Drill, Read, or Layer (layers.js). One that names none is a tune, or made to be read (reading.js).
export const kind = p => p.kind || (p.read ? 'Read' : 'Tune');

// The songbook: every tune, with its name without what it is for, where no other one has the same name. half: the first half of a tune that the same lesson has whole, so it is not there.
const BOOK = [
    {id: 'own', t: 'Your song'},
    {id: 'riff', t: 'Your riff'},
    ...SONGS,
    ...TUNES.filter(p => !p.loop && !p.kind && !p.half),
    ...MORE.map(x => x.layers.at(-1)), // shown once its last layer is done: inBook() in play/progress.js
    ...BOOKINGS,
    ...DUETS,
  ],
  name = p => p.t.split(',')[0];
export const SONGBOOK = BOOK.map(p => ({
  id: p.id,
  t: BOOK.filter(x => name(x) === name(p)).length > 1 ? p.t : name(p),
}));
// The songs of the songbook that no lesson teaches. Each has a small road like a song you added (path.js). Those taught in parts already have them in the rehearsal, and the parts of a duet are lessons.
const INLESSONS = LESSONS.flatMap(allOf);
const ROADS = new Set(
  BOOK.filter(p => !['own', 'riff'].includes(p.id) && !p.taught && !INLESSONS.includes(p) && !DUETS.includes(p)).map(
    p => p.id,
  ),
);
export const hasRoad = id => ROADS.has(id);
// Such a song as its road has it: a finger for every note, its parts, and slower until you know it. A gig and a booking have the song itself, at its printed speed.
const roadSongs = {};
export function roadSong(id) {
  if (!roadSongs[id]) {
    const p = fingered(byId(id));
    roadSongs[id] = {...p, road: true, taught: true, parts: p.parts || cut(p)};
  }
  return roadSongs[id];
}
// Its name on a page of its own: the longer one of the songbook where another tune has the same short name, as "Mary Had a Little Lamb, left hand".
export const fullName = p =>
  (BOOK.some(x => x.id !== p.id && !x.grown && short(x) === short(p)) && SONGBOOK.find(x => x.id === p.id)?.t) ||
  short(p);
// Can save.piece be this? One that is gone can not.
export const isPiece = id =>
  id === '?' ||
  !!STYLE[id] ||
  (id === 'riff' && !!save.riff) ||
  !!addedSong(id) ||
  [...LESSONS, ...ALL, ...LINES, ...EARLINES, ...READ].some(p => p.id === id);
