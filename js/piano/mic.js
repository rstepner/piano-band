// Hearing one expected note with the microphone.

import {g} from '../state.js';
import {top} from '../music.js';
import {ctx, hz} from '../sound.js';
import {an, chip, td} from './input.js';
import {hit, lastName} from '../play/run.js';

// hearing one expected note
// Low notes are followed by their second harmonic, which phone mics hear far better.
export const win = {};
export const heardHz = m => hz(m) * (m < 55 ? 2 : 1);
export const winLen = m => Math.min(8192, Math.round((2.2 * ctx.sampleRate) / (heardHz(m) * 0.0595)));
export function amp(m) {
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
export const near = m => [m - 1, m, m + 1];
export let cand = [];
export let loud = 0;
export const setLoud = x => {
  loud = x;
};
export let floor = 1e-4;
export const setFloor = x => {
  floor = x;
};
export const settle = m => winLen(m) / ctx.sampleRate + 0.02;
export const HAR = new Set([0, 12, 19, 24, 28, 31, 36, 7, -12]);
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
export function hearMic() {
  an.getFloatTimeDomainData(td);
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
      fl = Math.max(floor * 3, loud * 0.07);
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
export let meterAt = 0;
export function meter() {
  if (performance.now() - meterAt < 120) return;
  meterAt = performance.now();
  let e = 0;
  for (let i = td.length - 2048; i < td.length; i++) e += td[i] ** 2;
  const db = 10 * Math.log10(e / 2048 + 1e-10),
    n = Math.max(0, Math.min(5, Math.round((db + 62) / 8)));
  chip('Mic ' + '●'.repeat(n) + '○'.repeat(5 - n) + (lastName ? '  heard ' + lastName : ''));
}
