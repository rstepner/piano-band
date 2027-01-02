// Your own song: you write it before the world tour (play/write.js), and play it at every gig from then on, in the style of the city.
// You pick two bars at a time, chords and tune, from three cards that fit what you have (choices). You can also play a tune of your own over the chords.
// save.song: {h: four chords, tune: [[beat, beats, key], ...]}, the tune over eight bars, the four chords twice.
// Your riff is smaller and comes first, after the garage: two bars for the right hand (riffs, riffSong). save.riff has it in the same shape, with two chords. After the open mic it gets two bars more and a left hand, with four chords, and your own song begins with it.
// A style changes only the left hand and the feel. All of them play the eight bars twice, and end on a bar of C.

import {save} from '../state.js';
import {layout, parse} from '../music.js';
import {tune} from './tune.js';
import {any} from '../util.js';

export const BARS = 8,
  END = BARS * 4; // beats of the tune

// the chords as in L6a, close together: little finger, middle, thumb
const CLOSE = {
  C: ['C3', 'E3', 'G3'],
  Dm: ['D3', 'F3', 'A3'],
  Em: ['E3', 'G3', 'B3'],
  F: ['C3', 'F3', 'A3'],
  G: ['B2', 'D3', 'G3'],
  Am: ['C3', 'E3', 'A3'],
};
export const chordNotes = ch => CLOSE[ch];
export const wideNotes = ch => OPEN[ch];
// the low note, the fifth, the sixth and the octave over it
const OPEN = {
  C: ['C3', 'G3', 'A3', 'C4'],
  Dm: ['D3', 'A3', 'B3', 'D4'],
  Em: ['E2', 'B2', 'C3', 'E3'],
  F: ['F2', 'C3', 'D3', 'F3'],
  G: ['G2', 'D3', 'E3', 'G3'],
  Am: ['A2', 'E3', 'F3', 'A3'],
};
const HAND = {48: 5, 52: 3, 55: 1};

// what the left hand plays in one bar of chord c. again: the second time round
const block = c => `${CLOSE[c].join('+')}:4 `,
  rock = c => (([a, b, d]) => `${a} ${b} ${d} ${b} `)(CLOSE[c]);
export const STYLE = {
  own: {
    name: '',
    bpm: 84,
    left: (c, again) => (again ? rock : block)(c),
    text: 'The left hand has the four chords. The second time it rocks them.',
  },
  'own-jazz': {
    name: 'jazz style',
    bpm: 96,
    swing: true,
    groove: 'shuffle',
    left: c => (([a, b, d]) => `${a}+${b} ${a}+${d} ${a}+${b} ${a}+${d} `)(OPEN[c]),
    text: 'Left hand: the shuffle of When the Saints. The little finger stays, finger 2 and the thumb take turns.',
  },
  'own-pop': {
    name: 'pop style',
    bpm: 92,
    groove: 'pop',
    left: c => (([a, b, , d]) => `${a} ${b} ${d}:2 `)(OPEN[c]),
    text: 'Left hand: little finger, finger 2, thumb, as in the Canon in pop style.',
  },
  'own-classical': {
    name: 'classical style',
    bpm: 72,
    left: c => (([a, b, d]) => `${a}:.5 ${d}:.5 ${b}:.5 ${d}:.5 `.repeat(2))(CLOSE[c]),
    text: 'Left hand: low, high, middle, high, as in the Mozart Sonata.',
  },
  'own-hall': {
    name: 'half by heart',
    bpm: 80,
    left: (c, again) => (again ? rock : block)(c),
    heart: Array.from({length: BARS}, (_, b) => BARS + b),
    text: 'The first time you read it. The second time the page is empty, and you play it by heart.',
  },
};

const NAME = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'],
  nameOf = m => NAME[m % 12] + (Math.floor(m / 12) - 1);
// one line of notes and rests, over n beats
export function written(notes, n) {
  let at = 0,
    out = '';
  for (const [p, d, m] of notes) {
    if (p > at) out += `r:${p - at} `;
    out += `${nameOf(m)}:${d} `;
    at = p + d;
  }
  return out + (at < n ? `r:${n - at} ` : '');
}

// Until you have written one, there is this one, for the pictures and the tests.
const FIRST = {
  h: ['C', 'Am', 'F', 'G'],
  tune: [64, 67, 69, 72, 69, 67, 65, 64, 62, 64, 67, 72, 71, 69, 67, 62].map((m, i) => [i * 2, 2, m]),
};
const mySong = () => save.song || FIRST;

