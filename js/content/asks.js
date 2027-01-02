// What a tune asks of who plays it, as far as the page shows it: its key, its time, how long its notes are, the hands, the pedal. The songbook shows a new tune once the lessons had all of it (screens/rehearse.js).

import {barLen, barNo, left} from '../music.js';
import {BOOKINGS} from './bookings.js';
import {LESSONS, allOf} from './lessons.js';
import {byId, short} from './pieces.js';
import {VENUE} from './venues.js';

const near = (a, b) => Math.abs(a - b) < 0.02;
const LENGTHS = [
  [0.25, 'sixteenths'],
  [0.5, 'eighths'],
  [0.75, 'dotted eighths'],
  [1, 'quarters'],
  [1.5, 'dotted quarters'],
  [2, 'halves'],
  [3, 'dotted halves'],
  [4, 'wholes'],
];
// In words, as a test says them. Any other length is one tied to another, or a third of a beat.
const length = beats =>
  LENGTHS.find(([x]) => near(beats, x))?.[1] ||
  (near((beats * 4) % 1, 0) || near((beats * 4) % 1, 1) ? 'ties' : 'triplets');
export function asks(p) {
  const all = new Set([`key ${p.k || 0}`]),
    hands = new Set();
  for (const e of p.ev) {
    const b = barNo(p, e.p);
    all.add(`time ${barLen(p, b) / p.q}${p.big ? ' in ' + p.big : ''}`);
    for (const n of e.n) {
      all.add(length((n.len ?? e.d) / p.q));
      hands.add(left(p, n) ? 'left' : 'right');
    }
  }
  all.add(hands.size > 1 ? 'both hands' : `${[...hands][0]} hand`);
  for (const [, k] of p.keyAt || []) all.add(`key ${k}`);
  if (p.pedal) all.add('pedal');
  if (p.swing) all.add('swing');
  return all;
}
// the place of the first lesson with each of these
let first;
function firsts() {
  first = new Map();
  LESSONS.forEach((l, i) =>
    l.parts.filter(p => p.ev).forEach(p => asks(p).forEach(x => first.has(x) || first.set(x, i))),
  );
  return first;
}
// the lesson, by its place, that has taught the last thing a tune asks for. Infinity when none ever does
const askedAt = p => Math.max(...[...asks(p)].map(x => (first || firsts()).get(x) ?? Infinity));

// The songbook shows no grade, so the new songs stand in the order of the lessons: this is the place of the one that teaches the song.
// One that no lesson has goes by the venue whose gig it is in, a booking by its level (bookings.js), and any other by the lesson in AFTER, or the one with the tune of its name. It is never before all it asks for was taught.
const AFTER = {
  star: 'L4b', // six notes, so the hand moves: the C scale
  L2b: 'L3b', // the dot
  L11b: 'shenandoah', // in D major, right hand alone
  joyLeft: 'walkC', // the scale in the left hand
  joyD: 'shenandoah',
  minuet: 'L7b', // up to the high G
};
export function taughtAt(id) {
  if (id === 'riff') return LESSONS.findIndex(l => l.id === VENUE[0].ids.at(-1)); // also before you have one: it has only what the garage taught
  const lessonWith = f => LESSONS.find(l => allOf(l).some(f))?.id,
    own = lessonWith(p => p.id === id),
    venue = VENUE.find(v => v.gig.includes(id) || v.own === id),
    job = BOOKINGS.find(p => p.id === id),
    at =
      own ||
      LESSONS.findLast(l => l.parts.some(p => p.whole === id))?.id || // its last layer
      venue?.ids.at(-1) || // known by the last lesson of the set
      (job
        ? job.level < 3
          ? VENUE[job.level].ids.at(-1) // level 1 ends with the second venue, level 2 with the third
          : VENUE[job.opens - 1].ids.at(-1) // level 3 is all the rest, so by where your career must be
        : AFTER[id]
          ? lessonWith(p => p.id === AFTER[id])
          : lessonWith(p => p.t && short(p) === short(byId(id)))),
    place = LESSONS.findIndex(l => l.id === at);
  if (place < 0) return Infinity; // one with no place at all is never new to you
  return own || venue?.own === id ? place : Math.max(place, askedAt(byId(id)));
}
