// The bookings: the list of gigs to choose from, and the shop their money goes to. Two pages in the place of home, like the songbook.

import {$, calm, flow, g} from '../state.js';
import {ctx, pno, rouse} from '../sound.js';
import {byId, short} from '../content/pieces.js';
import {BOOKED, HALL} from '../content/venues.js';
import {SHELVES} from '../content/shop.js';
import {confetti, ic, tableau} from '../draw/art.js';
import {allLooks, image, member} from '../draw/people.js';
import {frame, scene} from '../draw/places.js';
import {band, dressUp} from '../draw/stage.js';
import {fee, offers, perform} from '../play/bookings.js';
import {lastOpen} from '../play/progress.js';
import {offRehearsal} from '../play/rehearsal.js';
import {buy, inUse, money, owns, swapped, use, wearing} from '../play/shop.js';
import {pick, ui} from './cards.js';
import {win} from './edges.js';
import {setView} from './home.js';
import {menu} from './menu.js';
export {bookingsOpen, nextPlace} from '../play/bookings.js';
export {money} from '../play/shop.js';

const coins = n => `${ic('coin')}<b>${n}</b>`,
  purse = () => `<div class="purse" role="img" aria-label="${money()} coins">${coins(money())}</div>`;

function up(name, html) {
  setView(name);
  $('card').hidden = false;
  $('card').dataset.home = name;
  $('ctext').textContent = '';
  $('ckeys').innerHTML = html;
  ui();
}

// ---------- the list ----------
export function openBookings() {
  if (g || flow.busy) return;
  menu(false);
  offRehearsal();
  $('res').hidden = true;
  pick(); // your own piece is on the page again
  gigs();
}
export function gigs() {
  up(
    'gigs',
    `<div class="gigs"><div class="top">${purse()}<button class="round" data-shop aria-label="Shop">${ic('shop')}</button></div>${offers()
      .map(({id, place}, k) => {
        const name = short(byId(id));
        return `<button class="offer" data-gig="${k}" aria-label="${BOOKED[place]}: ${name}, ${fee(id)} coins"><em>${tableau(place, win.up ? [1, 1] : [258, 190], 0)}</em><span><b>${name}</b><i class="coins">${coins(fee(id))}</i></span></button>`;
      })
      .join('')}</div>`,
  );
}

// ---------- the shop ----------
let on = 0, // the shelf you are at
  tried = ''; // the thing you try on, not yours yet

function openShop() {
  allLooks();
  tried = '';
  shop();
}
// a picture of the thing by itself
const PICTURE = {
  piano: id => `<svg viewBox="-68 -186 136 192">${wearing('piano', id, () => image('you-piano'))}</svg>`,
  clothes: id =>
    `<svg viewBox="-60 -172 120 178">${wearing('clothes', id, () => member(Math.max(0, band() - 1)))}</svg>`,
  stage: id =>
    `<svg viewBox="${{lights: '100 40 250 200', spots: '60 40 200 200', star: '340 30 208 214'}[id]}"><image href="art/stage-${id}.webp" width="844" height="450"/></svg>`,
};
export function shop(news) {
  const shelf = SHELVES[on],
    now = shelf.items.find(x => x.id === tried),
    v = Math.min(lastOpen(), HALL - 1), // the hall has a piano of its own
    size = win.up ? [win.w, win.h * 0.38] : [win.w * 0.45, win.h],
    wide = size[0] / size[1],
    close = shelf.id === 'piano', // the picture comes to you
    [x, y, w, h] = frame(v, wide, close ? 0 : band()),
    view = [x, win.up ? y - h * 0.14 : y, w, h], // held upright, the money and the buttons lie over its top
    picture = () =>
      scene(v, wide, band(), {view, up: news, crowd: !close, extra: news && !calm ? confetti(40, view) : ''});
  up(
    'shop',
    `<div class="shop"><div class="see">${now ? wearing(shelf.id, swapped(shelf, tried), picture) : picture()}</div>` +
      `<button class="round back" data-back aria-label="Back to the bookings">${ic('back')}</button>${purse()}` +
      `<div class="sell"><nav>${SHELVES.map(({name, icon}, k) => `<button class="round" data-shelf="${k}" aria-label="${name}" aria-pressed="${k === on}">${ic(icon)}</button>`).join('')}</nav>` +
      `<div class="shelf">${shelf.items
        .map(({id, name, price}) => {
          const own = owns(id),
            used = own && inUse(shelf, id);
          return `<button data-thing="${id}" aria-pressed="${id === tried || used}" aria-label="${name}, ${own ? (used ? 'in use' : 'yours') : price + ' coins'}" class="${own ? 'own' : ''}${!own && price > money() ? ' dear' : ''}${id === tried ? ' try' : ''}">${PICTURE[shelf.id](id)}<span class="${own ? 'tick' + (used ? ' on' : '') : 'coins'}">${own ? ic('ok') : coins(price)}</span></button>`;
        })
        .join('')}</div>` +
      `<button class="main" data-buy ${now ? '' : 'hidden'} ${now && now.price > money() ? 'disabled' : ''} aria-label="Buy ${now?.name}">${now ? coins(now.price) : ''}</button></div></div>`,
  );
}

$('card').addEventListener('click', e => {
  if (g || flow.busy) return;
  const hit = q => e.target.closest(q)?.dataset;
  const gig = hit('[data-gig]'),
    at = hit('[data-shelf]'),
    item = hit('[data-thing]');
  if (gig) return perform(offers()[gig.gig]);
  if (hit('[data-shop]')) return openShop();
  if (hit('[data-back]')) return gigs();
  if (at) {
    on = +at.shelf;
    tried = '';
    return shop();
  }
  if (item) {
    if (owns(item.thing)) {
      use(SHELVES[on], item.thing);
      dressUp();
      tried = '';
    } else tried = tried === item.thing ? '' : item.thing;
    return shop();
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
export function highKey(view) {
  if (view === 'gigs') perform(offers()[0]);
  else if (view === 'shop') gigs();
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
