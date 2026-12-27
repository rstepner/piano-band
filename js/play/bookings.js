// Bookings: short paid gigs, one tune each and one take. This deals them, pays them, and says what comes after.
// save.book: offer, the gigs on the list, each {id, place}: a tune and where it is played. played: the tunes since the last shuffle.

import {flow, save, setSeq, store} from '../state.js';
import {BOOKINGS} from '../content/bookings.js';
import {byId} from '../content/pieces.js';
import {BOOKED} from '../content/venues.js';
import {say} from '../draw/stage.js';
import {buttons, result} from '../screens/cards.js';
import {play} from './run.js';
import {isOpen} from './progress.js';
import {count, gigScore, stars} from './score.js';
import {seqShow} from './sets.js';
import {earnCoins} from './shop.js';

const SHOWN = 3, // gigs on the list
  FEE = [20, 40, 60]; // for a tune of level 1, 2 and 3. Each star is a tip of a quarter more, and a tune that went mostly wrong pays half.

// They come once the band leaves the garage.
export const bookingsOpen = () => isOpen(1);
// the hardest tunes you get: level 2 from the bar tour on, level 3 from the studio on
const level = () => (isOpen(3) ? 3 : isOpen(2) ? 2 : 1);
const songOf = id => BOOKINGS.find(p => p.id === id);
export const fee = id => FEE[songOf(id).level - 1];
// its whole name, without who wrote it
export const titleOf = id => byId(id).t.split(' (')[0];
const pick = list => list[(Math.random() * list.length) | 0];

// The gigs on the list. A tune comes back only when all the others were played, so the list gets short before a new shuffle.
export function offers() {
  const b = (save.book ||= {offer: [], played: []}),
    all = BOOKINGS.filter(p => p.level <= level());
  b.offer = b.offer.filter(o => songOf(o.id));
  const fresh = () => all.filter(p => !b.played.includes(p.id) && !b.offer.some(o => o.id === p.id));
  let last = '';
  if (!b.offer.length && !fresh().length) {
    last = b.played.at(-1); // not the same tune twice in a row
    b.played = [];
  }
  while (b.offer.length < SHOWN) {
    const left = fresh(),
      p = pick(left.filter(p => p.id !== last)) || left[0];
    if (!p) break;
    const free = p.places.filter(x => !b.offer.some(o => o.place === x));
    b.offer.push({id: p.id, place: pick(free.length ? free : p.places)});
  }
  store();
  return b.offer;
}
export const nextPlace = () => offers()[0].place;

// o: a gig on the list, or the one you played just now
export function perform(o) {
  const p = byId(o.id);
  flow.booking = o;
  setSeq({v: o.place, booking: o, k: 0, res: [], joined: '', items: [{p, say: [titleOf(o.id), BOOKED[o.place]]}]});
  seqShow();
  play();
}
export const performAgain = () => perform(flow.booking);

// The tune is over. Played again, it pays only what it is better than before.
export function paid(s) {
  const o = s.booking,
    b = save.book,
    {first, steady, held} = gigScore(s.res),
    won = stars({first, steady, held}),
    full = fee(o.id),
    pay = (first < 0.5 ? full / 2 : full) + (full / 4) * count(won),
    more = Math.max(0, pay - (o.paid || 0));
  if (!b.played.includes(o.id)) b.played.push(o.id);
  b.offer = b.offer.filter(x => x.id !== o.id);
  o.paid = (o.paid || 0) + more;
  earnCoins(more);
  say(`${more} coins`, `${titleOf(o.id)}, ${BOOKED[o.place]}.${s.joined}`);
  flow.pending = 'booking';
  flow.played = false;
  buttons();
  result(won, null, o.place, null, more);
}
