// The lessons, in order: the first 13 here, then a file for each stretch of the road.
// To add one: put it where it belongs, and raise the count of its place (venues.js). Its number and its id come from where it stands in the list.
// So nothing else may name a lesson by its number: find it by one of its pieces.
// learn: one or two short lines that say what its first bit shows (see hear.js), for the start of the lesson.
// card: its new thing. big names it, keys has the finger of each key, shapes more ways to hold the hand.
// hear.js picks the short bit a lesson starts with; hear: {part, from, n} picks another.
// Progress is saved by that id, so a lesson put in between moves the ones after it.

import {save} from '../state.js';
import {CLASSICAL} from './classical.js';
import {JAZZ} from './jazz.js';
import {POP} from './pop.js';
import {er} from './ear.js';
import {rl} from './reading.js';
import {REHEARSALS} from './rehearsals.js';
import {STUDIO} from './studio.js';
import {tune} from './tune.js';

// one new thing each: a short drill, then a tune that uses it
const CPOS = {60: 1, 62: 2, 64: 3, 65: 4, 67: 5};
const CPOSL = {48: 5, 50: 4, 52: 3, 53: 2, 55: 1};
const CCH = {48: 5, 52: 3, 55: 1};
const RH = {keys: CPOS, text: 'Right hand in C position: thumb on middle C, one finger per key.'};
const ode = (a, b) => `${a}E4 E4 F4 G4 ${a}G4 F4 E4 D4 ${a}C4 C4 D4 E4 ${b}`;
const sus = 'C3~4+E3~4+G3~4+';
export const LESSONS = [
  {
    t: 'C position, right hand',
    learn: 'The right hand in C position. Thumb on middle C, then one finger for each key.',
    nick: 'C position',
    card: {big: 'C position', keys: CPOS},
    parts: [
      tune({
        id: 'L1a',
        kind: 'Drill',
        t: 'Steps and skips',
        bar: 4,
        bpm: 60,
        pos: 28,
        allF: true,
        hand: RH,
        h: 'C C C G',
        x: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 E4 G4 E4 F4 D4 C4:2',
      }),
      rl(0),
      tune({
        id: 'L1b',
        t: 'Ode to Joy',
        parts: [
          ['Up and down', 1, 2, 0, 'E up to G, then back down: the steps of your first drill.'],
          ['Up from C', 3, 4, 0, 'From C back up to E. The second E lasts one and a half beats.'],
          ['New ending', 7, 8, 0, 'The tune comes round again, but this time it ends on C.'],
        ],
        bar: 4,
        bpm: 80,
        pos: 28,
        hand: RH,
        h: 'C C C G C C C C',
        x: ode('', 'E4:1.5 D4:.5 D4:2 ') + ode('', 'D4:1.5 C4:.5 C4:2'),
      }),
    ],
  },
  {
    t: 'Counting the beats',
    learn: 'Counting the beats. Two short notes, then one that you hold for two beats.',
    nick: 'Beats',
    card: {
      big: 'Count the beats',
      keys: CPOS,
    },
    parts: [
      tune({
        id: 'L2a',
        kind: 'Drill',
        t: 'Long and short notes',
        bar: 4,
        bpm: 70,
        pos: 28,
        hand: RH,
        h: 'C G C C G C C C',
        x: 'C4 C4 C4:2 D4 D4 D4:2 E4:1.5 D4:.5 C4:2 E4:4 G4:2 G4:2 E4:1.5 F4:.5 G4:2 F4 E4 D4:2 C4:4',
      }),
      rl(0),
      tune({
        id: 'L2b',
        t: 'Jingle Bells',
        parts: [
          ['One key', 1, 2, 0, 'Short, short, long, all on E: the rhythm you just counted.'],
          ['The jump', 3, 4, 0, 'E up to G, then down to C. Hold the last E for four beats.'],
          ['Ending', 5, 8, 0, 'First F, then E, with two quick notes. Then down to D and up to G.'],
        ],
        bar: 4,
        bpm: 90,
        pos: 28,
        hand: RH,
        h: 'C C C C F C G G',
        x: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2',
      }),
    ],
  },
  {
    t: 'Left hand, then both hands',
    learn: 'The left hand in C position. Little finger on C, then one finger for each key.',
    nick: 'Both hands',
    card: {big: 'Left hand C position', keys: CPOSL},
    parts: [
      tune({
        id: 'L3a',
        kind: 'Drill',
        t: 'Left hand steps and skips',
        bar: 4,
        bpm: 60,
        pos: 21,
        lh: true,
        allF: true,
        hand: {keys: CPOSL, text: 'Left hand in C position: little finger on C, thumb on G.'},
        h: 'C C C G',
        x: 'C3 D3 E3 F3 G3 F3 E3 D3 C3 E3 G3 E3 F3 D3 C3:2',
      }),
      rl(0, true),
      tune({
        id: 'L3b',
        t: 'Ode to Joy, both hands',
        parts: [
          ['Left hand', 1, 4, 0, 'The left hand alone: little finger on C for three bars, then the thumb on G.', 'l'],
          ['Both hands', 1, 4, 0, 'The right hand is Ode to Joy from lesson 1. The left hand adds one note a bar.'],
          ['Ending', 7, 8, 0, 'The last bar has two left hand notes: G, then C.'],
        ],
        bar: 4,
        bpm: 70,
        pos: 28,
        hand: {
          keys: {...CPOSL, ...CPOS},
          text: 'Both hands in C position. The left hand holds its note for the whole bar.',
        },
        h: 'C C C G C C C C',
        x: ode('C3~4+', 'G3~4+E4:1.5 D4:.5 D4:2 ') + ode('C3~4+', 'G3~2+D4:1.5 C4:.5 C3~2+C4:2'),
      }),
    ],
  },
  {
    t: 'C major scale',
    learn: 'The C major scale. After finger 3, the thumb goes under to F.',
    nick: 'C scale',
    card: {
      big: 'C major scale',
      keys: {60: 1, 62: 2, 64: 3, 65: 1, 67: 2, 69: 3, 71: 4, 72: 5},
    },
    parts: [
      'C1',
      'chC',
      tune({
        id: 'L4b',
        t: 'Joy to the World',
        parts: [
          ['Down the scale', 1, 4, 0, 'The C scale you just played, from the top to the bottom.'],
          ['Back up', 5, 7, 0.5, 'From G back up to the high C, one key at a time.'],
        ],
        bar: 2,
        bpm: 70,
        f: '54321321 233445',
        hand: {
          keys: {72: 5, 71: 4, 69: 3, 67: 2, 65: 1},
          text: 'Right hand. Finger 5 on the high C, then come down the whole scale.',
        },
        h: 'C C G C F G C',
        x: 'C5 B4:.75 A4:.25 G4:1.5 F4:.5 E4 D4 C4:1.5 G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:2',
      }),
    ],
  },
  {
    t: 'The scale in both hands',
    learn: 'The C major scale in the left hand. After the thumb, finger 3 goes over to A.',
    nick: 'Scale, two hands',
    card: {
      big: 'Scale, left hand',
      keys: {48: 5, 50: 4, 52: 3, 53: 2, 55: 1, 57: 3, 59: 2, 60: 1},
    },
    parts: [
      tune({
        id: 'L5a',
        kind: 'Scale',
        t: 'C major scale in the left hand',
        bar: 4,
        bpm: 60,
        def: 0.5,
        lh: true,
        allF: true,
        loop: true,
        f: '54321321 2312345',
        h: 'C C',
        x: 'C3 D3 E3 F3 G3 A3 B3 C4 B3 A3 G3 F3 E3 D3 C3:1',
      }),
      tune({
        id: 'L5b',
        kind: 'Drill',
        t: 'C major with the hands moving apart',
        bar: 4,
        bpm: 60,
        def: 0.5,
        allF: true,
        loop: true,
        f: '12312345 4321321',
        hand: {keys: {60: 1}, text: 'Both thumbs on middle C. The hands move apart, then come back.'},
        h: 'C C',
        x: 'C4 B3+D4 A3+E4 G3+F4 F3+G4 E3+A4 D3+B4 C3+C5 D3+B4 E3+A4 F3+G4 G3+F4 A3+E4 B3+D4 C4:1',
      }),
      er(0),
    ],
  },
  {
    t: 'Chords C, F and G',
    learn: 'A chord is three notes at once. This is C, with fingers 5, 3 and 1.',
    nick: 'Chords',
    card: {
      big: 'Chords C, F and G',
      keys: CCH,
    },
    parts: [
      tune({
        id: 'L6a',
        kind: 'Chords',
        t: 'Chord changes',
        bar: 4,
        bpm: 60,
        loop: true,
        lh: true,
        hand: {keys: CCH, text: 'Left hand: C E G, then C F A, then B D G, then back to C E G.'},
        h: 'C F G C',
        x: 'C3+E3+G3:4 C3+F3+A3:4 B2+D3+G3:4 C3+E3+G3:4',
      }),
      tune({
        id: 'L6b',
        t: 'Oh! Susanna',
        parts: [
          ['Right hand', 1, 4, 1, 'The tune alone, from middle C. Only A lies outside your five keys.', 'r'],
          ['Left hand', 1, 4, 1, 'The chords alone: C for three bars, then G, as in your chord changes.', 'l'],
          ['Both hands', 1, 4, 1, 'Now together. Each chord comes on beat 1, and you hold it.'],
          ['Ending', 5, 8, 1, 'It starts the same. Then one bar has two chords: C and G.'],
        ],
        bar: 4,
        pick: 1,
        bpm: 80,
        f: '12 3445 4212 3321 212 3445 4212 3322 1',
        hand: {
          keys: {...CCH, ...CPOS},
          text: 'The left hand plays each chord on beat 1 and holds it. Right thumb starts on middle C.',
        },
        h: 'C C C G C C G C',
        x: `C4:.5 D4:.5 ${sus}E4 G4 G4:1.5 A4:.5 ${sus}G4 E4 C4:1.5 D4:.5 ${sus}E4 E4 D4 C4 B2~4+D3~4+G3~4+D4:3 C4:.5 D4:.5 ${sus}E4 G4 G4:1.5 A4:.5 ${sus}G4 E4 C4:1.5 D4:.5 C3~2+E3~2+G3~2+E4 E4 B2~2+D3~2+G3~2+D4 D4 C3~3+E3~3+G3~3+C4:3`,
      }),
      er(0),
    ],
  },
  {
    t: 'G major and F sharp',
    learn: 'The G major scale. Every F is F sharp, a black key for finger 4.',
    nick: 'G major',
    card: {big: 'G major', keys: {55: 1, 57: 2, 59: 3, 60: 1, 62: 2, 64: 3, 66: 4, 67: 5}},
    parts: [
      'G1',
      'chG',
      rl(1),
      tune({
        id: 'L7b',
        t: 'Minuet in G',
        parts: [
          [
            'Down to G',
            1,
            2,
            0,
            'The first five notes of your G scale, one octave up. Little finger on D, thumb on G.',
          ],
          [
            'Up to high G',
            3,
            4,
            0,
            'The top of your G scale. C to G are five keys in a row, then you jump down to the low G.',
          ],
          ['Walking down', 5, 6, 0, 'One shape, two times: first from C, then one key lower, from B.'],
          ['Ending', 7, 8, 0, 'It starts on F sharp, the black key of your scale, and stops on a long A.'],
        ],
        k: 1,
        bar: 3,
        bpm: 90,
        def: 0.5,
        hand: {keys: {74: 5, 67: 1}, text: 'Right hand. Finger 5 on the high D, thumb ready on the G below.'},
        h: 'G G C G Am G D D',
        x: 'D5:1 G4 A4 B4 C5 D5:1 G4:1 G4:1 E5:1 C5 D5 E5 F#5 G5:1 G4:1 G4:1 C5:1 D5 C5 B4 A4 B4:1 C5 B4 A4 G4 F#4:1 G4 A4 B4 G4 A4:3',
      }),
    ],
  },
  {
    t: 'F major and B flat',
    learn: 'The F major scale. Every B is B flat, a black key for finger 4.',
    nick: 'F major',
    card: {big: 'F major', keys: {65: 1, 67: 2, 69: 3, 70: 4, 72: 1, 74: 2, 76: 3, 77: 4}},
    parts: [
      'F1',
      'chF',
      rl(2),
      tune({
        id: 'L8c',
        t: 'Frère Jacques',
        parts: [
          ['First line', 1, 2, 0, 'F, G, A: the first notes of your F scale, two times.'],
          ['Second line', 3, 4, 0, 'On up the scale: A, B flat, and a long C.'],
          ['Quick notes', 5, 6, 0, 'Two notes on a beat. Finger 4 takes C, so that finger 5 can reach D.'],
          ['Ending', 7, 8, 0, 'Finger 2 is on F, and the thumb goes down to C.'],
        ],
        k: -1,
        bar: 4,
        bpm: 90,
        f: '1231 1231 345 345 454321 454321 212 212',
        hand: {
          keys: {65: 1, 67: 2, 69: 3, 70: 4, 72: 5},
          text: 'Right hand in F position: thumb on F, finger 4 on B flat.',
        },
        h: 'F F F F F F F F',
        x: 'F4 G4 A4 F4 F4 G4 A4 F4 A4 Bb4 C5:2 A4 Bb4 C5:2 C5:.5 D5:.5 C5:.5 Bb4:.5 A4 F4 C5:.5 D5:.5 C5:.5 Bb4:.5 A4 F4 F4 C4 F4:2 F4 C4 F4:2',
      }),
    ],
  },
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
      'Am1',
      'chAm',
      'elise',
      er(0),
    ],
  },
  {
    t: 'Broken chords',
    learn: 'A broken chord. The notes of C one after the other, with fingers 1, 3 and 5.',
    nick: 'Broken chords',
    card: {big: 'Broken chords', keys: {60: 1, 64: 3, 67: 5}},
    parts: [
      tune({
        id: 'L10a',
        kind: 'Drill',
        t: 'Broken chords in the right hand',
        bar: 4,
        bpm: 70,
        def: 0.5,
        allF: true,
        loop: true,
        f: '13531353 13531353 12521252 13531',
        hand: {keys: {60: 1, 64: 3, 67: 5}, text: 'Right hand. Thumb on middle C, finger 3 on E, finger 5 on G.'},
        h: 'C F G C',
        x: 'C4 E4 G4 E4 C4 E4 G4 E4 C4 F4 A4 F4 C4 F4 A4 F4 B3 D4 G4 D4 B3 D4 G4 D4 C4 E4 G4 E4 C4:2',
      }),
      'prelude',
      er(0),
    ],
  },
  {
    t: 'D major: two sharps',
    learn: 'The D major scale. It has two black keys: F sharp, and here C sharp for finger 4.',
    nick: 'D major',
    card: {
      big: 'D major',
      keys: {62: 1, 64: 2, 66: 3, 67: 1, 69: 2, 71: 3, 73: 4, 74: 5},
    },
    parts: [
      'D1',
      'chD',
      rl(3),
      tune({
        id: 'L11b',
        t: 'Ode to Joy in D',
        parts: [
          ['The tune in D', 1, 4, 0, 'Ode to Joy again. Thumb on D, on the first five notes of your D scale.'],
          ['New ending', 7, 8, 0, 'The same steps as in lesson 1, and it stops on D.'],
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
    ],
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
      'king',
      er(3),
    ],
  },
  {
    t: 'Eighth-note runs',
    learn: 'Even runs. Two notes on each beat, one finger for each key.',
    nick: 'Fast runs',
    card: {
      big: 'Runs of eighth notes',
      keys: CPOS,
    },
    parts: [
      tune({
        id: 'L13a',
        kind: 'Drill',
        t: 'Five-finger runs',
        bar: 4,
        bpm: 70,
        def: 0.5,
        pos: 28,
        allF: true,
        loop: true,
        hand: RH,
        h: 'C G C C',
        x: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 E4 D4 F4 E4 G4 F4 D4 C4 D4 E4 F4 G4 F4 E4 D4 C4 E4 G4 E4 C4:2',
      }),
      'rag',
      er(0),
    ],
  },
  ...STUDIO,
  ...REHEARSALS,
  ...JAZZ,
  ...POP,
  ...CLASSICAL,
];
LESSONS.forEach((l, i) => {
  l.id = `L${i + 1}`;
  l.t = `${i + 1}. ${l.t}`;
});
export const lesson = () => LESSONS.find(l => l.id === save.piece);
export const nick = l => l.nick; // its short name, on the road
