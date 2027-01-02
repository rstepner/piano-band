// The lessons of the studio. Each has one pattern of the chords, and easy tunes that need no more than that. After the tune come layers of the big piece, Bach's Prelude in C (layers.js).

import {SUSANNA} from './duets.js';
import {er} from './ear.js';
import {layerOf} from './layers.js';
import {rl} from './reading.js';
import {up8} from './songs.js';
import {solo, tune} from './tune.js';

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
// whole chords in the left hand, each so many beats long
const CLOSE = (names, beats) => [...names].map(c => `${LOW[c].join('+')}:${beats} `).join('');

// ---------- tunes that come in pieces ----------
const STAR = [
  'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 ',
  'G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 ',
  'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 ',
];
const STAR_LOW = 'C3 G3 E3 G3 C3 A3 C3 G3 C3 A3 C3 G3 B2 G3 C3:2 ';
const TROT = 'G4:.5 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 ',
  GALLOP = `G4:.25 G4:.25 ${TROT}C5:.5 D5:.5 E5:.5 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 C5:.5 E5:.5 D5:.5 B4:.5 G4:.5 G4:.25 G4:.25
  ${TROT}C5:.5 D5:.5 E5:.5 C5:.25 E5:.25 G5:1.25 F5:.25 E5:.25 D5:.25 C5:.5 E5:.5 C5:.5`;
const ANDANTE = 'C4 C4 E4 E4 G4 G4 E4:1 F4 F4 D4 D4 B3 B3 G3:1 C4 C4 E4 E4 G4 G4 E4:1 C5 C5 F#4 F#4 ',
  STEPS = 'C3:1 r:1 C3:1 r:1 B2:1 r:1 B2:1 r:1 C3:1 r:1 C3:1 r:1 D3:1 r:1 ';

// ---------- one tune with three left hands ----------
// what the three have in common
const ODE = {
  bar: 4,
  hb: 2,
  bpm: 80,
  pos: 28,
  h: 'C C C C C C C G C C C C C C G C',
  right:
    'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2',
};
const ODE_KEYS = {48: 5, 52: 3, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5};
const odeRock = tune({
  id: 'odeRock',
  t: 'Ode to Joy, rocking left hand',
  face: 'Rocking chords',
  parts: [
    ['Left hand', 1, 4, 0, 'The chord you just rocked: C for three bars. Bar 4 is half C, half G.', 'l'],
    ['Both hands', 1, 4, 0, 'The right hand has the tune you know. The left hand just keeps rocking.'],
    ['The ending', 5, 8, 0, 'It starts the same. The last bar goes from G home to C.'],
  ],
  src: 'ftp/BeethovenLv/ode/ode.ly bars 1-8, soprano, as in L1b. Printed in G, moved to C. Left hand written for the game',
  ...ODE,
  hand: {keys: ODE_KEYS, text: 'Both hands in C position. The left hand rocks: bottom, top, middle, top.'},
  left: rock('CC CC CC CG CC CC CC G') + 'C3+E3+G3:2',
});
// The same tune with each left hand you know by now. After odeRock you pick one (facesPart() in play/rehearsal.js). face: what the left hand plays, as its card says it
export const FACES = [
  tune({
    id: 'odeBlock',
    t: 'Ode to Joy, whole chords',
    face: 'Whole chords',
    src: 'The tune of odeRock. Left hand written for the game',
    ...ODE,
    hand: {
      keys: ODE_KEYS,
      text: 'Both hands in C position. The left hand presses all three keys of its chord at once.',
    },
    left: CLOSE('CCC', 4) + CLOSE('CG', 2) + CLOSE('CCC', 4) + CLOSE('GC', 2),
  }),
  tune({
    id: 'odeBroken',
    t: 'Ode to Joy, broken chords',
    face: 'Broken chords',
    src: 'The tune of odeRock. Left hand written for the game',
    ...ODE,
    hand: {
      keys: ODE_KEYS,
      text: 'Both hands in C position. The left hand breaks the chord: bottom, middle, top, middle.',
    },
    left: 'C3 E3 G3 E3 '.repeat(3) + 'C3 G3 B2 G3 ' + 'C3 E3 G3 E3 '.repeat(3) + 'B2 G3 C3+E3+G3:2',
  }),
  odeRock,
];

