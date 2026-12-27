// The menu behind the gear.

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
const pianoPage = open => {
  for (const e of $('menu').children) e.hidden = (e.id === 'mpia') !== open;
};
$('pia').onclick = () => pianoPage(true);
$('pback').onclick = () => pianoPage(false);
export const menu = open => {
  pianoPage(false);
  $('menu').hidden = !open;
  $('gear').setAttribute('aria-expanded', open);
};
$('gear').onclick = () => menu($('menu').hidden);
document.addEventListener(
  'click',
  e => {
    if (!$('menu').hidden && !e.target.closest('#menu,#gear')) menu(false);
  },
  true,
);
