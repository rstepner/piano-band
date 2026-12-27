// The lessons of the pop city: the four-chord loop, waiting chords, changing key, seventh chords with the pedal, a ballad left hand.
//
// The tunes are from printed music. Their left hands were written for the game, but not that of the Gymnopédie.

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
const roll = 'D2 A2 D3:1 A2 E3 A3:1 B2 F#3 B3:1 F#2 C#3 F#3:1 G2 D3 G3:1 D2 A2 D3:1 G2 D3 G3:1 A2 E3 A3:1 ';

// ---------- Happy Birthday, from the eight notes it needs, low to high. The left hand from its chords, all but the last ----------
const birthR = notes => {
  const [c, d, e, f, g, a, b, high] = notes.split(' '),
    you = `${c}:.5 ${c}:.5 ${d} ${c} `;
  return `${you}${f} ${e}:2 ${you}${g} ${f}:2 ${c}:.5 ${c}:.5 ${high} ${a} ${f} ${e} ${d} ${b}:.5 ${b}:.5 ${a} ${f} ${g} ${f}:2 `;
};
const birthL = (one, five, four) => `${one}:3 ${five}:3 ${five}:3 ${one}:3 ${one}:3 ${four}:3 ${one}:2 ${five}:1 `;

// Gymnopédie: two bars of the left hand.
const gym = 'G2~3:1 ^B3+D4+F#4:2 D2~3:1 ^A3+C#4+F#4:2 ',
  gymThin = 'G2~3:1 ^B3+D4:2 D2~3:1 ^A3+C#4:2 ';

