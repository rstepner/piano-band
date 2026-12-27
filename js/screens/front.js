// The first screen: you at the piano of the dream, in the hall, with three thoughts over your head. Each is a way into one part of the game:
// rehearsal is where you learn (play/rehearsal.js), bookings are the paid gigs (bookings.js), and career is the road, with your own gigs (home.js). ways.js takes you there.
// A thought is a picture with its name and one sign of how it stands. Career is the large one in the middle.
// The name of the one that brings you on now is the yellow button: nextWay() in play/progress.js. What is still locked has a lock in a ring, which fills up with what opens it.

import {$, calm, flow, g, seq} from '../state.js';
import {ROOM} from '../content/venues.js';
import {ic, ringPic, thingPic} from '../draw/art.js';
import {DREAM, frame, room, scene, standing} from '../draw/places.js';
import {band} from '../draw/stage.js';
import {learnt, lastOpen, lockOf, locked, nextWay, setFor, toBuy} from '../play/progress.js';
import {offRehearsal, rehearse} from '../play/rehearsal.js';
import {bookingsOpen, money, openBookings, toGear} from './bookings.js';
import {ui} from './cards.js';
import {edge, win} from './edges.js';
import {come, path, setView} from './home.js';
import {menu} from './menu.js';
import {toBookings, toRehearsal, toRoad} from './ways.js';

// the part of its picture in a thought: you under the lamp, with the dark round you, and the whole van
const LAMP = [63, 8, 290, 290],
  VAN = '224 -72 450 450';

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

// The part of the hall to show: you low in the middle, and room for the thoughts over you.
const [X, Y] = standing(DREAM, 2).you;
function hallView(wide) {
  const w = win.up ? 360 : Math.max(660, Math.min(826, 390 * wide)),
    h = w / wide;
  return [X - w / 2, Y - (win.up ? 0.93 : 0.97) * h, w, h];
}
const HEAD = 165, // how high your head is, and the lid of the piano over it
  LID = 178;
