// The soloist of your band comes with a flute, and takes up another instrument in each place of the tour (WON). For a tune they take the one that goes with it, if they have it by then.
// At the open mic you play for somebody else, who has them all.

import {save} from '../state.js';

// What the gigs from the send-off on bring, in the order of the road. from: the place in VENUE of that gig. why: what brought it. icon: the sign of that skill. Vienna has none yet: there is no drawing for a fifth one.
export const WON = [
  {plays: 'violin', name: 'Violin', from: 4, why: 'you played minor keys and fast runs', icon: 'scales'},
  {plays: 'sax', name: 'Sax', from: 5, why: 'you played off the beat', icon: 'tune'},
  {plays: 'cello', name: 'Cello', from: 6, why: 'your left hand went wide, with the pedal', icon: 'chords'},
];
// A gig that was passed opened the next place, and so did the dream for those it skipped.
const has = x => save.open > x.from;
export const nextWon = () => WON.find(x => !has(x));
const newest = () => WON.findLast(has)?.plays || 'flute';

// The tunes for each. A tune that is not here goes by its style (the bookings, and your own song), and the others get the flute.
const TUNES = {
  sax: 'saintsEven walkC rag L22b L23b bluesOne bluesThree L23c L24b L25b sg3',
  violin:
    'surprise tell restHalf restYe lavender yankee minuet L1b L3b L7b L11b nowell L14b L15b L15c L16b L20b L30b L31b sg2 finale',
  cello: 'nunSich largo elise prelude king moonEasy L19b L21b L32b chopinAll L33b bk1 own-hall',
};
const STYLES = {jazz: 'sax', classical: 'violin'};
const suits = p =>
  Object.keys(TUNES).find(k => TUNES[k].split(' ').includes(p.id)) ||
  STYLES[p.style || p.id?.match(/^own-(.*)/)?.[1]] ||
  'flute';
const soloFor = p => {
  const x = WON.find(x => x.plays === suits(p));
  return !x || p.duet || p.guest || has(x) ? suits(p) : 'flute';
};

// The one in hand now. It stays until another tune needs another one.
export let solo = newest();
// for tune p, or without one the newest there is, for a picture of the band
export const takeUp = p => (solo = p ? soloFor(p) : newest());
