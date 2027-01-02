// The concert pieces, as text.

import {parse} from '../music.js';
import {tune} from './tune.js';

// The five notes of each bar of the Prelude, from the bottom up. The left hand has the first two, the right hand goes twice over the others, and all of it comes two times.
const BACH =
  'C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5|B3 C4 E4 G4 C5|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4';
const twice = half =>
  BACH.split('|')
    .map(b => `${half(...b.split(' '))} `.repeat(2))
    .join('');
const elise = 'E5 D#5 E5 B4 D5 C5 A2+A4~1 E3 A3 C4 E4 A4 E2+B4~1 E3 G#3 ';
const king = 'B3 C#4 D4 E4 F#4 D4 F#4:1 E#4 C#4 E#4:1 E4 C4 E4:1 B3 C#4 D4 E4 F#4 D4 F#4 B4 A4 F#4 D4 F#4 A4:2 ';
export const up8 = s => s.replace(/([A-G]#?)(\d)/g, (_, l, o) => l + (+o + 1));
const rag = 'E4 C5:.5 E4 C5:.5 E4 ';
const rag2 = rag + 'C5:1.5 C5 D5 D#5 E5 C5 D5 E5:.5 B4 D5:.5 ';
const rag3 = 'E5 C5 D5 E5:.5 C5 D5 C5 ';
const twinkle = 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 ';
const twinkle2 = 'G4 G4 F4 F4 E4 E4 D4:2 ';
export const SONGS = [
  {
    id: 'elise',
    t: 'Für Elise, opening (Beethoven)',
    parts: [
      [
        'The first turn',
        1,
        2,
        1,
        'Three eighth notes fill a bar. E and D sharp take turns: a natural sign makes D plain again.',
      ],
      ['The answer', 3, 4, 0, 'The same move on E major, with G sharp, and back to A minor.'],
      ['Ending', 7, 8, 0, 'The bar on E major again. Then C, B, and home to A.'],
    ],
    bar: 3,
    q: 2,
    pick: 1,
    def: 0.5,
    bpm: 120,
    groove: 'quietFast',
    h: 'Am Am E Am Am Am E Am',
    x: 'E5 D#5 ' + elise + 'E4 G#4 B4 A2+C5~1 E3 A3 E4 E5 D#5 ' + elise + 'E4 C5 B4 A2+A4~2 E3 A3~.5:2',
  },
  // The big piece of the studio: its lessons bring it in layers (layers.js).
  tune({
    id: 'prelude',
    t: 'Prelude in C, first part (Bach)',
    taught: true,
    parts: [
      [
        'First shapes',
        1,
        4,
        0,
        'A broken chord in every bar, now four notes to a beat. These are sixteenth notes: they have two beams.',
      ],
      ['Higher shapes', 5, 8, 0, 'The same pattern. The right hand goes up to the high A, and F sharp comes in.'],
      [
        'Low notes',
        9,
        12,
        0,
        'The left hand goes down to A, D and G, then home to C. Each staff has rests while the other plays.',
      ],
    ],
    bar: 4,
    src: 'ftp/BachJS/BWV846/wtk1-prelude1/wtk1-prelude1.ly bars 1-11. The long notes of the left hand made short, and the last bar written for the game',
    def: 0.25,
    bpm: 56,
    h: 'C Dm G C Am D G C Am D G C',
    left: twice((a, b) => `${a} ${b} r:1.5`) + 'C3:4',
    right: twice((a, b, c, d, e) => `r:.5 ${c} ${d} ${e} ${c} ${d} ${e}`) + 'C4:4',
  }),
  {
    id: 'minuet',
    t: 'Minuet in G, right hand (Petzold)',
    k: 1,
    bar: 3,
    q: 1,
    pick: 0,
    def: 0.5,
    bpm: 100,
    h: 'G G C G Am G D D G G C G Am G D G',
    x:
      'D5:1 G4 A4 B4 C5 D5:1 G4:1 G4:1 E5:1 C5 D5 E5 F#5 G5:1 G4:1 G4:1 C5:1 D5 C5 B4 A4 B4:1 C5 B4 A4 G4 F#4:1 G4 A4 B4 G4 A4:3 ' +
      'D5:1 G4 A4 B4 C5 D5:1 G4:1 G4:1 E5:1 C5 D5 E5 F#5 G5:1 G4:1 G4:1 C5:1 D5 C5 B4 A4 B4:1 C5 B4 A4 G4 A4:1 B4 A4 G4 F#4 G4:3',
  },
  tune({
    id: 'rag',
    t: 'The Entertainer, first version (Joplin)',
    parts: [
      ['First line', 1, 4, 0.5, 'E and C take turns, and C comes between the beats. Then a quick run up to E.', 'r'],
      ['Left hand', 1, 8, 0, 'One note in each bar, right on beat 1: C, F, G and D, in C position.', 'l'],
      ['Both hands', 1, 4, 0.5, 'The left hand is your beat. The long notes of the tune come in between.'],
      ['Second line', 5, 8, 0.5, 'The same start. Then from F sharp up in skips, and a stop on D.'],
      ['Round and round', 13, 16, 0.5, 'E, C, D, E goes round two times. Then the ending you know.'],
    ],
    src: 'The tune of L22b (pop.js). Left hand written for the game',
    bar: 2,
    q: 1,
    pick: 0.5,
    def: 0.25,
    bpm: 66,
    groove: 'rag',
    h: 'C F G C C F D G C F G C C F G C',
    left: 'r:.5 ' + 'CFGCCFDGCFGCCFGC'.replace(/./g, c => `${c}3:2 `),
    right:
      'D4 D#4 ' +
      rag2 +
      'C5:1.5 D4 D#4 ' +
      rag +
      'C5:1.75 A4 G4 F#4 A4 C5 E5:.5 D5 C5 A4 D5:1.5 D4 D#4 ' +
      rag2 +
      'C5:1.5 C5 D5 ' +
      rag3 +
      rag3 +
      'E5 C5 D5 E5:.5 B4 D5:.5 C5:2',
  }),
  {
    id: 'king',
    t: 'Mountain King (Grieg)',
    parts: [
      ['Up the scale', 1, 2, 0, 'Start very softly, and keep your fingers close to the keys.'],
      ['The top', 3, 4, 0, 'The same start, then up to B and back through the notes of a D chord.'],
      ['One octave up', 5, 8, 0, 'All of it again, one octave higher.'],
    ],
    k: 2,
    bar: 4,
    q: 1,
    pick: 0,
    def: 0.5,
    bpm: 100,
    h: 'Bm Bm Bm D Bm Bm Bm D',
    x: king + up8(king),
  },
  tune({
    id: 'star',
    t: 'Twinkle Twinkle Little Star',
    // As it is sung: one long note where Mozart prints two short ones, and without the small E before the last C of a line.
    src: 'ftp/MozartWA/KV265/guitar-duo-complete/guitar-duo-complete-lys/guitar-duo-complete.ly, the theme, bars 1 to 24',
    bar: 4,
    hb: 2,
    bpm: 90,
    pos: 28,
    h: 'C C F C F C G C C F C G C F C G C C F C F C G C',
    x: twinkle + twinkle2 + twinkle2 + twinkle,
  }),
  // Three notes to a beat: the right hand plays them first, then hands them to the left and sings the tune.
  tune({
    id: 'moonEasy',
    t: 'Moonlight Sonata, easy (Beethoven)',
    parts: [
      ['Right hand', 1, 4, 0, 'Three notes on each beat, all in one shape at a time: fingers 1, 3 and 5.', 'r'],
      ['Both hands', 1, 4, 0, 'One long low note under the groups. The pedal holds it.'],
      ['The tune', 5, 7, 0, 'The groups go to the left hand, and the right hand sings a tune over them.'],
      ['Ending', 8, 9, 0, 'The left hand goes on alone, evenly, and the tune comes to rest on G.'],
    ],
    src: 'Op. 27 no. 2, first movement, bars 1 to 9. Durand, Paris, 1915, page 244 (github.com/craigsapp/beethoven-piano-sonatas). Moved from C sharp minor to E minor, and made easier for the game: single bass notes, and from bar 5 the three-note groups in the left hand',
    k: 1,
    bar: 4,
    sig: [2, 2],
    hb: 1,
    bpm: 50,
    groove: 'quiet',
    def: 1 / 3,
    dyn: [[0, 'pp']],
    // at each new bass note, as in the real one (classical.js)
    pedal: [0, 4, 8, 10, 12, 14, 16, 20, 24, 26, 28, 30, 32],
    rf: '135'.repeat(12) + '125 135 134 135 125' + '33 333 34 325 1',
    hand: {
      keys: {45: 5, 47: 4, 48: 3, 50: 2, 52: 1, 59: 1, 64: 3, 67: 5},
      text: 'Right thumb on B, left thumb on E. In bar 5 the left hand takes over the groups of three.',
    },
    h:
      'Em Em Em Em Em/D Em/D Em/D Em/D C C F/A F/A B7 Em/B Bsus4 B7 ' +
      'Em Em Em Em B7/D# B7/D# B7/D# B7/D# Em Em Am Am G/D G/D D7 D7 G G G G',
    left:
      'E3:4 D3:4 C3:2 A2:2 B2:2 B2:2 E3:1 ' +
      'B2 E3 G3 '.repeat(3) +
      'B2 F#3 A3 '.repeat(4) +
      'B2 E3 G3 '.repeat(2) +
      'C3 E3 A3 '.repeat(2) +
      'B2 D3 G3 '.repeat(2) +
      'C3 D3 F#3 '.repeat(2) +
      'B2 D3 G3 '.repeat(4),
    right:
      'B3 E4 G4 '.repeat(8) +
      'C4 E4 G4 '.repeat(2) +
      'C4 F4 A4 '.repeat(2) +
      'B3 D#4 A4 B3 E4 G4 B3 E4 F#4 A3 D#4 F#4 G3 B3 E4 ' +
      'r:2 B4:.75 B4:.25 B4:3 B4:.75 B4:.25 B4:2 C5:2 B4:2 A4:1 D5:1 G4:1 r:3',
  }),
  tune({
    id: 'L11b',
    t: 'Ode to Joy in D',
    // No lesson has it: it has no C sharp.
    taught: true,
    parts: [
      ['The tune in D', 1, 4, 0, 'Ode to Joy again. Thumb on D, on the first five notes of your D scale.'],
      ['New ending', 7, 8, 0, 'The same steps as the Ode to Joy you know, and it stops on D.'],
    ],
    k: 2,
    bar: 4,
    bpm: 80,
    pos: 29,
    hand: {
      keys: {62: 1, 64: 2, 66: 3, 67: 4, 69: 5},
      text: 'Right hand in D position: thumb on D, finger 3 on F sharp.',
    },
    h: 'D D D A D D D D',
    x: 'F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 F#4:1.5 E4:.5 E4:2 F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4:1.5 D4:.5 D4:2',
  }),
  tune({
    id: 'L2b',
    t: 'Jingle Bells',
    // The lessons have it made even (bellsEven), and this is the one for the gig.
    taught: true,
    parts: [
      ['One key', 1, 2, 0, 'Short, short, long, all on E: this is as you know it.'],
      ['The jump', 3, 4, 0, 'E up to G, then down to C. The C has a dot here, and a quick D follows it.'],
      ['Ending', 5, 8, 0, 'First F, then E, with two quick notes. Then down to D and up to G.'],
    ],
    bar: 4,
    bpm: 90,
    pos: 28,
    hand: {
      keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
      text: 'Right hand in C position: thumb on middle C, one finger per key.',
    },
    h: 'C C C C F C G G',
    x: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2',
  }),
  tune({
    id: 'joyLeft',
    t: 'Joy to the World, left hand',
    // Lesson 14 ended with it once (walkC), and an old save may have it.
    taught: true,
    parts: [
      ['Down the scale', 1, 4, 0, 'The scale you just played, from the top to the bottom.'],
      ['Back up', 5, 7, 0.5, 'From G back up to middle C, one key at a time.'],
    ],
    src: 'The tune of L4b, one octave lower',
    bar: 2,
    bpm: 70,
    lh: true,
    f: '12312345 133221',
    hand: {
      keys: {60: 1, 59: 2, 57: 3, 55: 1, 53: 2},
      text: 'Left hand. Thumb on middle C, then come down the whole scale.',
    },
    h: 'C C G C F G C',
    x: 'C4 B3:.5 A3:.5 G3:1.5 F3:.5 E3 D3 C3:1.5 G3:.5 A3:1.5 A3:.5 B3:1.5 B3:.5 C4:2',
  }),
  tune({
    id: 'joyD',
    t: 'Joy to the World in D',
    // The lesson on D major ended with it once (shenandoah), and an old save may have it.
    taught: true,
    parts: [
      ['Down the scale', 1, 4, 0, 'The tune you know, down your D scale. Finger 4 is on C sharp.', 'r'],
      ['Both hands', 1, 4, 0, 'The left hand holds one note in each bar: D, D, A, D.'],
      ['Back up', 5, 7, 0.5, 'From A back up to the high D, over G, A and D.'],
    ],
    src: 'The tune and the left hand of L4b, moved up to D',
    k: 2,
    bar: 2,
    bpm: 70,
    rf: '54321321 233445',
    hand: {
      keys: {50: 5, 55: 2, 57: 1, 74: 5, 73: 4, 71: 3, 69: 2, 67: 1},
      text: 'Right hand: finger 5 on the high D, then down the whole scale. Left little finger on D.',
    },
    h: 'D D A D G A D',
    right: 'D5 C#5:.5 B4:.5 A4:1.5 G4:.5 F#4 E4 D4:1.5 A4:.5 B4:1.5 B4:.5 C#5:1.5 C#5:.5 D5:2',
    left: 'D3:2 D3:2 A3:2 D3:2 G3:2 A3:2 D3:2',
  }),
];
SONGS.forEach(s => (s.ev ??= parse(s.x, s.def)));
