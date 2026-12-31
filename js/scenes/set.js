// What the scenes share: the picture of a place on the whole screen, and the small moves the band makes in more than one scene.
// In a picture of scene() in draw/places.js, .me is you and .m0, .m1 and so on are the band.

import {ic, tableau} from '../draw/art.js';
import {MEMBERS, SOLOIST} from '../content/members.js';
import {LEFT_TO_RIGHT} from '../draw/people.js';
import {frame, standing} from '../draw/places.js';
import {win} from '../screens/edges.js';

export const whole = (v, n, how) => tableau(v, [win.w, win.h], n, how);
// where member i stands on the screen, in % from the left
export const across = (v, n, i) => {
  const wide = win.w / win.h,
    [x, , w] = frame(v, wide, n);
  return ((standing(v, wide).band[i][0] - x) / w) * 100;
};
export const leftToRight = band => LEFT_TO_RIGHT.filter(i => band.includes(i));
// a name with its sign, on a card
export const tag = (name, icon, more = '', why = '') =>
  `<h2 class="tag" ${more}>${icon ? ic(icon) : ''}<span>${name}${why ? `<small>${why}</small>` : ''}</span></h2>`;

// ---------- moves ----------
export const FADE_IN = [{opacity: 0}, {opacity: 1}],
  FADE_OUT = [{opacity: 1}, {opacity: 0}],
  HOP = [{transform: 'none'}, {transform: 'translateY(-5px)'}, {transform: 'none'}],
  // a card comes up, a little too far, and back
  CARD_IN = [
    {opacity: 0, transform: 'translateY(22px)'},
    {opacity: 1, transform: 'translateY(-4px)', offset: 0.7},
    {opacity: 1, transform: 'none'},
  ];
export const turns = (...list) => list.map(deg => ({transform: `rotate(${deg}deg)`}));
export const nod = (move, who, at) => move(`${who} .b-head`, at, 460, turns(0, 8, 0));
// member i plays, for so many times: the drummer with both sticks, the others with the arm that strums, and the soloist only sways
export const playing = (move, i, at, ms, times) => {
  const arm = i === 0 ? '.b-foreR, .b-low .b-foreL' : '.b-foreL';
  if (i === SOLOIST) return move(`.m${i} .b-body`, at, ms, turns(0, 3, -2, 0), {iterations: times, fill: 'none'});
  move(
    arm
      .split(', ')
      .map(a => `.m${i} ${a}`)
      .join(', '),
    at,
    ms,
    turns(0, i ? 13 : 24, 0),
    {iterations: times, fill: 'none'},
  );
  move(`.m${i} .b-body`, at, ms, HOP, {iterations: times, fill: 'none'});
};
// your hands come down on the keys, one of them or both
export const strike = (move, at, sides = 'LR', ms = 420) => {
  const down = {transform: 'translateY(4px)'},
    up = {transform: 'none'};
  for (const s of sides) {
    move(`.me .b-hand${s}`, at, ms, [up, {...down, offset: 0.15}, {...down, offset: 0.7}, up], {fill: 'none'});
    move(`.me .b-key${s}`, at + ms * 0.12, ms * 0.6, [{visibility: 'inherit'}, {visibility: 'inherit'}], {
      fill: 'none',
    });
  }
};
// everybody on one chord
export const together = (move, band, at) => {
  strike(move, at - 20);
  for (const i of band) move(`.m${i} .b-body`, at, 300, HOP, {fill: 'none'});
};
export const name = i => MEMBERS[i].name;
