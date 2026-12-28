// Recordings of a real band (drums, a double bass, a strumstick) and of an orchestra. Until a set is all here, or if it can't be had, sound.js makes its sounds itself.

// A number in a name is the note that was recorded; the notes between are that one played a little faster or slower.
// Halfway between two, the one listed first is used.
const BASS = [41, 38, 34, 45];
const GUITAR = [50, 55, 59, 62, 64, 67, 71, 74];
const STRINGS = [46, 48, 51, 54, 57, 60, 63, 66, 69, 72, 76, 79];
const SOLO = {
  flute: [60, 63, 66, 69, 72, 75, 78, 81],
  violin: [68, 72, 76, 80, 84],
  cello: [47, 50, 53, 57, 60, 64, 71], // a group of them
  sax: [56, 60, 64, 68, 72],
};
const BRASS = [48, 51, 54, 57, 60, 63, 66, 69];
const TIMPANI = [36, 41, 45];
const PIANO = Array.from({length: 27}, (_, k) => 27 + 3 * k);
const files = (name, notes) => notes.map(m => `${name}-${m}`);
export const SETS = {
  piano: files('piano', PIANO),
  band: ['kick', 'snare', 'hat', 'crash', ...files('bass', BASS), ...files('guitar', GUITAR)],
  // the soloist of your band. The flute is in the orchestra too
  ...Object.fromEntries(Object.entries(SOLO).map(([k, notes]) => [k, files(k, notes)])),
  orchestra: [...files('strings', STRINGS), ...files('brass', BRASS), ...files('timpani', TIMPANI), 'claps'],
};
const sounds = {}; // name -> sound
const starts = {}; // name -> seconds of silence before it. Some browsers put a little there, and your own key has to sound at once
const loading = {};
const done = {};
export const ready = set => !!done[set];
export function load(ctx, set) {
  loading[set] ??= Promise.all(
    SETS[set].map(async f => {
      const r = await fetch(new URL(`../sounds/${f}.mp3`, import.meta.url));
      if (!r.ok) throw new Error(`${f}: ${r.status}`);
      sounds[f] = await ctx.decodeAudioData(await r.arrayBuffer());
      if (set === 'piano') {
        const at = sounds[f].getChannelData(0).findIndex(x => Math.abs(x) > 0.01);
        starts[f] = Math.max(0, at / sounds[f].sampleRate - 0.001);
      }
    }),
  )
    .then(() => {
      done[set] = true;
    })
    .catch(() => {
      loading[set] = null; // try again the next time the sound starts
    });
}

// len: how long it is held; without it, it rings out. rise: how long it takes to swell. fade: how long it takes to die away. from: where in the recording it begins.
function play(out, name, t, v, {rate = 1, len = 0, rise = 0, fade = 0.09, from = starts[name] || 0} = {}) {
  const c = out.context,
    s = c.createBufferSource(),
    g = c.createGain();
  s.buffer = sounds[name];
  s.playbackRate.value = rate;
  g.gain.setValueAtTime(rise ? 0 : v, t);
  if (rise) g.gain.linearRampToValueAtTime(v, t + rise);
  s.connect(g).connect(out);
  s.start(t, from);
  if (!len) return {s, g};
  g.gain.setValueAtTime(v, t + len);
  g.gain.linearRampToValueAtTime(0, t + len + fade);
  s.stop(t + len + fade);
}
const tuned = (out, name, notes, m, t, v, how) => {
  const n = notes.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
  return play(out, `${name}-${n}`, t, v, {rate: 2 ** ((m - n) / 12), ...how});
};

// The levels put each recording as loud as the made sound it stands in for.
export const kick = (out, t, v = 0.71) => play(out, 'kick', t, v);
export const snare = (out, t, v = 0.26) => play(out, 'snare', t, v);
export const hat = (out, t, v) => play(out, 'hat', t, v * 1.64);
export const crash = (out, t) => play(out, 'crash', t, 0.38);
export const bass = (out, m, t, len, v = 1.58) => tuned(out, 'bass', BASS, m, t, v, {len: len * 0.92});
export const guitar = (out, m, t, v = 0.245, len = 0.63) => tuned(out, 'guitar', GUITAR, m, t, v, {len});

// The orchestra, with the balance of the clip Rob chose, not that of the made one.
const held = len => ({len: Math.max(0.06, len * 0.93), rise: 0.05, fade: 0.24});
export const strings = (out, m, t, len, v) => tuned(out, 'strings', STRINGS, m, t, v, held(len));
export const soloist = (out, name, m, t, len, v) =>
  tuned(out, name, SOLO[name], m, t, v, name === 'cello' ? {len, rise: 0.09, fade: 0.3} : held(len)); // cellos are bowed more softly
export const flute = (out, ...how) => soloist(out, 'flute', ...how);
export const brass = (out, m, t, len) => tuned(out, 'brass', BRASS, m, t, 0.37, held(len));
export const timpani = (out, m, t, v) => tuned(out, 'timpani', TIMPANI, m, t, v);

// Half a second of the hall that claps, out of 5 seconds. The next half goes on where this one fades, so together they are one long applause.
export const claps = (out, t, v) => play(out, 'claps', t, v, {len: 0.5, rise: 0.25, fade: 0.25, from: t % 4});

// The piano. Without len it rings until its string is still, or until whoever struck it ends it.
export const piano = (out, m, t, v, len) => tuned(out, 'piano', PIANO, m, t, v, {len, fade: 0.18});
