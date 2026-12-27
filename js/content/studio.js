// Lessons 14 to 19, in the studio.
//
// Not used yet: pickLeft: hide the left-hand notes and take any notes of the named chord, in any pattern.

import {er} from './ear.js';
import {rl} from './reading.js';
import {tune} from './tune.js';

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

// ---------- Pachelbel, Canon in D ----------
const GROUND = 'D3 A2 B2 F#2 G2 D2 G2 A2 ',
  CANON = 'D A Bm F#m G D G A';

export const STUDIO = [
  {
    id: 'L14',
    t: '14. Rocking left hand',
    learn: 'The left hand rocks a chord: bottom, top, middle, top.',
    nick: 'Rocking chord',
    card: {big: 'Rocking chord', keys: {48: 5, 52: 3, 55: 1}},
    parts: [
      tune({
        id: 'L14a',
        kind: 'Drill',
        t: 'Rock the chord in the left hand',
        bar: 4,
        bpm: 70,
        def: 0.5,
        lh: true,
        allF: true,
        loop: true,
        f: '51315131 51215121 51315131 51315',
        hand: {keys: {48: 5, 52: 3, 55: 1}, text: 'Left hand. Little finger on C, finger 3 on E, thumb on G.'},
        h: 'C F G C',
        x: 'C3 G3 E3 G3 C3 G3 E3 G3 C3 A3 F3 A3 C3 A3 F3 A3 B2 G3 D3 G3 B2 G3 D3 G3 C3 G3 E3 G3 C3:2',
      }),
      rl(0),
      tune({
        id: 'L14b',
        t: 'Sonata in C, opening (Mozart)',
        parts: [
          ['Left hand', 1, 4, 0, 'Your rocking chord, one octave higher. Bottom, top, middle, top.', 'l'],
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
    id: 'L15',
    t: '15. Long runs',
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
      er(2),
    ],
  },

  {
    id: 'L16',
    t: '16. One chord, three shapes',
    learn: 'A chord can stand on any of its notes. This is D, with F sharp at the bottom.',
    nick: 'Chord shapes',
    hear: {from: 1, n: 1}, // the second shape: the first one is known
    card: {
      big: 'Three shapes of D',
      keys: {62: 1, 66: 3, 69: 5},
      shapes: [
        {62: 1, 66: 3, 69: 5},
        {66: 1, 69: 2, 74: 5},
        {69: 1, 74: 3, 78: 5},
      ],
    },
    parts: [
      tune({
        id: 'L16a',
        kind: 'Chords',
        t: 'Three shapes of D',
        k: 2,
        bar: 4,
        bpm: 60,
        def: 2,
        loop: true,
        hand: {keys: {62: 1, 66: 3, 69: 5}, text: 'Right hand. Thumb on D, finger 3 on F sharp, little finger on A.'},
        h: 'D D D D',
        x: 'D4+F#4+A4 F#4+A4+D5 A4+D5+F#5 F#4+A4+D5 D4+F#4+A4 F#4+A4+D5 A4+D5+F#5:4',
      }),
      tune({
        id: 'L16c',
        kind: 'Chords',
        t: 'The chords of the Canon',
        k: 2,
        bar: 4,
        hb: 2,
        bpm: 60,
        def: 2,
        loop: true, // the bass is the one the lesson plan names; the chords are the nearest shapes
        hand: {
          keys: {66: 1, 69: 2, 74: 5},
          text: 'Right hand: F sharp, A and D. Then move to the nearest shape each time.',
        },
        h: CANON,
        left: GROUND,
        right: 'F#4+A4+D5 E4+A4+C#5 D4+F#4+B4 C#4+F#4+A4 B3+D4+G4 A3+D4+F#4 B3+D4+G4 C#4+E4+A4',
      }),
      rl(3),
      // the source is the melody alone. The bass goes round under it, two beats a note, and stops on the last D
      tune({
        id: 'L16b',
        t: 'Canon in D (Pachelbel)',
        parts: [
          ['Left hand', 1, 4, 0, 'The low notes from the chords of the Canon. These eight come round four times.', 'l'],
          ['Down from D', 1, 4, 0, 'The right hand walks down the D scale over them.'],
          ['In skips', 5, 8, 0, 'Now the tune takes notes out of each chord, one at a time.'],
          ['Running notes', 13, 17, 0, 'Two notes on each beat, and the same low notes under them.'],
        ],
        src: 'ftp/PachelbelJ/CanonInD/CanonInD.ly bars 1-17',
        k: 2,
        bar: 4,
        hb: 2,
        bpm: 76,
        def: 2,
        hand: {keys: {74: 5, 73: 4, 71: 3, 69: 2, 67: 1}, text: 'Right hand comes down from D, little finger first.'},
        h: [CANON, CANON, CANON, CANON, 'D D'].join(' '),
        left: GROUND.repeat(4) + 'D3 r',
        right: `D5 C#5 B4 A4 G4 F#4 G4 B4 F#4 A3 D4 F#4 B4 D5 B4 C#5 F#5 E5 D5 C#5 B4 A4 B4 C#5:1 C#5:1
    ${'D5 C#5 D5 D4 C#4 A4 E4 F#4 D4 D5 C#5 B4 C#5 F#4 A4 B4 G4 F#4 E4 G4 F#4 E4 D4 C#5 B4 A4 G4 F#4 E4 G4 F#4 E4 '.replace(/ /g, ':.5 ')}D4:1 r:3`,
      }),
    ],
  },

  {
    id: 'L17',
    t: '17. Six eight time',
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
    id: 'L18',
    t: '18. Play from chord names',
    learn: 'The letters over the music name the chord. Am is A minor: A, C and E.',
    nick: 'Chord names',
    hear: {from: 5, n: 1}, // A minor: the other three are known
    card: {
      big: 'Chords by name',
      keys: {48: 5, 52: 3, 55: 1},
      shapes: [
        {48: 5, 52: 3, 55: 1},
        {48: 5, 53: 2, 57: 1},
        {47: 5, 50: 3, 55: 1},
        {48: 5, 52: 3, 57: 1},
      ],
    },
    parts: [
      tune({
        id: 'L18a',
        kind: 'Chords',
        t: 'Four chords by name',
        bar: 4,
        bpm: 66,
        def: 0.5,
        lh: true,
        loop: true,
        sym: true,
        hand: {keys: {48: 5, 52: 3, 55: 1}, text: 'Left hand. Play the chord, then rock it.'},
        h: 'C Am F G',
        x: 'C3+E3+G3:2 C3 G3 E3 G3 C3+E3+A3:2 C3 A3 E3 A3 C3+F3+A3:2 C3 A3 F3 A3 B2+D3+G3:2 B2 G3 D3 G3',
      }),
      // the same notes as lesson 6. Until pickLeft works, the left hand has the plain chords to play
      // Until pickLeft works, the left hand has the plain chords to play
      tune({
        id: 'L18b',
        t: 'Amazing Grace, from chord names',
        parts: [
          ['Right hand', 1, 4, 1, 'The tune alone. It begins on the notes of C: G, C and E.', 'r'],
          ['Left hand', 1, 4, 1, 'The chords alone, by their names: the same four you just played.', 'l'],
          ['Both hands', 1, 4, 1, 'Now together. Two of the bars have a second chord, on beat 3.'],
          ['High line', 9, 12, 1, 'The tune starts on the high G, and F comes under it.'],
        ],
        src: 'New Britain, set by E. O. Excell, 1900. "Joy to the World", 1915, no. 209, read from a typed copy (Open Hymnal Project). Printed in G, moved to C. Left hand written for the game, its chords after Excell',
        bar: 3,
        pick: 1,
        hb: 1,
        bpm: 76,
        sym: true,
        pickLeft: true,
        rf: '1 353 54 31 21 353 52 5 3 5353 11 2442 11 353 54 3',
        hand: {
          keys: {48: 5, 52: 3, 55: 1, 67: 1, 72: 3, 74: 4, 76: 5},
          text: 'Read the chord names. Right thumb on the G above middle C.',
        },
        h: 'C C C C C G Am Am F C C C C C C C C G C C C C C C C C C C C C F F F C C C Am Am Am C C G C C C C C',
        right: `G4 C5:2 E5:.5 C5:.5 E5:2 D5 C5:2 A4 G4:2 G4 C5:2 E5:.5 C5:.5 E5:2 D5 G5:5 E5
          G5:1.5 E5:.5 G5:.5 E5:.5 C5:2 G4 A4:1.5 C5:.5 C5:.5 A4:.5 G4:2 G4 C5:2 E5:.5 C5:.5 E5:2 D5 C5:5`,
        left: `r C3+E3+G3:3 C3+E3+G3:2 B2+D3+G3 C3+E3+A3:2 C3+F3+A3 C3+E3+G3:3
          C3+E3+G3:3 C3+E3+G3:2 B2+D3+G3 C3+E3+G3:3 C3+E3+G3:3
          C3+E3+G3:3 C3+E3+G3:3 C3+F3+A3:3 C3+E3+G3:3
          C3+E3+A3:3 C3+E3+G3:2 B2+D3+G3 C3+E3+G3:3 C3+E3+G3:2`,
      }),
      er(1),
    ],
  },

  {
    id: 'L19',
    t: '19. Loud and soft',
    learn: 'Loud and soft. Start soft, and press a little harder with each note.',
    nick: 'Loud and soft',
    card: {
      big: 'Loud and soft',
      keys: {65: 1, 67: 2, 69: 3, 70: 4, 72: 5},
    },
    parts: [
      tune({
        id: 'L19a',
        kind: 'Drill',
        t: 'Grow and fade',
        k: -1,
        bar: 4,
        bpm: 70,
        pos: 31,
        allF: true,
        loop: true,
        dyn: [
          [0, 'p'],
          [1, '<'],
          [4, 'f'],
          [5, '>'],
          [8, 'p'],
          [9, '<'],
          [10, 'mf'],
          [11, '>'],
          [12, 'p'],
        ],
        phr: [
          [0, 7],
          [8, 12],
        ],
        hand: {
          keys: {65: 1, 67: 2, 69: 3, 70: 4, 72: 5},
          text: 'Right hand in F position. Start soft, grow, then fade.',
        },
        h: 'F C F F',
        x: 'F4 G4 A4 Bb4 C5 Bb4 A4 G4 F4 A4 C5 A4 F4:4',
      }),
      rl(2),
      // Moved up a whole step, from E flat to F. The sung melody and the piano's left hand: the two bars before the
      // singer, the piano's right hand and the grace notes are left out. phr follows the lines of the printed verse.
      // The source prints no loud and soft marks, so dyn is this lesson's own.
      tune({
        id: 'L19b',
        t: 'Lullaby (Brahms)',
        parts: [
          ['Left hand', 1, 4, 1, 'One note on each beat: low F, a jump up, then C.', 'l'],
          ['Right hand', 1, 4, 1, 'Short, short, long. Start soft, as you just practised.', 'r'],
          ['Both hands', 1, 4, 1, 'Keep the left hand softer than the tune.'],
          ['The big jump', 9, 12, 1, 'The tune jumps from F to the next F. Play a little louder there.'],
        ],
        src: 'ftp/BrahmsJ/O49/Wiegenlied/Wiegenlied-lys/Wiegenlied.ly bars 3-18 and the pickup, melody and lower',
        k: -1,
        bar: 3,
        pick: 1,
        bpm: 72,
        hand: {keys: {69: 1, 72: 2, 77: 5}, text: 'Right thumb on A. The left hand jumps from low F up to A.'},
        h: 'F F F C C C C F Bb F C F Bb F C F',
        dyn: [
          [-1, 'p'],
          [23, 'mf'],
          [26, '>'],
          [29, 'p'],
          [35, 'mf'],
          [38, '>'],
          [41, 'p'],
        ],
        phr: [
          [-1, 3],
          [5, 10],
          [11, 15],
          [17, 21],
          [23, 27],
          [29, 33],
          [35, 39],
          [41, 45],
        ],
        right: `A4:.5 A4:.5 C5:1.5 A4:.5 A4 C5 r A4:.5 C5:.5 F5 E5:1.5 D5:.5 D5 C5 G4:.5 A4:.5 Bb4 G4 G4:.5 A4:.5 Bb4 r G4:.5 Bb4:.5 E5:.5 D5:.5 C5 E5 F5 r
    F4:.5 F4:.5 F5:2 D5:.5 Bb4:.5 C5:2 A4:.5 F4:.5 Bb4 C5 D5 C5:2 F4:.5 F4:.5 F5:2 D5:.5 Bb4:.5 C5:2 A4:.5 F4:.5 Bb4 A4 G4 F4:2`,
        left: `C3 F2 A3 C3 F2 A3 C3 F2 C4 C3 F2 G3 C3 F2 G3 C3 F2 G3 C3 F2 C4 C3 F2 C4 F3
    F2 Bb3 Bb2 F2 A3 C3 F2 G3 C3 F2 A3 C3 F2 Bb3 Bb2 F2 A3 C3 F2 C4 C3 F2 C3+F3+A3`,
      }),
    ],
  },
];
