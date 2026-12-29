// What comes down the road, and what the signs ask for. Nothing here touches the page.

import {note} from '../js/music.js';

const LOW = ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3'],
  HIGH = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'];
const CHORDS = {
  easy: ['C4 E4 G4', 'F4 A4 C5', 'G4 B4 D5', 'A4 C5 E5'],
  more: ['D4 F4 A4', 'E4 G4 B4', 'E4 G4 C5', 'C4 F4 A4', 'D4 G4 B4', 'G4 C5 E5'],
};
const any = list => list[Math.floor(Math.random() * list.length)];
const read = names => names.map(n => note(n));

// Beats from one obstacle to the next, and beats a minute. n: how many you have passed.
export const gap = n => (n < 4 ? 8 : n < 11 ? 6 : 4);
export const speed = (n, start) => Math.min(150, start + 3 * n);

// The next thing on the road. lane: where you are, 0 to 2. In your lane there is always something, so you always have to play.
// free: the lanes you can pass in. ramp, helmet: the free lane that has one
export function next(n, lane, bare) {
  if (n % 4 === 3)
    return {wall: true, free: [], chord: read(any(n < 8 ? CHORDS.easy : [...CHORDS.easy, ...CHORDS.more]).split(' '))};
  const others = [0, 1, 2].filter(l => l !== lane),
    free = n % 2 ? [any(others)] : others,
    treat = any(free);
  return {free, ...(bare && n > 4 ? {helmet: treat} : n % 3 === 2 ? {ramp: treat} : {})};
}

// The notes of the three signs. No two signs begin with the same letter, so your first key already tells which one you mean.
// The one you just played (last) does not come again at once. One note each, then two, then three. Later they may be in the bass clef.
export function signs(n, last) {
  const long = n < 6 ? 1 : n < 14 ? 2 : 3,
    low = n >= 9 && Math.random() < 0.4,
    row = low ? LOW : HIGH,
    starts = [];
  while (starts.length < 3) {
    const i = Math.floor(Math.random() * row.length),
      letter = row[i][0];
    if (letter !== last && !starts.some(s => row[s][0] === letter)) starts.push(i);
  }
  return starts.map(i => {
    const up = i + long > row.length ? -1 : i - long < -1 ? 1 : any([-1, 1]);
    return {low, notes: read(Array.from({length: long}, (_, k) => row[i + up * k]))};
  });
}

// Any octave counts: the staff says which letter, and a small keyboard may not have the rest.
export const same = (a, b) => (a - b) % 12 === 0;
// Is the chord down? One more key than it has is a slip, two more are an arm on the keys.
export const holds = (keys, chord) =>
  chord.every(c => keys.some(k => same(k, c.m))) && keys.filter(k => !chord.some(c => same(k, c.m))).length < 2;
