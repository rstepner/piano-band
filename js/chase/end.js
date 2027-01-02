// The page after a run, over the lower part of the road. To say more, add a section to the list: it gets the facts of the run (finish() in run.js,
// and what the listeners put in) and gives a line of html, or '' when it has nothing to say. There is room for about five short lines on a phone.

import {many} from '../util.js';
import {ending} from './story.js';

const metres = facts => `<h2>${many(facts.metres, 'metre')} <small>${ending(facts)}</small></h2>`;
// only of free runs: the route of the day has a best of its own
const best = ({metres, best, goal}) =>
  !goal ? '' : metres > best ? '<p>Your best yet.</p>' : best ? `<p>Your best is ${best}.</p>` : '';
const practised = ({practised}) => (practised ? `<p>${practised}</p>` : ''); // practice.js
const counted = ({counted}) => (counted ? `<p><b>${counted.words}</b></p>` : ''); // practice.js too
const slow = ({slow}) => (slow ? `<p>${slow}</p>` : ''); // reading.js
const coins = ({coins, coinWords}) =>
  coins ? `<p class="paid">+${many(coins, 'coin')}.${coinWords ? ` ${coinWords}` : ''}</p>` : '';
const daily = ({metres, daily}) =>
  daily
    ? `<p>That was the route of the day.${!daily.best ? '' : metres > daily.best ? ' Your best yet.' : ` Your best is ${daily.best}.`}</p>`
    : '';
// what comes next. In the rehearsal the button shows it (chase.js)
const next = ({onward, daily, won}) =>
  onward
    ? ''
    : `<p class="next">Press any key ${daily ? 'to choose a free run' : won ? 'to ride on to the next town' : 'to go again'}.</p>`;

const SECTIONS = [
  metres,
  best,
  practised,
  counted,
  slow,
  coins,
  daily,
  // what comes next is the last line
  next,
];
export const endPage = facts => SECTIONS.map(f => f(facts)).join('');
