// The lessons of the studio. Each has one pattern of the chords, and easy tunes that need no more than that. After the tune come layers of the big piece, Bach's Prelude in C (layers.js).

import {SUSANNA} from './duets.js';
import {er} from './ear.js';
import {layerOf} from './layers.js';
import {rl} from './reading.js';
import {up8} from './songs.js';
import {solo, tune} from './tune.js';

// ---------- Mozart, Sonata in C, K.545 ----------
export const K545 = 'ftp/MozartWA/KV545/K545-1/K545-1.ly';
export const MOZ1 = {
  // bars 1 to 4
  right: 'C5:2 E5 G5 B4:1.5 C5:.25 D5:.25 C5 r A5:2 G5 C6 G5 F5:.5 E5:.25 F5:.25 E5 r ',
  left: `C4 G4 E4 G4 C4 G4 E4 G4 D4 G4 F4 G4 C4 G4 E4 G4 C4 A4 F4 A4 C4 G4 E4 G4 B3 G4 D4 G4 C4 G4 E4 G4 `.replace(
    / /g,
    ':.5 ',
  ),
  // the printed numbers, with the steps between them filled in
  rf: '135 1232 325 32121 ',
  h: 'C C C C G G C C F F C C G G C C',
};

// ---------- Pachelbel, Canon in D ----------
const GROUND = 'D3 A2 B2 F#2 G2 D2 G2 A2 ',
  CANON = 'D A Bm F#m G D G A';

// ---------- the chords C, F and G ----------
const SHAPES = [
  {60: 1, 64: 3, 67: 5},
  {60: 1, 65: 3, 69: 5},
  {59: 1, 62: 2, 67: 5},
];
const [HIGH, LOW] = [
  {C: ['C4', 'E4', 'G4'], F: ['C4', 'F4', 'A4'], G: ['B3', 'D4', 'G4']},
  {C: ['C3', 'E3', 'G3'], F: ['C3', 'F3', 'A3'], G: ['B2', 'D3', 'G3']},
];
// one after another in the right hand, each as as() writes it
const RIGHT = (names, as) => [...names].map(c => as(HIGH[c].join('+')) + ' ').join('');
const HALVES = RIGHT('CG', c => `${c}:2`);
// broken, half a bar for each letter: bottom, middle, top, middle. The last bar stops on C. f: the fingers of each shape
const broken = names => {
  const all = names.replace(/ /g, '') + 'C';
  return {
    def: 0.5,
    x: [...all].map(c => [0, 1, 2, 1].map(i => HIGH[c][i]).join(' ')).join(' ') + ' C4:2',
    f: [...all].map(c => (c === 'G' ? '1252' : '1353')).join('') + '1',
  };
};
const BROKEN = {
  sym: true,
  bar: 4,
  hb: 2,
  hand: {
    keys: {60: 1, 64: 3, 67: 5},
    text: 'The flute has the tune. Your right hand breaks the chords: bottom, middle, top, middle.',
  },
};
// and rocking in the left hand: bottom, top, middle, top
const rock = names =>
  [...names.replace(/ /g, '')].map(c => [0, 2, 1, 2].map(i => LOW[c][i] + ':.5 ').join('')).join('');

