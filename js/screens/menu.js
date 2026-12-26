// The menu behind the gear.

import {$, flow, g, save, store} from '../state.js';
import {rouse} from '../sound.js';
import {offSet} from '../play/sets.js';
import {home} from './home.js';
import {card} from './cards.js';
import {ob} from './first-run.js';

$('au').onclick = () => {
  if (g || flow.busy) return;
  rouse();
  ob(2);
};
export const names = () => {
  $('hintt').textContent = 'Names ' + save.names;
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
$('sb').onclick = () => {
  if (g || flow.busy) return;
  menu(false);
  offSet();
  card(null);
};
document.addEventListener(
  'click',
  e => {
    if (!$('menu').hidden && !e.target.closest('#menu,#gear')) menu(false);
  },
  true,
);