export const POP = [
  {
    t: 'The four-chord loop',
    learn: 'Four chords that fit many songs. The first one is C, with E at the bottom.',
    nick: 'Four chords',
    card: {
      big: 'Four chords, many songs',
      keys: {64: 1, 67: 2, 72: 5},
      shapes: [
        {64: 1, 67: 2, 72: 5},
        {62: 1, 67: 3, 71: 5},
        {64: 1, 69: 3, 72: 5},
        {65: 1, 69: 3, 72: 5},
      ],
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
        parts: [
          ['Left hand', 1, 4, 0, 'The same note twice, low and high: C, G, A, F.', 'l'],
          ['Both hands', 1, 4, 0, 'The four chords you just played, now one on every beat.'],
        ],
        src: SRC,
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
        parts: [['The loop in G', 1, 4, 0, 'The same four steps, starting on G: G, D, E minor, C.']],
        src: SRC,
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
    t: 'Waiting chords',
    learn: 'A chord that waits. G wants to go down to F sharp, and then it is home.',
    nick: 'Waiting chords',
    hear: {n: 2}, // the chord that waits, and the one it goes to
    card: {
      big: 'Waiting chords',
      keys: {62: 1, 67: 4, 69: 5},
      shapes: [
        {62: 1, 67: 4, 69: 5},
        {62: 1, 66: 3, 69: 5},
        {47: 3, 62: 1, 67: 3, 71: 5},
      ],
    },
    parts: [
      tune({
        id: 'L28a',
        kind: 'Chords',
        t: 'Wait, then home',
        why: 'sus4 in a name means that the chord waits. G/B is a G chord with a B at the bottom.',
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
        t: 'Amazing Grace, richer chords',
        parts: [
          ['Right hand', 1, 4, 1, 'You know this tune. Now it is in G.', 'r'],
          ['Left hand', 1, 4, 1, 'The chords alone, one or two in each bar.', 'l'],
          ['The waiting chord', 5, 8, 1, 'D waits, with a G in it, and then goes home. You just played this.'],
          ['Ending', 13, 16, 1, 'The last G chord waits too, with a C in it.'],
        ],
        src: 'New Britain, set by E. O. Excell, 1900. "Joy to the World", 1915, no. 209, read from a typed copy (Open Hymnal Project). Left hand written for the game: chords after Excell, the waiting chords are new',
        sym: true,
        k: 1,
        bar: 3,
        pick: 1,
        hb: 1,
        bpm: 72,
        rf: '1 353 54 31 21 353 52 5 3 5353 11 2442 11 353 54 3',
        hand: {
          keys: {43: 5, 50: 1, 62: 1, 67: 3, 69: 4, 71: 5},
          text: 'Left hand on low G and D. Right thumb on D.',
        },
        h: 'G G G G/D G/D D Em Em C G G G G G G G/D G/D D Dsus4 Dsus4 Dsus4 D D G/B G G G G/B G/B G/B C C C G G G Em Em G/D G/D G/D D Gsus4 Gsus4 Gsus4 G G',
        right: `D4 G4:2 B4:.5 G4:.5 B4:2 A4 G4:2 E4 D4:2 D4 G4:2 B4:.5 G4:.5 B4:2 A4 D5:5 B4
          D5:1.5 B4:.5 D5:.5 B4:.5 G4:2 D4 E4:1.5 G4:.5 G4:.5 E4:.5 D4:2 D4 G4:2 B4:.5 G4:.5 B4:2 A4 G4:5`,
        left: `r G2+D3:3 D3+G3+B3:2 D3+F#3+A3 E3+G3+B3:2 C3+E3+G3 G2+D3:3
          G2+D3:3 D3+G3+B3:2 D3+F#3+A3 D3+G3+A3:3 D3+F#3+A3:2 B2+G3
          G2+D3:3 B2+G3:3 C3+E3+G3:3 G2+D3:3
          E3+G3+B3:2 D3+G3+B3 D3+G3+B3:2 D3+F#3+A3 G2+C3+D3:3 G2+B2+D3:2`,
      }),
    ],
  },

  {
    t: 'Changing key',
    learn: 'The same five fingers in a new place. Here the thumb is on F.',
    nick: 'New keys',
    hear: {from: 5, n: 5}, // the same five fingers in their second place
    card: {
      big: 'Same shape, new place',
      keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
      shapes: [
        {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
        {65: 1, 67: 2, 69: 3, 70: 4, 72: 5},
        {67: 1, 69: 2, 71: 3, 72: 4, 74: 5},
      ],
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
        t: 'Happy Birthday in two keys',
        parts: [
          ['In F', 1, 4, 1, 'Your first place: thumb on C.'],
          ['The high C', 5, 8, 1, 'A jump up to C, and then down to F.'],
          ['In G', 9, 12, 1, 'The same song with the thumb on D. Now F is sharp.'],
          ['Ending in G', 13, 16, 1, 'The jump goes up to D now.'],
        ],
        src: 'Mildred and Patty Hill. "The Everyday Song Book", Chicago, 1927, no. 16, read from a typed copy (John Chambers). Printed in A flat, moved to F and G. Left hand and chords written for the game',
        keyAt: [
          [0, -1],
          [8, 1],
        ],
        k: -1,
        bar: 3,
        pick: 1,
        hb: 1,
        bpm: 88,
        rf: '112143 112154 1153121 443121'.repeat(2),
        hand: {
          keys: {48: 5, 53: 2, 57: 1, 60: 1, 62: 2, 64: 3, 65: 4},
          text: 'First in F. Then move both hands up one key, to G.',
        },
        h: 'F F F C C C C C C F F F F F F Bb Bb Bb F F C F F F G G G D D D D D D G G G G G G C C C G G D G G',
        left:
          'r ' +
          birthL('C3+F3+A3', 'C3+E3+G3', 'D3+F3+Bb3') +
          'C3+F3+A3:3 ' +
          birthL('D3+G3+B3', 'D3+F#3+A3', 'E3+G3+C4') +
          'D3+G3+B3:2',
        right: birthR('C4 D4 E4 F4 G4 A4 Bb4 C5') + birthR('D4 E4 F#4 G4 A4 B4 C5 D5'),
      }),
    ],
  },

  {
    t: 'Seventh chords',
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
        why: 'Ped. means: the right pedal goes down. It holds the low note while your hand jumps.',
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
          ['Left hand', 1, 4, 0, 'The jump you just practised: a low note, then the chord. pp means very soft.'],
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
    t: 'Pop ballad left hand',
    learn: 'The left hand for slow songs: low, middle, high, with fingers 5, 2 and 1.',
    nick: 'Ballad hand',
    card: {big: 'Low, middle, high', keys: {38: 5, 45: 2, 50: 1}},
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
        parts: [
          ['Left hand', 1, 4, 0, 'The rolling hand you just played, with the same eight chords.', 'l'],
          ['Slow tune', 1, 4, 0, 'One long note over each chord, mostly one key down at a time.'],
          ['Moving tune', 5, 9, 0, 'Now the tune moves with the left hand, two notes on a beat.'],
        ],
        src: CANON,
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
];
