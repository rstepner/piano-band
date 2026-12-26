// The concert pieces, as text.

import {parse} from '../music.js';

const arp = s =>
  s
    .split('|')
    .map(b => {
      const [a, c, d, e, f] = b.trim().split(' ');
      const h = [a, c, d, e, f, d, e, f].join(' ');
      return h + ' ' + h;
    })
    .join(' ');
const elise = 'E5 D#5 E5 B4 D5 C5 A2+A4~1 E3 A3 C4 E4 A4 E2+B4~1 E3 G#3 ';
const king = 'B3 C#4 D4 E4 F#4 D4 F#4:1 E#4 C#4 E#4:1 E4 C4 E4:1 B3 C#4 D4 E4 F#4 D4 F#4 B4 A4 F#4 D4 F#4 A4:2 ';
const up8 = s => s.replace(/([A-G]#?)(\d)/g, (_, l, o) => l + (+o + 1));
const rag = 'E4 C5:.5 E4 C5:.5 E4 ';
const rag2 = rag + 'C5:1.5 C5 D5 D#5 E5 C5 D5 E5:.5 B4 D5:.5 ';
const rag3 = 'E5 C5 D5 E5:.5 C5 D5 C5 ';
export const SONGS = [
  {
    id: 'elise',
    t: 'Für Elise, opening (Beethoven)',
    bar: 3,
    q: 2,
    pick: 1,
    def: 0.5,
    bpm: 120,
    h: 'Am Am E Am Am Am E Am',
    x: 'E5 D#5 ' + elise + 'E4 G#4 B4 A2+C5~1 E3 A3 E4 E5 D#5 ' + elise + 'E4 C5 B4 A2+A4~2 E3 A3~.5:2',
  },
  {
    id: 'prelude',
    t: 'Prelude in C, first part (Bach)',
    bar: 4,
    q: 1,
    pick: 0,
    def: 0.25,
    bpm: 56,
    h: 'C Dm G C Am D G C Am D G C',
    x:
      arp(
        'C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5|B3 C4 E4 G4 C5|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4',
      ) + ' C3+C4:4',
  },
  {
    id: 'minuet',
    t: 'Minuet in G, right hand (Petzold)',
    k: 1,
    bar: 3,
    q: 1,
    pick: 0,
    def: 0.5,
    bpm: 100,
    h: 'G G C G Am G D D G G C G Am G D G',
    x:
      'D5:1 G4 A4 B4 C5 D5:1 G4:1 G4:1 E5:1 C5 D5 E5 F#5 G5:1 G4:1 G4:1 C5:1 D5 C5 B4 A4 B4:1 C5 B4 A4 G4 F#4:1 G4 A4 B4 G4 A4:3 ' +
      'D5:1 G4 A4 B4 C5 D5:1 G4:1 G4:1 E5:1 C5 D5 E5 F#5 G5:1 G4:1 G4:1 C5:1 D5 C5 B4 A4 B4:1 C5 B4 A4 G4 A4:1 B4 A4 G4 F#4 G4:3',
  },
  {
    id: 'rag',
    t: 'The Entertainer, right hand (Joplin)',
    bar: 2,
    q: 1,
    pick: 0.5,
    def: 0.25,
    bpm: 66,
    h: 'C F G C C F D G C F G C C F G C',
    x:
      'D4 D#4 ' +
      rag2 +
      'C5:1.5 D4 D#4 ' +
      rag +
      'C5:1.75 A4 G4 F#4 A4 C5 E5:.5 D5 C5 A4 D5:1.5 D4 D#4 ' +
      rag2 +
      'C5:1.5 C5 D5 ' +
      rag3 +
      rag3 +
      'E5 C5 D5 E5:.5 B4 D5:.5 C5:2',
  },
  {
    id: 'king',
    t: 'Mountain King (Grieg)',
    k: 2,
    bar: 4,
    q: 1,
    pick: 0,
    def: 0.5,
    bpm: 100,
    h: 'Bm Bm Bm D Bm Bm Bm D',
    x: king + up8(king),
  },
];
SONGS.forEach(s => (s.ev = parse(s.x, s.def)));
