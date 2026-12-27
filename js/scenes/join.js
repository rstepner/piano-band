// A new member joins, 7 seconds. The lights go down, a spotlight finds the empty place, and the shadow there turns into a person.

import {MEMBERS, SINGER, shadow} from '../draw/people.js';
import {spotOf} from '../draw/places.js';
import {win} from '../screens/edges.js';
import {FADE_IN, FADE_OUT, across, nod, playing, sing, tag, together, turns, whole} from './set.js';
import {FILL, RISE, SUNG, chord} from './sounds.js';

// joins: the new member. Those before are in already. place: the stage the lights go down on.
export function join({joins, place}) {
  const {name, icon} = MEMBERS[joins],
    n = joins + 1,
    crew = [...Array(n).keys()],
    them = '.m' + joins,
    x = across(place, n, joins);
  return {
    html:
      whole(place, n, {
        only: [-1, joins],
        extra: `<g transform="${spotOf(place, win.w / win.h, joins)}"><g class="j-ghost" opacity="0">${shadow(joins)}</g></g>`,
      }) + tag(name, icon, `style="--at:${x.toFixed(1)}%"`),
    length: 7000,
    last: 5500,
    act({move, cue}) {
      const cues = (list, at) => list.forEach(([ms, sound]) => cue(sound, at + ms)),
        light = '.beam' + joins;
      move('.night', 200, 1200, FADE_IN);
      move('.beam-1', 900, 400, FADE_IN);

      // the light looks for the empty place, finds a shadow there, and the shadow takes on its colours
      cues(RISE[joins], 1500);
      move(light, 1500, 200, FADE_IN);
      move(`${light} > path`, 1500, 1200, turns(-12, 7, -3, 0));
      move('.j-ghost', 0, 2700, [{opacity: 0}, {opacity: 0, offset: 0.7}, {opacity: 1}], {easing: 'linear'});
      move('.j-ghost', 2700, 900, FADE_OUT);
      move(them, 2700, 700, FADE_IN);

      // two bars alone, then a nod to you
      cues(FILL[joins], 3500);
      playing(move, joins, 3500, joins === SINGER ? 848 : joins ? 212 : 424, joins === SINGER ? 2 : joins ? 8 : 4);
      if (joins === SINGER) for (const [, at, ms] of SUNG) sing(move, 3500 + at, ms * 0.85);
      nod(move, them, 5000);

      cue(chord('C', crew), 5500);
      together(move, [joins], 5500);
      nod(move, '.me', 5900);
      move('.tag', 6300, 500, [
        {opacity: 0, transform: 'translateY(22px)'},
        {opacity: 1, transform: 'translateY(-4px)', offset: 0.7},
        {opacity: 1, transform: 'none'},
      ]);
    },
  };
}
