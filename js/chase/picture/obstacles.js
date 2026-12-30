// What stands in your way, drawn: the kinds (../kinds/) call these from their draw(). l: the lane, 0 to 2. z: beats ahead.

import {put, shadow} from './sprites.js';

const THINGS = ['amps', 'car', 'drum'],
  clear = plain => ({air: 0, plain}); // no air before them at any distance: this is a game
// which: the number of the thing
export function thing(which, l, z) {
  shadow(l - 1, z, 0.76);
  put(THINGS[which % 3], l - 1, z, clear('#7a2c5e'));
}
export const ramp = (l, z) => put('ramp', l - 1, z, clear('#ffd05a'));
export function helmet(l, z) {
  shadow(l - 1, z, 0.42);
  put('helmet', l - 1, z, clear('#f2577f'));
}
export function barrier(l, z) {
  shadow(l - 1, z, 0.8);
  put('barrier', l - 1, z, clear('#d9482b'));
}
export function gate(l, z) {
  shadow(l - 1, z, 0.76);
  put('gate', l - 1, z, clear('#d9482b'));
}
export function wall(it, z) {
  if (it.broken) return;
  shadow(0, z, 3.2);
  put('wall', 0, z, clear('#c9553a'));
  if (it.crack) for (const x of [-0.95, 0.1, 1.05]) put('crack', x, z, {...clear(), mirror: x > 1});
}