export const STUDIO = [
  {
    t: 'Chords in the right hand',
    learn: 'The three chords you know, now in the right hand. This is C, with fingers 1, 3 and 5.',
    nick: 'Right-hand chords',
    card: {big: 'Chords, right hand', keys: {60: 1, 64: 3, 67: 5}, shapes: SHAPES},
    parts: [
      tune({
        id: 'chordsRight',
        kind: 'Chords',
        t: 'Chord changes, right hand',
        why: 'The same three chords go under Oh! Susanna, and then a flute plays the tune.',
        src: 'Written for the game',
        bar: 4,
        bpm: 60,
        loop: true,
        sym: true,
        hand: {
          keys: {60: 1, 64: 3, 67: 5},
          text: 'Right hand: C is C E G, F is C F A, G is B D G. Then back to C.',
        },
        h: 'C F G C',
        x: RIGHT('CFGC', c => `${c}:4`),
      }),
      tune({
        id: 'susannaRight',
        t: 'Oh! Susanna, right-hand chords',
        parts: [
          ['The verse', 1, 4, 0, 'The flute starts alone. Then C for three bars, and G: one chord in each bar.'],
          ['Two chords in a bar', 5, 8, 0, 'It starts the same. Then one bar has two chords, C and G: two beats each.'],
          ['The chorus', 9, 12, 0, 'F comes in here, for two bars. Then C, then G.'],
        ],
        src: SUSANNA.src + ' The flute has the tune, one octave higher. Right hand written for the game',
        solo: solo(up8(SUSANNA.verse + SUSANNA.chorus), 1),
        sym: true,
        bar: 4,
        hb: 2,
        bpm: 80,
        hand: {
          keys: {60: 1, 64: 3, 67: 5},
          text: 'The flute has the tune. You play each chord on beat 1 with your right hand.',
        },
        h: 'C C C C C C G G C C C C C G C C F F F F C C G G C C C C C G C C',
        x:
          RIGHT('CCCGCC', c => `${c}:4`) +
          HALVES +
          RIGHT('CFFCGCC', c => `${c}:4`) +
          HALVES +
          RIGHT('C', c => `${c}:4`),
      }),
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
      er(0),
      tune({
        id: 'susannaBroken',
        t: 'Oh! Susanna, broken chords',
        parts: [
          ['F, then C', 1, 4, 0, 'Two bars on F, one on C, one on G. The same way up and down as in your drill.'],
          ['The ending', 5, 8, 0, 'In bar 7 the chord changes in the middle: half a bar of C, then half a bar of G.'],
        ],
        src:
          SUSANNA.src +
          ' Here only the chorus. The flute has the tune, one octave higher. Right hand written for the game',
        solo: solo('r ' + up8(SUSANNA.chorus), 1),
        ...BROKEN,
        bpm: 80,
        h: 'F F F F C C G G C C C C C G C C',
        ...broken('FF FF CC GG CC CC CG'),
      }),
      // Printed in B flat for four men, with the tune in the second tenor. Its bars 2 and 6 have D minor over F there: the F and A of our F chord, and the D of the tune.
      // The chorus after it needs other chords, so it is left out.
      tune({
        id: 'aura',
        t: 'Aura Lee (Poulton)',
        parts: [
          ['First line', 1, 4, 0, 'C, then F. Bar 3 has two chords, C and G. The flute sings over them.'],
          ['Second line', 5, 8, 0, 'The same chords again. The last one is long: let it ring.'],
        ],
        src: 'College Songs, arranged by George Rosey, Remick, New York, 1909, page 26, read from a scan (archive.org, collegesongs00rose): the verse, second tenor. Printed in B flat, moved to C, and higher for the flute. Right hand written for the game, its chords after Rosey, with F for his D minor over F',
        solo: solo(
          up8('G4 C5 B4 C5 D5 A4 D5:2 C5:1.5 B4:.5 A4 B4 C5:2 G4:2 G4 C5 B4 C5 D5:1.5 D5:.5 D5:2 C5 B4 A4 B4 C5:3'),
        ),
        ...BROKEN,
        bpm: 76,
        h: 'C C F F C G C C C C F F C G C C',
        ...broken('CC FF CG CC CC FF CG'),
      }),
    ],
  },

  {
    t: 'Rocking left hand',
    learn: 'The left hand rocks a chord: bottom, top, middle, top.',
    nick: 'Rocking chord',
    card: {big: 'Rocking chord', keys: {48: 5, 52: 3, 55: 1}},
    parts: [
      tune({
        id: 'L14a',
        kind: 'Drill',
        t: 'Rock the chord in the left hand',
        bar: 4,
        bpm: 70,
        def: 0.5,
        lh: true,
        allF: true,
        loop: true,
        f: '51315131 51215121 51315131 51315',
        hand: {keys: {48: 5, 52: 3, 55: 1}, text: 'Left hand. Little finger on C, finger 3 on E, thumb on G.'},
        h: 'C F G C',
        x: 'C3 G3 E3 G3 C3 G3 E3 G3 C3 A3 F3 A3 C3 A3 F3 A3 B2 G3 D3 G3 B2 G3 D3 G3 C3 G3 E3 G3 C3:2',
      }),
      tune({
        id: 'odeRock',
        t: 'Ode to Joy, rocking left hand',
        parts: [
          ['Left hand', 1, 4, 0, 'The chord you just rocked: C for three bars. Bar 4 is half C, half G.', 'l'],
          ['Both hands', 1, 4, 0, 'The right hand has the tune you know. The left hand just keeps rocking.'],
          ['The ending', 5, 8, 0, 'It starts the same. The last bar goes from G home to C.'],
        ],
        src: 'ftp/BeethovenLv/ode/ode.ly bars 1-8, soprano, as in L1b. Printed in G, moved to C. Left hand written for the game',
        bar: 4,
        hb: 2,
        bpm: 80,
        pos: 28,
        hand: {
          keys: {48: 5, 52: 3, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'Both hands in C position. The left hand rocks: bottom, top, middle, top.',
        },
        h: 'C C C C C C C G C C C C C C G C',
        right:
          'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2',
        left: rock('CC CC CC CG CC CC CC G') + 'C3+E3+G3:2',
      }),
      tune({
        id: 'bellsRock',
        t: 'Jingle Bells, rocking left hand',
        parts: [
          ['Right hand', 1, 4, 0, 'The tune you know, with its dot in bar 3.', 'r'],
          ['Left hand', 5, 8, 0, 'F, C and G, the three shapes of your drill. The last bar is one long chord.', 'l'],
          ['Both hands', 1, 4, 0, 'The left hand stays on C all the way.'],
          ['The ending', 5, 8, 0, 'Now the left hand changes in every bar, and the tune comes down to C.'],
        ],
        src: 'The tune of L2b (songs.js), with the ending of the second time. College Songs, Remick, New York, 1909, page 49, read from a scan (archive.org, collegesongs00rose), has it in G in 2/4, with bar 5 even. Left hand written for the game',
        bar: 4,
        bpm: 90,
        pos: 28,
        hand: {
          keys: {48: 5, 52: 3, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'Both hands in C position. The left hand rocks: bottom, top, middle, top.',
        },
        h: 'C C C C F C G C',
        right: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 G4 G4 F4 D4 C4:4',
        left: rock('CC CC CC CC FF CC GG') + 'C3+E3+G3:4',
      }),
      layerOf('preChords'),
    ],
  },

  {
    t: 'Minor chords by name',
    learn: 'A small m after the letter means minor. Am is A minor: A, C and E.',
    nick: 'Minor chords',
    hear: {from: 5, n: 1}, // A minor: the other three are known
    card: {
      big: 'Chords by name',
      keys: {48: 5, 52: 3, 55: 1},
      shapes: [
        {48: 5, 52: 3, 55: 1},
        {48: 5, 53: 2, 57: 1},
        {47: 5, 50: 3, 55: 1},
        {48: 5, 52: 3, 57: 1},
      ],
    },
    parts: [
      tune({
        id: 'L18a',
        kind: 'Chords',
        t: 'Four chords by name',
        bar: 4,
        bpm: 66,
        def: 0.5,
        lh: true,
        loop: true,
        sym: true,
        hand: {keys: {48: 5, 52: 3, 55: 1}, text: 'Left hand. Play the chord, then rock it.'},
        h: 'C Am F G',
        x: 'C3+E3+G3:2 C3 G3 E3 G3 C3+E3+A3:2 C3 A3 E3 A3 C3+F3+A3:2 C3 A3 F3 A3 B2+D3+G3:2 B2 G3 D3 G3',
      }),
      er(1),
      // the tune, over plain chords
      tune({
        id: 'L18b',
        t: 'Amazing Grace, from chord names',
        parts: [
          ['Right hand', 1, 4, 1, 'The tune alone. It begins on the notes of C: G, C and E.', 'r'],
          ['Left hand', 1, 4, 1, 'The chords alone, by their names: the same four you just played.', 'l'],
          ['Both hands', 1, 4, 1, 'Now together. Two of the bars have a second chord, on beat 3.'],
          [
            'High line',
            9,
            12,
            1,
            'It starts on the high G. Just before, a small arc ties two notes together: play one, and hold it for both.',
          ],
        ],
        src: 'New Britain, set by E. O. Excell, 1900. "Joy to the World", 1915, no. 209, read from a typed copy (Open Hymnal Project). Printed in G, moved to C. Left hand written for the game, its chords after Excell',
        bar: 3,
        pick: 1,
        hb: 1,
        bpm: 76,
        sym: true,
        rf: '1 353 54 31 21 353 52 5 3 5353 11 2442 11 353 54 3',
        hand: {
          keys: {48: 5, 52: 3, 55: 1, 67: 1, 72: 3, 74: 4, 76: 5},
          text: 'Read the chord names. Right thumb on the G above middle C.',
        },
        h: 'C C C C C G Am Am F C C C C C C C C G C C C C C C C C C C C C F F F C C C Am Am Am C C G C C C C C',
        right: `G4 C5:2 E5:.5 C5:.5 E5:2 D5 C5:2 A4 G4:2 G4 C5:2 E5:.5 C5:.5 E5:2 D5 G5:5 E5
          G5:1.5 E5:.5 G5:.5 E5:.5 C5:2 G4 A4:1.5 C5:.5 C5:.5 A4:.5 G4:2 G4 C5:2 E5:.5 C5:.5 E5:2 D5 C5:5`,
        left: `r C3+E3+G3:3 C3+E3+G3:2 B2+D3+G3 C3+E3+A3:2 C3+F3+A3 C3+E3+G3:3
          C3+E3+G3:3 C3+E3+G3:2 B2+D3+G3 C3+E3+G3:3 C3+E3+G3:3
          C3+E3+G3:3 C3+E3+G3:3 C3+F3+A3:3 C3+E3+G3:3
          C3+E3+A3:3 C3+E3+G3:2 B2+D3+G3 C3+E3+G3:3 C3+E3+G3:2`,
      }),
      layerOf('preTune'),
    ],
  },

  {
    t: 'One chord, three shapes',
    learn: 'A chord can stand on any of its notes. This is D, with F sharp at the bottom.',
    nick: 'Chord shapes',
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
        h: CANON,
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
        def: 2,
        hand: {keys: {74: 5, 73: 4, 71: 3, 69: 2, 67: 1}, text: 'Right hand comes down from D, little finger first.'},
        h: [CANON, CANON, CANON, CANON, 'D D'].join(' '),
        left: GROUND.repeat(4) + 'D3 r',
        right: `D5 C#5 B4 A4 G4 F#4 G4 B4 F#4 A3 D4 F#4 B4 D5 B4 C#5 F#5 E5 D5 C#5 B4 A4 B4 C#5:1 C#5:1
    ${'D5 C#5 D5 D4 C#4 A4 E4 F#4 D4 D5 C#5 B4 C#5 F#4 A4 B4 G4 F#4 E4 G4 F#4 E4 D4 C#5 B4 A4 G4 F#4 E4 G4 F#4 E4 '.replace(/ /g, ':.5 ')}D4:1 r:3`,
      }),
      layerOf('preRolled'),
    ],
  },

  {
    t: 'Four notes on a beat',
    learn: 'Sixteenth notes: four of them fit on one beat. They have two beams.',
    nick: 'Sixteenth notes',
    hear: {from: 3, n: 5},
    card: {big: 'Four notes on a beat', keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5}},
    parts: [
      tune({
        id: 'sixteenths',
        kind: 'Drill',
        t: 'One, two and four on a beat',
        why: 'A note with two beams is a sixteenth note. The Sonata has some, and the Prelude is made of them.',
        src: 'Written for the game',
        bar: 4,
        bpm: 60,
        pos: 28,
        allF: true,
        hand: {
          keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'Right hand in C position. The beat stays the same: one note on it, then two, then four.',
        },
        h: 'C C C C',
        x: `C4 C4:.5 D4:.5 C4:.25 D4:.25 E4:.25 F4:.25 G4 G4 G4:.5 F4:.5 G4:.25 F4:.25 E4:.25 D4:.25 C4
          C4:.25 D4:.25 E4:.25 D4:.25 C4 E4:.25 F4:.25 G4:.25 F4:.25 E4 G4:.25 F4:.25 E4:.25 D4:.25 C4:.25 D4:.25 E4:.25 D4:.25 C4:2`,
      }),
      tune({
        id: 'rests',
        kind: 'Drill',
        t: 'Play and rest',
        why: 'A rest is a beat of silence. Count it. The Sonata has rests too.',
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
      rl(0),
      tune({
        id: 'L14b',
        t: 'Sonata in C, opening (Mozart)',
        parts: [
          [
            'Left hand',
            1,
            4,
            0,
            'Your rocking chord, one octave higher. So here the left hand reads the treble clef too.',
            'l',
          ],
          ['Right hand', 1, 4, 0, 'C, E, G: a broken C chord, one note at a time. Then a quick turn.', 'r'],
          ['Both hands', 1, 2, 0, 'Put them together. The left hand just keeps rocking.'],
        ],
        src: `${K545} bars 1-4`,
        bar: 4,
        hb: 1,
        bpm: 80,
        lclef: {0: 'treble'},
        hand: {
          keys: {60: 5, 64: 3, 67: 1, 72: 1, 76: 3, 79: 5},
          text: 'Left little finger on middle C. Right thumb on the next C up.',
        },
        ...MOZ1,
      }),
      layerOf('preBar'),
      layerOf('preTurn12'),
      layerOf('preTurn23'),
      layerOf('preTurn34'),
    ],
  },

  {
    t: 'Loud and soft',
    learn: 'Loud and soft. p means soft: start there, and press a little harder with each note.',
    nick: 'Loud and soft',
    card: {
      big: 'Loud and soft',
      keys: {65: 1, 67: 2, 69: 3, 70: 4, 72: 5},
    },
    parts: [
      tune({
        id: 'L19a',
        kind: 'Drill',
        t: 'Grow and fade',
        why: 'p means soft, f means loud, and mf is in between. A wedge that opens says grow, one that closes says fade.',
        k: -1,
        bar: 4,
        bpm: 70,
        pos: 31,
        allF: true,
        loop: true,
        dyn: [
          [0, 'p'],
          [1, '<'],
          [4, 'f'],
          [5, '>'],
          [8, 'p'],
          [9, '<'],
          [10, 'mf'],
          [11, '>'],
          [12, 'p'],
        ],
        phr: [
          [0, 7],
          [8, 12],
        ],
        hand: {
          keys: {65: 1, 67: 2, 69: 3, 70: 4, 72: 5},
          text: 'Right hand in F position. Start soft, grow, then fade.',
        },
        h: 'F C F F',
        x: 'F4 G4 A4 Bb4 C5 Bb4 A4 G4 F4 A4 C5 A4 F4:4',
      }),
      rl(2),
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
          ['The big jump', 9, 12, 1, 'The tune jumps from F to the next F. Play a little louder there.'],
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
      layerOf('prePage'),
      layerOf('preChords5'),
      layerOf('preBars5'),
    ],
  },
];
