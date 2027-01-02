// The bookings: the list of gigs to choose from, and the shop their money goes to. Two pages in the place of home.

import {$, calm, flow, g, src, to} from '../state.js';
import {ctx, pno, rouse} from '../sound.js';
import {BOOKED, HALL, VENUE, gigInText} from '../content/venues.js';
import {SHELVES} from '../content/shop.js';
import {MEMBERS} from '../content/members.js';
import {confetti, ic, tableau} from '../draw/art.js';
import {allLooks, band, image, member, you} from '../draw/people.js';
import {frame, scene} from '../draw/places.js';
import {dressUp} from '../draw/stage.js';
import {fee, offers, opened, shut, tip, titleOf} from '../play/bookings.js';
import {jobOf} from '../play/jobs.js';
import {lastOpen} from '../play/progress.js';
import {learnSong} from '../play/rehearsal.js';
import {buy, inUse, look, money, owns, swapped, use, wearing} from '../play/shop.js';
import {hush, playSound} from '../play/tape.js';
import {win} from './edges.js';
import {openPage, view} from './page.js';
import {arrive} from './rehearse.js';
import {lower} from '../util.js';
export {bookingsOpen} from '../play/bookings.js';

const coins = n => `${ic('coin')}<b>${n}</b>`;
export const purse = () => `<div class="purse" role="img" aria-label="${money()} coins">${coins(money())}</div>`;

// ---------- the list ----------
export const openBookings = () => arrive(gigs);
export function gigs() {
  openPage(
    'gigs',
    `<div class="gigs"><div class="top">${purse()}<button class="round" data-shop aria-label="Shop">${ic('shop')}</button></div>${offers()
      .map(({id, place}, k) => {
        const name = titleOf(id),
          asks = jobOf(place)?.asks,
          pay = `up to ${fee(id) + 3 * tip(id)}`; // with nearly every note right, and all three stars
        return `<button class="offer" data-gig="${k}" aria-label="${BOOKED[place]}: ${name}, ${pay} coins${asks ? '. ' + asks : ''}"><em>${tableau(place, win.up ? [1, 1] : [258, 190], 0)}</em><span><b>${name}</b><i class="coins">${coins(pay)}</i>${asks ? `<small>${asks}</small>` : ''}</span></button>`;
      })
      .join('')}${closed()}</div>`,
  );
}
// The last card: the next booking that is still closed, and what opens it. It leads to that thing in the shop, or to the road.
function closed() {
  const x = shut();
  if (!x) return '';
  const {id, place, thing, after} = x,
    gig = after !== undefined && gigInText(after),
    why = thing ? `Needs ${thing.name.toLowerCase()} or better` : `After your ${gig}`,
    name = titleOf(id);
  return `<button class="offer closed" ${thing ? `data-want="${thing.id}"` : 'data-road'} aria-label="${name}, closed. ${why}"><em>${tableau(place, win.up ? [1, 1] : [258, 190], 0)}<i>${ic('lock')}</i></em><span><b>${name}</b><small>${why}</small></span></button>`;
}

// ---------- the shop ----------
let on = 0, // the shelf you are at
  tried = '', // the thing you try on, not yours yet
  told = ''; // the sound you heard last: the line under the shelf is about it

