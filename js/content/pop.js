// Lessons 26 to 29, the pop city: the four-chord loop, a ballad left hand, waiting chords, changing key.
//
// The tunes are from printed music, their left hands were written for the game. Two stand in for tunes without a printed source
// that could be read: the Canon for Amazing Grace (lesson 28), and Ode to Joy in three keys for Happy Birthday (lesson 29).
// Not used yet: card.shapes, several hand shapes to show in turn (card.keys is the first one).

import {rl} from './reading.js';
import {tune} from './tune.js';

const SRC = 'Written for the game';

// ---------- the four-chord loop ----------
const four = (...chords) => chords.map(c => `${c} `.repeat(4)).join('');
const LOOPC = four('E4+G4+C5', 'D4+G4+B4', 'E4+A4+C5', 'F4+A4+C5'),
  LOOPG = four('D4+G4+B4', 'D4+F#4+A4', 'E4+G4+B4', 'E4+G4+C5'),
  OCTC = 'C3+C4:4 G2+G3:4 A2+A3:4 F2+F3:4 ',
  OCTG = 'G2+G3:4 D2+D3:4 E2+E3:4 C3+C4:4 ';
const JAM = [8, 9, 10, 11, 12, 13, 14, 15]; // twice round with a chord on every beat, twice round for your solo, and a last chord

// ---------- Pachelbel, Canon in D ----------
const CANON = 'ftp/PachelbelJ/CanonInD/CanonInD.ly, bars 9 to 17 (melody)';
const melody =
  'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:1 C#5:1 D5 C#5 D5 D4 C#4 A4 E4 F#4 D4 D5 C#5 B4 C#5 F#4 A4 B4 ' +
  'G4 F#4 E4 G4 F#4 E4 D4 C#5 B4 A4 G4 F#4 E4 G4 F#4 E4 D4:1 r:3';
const roll = 'D2 A2 D3:1 A2 E3 A3:1 B2 F#3 B3:1 F#2 C#3 F#3:1 G2 D3 G3:1 D2 A2 D3:1 G2 D3 G3:1 A2 E3 A3:1 ',
  walk = 'D3+A3 C#3+A3 B2+F#3 A2+F#3 G2+D3 F#2+D3 B2+G3 '.replace(/ /g, ':2 ');

// ---------- Ode to Joy, the first eight bars, on any five keys. one, five: the left-hand chords ----------
const odeR = ([d, r, m, f, s]) => {
  const half = `${m} ${m} ${f} ${s} ${s} ${f} ${m} ${r} ${d} ${d} ${r} ${m} `;
  return half + `${m}:1.5 ${r}:.5 ${r}:2 ` + half + `${r}:1.5 ${d}:.5 ${d}:2 `;
};
const odeL = (one, five) => `${one}:4 `.repeat(3) + `${five}:4 ` + `${one}:4 `.repeat(3) + `${five}:2 ${one}:2 `;

