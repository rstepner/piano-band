// What the ramps, the walls and the signs of the lanes ask for, out of the key of the run (key.js) and how far the player is in it. Nothing here touches the page.
// The scale comes for the hand whose turn it is, as in the rehearsal, and the chords as the rehearsal has them for that key (js/content/scales.js). Notes, shapes and fingers are the same there.
// f: the finger of a note. lf: the one of the left hand, where both hands play it.

import {CLOSE, LEFT, RIGHT, SHAPES} from '../content/scales.js';
import {inHand, note, pass} from '../music.js';
import {faded, turn} from '../play/keys.js';
import {up} from './key.js';
import {holds, pick, same} from './road.js';

// The same notes some octaves higher or lower, so that the lowest is the first one from this step on. Any octave counts, so it is the one that is easy to read.
const moved = (n, by) => ({...n, ...note(n.s + (Math.floor(n.step / 7) + by))});
const far = (low, notes) => Math.floor((low + 6 - Math.min(...notes.map(n => n.step))) / 7);
const from = (low, notes) => notes.map(n => moved(n, far(low, notes)));
const TREBLE = 27, // B3: one short line under the staff
  BASS = 16; // E2: the same in the bass clef

// ---------- the scale ----------
// The ramps of a run, one after another: the notes of the scale from which to which, counted from 0 up to its top note, 7, and back down to 14.
const LADDER = [
  [0, 4, 'the first five notes'],
  [0, 7, 'up'],
  [7, 14, 'down'],
  [0, 14, 'up and down'],
];
export const RUNGS = LADDER.length;
// Notes of the scale in a row, as a sign has them. few: finger numbers only at the first one and where the hand moves.
function stretch(key, a, b, few) {
  const p = turn(key),
    low = p.side === 'l',
    ev = p.ev.map(e => e.n.at(-1)),
    by = far(low ? BASS : TREBLE, ev),
    fingers = lh => {
      const hand = p.ev.map(e => inHand(e, lh));
      return hand[0] && hand.slice(a, b + 1).map((e, i) => (!few || !i || pass(hand, a + i) ? e.f : ''));
    };
  return {
    notes: ev.slice(a, b + 1).map(n => moved({s: n.s, step: n.step}, by)),
    ids: Array.from({length: b - a + 1}, (_, i) => a + i),
    ...{low, k: key.k, row: true, side: p.side},
    // the numbers over the notes and under them
    ...(p.side === 'l' ? {under: fingers(true)} : {over: fingers(false), under: fingers(true)}),
  };
}
export const HANDS = {r: 'right hand', l: 'left hand', b: 'both hands'};
export const sideOf = key => turn(key).side;
// a key in words: G major, A minor
export const nameOf = key => key.t.split(',')[0].replace(' harmonic', '');
// What a ramp asks for. rung: how many of the ladder are done. alone: it is without the band, as the third one is and every second one after it. first: no ramp of this run is done yet, so the band plays.
const ALONE = 2; // so many ramps come before the first one without the band
export function ramp(key, rung, first) {
  const [a, b, what] = LADDER[Math.min(rung, RUNGS - 1)],
    alone = !first && rung >= ALONE && (rung - ALONE) % 2 === 0;
  return {
    ...stretch(key, a, b, faded(turn(key))),
    alone,
    head: `${nameOf(key)}, ${HANDS[sideOf(key)]}, ${what}${alone ? ', without the band' : ''}`,
  };
}
// Pieces of the scale for the lanes, so many notes each: all there are, up and down. moves: the hand moves in it.
export function pieces(key, many) {
  const starts = [...Array(9 - many).keys()];
  return [...starts, ...starts.map(a => a + 7)].map(a => {
    const s = stretch(key, a, a + many - 1, true);
    return {...s, moves: (s.over || s.under).slice(1).some(Boolean)};
  });
}

// Five notes in a row of the scale, to read. The first two times of a run they go up from the key note, later from any step of it, up or down.
export function five(key, time, rnd) {
  const scale = up(key),
    first = time < 2 ? 0 : Math.floor(rnd() * 7),
    notes = from(
      TREBLE,
      Array.from({length: 5}, (_, i) => place(scale, first + i)),
    );
  return time >= 2 && rnd() < 0.5 ? notes.reverse() : notes;
}
// the note at a place of the scale, counted from 0. Below 0 and from 7 on it is in the next octave
const place = (scale, d) => {
  const n = scale[(d + 7) % 7];
  return note(n.s + (Math.floor(n.step / 7) + Math.floor(d / 7)));
};