// Where the thoughts are: the middle and the radius of each, in pixels, and the unit of what is written on it. They are as large as the room over the piano allows, and never on it.
// lid: how far down the screen it begins.
function places(lid) {
  const {w, u, up} = win,
    room = lid - edge.t;
  if (up) {
    const r = Math.min(140 * u, (room - 70 * u) / 3.28),
      small = 0.64 * r,
      free = room - 2 * (r + small) - 70 * u,
      low = lid - 30 * u - free / 3 - small,
      side = [low, small, small / 104]; // two names fit side by side
    return {
      career: [w / 2, edge.t + 12 * u + free / 3 + r, r, r / 110],
      rehearsal: [w / 2 - 105 * u, ...side],
      bookings: [w / 2 + 105 * u, ...side],
    };
  }
  const r = Math.min(122 * u, (room - 22 * u) / 2),
    y = lid - 16 * u - r - (room - 22 * u - 2 * r) * 0.4,
    side = [y + 1.08 * r, 0.95 * r, r / 97];
  return {
    career: [w / 2, y, r, r / 97],
    rehearsal: [w / 2 - 290 * u, ...side],
    bookings: [w / 2 + 290 * u, ...side],
  };
}
// three dots from your head to a thought, beginning beside the piano. z: pixels to a unit of the hall
function dots([x, y, r], [hx, hy], u, z) {
  const far = Math.hypot(x - hx, y - hy) - r,
    [dx, dy] = [x - hx, y - hy].map(v => v / (far + r)),
    from = z / Math.hypot(dx / 104, dy / 46);
  if (far - from < 40 * u) return ''; // right over the piano
  return [0.12, 0.42, 0.78]
    .map((t, k) => {
      const d = from + (far - from) * t;
      return `<circle cx="${(hx + dx * d).toFixed(1)}" cy="${(hy + dy * d).toFixed(1)}" r="${((3.5 + k * 2.5) * u).toFixed(1)}"/>`;
    })
    .join('');
}
// the road in the picture of the career: coral as far as you have come, and the stop you are at. far: how much of it that is, 0 to 1
function roadUnder([x, y, w, h], far) {
  const at = a => `${(x + w * a).toFixed(1)} ${(y + h * (0.73 + 0.03 * Math.sin(7 * a - 2.5))).toFixed(1)}`,
    here = 0.17 + 0.66 * far,
    line = (from, to, wide, colour) =>
      `<path d="M${Array.from({length: 13}, (_, i) => at(from + ((to - from) * i) / 12)).join('L')}" fill="none" stroke="${colour}" stroke-width="${(w * wide).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    [cx, cy] = at(here).split(' ');
  return (
    `<path d="M${(x - w * 0.1).toFixed(1)} ${(y + h * 0.58).toFixed(1)}h${(w * 1.2).toFixed(1)}v${(h * 0.6).toFixed(1)}h${(-w * 1.2).toFixed(1)}z" fill="#fff6ea" stroke="#35102e" stroke-width="${(w * 0.016).toFixed(1)}"/>` +
    line(0.12, 0.88, 0.075, '#35102e') +
    line(0.12, 0.88, 0.045, '#e3d2c6') +
    line(0.12, here, 0.045, '#d9482b') +
    `<circle cx="${cx}" cy="${cy}" r="${(w * 0.05).toFixed(1)}" fill="#12857b" stroke="#35102e" stroke-width="${(w * 0.016).toFixed(1)}"/>`
  );
}

// a small ring with a piece for each thing to do, and a sign in it
const small = (parts, sign, cls = '') => `<i class="day-ring ${cls}">${ringPic(parts)}${ic(sign)}</i>`;
// shut: the first gig opens it. sign: what stands beside the name.
const thought = (id, name, label, sign, shut, pic, [x, y, r, u]) =>
  `<button class="thought ${id}${shut ? ' shut' : ''}${id === nextWay() ? ' next' : ''}" data-door="${id}" aria-label="${name}${label}" style="--u:${u.toFixed(3)}px;left:${(x - r).toFixed(1)}px;top:${(y - r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px"><span class="view">${pic}</span><span class="plate"><b>${name}</b>${sign}</span></button>`;

export function drawFront() {
  const v = lastOpen(),
    set = setFor(v).map(learnt), // the lessons for the next gig
    n = set.filter(Boolean).length,
    pay = bookingsOpen(),
    buy = toBuy(v),
    lock = lockOf(v),
    view = hallView(win.w / win.h),
    z = win.w / view[2], // pixels to a unit of the hall
    up = high => (Y - high - view[1]) * z, // how far down the screen something so high over the floor is
    at = places(up(LID)),
    [cx, cy, cw, ch] = frame(v, 1, band()),
    career = [cx, cy + ch * 0.1, cw, ch]; // the road takes the place of the floor
  $('ckeys').innerHTML =
    `<div class="front"><div class="hall">${scene(DREAM, win.w / win.h, 0, {quiet: true, view})}</div>` +
    `<svg class="dots" aria-hidden="true">${Object.values(at)
      .map(p => dots(p, [win.w / 2, up(HEAD)], win.u, z))
      .join('')}</svg>` +
    thought(
      'career',
      'Career',
      locked(v) ? ', the next gig is locked' : '',
      locked(v) ? small(lock, 'lock') : ic('next'),
      false,
      scene(v, 1, band(), {view: career, extra: roadUnder(career, come())}),
      at.career,
    ) +
    thought(
      'rehearsal',
      'Rehearsal',
      set.length ? `, ${n} of ${set.length} lessons done` : '',
      set.length ? small(set, 'sun', n === set.length ? 'ok' : '') : ic('sun'),
      false,
      scene(ROOM, 1, 0, {only: [-1], view: LAMP}),
      at.rehearsal,
    ) +
    thought(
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
      `<svg class="scn" viewBox="${VAN}" aria-hidden="true">${room(4, 1)}</svg>`,
      at.bookings,
    ) +
    `</div>`;
  ui();
}

// A closed thought shakes its head, and the one that leads there nods.
function closed(el) {
  if (calm) return;
  el.animate({transform: ['none', 'translateX(-7px)', 'translateX(7px)', 'translateX(-4px)', 'none']}, 320);
  $('ckeys')
    .querySelector('.next')
    .animate({transform: ['none', 'scale(1.07)', 'none']}, {delay: 260, duration: 420, easing: 'ease-in-out'});
}

$('card').addEventListener('click', e => {
  const el = e.target.closest('[data-door]'),
    id = el?.dataset.door;
  if (!id || g || flow.busy) return;
  if (el.classList.contains('shut')) closed(el);
  else enter(id);
});
export function enter(id) {
  if (id === 'rehearsal') toRehearsal(rehearse);
  else if (id === 'bookings') toBookings(toGear);
  else toRoad();
}
