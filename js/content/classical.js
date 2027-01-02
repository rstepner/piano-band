// The lessons of Vienna: six eight and three eight time, runs, triplets, a tune over soft chords.

import {er} from './ear.js';
import {rl} from './reading.js';
import {tune} from './tune.js';

// the evening chorale (rehearsals.js) in C sharp minor: three of its four bars in the left hand
const EVENING = 'C#3+E3+G#3:4 B#2+D#3+G#3:4 C#3+F#3+A3:2 B#2+D#3+G#3:2 ';

const four = (...chords) => chords.map(c => `${c} `.repeat(4)).join('');

// three notes to a beat, for some beats
const groups = (three, beats = 1) => `${three} `.repeat(beats).replace(/ /g, `:${1 / 3} `);

// ---------- Mozart, Sonata in C, K.545 ----------
const K545 = 'ftp/MozartWA/KV545/K545-1/K545-1.ly';
const MOZ1 = {
  // bars 1 to 4
  right: 'C5:2 E5 G5 B4:1.5 C5:.25 D5:.25 C5 r A5:2 G5 C6 G5 F5:.5 E5:.25 F5:.25 E5 r ',
  left: `C4 G4 E4 G4 C4 G4 E4 G4 D4 G4 F4 G4 C4 G4 E4 G4 C4 A4 F4 A4 C4 G4 E4 G4 B3 G4 D4 G4 C4 G4 E4 G4 `.replace(
    / /g,
    ':.5 ',
  ),
  // the printed numbers, with the steps between them filled in
  rf: '135 1232 325 32121 ',
  h: 'C C C C G G C C F F C C G G C C',
};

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

