// The menu behind the gear, and behind the bell all that sounds: the music, the scenes and your piano. One box with two pages.

import {$, save, store} from '../state.js';
import {ic} from '../draw/art.js';

// the signs of the buttons in index.html
for (const e of document.querySelectorAll('[data-ic]')) e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic));

export const names = () => {
  $('hintt').textContent = 'Names ' + save.names;
  $('hint').setAttribute('aria-pressed', save.names !== 'off');
  $('lane').dataset.names = save.names;
};
$('hint').onclick = () => {
  save.names = {on: 'after', after: 'off', off: 'on'}[save.names];
  store();
  names();
};
// the sounds of the scenes and of the ways from the first screen: scenes/player.js and ways.js look at save.quiet
const fx = () => $('fx').setAttribute('aria-pressed', !save.quiet);
$('fx').onclick = () => {
  save.quiet = save.quiet ? 0 : 1;
  store();
  fx();
};
fx();
// open: the button whose page is up, or false
export const menu = open => {
  for (const e of $('menu').children) e.hidden = (e.id === 'mpia') !== (open === 'bell');
  $('menu').hidden = !open;
  for (const k of ['gear', 'bell']) $(k).setAttribute('aria-expanded', open === k);
};
for (const k of ['gear', 'bell']) $(k).onclick = () => menu($(k).getAttribute('aria-expanded') !== 'true' && k);
document.addEventListener(
  'click',
  e => {
    if (!$('menu').hidden && !e.target.closest('#menu,#gear,#bell')) menu(false);
  },
  true,
);
