// Signing the record deal, 7 seconds: the paper comes up, everybody signs, and the band plays a chord.

import {ic} from '../draw/art.js';
import {MEMBERS} from '../content/members.js';
import {leftToRight, nod, together, whole} from './set.js';
import {chord, stamp, tap} from './sounds.js';

const HAND = [
  'm2 20q14-14 24-2t22-6',
  'm2 20q8-16 18-2t26-4',
  'm2 18q16-12 22-2t24-4',
  'm2 20q10-14 18-2t24-6',
  'm2 16q12 10 20-4t24 2',
];

// place: the studio. band: who is in
export function deal({place, band}) {
  const signs = ['you', ...leftToRight(band).map(i => MEMBERS[i].icon)];
  return {
    html:
      whole(place, band.length) +
      `<div class="paper"><h2>Record deal</h2><i class="words"></i><div>${signs
        .map(
          (icon, k) =>
            `<span class="d-sign">${ic(icon)}<svg viewBox="0 0 50 26" aria-hidden="true"><path d="${HAND[k].replace('m', 'M')}"/></svg></span>`,
        )
        .join('')}</div></div>`,
    length: 7000,
    last: 5000,
    act({all, move, cue}) {
      leftToRight(band).forEach((i, k) => nod(move, '.m' + i, 300 + k * 300));
      nod(move, '.me', 1500);
      move('.paper', 1800, 600, [{transform: 'translateY(120vh) rotate(9deg)'}, {transform: 'rotate(-3deg)'}], {
        easing: 'cubic-bezier(.2,.8,.3,1)',
      });
      cue(tap, 2300);
      const list = all('.d-sign');
      list.forEach((el, k) => {
        const t = 2700 + (k * 1800) / list.length;
        move(el, t, 200, [
          {opacity: 0, transform: 'scale(2.2)'},
          {opacity: 1, transform: 'none'},
        ]);
        cue(stamp(Math.max(0, 5 - list.length) + k), t + 180);
      });
      cue(chord('C', band), 5400);
      together(move, band, 5400);
    },
  };
}