// ---------- the chords ----------
// How a wall takes its chord. A wall has to be right in time, so it asks for what the player has done steadily: the level of the chords is one ahead of that (STEPS in js/content/scales.js).
// block: all at once. row: note by note. shape: the lowest note printed is the lowest you play. both: the key note of the chord for the left hand, and the chord above it.
const WAYS = ['block', 'block', 'row', 'shape', 'both', 'both'],
  LEFTS = 2, // up to this level the left hand plays alone, then the right one
  SEVENTH = 5, // from this level on chord 5 has its seventh. The left hand has its key note, so the right one still has three notes
  NUMBER = {I: 1, IV: 4, V: 5},
  // The three places where the hand can stay close over chords 1, 4 and 5: the shape of each. The first is the one of the rehearsal.
  PLACES = [
    CLOSE,
    [
      ['I', 1],
      ['IV', 0],
      ['V', 2],
    ],
    [
      ['I', 2],
      ['IV', 1],
      ['V', 0],
    ],
  ],
  // chord 5 with its seventh and without its key note, in each of these places
  SEVENTHS = [
    [-1, 1, 3],
    [1, 3, 6],
    [3, 6, 8],
  ];
// a chord in one of its shapes: {id, num, name, notes}, the lowest note first
function chord(key, [c, inv], lh, seven) {
  const scale = up(key),
    places = seven === undefined ? SHAPES[c][inv] : SEVENTHS[seven],
    fingers = seven === undefined ? (lh ? LEFT : RIGHT)[inv] : RIGHT[seven],
    root = scale[{I: 0, IV: 3, V: 4}[c]],
    minor = key.of.endsWith('m') && c !== 'V';
  return {
    id: c + (seven === undefined ? inv : `7${seven}`),
    num: NUMBER[c],
    name: root.s + (minor ? 'm' : '') + (seven === undefined ? '' : '7'),
    root,
    notes: places.map((d, i) => ({...place(scale, d), f: +fingers[i]})),
  };
}
// How the chords of a key are played now, in words
export const wayOf = level =>
  ['left hand', 'left hand', 'left hand, note by note', 'right hand', 'both hands', 'both hands, with a seventh'][
    level
  ];

// The changes: chord 1, 4, 5 and 1, close to each other. {way, low, chords}. In both hands the first note of a chord is the one of the left hand.
// time: how many sets of them came before. The right hand has two sets in each of its places, so the second one can be by heart.
// names: the chords of a tune (walltune.js), which come in place of 1, 4, 5 and 1, played the same way.
export function changes(key, level, time, names) {
  const way = WAYS[level],
    lh = level <= LEFTS,
    at = lh ? 0 : Math.floor(time / 2) % 3,
    three = PLACES[at].map(c => chord(key, c, lh, c[0] === 'V' && level >= SEVENTH ? at : undefined)),
    low = lh ? BASS : TREBLE,
    by = far(low, three.flatMap(c => c.notes)); // prettier-ignore
  const all = three.map(({root, ...c}) => {
    const notes = c.notes.map(n => moved(n, by));
    return {...c, way, ids: [c.id], notes: way === 'both' ? [...from(BASS, [root]), ...notes] : notes};
  });
  // a tune may write chord 5 without the seventh that the level gives it
  const plain = s => s.replace(/7$/, ''),
    row = names ? names.map(s => all.find(c => plain(c.name) === plain(s))) : [...all, all[0]];
  return {way, low: lh, chords: row.map(c => ({...c}))};
}
// Chords 1, 4 and 5 note by note, for the three lanes: each in a shape of its own, so that no two begin with the same key. not(n): may none begin with this note?
export function broken(key, level, rnd, not) {
  const lh = level <= LEFTS,
    all = [0, 1, 2].flatMap(a => [0, 1, 2].flatMap(b => [0, 1, 2].map(c => [a, b, c]))),
    sets = all
      .map(invs => ['I', 'IV', 'V'].map((c, i) => chord(key, [c, invs[i]], lh)))
      .filter(set => set.every((c, i) => !not(c.notes[0]) && set.every((d, j) => i === j || !same(c.notes[0].m, d.notes[0].m)))), // prettier-ignore
    left = [...pick(rnd, sets)];
  return [0, 1, 2].map(() => {
    const [{id, num, name, notes}] = left.splice(Math.floor(rnd() * left.length), 1),
      fingers = notes.map(n => n.f);
    return {
      ...{
        notes: from(lh ? BASS : TREBLE, notes),
        ids: notes.map(() => id),
        low: lh,
        k: key.k,
        num,
        chord: name,
        row: true,
      },
      ...(lh ? {under: fingers} : {over: fingers}),
    };
  });
}
// Do these keys play it, all together? A key that is not in the chord may be a slip, so it does not count as the lowest one.
export function struck(keys, {way, notes}) {
  const low = Math.min(...keys.filter(k => notes.some(n => same(k, n.m)))),
    right = same(low, notes[0].m);
  if (way === 'both')
    return (
      right &&
      holds(
        keys.filter(k => k !== low),
        notes.slice(1),
      )
    );
  return holds(keys, notes) && (way !== 'shape' || right);
}
