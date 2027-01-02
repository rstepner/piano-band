// Finger numbers for the tunes that name none themselves (f, rf or pos, see tune.js).
//
// No published fingering was found for these, so they are worked out here, by the rules pianists use: keep the hand over five keys as long as you can,
// a broken or solid chord has the fingers of its shape, the thumb goes under 2, 3 or 4, and it stays off the black keys where it can.
// A printed edition is worth more: put its fingers in here when you have one.
//
// The first text is for the right hand, the second for the left: one digit for every time that hand plays, 0 for none. A chord has the finger of its top note.
// The left hand has a text where it plays single notes: where it only plays chords, the page before a part shows their fingers.

import {left, mine} from '../music.js';
import {each} from '../util.js';

const MINUET = '51234 511 31234 511 45432 34321 ';
const KING = '1234535 424 424 12345125 42124 ';
const RAG = '23 151515 123 412413 223 151515 43 2124321 423 151515 123 412413 212 3123121 3123121 312413 2';
const ROCK = '51315131 51215131 51215131 51315131';
const RUNS = '54511523 15434135 43243215 32132432 1';

export const FINGERS = {
  elise: ['54 545243 1124 5124 5154 545243 1124 5143 2', '521'.repeat(6)],
  prelude: [
    each('135 135 135 135 135 125 135 125 125 125 135', 4) + '1',
    each('31 21 31 31 31 21 31 21 31 51 31', 2) + '5',
  ],
  moonEasy: [, '1235441' + '521'.repeat(9) + '531'.repeat(10)],
  minuet: [MINUET + '21231 2' + MINUET + '23212 1'],
  rag: [RAG, '52155241 52155215'],
  king: [KING + KING],
  L3b: [, '5551 5551 5'],
  L4b: [, '5515215'],
  L7b: [MINUET + '21231 2', '53234511'],
  L8c: [, '51'.repeat(6) + '515515'],
  bellsBoth: [, '55552511'],
  lightlyRow: [, '5155511511555115'],
  bunsRest: [, '55515'.repeat(2)],
  walkC: [, '5432 1321 1231 2132 1231 3212 3454 5'],
  three: [, '5525'],
  cuckoo: [, '551511555515'],
  odeBroken: [, '5313 5313 5313 5151 5313 5313 5313 511'],
  starBroken: [, '5131 5151 5151 515' + '5151 5151'.repeat(2) + '5131 5151 5151 515'],
  surprise: [, '5555554 1 555555 4 10'],
  overHands: [, '521 521 521 5'],
  triplets: [, '1 3 5' + '521'.repeat(8)],
  L14b: [, ROCK],
  restYe: [, '00000000000000000005000050'],
  yankee: [, '5515515215'.repeat(2)],
  goodKing: [, '1154111541'],
  skipLou: [, '11441141'],
  joyD: [, '5515215'],
  shenandoah: [, '5515 2555 2515 5155 5155'],
  threeFour: [, '521'.repeat(12) + '2'],
  L15c: [, ROCK], // its first four bars; then the left hand has chords
  L16b: ['54 32 12 13 41 24 13 12 54 32 12 124' + RUNS, '14141421'.repeat(4) + '1'],
  L17b: ['1 23454 32123 53323 411 23454 32123 543212 33', '3 3211 4443 2244 553 3211 44442 3544 11'],
  L19b: ['11 311 312 543 3212 3112 312 5434 511 542 321 345 411 542 321 432 1', '5' + '515'.repeat(15) + '50'],
  L21b: ['35 432 123 1 2', '51'.repeat(12)],
  L22b: [RAG, '5151 5151 5151 5111 5151 5145 5151 1543 5151 5151 5151 511 5151 5151 5151 115'],
  L26b: [, '1435'.repeat(4) + '1'],
  L26c: ['545 1 545 2 354 4 234 3 3', '5213'.repeat(4) + '5'],
  L27b: ['54 32 12 124' + RUNS, '521'.repeat(17)],
  L30b: [MINUET + '21231 2' + MINUET + '23212 1', '03 2 1 2 3 5 135 15123 23 424 1 21234 35 42 215 15'],
  L31b: [
    '1 135 55 55 51 135 55 55 51 125 55 55 51 125 55 55 51 123 55 55 51 123 55 55 51 124 4 21 5 41 21 54 155 5',
    '511'.repeat(22) + '1 124' + '511'.repeat(4) + '1 1 11 1',
  ],
  L32b: ['15 45 45 45 43 23 23 232 32 124314 24 24 321123543'],
  chopinAll: [
    '15 45 45 45 43 23 23 232 32 124314 24 24 321123543 45 45 45 322543 32522351 3251324 24 21 12 12 1 55 5',
  ],
};

