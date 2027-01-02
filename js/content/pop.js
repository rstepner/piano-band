// The lessons of Seoul: changing key, one chord in three shapes, the four-chord loop, waiting chords, the pedal, seventh chords, a ballad left hand, ragtime.
//
// The tunes are from printed music. Their left hands were written for the game, but not that of the Gymnopédie.

import {SUSANNA} from './duets.js';
import {er} from './ear.js';
import {rl} from './reading.js';
import {tune} from './tune.js';

const SRC = 'Written for the game';

// ---------- the four-chord loop ----------
const four = (...chords) => chords.map(c => `${c} `.repeat(4)).join('');
const LOOPC = four('E4+G4+C5', 'D4+G4+B4', 'E4+A4+C5', 'F4+A4+C5'),
  LOWC = 'C3:4 G2:4 A2:4 F2:4 ',
  LOWG = 'G2:4 D3:4 E3:4 C3:4 ';
const LOOP = 'E4+G4+C5 E4+G4+C5 D4+G4+B4 D4+G4+B4 E4+A4+C5 E4+A4+C5 F4+A4+C5 F4+A4+C5',
  LOOP_HAND = {64: 1, 67: 2, 72: 5};
// Once through the same four chords in three styles, right after L26a (stylesPart() in play/rehearsal.js). feel: the word that is said before each
const inStyle = o =>
  tune({
    kind: 'Chords',
    t: `Four chords, ${o.feel.toLowerCase()}`,
    src: SRC,
    sym: true,
    bar: 4,
    def: 2,
    hand: {keys: LOOP_HAND, text: 'The four chords you just played.'},
    h: 'C G Am F',
    x: LOOP,
    ...o,
  });
export const STYLES = [
  inStyle({id: 'loopPop', feel: 'Pop', bpm: 80, groove: 'pop'}),
  inStyle({id: 'loopShuffle', feel: 'Shuffle', bpm: 80, groove: 'shuffle', swing: true}),
  inStyle({id: 'loopSlow', feel: 'Slow song', bpm: 60, groove: 'quiet'}),
];
const JAM = [8, 9, 10, 11, 12, 13, 14, 15]; // twice round with a chord on every beat or with a tune, twice round for your solo, and a last bar to land on

// ---------- Pachelbel, Canon in D: first with its own low notes, then in pop style ----------
const GROUND = 'D3 A2 B2 F#2 G2 D2 G2 A2 ',
  EIGHT = 'D A Bm F#m G D G A';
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

// Aura Lee: the left hand for four bars, two beats each
const AURA = 'C3 E3+G3 F2 D3+A3 C3+G3 G2+D3 C3 E3+G3 ';

// The Entertainer: patterns that come back.
const ragOpen = 'E4 C5:.5 E4 C5:.5 E4 ',
  ragClose = 'E5 C5 D5 E5:.5 B4 D5:.5 ',
  ragTurn = 'E5 C5 D5 E5:.5 C5 D5 C5 ';
const ragOpenL = 'C3 E3+G3+C4 G2 G3+Bb3+C4 F2 A3+C4 E2 ',
  ragCloseL = 'G2 E3+G3+C4 G2 F3+G3+B3 ';