// The song in a style, by its id in STYLE.
export function own(id, song = mySong()) {
  const {name, left, text, ...how} = STYLE[id],
    bars = [...song.h, ...song.h],
    line = written(song.tune, END),
    last = song.tune.at(-1)[2],
    home = [60, 64, 67, 72, 76, 79].reduce((a, b) => (Math.abs(b - last) < Math.abs(a - last) ? b : a)); // the note of C nearest to your last one
  return tune({
    ...how,
    id,
    t: 'Your song' + (name && ', ' + name),
    bar: 4,
    sym: true,
    hand: {keys: HAND, text},
    h: [...bars, ...bars, 'C'].join(' '),
    left: [0, 1].map(again => bars.map(c => left(c, again)).join('')).join('') + block('C'),
    right: line + line + `${nameOf(home)}:4`,
  });
}
// h: the chord of each bar. notes: as in save.song. What is missing of the n beats is rests.
// sym: with the names of the chords.
function page(h, notes, n, sym = true) {
  const p = {id: 'draft', bar: 4, q: 1, pick: 0, sym, h, ev: parse(written(notes, n), 1)};
  layout(p);
  return p;
}
// The page while you write it: eight bars with the chord names, and what there is of the tune.
export const draft = ({h, tune: notes}) => page([...h, ...h], notes, END);
// and one card of pick k
export const cardPage = ({h, tune: notes}, k, sym) =>
  page(
    h,
    notes.map(([p, d, m]) => [p - 8 * k, d, m]),
    8,
    sym,
  );

// The song is written in picks of two bars, each one of three cards. Picks 3 and 4 have the chords of 1 and 2 again, so only their tune is new.
export const PICKS = END / 8;
// the chords of bars 1 and 2, and what may follow each in bars 3 and 4
const GOES = {
  'C Am': ['F G', 'Dm G', 'Em F'],
  'C G': ['Am F', 'Am Em', 'F G'],
  'Am F': ['C G', 'Dm G', 'G C'],
  'C F': ['G C', 'Am G', 'Dm G'], // only a riff begins with these
};
const FIRSTS = ['C Am', 'C G', 'Am F']; // the three cards of the first pick
// the rhythm of the first bar, another one on each card, and of the second, which comes to rest
const MOVES = [
    [1, 1, 2],
    [1.5, 0.5, 2],
    [1, 1, 1, 1],
  ],
  LANDS = [[2, 2], [3, 1], [4]];
const PITCH = {C: [0, 4, 7], Dm: [2, 5, 9], Em: [4, 7, 11], F: [5, 9, 0], G: [7, 11, 2], Am: [9, 0, 4]},
  WHITE = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81],
  HIGH = 76; // no higher than this, unless the tune is up there already: one you played may be
const mixed = list =>
  list
    .map(x => [Math.random(), x])
    .sort(([a], [b]) => a - b)
    .map(([, x]) => x);
// Two bars of tune over the chords two, from beat from on, coming from the note now: notes of the chord on the strong beats, steps between them.
// The notes of a chord are never more than 5 half steps apart, so there is always one near enough.
// to: the note that comes after them, if there is one. They end at most 5 half steps from it, or as near as they can: a tune you played may leap further.
// keys: those it may use, lands: the rhythms for the second bar.
function twoBars(two, from, now, first, to, {keys = WHITE, lands = LANDS} = {}) {
  let best,
    least = Infinity;
  // one note after the other, by chance. A way that ends too far off is gone back on.
  const walk = (steps, out, now) => {
    if (out.length === steps.length) {
      const off = to === undefined ? 0 : Math.abs(now - to);
      if (off < least) [least, best] = [off, out];
      return off <= 5;
    }
    const [at, d, ch] = steps[out.length],
      strong = at % 2 === 0;
    return mixed(
      keys.filter(
        m =>
          m !== now &&
          m <= Math.max(HIGH, now) &&
          Math.abs(m - now) <= (strong ? 5 : 2) &&
          (!strong || PITCH[ch].includes(m % 12)),
      ),
    ).some(m => walk(steps, [...out, [at, d, m]], m));
  };
  (from + 8 === END ? [[4]] : mixed(lands)).some(land => {
    const steps = [first, land].flatMap((bar, b) => {
      let at = from + b * 4;
      return bar.map(d => [(at += d) - d, d, two[b]]);
    });
    return walk(steps, [], now);
  });
  return best;
}
// the three cards of pick k, for the song as far as it is: {h: its two chords, tune: its notes}
// change: the pick is written already. Its chords stay, as other bars have them too, and its tune fits what comes after.
export function choices({h, tune: notes}, k, {change = false} = {}) {
  const last = notes.filter(([p]) => p < 8 * k).at(-1)?.[2] ?? any([64, 67, 72]),
    to = notes.find(([p]) => p >= 8 * k + 8)?.[2],
    pairs =
      k === 0 && !change
        ? FIRSTS
        : k === 1 && !change
          ? GOES[h.join(' ')] || GOES['C Am'] // a song from before may begin with any two
          : Array(3).fill(h.slice(2 * (k % 2), 2 * (k % 2) + 2).join(' '));
  return pairs.map((pair, i) => {
    const two = pair.split(' ');
    return {h: two, tune: twoBars(two, 8 * k, last, MOVES[i], to)};
  });
}

