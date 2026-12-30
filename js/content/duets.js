// The tunes of the open mic: the soloist plays the tune, and you play the chords under it.
//
// In the studio the right hand is yours under the soloist: solo in tune.js.
// duet   the right hand is the soloist's: it is printed faint, and the flute, the violin or the sax plays it (soloist.js). You play the left hand.
// holds  [[beat, more], ...] the soloist stays on this beat, for so many beats more. It is printed as a pause sign, and the band waits too.
// The chords are the three of L6a. The tunes stand in the game already: Oh! Susanna is L6b, Jingle Bells L2b, the Saints L24b.

import {tune} from './tune.js';

// The song as the lessons have it: the first half of the verse, then the chorus, which ends with the second line of the verse
const line2 = 'C4:.5 D4:.5 E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 D4 C4:4 ';
export const SUSANNA = {
  verse: `C4:.5 D4:.5 E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 C4 D4:3 ${line2}`,
  chorus: `F4:2 F4:2 A4 A4:2 A4 G4 G4 E4 C4 D4:3 ${line2}`,
  src: 'F. D. Benteen, Baltimore, about 1850, read from a scan (archive.org, OhSusanna_201611): the first half of the verse, then the chorus. Printed in G in 2/4, moved to C with every note twice as long.',
};

const C = 'C3+E3+G3',
  F = 'C3+F3+A3',
  G = 'B2+D3+G3',
  whole = s => [...s].map(c => `${{C, F, G}[c]}:4 `).join(''),
  halves = s => [...s].map(c => `${{C, F, G}[c]}:2 `.repeat(2)).join('');
const HAND = {
  keys: {48: 5, 52: 3, 55: 1},
  text: 'The soloist has the tune. You play the chords with your left hand, and wait when the soloist waits.',
};
const susanna =
    'E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 C4 D4:3 C4:.5 D4:.5 E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 D4 ',
  bells = 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 ',
  saints =
    'G4:2.5 C4 E4 F4 G4:2.5 C4 E4 F4 G4:2.5 E4 C4 E4 D4:3 E4 D4 C4:1.5 C4 E4:1 G4 G4 G4 F4:2.5 E4 F4 G4:1.5 E4 C4:1 D4:1 ';
const both = {duet: true, duo: false, bar: 4, sym: true, hand: HAND};

export const DUETS = [
  tune({
    ...both,
    id: 'sg1',
    t: 'Oh! Susanna, with a flute',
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
  tune({
    ...both,
    id: 'sg2',
    t: 'Jingle Bells, with a violin',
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
  tune({
    ...both,
    id: 'sg3',
    t: 'When the Saints, with a sax',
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
