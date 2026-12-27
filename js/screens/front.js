// The first screen: you at the piano of the dream, in the hall, with three thoughts over your head. Each is a way into one part of the game:
// career is the road (home.js), rehearsal is the one of today (play/rehearsal.js), bookings are the paid gigs (bookings.js). ways.js takes you there.
// A thought is a picture with its name and one sign of how it stands. Career is the large one in the middle, with the yellow button.

import {$, flow, g, seq} from '../state.js';
import {ic, ringPic} from '../draw/art.js';
import {DREAM, frame, scene, standing} from '../draw/places.js';
import {band} from '../draw/stage.js';
import {offRehearsal, partsDone, rehearse, rehearsing} from '../play/rehearsal.js';
import {bookingsOpen, money, nextPlace, openBookings} from './bookings.js';
import {ui} from './cards.js';
import {edge, win} from './edges.js';
import {lessonNow, path, placeNow, setView} from './home.js';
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

// The part of the hall to show: you low in the middle, and room for the thoughts over you.
const [X, Y] = standing(DREAM, 2).you;
function hallView(wide) {
  const w = win.up ? 420 : Math.max(660, Math.min(844, 390 * wide)),
    h = w / wide;
  return [X - w / 2, Y - (win.up ? 0.9 : 0.94) * h, w, h];
}
const HEAD = [0, -165]; // of you, from there
// where the thoughts are: the middle and the radius of each, in pixels
function places() {
  const {w, h, u, up} = win,
    top = edge.t;
  return up
    ? {
        career: [w / 2, top + (h - top) * 0.2, 112 * u],
        rehearsal: [w / 2 - 105 * u, top + (h - top) * 0.47, 82 * u],
        bookings: [w / 2 + 105 * u, top + (h - top) * 0.47, 82 * u],
      }
    : {
        career: [w / 2, h * 0.52 - 124 * u, 94 * u],
        rehearsal: [w / 2 - 290 * u, h * 0.52 - 22 * u, 90 * u],
        bookings: [w / 2 + 290 * u, h * 0.52 - 22 * u, 90 * u],
      };
}
// three dots from your head to a thought
function dots([x, y, r], [hx, hy], u) {
  const far = Math.hypot(x - hx, y - hy) - r,
    [dx, dy] = [x - hx, y - hy].map(v => v / (far + r)),
    from = 84 * u;
  if (far - from < 30 * u) return ''; // right over your head
  return [0.12, 0.42, 0.78]
    .map((t, k) => {
      const d = from + (far - from) * t;
      return `<circle cx="${(hx + dx * d).toFixed(1)}" cy="${(hy + dy * d).toFixed(1)}" r="${((3.5 + k * 2.5) * u).toFixed(1)}"/>`;
    })
    .join('');
}
// the road in the picture of the career: coral as far as you have come, and the stop you are at
function roadUnder([x, y, w, h]) {
  const at = (a, b) => `${(x + w * a).toFixed(1)} ${(y + h * b).toFixed(1)}`,
    been = `M${at(-0.05, 0.74)}C${at(0.12, 0.66)} ${at(0.28, 0.66)} ${at(0.45, 0.73)}`,
    rest = `S${at(0.8, 0.8)} ${at(1.05, 0.7)}`,
    line = (d, wide, colour) =>
      `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${(w * wide).toFixed(1)}" stroke-linecap="round"/>`;
  return (
    `<path d="M${at(-0.1, 0.58)}H${(x + w * 1.1).toFixed(1)}V${(y + h * 1.1).toFixed(1)}H${(x - w * 0.1).toFixed(1)}z" fill="#fff6ea" stroke="#35102e" stroke-width="${(w * 0.016).toFixed(1)}"/>` +
    line(been + rest, 0.07, '#35102e') +
    line(been + rest, 0.045, '#e3d2c6') +
    line(been, 0.045, '#d9482b') +
    `<circle cx="${(x + w * 0.45).toFixed(1)}" cy="${(y + h * 0.73).toFixed(1)}" r="${(w * 0.05).toFixed(1)}" fill="#12857b" stroke="#35102e" stroke-width="${(w * 0.016).toFixed(1)}"/>`
  );
}

// shut: it opens further along the road, and a tap leads there. sign: what stands beside the name.
const thought = (id, name, label, sign, shut, pic, [x, y, r]) =>
  `<button class="thought ${id}${shut ? ' shut' : ''}" data-door="${id}" aria-label="${name}${label}" style="left:${(x - r).toFixed(1)}px;top:${(y - r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px"><span class="view">${pic}</span><span class="plate"><b>${name}</b>${shut ? `<i class="lock">${ic('lock')}</i>` : sign}</span></button>`;

export function drawFront() {
  const parts = partsDone(lessonNow()),
    n = parts.filter(Boolean).length,
    all = n === parts.length,
    pay = bookingsOpen(),
    v = placeNow(),
    at = places(),
    view = hallView(win.w / win.h),
    z = win.w / view[2], // pixels to a unit of the hall
    [cx, cy, cw, ch] = frame(v, 1, band()),
    career = [cx, cy + ch * 0.1, cw, ch], // the road takes the place of the floor
    head = [win.w / 2 + HEAD[0] * z, (Y + HEAD[1] - view[1]) * z];
  // near: only you, close by
  const near = [208 - 95, 246 - 178, 190, 190];
  $('ckeys').innerHTML =
    `<div class="front"><div class="hall">${scene(DREAM, win.w / win.h, 0, {quiet: true, view})}</div>` +
    `<svg class="dots" aria-hidden="true">${Object.values(at)
      .map(p => dots(p, head, win.u))
      .join('')}</svg>` +
    thought(
      'career',
      'Career',
      '',
      '',
      false,
      scene(v, 1, band(), {view: career, extra: roadUnder(career)}),
      at.career,
    ).replace('</button>', `<i class="go">${ic('next')}</i></button>`) +
    thought(
      'rehearsal',
      'Rehearsal',
      !parts.length ? ', closed' : all ? ', done today' : `, ${n} of ${parts.length} parts done today`,
      `<i class="day-ring${all ? ' ok' : ''}">${ringPic(parts)}${ic('sun')}</i>`,
      !parts.length,
      scene(ROOM, 1, 0, {only: [-1], view: near}),
      at.rehearsal,
    ) +
    thought(
      'bookings',
      'Bookings',
      pay ? `, ${money()} coins` : ', closed',
      `<i class="till">${ic('coin')}${money()}</i>`,
      !pay,
      scene(pay ? nextPlace() : 'party', 1, 0, {crowd: true, view: near}),
      at.bookings,
    ) +
    `</div>`;
  ui();
}

$('card').addEventListener('click', e => {
  const id = e.target.closest('[data-door]')?.dataset.door;
  if (!id || g || flow.busy) return;
  if (id === 'rehearsal' && partsDone(lessonNow()).length) return toRehearsal(() => rehearse(lessonNow(), ROOM));
  if (id === 'bookings' && bookingsOpen()) return toBookings(openBookings);
  toRoad(path);
});