// f: the finger of the right hand on the top note of an event. lf: the finger of the left hand.
export function addFingers(p) {
  const [right, lefts] = FINGERS[p.id] || [];
  for (const [text, lh] of [
    [right, false],
    [lefts, true],
  ]) {
    if (!text) continue;
    const digits = [...text.replace(/\s/g, '')];
    for (const e of p.ev) {
      const own = e.n.filter(n => left(p, n) === lh);
      if (!own.length) continue;
      e[lh ? 'lf' : 'f'] = +digits.shift() || undefined;
      if (lefts) for (const n of own) n.l = lh; // now it says for sure whose note it is
    }
  }
}

// The fingers of a chord by its shape, from its lowest note up: for the right hand 1 3 5, or 1 2 5 when the wide gap is on top.
// For the left hand 5 3 1, or 5 2 1 when the wide gap is at the bottom.
// Two notes close together in the right hand have finger 5 on top, and under it the finger that is as far away as the other key.
export function chord(notes, lh) {
  const s = notes.map(n => n.step),
    [low, high] = [s[1] - s[0], s.at(-1) - s[1]];
  if (s.length === 3) return lh ? [5, low > high ? 2 : 3, 1] : [1, high > low ? 2 : 3, 5];
  if (s.length === 2 && low >= 4) return lh ? [5, 1] : [1, 5];
  if (s.length === 2 && lh) return [low === 2 ? 3 : 2, 1]; // over a low note
  if (s.length === 2) return [5 - (low || 1), 5]; // 0: a note and its sharp
  return null;
}
// Where the hands are when p begins: {hand, keys: {midi note: finger}, steps} for each hand that plays, as draw/fingering.js wants it.
// It goes on until a hand has to move. A hand whose fingers are not known is left out.
export const places = p => [true, false].flatMap(lh => place(p, lh));
// Every time one hand plays, without what the band has in a part for the other hand: i: the event, n: its notes from the lowest up, f: their fingers, or nothing when they are not known.
export const plays = (p, lh) =>
  p.ev
    .map((e, i) => ({
      e,
      i,
      n: e.n.filter(n => left(p, n) === lh && mine(p, n, p.one || 'b', e)).sort((a, b) => a.m - b.m),
    }))
    .filter(x => x.n.length)
    .map(({e, i, n}) => {
      const f = lh ? (e.lf ?? (e.lh && e.f)) : e.f;
      return {
        i,
        n,
        f: n[0].finger ? n.map(x => x.finger) : n.length > 1 ? (n[0].f ? n.map(x => x.f) : chord(n, lh)) : f && [f],
      };
    });
function place(p, lh) {
  const list = plays(p, lh);
  // the keys under the hand from event k on, and how many events that is
  const from = k => {
    let keys = {},
      i = k;
    for (; list[i]?.f; i++) {
      const {n, f} = list[i],
        all = {...keys};
      if (n.some((x, j) => (all[x.m] ??= f[j]) !== f[j])) break;
      const at = Object.keys(all).map(Number), // from the lowest key to the highest
        rises = at.every((m, j) => !j || (lh ? all[m] < all[at[j - 1]] : all[m] > all[at[j - 1]]));
      if (!rises || at.at(-1) - at[0] > 12) break;
      keys = all;
    }
    return {hand: lh ? 'left' : 'right', keys, steps: list.slice(k, i).map(x => x.n.map(y => y.m))};
  };
  const first = from(0);
  if (!first.steps.length) return [];
  if (Object.keys(first.keys).length > 1) return [first];
  // it moves at once: then where it goes next says more, when that is close by and the notes come one at a time
  for (let k = 1; k < 4 && list[k]?.n.length === 1; k++) {
    const next = from(k),
      near = Object.keys(next.keys).some(m => Math.abs(m - list[0].n[0].m) < 3);
    if (near && Object.keys(next.keys).length > 1) return [next];
  }
  return [first];
}