export const STUDIO = [
  {
    t: 'Touch: short and smooth',
    learn: 'A dot over or under a note means short. An arc over notes means smooth.',
    nick: 'Touch',
    card: {big: 'Short and smooth', keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5}},
    hear: {from: 6, n: 4}, // two notes with dots, then two under an arc
    intro: [
      {
        say: 'A dot over or under a note means staccato: play it short, and let go at once. Press C and let go.',
        press: 60,
        page: {x: 'C4:.5 D4:.5 E4:.5 F4:.5', short: true},
      },
      {
        say: 'An arc means smooth. Press E, F, G, and let each key up only when the next goes down.',
        press: 67,
        keys: {64: 3, 65: 4, 67: 5},
        steps: [64, 65, 67],
        page: {right: 'E4:.5 F4:.5 G4', phr: [[0, 1]]},
      },
    ],
    parts: [
      tune({
        id: 'touch',
        kind: 'Drill',
        t: 'First short, then smooth',
        why: 'In Yankee Doodle the same tune comes twice: first short, then smooth.',
        src: 'Written for the game',
        bar: 4,
        bpm: 60,
        def: 0.5,
        pos: 28,
        allF: true,
        loop: true,
        short: [
          [0, 3.5],
          [8, 11.5],
        ],
        phr: [
          [4, 7.5],
          [12, 15],
        ],
        hand: {
          keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
          text: 'Right hand in C position. Dots: short. Arc: smooth, with no gap between the notes.',
        },
        h: 'C C C C',
        x: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 D4 E4 F4 G4 F4 E4 D4 C4 E4 D4 F4 E4 G4 F4 D4 C4 E4 D4 F4 E4 D4 C4:1',
      }),
      tune({
        id: 'yankee',
        t: 'Yankee Doodle',
        parts: [
          ['Short', 1, 4, 0, 'A dot at each quick note: play it short. Your wrist stays loose.', 'r'],
          ['Left hand', 1, 8, 0, 'One or two notes in each bar: low G, C and D, as in the Minuet.', 'l'],
          ['Both hands', 1, 8, 0, 'The right hand is short. The left hand holds on.'],
          ['Smooth', 9, 16, 0, 'The same notes with an arc over them. Now one goes over into the next.'],
        ],
        src: 'A tune for the fife, typed by Jack Campin (the American fife tunes in the music21 corpus): its first part. Printed in D, moved to G, and its first long notes played twice, as the words are sung. Left hand, dots and arcs written for the game',
        k: 1,
        bar: 2,
        hb: 1,
        bpm: 66,
        def: 0.5,
        short: [[0, 15.5]],
        phr: [
          [16.5, 19.5],
          [20.5, 23],
          [24.5, 27.5],
          [28, 30],
        ],
        hears: 'touch',
        rf: '3345 3542 3345 32 1123 4321 3123 44'.repeat(2),
        hand: {
          keys: {43: 5, 48: 2, 50: 1, 66: 2, 67: 3, 69: 4, 71: 5},
          text: 'Right hand: finger 3 on G. Left hand: little finger on low G.',
        },
        h: 'G G G D G G G D G G C C D D G G '.repeat(2).trim(),
        right:
          'G4 G4 A4 B4 G4 B4 A4 F#4 G4 G4 A4 B4 G4:1 F#4:1 G4 G4 A4 B4 C5 B4 A4 G4 F#4 D4 E4 F#4 G4:1 G4:1 '.repeat(2),
        left: 'G2:2 G2:1 D3:1 G2:2 G2:1 D3:1 G2:2 C3:2 D3:2 G2:2 '.repeat(2),
      }),
    ],
  },

  {
    t: 'Right-hand chords',
    learn: 'The three chords you know, now in the right hand. This is C, with fingers 1, 3 and 5.',
    nick: 'Right-hand chords',
    card: {big: 'Chords, right hand', keys: {60: 1, 64: 3, 67: 5}, shapes: SHAPES},
    intro: [
      {
        say: 'For the chord of G your thumb goes down to B, just under the short line of middle C. Press B.',
        press: 59,
        keys: {59: 1, 62: 2, 67: 5},
        page: {right: 'C4+E4+G4:2 B3+D4+G4:2'},
      },
    ],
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
      // The chords are those of a setting for four men (College Songs, Remick, New York, 1909, page 26). Its bars 2 and 6 have D minor over F: the F and A of our F chord, and the D of the tune.
      // The chorus after it needs other chords, so it is left out.
      tune({
        id: 'aura',
        t: 'Aura Lee (Poulton)',
        parts: [
          ['First line', 1, 4, 0, 'C, then F. Bar 3 has two chords, C and G. The flute sings over them.'],
          ['Second line', 5, 8, 0, 'The same chords again. The last one is long: let it ring.'],
        ],
        src: 'The verse, checked against two typed copies (Wikipedia, "Aura Lea", and Beth\'s Notes, both in G). Moved to C, and higher for the flute. Right hand written for the game, its chords after George Rosey\'s setting, with F for his D minor over F',
        solo: solo(up8('G4 C5 B4 C5 D5 A4 D5:2 C5 B4 A4 B4 C5:4 G4 C5 B4 C5 D5 A4 D5:2 C5 B4 A4 B4 C5:3')),
        ...BROKEN,
        bpm: 76,
        h: 'C C F F C G C C C C F F C G C C',
        ...broken('CC FF CG CC CC FF CG'),
      }),
    ],
  },

  {
    t: 'Slow rocking left hand',
    learn: 'The left hand plays its chord one note at a time: bottom, top, middle, top.',
    nick: 'Slow rocking',
    card: {big: 'Broken chords, left hand', keys: {48: 5, 52: 3, 55: 1}},
    hear: {n: 4},
    parts: [
      tune({
        id: 'slowRock',
        kind: 'Drill',
        t: 'One note on each beat',
        why: 'Twinkle Twinkle goes over these same three chords.',
        src: 'Written for the game',
        bar: 4,
        bpm: 66,
        lh: true,
        allF: true,
        loop: true,
        f: '5131 5121 5131 5',
        hand: {keys: {48: 5, 52: 3, 55: 1}, text: 'Left hand. Little finger on C, finger 3 on E, thumb on G.'},
        h: 'C F G C',
        x: 'C3 G3 E3 G3 C3 A3 F3 A3 B2 G3 D3 G3 C3:4',
      }),
      tune({
        id: 'starBroken',
        t: 'Twinkle Twinkle, both hands',
        parts: [
          ['Left hand', 1, 4, 0, 'The bottom and the top of each chord. In bar 1 the middle comes too.', 'l'],
          ['Both hands', 1, 4, 0, 'One note in each hand on every beat. Go as slowly as you need.'],
          ['Middle', 5, 8, 0, 'From G down to D, two times. The left hand has the same chords.'],
        ],
        src: 'The tune of star (songs.js). Left hand written for the game',
        bar: 4,
        hb: 2,
        bpm: 76,
        rf: '1144 554 4433 221 5544 332 5544 332 1144 554 4433 221',
        hand: {
          keys: {48: 5, 52: 3, 55: 1, 60: 1, 67: 4, 69: 5},
          text: 'Right hand: thumb on middle C, finger 4 on G. Left hand on the C chord.',
        },
        h: 'C C F C F C G C C F C G C F C G C C F C F C G C',
        right: STAR.join(''),
        left: STAR_LOW + 'C3 G3 C3 A3 C3 G3 B2 G3 '.repeat(2) + STAR_LOW,
      }),
    ],
  },

  {
    t: 'Rocking left hand',
    learn: 'The left hand rocks a chord: bottom, top, middle, top.',
    nick: 'Rocking',
    card: {big: 'Rocking chord', keys: {48: 5, 52: 3, 55: 1}},
    intro: [
      {
        say: 'You know this pattern with one note on a beat. Now two notes share each beat. Press C.',
        press: 48,
        keys: {48: 5, 52: 3, 55: 1},
        left: true,
        steps: [48, 55, 52, 55],
      },
    ],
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
      odeRock,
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
    t: 'Minor chords',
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
    intro: [
      {
        say: 'Major sounds bright, minor sounds darker. From C to A minor only the thumb moves: G goes up to A. Press A.',
        press: 57,
        keys: {48: 5, 52: 3, 57: 1},
        left: true,
      },
    ],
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
      layerOf('preRolled'),
    ],
  },

  {
    t: 'Sixteenth notes',
    learn: 'Sixteenth notes: four of them fit on one beat. They have two beams.',
    nick: 'Sixteenth notes',
    hear: {from: 3, n: 5},
    card: {big: 'Four notes on a beat', keys: {60: 1, 62: 2, 64: 3, 65: 4, 67: 5}},
    intro: [
      {
        say: 'Two beams make a sixteenth note, half as long as an eighth. Four of them share one beat. Press C.',
        press: 60,
        page: {x: 'C4:.25 D4:.25 E4:.25 F4:.25 G4'},
      },
    ],
    parts: [
      tune({
        id: 'sixteenths',
        kind: 'Drill',
        t: 'One, two and four on a beat',
        why: 'A note with two beams is a sixteenth note. William Tell gallops on them, and the Prelude is made of them.',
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
          C4:.5 C4:.25 C4:.25 C4:.5 C4:.25 C4:.25 E4:.5 E4:.25 E4:.25 E4:.5 E4:.25 E4:.25 G4:.25 F4:.25 E4:.25 D4:.25 C4:.25 D4:.25 E4:.25 D4:.25 C4:2`,
      }),
      rl(0),
      // Printed in 2/4 with sixteenth notes; the typed copy has them as eighths in 4/4
      tune({
        id: 'tell',
        t: 'William Tell (Rossini)',
        parts: [
          ['The gallop', 1, 4, 0.5, 'One long, two short, like a horse. The thumb is on G.', 'r'],
          ['Left hand', 1, 8, 0, 'C and G, one chord in each bar.', 'l'],
          ['Both hands', 1, 4, 0.5, 'Two quick notes lead in, and the chord comes with the third one.'],
          ['Ending', 5, 8, 0.5, 'Up to high G, held over the beat, and four quick notes down to C.'],
        ],
        src: 'The overture. The tune as typed in the Nottingham Music Database ("William Tell Overture"), its first eight bars, with every note half as long. The rhythm of bars 1 and 5 and the notes checked against the first violins of the full score (imslp.org, 22579, page 25, printed in E). Left hand written for the game',
        bar: 2,
        pick: 0.5,
        bpm: 60,
        rf: ('11' + '111111 34511 11135 42111' + '111111 12313 5432 131').repeat(2),
        hand: {
          keys: {48: 5, 52: 3, 55: 1, 67: 1, 71: 2, 72: 3, 74: 4, 76: 5},
          text: 'Right thumb on G, little finger on the high E. Left hand on the C chord.',
        },
        h: 'C C C G C C G C C C C G C C G C',
        right: `${GALLOP} ${GALLOP}`,
        left: 'r:.5 ' + CLOSE('CCCGCCGCCCCGCCG', 2) + 'C3+E3+G3:1.5',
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
    intro: [
      {
        say: 'p under the music means soft. Let the key go down slowly. Press F.',
        press: 65,
        page: {x: 'F4:4', dyn: [[0, 'p']]},
      },
      {
        say: 'f means loud. The weight of your arm goes into the key. Press F.',
        press: 65,
        page: {x: 'F4:4', dyn: [[0, 'f']]},
      },
    ],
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
      tune({
        id: 'surprise',
        t: 'Surprise Symphony (Haydn)',
        parts: [
          ['Right hand', 1, 4, 0, 'Soft and short: C, E, G, then F, D, B, G. The notes of two chords.', 'r'],
          ['Both hands', 1, 8, 0, 'The left hand plays one short note in each bar, and lifts.'],
          ['The surprise', 9, 16, 0, 'pp is even softer than p. Then the last chord comes, as loud as you can.'],
        ],
        src: 'Symphony no. 94, second movement, the first violins, bars 1 to 16. Checked against a typed copy (Wikipedia, "Symphony No. 94 (Haydn)"). Left hand and last chord made easier for the game, and the low G in bar 8 left out',
        bar: 2,
        bpm: 52,
        def: 0.5,
        short: true,
        dyn: [
          [0, 'p'],
          [16, 'pp'],
          [31, 'f'],
        ],
        hears: 'surprise',
        rf: '1133 553 5533 221 1133 553 5522 3 1133 553 5533 221 1133 553 5522 35',
        hand: {
          keys: {48: 5, 50: 4, 55: 1, 60: 1, 64: 3, 67: 5},
          text: 'Both hands in C position. In bar 3 the right hand moves down, and the left hand goes one key down, to B.',
        },
        h: 'C C G G C C D7 G C C G G C C D7 G',
        right: ANDANTE + 'G4:1 r:1 ' + ANDANTE + 'G4 r G4+B4+D5:1',
        left: `${STEPS}G3:1 r:1 ${STEPS}G3 r B2+D3+G3:1`,
      }),
      layerOf('prePage'),
      layerOf('preChords5'),
      layerOf('preBars5'),
    ],
  },
];
