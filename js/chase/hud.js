// The small signs at the lower edge that say how the run stands. To add one, put a function in the list: it gets the run and gives html, or '' for nothing.
// All of them are asked once a frame, and drawn only when something changed.

import {CREAM, PINK, PLUM} from './picture/view.js';

const LINE = `stroke="${PLUM}" stroke-linecap="round" stroke-linejoin="round"`;
// the helmet as you wear it. Without it only its outline is left
const helmet = ({hat}) =>
  `<svg viewBox="0 0 52 42">${
    hat
      ? `<path d="M4 30C3 12 14 3 26 3s23 9 22 27l-6 4H9z" fill="${PINK}"/><path d="M33 4c10 3 16 12 15 26l-6 4h-7c5-9 4-20-2-30z" fill="#d13d66"/><path d="M13 13l5-3 1 12-7 1zM23 8h7l1 14h-9zM35 10l5 4 2 9-7-1z" fill="${PLUM}"/><path d="M6 28q20 4 40 0" fill="none" stroke="${CREAM}" stroke-width="2.5"/><path d="M4 30C3 12 14 3 26 3s23 9 22 27l-6 4H9z" fill="none" ${LINE} stroke-width="2.5"/><path d="M12 35q4 6 10 1M40 35q-4 6-10 1" fill="none" ${LINE} stroke-width="2"/>`
      : `<path d="M4 30C3 12 14 3 26 3s23 9 22 27l-6 4H9z" fill="${CREAM}" fill-opacity=".8" ${LINE} stroke-width="2.5" stroke-dasharray="4 5"/>`
  }</svg>`;

// the road between the van and you: it comes nearer from the left. Nothing while it is not there yet
const gap = ({gap, calm}) =>
  calm
    ? ''
    : `<svg class="gap" viewBox="0 0 150 40"><path d="M3 36h144" ${LINE} stroke-width="2.5"/><path d="M12 36h9M42 36h9M72 36h9M102 36h9" stroke="${CREAM}" stroke-width="1"/><g transform="translate(${4 + 15 * (5 - gap)})"><path d="M2 31V11q0-5 5-5h16l9 11 2 3v11z" fill="#4f3f94"/><path d="M2 17V11q0-5 5-5h16l8 11z" fill="#d9cff0"/><path d="M20 9h3l6 8h-9zM6 9h10v7H6z" fill="#27325f"/><path d="M2 31V11q0-5 5-5h16l9 11 2 3v11z" fill="none" ${LINE} stroke-width="2.2"/><circle cx="33" cy="24" r="2" fill="#ffd05a"/><g fill="${CREAM}" stroke="${PLUM}" stroke-width="3.5"><circle cx="10" cy="31.5" r="3.5"/><circle cx="26" cy="31.5" r="3.5"/></g></g><g fill="none" ${LINE} stroke-width="2.2"><circle cx="117" cy="29" r="6"/><circle cx="139" cy="29" r="6"/><path d="M117 29l6-11 6 11h-12M123 18h12l4 11M129 29l7-13h3" stroke="#1f8f86"/><path d="M124 17l3-7 8 6M125 17l5 6-2 6"/></g><path d="M124 16l3-7 5 1 1 5z" fill="${CREAM}" ${LINE} stroke-width="1.5"/><circle cx="131" cy="6" r="4.5" fill="${PINK}" ${LINE} stroke-width="2"/></svg>`;

const SIGNS = [helmet, gap];
let drawn;
export function drawHud(box, run) {
  const html = run ? SIGNS.map(f => f(run)).join('') : '';
  if (html !== drawn) box.innerHTML = drawn = html;
}
