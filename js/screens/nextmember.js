// Who comes next: a shadow that takes on its colours from the feet up, with a dot for each thing that brings them: the sign of the skill, coral once it is done.
// It stands on the result card (cards.js) and on the last page of a sitting (play/rehearsal.js).

import {MEMBERS} from '../content/members.js';
import {ic} from '../draw/art.js';
import {member, shadow} from '../draw/people.js';

// i: the member. was and have: the dots filled before, and now. What came since then pops in. cls: where it stands, for style.css
export function nextCard(i, was, have, cls = 'nm') {
  const {name, icon, dots} = MEMBERS[i],
    [left, top, w, h] = [-60, -166, 120, 170],
    lit = (h * have) / dots, // so much of them has its colours
    dot = (_, k) => `<i class="${k < have ? 'ok' : ''}${k >= was && k < have ? ' pop' : ''}">${ic(icon)}</i>`;
  return (
    `<div class="${cls}" role="img" aria-label="Next: ${name.toLowerCase()}, ${have} of ${dots}"><svg viewBox="${left} ${top} ${w} ${h}">${shadow(i)}` +
    (lit
      ? `<svg x="${left}" y="${top + h - lit}" width="${w}" height="${lit}" viewBox="${left} ${top + h - lit} ${w} ${lit}">${member(i)}</svg>`
      : '') +
    `</svg>` +
    `<div>${Array.from({length: dots}, dot).join('')}</div></div>`
  );
}