export const POP = [
  {
    t: 'Changing key',
    learn: 'The same five fingers in a new place. Here the thumb is on F.',
    nick: 'Changing key',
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
    t: 'One chord, three shapes',
    learn: 'A chord can stand on any of its notes. This is D, with F sharp at the bottom.',
    nick: 'Three shapes',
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
    intro: [
      {
        say: 'Here the left hand goes down to low D, under the first short line below the bass staff. Press it.',
        press: 38,
        page: {k: 2, left: 'F#2 E2 D2:2'},
      },
    ],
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
        h: EIGHT,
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
        groove: 'quiet',
        def: 2,
        hand: {keys: {74: 5, 73: 4, 71: 3, 69: 2, 67: 1}, text: 'Right hand comes down from D, little finger first.'},
        h: [EIGHT, EIGHT, EIGHT, EIGHT, 'D D'].join(' '),
        left: GROUND.repeat(4) + 'D3 r',
        right: `D5 C#5 B4 A4 G4 F#4 G4 B4 F#4 A3 D4 F#4 B4 D5 B4 C#5 F#5 E5 D5 C#5 B4 A4 B4 C#5:1 C#5:1
    ${'D5 C#5 D5 D4 C#4 A4 E4 F#4 D4 D5 C#5 B4 C#5 F#4 A4 B4 G4 F#4 E4 G4 F#4 E4 D4 C#5 B4 A4 G4 F#4 E4 G4 F#4 E4 '.replace(/ /g, ':.5 ')}D4:1 r:3`,
      }),
    ],
  },

  {
    t: 'The four-chord loop',
    learn: 'Four chords that fit many songs. The first one is C, with E at the bottom.',
    nick: 'Four-chord loop',
    can: 'You can play the loop that many songs stand on, and a tune over it.',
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
        why: 'The letters over the music name each chord. Am is A minor. Most songbooks print songs this way.',
        src: SRC,
        sym: true,
        bar: 4,
        bpm: 70,
        groove: 'pop',
        def: 2,
        loop: true,
        styles: true,
        hand: {
          keys: LOOP_HAND,
          text: 'Right hand. Thumb on E, finger 2 on G, little finger on C. Then move as little as you can.',
        },
        h: 'C G Am F',
        x: LOOP,
      }),
      rl(1),
      // the same verse and chorus as in the lesson on three chords, so only the names are new
      tune({
        id: 'susannaNames',
        t: 'Oh! Susanna, from chord names',
        why: 'Most songbooks print it this way. You can now play from one.',
        parts: [
          ['First line', 1, 4, 1, 'One chord for each name. Two notes are enough: C and G for C.'],
          ['Chorus', 9, 12, 0, 'A new name: F. Play F and A, or F and C. Then back to C and G.'],
        ],
        src: SUSANNA.src,
        chart: 60,
        sym: true,
        bar: 4,
        pick: 1,
        hb: 2,
        bpm: 76,
        groove: 'pop',
        rf: '12 3445 4212 3321 212 3445 4212 3322 1 33 555 4421 212 3445 4212 3322 1',
        hand: {
          keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'Right thumb on middle C. C and D lead in, before beat 1.',
        },
        h: 'C C C C C C G G C C C C C G C C F F F F C C G G C C C C C G C C',
        right: SUSANNA.verse + SUSANNA.chorus,
      }),
      tune({
        id: 'L26b',
        t: 'Four-chord jam in C',
        parts: [
          [
            'Left hand',
            1,
            4,
            0,
            'One low note for each name over the music. Am is A minor, so play A. Let each one ring for four beats.',
            'l',
          ],
          ['Both hands', 1, 4, 0, 'The four chords you just played, now one on every beat.'],
        ],
        src: SRC,
        jam: {bars: JAM, notes: 'C D E G A'},
        sym: true,
        bar: 4,
        bpm: 88,
        groove: 'pop',
        hand: {
          keys: {48: 1, 43: 4, 45: 3, 41: 5, 64: 1, 67: 2, 72: 5},
          text: 'Left hand: thumb on C, little finger on F. One low note for each chord. Right hand: one chord on every beat.',
        },
        h: 'C G Am F C G Am F C G Am F C G Am F C',
        left: LOWC.repeat(4) + 'C3:4',
        right: LOOPC.repeat(2) + 'r:4 '.repeat(8) + 'E4+G4+C5:4',
      }),
      // eight bars of a tune over the loop, and then your solo. Its five notes are those of the solo, in one place of the hand
      tune({
        id: 'L26c',
        t: 'Umbrellas on Line Two',
        why: 'When a song is too high or too low to sing, you move its chords to another key.',
        parts: [
          [
            'Left hand',
            1,
            4,
            0,
            'The loop starts on G now, with the little finger. Open the hand a little, so that the thumb is over E.',
            'l',
          ],
          ['The tune', 1, 4, 0, 'In bars 1 and 3 the left hand comes first. The right one answers on beat 2.'],
          ['Its answer', 5, 8, 0, 'Now both hands begin each bar together. The right thumb stays on D.'],
        ],
        src: SRC,
        jam: {bars: JAM, notes: 'G A B D E'},
        sym: true,
        k: 1,
        bar: 4,
        bpm: 88,
        groove: 'pop',
        hand: {
          keys: {43: 5, 48: 3, 50: 2, 52: 1, 62: 1, 64: 2, 67: 3, 69: 4, 71: 5},
          text: 'The loop starts on G now: left little finger on G, thumb on E. Right hand: thumb on D, little finger on B.',
        },
        h: 'G D Em C G D Em C G D Em C G D Em C G',
        left: LOWG.repeat(4) + 'G2:4',
        right:
          'r B4 A4 B4 D4:3 r r B4 A4 B4 E4:3 r G4:2 B4 A4 A4:3 r E4:2 G4 A4 G4:4 ' + 'r:4 '.repeat(8) + 'G4:4',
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
        t: 'Wait then home',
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
    t: 'The pedal',
    learn: 'The right pedal holds the low note while your hand moves up to the chord.',
    nick: 'The pedal',
    needs: 'pedal',
    card: {big: 'The right pedal', keys: {48: 5, 52: 3, 55: 1}},
    hear: {n: 2},
    intro: [
      {
        say: 'Find the right pedal. Heel on the floor, toes on the pedal. Press it down now.',
        foot: true,
      },
      {
        say: 'Keep the foot down and press low C. It goes on sounding when you let the key go.',
        without:
          'The pedal on the right keeps every note sounding. If you have one, press it down with your foot. Then press low C.',
        press: 48,
      },
      {say: 'Which one is clean?', foot: 'hear'},
      {say: 'With the drums: up on 1, down on and. Four times.', foot: 'beat'},
      {
        say: 'Ped. and a line mean: pedal down. At the notch let it up, and press it again just after the new note. Press C.',
        press: 48,
        page: {left: 'C3:2 E3+G3:2 G2:2 D3+G3:2', pedal: [0, 4]},
      },
    ],
    parts: [
      tune({
        id: 'pedalDown',
        kind: 'Drill',
        t: 'Low note, pedal, chord',
        why: 'The pedal holds the low note while your hand jumps. No pedal on your piano? Then let the low note go.',
        src: SRC,
        bar: 4,
        hb: 2,
        bpm: 60,
        def: 2,
        lh: true,
        pedal: [0, 4, 8, 10, 12],
        hand: {
          keys: {48: 5, 52: 3, 55: 1},
          text: 'Left hand: low note, then two notes over it. The foot goes up and down again at each notch in the line.',
        },
        h: 'C C Dm/F Dm/F C G C C',
        x: AURA,
      }),
      tune({
        id: 'auraPedal',
        t: 'Aura Lee, with pedal (Poulton)',
        parts: [
          ['Right hand', 1, 4, 0, 'The tune the flute had. Five keys, with the thumb on G.', 'r'],
          ['Both hands', 1, 4, 0, 'A new pedal in each bar, and two in bar 3.'],
          ['Second line', 5, 8, 0, 'The same chords again, and the tune comes home to C.'],
        ],
        src: 'The tune of aura (studio.js). Left hand written for the game',
        bar: 4,
        hb: 2,
        bpm: 72,
        pedal: [0, 4, 8, 10, 12, 16, 20, 24, 26, 28],
        rf: '1434 525 4323 4 1434 525 4323 4',
        hand: {
          keys: {48: 5, 52: 3, 55: 1, 67: 1, 69: 2, 71: 3, 72: 4, 74: 5},
          text: 'Right thumb on G, one finger for each key. Left little finger on C.',
        },
        h: 'C C Dm/F Dm/F C G C C C C Dm/F Dm/F C G C C',
        right: 'G4 C5 B4 C5 D5 A4 D5:2 C5 B4 A4 B4 C5:4 '.repeat(2).trim(),
        left: AURA.repeat(2).replace(/ /g, ':2 ').trim(),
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
        groove: 'quiet',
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
    t: 'Ballad left hand',
    learn: 'The left hand for slow songs: low, middle, high, with fingers 5, 2 and 1.',
    nick: 'Ballad left hand',
    card: {big: 'Low, middle, high', keys: {38: 5, 45: 2, 50: 1}},
    parts: [
      tune({
        id: 'L27a',
        kind: 'Drill',
        t: 'Rolling left hand',
        src: SRC,
        sym: true,
        k: 2,
        bar: 4,
        hb: 2,
        bpm: 60,
        groove: 'pop',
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
      rl(3, true),
      tune({
        id: 'L27b',
        t: 'Canon in D, pop style (Pachelbel)',
        parts: [
          ['Left hand', 1, 4, 0, 'The rolling hand you just played, with the same eight chords.', 'l'],
          ['Slow tune', 1, 4, 0, 'One long note over each chord, mostly one key down at a time.'],
          ['Moving tune', 5, 9, 0, 'Now the tune moves with the left hand, two notes on a beat.'],
        ],
        src: CANON,
        sym: true,
        k: 2,
        bar: 4,
        hb: 2,
        bpm: 72,
        groove: 'pop',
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
    t: 'Ragtime',
    learn: 'Ragtime left hand. Finger 5 plays a low note, then the hand jumps up to the chord.',
    nick: 'Ragtime',
    hear: {n: 4}, // low, chord, low, chord
    card: {big: 'Ragtime left hand', keys: {48: 5, 52: 5, 55: 3, 60: 1}},
    intro: [
      {
        say: 'The rest with two hooks is as short: a quarter of a beat. Then three notes fill the beat. Press D.',
        press: 62,
        page: {right: 'r:.25 D4:.25 E4:.25 F4:.25 G4', pick: -0.25}, // below 0: the rest is printed
      },
      {
        say: 'Near the end the left hand goes down to low C, on the second short line below the staff. Press it.',
        press: 36,
        page: {left: 'E2 D2 C2:2'},
      },
    ],
    parts: [
      tune({
        id: 'L22a',
        kind: 'Drill',
        t: 'Low note then chord',
        bar: 2,
        bpm: 60,
        groove: 'rag',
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
        t: 'Between the beats, both hands',
        bar: 2,
        bpm: 50,
        groove: 'rag',
        def: 0.5,
        loop: true,
        hand: {keys: {48: 5, 67: 1, 72: 4}, text: 'The left hand keeps the beat. The right hand plays in between.'},
        h: 'C C',
        left: 'C3 E3+G3+C4 G2 E3+G3+C4 C3 E3+G3+C4 C3:1',
        right: 'G4:.25 C5 G4:.25 G4:.25 C5 G4:.25 G4:.25 C5 G4:.25 C5:1',
      }),
      er(0, undefined, 'offbeat'),
      // Left out: in the right hand, all but the lowest note of each octave or chord, which leaves the tune of rag (songs.js).
      // In the left hand, the upper note of each octave, the low D of the chord in bar 11, and the pickup chord.
      // Also the three notes at the end that lead on to the next part of the piece.
      tune({
        id: 'L22b',
        t: 'The Entertainer (Joplin)',
        parts: [
          ['Left hand', 1, 4, 0.5, 'Low note, then chord, as you just played. Only the low note moves more.', 'l'],
          ['Both hands', 1, 4, 0.5, 'The right hand is The Entertainer you know.'],
          ['Second line', 5, 8, 0.5, 'The left hand steps down here: F, E, E flat, D.'],
          ['Round and round', 13, 16, 0.5, 'The tune goes round, and the left hand steps down from C to G.'],
        ],
        bar: 2,
        pick: 0.5,
        bpm: 60,
        groove: 'rag',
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
    ],
  },
];
