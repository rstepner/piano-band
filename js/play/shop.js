// Your money, and what you bought with it. Every drawing of the band asks look() what it wears.
// save.coins: the money. save.own: ids of what you bought. save.look: what is in use on each shelf: an id, or a list of them on a shelf with many.

import {save, store} from '../state.js';
import {SHELVES} from '../content/shop.js';
import {HALL} from '../content/venues.js';
import {gigPassed} from './progress.js';

export const money = () => save.coins || 0;
// The first ones of all say what they are for: earnCoins() returns that line, or '' from then on.
export function earnCoins(n) {
  const first = n > 0 && !money() && !save.own?.length;
  save.coins = money() + n;
  store();
  return first ? 'Coins buy clothes, pianos, lights and new sounds for the band.' : '';
}
// What a booking or a gig pays goes by the notes that were right first time, in four steps: with a quarter of them right it pays a quarter of its fee, and all of it when nearly every note was right.
const STEPS = [
  [0.95, 1],
  [0.75, 0.75],
  [0.5, 0.5],
  [0.25, 0.25],
];
const share = first => STEPS.find(([from]) => first >= from - 1e-9)?.[1] || 0;
// what each star adds to a fee, in whole coins
export const tipOf = fee => Math.round(fee / 4);
// first: how much was right first time, as gigScore() gives it. n: the stars. Under a quarter of the notes there is no pay at all.
export const payFor = (fee, first, n) => share(first) && Math.round(fee * share(first)) + tipOf(fee) * n;
const PRIZES = SHELVES.flatMap(s => s.items.filter(x => x.prize).map(x => [s.id, x.id])); // [shelf, thing]
export const owns = id => (PRIZES.some(x => x[1] === id) ? gigPassed(HALL) : !!save.own?.includes(id));
// Thing id does for a booking that asks for gear: it is on the same shelf, and pays as much or more.
export function serves(id, gear) {
  const on = SHELVES.find(s => s.items.some(x => x.id === gear)).items,
    pays = id => on.find(x => x.id === id)?.pays;
  return pays(id) >= pays(gear);
}
// you own gear, or something better from its shelf
export const enough = gear => SHELVES.some(s => s.items.some(x => owns(x.id) && serves(x.id, gear)));

const MANY = SHELVES.filter(s => s.many).map(s => s.id);
let trying = null; // a shelf with something else on it, for one picture
export const look = shelf => trying?.[shelf] ?? save.look?.[shelf] ?? (MANY.includes(shelf) ? [] : '');
// what f() draws, with this look on one shelf
export function wearing(shelf, own, f) {
  trying = {[shelf]: own};
  try {
    return f();
  } finally {
    trying = null;
  }
}
// what is in use on a shelf once thing id is put there, or taken away when it was there
export function swapped({id: shelf, many}, id) {
  const now = look(shelf);
  if (many) return now.includes(id) ? now.filter(x => x !== id) : [...now, id];
  return now === id ? '' : id;
}
export const inUse = (shelf, id) => [look(shelf.id)].flat().includes(id);
// how much more a booking pays for all that is in use, in percent of its fee: so a harder tune always pays clearly more
export const bonus = () =>
  SHELVES.flatMap(s => s.items.filter(x => inUse(s, x.id))).reduce((sum, x) => sum + (x.pays || 0), 0);
export function use(shelf, id) {
  (save.look ||= {})[shelf.id] = swapped(shelf, id);
  store();
}
// for the finale you get dressed as in the dream
export function wearPrizes() {
  Object.assign((save.look ||= {}), Object.fromEntries(PRIZES));
  store();
}
// buys it and puts it to use. False: too dear, or not for sale
export function buy(shelf, {id, price, prize}) {
  if (prize || owns(id) || money() < price) return false;
  save.coins -= price;
  (save.own ||= []).push(id);
  if (!inUse(shelf, id)) use(shelf, id);
  store();
  return true;
}
