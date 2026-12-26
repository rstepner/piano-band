// First run: your piano, the name of the band, the dream.

import {$, save, src, store} from '../state.js';
import {rouse, tuneUp} from '../sound.js';
import {PIANO, esc, ic, tableau} from '../draw/art.js';
import {wholeHall} from '../draw/hall.js';
import {connect, wantMic, wire} from '../piano/input.js';
import {dream, onward} from '../play/dream.js';
import {upright} from '../scenes/set.js';
import {path} from './home.js';
import {menu} from './menu.js';

export let obK = -1;

// the band's name until you give it one
export const NIGHT = 'The Night Owls';
export const obEnd = () => {
  obK = -1;
  $('ob').hidden = true;
  $('ob').innerHTML = '';
  if (!save.ob) {
    save.ob = 1;
    store();
  }
};
export function ob(k) {
  obK = k;
  const o = $('ob');
  o.hidden = false;
  menu(false);
  tuneUp(); // the orchestra plays as soon as the dream begins
  if (k === 2 && !save.band) {
    save.band = NIGHT;
    store();
  }
  const dots = `<div class="obd">${[0, 1, 2].map(i => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</div>`,
    skip = `<button class="q obx" data-ob="skip" aria-label="Skip">${ic('next')}</button>`;
  if (k === 0)
    o.innerHTML = `<div class="obm">${PIANO}<h2>Your piano</h2><div class="obr"><button class="go" data-ob="piano" aria-label="Connect your piano">${ic(src ? 'ok' : 'play')}</button></div></div>${dots}${skip}`;
  else if (k === 1)
    o.innerHTML = `<div class="obm">${tableau(3, {ghosts: true})}<input type="text" id="obn" maxlength="24" autocomplete="off" aria-label="Band name" placeholder="${NIGHT}" value="${esc(save.band || '')}"><div class="obr"><button class="go" data-ob="name" aria-label="Next">${ic('next')}</button></div></div>${dots}${skip}`;
  else if (k === 2) {
    // the hall, and one key of the piano to press. The piano is asked for now, so that its keys start it.
    o.innerHTML = `<button class="obh" data-ob="aud" aria-label="Play the piano">${wholeHall(upright(), [0, 1, 2, 3])}<svg class="hit" viewBox="-34 -34 68 68" aria-hidden="true"><circle class="ring" r="33" fill="none" stroke="#fff6ea" stroke-width="2.500"/><circle r="27" fill="#fff6ea"/><g transform="translate(-25.500 -16.300) scale(.34)">${PIANO.replace(/<\/?svg[^>]*>/g, '').replace('<path d="M29', '<path class="hk" d="M48 35h17v40H48z" fill="#f2577f"/><path d="M29')}</g></svg></button>${skip}`;
    if (!src && !wantMic) wire();
  } else {
    obEnd();
    path();
  }
}
$('ob').onclick = async e => {
  const b = e.target.closest('[data-ob]');
  if (!b) return;
  const a = b.dataset.ob;
  if (a === 'skip') {
    rouse();
    return ob(obK + 1);
  }
  if (a === 'piano') {
    rouse();
    if (!src) {
      $('note').hidden = true;
      b.classList.add('busy');
      b.innerHTML = ic('seek');
      try {
        await connect();
      } catch (e) {}
      if (obK !== 0) return;
    }
    return ob(src ? 1 : 0);
  }
  if (a === 'name') {
    rouse();
    save.band = $('obn').value.trim().slice(0, 24) || NIGHT;
    store();
    return ob(2);
  }
  if (a === 'aud') {
    rouse();
    return dream();
  }
  if (a === 'on') return onward();
};
$('ob').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'obn') $('ob').querySelector('[data-ob=name]').click();
});
