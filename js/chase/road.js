// The numbers of the chase: how far apart things come, how fast it goes, and when a key is right. Nothing here touches the page.

// Beats from one obstacle to the next, and beats a minute. level: how far the run has got faster (run.level), start: the speed at the start.
// calm: a run with scales and chords in it gets faster more slowly, and never as fast: they have to stay even.
const SHORT = 11; // from this level on the way is as short as it gets
const fastest = calm => (calm ? [120, 2] : [150, 3]); // beats a minute at most, and how many more for each level
export const gap = level => (level < 4 ? 8 : level < SHORT ? 6 : 4);
export function speed(level, start, calm) {
  const [most, more] = fastest(calm);
  return Math.min(most, start + more * level);
}
// The level after an obstacle. It goes up by two after two clean ones in a row (row: how many there are), and a hit takes three off.
// It stops where nothing gets faster any more, or a hit after a long clean run would change nothing.
const ROW = 2,
  HIT = 3;
export function follow({level, row, start}, {clean, hit}, calm) {
  const [most, more] = fastest(calm),
    top = Math.max(SHORT, Math.ceil((most - start) / more));
  if (hit) return {level: Math.max(0, level - HIT), row: 0};
  if (!clean) return {level, row: 0};
  return row + 1 < ROW ? {level, row: row + 1} : {level: Math.min(top, level + ROW), row: 0};
}

// Seconds to read a sign with so many notes. look: how long you take to find a note, and LOOK is that before you are known (save.chase.look, reading.js).
export const LOOK = 1.6;
export const reading = (notes, look = LOOK) => look * 1.5 + (notes - 1) * 0.5;

// Any octave counts: the staff says which letter, and a small keyboard may not have the rest.
export const same = (a, b) => (a - b) % 12 === 0;
// Is the chord down? One more key than it has is a slip, two more are an arm on the keys.
export const holds = (keys, chord) =>
  chord.every(c => keys.some(k => same(k, c.m))) && keys.filter(k => !chord.some(c => same(k, c.m))).length < 2;

// chance that comes out the same again with the same seed, a whole number
export const seeded = seed => () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// one of them, by the chance of the run
export const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];
