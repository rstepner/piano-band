// The last tune of the game: the theme of the dream, played for real in the concert hall (play/finale.js).
// Ode to Joy twice through, in Beethoven's key. First the tune over a walking bass, then in thirds over broken chords.

import {tune} from './tune.js';

const eighths = s => s.trim().replace(/\s+/g, ':.5 ') + ':.5 ';
export const FINALE = tune({
  id: 'finale',
  t: 'Ode to Joy (Beethoven)',
  src: 'The theme as in lesson 11. The left hand and the thirds are written for the game',
  k: 2,
  bar: 4,
  hb: 2,
  bpm: 92,
  dyn: [
    [0, 'mf'],
    [32, 'f'],
  ],
  phr: [
    [0, 14],
    [16, 30],
    [32, 46],
    [48, 62],
  ],
  hand: {
    keys: {50: 5, 54: 3, 57: 1, 62: 1, 64: 2, 66: 3, 67: 4, 69: 5},
    text: 'Both hands in D position.',
  },
  h: 'D D D A G A D A D D D A Bm Em A D D D D A G A D A D D D A Bm Em A D',
  left:
    `D3 F#3 A3 F#3 D3 A3 A2 C#3 G2 B2 C#3 D3 D3 F#3 A2 C#3
     D3 F#3 A3 F#3 D3 A3 A2 C#3 B2 D3 E3 D3 A2 A3 D3:2 ` +
    eighths(`D3 A3 F#3 A3 D3 A3 F#3 A3 D3 A3 F#3 A3 A2 F#3 A2 E3
     G2 D3 B2 D3 A2 E3 D3 A3 D3 A3 F#3 A3 A2 E3 C#3 E3
     D3 A3 F#3 A3 D3 A3 F#3 A3 D3 A3 F#3 A3 A2 F#3 A2 E3
     B2 F#3 D3 F#3 E3 G3 E3 G3 A2 E3 G3 E3`) +
    'D2+D3:2',
  right: `F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 F#4:1.5 E4:.5 E4:2
     F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4:1.5 D4:.5 D4:2
     D4+F#4 D4+F#4 E4+G4 F#4+A4 F#4+A4 E4+G4 D4+F#4 C#4+E4 B3+D4 B3+D4 C#4+E4 D4+F#4 D4+F#4:1.5 E4:.5 C#4+E4:2
     D4+F#4 D4+F#4 E4+G4 F#4+A4 F#4+A4 E4+G4 D4+F#4 C#4+E4 B3+D4 B3+D4 B3+E4 F#4 C#4+E4:1.5 D4:.5 A3+D4:2`,
});
