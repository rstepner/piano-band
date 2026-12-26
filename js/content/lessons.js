// The lessons, in order. To add one: append it to LESSONS and NICK, and put its id in a venue (venues.js).
// Progress is saved by place, so add at the end and never in between.

import {save} from '../state.js';
import {parse, top} from '../music.js';
import {POS, line, rl} from './reading.js';

// lessons: one new thing, a short drill, then a tune that uses it
// f: one finger digit per event. pos: the staff step under finger 1 (right hand) or finger 5 (left hand) of a five-finger position.
export function tune(o) {
  o.q = 1;
  o.pick = o.pick || 0;
  o.ev = parse(o.x, o.def || 1);
  const fs = (o.f || '').replace(/\s/g, '');
  o.ev.forEach((e, i) => {
    const d = top(e).step - o.pos;
    if (o.lh) {
      e.lh = true;
      e.n.forEach(n => (n.lh = true));
    }
    e.f = fs ? +fs[i] : o.pos != null && d >= 0 && d < 5 ? (o.lh ? 5 - d : d + 1) : undefined;
  });
  return o;
}
export const CPOS = {60: 1, 62: 2, 64: 3, 65: 4, 67: 5};
export const CPOSL = {48: 5, 50: 4, 52: 3, 53: 2, 55: 1};
export const CCH = {48: 5, 52: 3, 55: 1};
export const RH = {keys: CPOS, text: 'Right hand in C position: thumb on middle C, one finger per key.'};
export const ode = (a, b) => `${a}E4 E4 F4 G4 ${a}G4 F4 E4 D4 ${a}C4 C4 D4 E4 ${b}`;
export const sus = 'C3~4+E3~4+G3~4+';
export const LESSONS = [
  {
    id: 'L1',
    t: '1. C position, right hand',
    card: {big: 'C position', keys: CPOS, text: 'One finger for each key.'},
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
    id: 'L2',
    t: '2. Counting the beats',
    card: {big: 'Count the beats', keys: CPOS, text: 'Hold each note for all its beats.'},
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
    id: 'L3',
    t: '3. Left hand, then both hands',
    card: {big: 'Left hand C position', keys: CPOSL, text: 'Little finger on low C.'},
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
      {t: 'Reading line', gen: () => line(POS[0], true)},
      tune({
        id: 'L3b',
        t: 'Ode to Joy, both hands',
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
    id: 'L4',
    t: '4. C major scale',
    card: {
      big: 'C major scale',
      keys: {60: 1, 62: 2, 64: 3, 65: 1, 67: 2, 69: 3, 71: 4, 72: 5},
      text: 'After finger 3, the thumb goes under.',
    },
    parts: [
      'C1',
      'chC',
      tune({
        id: 'L4b',
        t: 'Joy to the World',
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
    id: 'L5',
    t: '5. The scale in both hands',
    card: {
      big: 'Scale, left hand',
      keys: {48: 5, 50: 4, 52: 3, 53: 2, 55: 1, 57: 3, 59: 2, 60: 1},
      text: 'After the thumb, finger 3 goes over.',
    },
    parts: [
      tune({
        id: 'L5a',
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
    ],
  },
  {
    id: 'L6',
    t: '6. Chords C, F and G',
    card: {big: 'Chords C, F and G', keys: CCH, text: 'Three notes at once.'},
    parts: [
      tune({
        id: 'L6a',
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
    ],
  },
  {
    id: 'L7',
    t: '7. G major and F sharp',
    card: {big: 'G major', keys: {55: 1, 57: 2, 59: 3, 60: 1, 62: 2, 64: 3, 66: 4, 67: 5}, text: 'Every F is sharp.'},
    parts: [
      'G1',
      'chG',
      rl(1),
      tune({
        id: 'L7b',
        t: 'Minuet in G',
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
    id: 'L8',
    t: '8. F major and B flat',
    card: {big: 'F major', keys: {65: 1, 67: 2, 69: 3, 70: 4, 72: 1, 74: 2, 76: 3, 77: 4}, text: 'Every B is flat.'},
    parts: [
      'F1',
      'chF',
      rl(2),
      tune({
        id: 'L8c',
        t: 'Frère Jacques',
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
    id: 'L9',
    t: '9. A minor',
    card: {
      big: 'A minor',
      keys: {57: 1, 59: 2, 60: 3, 62: 1, 64: 2, 65: 3, 67: 4, 69: 5},
      text: 'The white keys of C, starting on A.',
    },
    parts: [
      tune({
        id: 'L9a',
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
    ],
  },
  {
    id: 'L10',
    t: '10. Broken chords',
    card: {big: 'Broken chords', keys: {60: 1, 64: 3, 67: 5}, text: 'A chord, one note at a time.'},
    parts: [
      tune({
        id: 'L10a',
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
    ],
  },
  {
    id: 'L11',
    t: '11. D major: two sharps',
    card: {
      big: 'D major',
      keys: {62: 1, 64: 2, 66: 3, 67: 1, 69: 2, 71: 3, 73: 4, 74: 5},
      text: 'Every F and C is sharp.',
    },
    parts: [
      'D1',
      'chD',
      rl(3),
      tune({
        id: 'L11b',
        t: 'Ode to Joy in D',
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
    id: 'L12',
    t: '12. B minor',
    card: {
      big: 'B minor',
      keys: {59: 1, 61: 2, 62: 3, 64: 1, 66: 2, 67: 3, 69: 4, 71: 5},
      text: 'Every F and C is sharp, starting on B.',
    },
    parts: [
      tune({
        id: 'L12a',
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
    ],
  },
  {
    id: 'L13',
    t: '13. Eighth-note runs',
    card: {big: 'Runs of eighth notes', keys: CPOS, text: 'Two joined notes share one beat.'},
    parts: [
      tune({
        id: 'L13a',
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
    ],
  },
];
export const lesson = () => LESSONS.find(l => l.id === save.piece);
export const NICK = [
  'C position',
  'Beats',
  'Both hands',
  'C scale',
  'Scale, two hands',
  'Chords',
  'G major',
  'F major',
  'A minor',
  'Broken chords',
  'D major',
  'B minor',
  'Fast runs',
];
export const nick = l => NICK[LESSONS.indexOf(l)];
