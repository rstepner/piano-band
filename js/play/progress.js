// What you have earned for good: stars, how far the road is open, and what the next gig still asks for.

import {dreaming, save, src, store, today} from '../state.js';
import {LAYERS} from '../content/layers.js';
import {LESSONS} from '../content/lessons.js';
import {SC, SC1} from '../content/scales.js';
import {VENUE, venueOf} from '../content/venues.js';
import {isAdded} from '../content/added.js';
import {MEMBERS} from '../content/members.js';
import {count} from './score.js';

// The most stars of one run. id: a step of a lesson, as 'L1.2', or the gig of a venue, as 'gig0'.
export const starsOf = id => save.star[id] || 0;
export function earn(id, n) {
  if (n > starsOf(id)) save.star[id] = n;
  store();
}

// Right and in time: the notes star and the timing star. It makes a tune yours and passes a gig. The star for long notes never stands in for one of them, as a tune without any gives it away.
export const good = won => won[0] && won[1];
// The band moves on to the next venue with these two at the gig. Without them a gig counts as one star at most.
// save.open: the last venue that is open. It goes past the end after the last gig, so a venue added later is open at once.
export const PASS = 2;
// By microphone there is no band to be in time with, so there the notes star alone is enough. Nobody is locked out for want of a keyboard.
export const enough = won => (src === 'mic' ? won[0] : good(won));
export const gigStars = won => (enough(won) ? Math.max(PASS, count(won)) : Math.min(count(won), 1));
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
// One that is not yours yet comes back every day, before all others. A song you added never does: it waits on its own road, and is no part of the career.
// A later day is as good: nothing is lost. save.back: for each tune on its way, the day it was played and which of the waits it is in.
const WAITS = [1, 7]; // days
const waited = ([day, k]) => Math.round((Date.parse(today()) - Date.parse(day)) / 864e5) - WAITS[k];
const missed = id => !!goalFor(id) && !save.mine[id] && !save.through?.[id];
// The big piece of a place (layers.js) never comes back by itself before it is yours, also not when you played it once: its layers teach it.
export const mayComeBack = id => !LAYERS[id] || !!save.mine[id];
// the tune that is due, the one that waited longest first. week: it is there for the second time. missed: it is not yours yet.
export function dueBack() {
  const [id, back] =
    Object.entries(save.back || {})
      .filter(([id, b]) => waited(b) >= 0 && mayComeBack(id))
      .sort(([x, a], [y, b]) => missed(y) - missed(x) || waited(b) - waited(a))[0] || [];
  return id && {id, week: back[1] > 0, missed: missed(id)};
}
export const tomorrow = p => {
  (save.back ||= {})[p.id] = [today(), 0];
};
// Tune p was played to its end. Call it before save.fin knows, and after learn(). ok: right and in time. No answer when it was too slow, or without the band: then it still waits.
// fresh: this run made it yours. Learned is confirmed on the day it comes back: 'held' when it went well, 'again' when it did not, and then it comes once more the day after. It stays yours either way.
export function keepComing(p, ok, fresh) {
  const back = save.back?.[p.id];
  if (missed(p.id) || (fresh && !p.added)) tomorrow(p);
  else if (!back) {
    if (p.taught && !p.added && !save.fin[p.id]) tomorrow(p);
  } else if (waited(back) >= 0 && ok !== undefined) {
    if (!ok) tomorrow(p);
    else if (back[1] < WAITS.length - 1) save.back[p.id] = [today(), back[1] + 1];
    else delete save.back[p.id];
    return ok ? 'held' : 'again';
  }
  return '';
}

// ---------- what opens the gig of a venue ----------
// Its lessons are learned (or, by microphone, played through), its big piece is played, and from the send-off on your own song is written and rehearsed. Then you can play it, whatever you own, and two stars open the next venue.

// save.from: the lesson the dream put you at. What comes before it is never asked for.
const first = () => LESSONS.findIndex(l => l.id === save.from);
// A lesson has two marks. Played: every step was played to its end, however it went.
export const stepsDone = l => l.parts.map((_, k) => !!save.pd[l.id]?.[k]);
export const played = l => stepsDone(l).every(Boolean);
// Learned: its last tune is yours too. A tune is yours with the notes star and the timing star, with the band and at its speed (finish.js).
// save.mine keeps them by the id of the piece, and nothing takes one away.
export const tuneOf = l => l.parts.findLast(p => !p.kind);
export const goalFor = id => LESSONS.find(l => tuneOf(l).id === id); // the lesson that this piece is the goal of
const isGoal = id => !!goalFor(id) || isAdded(id);
export const yours = p => !isGoal(p?.id) || !!save.mine[p.id];
export const learned = l => played(l) && yours(tuneOf(l));
export const learn = p => {
  if (isGoal(p.id)) save.mine[p.id] = 1;
};
// By microphone the game hears neither timing nor wrong keys, so there no tune becomes yours. One with the notes star is played through: save.through keeps it, and a keyboard can still make it yours.
export const playThrough = p => {
  if (isGoal(p.id)) (save.through ||= {})[p.id] = 1;
};
export const isThrough = p => !!save.through?.[p.id] && !save.mine[p.id];
// What the road goes on for: the lesson is learned, or played through, so that nobody without a keyboard is locked out.
export const ready = l => learned(l) || (played(l) && isThrough(tuneOf(l)));
// its mark in a word, or '' when some of it was not played yet
export const markOf = l =>
  learned(l) ? 'learned' : !played(l) ? '' : isThrough(tuneOf(l)) ? 'played through' : 'played';
