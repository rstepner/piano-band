// Bookings: short paid gigs, one tune each and one take. This deals them, pays them, and says what comes after.
// save.book: offer, the gigs on the list, each {id, place}: a tune and where it is played, with paid and jobDone once it was: what it paid for the notes, and that the tip for its job is paid. played: the tunes since the last shuffle. known: all that were open the last time you looked.

import {flow, save, seq, setSeq, store, to} from '../state.js';
import {BOOKINGS} from '../content/bookings.js';
import {byId} from '../content/pieces.js';
import {SHELVES} from '../content/shop.js';
import {BOOKED} from '../content/venues.js';
import {say} from '../draw/stage.js';
import {jobOf, staying} from './jobs.js';
import {isOpen} from './progress.js';
import {UNHEARD, count, gigScore, stars, tellApart} from './score.js';
import {seqShow} from './sets.js';
import {bonus, earnCoins, enough, payFor, serves, tipOf} from './shop.js';
import {tellHow} from './tale.js';
import {buttons} from '../screens/page.js';
import {any} from '../util.js';

const SHOWN = 3, // gigs on the list
  FEE = [20, 40, 60]; // for a tune of level 1, 2 and 3. What the band wears and plays on adds a share of it: bonus() in shop.js. Each star is a tip of a quarter more. How much of the fee is paid goes by the notes: payFor() there.

// They come once the band leaves the garage.
export const bookingsOpen = () => isOpen(1);
// A booking opens with your career, and some also ask for a thing from the shop, or a better one from its shelf.
const reached = p => isOpen(p.opens),
  ready = p => reached(p) && (!p.gear || enough(p.gear));
const songOf = id => BOOKINGS.find(p => p.id === id);
export const fee = id => Math.round(FEE[songOf(id).level - 1] * (1 + bonus() / 100));
export const tip = id => tipOf(fee(id));
// its whole name, without who wrote it
export const titleOf = id => byId(id).t.split(' (')[0];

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
      p = (!b.offer.some(isNew) && any(left.filter(isNew))) || any(left.filter(p => p.id !== last)) || left[0];
    if (!p) break;
    const free = p.places.filter(x => !b.offer.some(o => o.place === x));
    b.offer.push({id: p.id, place: any(free.length ? free : p.places)});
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
// the first booking a thing of the shop would open now, if your career is far enough for it
export const opened = thing => BOOKINGS.find(p => reached(p) && !ready(p) && serves(thing, p.gear));

// o: a gig on the list, or the one you played just now
export function perform(o) {
  const p = byId(o.id),
    job = jobOf(o.place);
  flow.booking = o;
  setSeq({
    v: o.place,
    booking: o,
    job,
    over: paid,
    k: 0,
    res: [],
    joined: '',
    next(st) {
      wantMore(this, st);
    },
    items: [
      {
        gen: () => (seq.job?.id === 'wait' ? staying(p) : p), // the long note of the wedding is drawn anew each time
        say: [titleOf(o.id), job ? `${BOOKED[o.place]}. ${job.asks}` : BOOKED[o.place]],
      },
    ],
  });
  seqShow();
  to.play();
}
export const performAgain = () => perform(flow.booking);

// The tune is over, and st are its numbers. At the party, with the notes star and the timing star, they want it again, faster. The first time is paid before that, so leaving then loses nothing.
const FASTER = 1.12; // times the printed speed. A number to tune
function wantMore(s, st) {
  s.res.push(st);
  if (s.k) return;
  s.items.length = 1; // from the top: the second time has to be earned anew
  s.pay = null;
  const [right, inTime] = stars(gigScore([st]));
  if (s.job?.id !== 'again' || !right || !inTime) return;
  const {id} = s.booking;
  s.items.push({p: byId(id), speed: FASTER, say: ['Once more, faster!', titleOf(id)]});
  s.pay = payNotes(s);
}
// What the notes and the stars bring, by the first time through. Played again, it pays only what it is better than before. When it pays nothing at all, the booking stays on the list.
function payNotes(s) {
  const o = s.booking,
    b = save.book,
    {first, steady, held} = gigScore(s.res.slice(0, 1)),
    won = stars({first, steady, held}),
    pay = payFor(fee(o.id), first, count(won)),
    more = Math.max(0, pay - (o.paid || 0));
  if (pay) {
    if (!b.played.includes(o.id)) b.played.push(o.id);
    b.offer = b.offer.filter(x => x.id !== o.id);
  }
  o.paid = (o.paid || 0) + more;
  return {won, pay, more, first: earnCoins(more)};
}
// All of it is over. The result is that of the first time.
function paid(s) {
  const o = s.booking,
    {won, pay, more, first} = s.pay || payNotes(s),
    [{silent, said}] = s.res,
    did = pay && s.did ? s.job.did : '', // what a guest says
    extra = did && !o.jobDone ? tip(o.id) : 0, // the tip for the job, once for each booking
    sum = more + extra;
  if (did) o.jobDone = 1;
  const words = first || earnCoins(extra);
  if (first && extra) earnCoins(extra);
  if (s.res.length > 1) {
    tellApart(s.res.slice(0, 1));
    tellHow(said);
  }
  if (silent) say(...UNHEARD);
  else say(`${sum} coins`, `${titleOf(o.id)}, ${BOOKED[o.place]}. ${did && did + ' '}${words}${s.joined}`);
  flow.pending = 'booking';
  flow.played = false;
  buttons();
  to.result(won, null, o.place, null, {more: sum, words, did}, null, silent);
}
