// The kinds of obstacles. To add one, make a file for it here and put it in the list. The last one that says it comes is the one that comes. When each one has its turn is in ../route.js.
// A kind has:
// comes(run): is it its turn? run.n is how many came before.
// make(run): the obstacle, an object of its own. All chance is run.rnd(). room: beats it needs on top of the usual gap. bar: it stands on the first beat of a bar. The run adds kind, beat (when you reach it), slips and off.
// ask(it, run): put up its signs, with show() from moves.js. Called once, when the obstacle before it is gone.
// reads(it, run), if it has one: how many seconds it takes to read its signs. It comes no sooner. Called once, after ask().
// key(it, {m, v, t}, run): a key went down. Say what it was with right() or wrong(), and mark() the signs. off of the obstacle is how near the beat you were.
//   Is there nothing more to do for it, rush() from moves.js takes you past it at once.
// tick(it, left, run), if it has one: once a frame, left: beats until you reach it.
// sound(it, left, {beat, t, per, run}), if it has one: what it adds to a beat that is given out now and sounds at t.
// away(it, left), if it has one: is the band silent so many beats before you reach it?
// shift of the obstacle, if it has one: so many beats later its last key may still come.
// reach(it, run): you are there. True: you get through. False: you are hit.
// draw(it, z, s): its picture z beats ahead, or behind you when below 0 (picture/view.js). s: the run.

import lanes from './lanes.js';
import leap from './leap.js';
import tunnel from './tunnel.js';
import wall from './wall.js';

export const KINDS = [
  lanes,
  wall,
  // what is played in time
  leap,

  // what is played by ear
  tunnel,
];
export const kindFor = run => KINDS.findLast(k => k.comes(run));
