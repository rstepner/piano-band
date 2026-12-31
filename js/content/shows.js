// The short animation at the start of a lesson: its new thing on the keys, on the page and in sound, all at once, before you play anything.
// js/draw/show.js draws one, js/play/copy.js plays it. Here is only what is in it.
//
// SHOWS has one for each lesson, by the id of a piece in that lesson: its first step, if that has no other lesson. A lesson without one starts with its intro or its bit.
// When a piece moves to another lesson, look if its animation still shows the new thing of that lesson.
// It takes 6 to 12 seconds with everything, and shows one thing. Its notes are the ones the lesson teaches: look at its first step.
// tests/content.test.js tells what is wrong with one.
//
// THE MUSIC, written as in tune() (tune.js):
//   right, left    the notes of each hand: 'C4 D4:2 C4+E4+G4 r'. A note without a length lasts one beat. inner: a second voice of the right hand, under the first.
//   bpm            beats a minute, 60 when left out. So a beat is a second: 8 beats and the start and the end make about 10 seconds.
//   bar, big, q    beats in a bar, 4 when left out. For 6/8: bar: 6, big: 3, q: 2, and a beat is an eighth note.
//   def            how long a note without a length is
//   pick           beats before the first bar
//   k, keyAt       sharps (flats below 0) at the start of the line, and [[bar, k], ...] where that changes. Bars count from 0.
//   lclef, rclef   another clef, as {0: 'treble'}
//   sym, h         the names of the chords, one for each bar (or for each hb beats): sym: true, h: 'C Am'. A name shows where it changes, and one space more leaves a bar without: ' C'.
//   dyn            loud and soft: [[beat, 'p'], [beat, '<'], [beat, 'f']]. You hear it, and the blocks of 'beats' are as high as the notes are loud.
//   phr            smooth: an arc over the right hand, [[beat of its first note, beat of its last], ...]
//   short          true: every note shorter than a beat is played short, and has its dot. [[beat of the first, beat of the last], ...]: only these
//   pedal          true, or the beats where it goes down anew. What it holds rings on, and 'beats' has a line for it.
//   swing          true: pairs of eighths are played long and short, with the sign for it on the page. A number: only from that beat on, without the sign, to hear even ones first.
//
// THE FINGERS: rightHand and leftHand, one group for each time that hand plays, with a finger for each of its keys from low to high: '1 2 3 135'.
//   With them a hand is drawn that plays it, and its thumb crosses by itself. Without them only the keys light up, which is enough when the fingers are not the point.
//   The keyboard is as wide as the notes and marks need: within two and a half octaves the keys stay large on a phone.
//
// THE WORDS: say, one to three captions, [[beat it comes at, 'words'], ...], the first at 0. Each stands until the next one comes.
//   Small plain words, true at that moment. The test counts if there is time to read it. All of them in a row are also what a player reads who asked for less motion.
//
// THE MARKS: marks, a list of {show, at, till}. at: the beat it comes at. till: the beat it goes, else it stays. show is one of these:
//   arrow  {from, to, word}  from key to key (midi numbers) over the keyboard, and on the page to the note at that beat from the one before, when those are its two notes, one higher than the other.
//                            For a sharp or a flat, a step, a leap, a thumb that crosses, a note of a chord that moves. word: a short one, like '♯'
//   keys   {keys, word}      a bracket over these keys of the keyboard, played or not
//   chord  {hand}            a bracket around the notes of the chord at that beat, on the page and over the keys. hand: 'left' or 'right', when both play there
//   group  {to, word}        a bracket over the music from that beat up to beat to: a pattern that comes back, notes that share a beat.
//                            No word where the names of the chords are printed (sym): they stand there
//   ring   {sign}            a ring around the note at that beat, with its dot and its sharp or flat. sign: around the signs just before it instead, by their name in
//                            draw/glyphs.js: 's' and 'b' the sharps and flats, 'bass' and 'treble' the clefs. 'r1', a rest of one beat: at is then the beat of silence
//   beats  {to, word}        a row under the music that counts the beats from there up to beat to. In it each note is a block that grows for as long as it sounds,
//                            with a line for each hand and voice. For long and short, dots, quick notes, notes between the beats, triplets, a waltz.
//                            Up to three rows stand under each other, so that two ways to play can be compared: even over swung. word: what this row is

import {barNo, layout, left, pedals, swung} from '../music.js';
import {tune} from './tune.js';

export const MARKS = ['arrow', 'keys', 'chord', 'group', 'ring', 'beats'];

