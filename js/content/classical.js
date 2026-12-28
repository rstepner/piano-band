// The lessons of the classical city: two voices, a tune over soft chords, a waltz, six eight time, triplets.
//
// The Blue Danube here is made from a file by Nikos Kouremenos for the Mutopia Project, under CC BY-SA 4.0, and stays under that licence.

import {er} from './ear.js';
import {rl} from './reading.js';
import {tune} from './tune.js';

const waltz = (n, low, chord) => `${low} ${chord} ${chord} `.repeat(n); // a bass note, then the chord twice
const four = (...chords) => chords.map(c => `${c} `.repeat(4)).join('');

// Moonlight Sonata: three notes to a beat, for some beats
const moon = (three, beats = 1) => `${three} `.repeat(beats).replace(/ /g, `:${1 / 3} `);

export const CLASSICAL = [
  {
    t: 'Two tunes at once',
    learn: 'Two parts at once. The left hand holds its note while the right hand moves on.',
    nick: 'Two tunes',
    card: {
      big: 'Two tunes at once',
      keys: {55: 5, 59: 3, 62: 1, 67: 1, 69: 2, 71: 3, 72: 4, 74: 5},
    },
    parts: [
      tune({
        id: 'L30a',
        kind: 'Drill',
        t: 'One hand moves and one holds',
        src: 'Written for the game',
        k: 1,
        bar: 3,
        bpm: 70,
        loop: true,
        hand: {
          keys: {50: 5, 52: 4, 54: 3, 55: 2, 67: 1, 69: 2, 71: 3, 72: 4, 74: 5},
          text: 'Right thumb on G. Left little finger on low D.',
        },
        h: 'G D D G',
        left: 'G3:3 F#3 E3 D3 D3 E3 F#3 G3:3',
        right: 'B4 C5 D5 A4:3 C5:2 A4 G4:3',
      }),
      rl(1),
      // Left out: the mordents in bars 3, 5, 11 and 13, and the small grace note in bar 8.
      tune({
        id: 'L30b',
        t: 'Minuet in G, both hands (Petzold)',
        parts: [
          ['Left hand', 1, 4, 0, 'This hand is new. It holds one long note in most bars.', 'l'],
          ['Both hands', 1, 4, 0, 'The right hand is the Minuet you know. The left hand holds, as in your drill.'],
          ['Second line', 5, 8, 0, 'At the end the left hand moves too, and leads you back to the start.'],
          ['Ending', 13, 16, 0, 'Both hands move more here, and they stop on G.'],
        ],
        src: 'ftp/BachJS/BWVAnh114/anna-magdalena-04/anna-magdalena-04.ly, bars 1 to 16',
        k: 1,
        bar: 3,
        bpm: 84,
        def: 0.5,
        hand: {
          keys: {55: 5, 59: 3, 62: 1, 67: 1, 69: 2, 71: 3, 72: 4, 74: 5},
          text: 'Right hand: finger 5 on the high D, thumb on G. Left hand: G, B and D.',
        },
        h: 'G G C G Am G D D G G C G Am G D G',
        left: `G3+B3+D4:2 A3:1 B3:3 C4:3 B3:3 A3:3 G3:3 D4:1 B3:1 G3:1 D4:1 D3 C4 B3 A3
    B3:2 A3:1 G3:1 B3:1 G3:1 C4:3 B3:1 C4 B3 A3 G3 A3:2 F#3:1 G3:2 B3:1 C4:1 D4:1 D3:1 G3:2 G2:1`,
        right: `D5:1 G4 A4 B4 C5 D5:1 G4:1 G4:1 E5:1 C5 D5 E5 F#5 G5:1 G4:1 G4:1
    C5:1 D5 C5 B4 A4 B4:1 C5 B4 A4 G4 F#4:1 G4 A4 B4 G4 A4:3
    D5:1 G4 A4 B4 C5 D5:1 G4:1 G4:1 E5:1 C5 D5 E5 F#5 G5:1 G4:1 G4:1
    C5:1 D5 C5 B4 A4 B4:1 C5 B4 A4 G4 A4:1 B4 A4 G4 F#4 G4:3`,
      }),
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
    t: 'Waltz left hand',
    learn: 'Waltz left hand. One low note, then the chord twice. Count to three.',
    nick: 'Waltz',
    card: {big: 'Waltz left hand', keys: {48: 5, 52: 3, 55: 1}},
    parts: [
      tune({
        id: 'L31a',
        kind: 'Drill',
        t: 'Low note and two chords',
        src: 'Written for the game',
        bar: 3,
        bpm: 80,
        lh: true,
        allF: true,
        loop: true,
        f: '511 511 511 511',
        hand: {
          keys: {48: 5, 52: 3, 55: 1},
          text: 'Left hand. Little finger on low C, then E and G together.',
        },
        h: 'C G C C',
        x: waltz(1, 'C3', 'E3+G3') + waltz(1, 'D3', 'F3+G3') + waltz(1, 'E3', 'G3+C4') + waltz(1, 'C3', 'E3+G3'),
      }),
      er(2),
      // Left out of the left hand, because the right hand needs the same key: C4 on beat 3 of bar 20, D4 in bar 24.
      tune({
        id: 'L31b',
        t: 'The Blue Danube (Strauss)',
        parts: [
          ['Left hand', 2, 9, 0, 'Low, chord, chord, as you just played. The low note is C, then D.', 'l'],
          ['First line', 1, 8, 1, 'C, E, G, and then two light chords, high up.'],
          ['High line', 17, 24, 1, 'The tune goes up to the high C. The left hand moves to E, then F.'],
          ['Ending', 25, 33, 1, 'The high notes last longer, and the tune comes home to C.'],
        ],
        src: 'ftp/StraussJJ/O314/blue_danube/blue_danube.ly, the pickup and all 33 bars (CC BY-SA 4.0, Nikos Kouremenos)',
        bar: 3,
        pick: 1,
        bpm: 120,
        dyn: [[-1, 'mf']],
        hand: {
          keys: {48: 5, 52: 3, 55: 1, 60: 1, 64: 3, 67: 5},
          text: 'Right thumb on middle C. The left hand waits for one bar.',
        },
        h: 'C C C C C G G G G G G G G C C C C C C C C Dm Dm Dm Dm G G C C F G C C',
        left:
          'r r:3 ' +
          waltz(4, 'C3', 'E3+G3') +
          waltz(8, 'D3', 'F3+G3') +
          waltz(4, 'C3', 'E3+G3') +
          waltz(2, 'E3', 'G3+C4') +
          'E3 G3+C4 G3 ' +
          waltz(1, 'E3', 'G3+C4') +
          waltz(2, 'F3', 'A3+D4') +
          'F3+A3:3 A3 F3 D3 ' +
          waltz(1, 'D3', 'F3+G3') +
          waltz(1, 'B2', 'F3+G3') +
          waltz(1, 'C3', 'E3+G3') +
          waltz(1, 'E3', 'G3+C4') +
          'F3+A3+C4:3 D3+G3+B3:3 C3+E3+G3:2 C3+E3+G3 C3+E3+G3 r:2',
        right: `C4 C4 E4 G4 G4:2 E5+G5 E5+G5:2 C5+E5 C5+E5:2 C4
    C4 E4 G4 G4:2 F5+G5 F5+G5:2 B4+F5 B4+F5:2 B3 B3 D4 A4 A4:2 F5+A5 F5+A5:2 B4+F5 B4+F5:2 B3
    B3 D4 A4 A4:2 E5+A5 E5+A5:2 C5+E5 C5+E5:2 C4 C4 E4 G4 C5:2 G5+C6 G5+C6:2 E5+G5 E5+G5:2 C4
    C4 E4 G4 C5:2 A5+C6 A5+C6:2 F5+A5 F5+A5:2 D4 D4 F4 A4 A4:4 F#4 G4 E5:4 C5 E4
    E4:2 D4 A4:2 G4 C4:1.5 C5:.5 C5 C5 r:2`,
      }),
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
    t: 'Triplets',
    learn: 'Three even notes on each beat. The hand keeps its shape: fingers 1, 2 and 5.',
    nick: 'Triplets',
    hear: {n: 6}, // two beats of three
    card: {
      big: 'Triplets',
      keys: {68: 1, 71: 2, 76: 5},
    },
    parts: [
      tune({
        id: 'L33a',
        kind: 'Drill',
        t: 'Three notes to a beat',
        src: 'Written for the game',
        k: 4,
        bar: 4,
        bpm: 50,
        def: 1 / 3,
        allF: true,
        loop: true,
        rf: '125'.repeat(16),
        hand: {
          keys: {45: 5, 47: 4, 49: 3, 52: 1, 68: 1, 71: 2, 76: 5},
          text: 'Right hand: fingers 1, 2 and 5. The shape stays the same and the hand moves.',
        },
        h: 'E C#m A B',
        left: 'E3:4 C#3:4 A2:4 B2:4',
        right: four('G#4 B4 E5', 'E4 G#4 C#5', 'C#4 E4 A4', 'D#4 F#4 B4'),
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
        k: 4,
        bar: 4,
        sig: [2, 2],
        hb: 1,
        bpm: 50,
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
          moon('G#3 C#4 E4', 8) +
          moon('A3 C#4 E4', 2) +
          moon('A3 D4 F#4', 2) +
          moon('G#3 B#3 F#4') +
          moon('G#3 C#4 E4') +
          moon('G#3 C#4 D#4') +
          moon('F#3 B#3 D#4') +
          'r:3 G#4:.75 G#4:.25 G#4:3 G#4:.75 G#4:.25 G#4:2 A4:2 G#4:2 F#4 B4 E4 r:3',
        inner:
          'r:16 ' +
          moon('E3 G#3 C#4') +
          moon('G#3 C#4 E4', 3) +
          moon('G#3 D#4 F#4', 4) +
          moon('G#3 C#4 E4', 2) +
          moon('A3 C#4 F#4', 2) +
          moon('G#3 B3 E4', 2) +
          moon('A3 B3 D#4', 2) +
          moon('G#3 B3 E4', 4),
      }),
    ],
  },
];
