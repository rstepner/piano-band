// Bookings: short paid gigs, one tune each and one take. This deals them, pays them, and says what comes after.
// save.book: offer, the gigs on the list, each {id, place}: a tune and where it is played. played: the tunes since the last shuffle. known: all that were open the last time you looked.

import {flow, save, setSeq, store} from '../state.js';
import {BOOKINGS} from '../content/bookings.js';
import {byId} from '../content/pieces.js';
import {SHELVES} from '../content/shop.js';
import {BOOKED} from '../content/venues.js';
import {say} from '../draw/stage.js';
import {UNHEARD, buttons, result} from '../screens/cards.js';
import {play} from './run.js';
import {isOpen} from './progress.js';
import {count, gigScore, stars} from './score.js';
import {seqShow} from './sets.js';
import {bonus, earnCoins, owns} from './shop.js';

const SHOWN = 3, // gigs on the list
  FEE = [20, 40, 60]; // for a tune of level 1, 2 and 3. What the band wears and plays on adds to it: bonus() in shop.js. Each star is a tip of a quarter more. With under half of the notes right it pays half, and with under a quarter nothing.

// They come once the band leaves the garage.
export const bookingsOpen = () => isOpen(1);
// A booking opens with your career, and some also ask for a thing from the shop.
const reached = p => isOpen(p.opens),
  ready = p => reached(p) && (!p.gear || owns(p.gear));
const songOf = id => BOOKINGS.find(p => p.id === id);
export const fee = id => FEE[songOf(id).level - 1] + bonus();
// what each star adds, in whole coins
export const tip = id => Math.round(fee(id) / 4);
// its whole name, without who wrote it
export const titleOf = id => byId(id).t.split(' (')[0];
const pick = list => list[(Math.random() * list.length) | 0];

// The gigs on the list. A tune comes back only when all the others were played, so the list gets short before a new shuffle.
export function offers() {
  const b = (save.book ||= {offer: [], played: []}),
    all = BOOKINGS.filter(ready),
    news = all.filter(p => b.known && !b.known.includes(p.id)),
    isNew = o => news.some(p => p.id === o.id);
  b.offer = b.offer.filter(o => all.includes(songOf(o.id)));
  // your career or the shop opened something: one of the new ones is on the list at once
  if (news.length && b.offer.length === SHOWN && !b.offer.some(isNew)) b.offer.pop();
  b.known = all.map(p => p.id);
  const fresh = () => all.filter(p => !b.played.includes(p.id) && !b.offer.some(o => o.id === p.id));
  let last = '';
  if (!b.offer.length && !fresh().length) {
    last = b.played.at(-1); // not the same tune twice in a row
    b.played = [];
  }
  while (b.offer.length < SHOWN) {
    const left = fresh(),
      p = (!b.offer.some(isNew) && pick(left.filter(isNew))) || pick(left.filter(p => p.id !== last)) || left[0];
    if (!p) break;
    const free = p.places.filter(x => !b.offer.some(o => o.place === x));
    b.offer.push({id: p.id, place: pick(free.length ? free : p.places)});
  }
  store();
  return b.offer;
}

// What you could play next but cannot yet, as {id, place} and thing, what it asks for from the shop, the cheapest first.
// When there is none, the first one your career opens later, with after: the venue whose gig opens it. Or nothing at all.
const PRICE = Object.fromEntries(SHELVES.flatMap(s => s.items).map(x => [x.id, x]));
export function shut() {
  const card = p => ({id: p.id, place: p.places[0]}),
    [dear] = BOOKINGS.filter(p => reached(p) && !ready(p)).sort((a, b) => PRICE[a.gear].price - PRICE[b.gear].price),
    later = BOOKINGS.find(p => !reached(p));
  return dear ? {...card(dear), thing: PRICE[dear.gear]} : later && {...card(later), after: later.opens - 1};
}
// the booking a thing of the shop opens, if your career is far enough for it
export const opened = thing => BOOKINGS.find(p => p.gear === thing && reached(p));

// o: a gig on the list, or the one you played just now
export function perform(o) {
  const p = byId(o.id);
  flow.booking = o;
  setSeq({v: o.place, booking: o, k: 0, res: [], joined: '', items: [{p, say: [titleOf(o.id), BOOKED[o.place]]}]});
  seqShow();
  play();
}
export const performAgain = () => perform(flow.booking);

// The tune is over. Played again, it pays only what it is better than before. When it pays nothing at all, the booking stays on the list.
export function paid(s) {
  const o = s.booking,
    b = save.book,
    {first, steady, held} = gigScore(s.res),
    won = stars({first, steady, held}),
    [{silent}] = s.res,
    lost = first < 0.25,
    full = fee(o.id),
    pay = lost ? 0 : (first < 0.5 ? Math.round(full / 2) : full) + tip(o.id) * count(won),
    more = Math.max(0, pay - (o.paid || 0));
  if (!lost) {
    if (!b.played.includes(o.id)) b.played.push(o.id);
    b.offer = b.offer.filter(x => x.id !== o.id);
  }
  o.paid = (o.paid || 0) + more;
  earnCoins(more);
  if (silent) say(...UNHEARD);
  else say(`${more} coins`, `${titleOf(o.id)}, ${BOOKED[o.place]}.${s.joined}`);
  flow.pending = 'booking';
  flow.played = false;
  buttons();
  result(won, null, o.place, null, more, null, silent);
}
