// The daily rehearsal: one of the three thoughts on the first screen, for about five minutes, one part after another.
// 1 a scale or the chords of a key you know, three laps. 2 the next step of the lesson you are at. 3 a fresh reading line. 4 a tune you finished before.
// Each part is a run like any other, and counts like any other. Only its result gives way to the row of signs.

import {$, cur, flow, g, save, store, today} from '../state.js';
import {LESSONS} from '../content/lessons.js';
import {ALL, byId, kind, piece, short} from '../content/pieces.js';
import {POS, rl} from '../content/reading.js';
import {KIC, ic, ringPic, starPic, tableau} from '../draw/art.js';
import {band} from '../draw/stage.js';
import {connect} from '../piano/input.js';
import {STARS, card, meet} from '../screens/cards.js';
import {onTurn, win} from '../screens/edges.js';
import {front} from '../screens/front.js';
import {frac, start, toDo} from '../screens/home.js';
import {rouse} from '../sound.js';
import {finish, notDone} from './finish.js';
import {dueKey, levelFor} from './keys.js';
import {earn, longestAgo} from './progress.js';
import {end, gapT, play, setGapT} from './run.js';
import {count} from './score.js';
import {putUp} from './sets.js';

const LAPS = 3, // of the scale or the chords: when all are steady, their key grows
  STEPS = 3, // done before the first rehearsal
  SHOWN = 2200; // ms that the signs stay

