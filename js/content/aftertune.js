// The short real tunes that come after a scale, in its key (play/after.js). Each is moved to the key you just played, so every key has all of them.
//
// t      its name
// on     the key note it is written on here, and k the key signature: sharps, or flats below 0
// bpm    the speed at full level, in the beats that q counts, as in tune.js. bar, pick, big: as there too
// x      the notes, as parse() in music.js reads them
// f      the fingers of the right hand, where the ones the game finds are not the usual ones. The left hand has their mirror. Not in a key on a black key: there the thumb would start on it
// h, hb  the band's chords: one per bar, or one per hb beats. Written for the game, or those the tune has in its lesson
// src    where the notes were read. The first four of each list are the easy ones.

import {LET, SEMI, barNo, layout, note, parse} from '../music.js';
import {places} from './fingers.js';
import {fingered} from './findfingers.js';

const SIGHT = 'as typed in the Eyes and Ears anthology (github.com/PaulMorris/eyes-and-ears-clairnote)';
export const MAJOR = [
  {
    t: 'Twinkle Twinkle Little Star',
    on: 'C',
    k: 0,
    bar: 4,
    bpm: 90,
    x: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2',
    f: '1 1 4 4 5 5 4 4 4 3 3 2 2 1',
    h: 'C C F C F C G C',
    hb: 2,
    src: 'The tune of the songbook, bars 1 to 4',
  },
  {
    t: 'Ode to Joy',
    on: 'C',
    k: 0,
    bar: 4,
    bpm: 80,
    x: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2',
    h: 'C C C G C C G C',
    hb: 2,
    src: 'The tune of L1b, bars 5 to 8',
  },
  {
    t: 'Frère Jacques',
    on: 'C',
    k: 0,
    bar: 4,
    bpm: 90,
    x: 'C4 D4 E4 C4 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2',
    h: 'C C C C',
    src: 'The tune of L8c, without its repeats',
  },
  {
    t: 'Jingle Bells',
    on: 'C',
    k: 0,
    bar: 4,
    bpm: 90,
    x: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 G4 G4 F4 D4 C4:4',
    h: 'C C C C F C G C',
    src: 'The tune with the violin (duets.js), its second half',
  },
  {
    t: 'Oh! Susanna',
    on: 'C',
    k: 0,
    bar: 4,
    pick: 1,
    bpm: 80,
    x: 'C4:.5 D4:.5 E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 C4 D4:3 C4:.5 D4:.5 E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 D4 C4:3',
    h: 'C C C G C C G C',
    src: 'The tune of L6b, bars 1 to 8',
  },
  {
    t: 'Joy to the World',
    on: 'C',
    k: 0,
    bar: 2,
    bpm: 70,
    x: 'C5 B4:.75 A4:.25 G4:1.5 F4:.5 E4 D4 C4:1.5 G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:2',
    h: 'C C G C F G C',
    src: 'The tune of L4b, with the dot of bar 1 as it is printed',
  },
  {
    t: 'Auld Lang Syne',
    on: 'F',
    k: -1,
    bar: 4,
    pick: 1,
    bpm: 92,
    x: 'C4 F4:1.5 F4:.5 F4 A4 G4:1.5 F4:.5 G4 A4 F4:1.5 F4:.5 A4 C5 D5:3 D5 C5:1.5 A4:.5 A4 F4 G4:1.5 F4:.5 G4 A4 F4:1.5 D4:.5 D4 C4 F4:3',
    h: 'F F C7 C7 F F Bb Bb F F C7 C7 Bb C7 F F',
    hb: 2,
    src: 'The tune of the bookings (bookings.js), bars 1 to 8',
  },
  {
    t: 'Largo from the New World Symphony',
    on: 'C',
    k: 0,
    bar: 4,
    bpm: 58,
    x: 'E4:.75 G4:.25 G4 E4:.75 D4:.25 C4 D4:.75 E4:.25 G4:.75 E4:.25 D4:2 E4:.75 G4:.25 G4 E4:.75 D4:.25 C4 D4:.5 E4:.5 D4:.75 C4:.25 C4:2',
    h: 'C C G C C C G C',
    hb: 2,
    src: 'The tune of the bookings (bookings.js), bars 1 to 4',
  },
];
export const MINOR = [
  {
    t: 'Thou Poor Bird',
    on: 'C',
    k: -3,
    bar: 4,
    bpm: 100,
    x: 'C4 D4 Eb4:2 Eb4 F4 G4 C5 G4:.5 C5:.5 C5:.5 B4:.5 C5:.5 G4:.5 G4:.5 F4:.5 Eb4 D4 C4:2',
    h: 'Cm Cm Cm Cm',
    src: `An old English round, ${SIGHT}. No print is named`,
  },
  {
    t: 'Go Down, Moses',
    on: 'G',
    k: -2,
    bar: 4,
    pick: 1,
    bpm: 80,
    x: 'D4 Bb4 Bb4 A4 A4 Bb4 Bb4 G4:2 D4 D4 F#4:.5 F#4:1.5 G4:3',
    h: 'Gm D Gm Gm D D Gm Gm',
    hb: 2,
    src: `Negro Spirituals, H. T. Burleigh, Ricordi 1917, the tune of bars 1 to 4, ${SIGHT}`,
  },
  {
    t: 'A chorale by Bach',
    on: 'A',
    k: 0,
    bar: 4,
    pick: 1,
    bpm: 90,
    x: 'E5 C5 B4 C5 A4 G#4 A4 B4 E5 D5 C5 B4:1.5 B4:.5 A4:3',
    h: 'Am Am E E Am E Am Am',
    hb: 2,
    src: `Nun sich der Tag geendet hat. The Bach chorales of CCARH, on CPDL, the last four bars, ${SIGHT}`,
  },
  {
    t: 'En avant, grenadiers!',
    on: 'Eb',
    k: -6,
    bar: 4,
    pick: 2,
    bpm: 110,
    x: 'Eb4 Gb4 Bb4:2 Gb5 Gb5 Eb5:2 Eb5 Db5:.5 Cb5:.5 Bb4 Gb4 F4 Bb4 Eb4:2',
    h: 'Ebm Ebm Ebm Ebm Ebm Bb Ebm',
    hb: 2,
    src: `Bayou Ballads, Monroe and Schindler, Schirmer 1921, bars 5 to 8, ${SIGHT}`,
  },
  {
    t: 'Minuet by Petzold',
    on: 'G',
    k: -2,
    bar: 3,
    bpm: 110,
    x: 'Bb5 A5 G5 A5 D5 D5 G5 G4:.5 A4:.5 Bb4:.5 C5:.5 D5:3',
    h: 'Gm D Gm Gm',
    src: 'Minuet in G minor. Mutopia, ftp/BachJS/BWVAnh115/anna-magdalena-05/anna-magdalena-05.ly, bars 1 to 4',
  },
  {
    t: 'Greensleeves',
    on: 'E',
    k: 1,
    bar: 6,
    q: 2,
    big: 3,
    pick: 1,
    bpm: 120,
    x: 'E4 G4:2 A4 B4:1.5 C5:.5 B4 A4:2 F#4 D4:1.5 E4:.5 F#4 G4:2 E4 E4:1.5 D#4:.5 E4 F#4:3 B3:2 E4 G4:2 A4 B4:1.5 C5:.5 B4 A4:2 F#4 D4:1.5 E4:.5 F#4 G4:1.5 F#4:.5 E4 D#4:1.5 C#4:.5 D#4 E4:5',
    h: 'Em G D D Em Am B B Em G D D Em B Em Em',
    hb: 3,
    src: 'The tune of L17b, bars 1 to 8',
  },
  {
    t: 'Mountain King',
    on: 'B',
    k: 2,
    bar: 4,
    bpm: 100,
    x: 'B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4 E#4:.5 C#4:.5 E#4 E4:.5 C4:.5 E4 B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4:.5 B4:.5 A4:.5 F#4:.5 D4:.5 F#4:.5 A4:2',
    h: 'Bm Bm Bm D',
    src: 'The tune of the songbook, bars 1 to 4',
  },
];

