// The songs of the bookings: short paid gigs. Twelve tunes of 30 to 60 seconds, played once through. All are out of copyright.
//
// style   'jazz', 'classical' or 'pop'
// level   1: up to the open mic. 2: up to the bar tour. 3: from the studio on
// opens   the venue your career must have reached, by its place in VENUE (venues.js)
// gear    what you must own from the shop (shop.js), or a thing of its shelf that pays as much or more. The first ones need nothing, so there are always coins to earn
// places  where it suits, best first: 'books' (book store), 'party', 'wedding', 'lobby' (hotel), 'mall'
// parts   for the short lesson before it: [name, first bar, last bar, beats that lead in], see sections.js
// stay    for a tune that suits a wedding but has no note of two beats or more: the beat the band stays on there (stayOf() in play/jobs.js)
// The rest is as in any tune (tune.js). Ids are saved with the player's progress, so they stay as they are.
//
// Fingers: no source prints any for these songs, so hand has only the ones to start on, chosen for the game.
// Two are from files under CC BY-SA 4.0 and stay under that licence: Largo and the Wedding March (README, Credits).

import {tune} from './tune.js';

const x = (n, s) => `${s} `.repeat(n);
const LEFT = 'Left hand written for the game';

// ---------- waltzes: a low note, then two notes that stay for two beats ----------
const W = {
  C: 'C3 E3+G3:2 ',
  F: 'C3 F3+A3:2 ',
  G7: 'B2 F3+G3:2 ',
  Am: 'C3 E3+A3:2 ',
  D7: 'D3 F#3+A3:2 ',
  G: 'G2 D3+G3:2 ',
  E7: 'B2 E3+G#3:2 ',
  A7: 'C#3 E3+A3:2 ',
  'F#7': 'C#3 F#3+A#3:2 ',
};
const oom = chords =>
  chords
    .split(' ')
    .map(c => W[c])
    .join('');
const DAISY = 'C C C C F F C C G7 G7 C Am D7 D7 G7 G7 G7 G7 C C C F G7 G7 C G7 C G7 C G7 C',
  SWEET = 'G G G G C E7 A7 A7 D7 D7 D7 D7 G E7 Am D7 G G G G C E7 A7 A7 C F#7 G E7 A7 D7 G';

// ---------- Down by the Riverside: two beats low, two beats high ----------
const rG = 'G2:2 D3+G3:2 ',
  rG7 = 'G2:2 D3+F3:2 ',
  rD = 'A2:2 D3+F#3:2 ',
  rC = 'C3:2 E3+G3:2 ';
const lay = 'B4 D4:2 E4 G4:.5 A4:1.5 B4:2 r B4 B4:1.5 A#4:.5 ',
  study = 'C5:.5 C5:1.5 C5 C5 C5 C5 G4 A4:.5 A4:.5 B4:.5 B4:1.5 B4 B4 B4 B4 B4 B4:.5 B4:.5 B4:.5 A4:2.5 C5 B4:2 A4:2 ',
  studyL = rC + rC + rG + rG + rD + rD;

// ---------- Maple Leaf Rag ----------
const half = s => s.trim().replace(/ |$/g, ':.5 '); // a line of notes of half a beat
const mapleG = half('G2 D3+G3+B3 D3+G3+B3 G#2 A2 D3+F#3+C4 D3+F#3+C4 D2'),
  mapleB = half(
    x(4, 'C#3+G3+A#3') + x(4, 'D3+G3+B3') + x(2, 'Eb3+G3+Bb3') + x(2, 'D3+G3+B3') + 'D3+G3+B3 D3+F#3+C4 G3+B3',
  );
const mapleA = 'r G4 D5 G4 B4 D5:.5 F#4 D5 F#4 A4 ',
  mapleC = 'G5:.5 G5:.5 G5 G5:.5 D5 E5 B4 D5 E5:.5 Eb4+G4:.5 A4 Eb4+Bb4 G4 A4 D4+B4:.5 G4 D4+B4 G4 D4+A4:.5 D4+G4:.5 ';

// ---------- Solace ----------
const solR = 'F5+Bb5 E5+Bb5 D#5+Bb5 E5+Bb5:.5 D#5+Bb5:.5 E5+Bb5 ',
  solA = 'E5+A5 D5+A5 C#5+A5 D5+A5:2.5 ',
  solLow = 'A4+C5 G4+Bb4 F#4+A4 G4+Bb4:.5 F#4+A4:.5 G4+Bb4 ';
