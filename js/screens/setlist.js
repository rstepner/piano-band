// Before a gig: three tunes that suit the place (gig in content/venues.js), and you choose which two to play, and in which order.
// A tap on a tune plays how it begins. One that is not chosen yet takes the place of the tune you chose first.

import {$, save, store} from '../state.js';
import {ctx, pno, rouse, vol} from '../sound.js';
import {byId, short} from '../content/pieces.js';
import {HALL, VENUE} from '../content/venues.js';
import {ic, tableau} from '../draw/art.js';
import {band} from '../draw/stage.js';
import {sheet} from '../draw/engrave.js';
import {swung} from '../play/feel.js';
import {play} from '../play/run.js';
import {gig} from '../play/sets.js';
import {edge, win} from './edges.js';

const SET = 2, // tunes in a gig
  HEARD = 6; // seconds of a tune

// the ids of the tunes played at venue v: those of the last time there, or the first ones. The concert in the hall has no choice.
export function setOf(v) {
  const {gig: all} = VENUE[v],
    had = (save.sets?.[v] || []).filter(id => all.includes(id));
  return v === HALL ? all : had.length === SET ? had : all.slice(0, SET);
}

let on = null; // the screen, while it is up. go(): plays the set
export const choosing = () => !!on;
export const startSet = () => on.go();

export function chooseSet(v) {
  const {gig: all, name, gigName = `${name} gig`} = VENUE[v];
  let set = setOf(v);
  document.body.insertAdjacentHTML(
    'beforeend',
    `<dialog id="set" aria-label="${gigName}: choose ${SET} tunes"><div class="strip">${tableau(v, [win.w, win.up ? 96 + edge.t : win.h * 0.27], band())}</div><button class="round" data-set="home" aria-label="Back">${ic('back')}</button><div class="cards">${all
      .map(id => `<button data-set="${id}">${start(byId(id))}<b>${short(byId(id))}</b><i></i></button>`)
      .join('')}</div><button class="main" data-set="go" aria-label="Play">${ic('play')}</button></dialog>`,
  );
  const box = $('set');
  const mark = () =>
    all.forEach(id => {
      const k = set.indexOf(id),
        b = box.querySelector(`[data-set="${id}"]`);
      b.setAttribute('aria-pressed', k >= 0);
      b.querySelector('i').textContent = k < 0 ? '' : k + 1;
    });
  mark();
  box.onclick = e => {
    const what = e.target.closest('[data-set]')?.dataset.set;
    if (what === 'home') box.close();
    else if (what === 'go') on.go();
    else if (what) {
      if (!set.includes(what)) set = [...set.slice(1), what];
      mark();
      hear(byId(what));
    }
  };
  box.onclose = () => {
    on = null;
    hush();
    box.remove();
  };
  on = {
    go() {
      (save.sets ||= {})[v] = set;
      store();
      box.close();
      box.onclose(); // the event comes later
      gig(v);
      play();
    },
  };
  box.showModal();
  box.querySelector('.main').focus();
}

// the first bars of its page, as a picture: as many as stand in the box
function start(p) {
  const wide = win.up ? 640 : 300, // the cards are wide and low when the screen is held upright
    {svg, rows} = sheet(p, {width: wide + 20, height: 200, names: false});
  return `<svg viewBox="0 ${rows[0].y} ${wide} ${rows[0].high}" preserveAspectRatio="xMinYMid ${win.up ? 'meet' : 'slice'}" aria-hidden="true">${svg}</svg>`;
}

// Its first bars, at its own speed. The notes are given out one by one, so that it can stop at once.
let timer = 0;
function hush() {
  clearInterval(timer);
}
function hear(p) {
  hush();
  rouse();
  if (!ctx) return; // the microphone is on, and the sound is not awake yet
  vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
  const per = 60 / p.bpm,
    from = swung(p, p.ev[0].p),
    t0 = ctx.currentTime + 0.15;
  let i = 0;
  timer = setInterval(() => {
    for (let e; (e = p.ev[i]); i++) {
      const at = (swung(p, e.p) - from) * per;
      if (at > HEARD) return hush();
      if (t0 + at > ctx.currentTime + 0.06) return;
      for (const n of e.n) pno(n.m, t0 + at, (n.len ?? e.d) * per, 0.3);
    }
    hush();
  }, 25);
}
