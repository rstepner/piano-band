// The animated scenes: which one plays when, one after another, over everything else.
// A scene plays in full the first time and is remembered in save.seen. After that only its last beat plays.

import {$, calm, save, store} from '../state.js';
import {HALL, VENUE} from '../content/venues.js';
import {BAND} from '../draw/people.js';
import {band} from '../draw/stage.js';
import {gigPassed} from '../play/progress.js';
import {playScene} from './player.js';
import {upright} from './set.js';
import {wake} from './wake.js';
import {join} from './join.js';
import {venue} from './venue.js';
import {deal} from './deal.js';
import {end} from './end.js';

const STUDIO = 3; // its place in VENUE

document.body.insertAdjacentHTML('beforeend', '<section id="scene" role="dialog" hidden></section>');
const queue = [];
let on = null, // the scene that is up: {make, player, tall, since}. since: when it began, or came to rest
  stood; // the last venue home stood at, since the page was opened

// key: its name in save.seen. label: what it is, for a screen reader. make(tall): the scene
function put(key, label, make) {
  queue.push({key, label, make});
  if (!on) go();
}
function go() {
  on = queue.shift() || null;
  $('scene').hidden = !on;
  if (!on) return;
  $('scene').setAttribute('aria-label', on.label);
  const seen = !!save.seen?.[on.key];
  (save.seen ||= {})[on.key] = 1;
  store();
  draw({short: seen, still: calm});
}
function draw(how) {
  on.tall = upright();
  on.since = performance.now();
  on.player = playScene($('scene'), on.make(on.tall), {...how, done: go});
}

// A piano key does what a tap does, and goes on from the end picture. The last keys of a tune that are still coming in do nothing.
export function met() {
  if (!on) return false;
  if (performance.now() - on.since > 800) step();
  return true;
}
function step() {
  if (!on.player.moving) return on.player.next();
  on.player.skip();
  on.since = performance.now();
}
addEventListener(
  'keydown',
  e => {
    if (!on || !['Enter', ' ', 'Escape'].includes(e.key)) return;
    e.preventDefault();
    if (!e.repeat) step();
  },
  true,
);
// a turned phone: the picture is composed anew, and stands still
addEventListener('resize', () => {
  if (on && on.tall !== upright()) draw({still: true});
});

const crew = () => [...Array(band()).keys()];

// ---------- when ----------
// after the dream. groups: the parts of the orchestra that played with you
export const wakeUp = (groups, label) => put('wake', label, tall => wake(tall, {groups, band: crew()}));

// member i is in. place: the stage of the tune that brought them
export const joined = (i, place) =>
  put('join' + i, `${BAND[i].name} joins the band`, tall => join(tall, {joins: i, place}));

// the finale is played
export const theEnd = () => put('end', VENUE[HALL].name, tall => end(tall, {band: crew(), name: save.band || ''}));

// home stands at venue v, by itself or by a tap on the road
export const standAt = v => (stood = v);
// Home is about to go to venue v. gig: the venue whose gig was played just now, or -1.
// The band arrives there when the gig of the venue before it is passed.
export function travel(v, gig) {
  if (on) return; // the dream put you there, not the road
  if (gig === STUDIO && gigPassed(STUDIO)) {
    const {name, ids} = VENUE[STUDIO];
    put('deal', name, tall => deal(tall, {place: STUDIO, lessons: ids.length, band: crew(), name: save.band || ''}));
  }
  const moved = v > (stood ?? v) && !save.seen?.['venue' + v];
  if (v && gigPassed(v - 1) && (moved || gig === v - 1))
    put('venue' + v, VENUE[v].name, tall => venue(tall, {to: v, band: crew()}));
}
