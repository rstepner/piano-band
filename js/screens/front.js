// The first screen: the stage you have come to, with everybody who is in the band moving gently (style.css), and three signs in front. Each is a way into one part of the game:
// career is the road (home.js), rehearsal is the one of today (play/rehearsal.js), bookings are the paid gigs (bookings.js). ways.js takes you there.
// A sign is a name and how that part stands. Career is the large yellow button. One that is not open yet has a lock in a ring, which fills up with what opens it.

import {$, calm, flow, g, seq} from '../state.js';
import {ic, ringPic} from '../draw/art.js';
import {frame, scene} from '../draw/places.js';
import {band} from '../draw/stage.js';
import {offRehearsal, partsDone, rehearse, rehearsing, toOpen} from '../play/rehearsal.js';
import {bookingsOpen, money, openBookings} from './bookings.js';
import {ui} from './cards.js';
import {win} from './edges.js';
import {garageDone, lessonNow, path, placeNow, setView} from './home.js';
import {menu} from './menu.js';
import {toBookings, toRehearsal, toRoad} from './ways.js';

const ROOM = 0; // you rehearse in the garage, wherever the road has come to

export function front() {
  offRehearsal();
  menu(false);
  $('res').hidden = true;
  setView('front');
  $('card').hidden = false;
  $('card').dataset.home = 'front';
  drawFront();
}

// where the back button leads while something is played
export const wayOut = () => (rehearsing() ? front : seq?.booking || flow.pending === 'booking' ? openBookings : path);

// The stage fills the screen, and there is floor under the feet for the signs.
function stageView(v) {
  const wide = win.w / win.h,
    [x, y, w, h] = frame(v, wide, band());
  return [x, y + h * (win.up ? 0.06 : 0.04), w, h];
}

// a small ring with a piece for each part, and a sign in it
const small = (parts, sign, cls = '') => `<i class="day-ring ${cls}">${ringPic(parts)}${ic(sign)}</i>`;
// shut: it opens further along the road. more: what stands beside the name.
const sign = (id, name, label, more, shut) =>
  `<button class="${id}${shut ? ' shut' : ''}${id === 'career' ? ' next' : ''}" data-door="${id}" aria-label="${name}${label}"><b>${name}</b>${more}</button>`;

export function drawFront() {
  const v = placeNow(),
    parts = partsDone(lessonNow()),
    n = parts.filter(Boolean).length,
    all = n === parts.length,
    pay = bookingsOpen();
  $('ckeys').innerHTML =
    `<div class="front">${scene(v, win.w / win.h, band(), {view: stageView(v)})}<div class="ways">` +
    sign(
      'rehearsal',
      'Rehearsal',
      !parts.length ? ', closed' : all ? ', done today' : `, ${n} of ${parts.length} parts done today`,
      parts.length ? small(parts, 'sun', all ? 'ok' : '') : small(toOpen(), 'lock'),
      !parts.length,
    ) +
    sign('career', 'Career', '', ic('next')) +
    sign(
      'bookings',
      'Bookings',
      pay ? `, ${money()} coins` : ', closed',
      !pay ? small(garageDone(), 'lock') : money() ? `<i class="till">${ic('coin')}${money()}</i>` : '',
      !pay,
    ) +
    `</div></div>`;
  ui();
}

// A closed sign shakes its head, and the career, which opens it, nods.
function closed(el) {
  if (calm) return;
  el.animate({transform: ['none', 'translateX(-7px)', 'translateX(7px)', 'translateX(-4px)', 'none']}, 320);
  $('ckeys')
    .querySelector('.career')
    .animate({transform: ['none', 'scale(1.07)', 'none']}, {delay: 260, duration: 420, easing: 'ease-in-out'});
}

$('card').addEventListener('click', e => {
  const el = e.target.closest('[data-door]'),
    id = el?.dataset.door;
  if (!id || g || flow.busy) return;
  if (el.classList.contains('shut')) closed(el);
  else if (id === 'rehearsal') toRehearsal(() => rehearse(lessonNow(), ROOM));
  else if (id === 'bookings') toBookings(openBookings);
  else toRoad();
});