export const CLASSICAL = [
  {
    t: 'Six eight time',
    learn: 'Six quick counts in a bar, but two big beats. Here each big beat is long, short.',
    nick: 'Six eight',
    hear: {from: 12, n: 4}, // long short, long short
    card: {big: 'Two big beats', keys: {64: 1, 66: 2, 67: 3, 69: 4, 71: 5}},
    intro: [
      {
        say: 'An 8 below: eighth notes are counted, six in a bar. Count 1 2 3 4 5 6, and lean on 1 and 4. Press E.',
        press: 64,
        page: {k: 1, bar: 6, q: 2, x: 'E4 E4 E4 E4 E4 E4'},
      },
    ],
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
    t: 'Three eight time',
    learn: 'Three eighth notes fill a bar. Six quick notes go from the left hand to the right.',
    nick: 'Three eight',
    card: {big: 'Three eight time', keys: {45: 5, 52: 2, 57: 1}},
    hear: {n: 6},
    intro: [
      {
        say: 'The 8 below means that eighth notes are counted now, and the 3 that there are three in a bar. Press A.',
        press: 57,
        page: {bar: 3, q: 2, left: 'A3 A3 A3'},
      },
      {
        say: 'Six sixteenth notes fill the same bar: three in the left hand, three in the right. Press low A.',
        press: 45,
        page: {bar: 3, q: 2, left: 'A2:.5 E3:.5 A3:.5 r:1.5', right: 'r:1.5 C4:.5 E4:.5 A4:.5'},
      },
    ],
    parts: [
      tune({
        id: 'overHands',
        kind: 'Drill',
        t: 'From hand to hand',
        why: 'Für Elise passes its chords from the left hand to the right in this way.',
        src: 'Written for the game, from the chords of Für Elise',
        bar: 3,
        q: 2,
        bpm: 100,
        def: 0.5,
        allF: true,
        loop: true,
        rf: '124 124 124',
        hand: {
          keys: {45: 5, 52: 2, 57: 1, 60: 1, 64: 2, 69: 4},
          text: 'Left hand 5, 2, 1. Then the right hand goes on with 1, 2, 4, with no gap.',
        },
        h: 'Am E Am Am',
        left: 'A2 E3 A3 r:1.5 E2 E3 G#3 r:1.5 A2 E3 A3 r:1.5 A2:3',
        right: 'r:1.5 C4 E4 A4 r:1.5 E4 G#4 B4 r:1.5 C4 E4 A4 r:3',
      }),
      'elise',
    ],
  },

  {
    t: 'Fast runs',
    learn: 'Four quick notes on one beat. One finger for each key, starting on A.',
    nick: 'Fast runs',
    card: {big: 'Fast runs', keys: {69: 1, 71: 2, 72: 3, 74: 4, 76: 5}},
    intro: [
      {
        say: 'The Arabesque goes up to a very high E, on the third short line over the staff. Press it.',
        press: 88,
        page: {right: 'A5 C6 E6:2'},
      },
    ],
    parts: [
      tune({
        id: 'L20a',
        kind: 'Drill',
        t: 'Runs of four notes',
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
    t: 'Left hand up high',
    learn: 'Both hands play over middle C, so both staves have the treble clef.',
    nick: 'Up high',
    card: {big: 'Left hand up high', keys: {60: 5, 64: 3, 67: 1}},
    intro: [
      {
        say: 'The clef can change. Here the lower staff has the treble clef too, so read it as you read your right hand. Press C.',
        press: 60,
        page: {left: 'C4 E4 G4:2', lclef: {0: 'treble'}},
      },
    ],
    parts: [
      tune({
        id: 'rockHigh',
        kind: 'Drill',
        t: 'The rocking hand, one octave up',
        why: 'These are the four bars that go under the opening of the Sonata.',
        src: `${K545} bars 1-4, the left hand`,
        bar: 4,
        hb: 2,
        bpm: 66,
        def: 0.5,
        lh: true,
        allF: true,
        loop: true,
        lclef: {0: 'treble'},
        f: '51315131 51215131 51215131 51315',
        hand: {keys: {60: 5, 64: 3, 67: 1}, text: 'Left hand. Little finger on middle C, finger 3 on E, thumb on G.'},
        h: 'C C G C F C G C',
        x: 'C4 G4 E4 G4 C4 G4 E4 G4 D4 G4 F4 G4 C4 G4 E4 G4 C4 A4 F4 A4 C4 G4 E4 G4 B3 G4 D4 G4 C4:2',
      }),
      tune({
        id: 'L14b',
        t: 'Sonata in C, opening (Mozart)',
        parts: [
          [
            'Left hand',
            1,
            4,
            0,
            'Your rocking chord, one octave higher. So here the left hand reads the treble clef too.',
            'l',
          ],
          ['Right hand', 1, 4, 0, 'C, E, G: a broken C chord, one note at a time. Then a quick turn.', 'r'],
          ['Both hands', 1, 2, 0, 'Put them together. The left hand just keeps rocking.'],
        ],
        src: `${K545} bars 1-4`,
        bar: 4,
        hb: 1,
        bpm: 80,
        lclef: {0: 'treble'},
        hand: {
          keys: {60: 5, 64: 3, 67: 1, 72: 1, 76: 3, 79: 5},
          text: 'Left little finger on middle C. Right thumb on the next C up.',
        },
        ...MOZ1,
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
        id: 'L15b',
        t: 'Sonata runs (Mozart)',
        why: 'If your arm gets tired, play slower and softer. Speed comes from a loose hand.',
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
    t: 'Left-hand runs',
    learn: 'Two octaves in the left hand. After the thumb, finger 3 goes over, then finger 4.',
    nick: 'Left-hand runs',
    hear: {from: 4, n: 4}, // where finger 3 goes over
    card: {
      big: 'Two octaves, left hand',
      keys: {38: 5, 40: 4, 42: 3, 43: 2, 45: 1, 47: 3, 49: 2, 50: 1, 52: 4, 54: 3, 55: 2, 57: 1, 59: 3, 61: 2, 62: 1},
    },
    parts: [
      tune({
        id: 'L15a',
        kind: 'Scale',
        t: 'D major scale, two octaves, left hand',
        why: 'If your arm gets tired, play slower and softer. Speed comes from a loose hand.',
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

  {
    t: 'Triplets',
    learn: 'Three even notes on each beat. The hand keeps its shape: fingers 1, 3 and 5.',
    nick: 'Triplets',
    hear: {n: 6}, // two beats of three
    card: {big: 'Triplets', keys: {59: 1, 64: 3, 67: 5}},
    intro: [
      {
        say: 'A small 3 over three notes means a triplet: all three share one beat. Say: trip-le-ti. Press E.',
        press: 64,
        page: {right: `${groups('B3 E4 G4', 2)}G4:2`},
      },
      {
        say: 'A 2 over a 2 at the start means two slow beats in a bar. There are still four quarter notes. Press E.',
        press: 64,
        page: {sig: [2, 2], x: 'E4 E4 E4:2'},
      },
    ],
    parts: [
      tune({
        id: 'triplets',
        kind: 'Drill',
        t: 'Three notes to a beat',
        why: 'In the Moonlight Sonata the groups of three begin in the right hand, and then go to the left.',
        src: 'Written for the game, from the chords of moonEasy (songs.js)',
        k: 1,
        bar: 4,
        bpm: 50,
        loop: true,
        rf: '135'.repeat(8) + '3 33',
        hand: {
          keys: {45: 5, 48: 3, 52: 1, 59: 1, 64: 3, 67: 5},
          text: 'Right hand: fingers 1, 3 and 5. In bar 3 the left hand takes over, with 5, 2 and 1.',
        },
        hb: 2,
        h: 'Em Em C F/A Em Em B7 B7',
        right: groups('B3 E4 G4', 4) + groups('C4 E4 G4', 2) + groups('C4 F4 A4', 2) + 'B4:4 B4:2 B4:2',
        left: 'E3:4 C3:2 A2:2 ' + groups('B2 E3 G3', 4) + groups('B2 F#3 A3', 4),
      }),
      tune({
        id: 'threeFour',
        kind: 'Drill',
        t: 'Long and very short, over three',
        why: 'The tune of the Moonlight Sonata comes in like this. The very short note comes after the last of the three.',
        src: 'Written for the game, from bar 5 of moonEasy (songs.js)',
        k: 1,
        bar: 4,
        hb: 4,
        bpm: 44,
        loop: true,
        rf: '3333 333 333333 3',
        hand: {
          keys: {47: 5, 52: 2, 55: 1, 71: 3},
          text: 'Left hand: 5, 2, 1, even and soft. Right hand: finger 3 on B. The very short note comes last of all.',
        },
        h: 'Em Em Em Em',
        right: 'B4 B4 B4 B4 B4:.75 B4:.25 B4:3 B4:.75 B4:.25 B4 B4:.75 B4:.25 B4 B4:4',
        left: groups('B2 E3 G3', 12) + 'E3:4',
      }),
      'moonEasy',
    ],
  },

  {
    t: 'A tune over soft chords',
    learn: 'The right hand sings the tune. The left hand plays the chord softly under it.',
    nick: 'Soft chords',
    hear: {n: 3}, // the tune moves, the chord stays
    card: {
      big: 'A tune over soft chords',
      keys: {52: 5, 55: 3, 59: 1},
    },
    parts: [
      tune({
        id: 'L32a',
        kind: 'Drill',
        t: 'One finger moves',
        src: 'Written for the game',
        k: 1,
        bar: 4,
        bpm: 60,
        loop: true,
        hand: {
          keys: {52: 5, 55: 3, 59: 1, 67: 1, 69: 2, 71: 3, 72: 4},
          text: 'Left hand on E, G and B. One finger moves for each new chord.',
        },
        h: 'Em C Am C',
        left: four('E3+G3+B3', 'E3+G3+C4', 'E3+A3+C4', 'E3+G3+C4'),
        right: 'B4:2 G4:2 C5:2 G4:2 C5:2 A4:2 G4:4',
      }),
      er(1),
      // Left out: the small grace note before beat 4 of bar 11.
      tune({
        id: 'L32b',
        t: 'Prelude in E minor (Chopin)',
        parts: [
          [
            'Left hand',
            1,
            4,
            1,
            'Soft chords, two on a beat. The 2 over 2 at the start still means four quarter notes in a bar.',
            'l',
          ],
          ['Both hands', 1, 4, 1, 'One long note sings over the chords. Keep the left hand soft.'],
          ['Lower down', 5, 8, 1, 'The tune now stays around A, and the chords go on down.'],
          [
            'Last line',
            9,
            12,
            0,
            'The tune goes up to D two times. The last three notes share one beat: that is a triplet.',
          ],
        ],
        src: 'ftp/ChopinFF/O28/Chop-28-4/Chop-28-4.ly, the pickup and bars 1 to 12',
        k: 1,
        bar: 4,
        sig: [2, 2],
        hb: 2,
        pick: 1,
        bpm: 56,
        groove: 'quiet',
        def: 0.5,
        dyn: [
          [-1, 'p'],
          [33, '<'],
          [34, '>'],
          [35.5, ''],
          [45, '<'],
          [46.5, ''],
          [47, '>'],
          [47 + 2 / 3, ''],
        ],
        hand: {keys: {59: 1, 71: 5}, text: 'Right thumb on B, little finger on the next B.'},
        h: 'Em Em F#m B F Dm E Em C Am Am B D D Dm E Am Am B Am B Am B B',
        left:
          'r:1 ' +
          four('G3+B3+E4', 'G3+B3+E4', 'F#3+A3+E4', 'F#3+A3+D#4', 'F3+A3+D#4') +
          'F3+A3+D4 F3+A3+D4 F3+G#3+D4 F3+G#3+D4 ' +
          four('E3+G#3+D4') +
          'E3+G3+D4 E3+G3+D4 E3+G3+C#4 E3+G3+C#4 ' +
          four('E3+G3+C4', 'E3+F#3+C4', 'E3+F#3+C4', 'D#3+F#3+C4') +
          four('D3+F#3+C4', 'D3+F#3+C4', 'D3+F3+C4', 'D3+F3+B3') +
          'C3+E3+B3 C3+E3+B3 ' +
          'C3+E3+A3 '.repeat(6) +
          'B2+E3+A3 B2+E3+A3 B2+D#3+A3 B2+D#3+A3 ' +
          four('C3+E3+A3', 'B2+D#3+A3', 'C3+E3+A3') +
          'B2+D#3+A3:1 r:3',
        right: `B3:.75 B4:.25 B4:3 C5:1 B4:3 C5:1 B4:3 C5:1 B4:3 Bb4:1
    A4:3 B4:1 A4:3 B4:1 A4:3 B4:.75 A4:.25 A4:3 G#4:2
    A4 B4 D5 C5 E4 A4 F#4:3 A4:1 F#4:3 A4:1 G4 F#4 C4 B3 D#4 F#4 D5:${1 / 3} C5:${1 / 3} B4:${1 / 3}`,
      }),
    ],
  },

  {
    t: 'Four sharps',
    learn: 'C sharp minor has four sharps: F, C, G and D. After finger 4, the thumb goes under to E.',
    nick: 'Four sharps',
    card: {
      big: 'C sharp minor',
      keys: {61: 3, 63: 4, 64: 1, 66: 2, 68: 3, 69: 1, 72: 2, 73: 3},
    },
    intro: [
      {
        say: 'Four sharps in the key signature: F, C, G and D. All four are black keys. Press C sharp.',
        press: 61,
        page: {k: 4, x: 'C#4 D#4 E4 F#4'},
      },
      {
        say: 'B sharp is one key higher than B, and that is the white key C. Press B sharp.',
        press: 60,
        page: {k: 4, x: 'C#4 B#3 C#4:2'},
      },
    ],
    parts: [
      'C#m1',
      tune({
        id: 'nunSharp',
        t: 'Evening Chorale in C sharp minor (Bach)',
        parts: [
          ['Right hand', 1, 4, 1, 'The tune you know, from C sharp up to G sharp. The thumb takes B sharp.', 'r'],
          ['Left hand', 1, 4, 0, 'The three shapes you know, higher up: C sharp minor, G sharp, F sharp minor.', 'l'],
          ['Both hands', 1, 4, 1, 'One note leads in. In bar 3 the chord changes in the middle.'],
        ],
        src: 'nunSich (rehearsals.js), moved up from A minor',
        k: 4,
        sym: true,
        bar: 4,
        pick: 1,
        hb: 2,
        bpm: 66,
        rf: '5 4342 1235 4322 1'.repeat(2),
        hand: {
          keys: {49: 5, 52: 3, 56: 1, 73: 2, 75: 3, 76: 4, 80: 5},
          text: 'Right hand: finger 2 on C sharp, little finger on the high G sharp. Left hand on the C sharp minor chord.',
        },
        h: 'C#m C#m G# G# F#m G# C#m C#m C#m C#m G# G# F#m G# C#m C#m',
        right: 'G#5 E5 D#5 E5 C#5 B#4 C#5 D#5 G#5 F#5 E5 D#5:1.5 D#5:.5 C#5:3 '.repeat(2),
        left: `r ${EVENING}C#3+E3+G#3:4 ${EVENING}C#3+E3+G#3:3`,
      }),
    ],
  },

  {
    t: 'Octaves',
    learn: 'The left hand plays octaves: low and high at once. The right hand opens to 1, 2 and 4.',
    nick: 'Octaves',
    hear: {n: 6}, // two beats of three
    card: {
      big: 'Octaves, and an open hand',
      keys: {56: 1, 61: 2, 64: 4},
    },
    intro: [
      {
        say: 'The left hand plays octaves: one note twice, low and high, with little finger and thumb. Press the low C sharp.',
        press: 37,
        keys: {37: 5, 49: 1},
        left: true,
        page: {k: 4, left: 'C#2+C#3:4'},
      },
      {
        say: 'Let the wrist drop after each octave. If it aches, stop and shake the hand out. Press the low C sharp.',
        press: 37,
        keys: {37: 5, 49: 1},
        left: true,
        page: {k: 4, left: 'C#2+C#3:4'},
      },
      {
        say: 'The lowest octave is F sharp. Its low note is on the fourth short line. Press the low F sharp.',
        press: 30,
        page: {k: 4, left: 'A1+A2:2 F#1+F#2:2'},
      },
    ],
    parts: [
      tune({
        id: 'L33a',
        kind: 'Drill',
        t: 'The four shapes of the Moonlight',
        why: 'These are the first bars of the Sonata, where the fingers change most. B sharp is the same key as C.',
        src: 'Written for the game, from bars 1, 3 and 4 of L33b',
        wide: true,
        k: 4,
        bar: 4,
        hb: 2,
        bpm: 50,
        def: 1 / 3,
        allF: true,
        loop: true,
        rf: '124'.repeat(6) + '135135 125 135 134 135' + '124'.repeat(4),
        hand: {
          keys: {37: 5, 49: 1, 56: 1, 61: 2, 64: 4},
          text: "Right hand: 1, 2 and 4. Left hand: octaves. Can't reach? Play the low note alone: it counts.",
        },
        h: 'C#m C#m A D/F# G#7 G#7 C#m C#m',
        left: 'C#2+C#3:4 A1+A2:2 F#1+F#2:2 G#1+G#2:2 G#1+G#2:2 C#2+C#3:4',
        right:
          four('G#3 C#4 E4') +
          'A3 C#4 E4 '.repeat(2) +
          'A3 D4 F#4 '.repeat(2) +
          'G#3 B#3 F#4 G#3 C#4 E4 G#3 C#4 D#4 F#3 B#3 D#4 ' +
          four('G#3 C#4 E4'),
      }),
      // The triplets are alone for four bars. Then the tune comes in above them, in the same hand.
      tune({
        id: 'L33b',
        t: 'Moonlight Sonata (Beethoven)',
        parts: [
          ['Right hand', 1, 4, 0, 'The triplets alone. One shape for a while, then the fingers move a little.', 'r'],
          ['Left hand', 1, 4, 0, 'The same note twice, low and high, long and slow.', 'l'],
          ['Both hands', 3, 4, 0, 'These are the bars where both hands change.'],
          ['The tune comes in', 5, 6, 0, 'The little finger sings G sharp on top. The triplets go on under it.'],
        ],
        src: 'Op. 27 no. 2, first movement, bars 1 to 9. Durand, Paris, 1915, edited by Paul Dukas, page 244 (github.com/craigsapp/beethoven-piano-sonatas). The same notes as ftp/BeethovenLv/O27/moonlight',
        wide: true,
        k: 4,
        bar: 4,
        sig: [2, 2],
        hb: 1,
        bpm: 50,
        groove: 'quiet',
        dyn: [[0, 'pp']],
        // Printed: "senza sordini", with the pedal all through. Where it changes is not printed: down anew at each new bass note, as Czerny, Beethoven's pupil, is reported to have said (Schindler's book on Beethoven).
        pedal: [0, 4, 8, 10, 12, 14, 16, 20, 24, 26, 28, 30, 32],
        phr: [[24, 32]],
        rf: '124'.repeat(10) + '135135 125 135 134 135' + '0'.repeat(62),
        hand: {
          keys: {37: 5, 49: 1, 56: 1, 61: 2, 64: 4},
          text: 'Left hand: octaves, little finger and thumb. Later the little finger of the right hand sings the tune.',
        },
        h:
          'C#m C#m C#m C#m C#m/B C#m/B C#m/B C#m/B A A D/F# D/F# G#7 C#m/G# G#sus4 G#7 C#m C#m C#m C#m ' +
          'G#7/B# G#7/B# G#7/B# G#7/B# C#m C#m F#m F#m E/B E/B B7 B7 E E E E',
        left: `C#2+C#3:4 B1+B2:4 A1+A2:2 F#1+F#2:2 G#1+G#2:2 G#1+G#2:2 C#2+G#2+C#3:4 B#1+G#2+B#2:4
          C#2+C#3:2 F#1+F#2:2 B1+B2:2 B1+B2:2 E2+E3:4`,
        right:
          groups('G#3 C#4 E4', 8) +
          groups('A3 C#4 E4', 2) +
          groups('A3 D4 F#4', 2) +
          groups('G#3 B#3 F#4') +
          groups('G#3 C#4 E4') +
          groups('G#3 C#4 D#4') +
          groups('F#3 B#3 D#4') +
          'r:3 G#4:.75 G#4:.25 G#4:3 G#4:.75 G#4:.25 G#4:2 A4:2 G#4:2 F#4 B4 E4 r:3',
        inner:
          'r:16 ' +
          groups('E3 G#3 C#4') +
          groups('G#3 C#4 E4', 3) +
          groups('G#3 D#4 F#4', 4) +
          groups('G#3 C#4 E4', 2) +
          groups('A3 C#4 F#4', 2) +
          groups('G#3 B3 E4', 2) +
          groups('A3 B3 D#4', 2) +
          groups('G#3 B3 E4', 4),
      }),
    ],
  },
];
