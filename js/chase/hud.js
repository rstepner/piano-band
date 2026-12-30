// The small signs at the lower edge that say how the run stands. To add one, put a function in the list: it gets the run and gives html, or '' for nothing.
// All of them are asked once a frame, and drawn only when something changed.

import {CREAM, PINK, PLUM} from './picture/view.js';

const helmet = ({hat}) =>
  `<svg viewBox="0 0 52 40"><path d="M4 30a22 22 0 0 1 44 0z" fill="${hat ? PINK : CREAM}" stroke="${PLUM}" stroke-width="3" ${hat ? '' : 'stroke-dasharray="5 5"'}/><path d="M2 31h48" stroke="${PLUM}" stroke-width="4" stroke-linecap="round"/></svg>`;

// the road between the van and you: it comes nearer from the left
const gap = ({gap}) =>
  `<svg class="gap" viewBox="0 0 150 40"><path d="M4 35h142" stroke="${PLUM}" stroke-width="4" stroke-linecap="round"/><g transform="translate(${4 + 15 * (5 - gap)})"><path d="M2 31V12q0-5 5-5h17l9 11v13z" fill="#4f3f94" stroke="${PLUM}" stroke-width="3" stroke-linejoin="round"/><path d="M20 11h3l6 8h-9z" fill="${CREAM}"/><circle cx="10" cy="31" r="4" fill="${CREAM}" stroke="${PLUM}" stroke-width="3"/><circle cx="26" cy="31" r="4" fill="${CREAM}" stroke="${PLUM}" stroke-width="3"/></g><g fill="none" stroke="${PLUM}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="119" cy="28" r="6"/><circle cx="139" cy="28" r="6"/><path d="M119 28l6-11h9l5 11M126 17l4-6"/></g><circle cx="131" cy="7" r="5" fill="${PINK}" stroke="${PLUM}" stroke-width="2.500"/></svg>`;

const SIGNS = [helmet, gap];
let drawn;
export function drawHud(box, run) {
  const html = run ? SIGNS.map(f => f(run)).join('') : '';
  if (html !== drawn) box.innerHTML = drawn = html;
}
