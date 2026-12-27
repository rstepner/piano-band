// The lessons of the send-off, the rehearsals before the world tour.

import {er} from './ear.js';
import {rl} from './reading.js';
import {K545, MOZ1} from './studio.js';
import {tune} from './tune.js';

// Arabesque, bars 3 to 9. They come twice: first with bar 10 (first ending), then with bar 11 (second ending).
const am = 'A3+C4+E4:1 A3+C4+E4:1 ',
  dm = 'A3+D4+F4:1 A3+D4+F4:1 ',
  c = 'G3+C4+E4:1 G3+C4+E4:1 ',
  g7 = 'G3+B3+F4:1 G3+B3+F4:1 ';
const arabL = am + am + dm + am + c + g7 + g7;
const arabR =
  'A4 B4 C5 B4 A4:.5 r:.5 A4 B4 C5 D5 E5:.5 r:.5 D5 E5 F5 G5 A5:.5 r:.5 A5 B5 C6 D6 E6:.5 r:.5 ' +
  'r:.5 E5:.5 E5:.5 F5:.5 D5:.5 r:.5 D5:1.5 G5:.5 D5:.5 E5:.5 ';
const arabF = '12321 12345 12345 12345 0334 22 0523 ';

// ---------- Mozart, Sonata in C, K.545. Its first four bars are in studio.js ----------
const MOZ2 = {
  // bars 5 to 12
  right: `A4:.5 B4 C5 D5 E5 F5 G5 A5 G5 F5 E5 D5 C5 B4 A4 G4:.5 A4 B4 C5 D5 E5 F5 G5 F5 E5 D5 C5 B4 A4 G4
   F4:.5 G4 A4 B4 C5 D5 E5 F5 E5 D5 C5 B4 A4 G4 F4 E4:.5 F4 G4 A4 B4 C5 D5 E5 D5 C5 B4 A4 G4 F4 E4
   D4:.5 E4 F4 G4 A4 B4 C#5 D5 A4 B4 C#5 D5 E5 F5 G5 A5 B5 C6 B5 A5 G5 F5 E5 F5 G5 A5 G5 F5 E5 D5 C5
   B4:.5 G5:.5 E5:.5 C5:.5 D5:.5 G5:.5 E5:.5 C5:.5 D5:1 B4+D5+G5:1 G4:1 r:1`,
  left: `F4:1 r:2 F3+C4:1 E3+C4:1 r:2 E3+C4:1 D3+C4:1 r:2 D3+B3:1 C3+C4:1 r:2 C3+E3:1
   F3+A3:4 F3:1.5 G3:.5 A3:1.5 F#3:.5
   G2 B2 D3 G3 G2 C3 E3 G3 G2 B2 D3 G3 G2 C3 E3 G3 G2:1 G3:1 G2:1 r:1`,
  // the printed numbers, with the steps between them filled in
  rf: `123 12345432 1432 123 12345432 1432 123 12345432 1432 123 12345432 1432
   123 12345 2341234 1232 1432 3454321 2 15312 531 252`,
  h: 'F F F F C C C C Dm Dm Dm G C C C C Dm Dm Dm Dm Dm Dm Dm D G C G C G G G G',
  // the four runs grow to their top note and fade again
  dyn: [
    [0, 'p'],
    ...[0, 4, 8, 12].flatMap(x => [
      [x + 0.5, '<'],
      [x + 1.75, ''],
      [x + 2, '>'],
      [x + 3.75, ''],
    ]),
    [16, 'p'],
    [18, '<'],
    [19.75, ''],
    [24, 'f'],
  ],
};
// the first tune counts in quarters and the second in sixteenths, so give the first its lengths in full
const full = txt =>
  txt
    .trim()
    .split(/\s+/)
    .map(t => (t.includes(':') ? t : t + ':1'))
    .join(' ') + ' ';

