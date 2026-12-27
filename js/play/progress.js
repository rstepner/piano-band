// What you have earned for good: stars, how far the road is open, and what the next gig still asks for.

import {save, store, today} from '../state.js';
import {LESSONS} from '../content/lessons.js';
import {SC, SC1} from '../content/scales.js';
import {VENUE} from '../content/venues.js';
import {isAdded} from '../content/added.js';
import {MEMBERS} from '../content/members.js';
import {kind} from '../content/pieces.js';
import {count} from './score.js';

// The most stars of one run. id: a step of a lesson, as 'L1.2', or the gig of a venue, as 'gig0'.
export const starsOf = id => save.star[id] || 0;
export function earn(id, n) {
  if (n > starsOf(id)) save.star[id] = n;
  store();
}

// The band moves on to the next venue with two stars at the gig, and one of them is for the notes. Without that one a gig counts as one star at most.
// save.open: the last venue that is open. It goes past the end after the last gig, so a venue added later is open at once.
export const PASS = 2;
export const gigStars = won => Math.min(count(won), won[0] ? 3 : 1);
export const gigPassed = v => starsOf('gig' + v) >= PASS;
export const isOpen = v => v <= save.open;
export const lastOpen = () => Math.min(save.open, VENUE.length - 1);
export const openTo = v => {
  save.open = Math.max(save.open, v);
};

// The day each tune and scale was last played to its end. '' when that was before the days were kept.
export const lastDay = id => save.last?.[id] || '';
export const playedToday = id => {
  (save.last ||= {})[id] = today();
};
export const longestAgo = ps => ps.reduce((a, b) => (a && lastDay(a.id) <= lastDay(b.id) ? a : b), null);

// ---------- a new tune comes back ----------
// The tune of a lesson comes back in the rehearsal on the first day after it was new, and once more a week after that. From then on it is one of the old tunes.
// One that is not yours yet comes back every day, before all others.
// A later day is as good: nothing is lost. save.back: for each tune on its way, the day it was played and which of the waits it is in.
const WAITS = [1, 7]; // days
const waited = ([day, k]) => Math.round((Date.parse(today()) - Date.parse(day)) / 864e5) - WAITS[k];
const missed = id => isGoal(id) && !save.learned[id];
// the tune that is due, the one that waited longest first. week: it is there for the second time. missed: it is not yours yet.
export function dueBack() {
  const [id, back] =
    Object.entries(save.back || {})
      .filter(([, b]) => waited(b) >= 0)
      .sort(([x, a], [y, b]) => missed(y) - missed(x) || waited(b) - waited(a))[0] || [];
  return id && {id, week: back[1] > 0, missed: missed(id)};
}
// Tune p was played to its end. Call it before save.fin knows, and after learn().
export function keepComing(p) {
  const back = save.back?.[p.id];
  if (missed(p.id)) (save.back ||= {})[p.id] = [today(), 0];
  else if (!back) {
    if (p.taught && !save.fin[p.id]) (save.back ||= {})[p.id] = [today(), 0];
  } else if (waited(back) >= 0) {
    if (back[1] < WAITS.length - 1) save.back[p.id] = [today(), back[1] + 1];
    else delete save.back[p.id];
  }
}

// ---------- what opens the gig of a venue ----------
// Its lessons are learned, and from the send-off on your own song is written and rehearsed. Then you can play it, whatever you own, and two stars open the next venue.

// save.from: the lesson the dream put you at. What comes before it is never asked for.
const first = () => LESSONS.findIndex(l => l.id === save.from);
// A lesson has two marks. Played: every step was played to its end, however it went.
export const stepsDone = l => l.parts.map((_, k) => !!save.pd[l.id]?.[k]);
export const played = l => stepsDone(l).every(Boolean);
// Learned: its tune is yours too, or its scale when it has no tune. A tune is yours with the notes star, in time and at the speed of the band (finish.js), a scale with one steady lap.
// save.learned keeps them by the id of the piece, and nothing takes one away. A lesson with neither is learned once it is played.
export const tuneOf = l => l.parts.findLast(p => kind(p) === 'Tune');
export const proofOf = l => tuneOf(l) || l.parts.findLast(p => kind(p) === 'Scale');
export const goalFor = id => LESSONS.find(l => proofOf(l)?.id === id); // the lesson that this piece is the goal of
const isGoal = id => !!goalFor(id) || isAdded(id);
export const yours = p => !isGoal(p?.id) || !!save.learned[p.id];
export const learned = l => played(l) && yours(proofOf(l));
export const learn = p => {
  if (isGoal(p.id)) save.learned[p.id] = 1;
};
// the lessons to rehearse for the gig of venue v
export const setFor = v => LESSONS.filter((l, i) => VENUE[v].ids.includes(l.id) && i >= first());
// The lesson you are at, or none when all are learned. One whose tune was missed today has had enough for today: the one after it comes first.
export const lessonNow = () => {
  const left = setFor(lastOpen()).filter(l => !learned(l));
  return left.find(l => !(played(l) && lastDay(proofOf(l).id) === today())) || left[0];
};
// What the gig of venue v asks for, one after another, and which of it is done. screens/needs.js puts it in words.
export const needs = v => {
  const set = setFor(v),
    left = set.filter(l => !learned(l));
  return [
    ...left.map(l => ({id: 'learn', l, done: false})),
    ...(set.length && !left.length ? [{id: 'lessons', n: set.length, done: true}] : []),
    // written first, and then played to its end once, in the style of the place
    ...(VENUE[v].own
      ? [{id: 'song', own: VENUE[v].own, written: !!save.song, done: !!save.song && !!save.fin[VENUE[v].own]}]
      : []),
  ];
};
// your own song, in the style of the newest venue, while you have not rehearsed it yet
export const songNow = () =>
  needs(lastOpen()).some(n => n.id === 'song' && !n.done) && save.song ? VENUE[lastOpen()].own : '';
// for the ring of its lock: each lesson, and each other thing it asks for. Is it done?
export const lockOf = v => [
  ...setFor(v).map(learned),
  ...needs(v)
    .filter(n => n.id === 'song')
    .map(n => n.done),
];
// Only the newest venue can have a lock.
export const locked = v => v === save.open && lockOf(v).includes(false);

// What brings the members of the band. The drummer and the bass player come after one run each, which finish.js looks at. The others come bit by bit:
// the guitarist after a clean lap of a scale in so many keys, the soloist after a reading line read well in so many hand positions.
const PROOF = {
  scales: () => SC1.filter((sc, i) => save.best[sc.id] || save.best[SC[i].id]).length,
  lines: () => Object.keys(save.lines || {}).length,
};
// how many of the dots of member i are filled
export function dotsOf(i) {
  const {flag, dots} = MEMBERS[i];
  return save.flag[flag] ? dots : Math.min(dots, PROOF[flag]?.() ?? 0);
}
// can member i join by now, as far as the road goes?
export const near = i => isOpen(MEMBERS[i].from ?? 0);

// a reading line went well in this hand position, by its place in POS. save.lines keeps them, also when the dream sets save.rp anew.
export const readWell = pos => ((save.lines ||= {})[pos] = 1);
