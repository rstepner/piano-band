// The band joins you one by one while you pass things cleanly, and the last one drops out when you hit something. beat.js plays what they play.
// run.streak: how many clean passes in a row. run.players: how many of the band play now, in the order of MEMBERS (js/content/members.js).

import {band} from '../draw/people.js';
import {on} from './bus.js';

const EACH = 3, // clean passes that bring the next one
  MOST = 3; // drums, bass and guitar. The soloist has no part here

on('begin', ({run}) => {
  Object.assign(run, {streak: 0, players: 0, fill: false});
  run.facts.streak = 0;
});
on('pass', ({run, clean}) => {
  run.streak = clean ? run.streak + 1 : 0;
  run.facts.streak = Math.max(run.facts.streak, run.streak);
  // only who has joined your band can play
  if (!clean || run.streak % EACH || run.players >= Math.min(MOST, band())) return;
  run.players++;
  run.fill = true;
});
on('hit', ({run}) => {
  run.streak = 0;
  run.players = Math.max(0, run.players - 1);
});
