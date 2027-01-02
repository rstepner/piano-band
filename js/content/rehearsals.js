// The lessons of the send-off, the rehearsals before the world tour: minor keys, and a left hand that moves.
//
// The Blue Danube here is made from a file by Nikos Kouremenos for the Mutopia Project, under CC BY-SA 4.0, and stays under that licence.

import {er} from './ear.js';
import {rl} from './reading.js';
import {tune} from './tune.js';

// Bach's evening chorale: three of its four bars in the left hand
const EVENING = 'A2+C3+E3:4 G#2+B2+E3:4 A2+D3+F3:2 G#2+B2+E3:2 ';

// ---------- Dvořák, Largo: its first four bars ----------
const WOODS =
    'E4:.75 G4:.25 G4:1 E4:.75 D4:.25 C4:1 D4:.75 E4:.25 G4:.75 E4:.25 D4:2 ' +
    'E4:.75 G4:.25 G4:1 E4:.75 D4:.25 C4:1 D4 E4 D4:.75 C4:.25 C4:2 ',
  WOODS_LOW = 'C3+E3+G3:4 B2+D3+G3:4 C3+E3+G3:4 B2+D3+G3:2 C3+E3+G3:2 ';

// ---------- God Rest You Merry, Gentlemen: its first half, bars 1 to 8 ----------
const REST = 'E4 E4 B4 B4 A4 G4 F#4 E4 D4 E4 F#4 G4 A4 B4:3 '.repeat(2),
  REST_LOW = 'E3+B3:4 E3+B3:2 C3+G3:2 C3+G3:2 E3+B3:2 ', // three bars, and then a long B
  REST_HAND = {
    keys: {52: 5, 59: 1, 64: 1, 66: 2, 67: 3, 69: 4, 71: 5},
    text: 'Right hand: thumb on E, little finger on B. Left hand: E and B, a fifth.',
  };

const waltz = (n, low, chord) => `${low} ${chord} ${chord} `.repeat(n); // a bass note, then the chord twice

