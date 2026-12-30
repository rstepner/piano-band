// The small signs at the lower edge that say how the run stands. To add one, put a function in the list: it gets the run and gives html, or '' for nothing.
// All of them are asked once a frame, and drawn only when something changed.

import {CREAM, PINK, PLUM} from './picture/view.js';

const helmet = ({hat}) =>
  `<svg viewBox="0 0 52 40"><path d="M4 30a22 22 0 0 1 44 0z" fill="${hat ? PINK : CREAM}" stroke="${PLUM}" stroke-width="3" ${hat ? '' : 'stroke-dasharray="5 5"'}/><path d="M2 31h48" stroke="${PLUM}" stroke-width="4" stroke-linecap="round"/></svg>`;

const SIGNS = [helmet];
let drawn;
export function drawHud(box, run) {
  const html = run ? SIGNS.map(f => f(run)).join('') : '';
  if (html !== drawn) box.innerHTML = drawn = html;
}
