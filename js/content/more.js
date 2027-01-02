// A famous piece that the road cut short, all of it, and the layers that bring its other bars. They come after the finale, in the sitting, where a tune from the songbook would be (play/beyond.js).
// So far only Chopin's Prelude in E minor: bars 1 to 12 are the tune of a lesson in Vienna (classical.js), and the others are here.
// It is no big piece: no place has it and no gig waits for it. Its layers are made and kept like those of one (layers.js, save.layers), and an id stays with its layer.

import {layout} from '../music.js';
import {CLASSICAL} from './classical.js';
import {addFingers, chord} from './fingers.js';
import {layersOf} from './layers.js';
import {tune} from './tune.js';

const four = (...chords) => chords.map(c => `${c} `.repeat(4)).join(''),
  three = txt => `${txt} `.replace(/ /g, `:${1 / 3} `);

// ---------- Chopin, Prelude in E minor ----------
const START = CLASSICAL.flatMap(l => l.parts).find(p => p.id === 'L32b'),
  BAR = 4; // beats
// Left out, as in the first 12 bars: the small grace note, before beat 4 of bar 19, and the pedal. Also the turn over the G of bar 16, and the pause signs over the rest in bar 23 and the last chord.
// In bar 16 the file has G double sharp, but the double sharp belongs to the turn: its own printed page has a plain G, and so has the second source.
// The source prints the right hand of bars 24 and 25 half on the lower staff. Here it is all on the upper one, in the bass clef, as in the second source.
const WHOLE = tune({
  id: 'chopinAll',
  t: 'Prelude in E minor (Chopin), the whole piece',
  grown: true, // not in the songbook before its last layer is done (inBook() in play/progress.js)
  taught: true,
  src: 'ftp/ChopinFF/O28/Chop-28-4/Chop-28-4.ly, all of it. Checked against github.com/craigsapp/chopin-preludes, kern/prelude28-04.krn',
  k: 1,
  bar: BAR,
  sig: [2, 2],
  hb: 2,
  pick: 1,
  bpm: START.bpm,
  groove: 'quiet',
  stop: true, // nobody plays in the rest of bar 23
  wide: true,
  def: 0.5,
  rclef: {23: 'bass'},
  dyn: [
    ...START.dyn,
    [48, 'p'],
    [60, '<'],
    [61.25, ''],
    [62, '>'],
    [63.75, ''],
    [64, 'f'],
    [64.5, '<'],
    [65.5, ''],
    [66, '>'],
    [69 + 2 / 3, ''],
    [72, 'p'],
    [79, '<'],
    [79.75, ''],
    [80.5, '>'],
    [84, ''],
    [92, 'pp'],
  ],
  hand: START.hand,
  h:
    START.h +
    ' Em Em F#m F7 E7/F E7 Em Am/E B7 Em Am Esus4/B Bsus4 Am Bsus4 B7 C Am/C E/B Em/B C7/Bb C7/Bb Bsus4 B Em Em',
  left:
    START.left +
    ' ' +
    four('G3+B3+E4', 'G3+B3+E4', 'F#3+A3+E4', 'F3+A3+D#4') +
    'F3+G#3+D#4 F3+G#3+D#4 F3+G#3+D4 F3+G#3+D4 ' +
    four('E3+G#3+D4') +
    'E3+G3+D4 E3+G3+D4 E3+G3+C#4 E3+G3+C#4 C#3+E3+A#3 C#3+E3+A#3 C3+E3+A3 C3+E3+A3 ' +
    'B1+B2 A3+C4+F#4+A4 A3+C4+F#4+A4 A3+C4+F#4+A4 G3+B3+D#4+F#4 G3+B3+E4 G3+B3+E4 G3+B3+E4 ' +
    'A3+C4+E4 A3+C4+E4 A2 E3+F#3+C4 B2+E3+B3 B2+E3+B3 C3+E3+A3 C3+E3+A3 ' +
    four('B2+E3+B3', 'C3+E3+A3', 'B2+E3+B3') +
    'B2+D#3+B3 B2+D#3+B3 B2+D#3+A3 B2+D#3+A3 ' +
    four('C3+G3') +
    'C3+Bb3 C3+Bb3 C3+E3+A3 C3+E3+A3 ' +
    'B2+E3+A3 B2+E3+A3 B2+E3+G#3 B2+E3+G#3 ' +
    four('B2+E3+G3') +
    'Bb2+C3+G3:2 r:2 B1+B2:2 B1+F#2+B2:2 E1+E2:4',
  right:
    START.right +
    ' ' +
    'B4:3 C5:1 '.repeat(3) +
    'B4:.75 A#4:.25 A#4:1 G5:1 F#5:.75 E5:.25 ' +
    'E5 D#5 C6 D#5 D#5 E5 G5 B4 ' +
    `D5 C5 ${three('E5 E4 A4')}F#4:1.5 A4 ` +
    'F#4:3 A4:1 F#4:3.75 E4:.25 ' +
    'E4:3 F#4:1 '.repeat(2) +
    'E4:2 r:2 E3+F#3+B3+E4:2 D#3+F#3+B3+D#4:2 E3+G3+B3+E4:4',
});
addFingers(WHOLE);
layout(WHOLE);