// note id, so many steps of the staff and half steps higher
const ACC = {2: 'x', 1: '#', '-1': 'b', '-2': 'bb'};
function shift(id, steps, half) {
  const n = note(id),
    at = n.step + steps,
    l = LET[((at % 7) + 7) % 7],
    o = Math.floor(at / 7),
    off = n.m + half - SEMI[l] - 12 * (o + 1);
  return note(l + (ACC[off] || '') + o);
}
// the middle of the staff each hand reads: the tune goes into the octave nearest to it
const MIDDLE = {r: 69, l: 52};

// Tune u in the key of scale s, for the hand or hands of that scale. With both, the left hand holds the root of the chord in each bar. pace: the share of its full speed.
export function inKey(u, s, pace = 1) {
  const from = note(u.on + 4),
    lh = s.side === 'l',
    written = parse(u.x, 1),
    fs = !/[#b]/.test(s.of) && u.f?.split(' '),
    pitches = written.map(e => e.n[0].m),
    middle = (Math.min(...pitches) + Math.max(...pitches)) / 2,
    key = s.of.replace('m', ''),
    to = [2, 3, 4, 5]
      .map(o => note(key + o))
      .sort(
        (a, b) =>
          Math.abs(middle + a.m - from.m - MIDDLE[lh ? 'l' : 'r']) -
          Math.abs(middle + b.m - from.m - MIDDLE[lh ? 'l' : 'r']),
      )[0],
    move = id => shift(id, to.step - from.step, to.m - from.m),
    p = {
      id: 'after',
      after: true,
      t: u.t,
      k: s.k,
      bar: u.bar,
      q: u.q || 1,
      big: u.big,
      pick: u.pick || 0,
      bpm: Math.round(u.bpm * pace),
      h: u.h.split(' ').map(c => c.replace(/^[A-G][#b]?/, r => move(r + 4).s)),
      hb: u.hb,
      bass: lh, // the left hand alone reads one staff, whatever it plays
      ev: written.map(({n, d}, i) => ({
        n: [{...move(n[0].id), lh}],
        d,
        ...(lh && {lh}),
        ...(fs && (lh ? {lf: 6 - fs[i]} : {f: +fs[i]})),
      })),
    };
  layout(p);
  if (s.side === 'b') {
    const end = p.ev.at(-1).p + p.ev.at(-1).d;
    for (const e of p.ev)
      if (e.p >= 0 && !(e.p % p.bar)) {
        const root = p.h[(barNo(p, e.p) * p.bar) / (p.hb || p.bar)].match(/^[A-G][#bx]*/)[0],
          low = [2, 3].map(o => note(root + o)).find(n => n.m > 42);
        e.n.unshift({...low, lh: true, len: Math.min(p.bar, end - e.p)});
      }
  }
  const q = fingered(p),
    hands = places(q);
  q.hand = {
    keys: Object.assign({}, ...hands.map(x => x.keys)),
    text: `${s.side === 'b' ? 'Both hands' : lh ? 'Left hand' : 'Right hand'}, as on the keyboard.`,
  };
  return q;
}