export const REHEARSALS = [
  {
    t: 'A minor',
    learn: 'The A minor scale. All white keys, from A to A. After finger 3, the thumb goes under.',
    nick: 'A minor',
    card: {
      big: 'A minor',
      keys: {57: 1, 59: 2, 60: 3, 62: 1, 64: 2, 65: 3, 67: 4, 69: 5},
    },
    intro: [
      {
        say: 'You know these keys: they are those of C major. Start on A, and they sound darker. Press A.',
        press: 57,
        keys: {57: 1, 59: 2, 60: 3},
      },
      {
        say: 'After finger 3, the thumb goes under to D. Press D.',
        press: 62,
        keys: {60: 3, 62: 1},
        steps: [60, 62],
      },
    ],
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
      rl('Am', true, 1),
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
    t: 'G sharp in A minor',
    learn: 'A minor again, but G is now G sharp, just below A. It pulls you home to A.',
    nick: 'G sharp',
    hear: {from: 4, n: 4}, // E, F, G sharp, A
    card: {
      big: 'G sharp',
      keys: {57: 1, 59: 2, 60: 3, 62: 1, 64: 2, 65: 3, 68: 4, 69: 5},
    },
    intro: [
      {
        say: 'A sharp sign can also stand in front of one note. It counts up to the end of the bar. Press G sharp.',
        press: 68,
        page: {x: 'A4 G#4 A4:2'},
      },
      {
        say: 'With this G sharp the scale is called harmonic minor. In the chorale, finger 2 goes over the thumb to it. Press G sharp.',
        press: 68,
        keys: {68: 2, 69: 1},
        steps: [69, 68],
      },
    ],
    parts: [
      'Am1',
      er(0),
      tune({
        id: 'nunSich',
        t: 'Evening Chorale (Bach)',
        parts: [
          ['Right hand', 1, 4, 1, 'Keep the thumb on A light, so that finger 2 can swing over it.', 'r'],
          ['Left hand', 1, 4, 0, 'A minor, E and D minor. From A minor to E the thumb stays on its key.', 'l'],
          ['Both hands', 1, 4, 1, 'One note leads in. In bar 3 the chord changes in the middle.'],
        ],
        src: 'Nun sich der Tag geendet hat. The Bach chorales of CCARH, on CPDL, the last four bars, as typed in the Eyes and Ears anthology (github.com/PaulMorris/eyes-and-ears-clairnote), played twice. Left hand written for the game',
        sym: true,
        bar: 4,
        pick: 1,
        hb: 2,
        bpm: 72,
        rf: '5 3231 2125 4322 1'.repeat(2),
        hand: {
          keys: {45: 5, 48: 3, 52: 1, 69: 1, 71: 2, 72: 3, 74: 4, 76: 5},
          text: 'Right thumb on A, little finger on the high E. Left hand on the A minor chord.',
        },
        h: 'Am Am E E Dm E Am Am Am Am E E Dm E Am Am',
        right: 'E5 C5 B4 C5 A4 G#4 A4 B4 E5 D5 C5 B4:1.5 B4:.5 A4:3 '.repeat(2),
        left: `r ${EVENING}A2+C3+E3:4 ${EVENING}A2+C3+E3:3`,
      }),
    ],
  },

  {
    t: 'E minor',
    learn: 'The E minor scale. It has one sharp, F sharp, like G major. It begins and ends on E.',
    nick: 'E minor',
    card: {
      big: 'E minor',
      keys: {64: 1, 66: 2, 67: 3, 69: 1, 71: 2, 72: 3, 74: 4, 76: 5},
    },
    intro: [
      {
        say: 'You know these keys too: they are those of G major, with F sharp. Start on E, and they sound darker. Press E.',
        press: 64,
        keys: {64: 1, 66: 2, 67: 3},
      },
    ],
    parts: [
      tune({
        id: 'emNat',
        kind: 'Scale',
        t: 'E natural minor scale',
        k: 1,
        bar: 4,
        bpm: 60,
        def: 0.5,
        allF: true,
        loop: true,
        f: '12312345 4321321',
        h: 'Em Em',
        x: 'E4 F#4 G4 A4 B4 C5 D5 E5 D5 C5 B4 A4 G4 F#4 E4:1',
      }),
      tune({
        id: 'fifths',
        kind: 'Drill',
        t: 'Fifths in the left hand',
        why: 'Little finger and thumb, five keys apart. The carol has one of these under every bar.',
        src: 'Written for the game',
        k: 1,
        bar: 4,
        hb: 2,
        bpm: 60,
        def: 2,
        lh: true,
        loop: true,
        hand: {
          keys: {52: 5, 59: 1},
          text: 'Left hand. Little finger on E, thumb on B. Keep that shape and move it.',
        },
        h: 'Em C B B G C B Em',
        x: 'E3+B3 C3+G3 B2+F#3:4 G2+D3 C3+G3 B2+F#3 E3+B3',
      }),
      rl('Em', true, 1),
      // the carol in two halves, so that a day can end between them
      tune({
        id: 'restHalf',
        t: 'God Rest You Merry, the first half',
        half: true,
        why: 'This is the first half of the carol. The whole carol is the next step.',
        parts: [
          ['Right hand', 1, 4, 1, 'Open the hand for the jump from E to B, then let it close again.', 'r'],
          ['Left hand', 1, 4, 0, 'Keep the shape of the fifth, and move it with your arm.', 'l'],
          ['Both hands', 1, 4, 1, 'Look at the left hand before the chord changes, not after.'],
        ],
        src: 'Bars 1 to 8 of restYe',
        k: 1,
        bar: 4,
        pick: 1,
        hb: 2,
        bpm: 96,
        rf: '1 1554 3212 1234 51 1554 3212 1234 5',
        hand: REST_HAND,
        h: 'Em Em Em C C Em B B Em Em Em C C Em B B',
        right: REST,
        left: `r ${REST_LOW}B2+F#3:4 ${REST_LOW}B2+F#3:3`,
      }),
      tune({
        id: 'restYe',
        t: 'God Rest You Merry, Gentlemen',
        // only what the first half did not have
        parts: [
          ['The high line', 9, 12, 1, 'The thumb takes A, so that the hand can go up to the high E.'],
          ['Comfort and joy', 13, 15, 0, 'Lean on the long note, and let the two short ones be light.'],
          [
            'The run home',
            16,
            19,
            0,
            'Up to E with one finger for each key. Coming down, finger 3 goes over the thumb.',
          ],
        ],
        src: '"Carols Old and Carols New", 1918, no. 722, soprano, read from a typed copy (Open Hymnal Project). Left hand written for the game, its roots after that setting',
        k: 1,
        bar: 4,
        pick: 1,
        hb: 2,
        bpm: 96,
        rf: '1 1554 3212 1234 51 1554 3212 1234 52 3123 4521 3123 131 232 5432 1321 131 2345 2132 1',
        hand: REST_HAND,
        h: 'Em Em Em C C Em B B Em Em Em C C Em B B Am Am G G Em Em D D G C G B Em Em D D G G G B Em Em',
        right: `${REST}
          B4 C5 A4 B4 C5 D5 E5 B4 A4 G4 E4 F#4 G4 A4:2 G4 A4 B4:2 C5 B4 B4 A4 G4 F#4 E4:2 G4:.5 F#4:.5 E4 A4:2 G4 A4
          B4 C5 D5 E5 B4 A4 G4 F#4 E4:3`,
        left: `r ${`${REST_LOW}B2+F#3:4 `.repeat(2)}
          A2+E3:4 G2+D3:4 E3+B3:4 D3+A3:4 G2+D3:2 C3+G3:2 G2+D3:2 B2:2 E3+B3:4 D3+A3:4 G2+D3:4 G2+D3:2 B2:2 E3+B3:3`,
      }),
    ],
  },

  {
    t: 'B minor',
    learn: 'The B minor scale. It has the keys of D major, and begins and ends on B.',
    nick: 'B minor',
    card: {
      big: 'B minor',
      keys: {59: 1, 61: 2, 62: 3, 64: 1, 66: 2, 67: 3, 69: 4, 71: 5},
    },
    intro: [
      {
        say: 'A natural sign takes a sharp or a flat away, up to the end of the bar. Here C is plain C again. Press C.',
        press: 60,
        page: {k: 2, x: 'C#4:2 C4:2'},
      },
      {
        say: 'E sharp is the next key to the right of E: the same key as F. Finger 4 takes it. Press E sharp.',
        press: 65,
        page: {k: 2, x: 'F#4 E#4 F#4:2'},
      },
    ],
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
      er(3),
      'king',
    ],
  },

  {
    t: 'The dotted eighth',
    learn: 'A long and a very short note share one beat. The short one is a sixteenth.',
    nick: 'Dotted eighth',
    card: {big: 'Long and very short', keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5}},
    hear: {from: 3, n: 3},
    intro: [
      {
        say: 'An eighth note with a dot lasts three quarters of a beat. A sixteenth note fills the beat. Press E.',
        press: 64,
        page: {x: 'E4:.75 D4:.25 E4:.75 D4:.25 C4:2'},
      },
      {
        say: 'Think of four quick notes in the beat: the long one takes three of them. Press E.',
        press: 64,
        page: {x: 'E4:.25 E4:.25 E4:.25 D4:.25 E4:.75 D4:.25 C4:2'},
      },
    ],
    parts: [
      tune({
        id: 'dotEighth',
        kind: 'Drill',
        t: 'Long and very short',
        why: 'The Largo is made of this rhythm.',
        src: 'Written for the game',
        bar: 4,
        bpm: 56,
        pos: 28,
        allF: true,
        loop: true,
        hand: {
          keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'Right hand in C position. First two even notes on a beat, then long and very short.',
        },
        h: 'C C G C',
        x: 'C4:.5 D4:.5 E4 C4:.75 D4:.25 E4 E4:.75 G4:.25 G4 E4:.75 D4:.25 C4 D4:.75 E4:.25 G4:.75 E4:.25 D4:2 C4:.75 D4:.25 E4:.75 D4:.25 C4:2',
      }),
      tune({
        id: 'largo',
        t: 'Largo, with chords (Dvořák)',
        parts: [
          ['Right hand', 1, 4, 0, 'Five keys, slow and smooth. The very short notes lead on to the next beat.', 'r'],
          ['Both hands', 1, 4, 0, 'C and G under the tune. Bar 4 has both.'],
          ['Middle', 5, 8, 0, 'The right hand moves up: finger 2 on A, 4 on C. The left hand stays on F.'],
        ],
        src: 'Symphony "From the New World", the English horn tune, as in bk1 (bookings.js): bars 1 to 8, then 1 to 4 again (CC BY-SA 4.0, Keith OHara). Moved to C. Left hand written for the game',
        bar: 4,
        hb: 2,
        bpm: 58,
        def: 0.5,
        dyn: [
          [0, 'p'],
          [16, 'mf'],
          [32, 'p'],
        ],
        rf: '355321 23532 355321 23211' + ' 244312 24312'.repeat(2) + ' 355321 23532 355321 23211',
        hand: {
          keys: {48: 5, 52: 3, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'Both hands in C position. Slow: you have time for every sixteenth note.',
        },
        h: 'C C G G C C G C F F F F F F F F C C G G C C G C',
        right: WOODS + 'A4:.75 C5:.25 C5:1 B4 G4 A4:1 A4 C5 B4 G4 A4:2 '.repeat(2) + WOODS,
        left: WOODS_LOW + 'C3+F3+A3:4 '.repeat(4) + WOODS_LOW,
      }),
    ],
  },

  {
    t: 'Left-hand jumps',
    learn: 'The little finger plays low F, then the hand jumps up to A. Look at the key you go to.',
    nick: 'Left-hand jumps',
    card: {big: 'Left-hand jumps', keys: {41: 5, 57: 1}},
    hear: {n: 2},
    intro: [
      {
        say: 'Low F hangs just under the bass staff. Press it with your little finger.',
        press: 41,
        page: {k: -1, left: 'F2:2 A3:2'},
      },
      {
        say: 'Now the whole arm goes, not only the fingers. The thumb lands on A. Press A.',
        press: 57,
        keys: {53: 3, 57: 1},
        left: true,
      },
    ],
    parts: [
      tune({
        id: 'leaps',
        kind: 'Drill',
        t: 'Low, high, middle',
        why: 'The left hand of the Lullaby jumps like this in every bar.',
        src: 'Written for the game, from the left hand of the Lullaby',
        k: -1,
        bar: 3,
        bpm: 60,
        lh: true,
        allF: true,
        loop: true,
        f: '51 51 515 515 515 515 515 5',
        hand: {
          keys: {41: 5, 57: 1},
          text: 'Left hand. Little finger on low F, then jump up to A with the thumb. First you have time to look.',
        },
        h: 'F F F F F C Bb F',
        x: 'F2:2 A3 F2:2 A3 F2 A3 C3 F2 A3 C3 F2 C4 C3 F2 G3 C3 F2 Bb3 Bb2 F2:3',
      }),
      // Moved up a whole step, from E flat to F. The sung melody and the piano's left hand: the two bars before the
      // singer, the piano's right hand and the grace notes are left out. phr follows the lines of the printed verse.
      // The source prints no loud and soft marks, so dyn is this lesson's own.
      tune({
        id: 'L19b',
        t: 'Lullaby (Brahms)',
        parts: [
          ['Left hand', 1, 4, 1, 'One note on each beat: low F, a jump up, then C.', 'l'],
          [
            'Right hand',
            1,
            4,
            1,
            'Short, short, long. Start soft. A long arc over the notes is a phrase: play it in one breath.',
            'r',
          ],
          ['Both hands', 1, 4, 1, 'Keep the left hand softer than the tune.'],
          ['The answer', 5, 8, 1, 'Do not rush the jump to high E. Let the arm carry the hand there.'],
          ['The big jump', 9, 12, 1, 'The tune jumps from F to the next F. Play a little louder there.'],
          ['Ending', 13, 16, 1, 'The same jump once more, then softer with each note. Sink into the last chord.'],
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
      rl(1, true),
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
    t: 'Waltz left hand',
    learn: 'Waltz left hand. One low note, then the chord twice. Count to three.',
    nick: 'Waltz',
    card: {big: 'Waltz left hand', keys: {48: 5, 52: 3, 55: 1}},
    intro: [
      {
        say: 'The right hand goes high here, over the staff: A is on the first short line, high C on the second. Press high C.',
        press: 84,
        page: {right: 'A5:2 C6:2'},
      },
    ],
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
          // no part for the left hand alone: the drill before it is the same movement, and the day would get too long
          ['Two notes at once', 1, 4, 1, 'Fingers 3 and 5 go down as one. Drop them from the wrist, and let go.', 'r'],
          ['First line', 1, 8, 1, 'Look up at the high notes while the long G still sounds.'],
          ['Low B', 9, 16, 1, 'The thumb starts on B, one key lower. Open the hand for the A.'],
          ['High line', 17, 24, 1, 'Finger 3 takes G this time, so that finger 5 reaches the C.'],
          ['Ending', 25, 33, 1, 'Let the arm sink into each long note, and do not hurry on.'],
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
];