// three notes of the right hand on two of the left, on notes that lie still. Every second beat is a rest from it
const THREE = tune({
  bar: BAR,
  def: 0.5,
  left: 'A3 '.repeat(32),
  right: `A4:1 ${three('C5 B4 A4')}`.repeat(6) + `A4:1 ${three('C5 B4 A4')}A4:2`,
  rf: '1321'.repeat(7) + '1',
});
for (const e of THREE.ev) if (e.n.some(n => n.lh)) e.lf = 1;
layout(THREE);

// The notes of bar b of p, counted from 1, that has(note, beat of the bar) takes. long: the first chord of the left hand sounds for the whole bar.
// Each note keeps its length, and every one has its finger: a chord those of its shape.
function bar(p, b, has, long) {
  const at = BAR * (b - 1),
    all = p.ev
      .filter(e => e.p > at - 0.01 && e.p < at + BAR - 0.01)
      .map(e => ({
        ...e,
        pl: true,
        n: e.n.filter(n => has(n, e.p - at)).map(n => ({...n, len: long && n.lh ? BAR : (n.len ?? e.d)})),
      }))
      .filter(e => e.n.length);
  return all.map((e, i) => {
    const d = (all[i + 1]?.p ?? at + BAR) - e.p;
    for (const lh of [true, false]) {
      const own = e.n.filter(n => n.lh === lh),
        f = own.length > 3 ? (lh ? [5, 4, 2, 1] : [1, 2, 4, 5]) : own.length > 1 ? chord(own, lh) : [lh ? e.lf : e.f];
      if (lh && own.length === 1) f[0] ||= 5; // the low A of bar 18
      own.forEach((n, j) => (n.finger = f[j]));
      e[lh ? 'lf' : 'f'] = own.length ? f.at(-1) : undefined;
    }
    for (const n of e.n) if (Math.abs(n.len - d) < 1e-6) delete n.len;
    return {...e, d};
  });
}
const printed = b => bar(WHOLE, b, () => true),
  lefts = b => bar(WHOLE, b, n => n.lh),
  // One chord in each bar, up to the rest in bar 23. From there on it has little more than that anyway.
  // The chord of bar 18 goes without its E, as the tune needs that key while the chord is held.
  held = b =>
    b > 22 ? printed(b) : bar(WHOLE, b, (n, x) => !n.lh || (x < 0.01 && !(b === 18 && n.id === 'E4')), true);

// the signs for loud and soft of bars a to b
function signs(a, b) {
  const [from, to] = [BAR * (a - 1), BAR * b],
    list = WHOLE.dyn.filter(([at]) => at >= from && at < to).map(([at, m]) => [at - from, m]),
    was = WHOLE.dyn.findLast(([at, m]) => at < from && 'pf'.includes(m[0]) && m);
  return list[0]?.[0] === 0 ? list : [[0, was[1]], ...list];
}
const chopin = layersOf(WHOLE, 'Chopin');
// Layer id. bars: those of its day, as all the layers with the same ones come together. a to b: what it has of them
const layer = (id, bars, name, [a, b], how, what, why, more) =>
  chopin(
    id,
    name,
    Array.from({length: b - a + 1}, (_, i) => a + i),
    how,
    what,
    why,
    {
      bars,
      k: WHOLE.k,
      sig: WHOLE.sig,
      hb: WHOLE.hb,
      groove: WHOLE.groove,
      stop: true,
      wide: b > 16, // here the left hand has octaves
      ...(how === lefts ? {bass: true} : {dyn: signs(a, b)}), // the left hand alone has one staff
      ...(b > 23 && how !== lefts && {rclef: {[24 - a]: 'bass'}}),
      ...more,
    },
  );
