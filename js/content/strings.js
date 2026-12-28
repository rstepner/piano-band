// The strings under a song you added. Such a song names no chords and no style, so all of it is read from its notes:
// the left hand gives the harmony, and how many notes a bar has says where the song moves and where it is still.
// Where it is still the strings hold each chord, softly. Where it moves they are louder, the upper strings bow every tap of the foot
// and the cellos every strong one. There are no drums: they suit one song and spoil the next.
// Knows nothing of sound. plan(p) reads a song once (added.js). bows(p, x) gives what is bowed on half beat x of it, or of a part of it.

const EPS = 1e-6;
const CELLOS = 43, // the lowest note of the cellos, and of the strings over them
  UPPER = 55;
const into = (m, lo) => lo + ((((m - lo) % 12) + 12) % 12); // the same note in the octave from lo up
const mean = list => list.reduce((a, b) => a + b, 0) / list.length;

// p.strings of a song: its bars, each with its chords (holds), and for each bar whether the song moves there and how much (lift, 0 to 1).
// Nothing for a song without a left hand: it keeps the band.
export function plan(p) {
  const end = p.ev.at(-1).p + p.ev.at(-1).d,
    step = p.big || 1, // beats from one tap of the foot to the next
    left = p.ev.flatMap(e => e.n.filter(n => n.lh).map(n => ({a: e.p, z: e.p + (n.len ?? e.d), m: n.m})));
  if (!left.length) return;
  const bars = [];
  for (let a = 0; a < end - EPS; a += bars.at(-1).len) {
    const len = p.meters?.findLast(m => m[0] <= bars.length)?.[2] ?? p.bar;
    bars.push({a, len, struck: 0, taps: Array.from({length: Math.max(1, Math.round(len / step))}, (_, i) => i * step)});
  }
  for (const e of p.ev) if (e.p > -EPS) bars[barAt(bars, e.p)].struck++;

  // What the left hand sounds from beat a to beat z: its lowest note, and its notes by how long they sound.
  const chord = (a, z) => {
    const on = left.filter(n => n.a < z - EPS && n.z > a + EPS);
    if (!on.length) return null;
    const w = Array(12).fill(0);
    for (const n of on) w[n.m % 12] += Math.min(n.z, z) - Math.max(n.a, a);
    const all = w.flatMap((x, pc) => (x > 0 ? [[x, pc]] : [])).sort((x, y) => y[0] - x[0]).map(([, pc]) => pc), // prettier-ignore
      low = Math.min(...on.map(n => n.m)),
      // it starts with the hand, on a half beat, when the hand comes in late
      at = on.some(n => n.a < a + EPS) ? a : Math.min(z - 0.5, Math.round(Math.min(...on.map(n => n.a)) * 2) / 2);
    return {at, len: z - at, low, all, tones: [...new Set([low % 12, ...all])].slice(0, 3)};
  };
  // A chord lasts a bar or half of one. A song that changes chord on every beat gets the heaviest notes of each half: shorter spans, if that is ever heard.
  for (const bar of bars) {
    const z = bar.a + bar.len,
      mid = bar.a + bar.len / 2,
      halves = bar.taps.length % 2 ? [chord(bar.a, z)] : [chord(bar.a, mid), chord(mid, z)];
    // the second half goes on with the chord of the first when it brings no new note: a broken chord is one chord
    if (halves[0] && halves[1]?.all.every(pc => halves[0].all.includes(pc))) halves.splice(0, 2, chord(bar.a, z));
    bar.holds = halves.filter(Boolean);
  }

  // Where does it move? Notes for each tap, evened out over five bars, against the song itself: the line is halfway between its still fifth and its busy fifth.
  // A song without such a difference is all one or the other, by 1.5 notes a tap.
  const dens = bars.map(b => b.struck / b.taps.length),
    even = dens.map((_, i) => mean(dens.slice(Math.max(0, i - 2), i + 3))),
    sorted = [...even].sort((x, y) => x - y),
    [lo, hi] = [0.2, 0.8].map(q => sorted[Math.floor(q * (sorted.length - 1))]),
    line = hi > 1.8 * lo + 0.25 ? (lo + hi) / 2 : 1.5;
  // fewer than 4 bars are no stretch of their own: they go with what came before, and a short start with what follows
  const runs = [],
    kept = [];
  for (const d of even)
    if (runs.at(-1)?.m === d > line) runs.at(-1).n++;
    else runs.push({m: d > line, n: 1});
  for (const r of runs)
    if (kept.length && (r.n < 4 || kept.at(-1).m === r.m)) kept.at(-1).n += r.n;
    else kept.push({...r});
  if (kept.length > 1 && kept[0].n < 4) kept.splice(0, 2, {m: kept[1].m, n: kept[0].n + kept[1].n});
  return {
    bars: bars.map(({a, len, taps, holds}) => ({a, len, taps, holds})),
    moving: kept.flatMap(r => Array(r.n).fill(r.m)),
    lift: even.map(d => (hi > lo + 0.1 ? Math.max(0, Math.min(1, (d - lo) / (hi - lo))) : 0.5)),
  };
}
const barAt = (bars, x) => bars.findLastIndex(b => b.a <= x + EPS);

// What the strings bow on half beat x of piece p: [[is it the cellos, the note, the beats it lasts, how loud], ...]
export function bows(p, x) {
  const {bars, moving, lift} = p.strings,
    at = x + (bars[p.from || 0]?.a || 0), // a part of the song counts from its own first bar
    b = barAt(bars, at),
    bar = bars[b];
  if (!bar || at > bar.a + bar.len - EPS) return [];
  const n = bar.taps.length,
    tap = bar.taps.findIndex(t => Math.abs(bar.a + t - at) < EPS),
    strong = tap === 0 || (n === 4 && tap === 2),
    st = bar.holds.find(h => Math.abs(h.at - at) < EPS), // the chord that starts here
    on = bar.holds.find(h => h.at < at + EPS && h.at + h.len > at + EPS), // the chord that sounds here
    up = lift[b],
    upper = (len, v) => on.tones.map(pc => [false, into(pc, UPPER), len, v]);
  if (!moving[b])
    return st ? [[true, into(st.low, CELLOS), st.len, 0.5 + 0.25 * up], ...upper(st.len, 0.18 + 0.1 * up)] : [];
  if (!on || (!st && tap < 0)) return [];
  const end = on.at + on.len,
    each = bar.len / n,
    nextTap = bar.a + (Math.floor((at - bar.a) / each + EPS) + 1) * each,
    nextStrong = n === 4 && at < bar.a + 2 * each - EPS ? bar.a + 2 * each : bar.a + bar.len;
  return [
    ...(st || strong ? [[true, into(on.low, CELLOS), Math.min(end, nextStrong) - at, 0.65 + 0.25 * up]] : []),
    ...upper((Math.min(end, nextTap) - at) * 0.85, 0.2 + 0.14 * up),
  ];
}
