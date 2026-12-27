// First run: your piano, then the dream.

import {$, save, src, store} from '../state.js';
import {rouse, tuneUp} from '../sound.js';
import {ic, pianoPic, tableau} from '../draw/art.js';
import {DREAM} from '../draw/places.js';
import {canKeys, connect, useKeys, useMic, wantMic, wire} from '../piano/input.js';
import {dream, onward} from '../play/dream.js';
import {onTurn, win} from './edges.js';
import {front} from './front.js';
import {menu} from './menu.js';

export const DREAMING = 1; // the number of its screen
export let obK = -1; // the screen that is up, or -1

// two octaves of a keyboard, with one key to press
const KEYS = Array.from({length: 14}, (_, i) => i);
const PRESS = `<svg class="hit" viewBox="0 0 412 142" aria-hidden="true"><rect width="412" height="142" rx="16" fill="#35102e"/>${KEYS.map(
  i =>
    `<rect class="${i === 7 ? 'hk' : ''}" x="${10 + i * 28}" y="8" width="28" height="126" rx="3" fill="#fff6ea" stroke="#35102e" stroke-width="2"/>`,
).join(
  '',
)}${KEYS.map(i => (i === 13 || [2, 6].includes(i % 7) ? '' : `<rect x="${29 + i * 28}" y="6" width="18" height="78" rx="2" fill="#35102e"/>`)).join('')}</svg>`;

// the whole concert hall of the dream. more: as scene() in draw/places.js takes it
export const dreamHall = more => tableau(DREAM, [win.w, win.h], 0, more);

export const obEnd = () => {
  obK = -1;
  $('ob').hidden = true;
  $('ob').innerHTML = '';
  if (!save.ob) {
    save.ob = 1;
    store();
  }
};
// What to do, and the ways to play: by keyboard, and by microphone. Only the microphone where the browser can't use keyboards. failed: no keyboard was found
function pianos(failed) {
  const mic = !canKeys || wantMic,
    way = (id, sign, name, main) => `<button${main ? ' class="main"' : ''} data-ob="${id}">${ic(sign)}${name}</button>`,
    line = !canKeys
      ? 'Let the microphone listen.'
      : failed
        ? 'No keyboard found. Turn it on, then try again.'
        : 'Connect a keyboard, or let the microphone listen.';
  return `<p role="status">${line}</p><div class="pianos">${canKeys ? way('piano', src && src !== 'mic' ? 'ok' : 'piano', 'Keyboard', !mic) : ''}${way('mic', 'mic', 'Microphone', mic)}</div>`;
}
export function ob(k, failed) {
  obK = k;
  const o = $('ob');
  o.hidden = false;
  menu(false);
  tuneUp(); // the orchestra plays as soon as the dream begins
  if (k === 0) {
    // the hall comes next: fetch its pictures now
    for (const [, file] of dreamHall().matchAll(/href="([^"]*)"/g)) new Image().src = file;
    o.innerHTML = `<div class="find">${pianoPic()}<h2>Your piano</h2>${pianos(failed)}</div><button class="round" data-ob="skip" aria-label="Skip">${ic('next')}</button>`;
  } else if (k === DREAMING) {
    // the hall, and one key of the piano to press. Who is new begins at lesson 1. Who comes back for the test only skips it. The piano is asked for now, so that its keys start it.
    o.innerHTML = `<button class="hall" data-ob="aud" aria-label="Play the piano">${dreamHall()}${PRESS}</button><div class="quiz"><p>Play what you can. This finds your level.</p><button data-ob="skip">${save.ob ? 'Skip' : "I'm new to piano"}</button></div>`;
    if (!src && !wantMic) wire();
  } else {
    obEnd();
    front();
  }
}
onTurn(() => obK === DREAMING && $('ob').querySelector('[data-ob=aud]') && ob(obK));

$('ob').onclick = async e => {
  const b = e.target.closest('[data-ob]');
  if (!b) return;
  const a = b.dataset.ob;
  if (a === 'skip') {
    rouse();
    return ob(obK + 1);
  }
  if (a === 'piano' || a === 'mic') {
    rouse();
    const mic = a === 'mic';
    if (!src || mic !== (src === 'mic')) {
      $('note').hidden = true;
      b.classList.add('busy');
      b.querySelector('.ic').outerHTML = ic('seek');
      try {
        if (mic) useMic();
        await (mic ? connect() : useKeys());
      } catch (e) {}
      if (obK !== 0) return;
    }
    return ob(src ? DREAMING : 0, !mic);
  }
  if (a === 'aud') {
    rouse();
    return dream();
  }
  if (a === 'on') return onward();
};