// id: the thing to show at once
function openShop(id = '') {
  if (g || flow.busy) return;
  allLooks();
  on = id ? SHELVES.findIndex(s => s.items.some(x => x.id === id)) : 0;
  tried = id;
  told = '';
  shop();
}
// Two bars with sound id, as the band would play with it and with what is in use. They stop when the shop goes. Not by microphone, where the band plays without these sounds.
// Who has to be in for it plays along here, also before they join.
function sample(id) {
  if (src === 'mic') return;
  const now = look('sound'),
    {who} = SHELVES[on].items.find(x => x.id === id);
  rouse();
  playSound(id, [...new Set([...now, id])], Math.max(band(), who + 1), {
    get hidden() {
      return !!g || view() !== 'shop';
    },
  });
}
// a picture of the thing by itself
const PICTURE = {
  piano: id => `<svg viewBox="-72 -186 144 192">${wearing('piano', id, () => image('you-piano'))}</svg>`,
  clothes: id =>
    id === 'tails'
      ? `<svg class="alone" viewBox="-60 -172 120 178">${you('gala')}</svg>`
      : `<svg viewBox="-60 -172 120 178">${wearing('clothes', id, () => member(Math.max(0, band() - 1)))}</svg>`,
  stage: id =>
    `<svg viewBox="${{lights: '100 40 250 200', spots: '60 40 200 200', star: '340 30 208 214'}[id]}"><image href="art/stage-${id}.webp" width="844" height="450"/></svg>`,
  sound: ic,
};
// What a thing is good for: a booking that it opens, and in small letters the coins it adds to each of them. Of a sound, what you hear. Of a prize, how you win it. With no thing chosen, what all of the shelf is for.
function perk(shelf, thing) {
  if (!thing)
    return `<p class="perk">${shelf.id === 'sound' ? 'Tap one to hear it in a tune of yours' : 'What is in use makes every booking pay more'}</p>`;
  const {id, pays, prize, hear, who} = thing;
  if (hear) {
    const but =
      src === 'mic'
        ? 'By microphone the band plays without it.'
        : band() > who
          ? ''
          : `For when your ${lower(MEMBERS[who].name)} is in.`;
    return `<p class="perk">${hear}${but && ` <small>${but}</small>`}</p>`;
  }
  if (prize) return `<p class="perk">Pass the ${lower(VENUE[HALL].name)} gig to win it</p>`;
  const p = opened(id);
  return `<p class="perk">${p ? `Opens ${titleOf(p.id)} ` : ''}<small>Every booking pays ${pays}% more</small></p>`;
}
// The one button: buy what you try on, or see the bookings that pay for it, or the road that leads to a prize. Once it is yours it leads back to them.
function button(now, news) {
  if (now?.prize) return `<button class="main" data-road aria-label="To the road">${ic('next')}</button>`;
  if (now && now.price <= money())
    return `<button class="main" data-buy aria-label="Buy ${now.name}">${coins(now.price)}</button>`;
  if (now || news) return `<button class="main" data-back aria-label="To the bookings">${ic('next')}</button>`;
  return '<button class="main" hidden></button>';
}
// news: something was bought just now
export function shop(news) {
  const shelf = SHELVES[on],
    now = shelf.items.find(x => x.id === tried),
    v = Math.min(lastOpen(), HALL - 1), // what you buy for the stage does not stand in the hall
    size = win.up ? [win.w, win.h * 0.38] : [win.w * 0.45, win.h],
    wide = size[0] / size[1],
    close = shelf.id === 'piano', // the picture comes to you
    [x, y, w, h] = frame(v, wide, close ? 0 : band()),
    view = [x, win.up ? y - h * 0.14 : y, w, h], // held upright, the money and the buttons lie over its top
    picture = () =>
      scene(v, wide, band(), {view, up: !!news, crowd: !close, extra: news && !calm ? confetti(40, view) : ''});
  openPage(
    'shop',
    `<div class="shop"><div class="see">${now ? wearing(shelf.id, swapped(shelf, tried), picture) : picture()}</div>` +
      `<button class="round back" data-back aria-label="Back to the bookings">${ic('back')}</button>${purse()}` +
      `<div class="sell"><nav>${SHELVES.map(({name, icon}, k) => `<button class="round" data-shelf="${k}" aria-label="${name}" aria-pressed="${k === on}">${ic(icon)}</button>`).join('')}</nav>` +
      `<div class="shelf">${shelf.items
        .map(({id, name, price, prize}) => {
          const own = owns(id),
            used = own && inUse(shelf, id);
          return `<button data-thing="${id}" aria-pressed="${id === tried || used}" aria-label="${name}, ${own ? (used ? 'in use' : 'yours') : prize ? `closed. ${VENUE[HALL].name}` : price + ' coins'}" class="${own ? 'own' : ''}${!own && price > money() ? ' dear' : ''}${id === tried ? ' try' : ''}">${PICTURE[shelf.id](id)}<span class="${own ? 'tick' + (used ? ' on' : '') : prize ? 'prize' : 'coins'}">${own ? ic('ok') : prize ? `${ic('lock')}${VENUE[HALL].name}` : coins(price)}</span></button>`;
        })
        .join('')}</div>` +
      perk(shelf, now || shelf.items.find(x => x.id === told)) +
      button(now, news) +
      `</div></div>`,
  );
}

$('card').addEventListener('click', e => {
  if (g || flow.busy) return;
  const hit = q => e.target.closest(q)?.dataset;
  const gig = hit('[data-gig]'),
    at = hit('[data-shelf]'),
    item = hit('[data-thing]'),
    want = hit('[data-want]');
  if (view() === 'shop') hush(); // what you heard of a sound
  if (gig) return learnSong(offers()[gig.gig]);
  if (want) return openShop(want.want);
  if (hit('[data-shop]')) return openShop();
  if (hit('[data-back]')) return gigs();
  if (hit('[data-road]')) return to.path();
  if (at) {
    on = +at.shelf;
    tried = told = '';
    return shop();
  }
  if (item) {
    const shelf = SHELVES[on],
      id = item.thing;
    if (owns(id)) {
      use(shelf, id);
      dressUp();
      tried = '';
    } else tried = tried === id ? '' : id;
    const plays = shelf.id === 'sound' && (tried === id || inUse(shelf, id)); // not when it is put away
    told = plays ? id : '';
    shop();
    if (plays) sample(id);
    return;
  }
  if (hit('[data-buy]')) {
    const shelf = SHELVES[on];
    if (
      !buy(
        shelf,
        shelf.items.find(x => x.id === tried),
      )
    )
      return;
    tried = '';
    dressUp();
    rouse();
    ring(4);
    shop(true);
  }
});

// a key at the top of the piano: the first gig on the list, or back to it from the shop
export function highKey() {
  if (view() === 'gigs') learnSong(offers()[0]);
  else if (view() === 'shop') gigs();
  else return false;
  return true;
}

// ---------- the money comes in ----------
const ring = n => {
  if (ctx) for (let k = 0; k < n; k++) pno(84 + [0, 4, 7, 12][k % 4], ctx.currentTime + 0.05 + k * 0.09, 0.2, 0.12);
};
export function countUp(el, n) {
  if (calm) return;
  ring(4);
  const t0 = performance.now();
  const step = () => {
    const x = Math.min(1, (performance.now() - t0) / 900);
    el.textContent = '+' + Math.round(n * x);
    if (x < 1 && el.isConnected) requestAnimationFrame(step);
  };
  step();
}
to.openBookings = openBookings;
