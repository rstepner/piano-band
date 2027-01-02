// The big piece of a place (big in venues.js), in layers. You play all of it in a simple form first, and then add detail, a layer at a time.
// The studio has the only one so far, Bach's Prelude in C (songs.js): first plain chords. A layer is made from the printed notes of the piece: a bar as chords, rolled, or as printed, with the same hands and fingers.
//
// Most are steps of a lesson, after its tune (studio.js). The last ones come when the lessons are over, at the stop of the piece on the road (rehearseBig() in play/rehearsal.js).
// It is played as a part of a tune is (play/teach.js):
// the hand shows it, then you play it. joined: you know all of it, so it goes in time at once, and no hand shows it.
// whole: the piece it is a layer of. They have one speed (wholeId() in play/modes.js).
// Progress goes by the id, so an id stays with its layer.

import {addFingers, chord} from './fingers.js';
import {SONGS} from './songs.js';
import {solo} from './tune.js';

// The layers of piece p, also of one that no place has (more.js). by: who wrote it. name: which part of the piece. bars: in the order they come. how(b): the notes of bar b. what: what you do. why: what it is good for
export const layersOf = (p, by) => (id, name, bars, how, what, why, more) => ({
  id,
  kind: 'Layer',
  t: `${by}: ${name[0].toLowerCase()}${name.slice(1)}`,
  part: name,
  whole: p.id,
  taught: true,
  bar: p.bar,
  q: p.q,
  pick: 0,
  bpm: p.bpm,
  allF: true,
  hand: {keys: {}, text: what},
  why,
  h: bars.flatMap(b => p.h.split(' ').slice(perBar(p) * (b - 1), perBar(p) * b)).join(' '),
  ev: bars.flatMap(how),
  ...more,
});
const perBar = p => p.bar / (p.hb || p.bar); // chords of the band in a bar

// ---------- Bach, Prelude in C ----------
const PRELUDE = SONGS.find(p => p.id === 'prelude'),
  NOTES = 16; // in a bar
addFingers(PRELUDE);

// a bar of it, counted from 1
const notes = b => PRELUDE.ev.slice(NOTES * (b - 1), NOTES * b);
const copy = (e, d = e.d) => ({...e, d, pl: true, n: e.n.map(n => ({...n}))}); // pl: with the fingers of the left hand
const printed = b => notes(b).map(e => copy(e));
// two notes to a beat: the first half of the bar fills it all
const rolled = b =>
  notes(b)
    .slice(0, NOTES / 2)
    .map(e => copy(e, 0.5));
// two chords, as the notes of the bar come twice: the two low notes in the left hand, the three over them in the right
const chords = b =>
  [1, 2].map(() => {
    const n = notes(b)
        .slice(0, 5)
        .flatMap(e => copy(e).n),
      f = [...chord(n.slice(0, 2), true), ...chord(n.slice(2), false)];
    n.forEach((x, i) => (x.finger = f[i]));
    return {n, d: 2, pf: true, pl: true};
  });

const layer = layersOf(PRELUDE, 'Bach');
const TWO = 'Two notes in the left hand and three in the right, all at once.',
  AS_PRINTED = 'Two notes in the left hand, then three in the right, two times.',
  EYES = 'Straight from the page, in time with the band.',
  JOINED = {joined: true};
const turns = (a, b, why) =>
  layer(`preTurn${a}${b}`, `Bars ${a} and ${b} in turn`, [a, b, a, b], printed, EYES, why, JOINED);

// Gounod wrote his Ave Maria over the Prelude. He plays its first four bars alone and then starts again with bar 1, so his bars 5 to 15 stand over bars 1 to 11 here.
// ftp/GounodC/AveMaria-PianoViolin/AveMaria-PianoViolin.ly (Heugel, 1856) bars 5-15, the violin, for the flute. The D that leads on after them is left out.
const GOUNOD = `E5:4 F5:4 G5:3 D5 E5:3 r A5:2.5 A4:.5 B4:.5 C5:.5 D5:1.75 E5:.25 D5 r
  G5:2.5 G4:.5 A4:.5 B4:.5 C5:1.75 D5:.25 C5 r C6:2.5 C5:.5 D5:.5 E5:.5 F#5:1.5 E5:.5 D5 A4 B4:2.5 r:1.5`;

// in the lessons
const TAUGHT = [
  layer(
    'preChords',
    'Bars 1 to 4 as chords',
    [1, 2, 3, 4],
    chords,
    `The left hand reaches up to E, on the second short line over its staff. ${TWO}`,
    "Bach's Prelude has one chord in each bar. Here are the first four, before he breaks them.",
  ),
  layer(
    'preTune',
    'All the chords, with a tune',
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    chords,
    'Finger 5 of the right hand goes up to A, on a short line over the staff. The flute has a tune by Gounod over your chords.',
    'You play the whole first part, in its simplest form. Later you break the same chords.',
    {solo: solo(GOUNOD)},
  ),
  layer(
    'preRolled',
    'Bars 1 to 4 note by note',
    [1, 2, 3, 4],
    rolled,
    'Each chord from the bottom up, two notes to a beat. The top three come again.',
    'The same chords, one note at a time. The order is the one Bach wrote, only slower.',
  ),
  layer(
    'preBar',
    'Bar 1 as printed',
    [1, 1, 1],
    printed,
    AS_PRINTED,
    'The shape you know, now four notes to a beat. The same bar comes three times.',
  ),
  turns(1, 2, 'Two bars that take turns are harder than one, and stay with you longer.'),
  turns(2, 3, 'Bar 2 is not new any more. Only bar 3 is.'),
  turns(3, 4, 'Bar 4 is the same as bar 1. So these are all four.'),
  layer(
    'prePage',
    'Bars 1 to 4 from the page',
    [1, 2, 3, 4],
    printed,
    EYES,
    'No hand shows you the way now. Keep your eyes on the page.',
    JOINED,
  ),
  layer(
    'preChords5',
    'Bars 5 to 8 as chords',
    [5, 6, 7, 8],
    chords,
    TWO,
    'You know them from under the flute. The right hand goes up to the high A, and F sharp comes in.',
  ),
  layer('preBars5', 'Bars 5 to 8 as printed', [5, 6, 7, 8], printed, AS_PRINTED, 'The chords you just played, broken.'),
];
// after the lessons. The last one is the piece itself, from the page
const LAST = [
  layer(
    'preChords9',
    'Bars 9 to 11 as chords',
    [9, 10, 11],
    chords,
    TWO,
    'The left hand goes down to A, D and G. In bar 10 it is wide: fingers 5 and 1.',
  ),
  layer('preBars9', 'Bars 9 to 11 as printed', [9, 10, 11], printed, AS_PRINTED, 'The last three shapes, broken.'),
  layer(
    'preWhole',
    'The whole first part',
    PRELUDE.h.split(' ').map((_, i) => i + 1),
    printed,
    EYES,
    'You know every bar of it. Now they come in one go, and end on C.',
    JOINED,
  ),
  PRELUDE,
];

// ---------- all of them ----------
// by the id of the big piece, in the order you meet them. taught: in the lessons. last: after them
export const LAYERS = {[PRELUDE.id]: {taught: TAUGHT, last: LAST}};
export const ALL_LAYERS = Object.values(LAYERS).flatMap(({taught, last}) => [...taught, ...last]);
export const layerOf = id => ALL_LAYERS.find(p => p.id === id);
