// The lessons of New Orleans: notes between the beats, the blues scale, swing, two-note chords. The Entertainer and When the Saints are from printed music, the rest was written for the game.

import {er} from './ear.js';
import {rl} from './reading.js';
import {tune} from './tune.js';

const SRC = 'Written for the game';
// The blues scale of C. The thumb goes under after finger 4.
const BLUES = {60: 1, 63: 2, 65: 3, 66: 4, 67: 1, 70: 2, 72: 3};

// Swing: one bar of the shuffle on each chord, and When the Saints.
const shC = 'C3+G3 C3+G3 C3+A3 C3+A3 C3+G3 C3+G3 C3+A3 C3+A3 ',
  shF = 'F2+C3 F2+C3 F2+D3 F2+D3 F2+C3 F2+C3 F2+D3 F2+D3 ',
  shG = 'G2+D3 G2+D3 G2+E3 G2+E3 G2+D3 G2+D3 G2+E3 G2+E3 ',
  half = 'C3+G3 C3+G3 C3+A3 C3+A3 G2+D3 G2+D3 G2+E3 G2+E3 ', // half a bar of C, half a bar of G
  // all but the last note
  saints = `C4 E4 F4 G4:2.5 C4 E4 F4 G4:2.5 C4 E4 F4 G4:2.5 E4 C4 E4 D4:3
    E4 D4 C4:1.5 C4 E4:1 G4 G4 G4 F4:2.5 E4 F4 G4:1.5 E4 C4:1 D4:1 `;

// Two-note chords: two notes a chord, and two bars that come back.
const F7 = 'F2+Eb3 ',
  Bb7 = 'Bb2+Ab3 ',
  C7 = 'C3+Bb3 ',
  ask = 'F4 Ab4 Bb4:1 C5:2 ',
  reply = 'Bb4 Ab4 F4:3 ';

// The smaller solo, for who played nothing in Your blues solo (small): four bars and two notes. It is in no lesson.
export const SMALL_SOLOS = [
  tune({
    id: 'soloFour',
    kind: 'Jam',
    t: 'Your solo, four bars',
    src: SRC,
    jam: {bars: [0, 1, 2, 3], notes: 'C Eb'},
    bar: 4,
    bpm: 84,
    def: 4,
    hand: {
      keys: {48: 1, 60: 1, 63: 2},
      text: 'Left hand: one low C for each bar. Right hand: C and E flat, as few as you like.',
    },
    h: 'C7 C7 C7 C7 C7',
    left: 'C3 C3 C3 C3 C3',
    right: 'r '.repeat(4) + 'C4',
  }),
];

