// The end of the story, 8.5 seconds, right after the last note of the finale. The orchestra closes the tune with your band,
// the audience gets up and claps, and paper falls from above.

import {confetti} from '../draw/art.js';
import {frame} from '../draw/places.js';
import {win} from '../screens/edges.js';
import {HOP, playing, strike, together, whole} from './set.js';
import {chord, claps, full, violin} from './sounds.js';

const BEAT = 500,
  LAST = 2800; // when the last chord falls

// place: the concert hall. band: who is in
export function end({place, band}) {
  const [x, y, w, h] = frame(place, win.w / win.h, band.length);
  return {
    html: whole(place, band.length, {crowd: true, clap: true, up: true, extra: confetti(70, [x, y, w, h * 0.75])}),
    length: 8500,
    last: LAST,
    act({all, move, cue}) {
      // Your last note still sounds. The violins take the tune down to its last note, over all four groups.
      cue(chord('D', band), 0);
      cue(full('D', 1), 0);
      [
        ['D', 81],
        ['G', 79],
        ['D', 78],
        ['A', 76],
      ].forEach(([ch, m], k) => {
        const t = LAST + (k - 4) * BEAT;
        cue(full(ch, 0.5), t);
        cue(violin(m, 0.48), t);
        band.forEach(i => playing(move, i, t, BEAT, 1));
      });
      cue(chord('D', band), LAST);
      cue(full('D', 2.4), LAST);
      [74, 78, 81, 86].forEach(m => cue(violin(m, 2.4), LAST));
      strike(move, 0);
      together(move, band, LAST);

      all('.bit').forEach((el, i) =>
        move(
          el,
          LAST + 200 + (i % 9) * 180,
          2600,
          [{transform: `translateY(${-h * 1.2}px) rotate(300deg)`}, {transform: 'none'}],
          {easing: 'cubic-bezier(.2,.6,.4,1)'},
        ),
      );
      // the audience gets up and claps to the end, the arms of the band are in the air
      move('.crowd', 3700, 500, [{transform: `translateY(${h / 2}px)`}, {transform: 'none'}], {easing: 'ease-out'});
      move(
        '.crowd',
        4200,
        500,
        HOP.map(f => ({...f})),
        {iterations: 8, fill: 'none'},
      );
      for (let k = 0; k < 9; k++) cue(claps, 3700 + k * 500);
    },
  };
}
