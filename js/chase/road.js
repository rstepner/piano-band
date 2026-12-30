// The numbers of the chase: how far apart things come, how fast it goes, and when a key is right. Nothing here touches the page.

// Beats from one obstacle to the next, and beats a minute. n: how many have come, start: the speed at the start.
// calm: a run with scales and chords in it gets faster more slowly, and never as fast: they have to stay even.
export const gap = n => (n < 4 ? 8 : n < 11 ? 6 : 4);
export const speed = (n, start, calm) => (calm ? Math.min(120, start + 2 * n) : Math.min(150, start + 3 * n));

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
