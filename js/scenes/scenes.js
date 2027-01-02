// The animated scenes: which one plays when, one after another, over everything else.
// A scene plays in full the first time and is remembered in save.seen. After that only its last beat plays. Waking up and the road after it are always in full.

import {$, calm, save, store} from '../state.js';
import {HALL, VENUE, gigNameOf} from '../content/venues.js';
import {MEMBERS} from '../content/members.js';
import {fetchArt} from '../draw/art.js';
import {band} from '../draw/people.js';
import {gigPassed} from '../play/progress.js';
import {playScene} from './player.js';
import {onTurn} from '../screens/edges.js';
import {wake} from './wake.js';
import {placed} from './placed.js';
import {join} from './join.js';
import {venue} from './venue.js';
import {deal} from './deal.js';
import {end} from './end.js';
import {opens} from './openings.js';
import {applause} from './applause.js';
import {bandName} from '../screens/bandname.js';

const STUDIO = 3; // its place in VENUE

document.body.insertAdjacentHTML('beforeend', '<section id="scene" role="dialog" hidden></section>');
const queue = [];
let on = null, // the scene that is up: {make, player, since}. since: when it began, or came to rest
  after = null, // what waits until no scene is up
  stood; // the last venue home stood at, since the page was opened

// key: its name in save.seen, '' for one that always plays in full. label: what it is, for a screen reader. make(): the scene
// then(): what comes after it. It is given for a scene in the way of something you play, so once you know the scene it goes on by itself.
// alone: it goes on by itself the first time too
// also(): what the other button of the picture does, when the scene is over
function put(key, label, make, then, alone, also) {
  queue.push({key, label, make, then, alone, also});
  if (!on) go();
}
function go() {
  on = queue.shift() || null;
  $('scene').hidden = !on;
  if (!on) {
    const f = after;
    after = null;
    return f?.();
  }
  $('scene').setAttribute('aria-label', on.label);
  const seen = !!save.seen?.[on.key];
  if (on.key) {
    (save.seen ||= {})[on.key] = 1;
    store();
  }
  on.alone ||= seen && !!on.then;
  draw({short: seen, still: calm});
}
function draw(how) {
  const {then, alone, also} = on;
  on.since = performance.now();
  on.player?.stop(); // it is drawn anew, for a turned phone
  on.player = playScene($('scene'), on.make(), {
    ...how,
    alone,
    also,
    done() {
      go();
      then?.();
    },
  });
}

// f() once the scenes that are up, or wait, are over: at once when there is none
export const whenOver = f => (on ? (after = f) : f());

// A piano key does what a tap does, and goes on from the end picture. The last keys of a tune that are still coming in do nothing.
export function met() {
  if (!on) return false;
  if (performance.now() - on.since > 800) step();
  return true;
}
function step() {
  if (!on.player.moving || on.alone) return on.player.next();
  on.player.skip();
  on.since = performance.now();
}
addEventListener(
  'keydown',
  e => {
    if (!on || !['Enter', ' ', 'Escape'].includes(e.key)) return;
    if (e.key !== 'Escape' && e.target.closest?.('.also')) return; // it presses that button
    e.preventDefault();
    if (!e.repeat) step();
  },
  true,
);
// a turned phone: the picture is composed anew, and stands still
onTurn(() => {
  if (!on?.player) return;
  on.player.skip(); // nothing of the old picture goes on under the new one
  draw({still: true});
});

const crew = () => [...Array(band()).keys()];

// ---------- when ----------
// After the dream. It goes on from the picture of the hall, so its last beat alone would be a jump. level: {name, says}, the words on its card
// Then the van drives to where you are on the road. road: {from, to, level, says, also}, as placed() takes it. Without it the van does not drive
export function wakeUp(level, road) {
  put('', `${level.name}. ${level.says}`, () => wake({place: 0, band: crew(), level}));
  if (!road) return;
  const drive = () => placed(road);
  put('', `${VENUE[road.to].name}. ${road.level}. ${road.says}`, drive, undefined, false, road.also?.go);
  fetchArt(drive().html); // its pictures are there when you have woken up
}

// member i is in. place: the stage of the tune that brought them
// won: the soloist was there before, and takes up this instrument (content/soloist.js)
export function joined(i, place, won) {
  const {called, name} = MEMBERS[i];
  put(
    'join' + (won?.plays || i),
    won
      ? `${called} takes up the ${won.name.toLowerCase()}: ${won.why}`
      : `${called}, the ${name.toLowerCase()}, joins the band`,
    () => join({joins: i, place, won}),
  );
}

// the finale is played
export const theEnd = () => put('end', VENUE[HALL].name, () => end({place: HALL, band: crew()}));

// home stands at venue v, by itself or by a tap on the road
export const standAt = v => (stood = v);
// Home is about to go to venue v. gig: the venue whose gig was played just now, or -1.
// The band arrives there when the gig of the venue before it is passed.
export function travel(v, gig) {
  if (on) return; // the dream put you there, not the road
  if (gig === STUDIO && gigPassed(STUDIO)) {
    put('deal', VENUE[STUDIO].name, () => deal({place: STUDIO, band: crew()}));
  }
  const moved = v > (stood ?? v) && !save.seen?.['venue' + v];
  if (v && gigPassed(v - 1) && (moved || gig === v - 1))
    put('venue' + v, VENUE[v].name, () => venue({to: v, band: crew()}));
}

// The gig of venue v is about to begin, and then() begins it. take: which take of a recording it is
export const opening = (v, then, take = 1) =>
  put(
    'gig' + v,
    [bandName(), gigNameOf(v)].filter(Boolean).join('. '),
    () => opens({place: v, band: crew(), take}),
    then,
  );
// The last note of the gig of venue v is over, and then() shows its result. share, passed: as applause() takes them
export const clapped = (v, share, passed, then) =>
  put(
    '',
    passed ? 'The crowd claps' : 'A few people clap',
    () => applause({place: v, band: crew(), share, passed}),
    then,
    true,
  );
