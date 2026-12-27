// Lessons 20 to 22, the rehearsals before the world tour.

import {er} from './ear.js';
import {rl} from './reading.js';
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

// Gymnopédie: two bars of the left hand.
const gym = 'G2~3:1 ^B3+D4+F#4:2 D2~3:1 ^A3+C#4+F#4:2 ',
  gymThin = 'G2~3:1 ^B3+D4:2 D2~3:1 ^A3+C#4:2 ';

// The Entertainer: patterns that come back.
const ragOpen = 'E4 C5:.5 E4 C5:.5 E4 ',
  ragClose = 'E5 C5 D5 E5:.5 B4 D5:.5 ',
  ragTurn = 'E5 C5 D5 E5:.5 C5 D5 C5 ';
const ragOpenL = 'C3 E3+G3+C4 G2 G3+Bb3+C4 F2 A3+C4 E2 ',
  ragCloseL = 'G2 E3+G3+C4 G2 F3+G3+B3 ';

export const REHEARSALS = [
  {
    id: 'L20',
    t: '20. Fast runs',
    learn: 'Four quick notes on one beat. One finger for each key, starting on A.',
    nick: 'Faster runs',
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
    id: 'L21',
    t: '21. Seventh chords',
    learn: 'A seventh chord has four notes. Here F sharp comes on top of G, B and D.',
    nick: 'Seventh chords',
    hear: {from: 1, n: 1}, // the chord with the seventh
    card: {big: 'Seventh chords', keys: {38: 5, 57: 5, 61: 3, 66: 1}},
    parts: [
      tune({
        id: 'L21a',
        kind: 'Drill',
        t: 'Add one more note',
        k: 2,
        bar: 3,
        bpm: 60,
        lh: true,
        loop: true,
        hand: {keys: {55: 5, 59: 3, 62: 2, 66: 1}, text: 'Left hand. Play three notes, then add one more on top.'},
        h: 'G Gmaj7 D Dmaj7',
        x: 'G3+B3+D4:3 G3+B3+D4+F#4:3 D3+F#3+A3:3 D3+F#3+A3+C#4:3',
      }),
      tune({
        id: 'L21d',
        kind: 'Drill',
        t: 'Jump to the chord',
        k: 2,
        bar: 3,
        bpm: 60,
        lh: true,
        allF: true,
        loop: true,
        pedal: true,
        f: '51 51 51 51',
        hand: {keys: {43: 5, 59: 5, 62: 3, 66: 1}, text: 'Left hand. Low G, then jump up to the chord.'},
        h: 'Gmaj7 Dmaj7 Gmaj7 Dmaj7',
        left: gym + gym,
      }),
      rl(3),
      // Left out: the F sharp in the left hand chords of bars 9 to 12. The right hand is still holding that key.
      tune({
        id: 'L21b',
        t: 'Gymnopédie No. 1 (Satie)',
        parts: [
          ['Left hand', 1, 4, 0, 'The jump you just practised: a low note, then the chord.'],
          ['Right hand', 5, 8, 0, 'The tune alone, slow and even. It starts on beat 2.', 'r'],
          ['Both hands', 5, 8, 0, 'The tune over the same two chords.'],
        ],
        k: 2,
        bar: 3,
        bpm: 66,
        dyn: [
          [0, 'pp'],
          [13, '<'],
          [19, ''],
          [20, '>'],
          [24, ''],
        ],
        pedal: true,
        src: 'ftp/SatieE/gymnopedie_1/gymnopedie_1.ly, bars 1 to 12',
        hand: {
          keys: {43: 5, 59: 5, 62: 3, 66: 1},
          text: 'Slow and soft. The left hand starts. The right hand joins in bar 5.',
        },
        h: 'Gmaj7 Dmaj7 Gmaj7 Dmaj7 Gmaj7 Dmaj7 Gmaj7 Dmaj7 Gmaj7 Dmaj7 Gmaj7 Dmaj7',
        left: gym.repeat(4) + gymThin.repeat(2),
        right: 'r:13 F#5 A5 G5 F#5 C#5 B4 C#5 D5 A4:3 F#4:12',
      }),
    ],
  },

  {
    id: 'L22',
    t: '22. Ragtime',
    learn: 'Ragtime left hand. Finger 5 plays a low note, then the hand jumps up to the chord.',
    nick: 'Ragtime',
    hear: {n: 4}, // low, chord, low, chord
    card: {big: 'Ragtime left hand', keys: {48: 5, 52: 5, 55: 3, 60: 1}},
    parts: [
      tune({
        id: 'L22a',
        kind: 'Drill',
        t: 'Low note, then chord',
        bar: 2,
        bpm: 60,
        def: 0.5,
        lh: true,
        allF: true,
        loop: true,
        f: '5151 5151 5151 51',
        hand: {
          keys: {48: 5, 52: 5, 55: 3, 60: 1},
          text: 'Left hand. Finger 5 on the low note, then jump up to the chord.',
        },
        h: 'C G7 C C',
        x: 'C3 E3+G3+C4 G2 E3+G3+C4 G2 F3+G3+B3 G2 F3+G3+B3 C3 E3+G3+C4 G2 E3+G3+C4 C3 E3+G3+C4:1.5',
      }),
      tune({
        id: 'L22d',
        kind: 'Drill',
        t: 'Between the beats',
        bar: 2,
        bpm: 50,
        def: 0.5,
        loop: true,
        hand: {keys: {48: 5, 67: 1, 72: 4}, text: 'The left hand keeps the beat. The right hand plays in between.'},
        h: 'C C',
        left: 'C3 E3+G3+C4 G2 E3+G3+C4 C3 E3+G3+C4 C3:1',
        right: 'G4:.25 C5 G4:.25 G4:.25 C5 G4:.25 G4:.25 C5 G4:.25 C5:1',
      }),
      // Left out: in the right hand, all but the lowest note of each octave or chord, which leaves the tune of lesson 13.
      // In the left hand, the upper note of each octave, the low D of the chord in bar 11, and the pickup chord.
      // Also the three notes at the end that lead on to the next part of the piece.
      tune({
        id: 'L22b',
        t: 'The Entertainer (Joplin)',
        parts: [
          ['Left hand', 1, 4, 0.5, 'Low note, then chord, as you just played. Only the low note moves more.', 'l'],
          ['Both hands', 1, 4, 0.5, 'The right hand is the tune of lesson 13.'],
          ['Second line', 5, 8, 0.5, 'The left hand steps down here: F, E, E flat, D.'],
          ['Round and round', 13, 16, 0.5, 'The tune goes round, and the left hand steps down from C to G.'],
        ],
        bar: 2,
        pick: 0.5,
        bpm: 60,
        def: 0.25,
        dyn: [
          [-0.5, 'p'],
          [3, '<'],
          [4, 'f'],
          [7, '>'],
          [8, 'p'],
          [11, '<'],
          [12, 'f'],
          [15, '>'],
          [16, 'p'],
          [19, '<'],
          [20, 'f'],
        ],
        src: 'ftp/JoplinS/entertainer/entertainer.ly, bars 5 to 19 and 21, with the pickup from bar 4',
        hand: {keys: {48: 5, 52: 5, 55: 3, 60: 1}, text: 'Right hand starts on D. Left little finger goes to low C.'},
        h: 'C F G7 C C F D7 G C F G7 C C F G7 C',
        left:
          (
            'r ' +
            ragOpenL +
            'G3+C4 ' +
            ragCloseL +
            'C3 E3+G3+C4 E3+G3+C4 G3+B3 ' +
            ragOpenL +
            'Eb2 D2 F#3+A3+C4 D3 F#3+A3+C4 G3+B3 G2 A2 B2 ' +
            ragOpenL +
            'G3+C4 ' +
            ragCloseL +
            'C3 E3+G3+C4 G3+C4+E4 r ' +
            'C3 G3+C4+E4 Bb2 G3+C4+E4 A2 A3+C4+F4 Ab2 Ab3+C4+F4 G2 G3+C4+E4 G2 G3+B3 C3+G3+C4 G2 C2 r'
          ).replace(/ (?=\S)/g, ':.5 ') + ':.5',
        right:
          'D4 D#4 ' +
          ragOpen +
          'C5:1.5 C5 D5 D#5 ' +
          ragClose +
          'C5:1.5 D4 D#4 ' +
          ragOpen +
          'C5:1.75 A4 G4 F#4 A4 C5 E5:.5 D5 C5 A4 D5:1.5 D4 D#4 ' +
          ragOpen +
          'C5:1.5 C5 D5 D#5 ' +
          ragClose +
          'C5:1.5 C5 D5 ' +
          ragTurn +
          ragTurn +
          ragClose +
          'C5:1.25 r:.75',
      }),
      er(0),
    ],
  },
];
