// Waking from the dream, 7 seconds. The hall shrinks into a thought over your piano at home in the garage.

import {DREAM} from '../draw/places.js';
import {win} from '../screens/edges.js';
import {FADE_IN, leftToRight, nod, strike, whole} from './set.js';
import {claps, hum, note, switchOn} from './sounds.js';

// It goes on from the end of the dream: the whole orchestra has just played, and the hall claps.
// place: the garage. band: who is in already, when the dream is dreamt again
export function wake({place, band}) {
  // held upright: from further away, with room for the thought over your head
  const high = (420 * win.h) / win.w,
    view = win.up && [60, 238 - 0.66 * high, 420, high];
  return {
    html:
      whole(place, band.length, {view}) +
      `<div class="w-thought"><i></i><i></i><i></i><div class="w-bubble">${whole(DREAM, 0)}</div></div>` +
      `<div class="w-dream">${whole(DREAM, 0)}<div class="w-crowd">${whole(DREAM, 0, {crowd: true, clap: true})}</div></div>`,
    length: 7000,
    last: 5600,
    act({all, move, cue}) {
      const [dream] = all('.w-dream'),
        b = all('.w-bubble')[0].getBoundingClientRect(),
        {clientWidth: W, clientHeight: H} = dream,
        z = Math.max(b.width / W, b.height / H),
        [x, y] = [(W - b.width / z) / 2, (H - b.height / z) / 2];
      for (let k = 0; k < 4; k++) cue(claps, 100 + k * 500);
      cue(hum, 2100);
      cue(hum, 3200);
      // the hall is a layer of its own, on top, and is cut to an oval while it gets smaller
      move(dream, 0, 4300, [{visibility: 'visible'}, {visibility: 'visible'}]);
      move('.w-crowd', 1900, 450, [{opacity: 1}, {opacity: 0}], {fill: 'both'});
      move(dream, 2000, 2300, [
        {transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 0px / 0px)'},
        {
          transform: `translate(${b.left + b.width / 2 - W / 2}px,${b.top + b.height / 2 - H / 2}px) scale(${z})`,
          clipPath: `inset(${y}px ${x}px ${y}px ${x}px round ${W / 2 - x}px / ${H / 2 - y}px)`,
        },
      ]);
      move('.w-bubble', 4200, 100, FADE_IN);
      [3, 2, 1].forEach((k, i) =>
        move(`.w-thought i:nth-child(${k})`, 4400 + i * 160, 260, [
          {transform: 'scale(0)'},
          {transform: 'scale(1.3)'},
          {transform: 'none'},
        ]),
      );
      cue(switchOn, 5000);
      cue(note(64), 5700);
      strike(move, 5680, 'R', 460);
      cue(note(72, 0.16), 6200);
      nod(move, '.me', 6200);
      leftToRight(band).forEach((i, k) => nod(move, '.m' + i, 5800 + k * 200));
    },
  };
}