export const POP = [
  {
    id: 'L26',
    t: '26. The four-chord loop',
    nick: 'Four chords',
    card: {
      big: 'Four chords, many songs',
      k: 0, // C, though the last tune of the lesson has a sharp
      chords: ['E4+G4+C5', 'D4+G4+B4', 'E4+A4+C5', 'F4+A4+C5'],
      keys: {64: 1, 67: 2, 72: 5},
      shapes: [
        {64: 1, 67: 2, 72: 5},
        {62: 1, 67: 3, 71: 5},
        {64: 1, 69: 3, 72: 5},
        {65: 1, 69: 3, 72: 5},
      ],
      text: 'Go round and round.',
    },
    parts: [
      tune({
        id: 'L26a',
        kind: 'Chords',
        t: 'Four chords in the right hand',
        src: SRC,
        bar: 4,
        bpm: 70,
        def: 2,
        loop: true,
        hand: {
          keys: {64: 1, 67: 2, 72: 5},
          text: 'Right hand. Thumb on E, finger 2 on G, little finger on C. Then move as little as you can.',
        },
        h: 'C G Am F',
        x: 'E4+G4+C5 E4+G4+C5 D4+G4+B4 D4+G4+B4 E4+A4+C5 E4+A4+C5 F4+A4+C5 F4+A4+C5',
      }),
      rl(1),
      tune({
        id: 'L26b',
        t: 'Four-chord jam in C',
        src: SRC,
        copy: {bars: 2},
        jam: {bars: JAM, notes: 'C D E G A'},
        bar: 4,
        bpm: 88,
        hand: {
          keys: {48: 5, 60: 1, 64: 1, 67: 2, 72: 5},
          text: 'Left hand: little finger and thumb on two Cs. Right hand: one chord on every beat.',
        },
        h: 'C G Am F C G Am F C G Am F C G Am F C',
        left: OCTC.repeat(4) + 'C3+C4:4',
        right: LOOPC.repeat(2) + 'r:4 '.repeat(8) + 'E4+G4+C5:4',
      }),
      tune({
        id: 'L26c',
        t: 'Four-chord jam in G',
        src: SRC,
        copy: {bars: 2},
        jam: {bars: JAM, notes: 'G A B D E'},
        k: 1,
        bar: 4,
        bpm: 88,
        hand: {keys: {43: 5, 55: 1, 62: 1, 67: 3, 71: 5}, text: 'The same loop, starting on G.'},
        h: 'G D Em C G D Em C G D Em C G D Em C G',
        left: OCTG.repeat(4) + 'G2+G3:4',
        right: LOOPG.repeat(2) + 'r:4 '.repeat(8) + 'D4+G4+B4:4',
      }),
    ],
  },

  {
    id: 'L27',
    t: '27. Pop ballad left hand',
    nick: 'Ballad hand',
    card: {big: 'Low, middle, high', keys: {38: 5, 45: 2, 50: 1}, text: 'Little finger, finger 2, thumb.'},
    parts: [
      tune({
        id: 'L27a',
        kind: 'Drill',
        t: 'Rolling left hand',
        src: SRC,
        k: 2,
        bar: 4,
        hb: 2,
        bpm: 60,
        def: 0.5,
        lh: true,
        allF: true,
        loop: true,
        f: '521'.repeat(8),
        hand: {
          keys: {38: 5, 45: 2, 50: 1},
          text: 'Left hand. Little finger on low D, finger 2 on A, thumb on D.',
        },
        h: 'D A Bm F#m G D G A',
        x: roll,
      }),
      rl(3),
      tune({
        id: 'L27b',
        t: 'Canon in D, pop style (Pachelbel)',
        src: CANON,
        copy: {bars: 2},
        k: 2,
        bar: 4,
        hb: 2,
        bpm: 72,
        def: 0.5,
        hand: {
          keys: {38: 5, 45: 2, 50: 1},
          text: 'Left hand: little finger, finger 2, thumb. The right hand starts on the high F sharp.',
        },
        h: 'D A Bm F#m G D G A D A Bm F#m G D G A D D',
        left: roll + roll + 'D2 A2 D3:3',
        right: melody,
      }),
    ],
  },

  {
    id: 'L28',
    t: '28. Waiting chords',
    nick: 'Waiting chords',
    card: {
      big: 'Waiting chords',
      chords: ['D4+G4+A4', 'D4+F#4+A4'],
      keys: {62: 1, 67: 4, 69: 5},
      shapes: [
        {62: 1, 67: 4, 69: 5},
        {62: 1, 66: 3, 69: 5},
        {47: 3, 62: 1, 67: 3, 71: 5},
      ],
      text: 'Finger 4 waits, then finger 3 comes home.',
    },
    parts: [
      tune({
        id: 'L28a',
        kind: 'Chords',
        t: 'Wait, then home',
        src: SRC,
        sym: true,
        k: 2,
        bar: 4,
        hb: 2,
        bpm: 60,
        def: 2,
        loop: true,
        hand: {
          keys: {43: 5, 45: 4, 47: 3, 50: 1, 62: 1, 67: 4, 69: 5},
          text: 'Left hand: one low note at a time. Right hand: D, G and A, then G goes down to F sharp.',
        },
        h: 'Dsus4 D G/B G Asus4 A D D',
        left: 'D3:4 B2 G2 A2:4 D3:4',
        right: 'D4+G4+A4 D4+F#4+A4 D4+G4+B4 D4+G4+B4 D4+E4+A4 C#4+E4+A4 D4+F#4+A4:4',
      }),
      rl(3),
      tune({
        id: 'L28b',
        t: 'Canon in D, richer chords (Pachelbel)',
        src: CANON,
        copy: {bars: 2},
        sym: true,
        k: 2,
        bar: 4,
        hb: 1,
        bpm: 66,
        def: 0.5,
        hand: {keys: {50: 5, 57: 1}, text: 'Left hand on D and A. Then the little finger walks down.'},
        h:
          'D D A/C# A/C# Bm Bm F#m/A F#m/A G G D/F# D/F# G/B G/B A A ' +
          'D D A/C# A/C# Bm Bm F#m/A F#m/A G G D/F# D/F# G/B G/B Asus4 A Dsus4 D D D',
        left: walk + 'A2+E3:2 ' + walk + 'A2+D3:1 A2+C#3:1 D3+G3+A3:1 D3+F#3+A3:3',
        right: melody,
      }),
    ],
  },

  {
    id: 'L29',
    t: '29. Changing key',
    nick: 'New keys',
    card: {
      big: 'Same shape, new place',
      keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
      shapes: [
        {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
        {65: 1, 67: 2, 69: 3, 70: 4, 72: 5},
        {67: 1, 69: 2, 71: 3, 72: 4, 74: 5},
      ],
      text: 'Move your hand. The fingers stay the same.',
    },
    parts: [
      tune({
        id: 'L29a',
        kind: 'Drill',
        t: 'Five fingers in three places',
        src: SRC,
        bar: 4,
        bpm: 70,
        def: 0.5,
        allF: true,
        loop: true,
        f: '12345 12345 12345 5',
        hand: {
          keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'Right hand. Thumb on C, then F, then G.',
        },
        h: 'C F G C',
        x: 'C4 D4 E4 F4 G4:2 F4 G4 A4 Bb4 C5:2 G4 A4 B4 C5 D5:2 C4+E4+G4:4',
      }),
      rl(2),
      tune({
        id: 'L29b',
        t: 'Ode to Joy in three keys (Beethoven)',
        src: 'ftp/BeethovenLv/ode/ode.ly, bars 1 to 8 (sop), printed in G, moved to C and F',
        copy: {bars: 2},
        keyAt: [
          [0, 0],
          [8, -1],
          [16, 1],
        ],
        bar: 4,
        bpm: 84,
        rf: '3345 5432 1123 322 3345 5432 1123 211'.repeat(3),
        hand: {
          keys: {48: 5, 52: 3, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'Both hands in C. After eight bars, move both hands to F, then to G.',
        },
        h: 'C C C G C C C C F F F C F F F F G G G D G G G G',
        left: odeL('C3+E3+G3', 'B2+D3+G3') + odeL('F2+A2+C3', 'E2+G2+C3') + odeL('G2+B2+D3', 'F#2+A2+D3'),
        right:
          odeR(['C4', 'D4', 'E4', 'F4', 'G4']) +
          odeR(['F4', 'G4', 'A4', 'Bb4', 'C5']) +
          odeR(['G4', 'A4', 'B4', 'C5', 'D5']),
      }),
    ],
  },
];
