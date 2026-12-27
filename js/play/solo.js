// The solo of a scale: at the top of its ladder, and at the latest after the last round, however that went. You trade bars with the guitarist: hear a short lick in this scale, copy it, make up bars of your own,
// and then the guitarist answers with what you played last. It grows with the level of the key.

import {$, g, src} from '../state.js';
import {layout} from '../music.js';
import {crash, ctx, pluck} from '../sound.js';
import {SOLOIST} from '../draw/people.js';
import {draw, evs, mark} from '../draw/sheet.js';
import {band, dance, say, show, spot} from '../draw/stage.js';
import {swung} from './feel.js';
import {finish, fromTop} from './finish.js';
import {soloLast} from './rehearsal.js';
import {backing, shift} from './run.js';
import {soloNote} from './tape.js';

// One letter for each bar. c: the lick. y: you copy it. s: your own. a: the answer.
// Without a guitarist, all four bars are yours.
const PLANS = ['cysa', 'cycysssa', 'cycysssssssa'];
const plan = () => (band() < SOLOIST ? 'ssss' : PLANS[g.level > 4 ? 2 : g.level > 2 ? 1 : 0]);

// The rhythms of a lick in beats, from easy to hard. Each one you copy brings a harder one, and the level of the key does too.
const RHYTHMS = [
  ['1 1 2', '2 1 1', '1 1 1 1'],
  ['1 .5 .5 2', '.5 .5 1 2', '1 1 .5 .5 1'],
  ['.5 .5 .5 .5 2', '1.5 .5 2', '.5 .5 1 .5 .5 1'],
];
const pick = list => list[Math.floor(Math.random() * list.length)];

// A bar of music that stays under one hand: five notes of the scale next to each other, in small steps, to a note of the first chord.
function lick() {
  const {k, side} = g.p,
    hard = Math.min(2, (g.level > 2 ? 1 : 0) + g.solo.copied),
    up = g.ev.slice(0, 8).map(e => e.n.at(-1)), // the right hand's notes, or the only ones
    low = pick([0, 3]), // the hand lies on notes 1 to 5 of the scale, or on 4 to 8
    beats = pick(RHYTHMS[hard]).split(' ').map(Number);
  let at = pick([0, 2, 4]);
  const ev = beats.map((d, i) => {
    if (i) at += pick([-2, -1, -1, 1, 1, 2].filter(s => at + s >= 0 && at + s <= 4));
    if (i === beats.length - 1) at = low ? pick([1, 4]) : pick([0, 2, 4]);
    return {n: [up[low + at]], d, lh: side === 'l'};
  });
  const p = {id: 'lick', t: '', k, side: side === 'l' ? 'l' : 'r', bar: 4, q: 1, pick: 0, bpm: g.p.bpm, h: g.p.h, ev};
  layout(p);
  return p;
}

// EARLY: when the band leads, a key in this last part of a beat is the first note of the next lap, a little early.
const EARLY = 0.4;
// Is there one still to come in this run? Not with the microphone, which would hear the band.
export const soloComes = () => !!g.o.scale && !!g.p.solo && !g.soloed && src !== 'mic' && soloLast();
// last: the run is over after it
export function solo(last = false) {
  fromTop();
  const bars = plan(),
    t0 = g.lead ? g.t0 : g.last + g.ev[g.ev.length - 1].d * g.per;
  if (g.lead) {
    g.t0 += bars.length * 4 * g.per;
    g.nx = 0;
    g.from = 0;
    g.c0 = -4;
  }
  g.solo = {
    t0,
    bars,
    last,
    bar: -1, // the one that is on
    next: 0, // the next half beat to sound
    hits: 0, // notes of the scale you played
    pcs: new Set(g.ev.map(e => e.n[0].m % 12)),
    lick: null, // the one to copy
    had: false, // you copied it
    copied: 0, // how many you did
    got: 0, // how many of its notes you have, in order
    off: 0, // keys that were not next in it
    page: null, // the music on the page, when it is not the scale
    mine: false, // you played something the guitarist can answer
  };
  g.soloed = true;
  if (g.n < band()) {
    g.n = band();
    show(g.n);
  }
  crash(t0);
  say(
    'Your solo',
    bars[0] === 'c'
      ? 'The guitarist plays a bar. Copy it, then play your own from the notes of this scale.'
      : `${bars.length} bars. Play any notes of this scale, in any order.${last ? '' : ' Then the scale comes back.'}`,
  );
}

