// The lessons, in order: the garage, the open mic and the bar tour here, then a file for each place after them.
// To add one: put it where it belongs, and raise the count of its place (venues.js). Its number and its id come from where it stands in the list.
// So nothing else may name a lesson by its number: find it by one of its pieces.
// learn: one or two short lines that say what its first bit shows (see hear.js), for the start of the lesson.
// card: its new thing. big names it, keys has the finger of each key, shapes more ways to hold the hand.
// can: what you can do once you have learned it, in one line.
// intro: the short steps that explain it, each ending with a key: {say, press: the key, keys: {key: finger} for the hand to draw, left: it is the left one, look: the keys to light when no hand is drawn, steps: the keys the hand plays on the way to press, page: music to print over the keyboard, as in tune(), sit: the picture of how to sit}.
// why, on a step that is no tune: what it is good for (play/why.js).
// hear.js picks the short bit a lesson starts with; hear: {part, from, n} picks another.
// Progress is saved by that id, so a lesson put in between moves the ones after it.

import {save} from '../state.js';
import {CLASSICAL} from './classical.js';
import {JAZZ} from './jazz.js';
import {POP} from './pop.js';
import {SUSANNA} from './duets.js';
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
// lessons 1 and 2 have three keys, and C position is new in lesson 3
const CDE = {keys: {60: 1, 62: 2, 64: 3}, text: 'Right hand. Thumb on middle C, finger 2 on D, finger 3 on E.'};
const LH = {keys: CPOSL, text: 'Left hand in C position: little finger on C, thumb on G.'};
const BOTH = {
  keys: {...CPOSL, ...CPOS},
  text: 'Both hands in C position. The left hand holds its note for the whole bar.',
};
// the step of the reading lines where the hand moves up to the top of the scale: that is where the sharps are (STEPS in reading.js)
const UP = 7,
  WITH = 8; // the one where the left hand holds a note under each bar
