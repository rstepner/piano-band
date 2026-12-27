// A solo of your own at the end of a gig tune. You win it with the scale of its key: from SOLO on (play/keys.js) the band goes round four more chords while you make something up,
// with the notes of that scale lit, and then there is one note to land on. None of it is judged, so it can't cost you a star.

import {save} from '../state.js';
import {layout, left, note, top} from '../music.js';
import {byId} from '../content/pieces.js';
import {VENUE} from '../content/venues.js';
import {keyOf, levelFor} from './keys.js';

const SOLO = 3, // the level of the key
  BEATS = 16; // of the solo, or the bars of four chords
// the chords by the step of the scale they stand on
const ROUND = {
  major: [[0], [5, 'm'], [3], [4]],
  minor: [[0, 'm'], [5], [3, 'm'], [4]],
};

// Can tune p have a solo? Not one where the soloist has the tune, with solos of its own, with two keys, or one you wrote yourself.
const plain = p => !!p?.ev && !!p.h && !(p.duet || p.jam || p.calls || p.keyAt || p.id.startsWith('own'));
// nobody plays a solo at an audition
const room = v => VENUE[v].kind !== 'audition' && VENUE[v].kind !== 'duet';
export const hasSolo = (p, v) => room(v) && plain(p) && levelFor(keyOf(p)) >= SOLO;

// Scale s has just come so far that a solo is yours: the gig tune it is for, at the last of the open places that has one
export function soloTune(s, was, level) {
  if (was >= SOLO || level < SOLO) return;
  for (let v = Math.min(save.open || 0, VENUE.length - 1); v >= 0; v--) {
    const p = room(v) && VENUE[v].gig.map(byId).find(p => plain(p) && keyOf(p)?.of === s.of);
    if (p) return p;
  }
}

// tune p with the solo and the last note after it. p stays as it is.
export function withSolo(p) {
  const key = keyOf(p),
    names = [...new Set(key.ev.map(e => top(e).s))],
    last = p.ev.at(-1),
    end = last.p + last.d,
    from = Math.ceil(end / p.bar - 1e-6), // the bar it starts in
    bars = p.bar < 3 ? BEATS / p.bar : 4,
    each = p.bar / (p.hb || p.bar), // chord names a bar
    minor = key.of.endsWith('m'),
    chords = ROUND[minor ? 'minor' : 'major'].map(([step, m = '']) => names[step] + m);
  // the last note of the tune as it is printed, and a rest up to the bar line
  const rest = from * p.bar - end,
    tune = p.ev.map(e => ({...e, n: e.n.map(n => ({...n}))}));
  if (rest > 1e-6) {
    const e = tune.at(-1);
    for (const n of e.n) n.len ??= e.d;
    e.d += rest;
  }
  // you land on the key note, where your right hand is
  const near = top(p.ev.findLast(e => !left(p, top(e))) || last).m,
    home = [2, 3, 4, 5, 6].map(o => note(names[0] + o)).sort((a, b) => Math.abs(a.m - near) - Math.abs(b.m - near))[0],
    yours = () => ({...home, ...(p.ev.some(e => e.n.some(n => n.lh)) && {lh: false})});
  const h = Array.from({length: from * each}, (_, i) => p.h[Math.min(i, p.h.length - 1)]);
  const out = {
    ...p,
    reach: undefined,
    gift: true,
    ev: [
      ...tune,
      ...Array.from({length: bars}, () => ({n: [yours()], d: p.bar, open: true})),
      {n: [yours()], d: p.bar, land: true},
    ],
    h: [
      ...h,
      ...Array.from({length: bars * each}, (_, i) => chords[Math.floor((i / each / bars) * 4)]),
      ...Array(each).fill(chords[0]),
    ],
    jam: {bars: Array.from({length: bars}, (_, i) => from + i), notes: names.join(' ')},
  };
  layout(out);
  return out;
}
