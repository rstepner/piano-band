// The menu behind the sign with the two sliders (#bell): all that sounds, which is the music, the scenes and your piano.

import {$, save, store} from '../state.js';
import {ic} from '../draw/art.js';
import {checkDelay} from '../piano/delay.js';

// the signs of the buttons in index.html
for (const e of document.querySelectorAll('[data-ic]')) e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic));

// the sounds of the scenes and of the ways from the first screen: scenes/player.js and ways.js look at save.quiet
const fx = () => $('fx').setAttribute('aria-pressed', !save.quiet);
$('fx').onclick = () => {
  save.quiet = save.quiet ? 0 : 1;
  store();
  fx();
};
fx();
export const menu = open => {
  $('menu').hidden = !open;
  $('bell').setAttribute('aria-expanded', open);
};
$('bell').onclick = () => menu($('menu').hidden);
$('delay').onclick = () => {
  menu(false);
  checkDelay();
};
document.addEventListener(
  'click',
  e => {
    if (!$('menu').hidden && !e.target.closest('#menu,#bell')) menu(false);
  },
  true,
);