const ode = (a, b) => `${a}E4 E4 F4 G4 ${a}G4 F4 E4 D4 ${a}C4 C4 D4 E4 ${b}`;
const sus = 'C3~4+E3~4+G3~4+';
const [C, F, G] = ['C3+E3+G3', 'C3+F3+A3', 'B2+D3+G3'];
// the same three shapes in D, as in chD
const IN_D = {D: 'D3+F#3+A3', G: 'D3+G3+B3', A: 'C#3+E3+A3'};
export const LESSONS = [
  {
    t: 'Find your keys',
    learn: 'Middle C sits left of the two black keys. Thumb on C, finger 2 on D, finger 3 on E.',
    can: 'You can find C, D and E, and play a tune on them.',
    nick: 'Find your keys',
    card: {big: 'C, D and E', keys: {60: 1, 62: 2, 64: 3}},
    hear: {n: 4}, // a full bar, so that it is printed in four
    intro: [
      {
        say: 'Sit so that your lower arms are level with the keys. Curve your fingers, and keep your wrists soft. Press the lit key.',
        press: 60,
        sit: true,
      },
      {
        say: 'Black keys come in twos and threes. Here are two, and then three. Press the first one of the two.',
        press: 61,
        look: [61, 63, 66, 68, 70],
      },
      {say: 'C is the white key just left of the two black keys. This one is middle C. Press it.', press: 60},
      {
        say: 'Fingers have numbers, the same in both hands: the thumb is 1, the little finger is 5. Right thumb on C. Press it.',
        press: 60,
        keys: CPOS,
      },
      {say: 'Finger 2 goes on D, the next white key. Press it.', press: 62, keys: {62: 2}},
      {
        say: 'Finger 3 goes on E. C, D and E are all you need for your first tune. Press E.',
        press: 64,
        keys: {64: 3},
      },
      {
        say: 'The curly sign is the treble clef. It is for high notes: your right hand. Middle C has a short line of its own. Press it.',
        press: 60,
        page: {x: 'C4'},
      },
    ],
    parts: [
      tune({
        id: 'cde',
        kind: 'Drill',
        t: 'Three keys',
        why: 'These three keys are all you need for Mary Had a Little Lamb.',
        src: 'Written for the game',
        bar: 4,
        bpm: 60,
        pos: 28,
        allF: true,
        hand: CDE,
        h: 'C C C C',
        x: 'C4 D4 E4 D4 C4 D4 E4 E4 E4 D4 C4 D4 C4 E4 C4 C4',
      }),
      // Its long notes are struck again, as long notes come in the next lesson
      tune({
        id: 'maryEven',
        t: 'Mary Had a Little Lamb, first version',
        parts: [
          ['First half', 1, 4, 0, 'E, D, C and back up. Then each key a few times: E, D and E again.'],
          ['Second half', 5, 8, 0, 'It starts the same. Then D, D, E, D, and home to C.'],
        ],
        src: 'The tune of mary, with every long note played as short ones for the game',
        bar: 4,
        bpm: 70,
        pos: 28,
        hand: CDE,
        h: 'C C G C C C G C',
        x: 'E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 D4 D4 E4 E4 E4 E4 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4 C4 C4 C4',
      }),
    ],
  },
  {
    t: 'Long and short notes',
    learn: 'Count the beats. Two short notes, then one long note that you hold for two.',
    can: 'You can hold a note for one, two or four beats.',
    nick: 'Long and short',
    card: {big: 'Count the beats', keys: CDE.keys},
    hear: {from: 7, n: 3},
    intro: [
      {say: 'Music has a steady pulse, like steps when you walk. Each step is a beat. Press C.', press: 60},
      {say: 'A filled note is a quarter note. It lasts one beat. Press C and say: 1.', press: 60, page: {x: 'C4'}},
      {
        say: 'An open note with a stem is a half note: two beats. Press D and count: 1, 2.',
        press: 62,
        page: {x: 'D4:2'},
      },
      {
        say: 'An open note with no stem is a whole note: four beats. Press E and count: 1, 2, 3, 4.',
        press: 64,
        page: {x: 'E4:4'},
      },
      {
        say: 'Thin lines cut the music into bars. The 4 on top means four beats in each bar. Press E.',
        press: 64,
        page: {x: 'E4 E4 E4 E4 E4:4'},
      },
    ],
    parts: [
      tune({
        id: 'beats',
        kind: 'Drill',
        t: 'From one beat to four',
        why: 'Mary Had a Little Lamb is made of these same long and short notes.',
        src: 'Written for the game',
        bar: 4,
        bpm: 70,
        pos: 28,
        hand: CDE,
        h: 'C G C C G C C C',
        x: 'C4 C4 C4 C4 D4:2 D4:2 E4:4 E4 E4 E4:2 D4 D4 D4:2 E4:2 D4:2 C4 D4 E4 D4 C4:4',
      }),
      rl(0, false, 0),
      // Bar 4 goes up to G in print. It does so in the left hand (maryLeft), and here it stays on the three keys.
      tune({
        id: 'mary',
        t: 'Mary Had a Little Lamb',
        parts: [
          ['First half', 1, 4, 0, 'The tune you know. Now an open note is long: hold it while you count 1, 2.'],
          [
            'Second half',
            5,
            8,
            0,
            'It starts the same. Then D, D, E, D, and home to C. Hold the last C for four beats.',
          ],
        ],
        src: "The Child's Own Music Book, ed. Albert E. Wier, New York, 1918, page 49, read from a scan. Printed in F, moved to C. Its dotted notes made even, its pickup left out, and bar 4 kept on E, for the game",
        bar: 4,
        bpm: 80,
        pos: 28,
        hand: CDE,
        h: 'C C G C C C G C',
        x: 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 E4 E4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4',
      }),
    ],
  },
  {
    t: 'Five keys on the page',
    learn: 'Five keys, one finger each. One step up on the page is the next key.',
    can: 'You can read five notes and play them in time.',
    nick: 'Five keys',
    card: {big: 'C position', keys: CPOS},
    intro: [
      {
        say: 'Thumb on middle C, then one finger for each white key. This is C position. Press C.',
        press: 60,
        keys: CPOS,
      },
      {say: 'Finger 4 is on F, and finger 5, the little finger, is on G. Press G.', press: 67, keys: CPOS},
      {
        say: 'The five lines of music are the staff. Each line and each space is one key. Press E: it is the lowest line.',
        press: 64,
        page: {x: 'E4'},
      },
      {
        say: 'From a line to the next space is a step. From a line to the next line is a skip, or a third: one key left out. Press G.',
        press: 67,
        page: {x: 'E4 F4 E4 G4'},
      },
    ],
    parts: [
      tune({
        id: 'L1a',
        kind: 'Drill',
        t: 'Steps and skips',
        why: 'Steps go to the next key, skips leave one out. Both tunes have the same five keys.',
        bar: 4,
        bpm: 60,
        pos: 28,
        allF: true,
        hand: RH,
        h: 'C C C G',
        x: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 E4 G4 E4 F4 D4 C4:2',
      }),
      rl(0, false, 1),
      tune({
        id: 'bellsEven',
        t: 'Jingle Bells, first version',
        parts: [
          ['One key', 1, 2, 0, 'Short, short, long, all on E. Count the long notes.'],
          ['The jump', 3, 4, 0, 'E up to G, then down to C. Hold the last E for four beats.'],
          ['Ending', 5, 8, 0, 'First F, then E, then down to D. The last two notes get two beats each.'],
        ],
        src: 'The tune of L2b (songs.js), made even for the game',
        bar: 4,
        bpm: 90,
        pos: 28,
        hand: RH,
        h: 'C C C C F C G G',
        x: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4 D4 E4:4 F4 F4 F4 F4 F4 E4 E4 E4 E4 D4 D4 E4 D4:2 G4:2',
      }),
      tune({
        id: 'odeEven',
        t: 'Ode to Joy, first version',
        parts: [
          ['Up and down', 1, 2, 0, 'E up to G, then back down. Each step is the next key.'],
          ['Up from C', 3, 4, 0, 'From C back up to E. An open note is long: hold it while you count 1, 2.'],
          ['New ending', 7, 8, 0, 'The tune comes round again, but this time it ends on C.'],
        ],
        src: 'The tune of L1b, with bars 4 and 8 made even for the game',
        bar: 4,
        hb: 2,
        bpm: 80,
        pos: 28,
        hand: RH,
        h: 'C C C C C C C G C C C C C C G C',
        x: ode('', 'E4:2 D4:2 ') + ode('', 'D4:2 C4:2'),
      }),
    ],
  },
  {
    t: 'Eighth notes',
    learn: 'Two quick notes fit on one beat. Count: 1, 2, 3 and, 4.',
    can: 'You can play two notes on one beat.',
    nick: 'Eighth notes',
    card: {big: 'Two notes on a beat', keys: CPOS},
    intro: [
      {say: 'An eighth note is half a beat. Two of them share one beat. Press C.', press: 60, page: {x: 'C4:.5 C4:.5'}},
      {
        say: 'Count: 1 and 2 and. The second note comes on the and. Press D.',
        press: 62,
        page: {x: 'D4:.5 D4:.5 D4:.5 D4:.5'},
      },
      {
        say: 'On the page two eighth notes are joined by a thick line, the beam. Press E.',
        press: 64,
        page: {x: 'E4:.5 E4:.5'},
      },
    ],
    parts: [
      tune({
        id: 'eighths',
        kind: 'Drill',
        t: 'One and two on a beat',
        why: 'Hot Cross Buns has the same quick notes in the middle.',
        src: 'Written for the game',
        bar: 4,
        bpm: 60,
        pos: 28,
        hand: RH,
        h: 'C G C C',
        x: 'C4 C4 C4:.5 C4:.5 C4 D4:.5 D4:.5 D4:.5 D4:.5 D4:2 E4:.5 F4:.5 G4 E4:.5 F4:.5 G4 E4:.5 D4:.5 E4:.5 D4:.5 C4:2',
      }),
      rl(0, false, 2),
      tune({
        id: 'buns',
        t: 'Hot Cross Buns',
        parts: [
          ['Three notes down', 1, 2, 0, 'E, D, C: the first three keys you learned. Hold the C for two beats.'],
          ['Quick notes', 3, 4, 0, 'Four quick Cs, then four quick Ds: two notes on each beat.'],
        ],
        src: 'Traditional, the tune as it is taught today. Checked against a typed copy (Wikipedia, "Hot Cross Buns (song)", the second tune). No old print of it was found: books of 1878 and 1918 have another tune to these words. Moved to C, and played twice',
        bar: 4,
        hb: 2,
        bpm: 80,
        pos: 28,
        hand: RH,
        h: 'C C C C C G C C C C C C C G C C',
        x: 'E4 D4 C4:2 E4 D4 C4:2 C4:.5 C4:.5 C4:.5 C4:.5 D4:.5 D4:.5 D4:.5 D4:.5 E4 D4 C4:2 '.repeat(2).trim(),
      }),
    ],
  },
  {
    t: 'The left hand',
    learn: 'The left hand in C position. Little finger on C, then one finger for each key.',
    can: 'You can play a tune with your left hand.',
    nick: 'Left hand',
    card: {big: 'Left hand C position', keys: CPOSL},
    intro: [
      {
        say: 'The next C to the left of middle C is for your left hand. Put your little finger, 5, on it and press.',
        press: 48,
        keys: {48: 5},
        left: true,
      },
      {
        say: 'One finger for each white key. The thumb, 1, is on G. Press G.',
        press: 55,
        keys: CPOSL,
        left: true,
      },
      {
        say: 'This hand reads the bass clef, for low notes. Its two dots stand around the line of F. Press F.',
        press: 53,
        page: {x: 'F3:4'},
      },
      {say: 'Your C is in the second space from below. Press C.', press: 48, page: {x: 'C3:4'}},
      {
        say: 'The lowest line is low G. Find these three first, and count from there. Press G.',
        press: 43,
        page: {x: 'G2:4'},
      },
      {
        say: 'The tune is Mary Had a Little Lamb again. It starts with finger 3, on E. Press it.',
        press: 52,
        keys: CPOSL,
        left: true,
      },
    ],
    parts: [
      tune({
        id: 'L3a',
        kind: 'Drill',
        t: 'Left hand steps and skips',
        why: 'The same steps and skips as in your right hand.',
        bar: 4,
        bpm: 60,
        pos: 21,
        lh: true,
        allF: true,
        hand: LH,
        h: 'C C C G',
        x: 'C3 D3 E3 F3 G3 F3 E3 D3 C3 E3 G3 E3 F3 D3 C3:2',
      }),
      rl(0, true, 1),
      tune({
        id: 'maryLeft',
        t: 'Mary Had a Little Lamb, left hand',
        parts: [
          ['First half', 1, 4, 0, 'E, D, C and back up, with fingers 3, 4 and 5. Then a jump up to G, the thumb.'],
          ['Second half', 5, 8, 0, 'It starts the same. Then D, D, E, D, and home to C with the little finger.'],
        ],
        src: 'The same page as mary, and bar 4 goes up to G as it is printed. Moved to C and to the left hand, its dotted notes made even and its pickup left out for the game',
        bar: 4,
        bpm: 70,
        pos: 21,
        lh: true,
        hand: LH,
        h: 'C C G C C C G C',
        x: 'E3 D3 C3 D3 E3 E3 E3:2 D3 D3 D3:2 E3 G3 G3:2 E3 D3 C3 D3 E3 E3 E3 E3 D3 D3 E3 D3 C3:4',
      }),
    ],
  },
  {
    t: 'Hands together',
    learn: 'The left hand holds one note for a whole bar. The right hand plays on.',
    can: 'You can play with both hands at once.',
    nick: 'Hands together',
    card: {big: 'Both hands', keys: {...CPOSL, ...CPOS}},
    hear: {n: 4},
    intro: [
      {
        say: 'Both hands in C position. Left little finger on C. Press it.',
        press: 48,
        keys: CPOSL,
        left: true,
      },
      {say: 'Now the right thumb, on middle C. Press it.', press: 60, keys: CPOS},
      {
        say: 'Two staffs are read together. Notes above each other are played at the same time. C up to G is a fifth: five keys. Press G with your left thumb.',
        press: 55,
        page: {x: 'C3+E4:4 G3+E4:4'},
      },
    ],
    parts: [
      tune({
        id: 'hold',
        kind: 'Drill',
        t: 'One long note under four',
        why: 'Jingle Bells gets the same left hand: C, F or G, one long note in each bar.',
        src: 'Written for the game',
        bar: 4,
        bpm: 60,
        pos: 28,
        hand: BOTH,
        h: 'C F G C',
        x: 'C3~4+C4 D4 E4 D4 F3~4+F4 G4 F4 E4 G3~4+D4 E4 F4 D4 C3~4+C4:4',
      }),
      tune({
        id: 'bellsBoth',
        t: 'Jingle Bells, both hands',
        parts: [
          ['Left hand', 1, 8, 0, 'One long note in each bar: C four times, then F, C, G, G.', 'l'],
          ['Both hands', 1, 4, 0, 'The right hand has the tune you know. The left hand stays on C.'],
          ['Ending', 5, 8, 0, 'Now the left hand moves: finger 2 on F, then C, then the thumb on G.'],
        ],
        src: 'The tune of bellsEven. Left hand written for the game',
        bar: 4,
        bpm: 90,
        pos: 28,
        hand: BOTH,
        h: 'C C C C F C G G',
        right: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4 D4 E4:4 F4 F4 F4 F4 F4 E4 E4 E4 E4 D4 D4 E4 D4:2 G4:2',
        left: 'C3:4 C3:4 C3:4 C3:4 F3:4 C3:4 G3:4 G3:4',
      }),
    ],
  },
  {
    t: 'The dot',
    learn: 'A dot makes a note half as long again. Long, then a quick one: 1, 2 and.',
    can: 'You can play Ode to Joy as it is printed, with both hands.',
    nick: 'The dot',
    card: {big: 'The dot', keys: CPOS},
    hear: {n: 3},
    intro: [
      {
        say: 'A dot after a note makes it half as long again. A quarter note with a dot lasts one and a half beats. Press C.',
        press: 60,
        page: {x: 'C4:1.5'},
      },
      {
        say: 'A half note with a dot lasts three beats. Press C and count: 1, 2, 3.',
        press: 60,
        page: {x: 'C4:3 C4'},
      },
      {
        say: 'On the quarter note, count: 1, 2 and. The quick note comes on the and. Press D.',
        press: 62,
        page: {x: 'D4:1.5 D4:.5'},
      },
      {
        say: 'You know Ode to Joy with even notes. Now it gets its dot, as it is printed. Press E.',
        press: 64,
        page: {x: 'E4:1.5 D4:.5 D4:2'},
      },
    ],
    parts: [
      tune({
        id: 'dots',
        kind: 'Drill',
        t: 'Long then quick',
        why: 'The ending of Ode to Joy has this same rhythm.',
        src: 'Written for the game',
        bar: 4,
        hb: 2,
        bpm: 60,
        pos: 28,
        hand: RH,
        h: 'C C C C C C G C',
        x: 'C4:1.5 D4:.5 E4:2 E4:1.5 F4:.5 G4:2 G4:1.5 F4:.5 E4 D4 D4:1.5 C4:.5 C4:2',
      }),
      rl(0, false, 4),
      tune({
        id: 'L1b',
        t: 'Ode to Joy',
        parts: [
          ['Up and down', 1, 2, 0, 'You know this line: E up to G, then back down.'],
          ['Up from C', 3, 4, 0, 'This is new: the second E has a dot, and a quick D follows it.'],
          ['New ending', 7, 8, 0, 'The dot once more: a long D, a quick C, then home to C.'],
        ],
        bar: 4,
        hb: 2,
        bpm: 80,
        pos: 28,
        hand: RH,
        h: 'C C C C C C C G C C C C C C G C',
        x: ode('', 'E4:1.5 D4:.5 D4:2 ') + ode('', 'D4:1.5 C4:.5 C4:2'),
      }),
      tune({
        id: 'L3b',
        t: 'Ode to Joy, both hands',
        parts: [
          ['Left hand', 1, 4, 0, 'The left hand alone: little finger on C for three bars, then the thumb on G.', 'l'],
          ['Both hands', 1, 4, 0, 'The right hand is the Ode to Joy you know. The left hand adds one note a bar.'],
          ['Ending', 7, 8, 0, 'The last bar has two left hand notes: G, then C.'],
        ],
        bar: 4,
        hb: 2,
        bpm: 70,
        pos: 28,
        hand: BOTH,
        h: 'C C C C C C G G C C C C C C G C',
        x: ode('C3~4+', 'G3~4+E4:1.5 D4:.5 D4:2 ') + ode('C3~4+', 'G3~2+D4:1.5 C4:.5 C3~2+C4:2'),
      }),
    ],
  },
  {
    t: 'Rests',
    learn: 'A rest is silence. Lift your hand, and keep counting.',
    can: 'You can count a rest and come in again in time.',
    nick: 'Rests',
    card: {big: 'Rests', keys: {60: 1, 64: 3, 67: 5}},
    hear: {n: 2},
    intro: [
      {
        say: 'This sign is a rest: one beat of silence. Press C, lift your hand, and count 1, 2.',
        press: 60,
        page: {right: 'C4 r C4 r'},
      },
      {
        say: 'A small block on the middle line is a rest of two beats. Press C.',
        press: 60,
        page: {right: 'C4:2 r:2'},
      },
    ],
    parts: [
      tune({
        id: 'rests',
        kind: 'Drill',
        t: 'Play and rest',
        why: 'A rest is a beat of silence. Count it. Hot Cross Buns has one at the end of each line.',
        src: 'Written for the game',
        bar: 4,
        bpm: 70,
        pos: 28,
        hand: {
          keys: {60: 1, 64: 3, 67: 5},
          text: 'Right hand. Thumb on middle C. Lift your hand at each rest.',
        },
        h: 'C C C C',
        right: 'C4 r E4 r G4 r E4 r C4 E4 G4 r C4:2 r:2',
      }),
      tune({
        id: 'bunsRest',
        t: 'Hot Cross Buns, both hands',
        parts: [
          ['Left hand', 1, 4, 0, 'Three beats of C, and a rest. In bar 3 the thumb plays G.', 'l'],
          ['Three notes down', 1, 2, 0, 'E, D, C, and a rest. Both hands lift at the same time.'],
          ['Quick notes', 3, 4, 0, 'The left hand goes to G when the right hand goes to D.'],
        ],
        src: 'The tune of buns, with a rest where the long note ended. Left hand written for the game',
        bar: 4,
        hb: 2,
        bpm: 80,
        pos: 28,
        hand: BOTH,
        h: 'C C C C C G C C C C C C C G C C',
        right: 'E4 D4 C4 r E4 D4 C4 r C4:.5 C4:.5 C4:.5 C4:.5 D4:.5 D4:.5 D4:.5 D4:.5 E4 D4 C4 r '.repeat(2),
        left: 'C3:3 r C3:3 r C3:2 G3:2 C3:3 r '.repeat(2),
      }),
    ],
  },
  {
    t: 'Three chords',
    learn: 'A chord is three notes at once. This is C, with fingers 5, 3 and 1.',
    can: 'You can play C, F and G from their names, under a song.',
    nick: 'Three chords',
    card: {big: 'Chords C, F and G', keys: CCH},
    intro: [
      {
        say: 'Three notes at once make a chord. Left little finger on C. Press it.',
        press: 48,
        keys: CCH,
        left: true,
      },
      {say: 'Finger 3 is on E. Press it.', press: 52, keys: CCH, left: true},
      {
        say: 'The thumb is on G. All three together are the chord of C. Press G.',
        press: 55,
        keys: CCH,
        left: true,
      },
      {
        say: 'The letter over the music is the name of the chord. C is always the notes C, E and G. Press C.',
        press: 48,
        page: {x: 'C3+E3+G3:4', h: 'C', sym: true},
      },
      {
        say: 'F is F, A and C. Here C is at the bottom, and the name stays F. Press F.',
        press: 53,
        page: {x: 'C3+F3+A3:4', h: 'F', sym: true},
      },
      {
        say: 'Some tunes begin before beat 1. Those first notes are the pickup. Oh! Susanna starts that way. Press D.',
        press: 62,
        page: {x: 'C4:.5 D4:.5 E4 G4 G4:1.5 A4:.5', pick: 1},
      },
    ],
    parts: [
      tune({
        id: 'L6a',
        kind: 'Chords',
        t: 'Chord changes',
        why: 'These are the three chords of Oh! Susanna. The letter over each bar is its name.',
        bar: 4,
        bpm: 60,
        loop: true,
        lh: true,
        sym: true,
        hand: {keys: CCH, text: 'Left hand: C is C E G, F is C F A, G is B D G. Then back to C.'},
        h: 'C F G C',
        x: 'C3+E3+G3:4 C3+F3+A3:4 B2+D3+G3:4 C3+E3+G3:4',
      }),
      tune({
        id: 'susannaChords',
        t: 'Oh! Susanna, the chords',
        parts: [
          ['The verse', 1, 4, 1, 'The flute starts, and you rest for one beat. Then C for three bars, and G.'],
          ['Two chords in a bar', 5, 8, 1, 'It starts the same. Then one bar has two chords, C and G: two beats each.'],
          ['The chorus', 9, 12, 0, 'F comes in here, for two bars. Then C, then G.'],
        ],
        src: SUSANNA.src + ' Left hand written for the game',
        duet: true,
        duo: false,
        sym: true,
        bar: 4,
        pick: 1,
        hb: 2,
        bpm: 80,
        hand: {
          keys: CCH,
          text: 'The flute has the tune. You play each chord on beat 1 with your left hand.',
        },
        h: 'C C C C C C G G C C C C C G C C F F F F C C G G C C C C C G C C',
        left: `r:1 ${C}:4 ${C}:4 ${C}:4 ${G}:4 ${C}:4 ${C}:4 ${C}:2 ${G}:2 ${C}:4 ${F}:4 ${F}:4 ${C}:4 ${G}:4 ${C}:4 ${C}:4 ${C}:2 ${G}:2 ${C}:4`,
        right: SUSANNA.verse + SUSANNA.chorus,
      }),
    ],
  },
  {
    t: 'Chords and tune',
    learn: 'The left hand plays the chord on beat 1 and holds it. The right hand plays on.',
    can: 'You can play a song with both hands: tune and chords.',
    nick: 'Chords and tune',
    card: {big: 'Chord and tune', keys: {...CCH, ...CPOS}},
    hear: {n: 4},
    intro: [
      {
        say: "You know the chords, and you know the tune's five keys. Now they go together. Press C with your left little finger.",
        press: 48,
        keys: CCH,
        left: true,
      },
      {
        say: 'The chord comes on beat 1, the first beat of the bar. Press middle C with your right thumb.',
        press: 60,
      },
    ],
    parts: [
      tune({
        id: 'chordHold',
        kind: 'Drill',
        t: 'A chord under four notes',
        why: 'Oh! Susanna does the same: a chord on beat 1, and the tune goes on.',
        src: 'Written for the game',
        bar: 4,
        bpm: 60,
        pos: 28,
        hand: {keys: {...CCH, ...CPOS}, text: 'Left hand on the C chord. Right hand in C position.'},
        h: 'C C G C',
        x: `${sus}C4 D4 E4 D4 ${sus}E4 F4 G4 E4 B2~4+D3~4+G3~4+D4 E4 F4 D4 ${sus}C4:4`,
      }),
      rl(0, false, WITH),
      tune({
        id: 'L6b',
        t: 'Oh! Susanna',
        parts: [
          [
            'Right hand',
            1,
            4,
            1,
            'The tune alone. C and D come before beat 1: that is the pickup. Only A lies outside your five keys.',
            'r',
          ],
          ['Left hand', 1, 4, 1, 'The chords alone: C for three bars, then G, as in your chord changes.', 'l'],
          ['Both hands', 1, 4, 1, 'Now together. Each chord comes on beat 1, and you hold it.'],
          ['Ending', 5, 8, 1, 'It starts the same. Then one bar has two chords: C and G.'],
        ],
        bar: 4,
        pick: 1,
        hb: 2,
        bpm: 80,
        f: '12 3445 4212 3321 212 3445 4212 3322 1',
        hand: {
          keys: {...CCH, ...CPOS},
          text: 'The left hand plays each chord on beat 1 and holds it. Right thumb starts on middle C.',
        },
        h: 'C C C C C C G G C C C C C G C C',
        x: `C4:.5 D4:.5 ${sus}E4 G4 G4:1.5 A4:.5 ${sus}G4 E4 C4:1.5 D4:.5 ${sus}E4 E4 D4 C4 B2~4+D3~4+G3~4+D4:3 C4:.5 D4:.5 ${sus}E4 G4 G4:1.5 A4:.5 ${sus}G4 E4 C4:1.5 D4:.5 C3~2+E3~2+G3~2+E4 E4 B2~2+D3~2+G3~2+D4 D4 C3~3+E3~3+G3~3+C4:3`,
      }),
    ],
  },
  {
    t: 'Ties',
    learn: 'A tie joins two notes into one. Play the first, and hold it through the second.',
    can: 'You can hold a note over the bar line, with chords under it.',
    nick: 'Ties',
    card: {big: 'The tie', keys: CPOS},
    hear: {from: 4, n: 4},
    intro: [
      {
        say: 'A curved line to the same note is a tie. Play once, and hold it for both notes. Press G.',
        press: 67,
        page: {x: 'G4:5 F4 E4 D4'},
      },
      {
        say: 'So a note can last longer than a bar. Count on over the bar line: 1, 2, 3, 4, 1. Press G.',
        press: 67,
        page: {x: 'G4:5 F4 E4 D4'},
      },
    ],
    parts: [
      tune({
        id: 'ties',
        kind: 'Drill',
        t: 'Hold over the bar line',
        why: 'When the Saints holds its long notes in the same way.',
        src: 'Written for the game',
        bar: 4,
        bpm: 80,
        pos: 28,
        hand: {keys: {...CCH, ...CPOS}, text: 'Left hand on the C chord. Right hand in C position.'},
        h: 'C C C G G C',
        right: 'C4 D4 E4 F4 G4:5 F4 E4 F4 D4:5 E4 F4 D4 C4:4',
        left: `${C}:4 ${C}:4 ${C}:4 ${G}:4 ${G}:4 ${C}:4`,
      }),
      tune({
        id: 'saintsEven',
        t: 'When the Saints Go Marching In, first version',
        parts: [
          ['Right hand', 1, 4, 3, 'C, E, F and a long G. The tie takes it over the bar line: five beats.', 'r'],
          ['Left hand', 5, 12, 0, 'C, then G, back to C, and F: your three chords, one in each bar.', 'l'],
          ['Both hands', 1, 8, 3, 'Three notes lead in, and the first chord comes with the long G.'],
          ['Ending', 9, 16, 2, 'F comes in under the tune. Near the end one bar has two chords, C and G.'],
        ],
        src: 'The tune as typed in the Nottingham Music Database ("Saints"), moved from G to C. Left hand written for the game',
        sym: true,
        bar: 4,
        pick: 3,
        hb: 2,
        bpm: 100,
        pos: 28,
        hand: {
          keys: {...CCH, ...CPOS},
          text: 'Left hand on the C chord. Right thumb on middle C: one finger for each key.',
        },
        h: 'C C C C C C C C C C C C G G G G C C C C F F F F C C C G C C C',
        right: `C4 E4 F4 G4:5 C4 E4 F4 G4:5 C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:6 E4 D4
          C4:3 C4 E4:2 G4:2 G4 F4:5 E4 F4 G4:2 E4:2 C4:2 D4:2 C4:5`,
        left: `r:3 ${`${C}:4 `.repeat(6)}${G}:4 ${G}:4 ${C}:4 ${C}:4 ${F}:4 ${F}:4 ${C}:4 ${C}:2 ${G}:2 ${C}:4 ${C}:1`,
      }),
    ],
  },
  {
    t: 'The C scale',
    learn: 'The C major scale. After finger 3, the thumb goes under to F.',
    can: 'You can play a whole scale, and a tune that runs down it.',
    nick: 'C scale',
    card: {
      big: 'C major scale',
      keys: {60: 1, 62: 2, 64: 3, 65: 1, 67: 2, 69: 3, 71: 4, 72: 5},
    },
    intro: [
      {
        say: 'A scale goes up step by step, from C to the next C: an octave. That is eight keys, and you have five fingers. Press C.',
        press: 60,
      },
      {
        say: 'After finger 3 the thumb goes under your hand, to F. Press F with your thumb.',
        press: 65,
        keys: {64: 3, 65: 1},
        steps: [64, 65],
      },
      {
        say: 'Then 2, 3, 4, and finger 5 on the high C. Press it.',
        press: 72,
        keys: {65: 1, 67: 2, 69: 3, 71: 4, 72: 5},
        steps: [65, 67, 69, 71, 72],
      },
      {
        say: 'Joy to the World has a 2 on top at the start: two beats in each bar. Count 1, 2. Press the high C.',
        press: 72,
        page: {bar: 2, x: 'C5 B4:.5 A4:.5'},
      },
    ],
    parts: [
      'C1',
      tune({
        id: 'L4b',
        t: 'Joy to the World',
        parts: [
          ['Down the scale', 1, 4, 0, 'The C scale from the top to the bottom. Here each bar has two beats.', 'r'],
          ['Both hands', 1, 4, 0, 'The left hand holds one note in each bar: C, C, G, C.'],
          ['Back up', 5, 7, 0.5, 'From G back up to the high C, over F, G and C.'],
        ],
        bar: 2,
        bpm: 70,
        f: '54321321 233445',
        hand: {
          keys: {48: 5, 53: 2, 55: 1, 72: 5, 71: 4, 69: 3, 67: 2, 65: 1},
          text: 'Right hand: finger 5 on the high C, then down the whole scale. Left hand: one long note in each bar.',
        },
        h: 'C C G C F G C',
        // two even notes in bar 1, where print has a dot
        right: 'C5 B4:.5 A4:.5 G4:1.5 F4:.5 E4 D4 C4:1.5 G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:2',
        left: 'C3:2 C3:2 G3:2 C3:2 F3:2 G3:2 C3:2',
      }),
    ],
  },
  {
    t: 'Left-hand scale',
    learn: 'The C major scale in the left hand. After the thumb, finger 3 goes over to A.',
    nick: 'Left-hand scale',
    card: {
      big: 'Scale, left hand',
      keys: {48: 5, 50: 4, 52: 3, 53: 2, 55: 1, 57: 3, 59: 2, 60: 1},
    },
    intro: [
      {
        say: 'After the thumb on G, finger 3 goes over it, to A. Press A.',
        press: 57,
        keys: {55: 1, 57: 3},
        left: true,
        steps: [55, 57],
      },
      {
        say: 'Then finger 2 on B, and the thumb on middle C. Press it.',
        press: 60,
        keys: {57: 3, 59: 2, 60: 1},
        left: true,
        steps: [57, 59, 60],
      },
      {
        say: 'On the bass staff, middle C stands on a short line over the top. It is the same key as for your right hand. Press it.',
        press: 60,
        page: {left: 'B3:2 C4:2'},
      },
    ],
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
      er(0),
      tune({
        id: 'joyLeft',
        t: 'Joy to the World, left hand',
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
    ],
  },
  {
    t: 'Three beats in a bar',
    learn: 'Three beats in each bar. Count 1, 2, 3. The first one is the strongest.',
    nick: 'Three beats',
    card: {big: 'Three beats in a bar', keys: {60: 1, 64: 3, 67: 5}},
    hear: {n: 3},
    intro: [
      {
        say: 'Now the number on top is a 3: three beats in each bar. Lean on the first one. Press C.',
        press: 60,
        page: {bar: 3, x: 'C4 G4 G4 C4 G4 G4'},
      },
      {
        say: 'A half note with a dot fills the bar. Press C with your left hand, and count: 1, 2, 3.',
        press: 48,
        page: {bar: 3, x: 'C3:3 C3:3'},
      },
    ],
    parts: [
      tune({
        id: 'three',
        kind: 'Drill',
        t: 'One low note, three beats',
        why: "Lavender's Blue goes the same way. At the end of a big skip, finger 5 reaches one key further, to A.",
        src: 'Written for the game',
        bar: 3,
        bpm: 80,
        rf: '155 135 155 1',
        hand: {
          keys: {48: 5, 53: 2, 60: 1, 64: 3, 67: 5},
          text: 'Both hands in C position. The left hand holds its note for the whole bar.',
        },
        h: 'C C F C',
        right: 'C4 G4 G4 C4 E4 G4 C4 A4 A4 C4:3',
        left: 'C3:3 C3:3 F3:3 C3:3',
      }),
      tune({
        id: 'lavender',
        t: "Lavender's Blue",
        parts: [
          ['Up to G and A', 1, 4, 0, 'The skips you just played: C up to G, then C up to A.', 'r'],
          ['Both hands', 1, 4, 0, 'Two bars on C, two bars on F. Each low note lasts three beats.'],
          ['Ending', 5, 8, 0, 'It starts the same. Then F, E, D and home to C, over G and C.'],
        ],
        src: 'An English song. Checked against a typed copy (Wikipedia, "Lavender\'s Blue"), in G in 3/8: moved to C, with every note twice as long. Left hand written for the game',
        bar: 3,
        bpm: 96,
        rf: '155 54321 155 5 155 54321 432 1',
        hand: {
          keys: {48: 5, 53: 2, 55: 1, 60: 1, 67: 5},
          text: 'Right thumb on middle C, finger 5 on G. Left hand in C position.',
        },
        h: 'C C F F C C G C',
        right: `C4 G4 G4 G4 F4:.5 E4:.5 D4:.5 C4:.5 C4 A4 A4 A4:3
          C4 G4 G4 G4 F4:.5 E4:.5 D4:.5 C4:.5 F4 E4 D4 C4:3`,
        left: 'C3:3 C3:3 F3:3 F3:3 C3:3 C3:3 G3:3 C3:3',
      }),
    ],
  },
  {
    t: 'G major',
    learn: 'The G major scale. A sharp is the next key to the right: here F sharp, for finger 4.',
    nick: 'G major',
    card: {big: 'G major', keys: {55: 1, 57: 2, 59: 3, 60: 1, 62: 2, 64: 3, 66: 4, 67: 5}},
    intro: [
      {
        say: 'A sharp makes a note one key higher. F sharp is the black key between F and G. Press it.',
        press: 66,
        page: {x: 'F4 F#4'},
      },
      {
        say: 'A sharp at the start of the line is the key signature: every F in the piece is F sharp. Press F sharp.',
        press: 66,
        page: {k: 1, x: 'E4 F#4 G4:2'},
      },
      {
        say: 'The tune sits high, up to the G on top of the staff. Press that G with your little finger.',
        press: 79,
        keys: {72: 1, 74: 2, 76: 3, 78: 4, 79: 5},
      },
      {
        say: 'The scale begins on the G below middle C. It hangs under two short lines. Press it with your thumb.',
        press: 55,
        page: {right: 'C4 B3 A3 G3'},
      },
    ],
    parts: [
      'G1',
      'G1l',
      tune({
        id: 'gHigh',
        kind: 'Drill',
        t: 'High on the keyboard',
        why: 'The Minuet has these same five notes up, and the jump down from high G.',
        src: 'Written for the game',
        k: 1,
        bar: 4,
        bpm: 60,
        def: 0.5,
        allF: true,
        loop: true,
        f: '123451 123451 123451 54321',
        hand: {keys: {67: 1, 69: 2, 71: 3, 72: 4, 74: 5}, text: 'Right hand. Thumb on the G above middle C.'},
        h: 'G C C G',
        x: 'G4 A4 B4 C5 D5:1 G4:1 C5 D5 E5 F#5 G5:1 G4:1 C5 D5 E5 F#5 G5:1 G4:1 D5 C5 B4 A4 G4:2',
      }),
      rl(1, true, 1),
      rl(1, false, UP),
      tune({
        id: 'L7b',
        t: 'Minuet in G (Petzold)',
        parts: [
          ['Down to G', 1, 2, 0, 'The first five notes of your G scale, from D down to G and back.', 'r'],
          ['Left hand', 1, 8, 0, 'One long note in each bar, inside five keys: from low G up to D.', 'l'],
          ['Up to high G', 1, 4, 0, 'Both hands now. Five keys up to G, then a jump down, as in your drill.'],
          ['Walking down', 5, 6, 0, 'One shape, two times: first from C, then one key lower, from B.'],
          ['Ending', 7, 8, 0, 'It starts on F sharp, the black key of your scale, and stops on a long A.'],
        ],
        k: 1,
        bar: 3,
        bpm: 90,
        def: 0.5,
        hand: {
          keys: {43: 5, 74: 5, 67: 1},
          text: 'Right hand: finger 5 on the high D, thumb on the G below. Left hand: little finger on low G.',
        },
        h: 'G G C G Am G D D',
        left: 'G2:3 B2:3 C3:3 B2:3 A2:3 G2:3 D3:3 D3:3',
        right:
          'D5:1 G4 A4 B4 C5 D5:1 G4:1 G4:1 E5:1 C5 D5 E5 F#5 G5:1 G4:1 G4:1 C5:1 D5 C5 B4 A4 B4:1 C5 B4 A4 G4 F#4:1 G4 A4 B4 G4 A4:3',
      }),
    ],
  },
  {
    t: 'F major',
    learn: 'The F major scale. A flat is the next key to the left: here B flat, for finger 4.',
    nick: 'F major',
    card: {big: 'F major', keys: {65: 1, 67: 2, 69: 3, 70: 4, 72: 1, 74: 2, 76: 3, 77: 4}},
    intro: [
      {
        say: 'A flat makes a note one key lower. B flat is the black key just left of B. Press it.',
        press: 70,
        page: {x: 'B4 Bb4'},
      },
      {
        say: 'Here the key signature is one flat: every B in the piece is B flat. Press B flat.',
        press: 70,
        page: {k: -1, x: 'A4 Bb4 C5:2'},
      },
      {
        say: 'The left-hand scale goes up past middle C: D, then E on the second short line, then F. Press that F.',
        press: 65,
        page: {k: -1, left: 'C4 D4 E4 F4'},
      },
    ],
    parts: [
      'F1',
      'F1l',
      rl(2, true, 1),
      rl(2, false, UP),
      tune({
        id: 'L8c',
        t: 'Frère Jacques',
        parts: [
          ['First line', 1, 2, 0, 'F, G, A: the first notes of your F scale, two times.', 'r'],
          ['Left hand', 1, 8, 0, 'F and C take turns, two beats each. Only the last bars are quicker.', 'l'],
          ['Both hands', 1, 2, 0, 'The left hand rocks from F to C, slow and even.'],
          ['Second line', 3, 4, 0, 'On up the scale: A, B flat, and a long C.'],
          ['Quick notes', 5, 6, 0, 'Two notes on a beat. Finger 4 takes C, so that finger 5 can reach D.'],
          ['Ending', 7, 8, 0, 'Finger 2 is on F, and the thumb goes down to C. Both hands move together here.'],
        ],
        k: -1,
        bar: 4,
        bpm: 90,
        f: '1231 1231 345 345 454321 454321 212 212',
        hand: {
          keys: {41: 5, 48: 1, 65: 1, 67: 2, 69: 3, 70: 4, 72: 5},
          text: 'Right hand in F position: thumb on F, finger 4 on B flat. Left hand: low F and C, a fifth.',
        },
        h: 'F F F F F F F F',
        left: 'F2:2 C3:2 '.repeat(6) + 'F2 C3 F2:2 F2 C3 F2:2',
        right:
          'F4 G4 A4 F4 F4 G4 A4 F4 A4 Bb4 C5:2 A4 Bb4 C5:2 C5:.5 D5:.5 C5:.5 Bb4:.5 A4 F4 C5:.5 D5:.5 C5:.5 Bb4:.5 A4 F4 F4 C4 F4:2 F4 C4 F4:2',
      }),
    ],
  },
  {
    t: 'D major',
    learn: 'The D major scale. It has two black keys: F sharp, and here C sharp for finger 4.',
    nick: 'D major',
    card: {
      big: 'D major',
      keys: {62: 1, 64: 2, 66: 3, 67: 1, 69: 2, 71: 3, 73: 4, 74: 5},
    },
    intro: [
      {
        say: 'Two sharps now: F sharp, which you know, and C sharp, the black key just right of C. Press C sharp.',
        press: 73,
        page: {k: 2, x: 'B4 C#5 D5:2'},
      },
      {
        say: 'Your three chords move with you. In D they are D, G and A. This is D: D, F sharp, A. Press D.',
        press: 50,
        page: {k: 2, x: 'D3+F#3+A3:4', h: 'D', sym: true},
      },
    ],
    parts: [
      'D1',
      'D1l',
      'chD',
      rl(3, true, 1),
      rl(3, false, UP),
      // the first verse line once, not twice, and then the refrain
      tune({
        id: 'nowell',
        t: 'The First Noel',
        parts: [
          [
            'Up the scale',
            1,
            4,
            1,
            'Down to D, then up your D scale. The thumb goes under to G, and finger 4 takes C sharp.',
            'r',
          ],
          ['Left hand', 1, 8, 0, 'The three chords you just played: D, G and A, one in each bar.', 'l'],
          ['Both hands', 1, 4, 1, 'Two notes lead in, and the first chord comes with the low D.'],
          ['The top', 5, 8, 1, 'High D, C sharp and B, two times. Then down through A and G to F sharp.'],
          ['The refrain', 9, 12, 1, 'It starts the same. Then it jumps from A up to D, and comes down over C sharp.'],
        ],
        src: 'ftp/Traditional/first_noel/first_noel.ly, Soprano, bars 1 to 8 and 17 to 24 with their pickups. Left hand and chords written for the game, the fingers are those of the D scale',
        k: 2,
        bar: 3,
        pick: 1,
        bpm: 84,
        f: '32 1231 234 543 234 543 234 521 3 32 1231 254 33 22 543 234 521 3',
        hand: {
          keys: {50: 5, 54: 3, 57: 1, 62: 1, 64: 2, 66: 3},
          text: 'Right hand: finger 3 on F sharp, then down to D with the thumb. Left hand on the D chord.',
        },
        h: 'D D G D G A D D D D G D G A D D',
        left: 'r ' + 'DDGDGADDDDGDGAD'.replace(/./g, c => IN_D[c] + ':3 ') + IN_D.D + ':2',
        right: `F#4:.5 E4:.5 D4:1.5 E4:.5 F#4:.5 G4:.5 A4:2 B4:.5 C#5:.5 D5 C#5 B4 A4:2 B4:.5 C#5:.5 D5 C#5 B4 A4 B4 C#5 D5 A4 G4 F#4:2
          F#4:.5 E4:.5 D4:1.5 E4:.5 F#4:.5 G4:.5 A4:2 D5:.5 C#5:.5 B4:2 B4 A4:2 A4 D5 C#5 B4 A4 B4 C#5 D5 A4 G4 F#4:2`,
      }),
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