// They are not in the order of the lessons: many lessons have moved since, and the headings here say where they once were.
export const SHOWS = {
  // ---------- the garage ----------
  cde: {
    right: 'C4:4 D4 E4:3',
    rightHand: '1 2 3',
    say: [
      [0, 'Middle C is just left of the two black keys.'],
      [4, 'D and E are the next two white keys.'],
    ],
    marks: [{show: 'keys', at: 0, keys: [61, 63], word: 'two black keys'}],
  },
  L1a: {
    right: 'C4 D4 E4 F4 G4:4',
    rightHand: '1 2 3 4 5',
    say: [
      [0, 'One step up on the page is the next key.'],
      [4, 'Five keys, and one finger for each.'],
    ],
    marks: [
      {show: 'arrow', at: 1, from: 60, to: 62},
      {show: 'arrow', at: 2, from: 62, to: 64},
      {show: 'arrow', at: 3, from: 64, to: 65},
      {show: 'arrow', at: 4, from: 65, to: 67},
    ],
  },
  beats: {
    bpm: 80,
    right: 'C4 C4 C4 C4 D4:2 D4:2 E4:4',
    rightHand: '1 1 1 1 2 2 3',
    say: [
      [0, 'A filled note lasts one beat.'],
      [4, 'An open note with a stem lasts two.'],
      [8, 'An open note with no stem lasts four.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 4},
      {show: 'beats', at: 4, to: 8},
      {show: 'beats', at: 8, to: 12},
    ],
  },
  eighths: {
    right: 'C4 C4 C4 C4 C4 C4 C4:.5 C4:.5 C4',
    rightHand: '1 1 1 1 1 1 1 1 1',
    say: [
      [0, 'One note on each beat.'],
      [4, 'Now two quick notes share beat 3.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 4},
      {show: 'beats', at: 4, to: 8},
      {show: 'group', at: 6, to: 7, word: 'one beat'},
    ],
  },
  dots: {
    bpm: 56,
    right: 'E4 D4 D4:2 E4:1.5 D4:.5 D4:2',
    rightHand: '3 2 2 3 2 2',
    say: [
      [0, 'Two even notes, one beat each.'],
      [4, 'A dot: half as long again.'],
      [6, 'The quick note comes on the and.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 4},
      {show: 'beats', at: 4, to: 8},
      {show: 'ring', at: 4},
    ],
  },
  rests: {
    bpm: 56,
    right: 'C4:2 E4:2 C4 r E4 r',
    rightHand: '1 3 1 3',
    say: [
      [0, 'Each note sounds for two beats.'],
      [4, 'Now a rest after each note: a beat of silence.'],
      [7.1, 'Lift your hand, and keep counting.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 4},
      {show: 'beats', at: 4, to: 8},
      {show: 'ring', at: 5, sign: 'r1'},
      {show: 'ring', at: 7, sign: 'r1'},
    ],
  },
  twoChords: {
    bpm: 76,
    left: 'C3 E3 G3:2 C3+E3+G3:4 B2+D3+G3:4',
    leftHand: '5 3 1 531 531',
    sym: true,
    h: ' C G',
    say: [
      [0, 'C, E and G, one after the other.'],
      [4, 'All at once: a chord. Its name is C.'],
      [8, 'The thumb stays. The other two go down: this is G.'],
    ],
    marks: [
      {show: 'chord', at: 4, till: 8},
      {show: 'arrow', at: 8, from: 48, to: 47},
      {show: 'arrow', at: 8, from: 52, to: 50},
      {show: 'keys', at: 8, keys: [55]},
    ],
  },
  L3a: {
    left: 'C3 D3 E3 F3 G3:4',
    leftHand: '5 4 3 2 1',
    say: [
      [0, 'This is the bass clef, for low notes.'],
      [4, 'Little finger on C, thumb on G.'],
    ],
    marks: [{show: 'ring', at: 0, sign: 'bass'}],
  },
  hold: {
    left: 'C3:4 C3:4',
    right: 'C4 D4 E4 D4 E4 F4 G4 E4',
    leftHand: '5 5',
    rightHand: '1 2 3 2 3 4 5 3',
    say: [
      [0, 'Both hands start together.'],
      [2, 'The left hand holds its note for the whole bar.'],
    ],
    marks: [{show: 'beats', at: 0, to: 8}],
  },

  // ---------- the open mic ----------
  L6a: {
    left: 'C3+E3+G3:4 C3+F3+A3:4',
    leftHand: '531 521',
    sym: true,
    h: 'C F',
    say: [
      [0, 'You know this chord: C.'],
      [4, 'The little finger stays.'],
      [6, 'With F and A over it, this is the chord of F.'],
    ],
    marks: [
      {show: 'keys', at: 4, keys: [48], word: 'stays'},
      {show: 'arrow', at: 4, from: 52, to: 53},
      {show: 'arrow', at: 4, from: 55, to: 57},
    ],
  },
  chordHold: {
    left: 'C3+E3+G3:4 C3+E3+G3:4',
    right: 'C4 D4 E4 D4 E4 F4 G4 E4',
    leftHand: '531 531',
    rightHand: '1 2 3 2 3 4 5 3',
    say: [
      [0, 'The chord comes on beat 1.'],
      [2, 'It holds on while the right hand plays the tune.'],
    ],
    marks: [
      {show: 'chord', at: 0, hand: 'left'},
      {show: 'beats', at: 0, to: 8},
    ],
  },
  ties: {
    left: 'C3+E3+G3:4 C3+E3+G3:4',
    right: 'G4:5 F4 E4 D4',
    leftHand: '531 531',
    rightHand: '5 4 3 2',
    say: [
      [0, 'The curved line is a tie. Press G only once.'],
      [4, 'A new bar, and the same G still sounds.'],
    ],
    marks: [
      {show: 'group', at: 0, to: 5},
      {show: 'beats', at: 0, to: 8},
    ],
  },

  // ---------- the bar tour ----------
  C1: {
    right: 'C4 D4 E4 F4 G4 A4 B4 C5',
    rightHand: '1 2 3 1 2 3 4 5',
    say: [
      [0, 'Eight keys, but only five fingers.'],
      [2, 'After finger 3, the thumb goes under to F.'],
      [5, 'Now four more fingers reach up to C.'],
    ],
    marks: [{show: 'arrow', at: 3, from: 64, to: 65, word: 'thumb under'}],
  },
  L5a: {
    left: 'C3 D3 E3 F3 G3 A3 B3 C4',
    leftHand: '5 4 3 2 1 3 2 1',
    say: [
      [0, 'The left hand starts with finger 5.'],
      [3, 'After the thumb, finger 3 goes over to A.'],
      [6, 'And the thumb ends on middle C.'],
    ],
    marks: [{show: 'arrow', at: 5, from: 55, to: 57, word: '3 goes over'}],
  },
  three: {
    bpm: 66,
    bar: 3,
    left: 'C3:3 C3:3 C3:3',
    right: 'C4 G4 G4 C4 E4 G4 C4:3',
    leftHand: '5 5 5',
    rightHand: '1 5 5 1 3 5 1',
    say: [
      [0, 'Now each bar has three beats: 1, 2, 3.'],
      [3, 'Lean on beat 1. It is the strongest.'],
      [6, 'And the left hand holds for all three.'],
    ],
    marks: [
      {show: 'group', at: 0, to: 3, word: 'one bar'},
      {show: 'group', at: 3, to: 6, word: 'one bar'},
      {show: 'beats', at: 0, to: 9},
    ],
  },
  G1: {
    right: 'F4 F#4:3 E4 F#4 G4:2',
    rightHand: '4 4 3 4 5',
    keyAt: [[1, 1]],
    say: [
      [0, 'This is F.'],
      [1, 'A sharp: the next key to the right.'],
      [4, 'Here it is for every F that comes.'],
    ],
    marks: [
      {show: 'arrow', at: 1, from: 65, to: 66, word: '♯'},
      {show: 'ring', at: 1, till: 4},
      {show: 'ring', at: 4, sign: 's'},
    ],
  },
  gHigh: {
    bpm: 56,
    k: 1,
    def: 0.5,
    right: 'G4 A4 B4 C5 D5:1 G4:1 C5 D5 E5 F#5 G5:2',
    rightHand: '1 2 3 4 5 1 1 2 3 4 5',
    say: [
      [0, 'Thumb on G, and five fingers up to D.'],
      [4, 'Now the thumb goes up to C.'],
      [6, 'Finger 5 has high G, on top of the staff.'],
    ],
    marks: [
      {show: 'keys', at: 0, till: 4, keys: [67, 69, 71, 72, 74]},
      {show: 'arrow', at: 4, till: 5, from: 67, to: 72},
      {show: 'keys', at: 5, keys: [72, 74, 76, 78, 79], word: 'thumb on C'},
      {show: 'ring', at: 6},
    ],
  },
  F1: {
    right: 'B4 Bb4:3 G4 A4 Bb4:2',
    rightHand: '4 4 2 3 4',
    keyAt: [[1, -1]],
    say: [
      [0, 'This is B.'],
      [1, 'A flat: the next key to the left.'],
      [4, 'Here it is for every B that comes.'],
    ],
    marks: [
      {show: 'arrow', at: 1, from: 71, to: 70, word: '♭'},
      {show: 'ring', at: 1, till: 4},
      {show: 'ring', at: 4, sign: 'b'},
    ],
  },
  D1: {
    k: 2,
    right: 'D4 E4 F#4 G4 A4 B4 C#5 D5',
    rightHand: '1 2 3 1 2 3 4 5',
    say: [
      [0, 'Two sharps at the start.'],
      [2, 'So F is the black key, F sharp.'],
      [5, 'And C is C sharp.'],
    ],
    marks: [
      {show: 'ring', at: 0, sign: 's'},
      {show: 'arrow', at: 2, from: 65, to: 66, word: '♯'},
      {show: 'arrow', at: 6, from: 72, to: 73, word: '♯'},
    ],
  },
  chD: {
    bpm: 76,
    k: 2,
    left: 'D3+F#3+A3:4 D3+G3+B3:4 C#3+E3+A3:2 D3+F#3+A3:2',
    leftHand: '531 521 531 531',
    sym: true,
    hb: 2,
    h: 'D D G G A D',
    say: [
      [0, 'D, F sharp and A: this is D.'],
      [4, 'D stays. The other two go up: this is G.'],
      [8, 'Finger 5 goes down to C sharp: A. Then home to D.'],
    ],
    marks: [
      {show: 'chord', at: 0, till: 4},
      {show: 'arrow', at: 4, till: 8, from: 54, to: 55},
      {show: 'arrow', at: 4, till: 8, from: 57, to: 59},
      {show: 'arrow', at: 8, till: 10, from: 50, to: 49, word: '♯'},
      {show: 'chord', at: 10},
    ],
  },

  // ---------- the studio ----------
  touch: {
    def: 0.5,
    right: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 D4 E4 F4 G4 F4 E4 D4',
    rightHand: '1 2 3 4 5 4 3 2 1 2 3 4 5 4 3 2',
    short: [[0, 3.5]],
    phr: [[4, 7.5]],
    say: [
      [0, 'A dot over or under a note: short. Let go at once.'],
      [4, 'An arc: smooth. No gap from key to key.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 4, word: 'short'},
      {show: 'beats', at: 4, to: 8, word: 'smooth'},
    ],
  },
  chordsRight: {
    bpm: 80,
    left: 'C3+E3+G3:2 r:2 r:4 r:4',
    right: 'r:2 C4+E4+G4:2 C4+F4+A4:2 B3+D4+G4:2 C4+E4+G4:4',
    leftHand: '531',
    rightHand: '135 135 125 135',
    sym: true,
    hb: 2,
    h: 'C C F G C C',
    say: [
      [0, 'You know C in the left hand.'],
      [2, 'Right hand: the thumb has the lowest key.'],
      [6, 'For G, finger 2 plays the middle key.'],
    ],
    marks: [
      {show: 'chord', at: 2, till: 4},
      {show: 'chord', at: 6, till: 8},
    ],
  },
  L10a: {
    bpm: 54,
    right: 'C4+E4+G4:4 C4:.5 E4:.5 G4:.5 E4:.5 C4:.5 E4:.5 G4:.5 E4:.5',
    rightHand: '135 1 3 5 3 1 3 5 3',
    sym: true,
    h: 'C C',
    say: [
      [0, 'C, E and G, all at once.'],
      [4, 'Broken: one note at a time.'],
      [6, 'Up and back again. It is still C.'],
    ],
    marks: [
      {show: 'chord', at: 0, till: 4},
      {show: 'group', at: 4, to: 6},
      {show: 'group', at: 6, to: 8},
    ],
  },
  slowRock: {
    bpm: 76,
    left: 'C3+E3+G3:4 C3 G3 E3 G3 C3 A3 F3 A3',
    leftHand: '531 5 1 3 1 5 1 2 1',
    sym: true,
    h: 'C C F',
    say: [
      [0, 'The chord of C, all at once.'],
      [4, 'One note at a time: bottom, top, middle, top.'],
      [8, 'And F goes the same way.'],
    ],
    marks: [
      {show: 'chord', at: 0, till: 4},
      {show: 'arrow', at: 5, till: 6, from: 48, to: 55},
      {show: 'arrow', at: 6, till: 7, from: 55, to: 52},
      {show: 'arrow', at: 7, till: 8, from: 52, to: 55},
      {show: 'group', at: 4, till: 8, to: 8},
    ],
  },
  L14a: {
    left: 'C3 G3 E3 G3 C3:.5 G3:.5 E3:.5 G3:.5 C3:.5 G3:.5 E3:.5 G3:.5',
    leftHand: '5 1 3 1 5 1 3 1 5 1 3 1',
    say: [
      [0, 'You know this: bottom, top, middle, top.'],
      [4, 'Now two notes share each beat. The hand rocks.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 4},
      {show: 'beats', at: 4, to: 8},
      {show: 'group', at: 4, to: 5, word: 'one beat'},
    ],
  },
  L18a: {
    left: 'C3+E3+G3:4 C3+E3+A3:4',
    leftHand: '531 531',
    sym: true,
    h: 'C Am',
    say: [
      [0, 'This is C: C, E and G.'],
      [4, 'G moves up to A.'],
      [6, 'The small m means minor: this is A minor.'],
    ],
    marks: [{show: 'arrow', at: 4, from: 55, to: 57}],
  },
  L16a: {
    bpm: 80,
    k: 2,
    right: 'D4+F#4+A4:4 F#4+A4+D5:4 A4+D5+F#5:4',
    rightHand: '135 125 135',
    sym: true,
    h: 'D D D',
    say: [
      [0, 'D, F sharp and A: this is D.'],
      [4, 'D moves up to the top. Same three notes.'],
      [8, 'Now F sharp too. One chord, three shapes.'],
    ],
    marks: [
      {show: 'arrow', at: 4, till: 8, from: 62, to: 74},
      {show: 'arrow', at: 8, from: 66, to: 78},
    ],
  },
  sixteenths: {
    bpm: 52,
    right: 'C4 C4 C4:.5 D4:.5 C4:.5 D4:.5 C4:.25 D4:.25 E4:.25 F4:.25 G4:.25 F4:.25 E4:.25 D4:.25 C4:2',
    rightHand: '1 1 1 2 1 2 1 2 3 4 5 4 3 2 1',
    say: [
      [0, 'One note on each beat.'],
      [2, 'Now two on each beat.'],
      [4, 'Now four on each beat. They have two beams.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 4},
      {show: 'beats', at: 4, to: 8},
      {show: 'group', at: 4, to: 5, word: 'one beat'},
    ],
  },
  L19a: {
    bpm: 78,
    k: -1,
    right: 'F4 G4 A4 Bb4 C5 Bb4 A4 G4 F4:4',
    rightHand: '1 2 3 4 5 4 3 2 1',
    dyn: [
      [0, 'p'],
      [1, '<'],
      [4, 'f'],
      [5, '>'],
      [8, 'p'],
    ],
    say: [
      [0, 'p is soft. The wedge opens: louder each time.'],
      [4, 'f is loud. The wedge closes: softer.'],
      [8, 'And soft again.'],
    ],
    marks: [{show: 'beats', at: 0, to: 12}],
  },

  // ---------- the send-off ----------
  L9a: {
    right: 'A3 B3 C4 D4 E4 F4 G4 A4',
    rightHand: '1 2 3 1 2 3 4 5',
    say: [
      [0, 'Only white keys, from A up to the next A.'],
      [3, 'After finger 3, the thumb goes under to D.'],
      [6, 'It sounds darker than C major: this is minor.'],
    ],
    marks: [
      {show: 'keys', at: 0, till: 3, keys: [57, 69], word: 'A to A'},
      {show: 'arrow', at: 3, from: 60, to: 62, word: 'thumb under'},
    ],
  },
  Am1: {
    right: 'G4 G#4:3 E4 F4 G#4 A4',
    rightHand: '4 4 2 3 4 5',
    say: [
      [0, 'This is G.'],
      [1, 'G sharp: the next key to the right.'],
      [4, 'In A minor it leads up to A, the very next key.'],
    ],
    marks: [
      {show: 'arrow', at: 1, till: 4, from: 67, to: 68, word: '♯'},
      {show: 'ring', at: 1, till: 4},
      {show: 'ring', at: 6},
      {show: 'arrow', at: 7, from: 68, to: 69},
    ],
  },
  emNat: {
    bpm: 58,
    k: 1,
    right: 'E4 F#4 G4 A4 B4 C5 D5 E5',
    rightHand: '1 2 3 1 2 3 4 5',
    say: [
      [0, 'Start on E. F is sharp, as in G major.'],
      [3, 'After finger 3, the thumb goes under to A.'],
      [6, 'It ends on E too: this is E minor.'],
    ],
    marks: [
      {show: 'ring', at: 0, sign: 's'},
      {show: 'arrow', at: 3, from: 67, to: 69, word: 'thumb'},
    ],
  },
  L12a: {
    k: 2,
    right: 'B3 C#4 D4 E4 F#4 G4 A4 B4',
    rightHand: '1 2 3 1 2 3 4 5',
    say: [
      [0, 'Start on B. Two sharps, as in D major.'],
      [4, 'C and F are sharp. Finger 2 plays both.'],
      [7, 'It ends on B.'],
    ],
    marks: [
      {show: 'ring', at: 0, sign: 's'},
      {show: 'arrow', at: 1, from: 60, to: 61, word: '♯'},
      {show: 'arrow', at: 4, from: 65, to: 66, word: '♯'},
    ],
  },
  dotEighth: {
    bpm: 50,
    right: 'E4:.5 D4:.5 E4:.5 D4:.5 C4:2 E4:.75 D4:.25 E4:.75 D4:.25 C4:2',
    rightHand: '3 2 3 2 1 3 2 3 2 1',
    say: [
      [0, 'Two even notes share one beat.'],
      [4, 'The dot makes the first one longer.'],
      [6.2, 'So the next one is very short: a sixteenth.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 4},
      {show: 'beats', at: 4, to: 8},
      {show: 'group', at: 4, to: 5, word: 'one beat'},
      {show: 'ring', at: 4},
    ],
  },
  leaps: {
    bpm: 63,
    k: -1,
    bar: 3,
    left: 'F2:2 A3 F2:2 A3 F2 A3 C3',
    leftHand: '5 1 5 1 5 1 5',
    say: [
      [0, 'Low F. Now look at A, high up.'],
      [2, 'The whole arm jumps, and the thumb lands on A.'],
      [6, 'Quicker now: low, high, middle.'],
    ],
    marks: [
      {show: 'keys', at: 0, till: 2, keys: [57]},
      {show: 'arrow', at: 2, till: 3, from: 41, to: 57, word: 'jump'},
      {show: 'arrow', at: 5, till: 6, from: 41, to: 57, word: 'jump'},
      {show: 'arrow', at: 7, till: 8, from: 41, to: 57, word: 'jump'},
    ],
  },
  L20a: {
    bpm: 56,
    right: 'A4 B4 C5 B4 A4:.25 B4:.25 C5:.25 B4:.25 A4 A4:.25 B4:.25 C5:.25 D5:.25 E5',
    rightHand: '1 2 3 2 1 2 3 2 1 1 2 3 4 5',
    say: [
      [0, 'Slow: one finger for each key.'],
      [4, 'The same four on one beat.'],
      [6, 'The run lands right on the next beat.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 4},
      {show: 'beats', at: 4, to: 8},
      {show: 'group', at: 4, to: 5, word: 'one beat'},
    ],
  },
  rockHigh: {
    bpm: 56,
    def: 0.5,
    left: 'C3 G3 E3 G3 C3 G3 E3 G3 C4 G4 E4 G4 C4 G4 E4 G4',
    lclef: {0: 'bass', 1: 'treble'},
    leftHand: '5 1 3 1 5 1 3 1 5 1 3 1 5 1 3 1',
    say: [
      [0, 'The rocking left hand, as you know it.'],
      [4, 'Now one octave up, from middle C.'],
      [6.5, 'So it gets the clef of your right hand.'],
    ],
    marks: [
      {show: 'arrow', at: 4, from: 48, to: 60, word: 'one octave'},
      {show: 'ring', at: 4, sign: 'treble'},
    ],
  },
  C: {
    bpm: 54,
    def: 0.5,
    right: 'C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6:1',
    rightHand: '1 2 3 1 2 3 4 1 2 3 1 2 3 4 5',
    say: [
      [0, 'It starts as the C scale you know.'],
      [3.5, 'After finger 4, the thumb goes under to C.'],
      [6.5, 'And on to the next C: two octaves.'],
    ],
    marks: [{show: 'arrow', at: 3.5, from: 71, to: 72, word: 'thumb under'}],
  },
  L15a: {
    bpm: 54,
    k: 2,
    def: 0.5,
    left: 'D2 E2 F#2 G2 A2 B2 C#3 D3 E3 F#3 G3 A3 B3 C#4 D4:1',
    leftHand: '5 4 3 2 1 3 2 1 4 3 2 1 3 2 1',
    say: [
      [0, 'D major in the left hand, two octaves.'],
      [2, 'Finger 3 goes over the thumb.'],
      [4, 'Next time it is finger 4. Then 3 again.'],
    ],
    marks: [
      {show: 'arrow', at: 2.5, till: 4, from: 45, to: 47, word: '3 goes over'},
      {show: 'arrow', at: 4, till: 6, from: 50, to: 52, word: '4 goes over'},
      {show: 'arrow', at: 6, from: 57, to: 59, word: '3 goes over'},
    ],
  },
  triplets: {
    bpm: 44,
    bar: 2,
    k: 1,
    right: `B3:.5 E4:.5 B3:.5 E4:.5 ${'B3 E4 G4 '.repeat(4).replace(/ /g, `:${1 / 3} `)}`,
    rightHand: '1 3 1 3 1 3 5 1 3 5 1 3 5 1 3 5',
    say: [
      [0, 'Two even notes on each beat.'],
      [2, 'A small 3: three even notes share one beat.'],
      [4.4, 'That is a triplet. Fingers 1, 3 and 5.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 2, word: 'two notes'},
      {show: 'beats', at: 2, to: 4, word: 'three notes'},
    ],
  },
  // ---------- jazz city ----------
  offBeat: {
    bpm: 44,
    bar: 2,
    right: 'E4:.5 C4:.25 C4:.25 E4:.5 C4:.25 C4:.25 C4:.25 E4:.5 C4:.25 C4:.25 E4:.5 C4:.25',
    rightHand: '3 1 1 3 1 1 1 3 1 1 3 1',
    say: [
      [0, 'The long note is on the beat.'],
      [2, 'Short, long, short: now it comes between the beats.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 2, word: 'on the beat'},
      {show: 'beats', at: 2, to: 4, word: 'between'},
      {show: 'ring', at: 2.25},
    ],
  },
  L22a: {
    bpm: 48,
    bar: 2,
    def: 0.5,
    left: 'C3:1 E3+G3+C4:1 C3 E3+G3+C4 G2 E3+G3+C4 C3 E3+G3+C4:1.5',
    leftHand: '5 531 5 531 5 531 5 531',
    say: [
      [0, 'A low note, then jump up to the chord.'],
      [2, 'Low on the beat, and the chord in between.'],
    ],
    marks: [
      {show: 'arrow', at: 1, till: 2, from: 48, to: 52, word: 'jump'},
      {show: 'beats', at: 2, to: 6},
    ],
  },
  L23a: {
    bpm: 48,
    right: 'C4 Eb4 F4 F#4 G4 Bb4 C5',
    rightHand: '1 2 3 4 1 2 3',
    say: [
      [0, 'The blues scale leaps over some keys.'],
      [2, 'F sharp slips in between F and G.'],
      [4, 'After finger 4, the thumb goes under to G.'],
    ],
    marks: [
      {show: 'arrow', at: 3, till: 4, from: 65, to: 66, word: '♯'},
      {show: 'ring', at: 3, till: 4},
      {show: 'arrow', at: 4, from: 66, to: 67, word: 'thumb under'},
    ],
  },
  L24a: {
    bpm: 66,
    def: 0.5,
    left: 'C3+G3 C3+G3 C3+A3 C3+A3 C3+G3 C3+G3 C3+A3 C3+A3 C3+G3 C3+G3 C3+A3 C3+A3 C3+G3 C3+G3 C3+A3 C3+A3',
    leftHand: '52 52 51 51 52 52 51 51 52 52 51 51 52 52 51 51',
    swing: 4,
    say: [
      [0, 'Even: two notes of the same length.'],
      [4, 'Swing: the first is long, the second is short.'],
    ],
    marks: [
      {show: 'beats', at: 0, to: 4, word: 'even'},
      {show: 'beats', at: 4, to: 8, word: 'swing'},
    ],
  },
  L25a: {
    bpm: 53,
    k: -1,
    left: 'F2 Eb3 F2+Eb3:2 Bb2+Ab3:2 C3+Bb3:2',
    leftHand: '5 1 51 51 51',
    say: [
      [0, 'Little finger on F, thumb on E flat.'],
      [2, 'Two notes make a blues chord.'],
      [4, 'The same shape moves up: B flat, then C.'],
    ],
    marks: [
      {show: 'chord', at: 2, till: 4},
      {show: 'chord', at: 4, till: 6},
      {show: 'chord', at: 6},
    ],
  },

  // ---------- pop city ----------
  L26a: {
    bpm: 52,
    right: 'E4+G4+C5 D4+G4+B4 E4+A4+C5 F4+A4+C5 E4+G4+C5 D4+G4+B4 E4+A4+C5 F4+A4+C5',
    rightHand: '125 135 135 135 125 135 135 135',
    say: [
      [0, 'Four chords, and the hand hardly moves.'],
      [4, 'Then the same four again: that is the loop.'],
    ],
    marks: [
      {show: 'group', at: 0, to: 4, word: 'C, G, Am, F'},
      {show: 'group', at: 4, to: 8, word: 'again'},
    ],
  },
  L28a: {
    bpm: 66,
    k: 2,
    right: 'D4+G4+A4:4 D4+F#4+A4:4',
    rightHand: '145 135',
    say: [
      [0, 'This chord waits. Its G wants to go down.'],
      [4, 'Down to F sharp, and it is home.'],
    ],
    marks: [
      {show: 'keys', at: 0, till: 4, keys: [67], word: 'waits'},
      {show: 'arrow', at: 4, from: 67, to: 66, word: 'home'},
    ],
  },
  pedalDown: {
    bpm: 56,
    left: 'C3:2 E3+G3:2 C3:2 E3+G3:2',
    leftHand: '5 31 5 31',
    pedal: [4],
    say: [
      [0, 'Low C, then the chord. The low C stops.'],
      [4, 'Now the right pedal is down: low C rings on.'],
      [7, 'Your foot holds it, not your hand.'],
    ],
    marks: [{show: 'beats', at: 0, to: 8, word: 'the dark line is the pedal'}],
  },
  L29a: {
    bpm: 56,
    def: 0.5,
    right: 'C4 D4 E4 F4 G4:2 F4 G4 A4 Bb4 C5:2',
    rightHand: '1 2 3 4 5 1 2 3 4 5',
    say: [
      [0, 'Five fingers, with the thumb on C.'],
      [4, 'Now the thumb is on F.'],
      [6, 'B flat keeps the shape the same.'],
    ],
    marks: [
      {show: 'keys', at: 0, till: 4, keys: [60, 62, 64, 65, 67], word: 'thumb on C'},
      {show: 'keys', at: 4, keys: [65, 67, 69, 70, 72], word: 'thumb on F'},
      {show: 'ring', at: 5.5},
    ],
  },
  L21a: {
    k: 2,
    bar: 3,
    left: 'G3+B3+D4:3 G3+B3+D4+F#4:3 G3+B3+D4+F#4:3',
    leftHand: '532 5321 5321',
    say: [
      [0, 'Three notes: a chord you know.'],
      [3, 'One more on top makes it a seventh chord.'],
      [6, 'Count up from G: F sharp is note seven.'],
    ],
    marks: [
      {show: 'keys', at: 3, till: 6, keys: [66], word: 'one more'},
      {show: 'keys', at: 6, keys: [55, 57, 59, 60, 62, 64, 66], word: 'seven notes'},
    ],
  },
  L27a: {
    bpm: 56,
    k: 2,
    def: 0.5,
    left: 'D2 A2 D3:1 A2 E3 A3:1 B2 F#3 B3:1 F#2 C#3 F#3:1',
    leftHand: '5 2 1 5 2 1 5 2 1 5 2 1',
    say: [
      [0, 'Low, middle, high: fingers 5, 2 and 1.'],
      [2, 'The hand moves, and the pattern comes back.'],
    ],
    marks: [
      {show: 'group', at: 0, to: 2, word: '5 2 1'},
      {show: 'group', at: 2, to: 4, word: '5 2 1'},
      {show: 'group', at: 4, to: 6, word: '5 2 1'},
      {show: 'group', at: 6, to: 8, word: '5 2 1'},
    ],
  },

  // ---------- classical city ----------
  L30a: {
    k: 1,
    bar: 3,
    left: 'G3:3 F#3 E3 D3 G3:3',
    right: 'B4 C5 D5 A4:3 G4:3',
    leftHand: '2 3 4 5 2',
    rightHand: '3 4 5 2 1',
    say: [
      [0, 'The right hand moves. The left hand holds.'],
      [3, 'Now they swap: the left hand moves.'],
      [6, 'Two tunes at once, and they end together.'],
    ],
    marks: [{show: 'beats', at: 0, to: 9}],
  },
  L32a: {
    bpm: 56,
    k: 1,
    left: 'E3+G3+B3 E3+G3+B3 E3+G3+B3 E3+G3+B3 E3+G3+C4 E3+G3+C4 E3+G3+C4 E3+G3+C4',
    right: 'B4:2 G4:2 C5:2 G4:2',
    leftHand: '531 531 531 531 531 531 531 531',
    rightHand: '3 1 4 1',
    say: [
      [0, 'The right hand sings a slow tune.'],
      [3, 'The left hand plays a chord on every beat, softer.'],
    ],
    marks: [{show: 'beats', at: 0, to: 8}],
  },
  'C#m1': {
    bpm: 58,
    k: 4,
    right: 'C#4 D#4 E4 F#4 G#4 A4 B#4 C#5',
    rightHand: '3 4 1 2 3 1 2 3',
    say: [
      [0, 'Four sharps: F, C, G and D.'],
      [2, 'After finger 4, the thumb goes under to E.'],
      [6, 'B sharp: one key up from B, so the white key C.'],
    ],
    marks: [
      {show: 'ring', at: 0, sign: 's'},
      {show: 'arrow', at: 2, till: 5, from: 63, to: 64, word: 'thumb under'},
      {show: 'arrow', at: 5, till: 6, from: 68, to: 69, word: 'thumb'},
      {show: 'arrow', at: 6, from: 71, to: 72, word: '♯'},
      {show: 'ring', at: 6},
    ],
  },
  L31a: {
    bpm: 72,
    bar: 3,
    left: 'C3 E3+G3 E3+G3 C3 E3+G3 E3+G3 C3 E3+G3 E3+G3',
    leftHand: '5 31 31 5 31 31 5 31 31',
    say: [
      [0, 'One low note, then the chord twice.'],
      [3, 'Count to three. The low note is always on one.'],
    ],
    marks: [
      {show: 'group', at: 0, to: 3, word: 'low, chord, chord'},
      {show: 'beats', at: 0, to: 9},
    ],
  },
  L17a: {
    bpm: 84,
    k: 1,
    bar: 6,
    q: 2,
    big: 3,
    right: 'E4 F#4 G4 A4 G4 F#4 E4:2 G4 F#4:2 A4',
    rightHand: '1 2 3 4 3 2 1 3 2 4',
    say: [
      [0, 'Six quick counts in a bar, but two big beats.'],
      [6, 'Now each big beat is long, short.'],
    ],
    marks: [
      {show: 'group', at: 0, to: 3},
      {show: 'group', at: 3, to: 6},
      {show: 'beats', at: 0, to: 6},
      {show: 'beats', at: 6, to: 12},
    ],
  },
  overHands: {
    bpm: 56,
    bar: 3,
    q: 2,
    left: 'A3 A3 A3 A2:.5 E3:.5 A3:.5 r:1.5 A2:.5 E3:.5 A3:.5 r:1.5',
    right: 'r:3 r:1.5 C4:.5 E4:.5 A4:.5 r:1.5 C4:.5 E4:.5 A4:.5',
    leftHand: '1 1 1 5 2 1 5 2 1',
    rightHand: '1 2 4 1 2 4',
    say: [
      [0, 'Three eighth notes fill the bar.'],
      [3, 'Now six quick notes: three left, three right.'],
      [6, 'From hand to hand, with no gap.'],
    ],
    marks: [
      {show: 'keys', at: 3, keys: [45, 52, 57], word: 'left'},
      {show: 'keys', at: 4.5, keys: [60, 64, 69], word: 'right'},
      {show: 'beats', at: 0, to: 3},
      {show: 'beats', at: 3, to: 6},
    ],
  },
  L33a: {
    bpm: 44,
    bar: 2,
    k: 4,
    left: 'C#2 C#3 C#2+C#3:2 C#2+C#3:2',
    right: `r:2 r:2 ${'G#3 C#4 E4 '.repeat(2).replace(/ /g, `:${1 / 3} `)}`,
    leftHand: '5 1 51 51',
    rightHand: '1 2 4 1 2 4',
    say: [
      [0, 'C sharp two times: low, then high.'],
      [2, 'Both at once: that is an octave.'],
      [4, 'The right hand opens: fingers 1, 2 and 4.'],
    ],
    marks: [
      {show: 'chord', at: 2, hand: 'left'},
      {show: 'keys', at: 4, keys: [56], word: '1'},
      {show: 'keys', at: 4 + 1 / 3, keys: [61], word: '2'},
      {show: 'keys', at: 4 + 2 / 3, keys: [64], word: '4'},
    ],
  },
};

// the one of lesson l, if it has one
export const showOf = l => l && SHOWS[l.parts.find(p => SHOWS[p.id])?.id];

export const LEAD = 0.7, // seconds before the first beat
  TAIL = 1.6; // and after the last one
// A show made ready to be played: p is its music as a piece, notes all that sounds, hands what the drawn hands do, all in seconds from its start.
// when(beat) is the second a beat comes at. secs: how long it all takes.
export function ready(show) {
  const {right, left: low, inner, rightHand, leftHand, say, marks = [], swing, ...rest} = show,
    p = tune({id: 'show', bar: 4, bpm: 60, dyn: [], ...rest, right, left: low, inner, swing: swing === true});
  p.h = (p.h || '').split(' ');
  if (!right && !inner) p.side = 'l'; // only its own staff
  layout(p);
  const per = 60 / p.bpm,
    from = swing === true ? 0 : (swing ?? Infinity),
    // where beat b falls when it is played, in beats
    felt = b => (b >= from ? swung({swing: true}, b) : b),
    when = b => LEAD + (felt(b) + (p.pick || 0)) * per,
    last = p.ev.at(-1),
    end = last.p + last.d,
    lifts = pedals(p);
  const notes = p.ev.flatMap((e, i) =>
    e.n.map(n => {
      const long = n.len ?? e.d,
        brief = p.short === true || !!p.short?.some(([a, z]) => e.p >= a - 0.01 && e.p <= z + 0.01),
        to = e.p + (brief && long < 1 ? long / 2 : long), // the key comes up
        held = lifts.some(b => b < to - 1e-6);
      return {
        i,
        m: n.m,
        left: left(p, n),
        inner: !!n.inner,
        brief,
        from: e.p,
        to,
        rings: held ? (lifts.find(b => b >= to - 1e-6) ?? end) : to, // and the sound is over
      };
    }),
  );
  const hands = [
    [true, leftHand],
    [false, rightHand],
  ].flatMap(([lh, groups]) => {
    const own = notes.filter(n => n.left === lh).sort((a, b) => a.from - b.from || a.m - b.m),
      steps = [...new Set(own.map(n => n.from))].map(b => own.filter(n => n.from === b));
    return steps.length
      ? {
          hand: lh ? 'left' : 'right',
          steps: steps.map(s => s.map(n => n.m)),
          fingers: groups ? groups.split(/\s+/).map(f => [...f].map(Number)) : null,
          when: steps.map(s => when(s[0].from)),
          until: steps.map(s => s.map(n => when(n.to) - 0.07)), // a key comes up just before it goes down again
        }
      : [];
  });
  return {p, say, marks, notes, hands, felt, when, end, secs: when(end) + TAIL, bars: barNo(p, end - 1e-3) + 1};
}