// ---------- your riff ----------
// Two bars you pick the day after the garage gig, out of what the garage taught: five keys, and no rhythm that comes later. The player has no chords yet, so they are not printed, and the band plays them.
// The day after the open mic gig you pick two more, with the same keys and rhythms, and your left hand has the chords: only the three that the open mic taught.
const FIVE = [60, 62, 64, 65, 67],
  RIFFS = [
    ['C G', [1, 1, 2]],
    ['C F', [1, 1, 1, 1]],
    ['C G', [0.5, 0.5, 1, 2]],
  ], // of each card the chords, and the rhythm of its first bar
  RESTS = [[2, 2], [4]], // the second bar
  RIFFGOES = {
    'C G': ['F G', 'F C', 'G C'],
    'C F': ['G C', 'C G', 'F C'],
  }; // the chords of bars 3 and 4, as in GOES
// its three cards. riff: the two bars you have, when you pick the next two
export const riffs = riff =>
  RIFFS.map(([pair, first], i) => {
    const two = (riff ? RIFFGOES[riff.h.join(' ')][i] : pair).split(' '),
      last = riff ? riff.tune.at(-1)[2] : 62; // from D every note of C is near enough to begin on
    return {h: two, tune: twoBars(two, riff ? 8 : 0, last, first, undefined, {keys: FIVE, lands: RESTS})};
  });
// Can it still grow? It has two bars or four.
export const isShort = riff => riff.h.length < 4;
// The riff as a piece: the two bars four times, or the four bars twice, and then C. With four bars the left hand has each chord as a whole note.
export function riffSong(riff) {
  const {h, tune: notes} = riff,
    short = isShort(riff),
    times = 8 / h.length,
    bars = Array(times).fill(h).flat(),
    right = `${written(notes, 4 * h.length).repeat(times)}C4:4`,
    keys = Object.fromEntries(FIVE.map((m, i) => [m, i + 1]));
  return tune({
    id: 'riff',
    t: 'Your riff',
    bar: 4,
    bpm: 84,
    pos: 28,
    hand: short
      ? {keys, text: 'Right hand in C position. Your two bars four times, and then C.'}
      : {
          keys: {...HAND, ...keys},
          text: 'Right hand in C position. The left hand holds each chord. Your four bars twice, and then C.',
        },
    h: [...bars, 'C'].join(' '),
    ...(short ? {x: right} : {sym: true, left: [...bars, 'C'].map(block).join(''), right}),
  });
}

// What you played becomes print. hits: [beat, key], as they came. Every note starts on the nearest half beat and lasts to the next one, but not over a bar line, and with a length one sign can say.
const LONG = [4, 3, 2, 1.5, 1, 0.5];
export function toPrint(hits) {
  const at = new Map();
  for (const [x, m] of hits) {
    const p = Math.round(x * 2) / 2;
    if (p < 0 || p >= END) continue;
    if (!at.has(p) || at.get(p) < m) at.set(p, m); // of two at once, the higher one is the tune
  }
  const list = [...at].sort((a, b) => a[0] - b[0]);
  return list.map(([p, m], i) => {
    const room = Math.min(list[i + 1]?.[0] ?? END, (Math.floor(p / 4) + 1) * 4) - p;
    while (m < 60) m += 12;
    while (m > 81) m -= 12;
    return [p, LONG.find(d => d <= room), m];
  });
}
