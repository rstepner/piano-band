// The page after the finale: the hall with your band, and what the whole road has taught you. It comes each time the finale is played to its end, and nothing of it is saved.

import {$, flow, g, to} from '../state.js';
import {HALL} from '../content/venues.js';
import {confetti, ic, tableau} from '../draw/art.js';
import {band} from '../draw/people.js';
import {frame} from '../draw/places.js';
import {keysBegun} from '../play/progress.js';
import {youCan} from '../play/why.js';
import {openPage} from './page.js';

export function lastPage() {
  openPage(
    'did',
    `<div class="did"><div class="hs"></div><div><span><h2>You did it</h2><p>${youCan(keysBegun())}</p></span><button class="go" data-did aria-label="Go on">${ic('next')}</button></div></div>`,
  );
  const hs = $('ckeys').querySelector('.hs'),
    size = [hs.clientWidth, hs.clientHeight];
  hs.innerHTML = tableau(HALL, size, band(), {extra: confetti(46, frame(HALL, size[0] / size[1], band()))});
}
$('card').addEventListener('click', e => {
  if (e.target.closest('[data-did]') && !g && !flow.busy) to.openPlace(HALL);
});
to.lastPage = lastPage;