const [ONE, TWO, END] = ['13 to 16', '17 to 20', '21 to 25'];

const CHOPIN = [
  layer(
    'chop13left',
    ONE,
    'Bars 13 to 16 with the left hand',
    [13, 16],
    lefts,
    'The chords of the start come back. From bar 14 on they go down faster than before.',
    'The left hand carries this piece. Alone it learns the way down.',
  ),
  layer(
    'chop13long',
    ONE,
    'Bars 13 to 16 with long chords',
    [13, 16],
    held,
    'One chord in each bar, and hold it. In bar 16 the tune jumps from A sharp up to G.',
    'The tune first, with little to do in the left hand.',
  ),
  layer(
    'chop13',
    ONE,
    'Bars 13 to 16 as printed',
    [13, 16],
    printed,
    'Both hands, and the left one soft. The chord changes on almost every beat of bar 16.',
    'You know three of these four bars of the tune. Bar 16 is where it goes its own way.',
  ),
  layer(
    'chopThree',
    TWO,
    'Three notes over two',
    [1, 4],
    b => bar(THREE, b, () => true),
    'The right hand has three notes on a beat, and the left hand two. Say: both, right, left, right.',
    'Bar 18 has one beat like this. The second note of the left hand comes between the last two of the right.',
    {dyn: undefined, h: 'Am '.repeat(8).trim(), src: 'Written for the game'},
  ),
  layer(
    'chop17left',
    TWO,
    'Bars 17 to 20 with the left hand',
    [17, 20],
    lefts,
    "First a low B octave, then a jump up to A, C, F sharp and A. Can't reach? Play the low B alone: it counts.",
    'This jump is the hardest move of the piece. Here it is alone.',
  ),
  layer(
    'chop17long',
    TWO,
    'Bars 17 to 20 with long chords',
    [17, 20],
    held,
    'The tune goes up to high C, on the second short line over the staff, and comes all the way down.',
    'This is the top of the whole piece. Play it loud, and get softer from there.',
  ),
  layer(
    'chop17',
    TWO,
    'Bars 17 to 20 as printed',
    [17, 20],
    printed,
    'Loud in bar 17, softer in bar 18, and quiet again in bar 19.',
    'The jump, the three over two and the tune, now together.',
  ),
  layer(
    'chopEnd',
    END,
    'The last three chords',
    [24, 25],
    printed,
    'Here the upper staff has the bass clef too, as the right hand goes low. It plays four notes at once: 1, 2, 4 and 5.',
    'The left hand goes down to the lowest E, under the fourth short line.',
  ),
  layer(
    'chop21left',
    END,
    'Bars 21 to 25 with the left hand',
    [21, 25],
    lefts,
    'The chords go on down, softer and softer. In the middle of bar 23 comes a silence. Leave it empty.',
    'Soft chords are harder to play evenly than loud ones.',
  ),
  layer(
    'chop21long',
    END,
    'Bars 21 to 25 with long chords',
    [21, 25],
    held,
    'One chord in each bar, up to the silence in bar 23. There nobody plays, not even the band.',
    'The tune has only three notes left: E, F sharp and D sharp.',
  ),
  layer(
    'chop21',
    END,
    'Bars 21 to 25 as printed',
    [21, 25],
    printed,
    'To the end as printed. Count the silence, then play the last three chords very softly.',
    'After this you have played every bar of it.',
  ),
  WHOLE,
];

// ---------- all of them ----------
// of: the tune of a lesson that is its start, by id. layers: in the order they come, with the piece itself at the end
export const MORE = [{of: START.id, layers: CHOPIN}];
