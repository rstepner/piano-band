// Where the dream puts you on the big road, after waking up. The van drives there from where you were, stop by stop, one second each and six at most.
// When you stay where you are it only hops. Last comes a card with the place and your level. No place opens here: that is venue.js.

import {VENUE} from '../content/venues.js';
import {gigPassed} from '../play/progress.js';
import {edge, win} from '../screens/edges.js';
import {closeTo, roadMap} from './map.js';
import {CARD_IN} from './set.js';
import {note, wheels} from './sounds.js';

const OFF = 1400, // the whole way is in sight, and the van leaves
  STOP = 1000, // from one place to the next
  MOST = 6000, // all of the drive
  STEPS = 24; // frames from one place to the next
const CARD = [340, 440], // how wide the card is, in units of the map, and with a button beside its words
  GAP = [200, [60, 725]]; // on its side the card is between the two rows of places: its middle, where it begins on the left, and where it ends on the right
const TUNE = [60, 64, 67, 72, 76, 79, 84, 88]; // a note for each place on the way

// from: the place you were at. to: the one Career opens at now. level, says: the words on the card under the name of the place
// also: {name}, a button on the card. What it does is in scenes.js
export function placed({from, to, level, says, also}) {
  const road = roadMap({from, to, ticks: gigPassed}),
    {size, f, van, sign} = road,
    [w, h] = size,
    k = win.up ? 0.9 : Math.min(win.w / w, win.h / h),
    // clear of the van
    wide = CARD[+!!also],
    left = (win.w - w * k) / 2 + (f(to)[0] < w / 2 ? GAP[1][1] - wide : GAP[1][0]) * k,
    x = Math.max(edge.l + 8, Math.min(left, win.w - edge.r - 8 - wide * k)),
    y = (win.h - h * k) / 2 + GAP[0] * k,
    stops = to - from,
    ms = stops && Math.min(STOP, MOST / stops),
    there = OFF + stops * ms;
  return {
    html:
      `<div class="v-map stays">${road.html}</div>` +
      `<div class="v-card" style="--k:${k.toFixed(3)};--x:${x.toFixed(1)};--y:${y.toFixed(1)};--wide:${wide}"><h2>${VENUE[to].name}</h2><p>${level}</p><p>${says}</p>${also ? `<button class="also">${also.name}</button>` : ''}</div>`,
    length: there + 1500,
    act({all, move, cue}) {
      const [map] = all('.v-map');
      // near the van first, then the whole way
      move(map.firstChild, 0, 1100, [closeTo(map, road)(from, 2.3), {transform: 'none', transformOrigin: '0 0'}]);
      cue(note(72, 0.16), 1050);

      // the van slows down at each place, and the road behind it takes its colour
      if (stops) {
        const at = Array.from({length: stops * STEPS + 1}, (_, i) => {
            const t = i / STEPS;
            return from + t - (0.8 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);
          }),
          been = [0];
        at.slice(1).forEach((s, i) => {
          const [[ax, ay], [bx, by]] = [f(at[i]), f(s)];
          been.push(been[i] + Math.hypot(bx - ax, by - ay));
        });
        const drive = {easing: 'linear'};
        for (const [what, where] of [
          ['.v-van', van],
          ['.v-name', sign],
        ])
          move(
            what,
            OFF,
            stops * ms,
            at.map(s => ({transform: where(s)})),
            drive,
          );
        move(
          '.v-new',
          OFF,
          stops * ms,
          been.map(d => ({strokeDashoffset: 1 - d / been.at(-1)})),
          drive,
        );
        for (let t = OFF; t < there - 100; t += 250) cue(wheels, t);
        for (let i = 1; i < stops; i++) cue(note(TUNE[i - 1], 0.14), OFF + i * ms);
      }

      // here you are
      for (const [what, where] of [
        ['.v-van', van],
        ['.v-name', sign],
      ])
        move(
          what,
          there + 50,
          380,
          [0, 16, 0].map(up => ({transform: where(to, up)})),
          {fill: 'none'},
        );
      cue(note(72, 0.18), there + 50);
      cue(note(79, 0.18), there + 200);
      move('.v-card', there + 300, 500, CARD_IN);
    },
  };
}
