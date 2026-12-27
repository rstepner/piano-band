// The tunes of the open mic: somebody else sings, and you play the chords under it.
//
// sung   the right hand is the singer's: it is printed faint, and a voice sings it. You play the left hand.
// vowels the vowel of each note, a letter of VOWEL in sound.js: those of the old words, as the voice sings no consonants
// holds  [[beat, more], ...] the singer stays on this beat, for so many beats more. It is printed as a pause sign, and the band waits too.
// The chords are the three of lesson 6. The tunes stand in the game already: Oh! Susanna in lesson 6, Jingle Bells in lesson 2, the Saints in lesson 24.

import {tune} from './tune.js';

const C = 'C3+E3+G3',
  F = 'C3+F3+A3',
  G = 'B2+D3+G3',
  whole = s => [...s].map(c => `${{C, F, G}[c]}:4 `).join(''),
  halves = s => [...s].map(c => `${{C, F, G}[c]}:2 `.repeat(2)).join('');
const HAND = {
  keys: {48: 5, 52: 3, 55: 1},
  text: 'The singer has the tune. You play the chords with your left hand, and wait when the singer waits.',
};
const susanna =
    'E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 C4 D4:3 C4:.5 D4:.5 E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 D4 ',
  bells = 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 ',
  saints =
    'G4:2.5 C4 E4 F4 G4:2.5 C4 E4 F4 G4:2.5 E4 C4 E4 D4:3 E4 D4 C4:1.5 C4 E4:1 G4 G4 G4 F4:2.5 E4 F4 G4:1.5 E4 C4:1 D4:1 ';
const both = {sung: true, duo: false, bar: 4, sym: true, hand: HAND};

const song = o => {
  const p = tune({...both, ...o});
  p.ev.flatMap(e => e.n.filter(n => !n.lh)).forEach((n, k) => (n.vowel = o.vowels[k]));
  return p;
};

export const SUNG = [
  song({
    id: 'sg1',
    vowels: 'oaaaaaaaiaaoaaiaaoauiaaaauaoaioieoaaeaeaeeiaaaaaoaaoaeuaaoua',
    t: 'Oh! Susanna, with a singer',
    pick: 1,
    bpm: 84,
    h: 'C C C G C C G C C C C G C C G C',
    holds: [
      [13, 1],
      [45, 1],
      [58, 0.3],
      [59, 0.6],
    ],
    left: `r:1 ${whole('CCCGCC')}${C}:2 ${G}:2 ${C}:4 ${halves('CCCGCC')}${C}:2 ${G}:2 ${C}:4`,
    right: `C4:.5 D4:.5 ${susanna}C4:3 C4:.5 D4:.5 ${susanna}C4:4`,
  }),
  song({
    id: 'sg2',
    vowels: 'iaeiaeiaoaeoaaiiaaiaaooaeeiaeiaeiaoaeoaaiiaaiaaooae',
    t: 'Jingle Bells, with a singer',
    bpm: 92,
    h: 'C C C C F C G G C C C C F C G C',
    holds: [
      [14, 1],
      [46, 1],
      [58, 0.3],
      [59, 0.6],
    ],
    left: `${whole('CCCCFCGG')}${halves('CCCCFCG')}${C}:4`,
    right: `${bells}E4 D4 D4 E4 D4:2 G4:2 ${bells}G4 G4 F4 D4 C4:4`,
  }),
  song({
    id: 'sg3',
    vowels: 'oeaeoaiioeaeoaiioaaaiiaaeeaeoaiioeaeoaiioeaeoaiioaaaiiaaeeaeoaii',
    t: 'When the Saints, with a singer',
    swing: true,
    pick: 1.5,
    bpm: 92,
    def: 0.5,
    h: 'C C C G C F C C C C C G C F C C',
    holds: [
      [14, 1],
      [46, 1],
      [58, 0.3],
      [59, 0.6],
    ],
    left: `r:1.5 ${whole('CCCGCF')}${C}:2 ${G}:2 ${C}:4 ${halves('CCCGCF')}${C}:2 ${G}:2 ${C}:4`,
    right: `C4 E4 F4 ${saints}C4:2.5 C4 E4 F4 ${saints}C4:4`,
  }),
];