export const REHEARSALS = [
  {
    t: 'A minor',
    learn: 'The A minor scale. All white keys, from A to A. After finger 3, the thumb goes under.',
    nick: 'A minor',
    card: {
      big: 'A minor',
      keys: {57: 1, 59: 2, 60: 3, 62: 1, 64: 2, 65: 3, 67: 4, 69: 5},
    },
    parts: [
      tune({
        id: 'L9a',
        kind: 'Scale',
        t: 'A natural minor scale',
        bar: 4,
        bpm: 60,
        def: 0.5,
        allF: true,
        loop: true,
        f: '12312345 4321321',
        h: 'Am Am',
        x: 'A3 B3 C4 D4 E4 F4 G4 A4 G4 F4 E4 D4 C4 B3 A3:1',
      }),
      tune({
        id: 'chorale',
        t: 'Chorale in A minor (Bach)',
        parts: [
          ['First line', 1, 2, 1, 'The notes of your A minor scale, down from A to D.'],
          ['Second line', 3, 4, 1, 'Up to C, then home to A. All white keys.'],
        ],
        src: 'Befiehl du deine Wege, from the Bach chorales of CCARH, on CPDL. The typed copy is in the Eyes and Ears anthology (github.com/PaulMorris/eyes-and-ears-clairnote)',
        bar: 4,
        pick: 1,
        hb: 2,
        bpm: 70,
        f: '2543212 4554343',
        hand: {keys: {62: 1, 64: 2, 65: 3, 67: 4, 69: 5}, text: 'Right hand. Finger 2 on E, little finger on A.'},
        h: 'Am Am Dm E Am E Am Am',
        x: 'E4 A4 G4 F4 E4 D4:2 E4 B4 C5 C5 B4:.5 A4:.5 B4 A4:3',
      }),
    ],
  },

  {
    t: 'A minor with G sharp',
    learn: 'A minor again, but G is now G sharp, just below A. This is harmonic minor.',
    nick: 'G sharp',
    hear: {from: 4, n: 4}, // E, F, G sharp, A
    card: {
      big: 'G sharp',
      keys: {57: 1, 59: 2, 60: 3, 62: 1, 64: 2, 65: 3, 68: 4, 69: 5},
    },
    parts: ['Am1', 'chAm', er(0), 'elise'],
  },

  {
    t: 'B minor',
    learn: 'The B minor scale. F and C are sharp. After finger 3, the thumb goes under to E.',
    nick: 'B minor',
    card: {
      big: 'B minor',
      keys: {59: 1, 61: 2, 62: 3, 64: 1, 66: 2, 67: 3, 69: 4, 71: 5},
    },
    parts: [
      tune({
        id: 'L12a',
        kind: 'Scale',
        t: 'B natural minor scale',
        k: 2,
        bar: 4,
        bpm: 60,
        def: 0.5,
        allF: true,
        loop: true,
        f: '12312345 4321321',
        h: 'Bm Bm',
        x: 'B3 C#4 D4 E4 F#4 G4 A4 B4 A4 G4 F#4 E4 D4 C#4 B3:1',
      }),
      'Bm1',
      'chBm',
      er(3),
      'king',
    ],
  },

  {
    t: 'Six eight time',
    learn: 'Six quick counts in a bar, but two big beats. Here each big beat is long, short.',
    nick: 'Six eight',
    hear: {from: 12, n: 4}, // long short, long short
    card: {big: 'Two big beats', keys: {64: 1, 66: 2, 67: 3, 69: 4, 71: 5}},
    parts: [
      tune({
        id: 'L17a',
        kind: 'Drill',
        t: 'Two big beats in a bar',
        k: 1,
        bar: 6,
        q: 2,
        big: 3,
        hb: 3,
        bpm: 120,
        pos: 30,
        allF: true,
        loop: true,
        hand: {
          keys: {64: 1, 66: 2, 67: 3, 69: 4, 71: 5},
          text: 'Right hand. Thumb on E, one finger for each key. Every F is sharp.',
        },
        h: 'Em D G Em Em D Em Em',
        x: 'E4 F#4 G4 A4 G4 F#4 G4 A4 B4 B4 A4 G4 E4:2 G4 F#4:2 A4 G4:1.5 F#4:.5 E4 E4:3',
      }),
      rl(1),
      // soprano and bass of a hymn in four voices: the two middle voices are left out
      tune({
        id: 'L17b',
        t: 'Greensleeves',
        parts: [
          ['Right hand', 1, 4, 1, 'Long, short, long, short: the two big beats you just played.', 'r'],
          ['Left hand', 1, 4, 1, 'One or two low notes on each big beat.', 'l'],
          ['Both hands', 1, 4, 1, 'Both hands move on the same big beats.'],
          ['Ending', 7, 8, 0, 'D sharp and C sharp come in, and the tune stops on E.'],
        ],
        src: 'ftp/Traditional/greensleeves/greensleeves.ly bars 1-8 and the pickup, Soprano and Bass',
        k: 1,
        bar: 6,
        q: 2,
        big: 3,
        pick: 1,
        hb: 3,
        bpm: 120,
        hand: {
          keys: {64: 1, 66: 2, 67: 3, 69: 4, 71: 5},
          text: 'Right thumb on E. The left hand starts on the E below.',
        },
        h: 'Em G D D Em Am B B Em G D D Em B Em Em',
        right: `E4 G4:2 A4 B4:1.5 C5:.5 B4 A4:2 F#4 D4:1.5 E4:.5 F#4 G4:2 E4 E4:1.5 D#4:.5 E4 F#4:3 B3:2
    E4 G4:2 A4 B4:1.5 C5:.5 B4 A4:2 F#4 D4:1.5 E4:.5 F#4 G4:1.5 F#4:.5 E4 D#4:1.5 C#4:.5 D#4 E4:3 E4:2`,
        left: `E3 E3:2 F#3 G3:2 G3 D3:2 D3 D3:2 D#3 E3:2 E3 C3:2 C3 B2:3 B2:2
    E3 E3:2 F#3 G3:2 G3 D3 D3 D3 D3:2 F#3 E3:2 A2 B2:2 B2 E3:3 E3:2`,
      }),
    ],
  },

  {
    t: 'Fast runs',
    learn: 'Four quick notes on one beat. One finger for each key, starting on A.',
    nick: 'Fast runs',
    card: {big: 'Fast runs', keys: {69: 1, 71: 2, 72: 3, 74: 4, 76: 5}},
    parts: [
      tune({
        id: 'L20a',
        kind: 'Drill',
        t: 'Four notes on a beat',
        bar: 2,
        bpm: 50,
        def: 0.25,
        allF: true,
        loop: true,
        f: '12321 12345 54321232 1',
        hand: {keys: {69: 1, 71: 2, 72: 3, 74: 4, 76: 5}, text: 'Right hand. Thumb on A, one finger per key.'},
        h: 'Am Am Am Am',
        x: 'A4 B4 C5 B4 A4:1 A4 B4 C5 D5 E5:1 E5 D5 C5 B4 A4 B4 C5 B4 A4:2',
      }),
      rl(0),
      tune({
        id: 'L20b',
        t: 'Arabesque (Burgmüller)',
        parts: [
          ['First runs', 3, 4, 0, 'The runs of your drill, with a soft chord on each beat.'],
          ['Climbing', 5, 6, 0, 'The same five fingers, first from D and then from the high A.'],
          ['The turn', 7, 10, 0, 'Here the right hand comes in after the beat. Then G, D, and home to C.'],
        ],
        bar: 2,
        bpm: 72,
        def: 0.25,
        dyn: [[0, 'p']],
        src: 'ftp/BurgmullerJFF/O100/25EF-02/25EF-02.ly, bars 1 to 11, the repeat written out',
        f: '00 00 ' + arabF + '15 ' + arabF + '15',
        hand: {
          keys: {57: 5, 60: 3, 64: 1, 69: 1, 71: 2, 72: 3, 74: 4, 76: 5},
          text: 'Both hands start on A. The left hand plays soft chords.',
        },
        h: 'Am Am Am Am Dm Am C G7 G7 C Am Am Dm Am C G7 G7 C',
        left: am + am + arabL + 'C4+E4:.5 r:.5 E4:1 ' + arabL + 'C4+E4:1.5 r:.5',
        right: 'r:4 ' + arabR + 'C5:.5 r:.5 E5:1 ' + arabR + 'C5:1 C6:.5 r:.5',
      }),
    ],
  },

  {
    t: 'Long runs',
    learn: 'A scale over two octaves. In the middle the thumb goes under to C, and you go on up.',
    nick: 'Long runs',
    hear: {from: 5, n: 4}, // where the thumb goes on into the second octave
    card: {
      big: 'Two octaves',
      keys: {60: 1, 62: 2, 64: 3, 65: 1, 67: 2, 69: 3, 71: 4, 72: 1, 74: 2, 76: 3, 77: 1, 79: 2, 81: 3, 83: 4, 84: 5},
    },
    parts: [
      'C',
      tune({
        id: 'L15a',
        kind: 'Scale',
        t: 'D major scale, two octaves, left hand',
        k: 2,
        bar: 4,
        hb: 2,
        bpm: 60,
        def: 0.5,
        lh: true,
        allF: true,
        loop: true,
        f: '54321321 4321321 23123412 312345',
        h: 'D A D A A D A D',
        x: 'D2 E2 F#2 G2 A2 B2 C#3 D3 E3 F#3 G3 A3 B3 C#4 D4 C#4 B3 A3 G3 F#3 E3 D3 C#3 B2 A2 G2 F#2 E2 D2:2',
      }),
      tune({
        id: 'L15b',
        t: 'Sonata runs (Mozart)',
        parts: [
          ['Runs from A and G', 1, 2, 0, 'A scale up and down again. The next one does the same, one key lower.'],
          ['Runs from F and E', 3, 4, 0, 'The same run, one key lower each time.'],
          ['Up to high C', 5, 6, 0, 'The run from D has a C sharp in it. Then it climbs to the high C.'],
          ['Ending', 7, 8, 0, 'The runs are over. The left hand plays broken chords, low to high.'],
        ],
        src: `${K545} bars 5-12`,
        bar: 4,
        hb: 1,
        bpm: 60,
        def: 0.25,
        hand: {keys: {69: 1, 71: 2, 72: 3, 74: 1}, text: 'Right thumb on A. After finger 3 the thumb goes under to D.'},
        ...MOZ2,
      }),
    ],
  },

  {
    t: 'Both halves',
    learn: 'You know both halves. Now the opening goes straight on into the runs.',
    nick: 'Whole sonata',
    hear: {part: 1, n: 3},
    card: {big: 'Both halves', keys: {60: 5, 64: 3, 67: 1, 72: 1, 76: 3, 79: 5}},
    parts: [
      er(2),
      tune({
        id: 'L15c',
        t: 'Sonata in C, so far (Mozart)',
        parts: [['The join', 4, 5, 0, 'You know both halves. This is where the opening goes on into the first run.']],
        src: `${K545} bars 1-12`,
        bar: 4,
        hb: 1,
        bpm: 66,
        def: 0.25,
        lclef: {0: 'treble', 4: 'bass'},
        hand: {
          keys: {60: 5, 64: 3, 67: 1, 72: 1, 76: 3, 79: 5},
          text: 'Left little finger on middle C. Right thumb on the next C up.',
        },
        right: full(MOZ1.right) + MOZ2.right,
        left: MOZ1.left + MOZ2.left,
        rf: MOZ1.rf + MOZ2.rf,
        h: MOZ1.h + ' ' + MOZ2.h,
        dyn: MOZ2.dyn.map(([t, m]) => [t + 16, m]),
      }),
    ],
  },
];