const beatNow = () => (ctx.currentTime - g.solo.t0) / g.per;
// the bar you are in: 'c', 'y', 's' or 'a'
export const barOf = beat => g.solo.bars[Math.max(0, Math.min(g.solo.bars.length - 1, Math.floor(beat / 4)))];
export const chords = x => !g.solo || 'ys'.includes(barOf(x)); // the guitarist plays the chords, but not while a lick is on

export function soloTick() {
  const s = g.solo,
    end = s.bars.length * 4,
    beat = beatNow(),
    bar = Math.min(s.bars.length - 1, Math.floor(beat / 4));
  for (; s.next < end && s.t0 + s.next * g.per < ctx.currentTime + 0.15; s.next += 0.5) {
    const T = s.t0 + swung(g.p, s.next) * g.per,
      what = barOf(s.next);
    if (s.next % 4 === 0 && what === 'c') {
      if (!s.lick || s.had) s.lick = lick(); // the same one again, until you have it
      s.had = false;
      s.got = s.off = 0;
      play(s.lick.ev, T);
    }
    if (s.next % 4 === 0 && what === 'a' && !s.mine && s.lick) play(s.lick.ev, T);
    backing({p: s.next, d: 0.5}, T, true);
  }
  dance(Math.max(0, beat), g.n);
  if (beat < 0) return; // the last note of the lap still sounds
  if (bar !== s.bar) turn(bar);
  if (s.bars[bar] === 'c') {
    const x = beat - bar * 4,
      E = evs();
    s.lick.ev.forEach((e, i) => E[i].setAttribute('class', e.p <= x && x < e.p + e.d ? 'ev now' : 'ev')); // the note you hear
  }
  if (beat >= end - (g.lead && !s.last ? EARLY : 0)) soloEnd(ctx.currentTime);
}
const theirs = (m, T, len) => {
  pluck(m, T, len);
  soloNote(m, T, len, 90, true);
};
const play = (ev, T) => ev.forEach(e => theirs(e.n[0].m, T + swung(g.p, e.p) * g.per, e.d * g.per));

// A new bar: the light goes to whose it is, and the music to what there is to read. In the last bar that is the scale, which comes next.
function turn(bar) {
  const s = g.solo,
    now = s.bars[bar],
    was = s.bars[s.bar];
  s.bar = bar;
  light(now);
  s.page = 'cy'.includes(now) ? s.lick : null;
  if (now === 'c') draw(s.page, true);
  if (now === 'y') evs().forEach(e => e.classList.remove('now'));
  if (was === 'y' && !s.page) draw(g.p, true);
  if (bar === s.bars.length - 1 && !s.last) say('Last solo bar', 'Then start the scale again from its first note.');
}
function light(now) {
  const hers = now === 'c' || now === 'a';
  $('stage').classList.toggle('call', hers);
  $('stage').classList.toggle('jam', !!now && !hers);
  spot(-1);
  if (hers) spot(SOLOIST - 1);
}

// Any note of the scale counts. false: this key is not part of the solo any more
export function soloKey(m) {
  const x = m - (shift || 0),
    s = g.solo,
    beat = beatNow();
  if (!s.last && beat >= s.bars.length * 4 - (g.lead ? EARLY : 1) && g.ev[0].n.some(n => n.m === x)) {
    soloEnd(ctx.currentTime); // the scale started a touch early: take it
    return false;
  }
  if (s.pcs.has(((x % 12) + 12) % 12)) {
    s.hits++;
    answer(x, beat);
  }
  if (barOf(beat + 0.4) === 'y') copy(x);
  return true;
}
// The next note of the lick, in any octave. The rhythm is up to your ear.
function copy(x) {
  const s = g.solo,
    {ev} = s.lick;
  if (s.got === ev.length) return;
  if ((ev[s.got].n[0].m - x) % 12) return void s.off++;
  evs()[s.got++].setAttribute('class', 'ev hit');
  if (s.got < ev.length || s.off > 1) return;
  s.had = true;
  s.copied++;
}
// What you play in the bar before the answer comes back a bar later, on the half beats.
function answer(x, beat) {
  const s = g.solo,
    q = Math.round(beat * 2) / 2;
  if (barOf(q) !== 's' || s.bars[Math.floor(q / 4) + 1] !== 'a') return;
  s.mine = true;
  theirs(x, s.t0 + swung(g.p, q + 4) * g.per, g.per / 2);
}

export function soloEnd(t) {
  const {hits: n, last} = g.solo;
  light();
  if (last) return finish();
  g.solo = null;
  g.grid = -99;
  g.last = t;
  if (!g.lead) mark();
  say(`Lap ${g.laps.length + 1}`, `${n} note${n === 1 ? '' : 's'} in your solo. Now the scale again.`);
}
