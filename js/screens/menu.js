// The menu behind the gear.

import {$, flow, g, save, store} from '../state.js';
import {offSet} from '../play/sets.js';
import {ic} from '../draw/art.js';
import {home} from './home.js';
import {openBook} from './songbook.js';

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
export const menu = open => {
  $('menu').hidden = !open;
  $('gear').setAttribute('aria-expanded', open);
};
$('gear').onclick = () => menu($('menu').hidden);
$('stats').onclick = () => {
  if (g || flow.busy) return;
  offSet(); // out of a gig, as home does
  $('res').hidden = true;
  home();
};
$('sb').onclick = openBook;
document.addEventListener(
  'click',
  e => {
    if (!$('menu').hidden && !e.target.closest('#menu,#gear')) menu(false);
  },
  true,
);
