// The page over the stage: which one is up, how one opens, and how all of them go when you play. Also the round Play and Again buttons.

import {$, flow} from '../state.js';
import {lesson} from '../content/lessons.js';
import {stepsDone} from '../play/progress.js';
import {ic, ringPic} from '../draw/art.js';
import {count} from '../play/score.js';

export const buttons = () => {
  const l = ['part', 'over'].includes(flow.pending) && lesson(),
    steps = l && stepsDone(l);
  // the steps of the lesson so far go round Next
  $('play').innerHTML =
    (steps ? ringPic(steps, flow.part) : '') + `<i class="go">${ic(flow.pending ? 'next' : 'play')}</i>`;
  $('play').setAttribute(
    'aria-label',
    (flow.pending ? 'Next' : 'Play') + (steps ? `, ${count(steps)} of ${steps.length} steps done` : ''),
  );
  $('again').hidden = !flow.pending || (flow.pending === 'gig' && !flow.takes);
};

// The page that is up, or '' for none. front: the first screen. path, place: the big road and a small one. keys: your profile. gigs, shop: the bookings. pick: the rehearsal. list: its songbook, or the wheel of keys, which opens from your profile too. did: what you can play, after the finale.
export const view = () => ($('card').hidden ? '' : $('card').dataset.home);
export function openPage(name, html, text = '') {
  $('card').hidden = false;
  $('card').dataset.home = name;
  $('ctext').textContent = text;
  $('ckeys').innerHTML = html;
  ui();
}
// what covers the music goes: the page, the result
export function card() {
  $('res').hidden = $('card').hidden = true;
}
// the header and style.css follow what is up
export function ui() {
  const page = view(),
    at = {path: 'home', place: 'home'}[page] || page || ($('res').hidden ? '' : 'res');
  document.body.dataset.at = at;
  document.body.classList.toggle('full', !!at);
}
new MutationObserver(ui).observe($('card'), {attributeFilter: ['hidden']});