// the lessons to rehearse for the gig of venue v
export const setFor = v => LESSONS.filter((l, i) => VENUE[v].ids.includes(l.id) && i >= first());
// The lesson you are at, or none when you are through with all. One whose tune was missed today has had enough for today: the one after it comes first.
export const lessonNow = () => {
  const left = setFor(lastOpen()).filter(l => !ready(l));
  return left.find(l => !(played(l) && lastDay(tuneOf(l).id) === today())) || left[0];
};
// Your level: the first lesson you are not through with. When all are, it is the last one, until the road opens further.
export const levelNow = () => {
  const set = setFor(lastOpen());
  return set.find(l => !ready(l)) || set.at(-1) || LESSONS.at(-1);
};
// The letters under the notes of p go as your level goes up. 'on': they are printed beside the finger numbers, so you learn both at once, up to the end of the bar tour.
// 'after': a letter comes once its note is played, up to the send-off. 'off': none. Reading practice and the dream ask what you can read, so nothing is told before you play.
const [ON, AFTER] = [2, 4]; // the last places with them
export function lettersFor(p) {
  const v = venueOf(levelNow().id);
  return v > AFTER ? 'off' : v > ON || p.read || dreaming() ? 'after' : 'on';
}
// The big piece of venue v: its layers in their order, each with its lesson l, if it is in one. Is it done? One in a lesson is when that step was played, or skipped by the dream.
// The last ones are when they were played to their end at the stop of the piece: save.layers keeps them, by id. When the piece is yours already, all of it is done.
export function layersAt(v) {
  const {big} = VENUE[v],
    {taught, last} = LAYERS[big];
  return [
    ...taught.map(p => ({p, l: LESSONS.find(l => l.parts.includes(p)), done: knows(p.id)})),
    ...last.map(p => ({p, done: !!save.layers?.[p.id]})),
  ].map(x => ({...x, done: x.done || !!save.mine[big]}));
}
export const keepLayer = p => {
  (save.layers ||= {})[p.id] = 1;
  store();
};
// p: the piece itself, which is its last layer. n of its layers are done
const bigNeed = all => {
  const n = all.filter(x => x.done).length;
  return {id: 'big', p: all.at(-1).p, n, of: all.length, done: n === all.length};
};
// What the gig of venue v asks for, one after another, and which of it is done. screens/needs.js puts it in words.
export const needs = v => {
  const set = setFor(v),
    left = set.filter(l => !ready(l));
  return [
    ...left.map(l => ({id: 'learn', l, done: false})),
    ...(set.length && !left.length ? [{id: 'lessons', n: set.length, all: set.every(learned), done: true}] : []),
    ...(VENUE[v].big ? [bigNeed(layersAt(v))] : []),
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
  ...setFor(v).map(ready),
  ...needs(v)
    .filter(n => ['big', 'song'].includes(n.id))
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

// The last hand position that the warm-up may read in, by its place in POS: the scale with its sharps or flat has been played in its lesson, or the dream skipped that lesson.
const TAUGHT = ['G1', 'F1', 'D1'];
// Was the step with this piece played, or its lesson skipped by the dream?
const knows = id => {
  const i = LESSONS.findIndex(l => l.parts.some(p => p.id === id)),
    l = LESSONS[i];
  return i < first() || !!save.pd[l.id]?.[l.parts.findIndex(p => p.id === id)];
};
const readTo = () => [...TAUGHT.map(knows), false].indexOf(false);
// The position your reading has come to: the warm-up reads there, and a good line there moves you on, once the next one is taught.
// Without the dream you start in C and climb in save.rpOwn, as save.rp would hold back the lines of your lessons too.
export const readAt = () => Math.min(save.rp ?? save.rpOwn ?? 0, readTo());
// a line went well there. Returns the next position, or 0 when it has to wait or there is none
export function readOn() {
  const at = readAt() + 1;
  if (at > readTo()) return 0;
  save[save.rp === undefined ? 'rpOwn' : 'rp'] = at;
  return at;
}
// a reading line went well in this hand position, by its place in POS. save.lines keeps them, also when the dream sets save.rp anew.
export const readWell = pos => ((save.lines ||= {})[pos] = 1);
