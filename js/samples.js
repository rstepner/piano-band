// Recordings of a real band: drums, a double bass and a strumstick. Until they are all here, or if they can't be had, sound.js makes the sounds itself.

// A number in a name is the note that was recorded; the notes between are that one played a little faster or slower.
// Halfway between two, the one listed first is used.
const BASS = [41, 38, 34, 45];
const GUITAR = [50, 55, 59, 62, 64, 67, 71, 74];
export const FILES = [
  'kick',
  'snare-1',
  'snare-2',
  'hat-1',
  'hat-2',
  'crash',
  ...BASS.map(m => `bass-${m}`),
  ...GUITAR.map(m => `guitar-${m}`),
];
let band; // name -> sound, once all are in
let loading;
export const ready = () => !!band;
export function load(ctx) {
  loading ??= Promise.all(
    FILES.map(async f => {
      const r = await fetch(new URL(`../sounds/${f}.mp3`, import.meta.url));
      if (!r.ok) throw new Error(`${f}: ${r.status}`);
      return [f, await ctx.decodeAudioData(await r.arrayBuffer())];
    }),
  )
    .then(all => {
      band = Object.fromEntries(all);
    })
    .catch(() => {
      loading = null; // try again the next time the sound starts
    });
}

function play(out, name, t, v, rate = 1, len) {
  const c = out.context,
    s = c.createBufferSource(),
    g = c.createGain();
  s.buffer = band[name];
  s.playbackRate.value = rate;
  g.gain.setValueAtTime(v, t);
  s.connect(g).connect(out);
  s.start(t);
  if (!len) return;
  g.gain.setValueAtTime(v, t + len);
  g.gain.linearRampToValueAtTime(0, t + len + 0.09);
  s.stop(t + len + 0.09);
}
const tuned = (out, name, notes, m, t, v, len) => {
  const n = notes.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
  play(out, `${name}-${n}`, t, v, 2 ** ((m - n) / 12), len);
};
// two recordings in turn, so that a repeated hit does not sound like a machine
const last = {};
const turn = name => `${name}-${(last[name] = last[name] === 1 ? 2 : 1)}`;

// The levels put each recording as loud as the made sound it stands in for.
export const kick = (out, t) => play(out, 'kick', t, 1.29);
export const snare = (out, t) => play(out, turn('snare'), t, 0.47);
export const hat = (out, t, v) => play(out, turn('hat'), t, v * 1.06);
export const crash = (out, t) => play(out, 'crash', t, 2.09);
export const bass = (out, m, t, len) => tuned(out, 'bass', BASS, m, t, 1.58, len * 0.92);
export const guitar = (out, m, t) => tuned(out, 'guitar', GUITAR, m, t, 0.22, 0.63);
