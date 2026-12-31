// The first screen: the stage you have come to, with everybody who is in the band moving gently (style.css), and three signs in front. Each is a way into one part of the game:
// rehearsal is where you learn and practise (rehearse.js), bookings are the paid gigs (bookings.js), and career is the road, with your own gigs (home.js). ways.js takes you there.
// A sign is a name, and a small line that says what it is for. Career is the yellow one, always. Only the bookings can be shut, until the first gig: they have a lock.

import {$, flow, g, to} from '../state.js';
import {takeUp} from '../content/soloist.js';
import {ic} from '../draw/art.js';
import {frame, scene} from '../draw/places.js';
import {lastOpen} from '../play/progress.js';
import {offRehearsal} from '../play/rehearsal.js';
import {bookingsOpen, openBookings} from './bookings.js';
import {win} from './edges.js';
import {lounge} from './lounge.js';
import {menu} from './menu.js';
import {askBookings} from './needs.js';
import {openRehearsal} from './rehearse.js';
import {toBookings, toRehearsal, toRoad} from './ways.js';
import {band} from '../draw/people.js';
import {openPage} from './page.js';

export function front() {
  offRehearsal();
  menu(false);
  $('res').hidden = true;
  drawFront();
}

// The stage fills the screen, and there is floor under the feet for the signs.
function stageView(v) {
  const wide = win.w / win.h,
    [x, y, w, h] = frame(v, wide, band());
  return [x, y + h * (win.up ? 0.06 : 0.04), w, h];
}

// shut: the first gig opens it
const sign = (id, name, line, shut) =>
  `<button class="${id}${shut ? ' shut' : ''}" data-door="${id}" aria-label="${name}: ${line}${shut ? ', closed' : ''}"><span><b>${name}</b><small>${line}</small></span>${shut ? ic('lock') : ''}</button>`;

export function drawFront() {
  const v = lastOpen();
  takeUp();
  openPage(
    'front',
    `<div class="front">${scene(v, win.w / win.h, band(), {view: stageView(v)})}<div class="ways">${sign('rehearsal', 'Rehearsal', 'Warm up and practise')}${sign('career', 'Career', 'Lessons and gigs')}${sign('bookings', 'Bookings', 'Play songs for coins', !bookingsOpen())}</div></div>`,
  );
  lounge();
}

$('card').addEventListener('click', e => {
  const el = e.target.closest('[data-door]'),
    id = el?.dataset.door;
  if (!id || g || flow.busy) return;
  if (el.classList.contains('shut'))
    askBookings(); // why it is closed, and the way to open it
  else enter(id);
});
export function enter(id) {
  if (id === 'rehearsal') toRehearsal(openRehearsal);
  else if (id === 'bookings') toBookings(openBookings);
  else toRoad();
}
to.front = front;