// k: the part that is on, or comes next while the signs are up. ready: the piano is there, so the rehearsal has begun.
// day: what is kept of it, as in save.rehearsal. just: the part played just now.
// Each part has its sign, a name for a screen reader, and go() to play it. fresh(): its piece, when that is new every time. won: the stars of the step.
let now = null;

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="warm" hidden><button class="round" data-w="home" aria-label="Home">${ic('home')}</button><div class="rp"></div><div class="today" role="status"></div><button class="round skip" data-w="skip" aria-label="Skip this part">${ic('next')}</button></section>`,
);
const box = $('warm');

// What to play today: ['scale', id], ['step', lesson, step], ['line'], ['tune', id]. l: the lesson you are at, if you are at one.
// None before there is enough to play.
const tunesDone = () => ALL.filter(p => kind(p) === 'Tune' && save.fin[p.id]);
// what has to be done first: a scale or chords, a tune, and a few steps in all
export const toOpen = () => [
  !!levelFor(byId(dueKey())),
  !!tunesDone().length,
  LESSONS.reduce((n, x) => n + frac(x) * x.parts.length, 0) >= STEPS,
];
function plan(l) {
  if (!toOpen().every(Boolean)) return [];
  const k = l && toDo(l),
    scale = byId(dueKey()),
    tune = longestAgo(tunesDone().filter(p => p !== l?.parts[Math.max(0, k)]));
  const parts = [['scale', scale.id], l && ['step', l.id, k], ['line'], tune && ['tune', tune.id]].filter(Boolean);
  return parts.length < 3 ? [] : parts;
}
function partOf([what, id, k]) {
  const own = (sign, name, make, more) => ({
    sign,
    name,
    go() {
      flow.played = false;
      putUp(make());
      play();
    },
    ...more,
  });
  if (what === 'line') {
    const fresh = rl(POS.length - 1).gen; // as far as your reading has come
    return own('read', 'Reading line', fresh, {fresh});
  }
  if (what === 'step') {
    const l = LESSONS.find(l => l.id === id),
      p = l.parts[k];
    return {sign: p ? KIC[kind(p)] : 'idea', name: p ? short(p) : l.card.big, step: true, go: () => start(l, k)};
  }
  const p = byId(id);
  return what === 'scale' ? own(KIC[kind(p)], short(p), () => p, {laps: LAPS}) : own('tune', short(p), () => p);
}

// save.rehearsal: the parts of the last day you rehearsed, and which of them you played. One you left goes on where it was, all that day.
const kept = () => (save.rehearsal?.day === today() ? save.rehearsal : null);
const allDone = day => day.parts.every((_, i) => day.done[i]);
const planned = l => ({day: today(), parts: plan(l), done: []});
// for its picture on the first screen: for each part of today, is it done? Empty: there is no rehearsal yet.
export function partsDone(l) {
  const {parts, done} = kept() || planned(l);
  return parts.map((_, i) => !!done[i]);
}
// the part to play after part k
const after = k => {
  const {parts, done} = now.day,
    next = parts.findIndex((_, i) => i > k && !done[i]);
  return next < 0 ? parts.length : next;
};
// Its picture was tapped. place: the venue you rehearse at. Pressed again when all is done, it is another rehearsal, and today stays done.
export function rehearse(l, place) {
  let day = kept();
  if (!day || allDone(day)) {
    const next = planned(l);
    day = next.parts.length || !day ? next : {...day, done: []};
  }
  if (!day.parts.length) return;
  now = {day, parts: day.parts.map(partOf), k: 0, just: -1, place, ready: false};
  now.k = after(-1);
  begin();
}
async function begin() {
  flow.busy = true;
  rouse(); // sound, MIDI and the microphone can only be asked for inside the tap
  try {
    now.ready = await connect();
  } finally {
    flow.busy = false;
  }
  card();
  if (!now.ready) return; // the message about the piano is up, and Play tries again
  if (!kept()) save.rehearsal = now.day;
  store();
  signs();
}

export const rehearsing = () => !!now;
export const between = () => !!now && (!now.ready || !box.hidden);
export const freshPiece = () => now?.parts[now.k]?.fresh?.();

// ---------- between two parts ----------
function signs() {
  drawSigns();
  box.hidden = false;
  clearTimeout(gapT);
  setGapT(setTimeout(soon, SHOWN));
  meet();
}
// a road from sign to sign, coloured as far as you have come. The next one is the main button, with its ring.
function drawSigns() {
  const {parts, k, just, place, day} = now;
  box.querySelector('.today').innerHTML = parts
    .map(({sign, name, step, won}, i) => {
      const done = day.done[i],
        state = done ? 'done' : i === k ? 'now' : '',
        stars = won ? STARS.map(([icon], j) => starPic(icon, '', won[j])).join('') : '';
      return (
        `<span class="${state}${step ? ' step' : ''}${i === just ? ' fresh' : ''}" role="img" aria-label="${name}${done ? ', done' : i === k ? ', next' : ''}${won ? `, ${count(won)} of 3 stars` : ''}">` +
        `${i === k ? ringPic([false]) : ''}<i class="${i === k ? 'go' : ''}">${ic(sign)}</i><b>${name}</b>${stars ? `<em>${stars}</em>` : ''}</span>`
      );
    })
    .join('');
  box.classList.toggle('over', k === parts.length);
  if (k === parts.length)
    box
      .querySelector('.today')
      .insertAdjacentHTML('beforeend', `<span class="now">${ringPic([true])}<i class="go">${ic('ok')}</i></span>`);
  box.querySelector('.rp').innerHTML = tableau(place, [win.w, win.h * 0.51], band(), {up: k === parts.length});
  box.querySelector('.skip').hidden = k === parts.length;
}
onTurn(() => now && !box.hidden && drawSigns());
// a new member on the stage, or a phone put away: the music waits
function soon() {
  if ($('scene').hidden && $('way').hidden && !document.hidden) return goOn();
  setGapT(setTimeout(soon, 500));
}
export function goOn() {
  if (!now.ready) return begin();
  clearTimeout(gapT);
  setGapT(0);
  box.hidden = true;
  const part = now.parts[now.k];
  part ? part.go() : front();
}
function skip() {
  now.k = after(now.k);
  now.just = -1;
  now.k < now.parts.length ? signs() : front();
}
box.onclick = e => {
  const what = e.target.closest('[data-w]')?.dataset.w;
  if (what === 'home') front();
  else if (what === 'skip') skip();
  else goOn();
};

// the same next sign in the pause panel
$('pst').insertAdjacentHTML('afterend', `<button id="pnx">${ic('next')}<span>Skip</span></button>`);
$('pnx').onclick = () => {
  if (g.p.loop && g.laps.length) return finish(); // laps already played still count
  end();
  notDone();
  skip();
};

// ---------- a part comes to its end ----------
// how many laps of a scale one run has: the warm-up is over sooner
export const mostLaps = () => now?.parts[now.k]?.laps ?? 6;

// The part was played. True when it was not the step of the lesson: then it is only that piece that gets its stars.
export function counted(won) {
  if (!now) return false;
  const part = now.parts[now.k];
  now.day.done[now.k] = 1;
  store();
  if (part.step) {
    part.won = won;
    return false;
  }
  for (const l of LESSONS) {
    const k = l.parts.indexOf(cur);
    if (k >= 0 && (save.done[l.id] || save.pd[l.id]?.[k])) earn(`${l.id}.${k}`, count(won));
  }
  return true;
}
// In place of the result. False: no rehearsal is on.
export function partOver() {
  if (!now) return false;
  now.just = now.k;
  now.k = after(now.k);
  signs();
  return true;
}

// Left, or over: the lesson you are at is on the page again.
export function offRehearsal() {
  if (!now) return;
  now = null;
  clearTimeout(gapT);
  setGapT(0);
  box.hidden = true;
  putUp(piece());
}
