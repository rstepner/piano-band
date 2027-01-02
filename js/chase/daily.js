// The route of the day: a minute on the same road for everybody. It begins at the same speed, and then the speed follows you (follow() in road.js). The warm-up plays it, and so does the Chase sign the first time of a day. The first ride counts, wherever it was. After it the sign gives free runs.
// save.chase.route: [day, metres]: the last one you tried. save.chase.minute: the best of all days. (dayBest in older saves is from before it was a minute.)

import {save, store, today} from '../state.js';
import {many} from '../util.js';
import {on} from './bus.js';
import {story} from './story.js';

const SPEED = 80, // beats a minute at its start
  SECS = 60;

const tried = () => save.chase.route?.[0] === today();
const seedOf = day => +day.replaceAll('-', ''); // 20260115

let day = ''; // of the route that is being tried, or '' in any other run
function keep(metres) {
  save.chase.route = [day, metres];
  save.chase.minute = Math.max(save.chase.minute || 0, metres);
  store();
}
on('begin', ({run}) => {
  day = run.seed === seedOf(today()) && !tried() ? today() : '';
  if (day) keep(0); // from here on it is tried, also when the page is closed in the middle
});
on('over', ({facts}) => {
  if (!day) return;
  facts.daily = {best: save.chase.minute}; // before this run
  keep(facts.metres);
  day = '';
});
// left before its end: the metres so far count
export function leftAt(metres) {
  if (day) keep(metres);
  day = '';
}

export const routeToday = () => ({seed: seedOf(today()), start: SPEED, secs: SECS});
// what the sign opens the chase with (openChase() in chase.js)
export const fromSign = {
  free: tried, // a free run is for what the player chooses
  route: () => (tried() ? {} : routeToday()),
  line: () => (tried() ? `A free run. You did ${many(save.chase.route[1], 'metre')} on today's route.` : story()),
};
