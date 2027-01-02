// The tunes of the open mic. The soloist begins, and you play the chords. Then the tune is yours too, over the same chords, and the soloist comes back at the end.
//
// solo   what the soloist plays (tune.js). The page does not print it.
// guest  you play for somebody else, who has every instrument (soloist.js).
// holds  [[beat, more], ...] the soloist stays on this beat, for so many beats more. It is printed as a pause sign, and the band waits too.
// like   the lesson tune it is made from. At the gig it goes at the speed you have reached in that one (paceOf() in play/modes.js).
// Three lessons have the other way (lessons.js): duet: true, and the whole right hand is the soloist's. It is printed faint, and you play the left hand.
// The chords are the three of L6a, one on beat 1 as in L6b. The tunes stand in the lessons before: Oh! Susanna is L6b, Jingle Bells bellsBoth and with its dot L2b, the Saints saintsEven.

import {up8} from './songs.js';
import {solo, tune} from './tune.js';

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
  whole = s => [...s].map(c => `${{C, F, G}[c]}:4 `).join('');
const HAND = {
  keys: {48: 5, 52: 3, 55: 1, 60: 1, 62: 2, 64: 3, 65: 4, 67: 5},
  text: 'The soloist begins, and you play the chords with your left hand. Then your right hand has the tune, in C position. Wait at each pause sign.',
};
const susanna = 'E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 ',
  susannaEnd = 'E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 D4 C4:4 ',
  bells = 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 ',
  bells2 = 'F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 ',
  saints = 'G4:2 E4:2 C4:2 ';
const both = {guest: true, bar: 4, sym: true, hand: HAND};
// the soloist: the first half, rests while you have the tune, and the last bars together with you
const sings = (first, rests, last, up) => solo(`${up8(first)}r:${rests} ${up8(last)}`, up);

export const DUETS = [
  tune({
    ...both,
    id: 'sg1',
    like: 'L6b',
    t: 'Oh! Susanna, with a flute',
    hb: 2,
    bpm: 84,
    h: 'C C C C C C G G C C C C C G C C C C C C C C G G C C C C C G C C',
    holds: [
      [13, 1],
      [45, 1],
      [58, 0.3],
      [59, 0.6],
    ],
    rf: '12 3445 4212 3321 212 3445 4212 3322 1',
    solo: sings(`C4:.5 D4:.5 ${susanna}C4 D4:3 C4:.5 D4:.5 ${susannaEnd}`, 16, susannaEnd, 1),
    left: `${whole('CCCGCC')}${C}:2 ${G}:2 ${C}:4 `.repeat(2),
    right: `${'r:4 '.repeat(7)}r:3 C4:.5 D4:.5 ${susanna}C4 D4:3 C4:.5 D4:.5 ${susannaEnd}`,
  }),
  tune({
    ...both,
    id: 'sg2',
    like: 'bellsBoth',
    t: 'Jingle Bells, with a violin',
    bpm: 92,
    pos: 28,
    h: 'C C C C F C G G C C C C F C G C',
    holds: [
      [14, 1],
      [46, 1],
      [58, 0.3],
      [59, 0.6],
    ],
    solo: sings(`${bells}${bells2}E4 D4 D4 E4 D4:2 G4:2 `, 16, `${bells2}G4 G4 F4 D4 C4:4`),
    left: whole('CCCCFCGGCCCCFCGC'),
    right: `${'r:4 '.repeat(8)}${bells}${bells2}G4 G4 F4 D4 C4:4`,
  }),
  // Its rhythm is the one of saintsEven, as swing comes later
  tune({
    ...both,
    id: 'sg3',
    like: 'saintsEven',
    t: 'When the Saints, with a sax',
    hb: 2,
    bpm: 96,
    pos: 28,
    h: 'C C C C C C C C C C C C G G G G C C C C F F F F C C C G C C',
    holds: [
      [12, 1],
      [45, 1],
      [54, 0.3],
      [55, 0.6],
    ],
    solo: sings(`C4 E4 F4 G4:5 C4 E4 F4 G4:5 C4 E4 F4 ${saints}E4:2 D4:6 `, 16, `E4 F4 ${saints}D4:2 C4:4`, 3),
    left: `${whole('CCCCCCGGCCFFC')}${C}:2 ${G}:2 ${C}:4`,
    right: `${'r:4 '.repeat(7)}r:2 E4 D4 C4:3 C4 E4:2 G4:2 G4 F4:5 E4 F4 ${saints}D4:2 C4:4`,
  }),
];
