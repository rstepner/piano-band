// The songbook: every piece there is, in groups. A tap on one puts it under the Play button.

import {$, flow, g, save} from '../state.js';
import {LESSONS} from '../content/lessons.js';
import {GROUPS, groupOf} from '../content/songbook.js';
import {esc, ic} from '../draw/art.js';
import {learnt} from '../play/progress.js';
import {offSet} from '../play/sets.js';
import {choose, pick, ui} from './cards.js';
import {setView} from './home.js';
import {menu} from './menu.js';

let on = 0; // the group that is open

export function openBook() {
  if (g || flow.busy) return;
  menu(false);
  offSet();
  pick();
  on = Math.max(0, groupOf(save.piece));
  book();
}

const done = id => LESSONS.some(l => l.id === id && learnt(l));
const nameOf = id => GROUPS.flatMap(x => x.all).find(p => p.id === id)?.t ?? '';
export function book() {
  up();
  $('ckeys').innerHTML =
    `<div class="book"><nav>${GROUPS.map(({name, icon}, k) => `<button data-group="${k}" aria-pressed="${k === on}">${ic(icon)}<span>${name}</span></button>`).join('')}</nav>` +
    `<div class="songs">${GROUPS[on].all
      .map(({head, id, t}) =>
        head
          ? `<h3>${head}</h3>`
          : `<button data-song="${id}" aria-pressed="${id === save.piece}"><span>${esc(t)}</span>${done(id) ? ic('ok') : ''}</button>`,
      )
      .join('')}</div><h2></h2></div>`;
  title();
  $('ckeys').querySelector('.songs [aria-pressed=true]')?.scrollIntoView({block: 'center'});
}
function up() {
  setView('book');
  $('card').hidden = false;
  $('card').dataset.home = 'book';
  ui(); // the page takes its shape now, or the list could not be scrolled yet
}
const title = () => ($('ckeys').querySelector('h2').textContent = nameOf(save.piece));

$('card').addEventListener('click', e => {
  const group = e.target.closest('[data-group]'),
    song = e.target.closest('[data-song]');
  if (group) {
    on = +group.dataset.group;
    book();
  }
  if (!song) return;
  choose(song.dataset.song);
  up();
  $('ckeys')
    .querySelectorAll('[data-song]')
    .forEach(b => b.setAttribute('aria-pressed', b === song));
  title();
});
