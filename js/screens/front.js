// The first screen: the stage you have come to, with everybody who is in the band moving gently (style.css), and three signs in front. Each is a way into one part of the game:
// rehearsal is where you learn (play/rehearsal.js), bookings are the paid gigs (bookings.js), and career is the road, with your own gigs (home.js). ways.js takes you there.
// A sign is a name and how that part stands. The one that brings you on now is the large yellow button: nextWay() in play/progress.js. The ring of the career fills up with what the next gig asks for. Only the bookings can be shut, until the first gig: they have a lock in their ring.

import {$, flow, g, seq} from '../state.js';
import {ic, ringPic, thingPic} from '../draw/art.js';
import {frame, scene} from '../draw/places.js';
import {band} from '../draw/stage.js';
import {learnt, lastOpen, lockOf, locked, nextWay, setFor, toBuy} from '../play/progress.js';
import {offRehearsal, rehearse} from '../play/rehearsal.js';
import {bookingsOpen, money, openBookings, toGear} from './bookings.js';
import {ui} from './cards.js';
import {win} from './edges.js';
import {path, setView} from './home.js';
import {menu} from './menu.js';
import {askBookings} from './needs.js';
import {toBookings, toRehearsal, toRoad} from './ways.js';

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
export const wayOut = () =>
  seq?.booking || flow.pending === 'booking'
    ? openBookings
    : seq?.v !== undefined || flow.pending === 'gig'
      ? path
      : front;

// The stage fills the screen, and there is floor under the feet for the signs.
function stageView(v) {
  const wide = win.w / win.h,
    [x, y, w, h] = frame(v, wide, band());
  return [x, y + h * (win.up ? 0.06 : 0.04), w, h];
}

// a small ring with a piece for each thing to do, and a sign in it
const small = (parts, sign, cls = '') => `<i class="day-ring ${cls}">${ringPic(parts)}${ic(sign)}</i>`;
// shut: the first gig opens it. more: what stands beside the name.
const sign = (id, name, label, more, shut) =>
  `<button class="${id}${shut ? ' shut' : ''}${id === nextWay() ? ' next' : ''}" data-door="${id}" aria-label="${name}${label}"><b>${name}</b>${more}</button>`;

export function drawFront() {
  const v = lastOpen(),
    set = setFor(v).map(learnt), // the lessons for the next gig
    n = set.filter(Boolean).length,
    pay = bookingsOpen(),
    buy = toBuy(v),
    lock = lockOf(v);
  $('ckeys').innerHTML =
    `<div class="front">${scene(v, win.w / win.h, band(), {view: stageView(v)})}<div class="ways">` +
    sign(
      'rehearsal',
      'Rehearsal',
      set.length ? `, ${n} of ${set.length} lessons done` : '',
      set.length ? small(set, 'sun', n === set.length ? 'ok' : '') : ic('sun'),
    ) +
    sign(
      'career',
      'Career',
      locked(v) ? ', the next gig is locked' : '',
      locked(v) ? small(lock, 'next') : ic('next'), // the road is always open, only its next gig waits
    ) +
    sign(
      'bookings',
      'Bookings',
      !pay ? ', closed' : `, ${money()} coins${buy ? `, ${buy.name} costs ${buy.price}` : ''}`,
      !pay
        ? small([...lock, false], 'lock') // the first gig opens them
        : buy
          ? `<i class="till">${thingPic(buy.id)}${Math.min(money(), buy.price)}/${buy.price}</i>`
          : money()
            ? `<i class="till">${ic('coin')}${money()}</i>`
            : '',
      !pay,
    ) +
    `</div></div>`;
  ui();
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
  if (id === 'rehearsal') toRehearsal(rehearse);
  else if (id === 'bookings') toBookings(toGear);
  else toRoad();
}
