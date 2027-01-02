// Hearing one expected note with the microphone.

import {g, sleep, src} from '../state.js';
import {top} from '../music.js';
import {ctx, hz} from '../sound.js';

let analyser;
let td; // the last moment of sound, as samples
export function listenTo(stream) {
  analyser = ctx.createAnalyser();
  analyser.fftSize = 16384;
  analyser.smoothingTimeConstant = 0;
  td = new Float32Array(16384);
  ctx.createMediaStreamSource(stream).connect(analyser);
}

// how loud note m is
// Low notes are followed by their second harmonic, which phone mics hear far better.
const win = {};
const heardHz = m => hz(m) * (m < 55 ? 2 : 1);
const winLen = m => Math.min(8192, Math.round((2.2 * ctx.sampleRate) / (heardHz(m) * 0.0595)));
function amp(m) {
  const f = heardHz(m),
    sr = ctx.sampleRate,
    L = winLen(m);
  const w = (win[L] = win[L] || Float32Array.from({length: L}, (_, i) => (1 - Math.cos((2 * Math.PI * i) / L)) / L));
  const o = td.length - L,
    cr = Math.cos((2 * Math.PI * f) / sr),
    ci = Math.sin((2 * Math.PI * f) / sr);
  let c = 1,
    s = 0,
    re = 0,
    im = 0;
  for (let i = 0; i < L; i++) {
    const v = td[o + i] * w[i];
    re += v * c;
    im += v * s;
    const n = c * cr - s * ci;
    s = s * cr + c * ci;
    c = n;
  }
  return Math.hypot(re, im);
}
const near = m => [m - 1, m, m + 1];

let loud = 0; // how loud your notes are, 0 until the first one
let floor = 1e-4; // how loud the room is, at the place of one note
let room = 0; // and all of it together
const least = () => Math.max(floor * 3, loud * 0.07); // a note has to be so loud to be heard
export async function roomNoise() {
  let f = 0,
    all = 0;
  for (let i = 0; i < 6 && src === 'mic'; i++) {
    analyser.getFloatTimeDomainData(td);
    all = Math.max(all, power());
    for (let m = 57; m < 82; m += 5) f = Math.max(f, amp(m));
    await sleep(50);
  }
  floor = Math.max(4e-5, Math.min(f, 0.003));
  room = Math.min(all, 0.01); // you may have played in that moment
  loud = 0;
}

// The notes to listen for: the next one and up to two after it. k: the event. ref: how loud it was before you played. open: when to start listening. run: frames heard in a row, since at.
let cand = [];
const settle = m => winLen(m) / ctx.sampleRate + 0.02;
const HAR = new Set([0, 12, 19, 24, 28, 31, 36, 7, -12]);
export function aim(k, wrap) {
  const t = ctx.currentTime,
    N = g.ev.length,
    prev = [k - 1, k - 2, k - 3]
      .map(i => (wrap ? (i + N) % N : i))
      .filter(i => i >= 0)
      .flatMap(i => g.ev[i].n.map(n => n.m));
  cand = [];
  for (let i = k; i < Math.min(k + 3, g.ev.length); i++) {
    const m = top(g.ev[i]).m;
    if (cand.some(c => Math.abs(c.m - m) % 12 === 0)) break;
    // a partial of a note still sounding must not count as the next note
    const rel = i > k || prev.some(p => HAR.has(m - p));
    cand.push({k: i, m, ref: null, open: t + (rel ? settle(m) : 0.015), run: 0});
  }
}
// hit(k, t): event k was heard at time t
export function hearMic(hit) {
  analyser.getFloatTimeDomainData(td);
  const t = ctx.currentTime;
  let ahead = null;
  for (const c of cand) {
    const A = near(c.m).map(amp);
    if (!c.ref || t < c.open) {
      c.ref = A;
      c.run = 0;
      continue;
    }
    const d = A.map((a, i) => a - c.ref[i]),
      fl = least();
    const ok = d[1] > fl && A[1] > c.ref[1] * 1.6 && d[1] > 1.25 * Math.max(d[0], d[2]);
    c.ref = c.ref.map((r, i) => Math.min(r * 1.0015, A[i]));
    c.run = ok ? c.run + 1 : 0;
    if (c.run === 1) c.at = t;
    if (c.run >= 2) {
      if (c === cand[0]) {
        loud = loud ? loud * 0.8 + A[1] * 0.2 : A[1];
        return hit(c.k, c.at - settle(c.m) * 0.35);
      }
      ahead = ahead || c;
    }
  }
  // you moved on and one note was not heard: follow you instead of getting stuck
  if (ahead && t - ahead.at > 0.11) hit(ahead.k, ahead.at - 0.05);
}

// how loud it is now, all sounds together
function power() {
  let e = 0;
  for (let i = td.length - 2048; i < td.length; i++) e += td[i] ** 2;
  return Math.sqrt(e / 2048);
}
// the same from 0 to 1, for the eye
export const level = () => Math.max(0, Math.min(1, (20 * Math.log10(power() + 1e-5) + 62) / 40));
// Is it louder than the room, and as loud as a note has to be? amp() gives half the height of a wave, and power() 0.7 of it.
export const arrives = () => power() > Math.max(room * 1.6, least() * Math.SQRT2);
// what the pause panel says about the microphone: how loud it is now, and the last note it heard
export function micLevel() {
  const n = Math.round(5 * level());
  return 'Mic ' + '●'.repeat(n) + '○'.repeat(5 - n) + (g.lastName ? '  heard ' + g.lastName : '');
}
