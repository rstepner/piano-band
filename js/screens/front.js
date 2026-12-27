// The first screen: three doors, one for each part of the game. Career is the road (home.js), rehearsal is the one of today (play/rehearsal.js), bookings are the paid gigs (bookings.js).
// Each door is a picture with its name and one sign of how it stands. Career is the large one, with the yellow button.

import {$, flow, g, seq} from '../state.js';
import {ic, ringPic} from '../draw/art.js';
import {scene} from '../draw/places.js';
import {band} from '../draw/stage.js';
import {offRehearsal, partsDone, rehearse, rehearsing} from '../play/rehearsal.js';
import {bookingsOpen, money, nextPlace, openBookings} from './bookings.js';
import {ui} from './cards.js';
import {lessonNow, path, placeNow, setView} from './home.js';
import {menu} from './menu.js';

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

// shut: it opens further along the road, and a tap leads there. sign: what stands beside the name.
const door = (id, name, label, sign, shut) =>
  `<button class="door ${id}${shut ? ' shut' : ''}" data-door="${id}" aria-label="${name}${label}"><span class="view"></span><span class="plate"><b>${name}</b>${shut ? `<i class="lock">${ic('lock')}</i>` : sign}</span></button>`;

export function drawFront() {
  const parts = partsDone(lessonNow()),
    n = parts.filter(Boolean).length,
    all = n === parts.length,
    pay = bookingsOpen();
  $('ckeys').innerHTML =
    `<div class="front">` +
    door('career', 'Career', '', `<i class="go">${ic('next')}</i>`) +
    door(
      'rehearsal',
      'Rehearsal',
      !parts.length ? ', closed' : all ? ', done today' : `, ${n} of ${parts.length} parts done today`,
      `<i class="day-ring${all ? ' ok' : ''}">${ringPic(parts)}${ic('sun')}</i>`,
      !parts.length,
    ) +
    door(
      'bookings',
      'Bookings',
      pay ? `, ${money()} coins` : ', closed',
      `<i class="till">${ic('coin')}${money()}</i>`,
      !pay,
    ) +
    `</div>`;
  ui(); // the page takes its shape now, or the pictures would not know their size
  // near: only you, close by
  const put = (id, v, n, how, near) => {
    const pic = $('ckeys').querySelector(`.${id} .view`),
      wide = pic.clientWidth / pic.clientHeight,
      high = Math.max(190, 250 / wide);
    if (near) how = {...how, view: [208 - high * wide * 0.4, 246 - high * 0.94, high * wide, high]};
    pic.innerHTML = scene(v, wide, n, how);
  };
  put('career', placeNow(), band());
  put('rehearsal', ROOM, 0, {only: [-1]}, true);
  put('bookings', pay ? nextPlace() : 'party', 0, {crowd: true}, true);
}

$('card').addEventListener('click', e => {
  const id = e.target.closest('[data-door]')?.dataset.door;
  if (!id || g || flow.busy) return;
  if (id === 'rehearsal' && partsDone(lessonNow()).length) return rehearse(lessonNow(), ROOM);
  if (id === 'bookings' && bookingsOpen()) return openBookings();
  path();
});
