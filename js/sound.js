// The sound engine: drums, bass, guitar, piano and the orchestra of the dream.

import {dreaming, sleep, src} from './state.js';
import {chordOf, pc} from './music.js';
import * as rec from './samples.js';

// sound
export let ctx;
export const setCtx = x => {
  ctx = x;
};
let out;
export let vol;
let noise;
let buf = {};

// a phone lets sound start only from a tap, so every tap that leads to music does this
export const rouse = () => {
  if (src === 'mic') return;
  if (dead) {
    ctx.close().catch(() => {});
    ctx = null;
  }
  audio();
  ctx.resume().catch(() => {});
};

// After another app was in front, an iPhone may say that the sound is running while its clock stands still. The whole game goes by that clock.
// So nobody asks for ctx.state alone: moving() watches the clock from frame to frame, and nudge() waits until it moves.
let dead = false; // it says it runs, and it does not: only a new sound engine helps, made in a tap
let last = {}; // the clock as it was when it moved last, and when the page looked
// Ask it to go on without a tap: often enough. When it says it runs already, it has to stop first.
export async function nudge() {
  const it = ctx;
  try {
    if (it.state === 'running') await Promise.race([it.suspend(), sleep(300)]);
    await Promise.race([it.resume(), sleep(900)]);
  } catch (e) {}
  const from = it.currentTime;
  await sleep(300);
  if (it === ctx) dead = it.state === 'running' && it.currentTime === from;
}
const STILL = 600; // ms
export function moving() {
  const now = performance.now(),
    t = ctx.currentTime;
  if (ctx !== last.ctx || t !== last.t || now - last.seen > STILL / 2) last = {ctx, t, since: now};
  last.seen = now;
  return now - last.since < STILL;
}
export function audio() {
  if (ctx) return dreaming() && tuneUp();
  buf = {};
  dead = false;
  ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'});
  out = ctx.createDynamicsCompressor();
  out.threshold.value = -14;
  out.ratio.value = 5;
  vol = ctx.createGain();
  vol.gain.value = 0.8;
  out.connect(vol).connect(ctx.destination);
  rec.load(ctx, 'band');
  rec.load(ctx, 'piano');
  if (dreaming()) tuneUp();
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export const hz = m => 440 * 2 ** ((m - 69) / 12);
function pluckBuf(m) {
  if (buf[m]) return buf[m];
  const sr = ctx.sampleRate,
    b = ctx.createBuffer(1, (sr * 1.4) | 0, sr),
    d = b.getChannelData(0),
    N = Math.round(sr / hz(m)),
    r = new Float32Array(N);
  let l = 0;
  for (let i = 0; i < N; i++) r[i] = l = 0.5 * l + 0.5 * (Math.random() * 2 - 1);
  for (let n = 0, i = 0; n < d.length; n++) {
    d[n] = r[i];
    const j = (i + 1) % N;
    r[i] = 0.4975 * (r[i] + r[j]);
    i = j;
  }
  return (buf[m] = b);
}
function shot(b, t, vol, {type, f, q = 0.7, len}) {
  const s = ctx.createBufferSource(),
    g = ctx.createGain(),
    flt = ctx.createBiquadFilter();
  s.buffer = b;
  flt.type = type;
  flt.frequency.value = f;
  flt.Q.value = q;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(flt).connect(g).connect(out);
  s.start(t);
  s.stop(t + len + 0.02);
}
function tone(type, f0, f1, t, len, vol, cut) {
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    f = ctx.createBiquadFilter();
  o.type = type;
  f.frequency.value = cut || 8000;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.5);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(f).connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.03);
}
// The recorded band, if it is here. Not with the mic open: it would hear the band as your piano.
const real = (set = 'band') => src !== 'mic' && rec.ready(set);
export const kick = t => (real() ? rec.kick(out, t) : tone('sine', 140, 42, t, 0.28, 0.8));
export const snare = t => (real() ? rec.snare(out, t) : shot(noise, t, 0.3, {type: 'highpass', f: 2500, len: 0.15}));
export const hat = (t, v) => (real() ? rec.hat(out, t, v) : shot(noise, t, v, {type: 'highpass', f: 7500, len: 0.05}));
export const brush = (t, v, len) => shot(noise, t, v, {type: 'bandpass', f: 3600, q: 0.5, len}); // a wire brush on the snare
export const crash = t => (real() ? rec.crash(out, t) : shot(noise, t, 0.24, {type: 'highpass', f: 4500, len: 0.95}));
export const clap = (t, v, f) => shot(noise, t, v, {type: 'bandpass', f, len: 0.07}); // the hall applauds

