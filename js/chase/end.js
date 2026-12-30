// The page after a run, over the lower part of the road. To say more, add a section to the list: it gets the facts of the run (finish() in run.js,
// and what the listeners put in) and gives a line of html, or '' when it has nothing to say. There is room for about four lines.

import {many} from '../util.js';

const metres = ({metres}) => `<h2>${many(metres, 'metre')}</h2>`;
const best = ({metres, best}) => (metres > best ? '<p>Your best yet.</p>' : best ? `<p>Your best is ${best}.</p>` : '');
const again = () => '<p class="next">Press any key to go again.</p>';

const SECTIONS = [
  metres,
  best,
  // what comes next is the last line
  again,
];
export const endPage = facts => SECTIONS.map(f => f(facts)).join('');