const solC = 'G2:.75 G3 Bb3+C4+E4:.5 C3:.5 ',
  solF = 'F2:.75 A3 C4+F4:.5 C3:.5 ';

// ---------- Brahms, Waltz ----------
const brG = 'G2 D3+G3 D3+G3 ',
  brEm = 'E2 E3+G3 D3+B3 ',
  brL = brG + brG + 'G2 C3+E3 E3+G3 ' + brG + brEm + brEm;
const brA = 'D4+B4:1.5 B3+G4 B3+G4 D4+B4 D4+B4:1.5 B3+G4 B3+G4 D4+B4 C5 D5:.25 C5:.25 B4:1 A4:1 G4+B4:1.5 G4 G4 B4+D5 ',
  brB = x(2, 'G4+E5:1.5 G4+B4 G4+B4 D5');

// ---------- Wedding March ----------
const three = n => x(3, `${n}:${1 / 3}`);
const wedR = 'C5:2 B4:1.5 F#4:.5 A4 G4 F4 ',
  wedL = 'E3+F#3+A3:2 D#3+F#3+A3:2 D#3+F#3+A3 E3+G3+B3 D3+F3+A3:2 E3+G3:2 D3+F3:2 ',
  wedH = 'Am/F# Am/F# B7 B7 B7 Em Dm Dm C/G C/G G7 G7 ';