// With the mic open the bass is a pure tone: a triangle's overtones land on the notes the mic waits for.
export const bass = (m, t, len) =>
  real()
    ? rec.bass(out, m, t, len)
    : tone(src === 'mic' ? 'sine' : 'triangle', hz(m), hz(m), t, len, 0.6, src === 'mic' ? 200 : 500);

// With the mic open the guitar only scratches, so it can't be mistaken for the piano.
// len: seconds, for a chop or a long chord
export function guitar(ch, t, len) {
  if (src === 'mic') return shot(noise, t, 0.22, {type: 'bandpass', f: 3200, q: 2, len: 0.07});
  const r = 48 + ((pc(ch) + 12) % 12),
    {mid, top} = chordOf(ch);
  [r, r + 7, r + top, r + 12 + mid].forEach((m, i) =>
    real()
      ? rec.guitar(out, m, t + i * 0.012, undefined, len)
      : shot(pluckBuf(m), t + i * 0.012, 0.2, {type: 'lowpass', f: 3000, len: len || 0.7}),
  );
}
// one string of the guitar: the band's own tune, for you to answer
export const pluck = (m, t, d) => {
  const len = Math.max(0.4, Math.min(1.3, d * 1.3));
  if (real()) rec.guitar(out, m, t, 0.49, len);
  else shot(pluckBuf(m), t, 0.4, {type: 'lowpass', f: 3000, len});
};

// the sticks that count you in, and the pulse while there is no drummer yet
export const click = (t, hi, v) => {
  shot(noise, t, v, {type: 'bandpass', f: hi ? 3400 : 2300, q: 5, len: 0.06});
  tone('triangle', hi ? 1900 : 1300, hi ? 1900 : 1300, t, 0.05, v * 0.5);
};

// the piano for the hand you leave out and for "hear it"
export const pno = (m, t, len, v) => {
  const l = Math.max(0.45, Math.min(3, len * 1.15));
  if (real('piano')) return rec.piano(out, m, t, v * 2, l * 0.9);
  tone(src === 'mic' ? 'sine' : 'triangle', hz(m), hz(m), t, l, v, 2400);
  if (src === 'mic') return;
  tone('sine', hz(m) * 2, hz(m) * 2, t, l * 0.5, v * 0.3);
  // A phone hardly sounds the lowest part of a low note. With the octave alone left it seems an octave too high; the next two parts bring it down.
  if (m < 60)
    for (const [k, x] of [
      [3, 0.4],
      [4, 0.15],
    ])
      tone('sine', hz(m) * k, hz(m) * k, t, l * 0.5, v * x);
};
// Your own key, as hard as you struck it (v, 0 to 127). It goes past the band's volume, which follows your touch by itself. Returns what lets it go.
let own; // the way out for it, one for each sound engine
export function strike(m, v) {
  if (own?.context !== ctx) {
    own = ctx.createDynamicsCompressor(); // many keys at once do not crackle
    own.threshold.value = -8;
    own.ratio.value = 8;
    own.connect(ctx.destination);
  }
  const t = ctx.currentTime,
    x = v / 127,
    hard = 0.25 + 0.95 * x ** 1.5,
    soft = ctx.createBiquadFilter(); // a soft touch is a darker sound
  soft.type = 'lowpass';
  soft.frequency.value = 1200 * 16 ** x;
  soft.connect(own);
  let s, g;
  if (rec.ready('piano')) ({s, g} = rec.piano(soft, m, t, hard));
  else {
    s = ctx.createOscillator();
    g = ctx.createGain();
    s.type = 'triangle';
    s.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(hard * 0.4, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 4);
    s.connect(g).connect(soft);
    s.start(t);
    s.stop(t + 4);
  }
  return () => {
    const now = ctx.currentTime;
    if (soft.context !== ctx) return; // that engine is gone, and the note with it
    g.gain.setTargetAtTime(0, now, 0.06);
    s.stop(now + 0.5);
  };
}
export const root = ch => {
  const m = 36 + chordOf(ch).bass;
  return m > 45 ? m - 12 : m;
};

