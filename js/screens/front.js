// The first screen: the stage you have come to, with everybody who is in the band moving gently (style.css), and three signs in front: the ways into the parts of the game.
// Career is the large one, and yellow while the day has something left. It is the road with your lessons and gigs (home.js), and a tap begins what the road has for today:
// the sitting that is made for you (sitting() in play/rehearsal.js), or goes on with it. One step back from there is this screen again. The sign says what the day holds, and when it is done it has a tick until tomorrow (play/day.js), and leads to the road.
// The road has a round button of its own at the end of the sign, so it is one tap away on any day.
// Under it, rehearsal has the warm-up, the songbook, the chase and the wheel of keys (rehearse.js), and bookings are the paid gigs (bookings.js). ways.js takes you there.
// A sign is a name, and a small line that says what it is for. Your coins are there too, once the bookings are open. Only the bookings can be shut, until the first gig: they have a lock.

import {$, flow, g, to} from '../state.js';
import {takeUp} from '../content/soloist.js';
import {ic} from '../draw/art.js';
import {frame, scene} from '../draw/places.js';
import {lastOpen} from '../play/progress.js';
import {dayAhead, minutesLeft, offRehearsal, sitting} from '../play/rehearsal.js';
import {dayNow, daySays} from '../play/day.js';
import {bookingsOpen, openBookings, purse} from './bookings.js';
import {win} from './edges.js';
import {lounge} from './lounge.js';
import {menu} from './menu.js';
import {askBookings} from './needs.js';
import {openRehearsal} from './rehearse.js';
import {toBookings, toRehearsal, toRoad, toToday} from './ways.js';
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
  return [x, y + h * (win.up ? 0.06 : 0.17), w, h];
}

// shut: the first gig opens it
const sign = (id, name, line, shut) =>
  `<button class="${id}${shut ? ' shut' : ''}" data-door="${id}" aria-label="${name}: ${line}${shut ? ', closed' : ''}"><span><b>${name}</b><small>${line}</small></span>${shut ? ic('lock') : ''}</button>`;

// the career, with the day in its small line: Today, Go on with today or Done for today, what that is, and how many minutes it takes. At its end, the way to the road
function careerSign() {
  const {name, line, done} = daySays(dayAhead, minutesLeft);
  return `<div class="lead"><button class="career${done ? ' over' : ''}" data-door="career" aria-label="Career: ${name}. ${line}">${done ? `<i>${ic('ok')}</i>` : ''}<span><b>Career</b><small><em>${name}.</em> ${line}</small></span></button><button class="toroad" data-door="road" aria-label="The road of your career">${ic('road')}<small>Road</small></button></div>`;
}

export function drawFront() {
  const v = lastOpen();
  takeUp();
  openPage(
    'front',
    `<div class="front">${scene(v, win.w / win.h, band(), {view: stageView(v)})}${bookingsOpen() ? purse() : ''}<div class="ways">${careerSign()}${sign('rehearsal', 'Rehearsal', 'Warm up and practise')}${sign('bookings', 'Bookings', 'Play songs for coins', !bookingsOpen())}</div></div>`,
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
// The career begins the day, or goes on with it, and the way there plays once the piano is found. When the day is done, it is the road itself.
export function enter(id) {
  if (id === 'rehearsal') toRehearsal(openRehearsal);
  else if (id === 'bookings') toBookings(openBookings);
  else if (id === 'road' || dayNow()?.over) toRoad();
  else sitting({home: true, way: toToday});
}
to.front = front;
