// Before a gig: three tunes that suit the place (gig in content/venues.js), and you choose which to play, and in which order. A line says what kind of evening it is.
// A tap on a tune plays how it begins. One that is not chosen yet takes the place of the tune you chose first.

import {$, save, store} from '../state.js';
import {ctx, pno, rouse, vol} from '../sound.js';
import {byId, short} from '../content/pieces.js';
import {HALL, VENUE, eventOf, gigNameOf} from '../content/venues.js';
import {ic, tableau} from '../draw/art.js';
import {band} from '../draw/stage.js';
import {sheet} from '../draw/engrave.js';
import {swung} from '../play/feel.js';
import {hasSolo} from '../play/gig-solo.js';
import {refresh} from '../play/rehearsal.js';
import {openWriting} from '../play/write.js';
import {edge, win} from './edges.js';

const HEARD = 6; // seconds of a tune

// the ids of the tunes played at venue v: those of the last time there, or the first ones. The concert in the hall has no choice.
export function setOf(v) {
  const {gig: all, own} = VENUE[v],
    {set} = eventOf(v),
    had = (save.sets?.[v] || []).filter(id => all.includes(id)).slice(-set);
  return [...(v === HALL ? all.slice(0, 2) : had.length === set ? had : all.slice(0, set)), ...(own ? [own] : [])];
}

let on = null; // the screen, while it is up. go(): on to the refresher, and then the set
export const choosing = () => !!on;
export const startSet = () => on.go();

export function chooseSet(v) {
  const {gig: all, own} = VENUE[v],
    {what} = eventOf(v);
  let set = setOf(v).filter(id => id !== own);
  document.body.insertAdjacentHTML(
    'beforeend',
    `<dialog id="set" aria-label="${gigNameOf(v)}"><div class="strip">${tableau(v, [win.w, win.up ? 96 + edge.t : win.h * 0.27], band())}</div><button class="round" data-set="home" aria-label="Back">${ic('back')}</button><div class="what"><h2>${gigNameOf(v)}</h2><p>${what}</p></div><div class="cards${own ? ' four' : ''}">${all
      .map(
        id =>
          `<button data-set="${id}">${start(byId(id))}<b>${short(byId(id))}${hasSolo(byId(id), v) ? `<span class="jam" role="img" aria-label="with your own solo">${ic('tune')}</span>` : ''}</b><i></i></button>`,
      )
      .join(
        '',
      )}${own ? `<button class="mine" data-set="${own}">${start(byId(own))}<b>Your song</b><i>${set.length + 1}</i></button><button class="round pen" data-set="pen" aria-label="Change your song">${ic('pen')}</button>` : ''}</div><button class="main" data-set="go" aria-label="Play">${ic('play')}</button></dialog>`,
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
    else if (what === 'pen') {
      box.close();
      openWriting(() => chooseSet(v));
    } else if (what === own) hear(byId(own));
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
      refresh(v);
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