export const BOOKINGS = [
  // ---------- level 1 ----------
  tune({
    id: 'bk1',
    t: 'Largo, New World Symphony (Dvořák)',
    style: 'classical',
    level: 1,
    opens: 1,
    places: ['books', 'lobby', 'wedding'],
    parts: [
      ['Main tune', 1, 4],
      ['Middle', 5, 8],
      ['Ending', 9, 12],
    ],
    src: `ftp/DvorakA/O95/Sym9/Sym9-lys/woods.notesL.ily, the English horn tune, its first 12 bars (CC BY-SA 4.0, Keith OHara). Moved to C. ${LEFT}`,
    bar: 4,
    hb: 2,
    bpm: 58,
    def: 0.5,
    rf: '355321 23532 355321 23211' + ' 244312 24312'.repeat(2) + ' 355321 23532 355 000 00000',
    dyn: [[0, 'p']],
    hand: {
      keys: {48: 5, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
      text: 'Both hands on C. The right hand moves up in the middle, and comes back.',
    },
    h: 'C C G C C C G C F F F F F F F F C C G G C C F C',
    left: 'C3:4 G3:4 C3:4 G3:2 C3:2 ' + x(4, 'F3:4') + 'C3:4 G3:4 C3:4 F3:2 C3:2',
    right:
      'E4:.75 G4:.25 G4:1 E4:.75 D4:.25 C4:1 D4:.75 E4:.25 G4:.75 E4:.25 D4:2 ' +
      'E4:.75 G4:.25 G4:1 E4:.75 D4:.25 C4:1 D4 E4 D4:.75 C4:.25 C4:2 ' +
      x(2, 'A4:.75 C5:.25 C5:1 B4 G4 A4:1 A4 C5 B4 G4 A4:2') +
      'E4:.75 G4:.25 G4:1 E4 D4 C4:1 D4:.75 E4:.25 G4:.75 E4:.25 D4:2 ' +
      'E4:.75 G4:.25 G4:1 C5:.75 D5:.25 E5:1 D5:.75 C5:.25 D5 A4 C5:2',
  }),
  // The low G of the tune is under the left thumb, so neither hand has to move.
  tune({
    id: 'bk2',
    t: 'Good Night Ladies',
    style: 'pop',
    level: 1,
    opens: 1,
    places: ['party', 'mall', 'wedding'],
    parts: [
      ['Verse', 1, 8],
      ['Chorus', 9, 16],
    ],
    src: `"The Everyday Song Book", Chicago, 1927, no. 180, read from a typed copy (John Chambers). Moved from B flat to C, the fast part in notes twice as long. ${LEFT}`,
    bar: 4,
    bpm: 108,
    pos: 28,
    hand: {
      keys: {48: 5, 50: 4, 52: 3, 53: 2, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
      text: 'Both hands on C. The left thumb plays one note of the tune.',
    },
    h: 'C C C G C F G C' + ' C C G C C C G C'.repeat(2),
    left: 'C3:4 G3:.5 C3:3.5 C3:4 G3:4 C3:4 F3:4 C3:2 G3:2 C3:4 ' + x(2, 'C3:4 C3:4 G3:4 C3:4 C3:4 C3:4 G3:4 C3:4'),
    right:
      'E4:2 C4:2 r:.5 C4:2.5 r E4:2 C4:2 D4:.5 D4:2.5 r E4:2 C4:2 F4:.5 F4:2.5 r:.5 F4:.5 E4:1.5 E4:.5 D4:1.5 D4:.5 C4:3 r ' +
      x(2, 'E4:1.5 D4:.5 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4:1.5 D4:.5 C4 D4 E4 E4 E4:2 D4:1.5 D4:.5 E4 D4 C4:4'),
  }),
  tune({
    id: 'bk3',
    t: 'Standing in the Need of Prayer',
    style: 'jazz',
    level: 1,
    opens: 1,
    places: ['mall', 'books', 'party'],
    parts: [
      ['Chorus', 1, 8, 1],
      ['Two-key left hand', 9, 16, 1],
    ],
    src: `Traditional. ftp/Traditional/its_me_oh_Lord/its_me_oh_Lord.ly, the top voice, twice. Moved from D to C. ${LEFT}`,
    swing: true,
    bar: 4,
    pick: 1,
    hb: 2,
    bpm: 92,
    def: 0.5,
    pos: 28,
    hand: {
      keys: {48: 5, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
      text: 'Both hands on C, one finger for each key. The second time, the left hand plays two keys.',
    },
    h: ('C C C C C G7 C C C C C C C G7 C C ' + 'C C C C C G7 C C C C C C C G7 C C').trim(),
    left:
      'r:1 ' +
      x(2, 'C3:4 C3:1 G3:1 C3:2 C3:2 G3:2 C3:4') +
      x(2, 'C3+G3:2 C3+G3:2 C3+G3:1 G3:1 C3+G3:2 C3+G3:2 F3+G3:2 C3+G3:4').replace(/:4 $/, ':3'),
    right: x(
      2,
      'E4 E4 E4:1 E4 E4 E4:1 E4 E4 E4:1 D4:1 C4:2 C4 C4 C4 C4 D4:1 D4:1 E4:2 r:1 ' +
        'G4 G4 G4:1 G4 G4 G4:1 G4 G4 G4:1 F4:1 E4:2 C4 C4 C4 C4 E4:1 D4:1 C4:2 r:1',
    ),
  }),

  // ---------- level 2 ----------
  tune({
    id: 'bk4',
    t: 'Auld Lang Syne',
    style: 'pop',
    level: 2,
    opens: 2,
    places: ['party', 'lobby', 'wedding'],
    parts: [
      ['Verse', 1, 8, 1],
      ['Chorus', 9, 16, 1],
    ],
    src: `"The Everyday Song Book", Chicago, 1927, no. 197, read from a typed copy (John Chambers), in notes twice as long. ${LEFT}`,
    k: -1,
    bar: 4,
    pick: 1,
    hb: 2,
    bpm: 92,
    hand: {
      keys: {48: 5, 53: 2, 57: 1, 60: 1, 65: 2, 67: 3, 69: 4, 72: 5},
      text: 'Left hand on C, F and A. Right thumb on middle C, little finger on the next C.',
    },
    h: ('F F C7 C7 F F Bb Bb F F C7 C7 Bb C7 F F ' + 'F F C7 C7 F F Bb Bb F F C7 C7 Bb C7 F F').trim(),
    left:
      'r ' +
      x(
        2,
        'C3+F3+A3:2 C3+F3+A3:2 C3+E3+Bb3:2 C3+E3+Bb3:2 C3+F3+A3:2 C3+F3+A3:2 D3+F3+Bb3:4 ' +
          'C3+F3+A3:2 C3+F3+A3:2 C3+E3+Bb3:2 C3+E3+Bb3:2 D3+F3+Bb3:2 C3+E3+Bb3:2 C3+F3+A3:4',
      ).replace(/:4 $/, ':3'),
    right:
      'C4 F4:1.5 F4:.5 F4 A4 G4:1.5 F4:.5 G4 A4 F4:1.5 F4:.5 A4 C5 D5:3 D5 ' +
      'C5:1.5 A4:.5 A4 F4 G4:1.5 F4:.5 G4 A4 F4:1.5 D4:.5 D4 C4 F4:3 D5 ' +
      'C5:1.5 A4:.5 A4 F4 G4:1.5 F4:.5 G4 D5 C5:1.5 A4:.5 A4 C5 D5:3 D5 ' +
      'C5:1.5 A4:.5 A4 F4 G4:1.5 F4:.5 G4 A4 F4:1.5 D4:.5 D4 C4 F4:3',
  }),
  // Without the pickup, and without the short note at the end of bar 8.
  tune({
    id: 'bk5',
    t: 'Daisy Bell (Dacre)',
    style: 'pop',
    level: 2,
    opens: 2,
    gear: 'sun',
    places: ['mall', 'party', 'books'],
    parts: [
      ['First line', 1, 8],
      ['Second line', 9, 16],
      ['Third line', 17, 24, 2],
      ['Last line', 25, 32, 1],
    ],
    src: `Nottingham Music Database, "Daisy Daisy" (github.com/jukedeck/nottingham-dataset, waltzes), tune and chords. Moved from D to C. ${LEFT}`,
    bar: 3,
    bpm: 138,
    hand: {
      keys: {48: 5, 52: 3, 55: 1, 67: 1, 72: 2, 76: 3, 79: 5},
      text: 'Right hand comes down from the high G, little finger first. Left hand: one low note, then two together.',
    },
    h: DAISY + ' C',
    left: oom(DAISY) + 'C3+E3+G3:3',
    right:
      'G5:3 E5:3 C5:3 G4:3 A4 B4 C5 A4:2 C5 G4:6 D5:3 G5:3 E5:3 C5:3 A4 B4 C5 D5:2 E5 D5:4 D5 E5 ' +
      'F5 E5 D5 G5:2 E5 D5 C5:3 C5 D5 E5:2 C5 A4:2 C5 A4 G4:4 B4 ' +
      'C5:2 E5 D5:2 G4 C5:2 E5 D5 E5 F5 G5 E5 C5 D5:2 E5 C5:6',
  }),
  tune({
    id: 'bk6',
    t: 'Let Me Call You Sweetheart (Friedman)',
    style: 'pop',
    level: 2,
    opens: 2,
    places: ['wedding', 'lobby', 'party'],
    parts: [
      ['First line', 1, 8],
      ['Second line', 9, 16],
      ['Third line', 17, 24],
      ['Last line', 25, 32],
    ],
    src: `The chorus, 1910, tune and chords read from a typed copy (John Chambers, LetMeCallYouSweetheart_G.abc). An octave lower. ${LEFT}`,
    k: 1,
    bar: 3,
    bpm: 126,
    hand: {
      keys: {43: 5, 50: 2, 55: 1, 59: 1, 62: 2, 67: 5},
      text: 'Right thumb on the B under middle C. Left little finger on low G.',
    },
    h: SWEET + ' G',
    left: oom(SWEET) + 'G2+D3+G3:3',
    right:
      'B3:2 D4 G4:2 A4 B4 D4:2 C#4:2 D4 E4:3 E4:3 E4:6 F#4:2 F4 F#4:2 G4 A4 F#4:2 E4:2 F#4 D4:3 D4:3 D4:4 Db4 C4 ' +
      'B3:2 D4 G4:2 A4 B4 D4:2 C#4:2 D4 E4:3 E4:3 A4:6 A4:2 G4 F#4:2 G4 B4 D4:2 C5:2 B4 E4:3 F#4:3 G4:6',
  }),
  tune({
    id: 'bk7',
    t: 'Down by the Riverside',
    style: 'jazz',
    level: 2,
    opens: 2,
    gear: 'lights',
    places: ['party', 'mall', 'books'],
    parts: [
      ['Verse, start', 1, 8, 1.5],
      ['Verse, end', 9, 16, 1.5],
      ['Chorus, start', 17, 24, 3],
      ['Chorus, end', 25, 32, 3],
    ],
    src: `Traditional. Tune and chords from the German Wikibooks song book (Liederbuch), a typed copy. ${LEFT}`,
    swing: true,
    k: 1,
    bar: 4,
    pick: 1.5,
    bpm: 144,
    hand: {
      keys: {43: 5, 50: 2, 55: 1, 62: 1, 67: 3, 69: 4, 71: 5},
      text: 'Right hand: little finger on B, thumb on D. Left hand: two beats low, two beats high.',
    },
    h: 'G G G G D7 D7 G G G G G G D7 D7 G G7 C C G G D7 D7 G G7 C C G G D7 D7 G G',
    left:
      'r:1.5 ' +
      rG.repeat(4) +
      rD.repeat(2) +
      rG.repeat(6) +
      rD.repeat(2) +
      rG +
      rG7 +
      studyL +
      rG +
      rG7 +
      studyL +
      rG +
      'G2+D3:2.5',
    right:
      'B4:.5 B4:.5 A#4:.5 ' +
      lay +
      'B4:.5 A4:1.5 G4:2 r A4 A4:1.5 G4:.5 A4:.5 G4:1.5 F#4:2 r B4 B4:1.5 A#4:.5 B4:.5 A4:1.5 G4:.5 B4:.5 B4:.5 A#4:.5 ' +
      lay +
      'B4:.5 A4:1.5 G4 B4:.5 B4:.5 B4:.5 A4:2.5 C5 B4:2 A4:2 G4:5 G4 A4 B4:.5 B4:.5 ' +
      study +
      'B4:5 G4 A4 B4:.5 B4:.5 ' +
      study +
      'G4:6.5',
  }),

  // ---------- level 3 ----------
  // The start, then the return of the tune and the end.
  tune({
    id: 'bk8',
    t: 'Sonatina in C (Clementi)',
    style: 'classical',
    level: 3,
    opens: 3,
    places: ['lobby', 'books', 'mall'],
    parts: [
      ['Main tune', 1, 4],
      ['Down low', 5, 8],
      ['Middle', 9, 12],
      ['Ending', 13, 19],
    ],
    src: 'ftp/ClementiM/O36/sonatina-1/sonatina-1.ly, first movement, bars 1 to 4 and 24 to 38',
    bar: 4,
    sig: [2, 2],
    hb: 2,
    bpm: 104,
    def: 0.5,
    dyn: [[0, 'f']],
    hand: {
      keys: {48: 1, 67: 1, 72: 2, 76: 4},
      text: 'Right hand: finger 2 on the high C, thumb on G. Then the same tune one octave lower.',
    },
    h: 'C C C C C C G G C C C C C C G G C C C C C/G G C C G G C C G7 G7 C C F F C/G G7 C C',
    left:
      'C3:1 r:3 C3:1 r:3 C3:1 r:1 C3:1 r:1 G2:1 r:1 G3 F3 E3 D3 ' +
      'C3:1 r:3 C3:1 r:3 C3:1 r:1 C3:1 r:1 G2:1 r:1 G2 F2 E2 D2 C2:1 r:3 C3:1 r:3 G3:1 r:1 G2:1 r:1 C3:1 r:3 ' +
      'B2 G3 D3 G3 B2 G3 D3 G3 C3:1 r:3 D3 G3 F3 G3 D3 G3 F3 G3 E3:1 r:3 F3:1 r:1 F3:1 r:1 G3:1 r:1 G2:1 r:1 C2 E2 G2 C3 C2:1 r:1',
    right:
      'C5:1 E5 C5 G4:1 G4:1 C5:1 E5 C5 G4:1 G5:1 F5 E5 D5 C5 B4 C5 B4 C5 D5 C5 B4 A4 G4:1 r:1 ' +
      'C4:1 E4 C4 G3:1 G3:1 C4:1 E4 C4 G3:1 G4:1 F4 E4 D4 C4 B3 C4 B3 C4 D4 C4 B3 A3 G3:1 r:1 ' +
      'C4:1 G3 C4 E4:1 E4:1 E4:1 C4 E4 G4:1 C5:1 E4+G4:1 D4+F4:1 C4+E4:1 B3+D4:1 C4 D4 E4 F4 G4 A4 B4 C5 ' +
      'D4:1 D5:1 D5:1 D5:1 E4 F4 G4 A4 B4 C5 D5 E5 F4:1 F5:1 F5:1 F5:1 G4 C5 E5 G5 F5 E5 D5 C5 ' +
      'A5 G5 F5 E5 D5 C5 B4 A4 G4 A4 F4 G4 E4 F4 D4 E4 C4:1 r:3',
  }),
  // Left out: most of the inner notes of both hands.
  tune({
    id: 'bk9',
    t: 'Waltz in G (Brahms)',
    style: 'classical',
    level: 3,
    opens: 3,
    gear: 'night',
    places: ['wedding', 'lobby', 'books'],
    stay: 41, // the last chord before the tune comes back
    parts: [
      ['Main tune', 1, 8],
      ['Middle', 9, 14],
      ['Ending', 15, 22],
    ],
    src: 'ftp/BrahmsJ/O39/waltz-op39-15/waltz-op39-15.ly, bars 1 to 7 and 16 to 30. Moved from A flat to G and made easier',
    k: 1,
    bar: 3,
    bpm: 92,
    dyn: [[0, 'p']],
    hand: {
      keys: {43: 5, 50: 2, 55: 1, 62: 1, 71: 5},
      text: 'Right hand: thumb on D, little finger on B. Left hand: low, then up for two soft chords.',
    },
    h: 'G G Am G Em Em Bm Bm D7 G G7 C A7 D7 G G Am G Em Em D7 G',
    left:
      brL +
      'D2 D3+F#3 E3+A#3 B2 D3+F#3 D3+F#3 D2 D3+F#3 D3+F#3 G2 D3+G3 D3+G3 G2 G3+B3 G3+B3 C3 G3+C4 G3+C4 A2 G3+C#4 E3+C#4 D3 A3+C4 A3+D4 ' +
      brL +
      'B1 D2 D3+F#3 G2 D3+G3:2',
    // the right hand moves in half beats
    right: (
      brA +
      brB +
      'F#5 E5 D5:1 C#5:1 F#4+D5:1.5 D4+F#4 D4+F#4 D5 F#4+D5:1.5 F#4+A4 F#4+A4 D5 G4+D5:1.5 G4+B4 G4+B4 D5 ' +
      'B4+G5:1.5 B4+D5 B4+D5 G5 C5+G5:1.5 C5+E5 C5+E5 G5 C#5+A5:1.5 C#5+E5 C#5+E5 G5 G5 F#5 E5:1 D5:1 ' +
      brA +
      brB +
      'G5 D5 C5:1 A4:1 B3+D4+G4:3'
    ).replace(/\S+/g, n => (n.includes(':') ? n : n + ':.5')),
  }),
  // The fanfare, then the tune twice. Left out: the trills, and all but the top note of each right-hand chord.
  tune({
    id: 'bk10',
    t: 'Wedding March (Mendelssohn)',
    style: 'classical',
    level: 3,
    opens: 4,
    gear: 'white',
    places: ['wedding', 'lobby', 'party'],
    parts: [
      ['Fanfare', 1, 4, 1],
      ['March, start', 5, 8],
      ['March, end', 9, 12, 1.5],
    ],
    src: `ftp/Mendelssohn-BartholdyF/O61/Sommernachtstraum-wedding-march/Sommernachtstraum-wedding-march.ly, the start (CC BY-SA 4.0, Alexander Brock; printed by Durand, about 1909). Made easier. ${LEFT}`,
    bar: 4,
    pick: 1,
    hb: 1,
    bpm: 108,
    dyn: [[-1, 'f']],
    hand: {
      keys: {60: 1, 64: 3, 67: 5},
      text: 'The right hand starts alone: thumb on middle C, three quick notes to a beat.',
    },
    h: (x(16, 'C') + (wedH + 'C C C C ' + wedH + 'G7 G7 C C ').repeat(2)).trim(),
    left:
      'r r:4 r:4 C3+E3+G3:2 C3+E3+G3:2 C3+E3+G3:2 C3+E3+G3:1 r:1 ' +
      (wedL + 'C3+E3+G3:2 r:2 ' + wedL + 'D3+F3+G3:2 C3+E3+G3:1 r:1 ').repeat(2),
    right:
      three('C4') +
      ('C4:2 r ' + three('C4')).repeat(2) +
      ('E4 ' + three('E4')).repeat(2) +
      'G4 ' +
      three('G4') +
      'G4 r ' +
      (
        wedR +
        'D4 C4:2 D4 G3:.75 D4:.25 E4 r r:.5 C4:.5 E4:.5 G4:.5 ' +
        wedR +
        'A4 C4:2 E4 D4:.75 E4:.25 D4:2 C4 r '
      ).repeat(2),
  }),
  // Left out: one note of each octave, the pickup, and inner notes of some chords. Bars 9 to 12 are an octave lower, like bars 13 to 16.
  tune({
    id: 'bk11',
    t: 'Maple Leaf Rag (Joplin)',
    style: 'jazz',
    level: 3,
    opens: 5,
    gear: 'blue',
    places: ['mall', 'party', 'lobby'],
    parts: [
      ['Opening', 1, 4],
      ['Climb', 5, 8],
      ['Ending', 13, 16, 0.25],
    ],
    src: 'ftp/JoplinS/maple/maple.ly, bars 1 to 16. Moved from A flat to G and made easier',
    k: 1,
    bar: 2,
    hb: 1,
    bpm: 56,
    def: 0.25,
    dyn: [
      [0, 'f'],
      [12, 'p'],
      [16, 'mf'],
    ],
    hand: {
      keys: {43: 5, 50: 5, 55: 2, 59: 1, 67: 1, 71: 3, 74: 5},
      text: 'Right hand: thumb on G, little finger on D. In bar 7 the left hand starts a climb and the right hand ends it.',
    },
    h: 'G G D7 D7 G G D7 D7 Eb D7 Eb D7 Gm Gm Gm Gm C7/C# C7/C# G G Eb G G G C7/C# C7/C# G G Eb G G G',
    left:
      mapleG +
      mapleG +
      'Eb3:1 D3:.5 D3:.5 Eb3:1 D3:.5 r:.5 r G2 Bb2 G3 r G3 Bb3 G4 r:2 ' +
      mapleB +
      'r:.5 ' +
      mapleB +
      'G2:.5',
    right:
      mapleA +
      'D5:1.25 ' +
      mapleA +
      'D5:.75 r D5 r G4 Bb4 Eb5 r D5 r D5 r G4 Bb4 Eb5 r D5 r:.5 r:2 r G4 Bb4 G5 r G5 Bb5 G6 ' +
      'G5:.5 ' +
      mapleC +
      'r G5:.75 ' +
      mapleC +
      'r:.5',
  }),
  // The last part, with its second ending. Left out: a few inner notes. The lowest C is an octave higher.
  tune({
    id: 'bk12',
    t: 'Solace (Joplin)',
    style: 'jazz',
    level: 3,
    opens: 6,
    gear: 'spots',
    places: ['lobby', 'books', 'wedding'],
    stay: 14.75, // under the long note that ends the second line
    parts: [
      ['First line', 1, 4],
      ['Second line', 5, 8],
      ['Ending', 13, 16],
    ],
    src: 'ftp/JoplinS/solace/solace-lys/partFive.ly, bars 1 to 15 and the second ending. Made a little easier',
    k: -1,
    bar: 2,
    bpm: 50,
    def: 0.25,
    dyn: [[0, 'mf']],
    hand: {
      keys: {43: 5, 55: 1, 77: 2, 82: 5},
      text: 'Right hand: little finger stays on the high B flat while the others move. Slow and easy.',
    },
    h: 'C7/G C7/G F F C7/G C7/G F F C7/G C7/G F F Bb F/C C7 F',
    left:
      solC +
      solC +
      solF +
      'F2 G#3 A3 D4:.75 F#2:.5 ' +
      solC +
      solC +
      solF +
      'F2 G#3 A3 C4:.75 Ab2:.5 ' +
      solC +
      solC +
      solF +
      'F2 G#3 A3 D4:.75 F4:.5 ' +
      'Bb3+F4:.75 F3+B3:.5 F3+B3:.75 C4+F4:.75 Eb4+F4:.5 D4+F4:.5 Db4 C4+F4:.75 C4+F4:.5 C3:.75 F3:.75 C3 F2:.5 r:.5',
    right:
      solR +
      solR +
      solA +
      'A4+D5:.5 A4+C5 ' +
      solLow +
      solLow +
      'G4+Bb4 F4+A4 G4+Bb4 A4+C5:2.75 D5 F5 ' +
      solR +
      solR +
      solA +
      'C5+A5 F5 Eb5 ' +
      'Bb4+D5 F5 D5 G#4+F5:.5 G#4+F5:.5 D5 A4+D5 F5 D5 A4+C5:.5 Bb4+F5:.5 G5 C5+A5 B4+G#5 C5+A5 A4+C5:.5 E4+A4:.5 G4 ' +
      'F4:1 F4+A4+C5+F5:.5 r:.5',
  }),
];
