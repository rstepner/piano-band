// Your money, and what you bought with it. Every drawing of the band asks look() what it wears.
// save.coins: the money. save.own: ids of what you bought. save.look: what is in use on each shelf: an id, or a list of them on the stage.

import {save, store} from '../state.js';

export const money = () => save.coins || 0;
export function earnCoins(n) {
  save.coins = money() + n;
  store();
}
export const owns = id => !!save.own?.includes(id);

let trying = null; // a shelf with something else on it, for one picture
export const look = shelf => trying?.[shelf] ?? save.look?.[shelf] ?? (shelf === 'stage' ? [] : '');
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
export const inUse = (shelf, id) => (shelf.gear ? owns(id) : [look(shelf.id)].flat().includes(id));
export function use(shelf, id) {
  if (shelf.gear) return;
  (save.look ||= {})[shelf.id] = swapped(shelf, id);
  store();
}
// buys it and puts it to use. False: too dear
export function buy(shelf, {id, price}) {
  if (owns(id) || money() < price) return false;
  save.coins -= price;
  (save.own ||= []).push(id);
  if (!inUse(shelf, id)) use(shelf, id);
  store();
  return true;
}
