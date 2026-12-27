// Your own song: you write it before the world tour (play/write.js), and play it at every gig from then on, in the style of the city.
// save.song: {h: four chords, tune: [[beat, beats, key], ...]}, the tune over eight bars, the four chords twice.
// A style changes only the left hand and the feel. All of them play the eight bars twice, and end on a bar of C.

import {save} from '../state.js';
import {layout, parse} from '../music.js';
import {tune} from './tune.js';

export const BARS = 8,
  END = BARS * 4; // beats of the tune
export const CHORDS = ['C', 'Dm', 'Em', 'F', 'G', 'Am'];

// the chords as in lesson 6, close together: little finger, middle, thumb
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
    left: c => (([a, b, d]) => `${a}+${b} ${a}+${d} ${a}+${b} ${a}+${d} `)(OPEN[c]),
    text: 'Left hand: the shuffle of lesson 24. The little finger stays, finger 2 and the thumb take turns.',
  },
  'own-pop': {
    name: 'pop style',
    bpm: 92,
    left: c => (([a, b, , d]) => `${a} ${b} ${d}:2 `)(OPEN[c]),
    text: 'Left hand: little finger, finger 2, thumb, as in lesson 27.',
  },
  'own-classical': {
    name: 'classical style',
    bpm: 72,
    left: c => (([a, b, d]) => `${a}:.5 ${d}:.5 ${b}:.5 ${d}:.5 `.repeat(2))(CLOSE[c]),
    text: 'Left hand: low, high, middle, high, as Mozart did in lesson 14.',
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
export const mySong = () => save.song || FIRST;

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
// The page while you write it: eight bars with the chord names, and what there is of the tune. The rest of it is rests.
export function draft({h, tune: notes}) {
  const p = {id: 'draft', bar: 4, q: 1, pick: 0, sym: true, h: [...h, ...h], ev: parse(written(notes, END), 1)};
  layout(p);
  return p;
}

// A tune the game makes up over the four chords, to start from: mostly notes of the chord, by step where it can, and a long note at the end of every second bar.
const any = a => a[Math.floor(Math.random() * a.length)];
const PITCH = {C: [0, 4, 7], Dm: [2, 5, 9], Em: [4, 7, 11], F: [5, 9, 0], G: [7, 11, 2], Am: [9, 0, 4]};
export function idea(h) {
  const beats = [
      any([
        [1, 1, 2],
        [1.5, 0.5, 2],
        [1, 1, 1, 1],
      ]),
      any([[2, 2], [3, 1], [4]]),
    ],
    white = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76],
    out = [];
  let now = any([64, 67, 72]);
  for (let b = 0; b < BARS; b++) {
    let at = b * 4;
    for (const d of b === BARS - 1 ? [4] : beats[b % 2]) {
      const strong = at % 2 === 0,
        near = white.filter(m => m !== now && Math.abs(m - now) <= (strong ? 5 : 2)),
        fit = near.filter(m => PITCH[h[b % 4]].includes(m % 12));
      now = any(strong && fit.length ? fit : near);
      out.push([at, d, now]);
      at += d;
    }
  }
  return out;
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
