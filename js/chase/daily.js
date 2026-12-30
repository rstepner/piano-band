// The route of the day: the first run of a day from the Chase sign. It is the same route at the same speed for everybody, and it is tried once. After it the sign gives free runs.
// save.chase.route: [day, metres]: the last one you tried. save.chase.dayBest: the best of all days.

import {save, store, today} from '../state.js';
import {many} from '../util.js';
import {on} from './bus.js';

const SPEED = 80; // beats a minute at its start

const tried = () => save.chase.route?.[0] === today();
const seedOf = day => +day.replaceAll('-', ''); // 20260115

let day = ''; // of the route that is being tried, or '' in any other run
function keep(metres) {
  save.chase.route = [day, metres];
  save.chase.dayBest = Math.max(save.chase.dayBest || 0, metres);
  store();
}
on('begin', ({run}) => {
  day = run.seed === seedOf(today()) && !tried() ? today() : '';
  if (day) keep(0); // from here on it is tried, also when the page is closed in the middle
});
on('over', ({facts}) => {
  if (!day) return;
  facts.daily = {best: save.chase.dayBest}; // before this run
  keep(facts.metres);
  day = '';
});
// left before its end: the metres so far count
export function leftAt(metres) {
  if (day) keep(metres);
  day = '';
}

// what the sign opens the chase with (openChase() in chase.js)
export const fromSign = {
  free: tried, // a free run is for what the player chooses
  route: () => (tried() ? {} : {seed: seedOf(today()), start: SPEED}),
  line: () =>
    tried()
      ? `A free run. You did ${many(save.chase.route[1], 'metre')} on today's route.`
      : 'This is the route of the day. You have one try.',
};