export const JAZZ = [
  {
    t: 'Off the beat',
    learn: 'Short, long, short. The long note comes between the beats: that is syncopation.',
    nick: 'Off the beat',
    card: {big: 'Between the beats', keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5}},
    intro: [
      {
        say: 'Keep your foot on the beat. The long note falls between two taps. Play it back on C.',
        without: 'Listen to the drums. The long note falls between two taps of your foot. Press C.',
        press: 60,
        echo: ['1 1 2', '.5 1 .5 2', '.5 1 .5 1 1', '.5 1 .5 .5 1 .5'],
        bpm: 88,
      },
    ],
    parts: [
      tune({
        id: 'offBeat',
        kind: 'Drill',
        t: 'Long between two short ones',
        why: 'The Entertainer starts with this rhythm.',
        src: SRC,
        bar: 2,
        bpm: 50,
        groove: 'rag',
        def: 0.25,
        pos: 28,
        allF: true,
        loop: true,
        drum: true,
        hand: {
          keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'Right hand in C position. Tap your foot on each beat: the long note comes between two taps.',
        },
        h: 'C G7 C C',
        x: 'C4 E4:.5 C4 E4:1 D4 F4:.5 D4 F4:1 E4 G4:.5 E4 G4:.5 E4:.5 C4 E4:.5 C4 C4:1',
      }),
      er(0, undefined, 'offbeat'),
      'rag',
    ],
  },

  {
    t: 'The blues scale',
    learn: 'The blues scale. F sharp slips in between F and G, then the thumb goes under.',
    nick: 'Blues scale',
    can: 'You made up a solo over twelve bars of blues.',
    card: {big: 'The blues scale', keys: BLUES},
    parts: [
      tune({
        id: 'L23a',
        kind: 'Scale',
        t: 'C blues scale',
        src: SRC,
        bar: 4,
        bpm: 60,
        def: 0.5,
        allF: true,
        loop: true,
        f: '1234123 214321',
        hand: {keys: BLUES, text: 'Right hand. Thumb on middle C, then the thumb goes under to G.'},
        h: 'C7 C7',
        x: 'C4 Eb4 F4 F#4 G4 Bb4 C5 Bb4 G4 F#4 F4 Eb4 C4:2',
      }),
      er(0, undefined, 'blues'),
      tune({
        id: 'L23b',
        t: 'Call and answer',
        src: SRC,
        calls: [0, 2, 4, 6],
        bar: 4,
        bpm: 70,
        def: 0.5,
        allF: true,
        f: '1231 1231 14321 14321 34121 34121 321321 321321',
        hand: {keys: BLUES, text: 'Right hand. The band plays one bar. Play the same bar back.'},
        h: 'C7 C7 F7 F7 C7 C7 C7 C7',
        x: ['C4 Eb4 F4:1 C4:2 ', 'G4 F#4 F4 Eb4 C4:2 ', 'F4 F#4 G4:1 Bb4:1 G4:1 ', 'C5:1 Bb4 G4 F4 Eb4 C4:1 ']
          .map(b => b + b)
          .join(''),
      }),
      // the way to the solo over twelve bars: first a rhythm on one key, then three keys, and the left hand has nothing to do yet
      tune({
        id: 'bluesOne',
        kind: 'Jam',
        t: 'One note, your rhythm',
        src: SRC,
        calls: [0, 2, 4, 6],
        jam: {bars: [1, 3, 5, 7], notes: 'C', low: 72, high: 72},
        bar: 4,
        bpm: 84,
        hand: {keys: {72: 3}, text: 'One note is enough. Play with its rhythm, and leave gaps.'},
        h: 'C7 C7 F7 F7 C7 C7 G7 C7 C7',
        right:
          'C5 C5 C5:2 r:4 C5:.5 C5:.5 C5 r:2 r:4 ' + // each bar of the band, and then one of yours
          'C5:1.5 C5:.5 C5:2 r:4 r:1 C5 C5 r:1 r:4 C5:4',
      }),
      tune({
        id: 'bluesThree',
        kind: 'Jam',
        t: 'Three notes',
        src: SRC,
        calls: [0, 2, 4, 6],
        jam: {bars: [1, 3, 5, 7], notes: 'C Eb F', low: 60, high: 65},
        bar: 4,
        bpm: 84,
        hand: {
          keys: {60: 1, 63: 2, 65: 3},
          text: 'Answer with three notes. You can use the rhythm you just heard.',
        },
        h: 'C7 C7 F7 F7 C7 C7 G7 C7 C7',
        right:
          'C4 Eb4 F4:2 r:4 F4 Eb4 C4:2 r:4 ' +
          'C4 C4 Eb4:2 r:4 F4:.5 Eb4:.5 C4 r:2 r:4 C4:4',
      }),
      // once round the blues to make up a solo over, with one low note a bar, and a last note to land on
      tune({
        id: 'L23c',
        t: 'Your blues solo',
        src: SRC,
        small: 'soloFour',
        jam: {bars: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], notes: 'C Eb F F# G Bb'},
        sym: true,
        bar: 4,
        bpm: 84,
        def: 4,
        hand: {
          keys: {41: 5, 43: 4, 48: 1, ...BLUES},
          text: 'Left hand: one low note for each bar. Right hand: start with one note, then three, then all six.',
        },
        h: 'C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 C7 C7',
        left: 'C3 C3 C3 C3 F2 F2 C3 C3 G2 F2 C3 C3 C3',
        right: 'r '.repeat(12) + 'C4',
      }),
    ],
  },

  // The usual fingers for this shuffle are 5 and 2, then 5 and 1: the thumb takes the higher key.
  {
    t: 'Swing',
    learn: 'Swing. In each pair the first one is long and the second one is short.',
    nick: 'Swing',
    card: {
      big: 'Swing',
      keys: {48: 5, 55: 2, 57: 1},
      shapes: [
        {48: 5, 55: 2},
        {48: 5, 57: 1},
      ],
    },
    intro: [
      {
        say: 'Say it with the drummer: loong-short, loong-short. Then play it back on C.',
        without: 'Listen to the drums: loong-short, loong-short. Press C.',
        press: 60,
        echo: ['1 1 2', '.5 .5 1 2', '.5 .5 .5 .5 2', '1 .5 .5 1 1'],
        bpm: 70,
        swing: true,
      },
      {
        say: 'This sign means swing. In each pair the first note is longer: loong-short. Press middle C.',
        press: 60,
        page: {right: 'C4:.5 C4:.5 C4:.5 C4:.5 C4:2', swing: true},
      },
    ],
    parts: [
      tune({
        id: 'L24a',
        kind: 'Drill',
        t: 'Shuffle in the left hand',
        src: SRC,
        swing: true,
        bar: 4,
        bpm: 70,
        groove: 'shuffle',
        def: 0.5,
        lh: true,
        loop: true,
        drum: true,
        hand: {
          keys: {48: 5, 55: 2, 57: 1},
          text: 'Left hand. Little finger stays on C. Finger 2 and the thumb take turns.',
        },
        h: 'C7 F7 C7 G7',
        x: shC + shF + shC + shG,
      }),
      rl(0),
      tune({
        id: 'L24b',
        t: 'When the Saints Go Marching In',
        parts: [
          ['Left hand', 1, 4, 1.5, 'Your shuffle alone: three bars on C, then one on G.', 'l'],
          ['Right hand', 1, 4, 1.5, 'Say it while you play: loong-short, loong-short. C, E, F and a long G.', 'r'],
          ['Both hands', 1, 4, 1.5, 'Let the shuffle go by itself, and put the tune on top.'],
          ['Ending', 13, 16, 1, 'The shuffle moves to F. Then C and G share one bar.'],
        ],
        src: 'The tune as sung today, from two prints, moved to C: Edward Boatner, "Spirituals Triumphant, Old and New", 1927, no. 33 (pickup, bars 1, 2, 4 and the start of 5) and R. E. Winsett, "Soul Inspiring Songs", 1929, no. 183 (the rest). Left hand and chords written for the game',
        swing: true,
        bar: 4,
        pick: 1.5,
        hb: 2,
        bpm: 84,
        groove: 'shuffle',
        def: 0.5,
        rf: '134 5134 5134 5313 232 11355 5434 5312 1'.repeat(2),
        hand: {
          keys: {48: 5, 55: 2, 57: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'The left hand keeps the shuffle going. Right thumb on middle C: one finger for each key.',
        },
        h: 'C C C C C C G7 G7 C7 C7 F7 F7 C G7 C C C C C C C C G7 G7 C7 C7 F7 F7 C G7 C C',
        left: `r:1.5 ${shC.repeat(3)}${shG}${shC}${shF}${half}${shC}${shC.repeat(3)}${shG}${shC}${shF}${half}C3+G3 C3+G3 C3+A3 C3+A3 C3+G3`,
        right: saints + 'C4:2.5 ' + saints + 'C4:2.5',
      }),
    ],
  },

  {
    t: 'Two-note chords',
    learn: 'Two notes are enough for a blues chord. Little finger and thumb play F and E flat.',
    nick: 'Two-note chords',
    can: 'You can play a twelve-bar blues.',
    card: {
      big: 'Two-note chords',
      keys: {41: 5, 51: 1},
      shapes: [
        {41: 5, 51: 1},
        {46: 5, 56: 1},
        {48: 5, 58: 1},
      ],
    },
    parts: [
      tune({
        id: 'L25a',
        kind: 'Chords',
        t: 'Two-note chords',
        src: SRC,
        sym: true,
        k: -1,
        bar: 4,
        bpm: 70,
        groove: 'shuffle',
        def: 2,
        lh: true,
        loop: true,
        hand: {
          keys: {41: 5, 51: 1},
          text: 'Left hand. Little finger and thumb. Keep the shape, and let go between two chords.',
        },
        h: 'F7 Bb7 F7 C7',
        x: (F7 + F7 + Bb7 + Bb7 + F7 + F7 + C7 + C7).trim(),
      }),
      rl(2, true),
      // Once round the blues, then trading fours: you solo, the band answers, you solo. The last note is where you land.
      tune({
        id: 'L25b',
        t: 'Blues in F',
        why: 'Twelve bars: four at home on F, two away and two back, then two and two.',
        parts: [
          ['Ask and answer', 1, 4, 0, 'F, A flat, B flat, C goes up like a question. Then the answer comes down.'],
          ['On B flat', 5, 8, 0, 'The same five keys. Your left hand moves its shape up, and then back.'],
          ['From the top', 9, 12, 0, 'The last four of twelve bars: C, B flat, then two on F. The tune starts high.'],
        ],
        src: SRC,
        calls: [16, 17, 18, 19],
        jam: {bars: [12, 13, 14, 15, 20, 21, 22, 23], notes: 'F Ab Bb B C Eb'},
        sym: true,
        swing: true,
        k: -1,
        bar: 4,
        bpm: 96,
        groove: 'shuffle',
        def: 0.5,
        rf: '1234 321 12345 431 1232 321 1234 321 4454 3342 123454 321 345432 1213 454321 121 1',
        hand: {
          keys: {41: 5, 51: 1, 65: 1, 68: 2, 70: 3, 72: 4, 75: 5},
          text: 'Right thumb on F. All five fingers stay on their keys.',
        },
        h: 'F7 F7 F7 F7 Bb7 Bb7 F7 F7 C7 Bb7 F7 F7 F7 F7 F7 F7 Bb7 Bb7 F7 F7 C7 Bb7 F7 F7 F7',
        left: (
          F7.repeat(4) +
          Bb7.repeat(2) +
          F7.repeat(2) +
          C7 +
          Bb7 +
          F7.repeat(6) +
          Bb7.repeat(2) +
          F7.repeat(2) +
          C7 +
          Bb7 +
          F7.repeat(3)
        ).replace(/ /g, ':4 '),
        right:
          ask +
          reply +
          'F4 Ab4 Bb4:1 C5:1 Eb5:1 C5 Bb4 F4:3 F4 Ab4 Bb4:1 Ab4:2 ' +
          reply +
          ask +
          reply +
          'C5:1 C5 Eb5 C5:2 Bb4:1 Bb4 C5 Ab4:2 F4 Ab4 Bb4 C5 Eb5:1 C5:1 ' +
          reply +
          'r:4 '.repeat(4) +
          'Bb4 C5 Eb5:1 C5 Bb4 Ab4:1 F4:1 Ab4 F4 Bb4:2 C5 Eb5 C5:1 Bb4 Ab4 F4:1 F4 Ab4 F4:3 ' +
          'r:4 '.repeat(4) +
          'F4:4',
      }),
    ],
  },
];
