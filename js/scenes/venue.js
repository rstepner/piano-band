// Arriving at a new venue, 7 seconds. The whole way is in sight, with the hall at its end. The van drives one stop on,
// that place grows over everything, its lights come on, and its guests are there.

import {byId} from '../content/pieces.js';
import {VENUE} from '../content/venues.js';
import {closeTo, roadMap} from './map.js';
import {FADE_IN, together, whole} from './set.js';
import {chord, note, sweep, switchOn, wheels} from './sounds.js';

// to: the place. band: who is in
export function venue({to, band}) {
  const from = to - 1,
    road = roadMap({from, to, ticks: v => v <= from});
  const html =
    whole(to, band.length, {
      crowd: true,
      extra: '<path class="v-night" opacity="0" d="M-4000-4000h9000v9000h-9000z" fill="#2b0c22"/>',
    }) + `<div class="v-map">${road.html}</div>`;

  return {
    html,
    length: 7000,
    last: 5000,
    act({all, move, cue}) {
      const [map] = all('.v-map'),
        pic = map.firstChild,
        close = closeTo(map, road);
      move(map, 0, 3850, [{visibility: 'visible'}, {visibility: 'visible'}]);
      // near the old place first, then the whole way
      move(pic, 0, 1100, [close(from + 0.4, 2.3), {transform: 'none', transformOrigin: '0 0'}]);
      cue(note(72, 0.16), 1050);
      cue(note(79, 0.16), 1200);
      move('.v-hall', 1000, 500, [{transform: 'none'}, {transform: 'scale(1.150)'}, {transform: 'none'}]);

      // the van looks where it goes, and the road behind it takes its colour
      const steps = 30;
      const drive = (what, where) =>
        move(
          what,
          1400,
          1500,
          Array.from({length: steps + 1}, (_, i) => ({transform: where(from + i / steps)})),
          {fill: 'both'},
        );
      drive('.v-van', road.van);
      drive('.v-name', road.sign);
      move('.v-new', 1400, 1500, [{strokeDashoffset: 1}, {strokeDashoffset: 0}]);
      for (let i = 0; i < 6; i++) cue(wheels, 1400 + i * 250);

      // the place grows until it is all there is
      cue(sweep, 3000);
      move(pic, 3000, 850, [{transform: 'none', transformOrigin: '0 0'}, close(to, 7)], {
        easing: 'cubic-bezier(.6,0,.9,.5)',
        fill: 'both',
      });
      move(map, 3500, 350, [{opacity: 1}, {opacity: 0}]);

      // it is dark there, and the lights come on one by one
      const on = [5000, 5300, 5600, 5900];
      on.forEach(t => cue(switchOn, t));
      const frames = [0.8, 0.55, 0.3, 0.12, 0];
      move(
        '.v-night',
        0,
        5950,
        [
          {opacity: 0.8, offset: 0},
          ...on.flatMap((t, i) => [
            {opacity: frames[i], offset: t / 5950},
            {opacity: frames[i + 1], offset: (t + 50) / 5950},
          ]),
        ],
        {easing: 'linear'},
      );
      move('.crowd', 5950, 300, FADE_IN);
      cue(chord(byId(VENUE[to].gig[0]).h[0], band), 6400);
      together(move, band, 6400);
    },
  };
}