// The orchestra of the dream, quiet under your piano. pad: a note that swells and dies. orch: what group k plays on beat b (strings, low strings, woodwind, brass with timpani).
// The recorded orchestra is large, so it is fetched only when a run needs it: call this as soon as you know.
export const tuneUp = () => {
  if (ctx && src !== 'mic') rec.load(ctx, 'orchestra');
};
function pad(type, m, t, len, v, cut) {
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    f = ctx.createBiquadFilter();
  o.type = type;
  o.frequency.value = hz(m);
  f.frequency.value = cut;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(0.14, len * 0.3));
  g.gain.setValueAtTime(v, t + len * 0.6);
  g.gain.linearRampToValueAtTime(0.0001, t + len);
  o.connect(f).connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.03);
}
export function orch(k, ch, t, per, b) {
  const r = (pc(ch) + 12) % 12,
    c = [r, r + (ch.endsWith('m') ? 3 : 4), r + 7],
    half = b % 2 === 0,
    len = Math.min(3, per * 2);
  // With the mic open only low, pure notes and breath are safe, as for the band.
  if (src === 'mic') {
    if (k % 2) {
      if (half) tone('sine', hz(root(ch)), hz(root(ch)), t, len, 0.4, 200);
    } else shot(noise, t, 0.05, {type: 'bandpass', f: k ? 5200 : 3200, q: 2, len: 0.2});
    return;
  }
  if (real('orchestra')) {
    if (k === 0) {
      if (half) c.forEach(x => rec.strings(out, x + (x < 5 ? 60 : 48), t, len, 0.38));
    } else if (k === 1) {
      if (half) rec.strings(out, root(ch) + (b ? 19 : 12), t, len, 0.77);
    } else if (k === 2) rec.flute(out, c[[0, 1, 2, 1][b % 4]] + (r > 5 ? 60 : 72), t, Math.min(1.2, per * 0.95));
    else {
      if (b === 0) [r + 48, r + 55, r + 60].forEach(m => rec.brass(out, m, t, Math.min(1.4, per * 1.2)));
      if (half) rec.timpani(out, r + (r < 3 ? 48 : 36), t, b ? 0.3 : 0.52);
    }
    return;
  }
  if (k === 0) {
    if (half) c.forEach(x => pad('sawtooth', x + (x < 5 ? 60 : 48), t, len, 0.05, 1300));
  } else if (k === 1) {
    if (half) pad('triangle', root(ch) + (b ? 19 : 12), t, len, 0.24, 700);
  } else if (k === 2)
    pad('triangle', c[[0, 1, 2, 1][b % 4]] + (r > 5 ? 60 : 72), t, Math.min(1.2, per * 0.95), 0.06, 2600);
  else {
    if (b === 0) [r + 48, r + 55, r + 60].forEach(m => pad('sawtooth', m, t, Math.min(1.4, per * 1.2), 0.045, 1000));
    if (half) tone('sine', hz(root(ch)) * 1.5, hz(root(ch)), t, 0.5, b ? 0.2 : 0.35);
  }
}
// The violins play a tune over the orchestra. Not with the mic open, which would take it for your piano.
export const violins = (m, t, len) => {
  if (real('orchestra')) rec.strings(out, m, t, len, 0.8);
  else if (src !== 'mic') pad('sawtooth', m, t, len, 0.05, 2200);
};

// The singer: a made voice, a buzz that is shaped by a mouth. ah: the mouth is open, otherwise it is a hum. The pitch shakes a little, as voices do, once the note stands.
// Not with the mic open, which would take it for your piano.
export function voice(m, t, len, v, ah) {
  if (src === 'mic') return;
  const o = ctx.createOscillator(),
    soft = ctx.createBiquadFilter(),
    mouth = ctx.createBiquadFilter(),
    g = ctx.createGain();
  o.type = 'sawtooth';
  o.frequency.value = hz(m);
  o.detune.setValueAtTime(-40, t); // it slides up into the note
  o.detune.linearRampToValueAtTime(0, t + 0.09);
  for (let k = 0, at = t + 0.3; at < t + len; k++, at += 0.09) o.detune.linearRampToValueAtTime(k % 2 ? -14 : 14, at);
  soft.frequency.value = ah ? 1150 : 520;
  mouth.type = 'peaking';
  mouth.frequency.value = ah ? 750 : 300;
  mouth.Q.value = 2;
  mouth.gain.value = 7;
  const rise = Math.min(ah ? 0.06 : 0.25, len * 0.3);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + rise);
  g.gain.setValueAtTime(v, t + len * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, t + len);
  o.connect(soft).connect(mouth).connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.03);
}
// one long note on a chord, under your tune: the note of the chord that is nearest to middle D
export function hum(ch, t, len) {
  const r = (pc(ch) + 12) % 12,
    near = [0, chordOf(ch).mid, 7].map(x => 56 + ((r + x + 4) % 12)); // each between G sharp below and G above middle C
  near.sort((a, b) => Math.abs(a - 62) - Math.abs(b - 62));
  voice(near[0], t, Math.min(3, len), 0.04);
}
