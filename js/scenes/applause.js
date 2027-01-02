// The end of a gig, 3 seconds, right after its last note: the whole stage is there, and the crowd claps as loud as you played well.
// When it was not enough it is a few claps, and who joined the band last nods to you. Nobody boos.

import {MEMBERS, SOLOIST} from '../content/members.js';
import {ROOM, VENUE} from '../content/venues.js';
import {friends} from './openings.js';
import {HOP, nod, whole} from './set.js';
import {claps} from './sounds.js';

const BEAT = 500; // ms from clap to clap, as long as one piece of the sound

// place: where the gig was. band: who is in. share: how much of the crowd stayed, 0 to 1. passed: the gig was good enough
// The soloist of the open mic is there too, also before they join.
export function applause({place, band, share, passed}) {
  const who = VENUE[place].kind === 'duet' ? [...new Set([...band, SOLOIST])] : undefined;
  return {
    html: whole(place, who ? MEMBERS.length : band.length, {
      who,
      up: passed,
      crowd: true,
      extra: place === ROOM ? `<g class="crowd">${friends()}</g>` : '', // the garage has no picture of a crowd
    }),
    length: 3000,
    last: 1500,
    act({move, cue}) {
      const times = passed ? 6 : 2,
        v = passed ? 0.25 + 0.5 * share : 0.2;
      for (let k = 0; k < times; k++) cue(t => claps(t, v), k * BEAT);
      if (!passed) return nod(move, band.length ? '.m' + band.at(-1) : '.me', 1600);
      move('.crowd', 0, BEAT, HOP, {iterations: times, fill: 'none'});
      (who || band).forEach((i, k) =>
        move(`.m${i} .b-body`, k * 90, BEAT, HOP, {iterations: 4, fill: 'none'}),
      );
      nod(move, '.me', 1600);
    },
  };
}
