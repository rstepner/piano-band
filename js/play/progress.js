// What you have earned for good: stars, how far the road is open, and what the next gig still asks for.

import {dreaming, save, src, store, today, tomorrow as nextDay} from '../state.js';
import {LAYERS} from '../content/layers.js';
import {plays} from '../content/fingers.js';
import {CIRCLE, KEYTUNE, REL, byId, hasRoad, short} from '../content/pieces.js';
import {LESSONS, allOf, stepsOf} from '../content/lessons.js';
import {CH, SC, SC1} from '../content/scales.js';
import {VENUE, venueOf} from '../content/venues.js';
import {isAdded} from '../content/added.js';
import {MEMBERS} from '../content/members.js';
import {levelFor} from './keys.js';
import {first, knows, leftScales} from './known.js';
import {count} from './score.js';

// The most stars of one run. id: a step of a lesson, as 'L1.2', or the gig of a venue, as 'gig0'.
export const starsOf = id => save.star[id] || 0;
export function earn(id, n) {
  if (n > starsOf(id)) save.star[id] = n;
  store();
}

// Right and in time: the notes star and the timing star. It makes a tune yours and passes a gig. The star for long notes never stands in for one of them, as a tune without any gives it away.
// p: the piece. One whose lesson is about long notes (held in content/tune.js) wants that star as well. A gig asks without a piece, so there it is never wanted.
export const good = (won, p) => won[0] && won[1] && (!p?.held || won[2]);
// The band moves on to the next venue with these two at the gig. Without them a gig counts as one star at most.
// save.open: the last venue that is open. It goes past the end after the last gig, so a venue added later is open at once.
export const PASS = 2;
// By microphone there is no band to be in time with, so there the notes star alone is enough. Nobody is locked out for want of a keyboard.
export const enough = (won, p) => (src === 'mic' ? won[0] : good(won, p));
// What a part, a drill or a reading line lacks to have gone well: 'notes', with enough of them right 'time', and with both 'length', for a piece p that is about long notes. Nothing when it went well.
export const lacks = (won, p) => (enough(won, p) ? '' : !won[0] ? 'notes' : won[1] ? 'length' : 'time');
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

// Days without the piano that make the next sitting a reunion, which starts with a tune you know, and how many make that day lighter too. Both numbers are a choice, to tune by playing.
const LONG_BREAK = 4,
  LONGER = 14;
// the last day you played before that day, or nothing for a new player
const lastPlayed = day =>
  [...Object.values(save.last || {}), save.day?.[0]]
    .filter(x => x && x < day)
    .sort()
    .at(-1);
// Did you play on any day before today? save.last has only the last day of each tune, so who plays all of them again today has the days of the first runs and of the curves too.
export const playedBefore = () =>
  !!lastPlayed(today()) ||
  Object.values(save.firsts || {}).some(x => x.d < today()) ||
  Object.values(save.hist || {}).some(all => all[0]?.[0] < today());
// Was the last day you played that long ago? Today does not count, so a warm-up does not take the reunion away. A new player has no such day.
export function longBreak(days = LONG_BREAK) {
  const last = lastPlayed(today());
  return !!last && Date.parse(today()) - Date.parse(last) >= days * 864e5;
}
// Was it so long that the day has no round of keys?
export const longerBreak = () => longBreak(LONGER);

// ---------- a new tune comes back ----------
// The tune of a lesson comes back in the rehearsal on the first day after it was new, again a week after that, and a last time a month after that. From then on it is one of the old tunes.
// One that is not yours yet comes back every day, before all others: first those whose notes were not right, then those that only miss the timing. A song you added never does: it waits on its own road, and is no part of the career.
// A later day is as good: nothing is lost. save.back: for each tune on its way, the day it was played and which of the waits it is in.
const WAITS = [1, 7, 30], // days
  HOW = ['new', 'week', 'month'], // what each wait is called
  STUCK = 2; // missed on so many days, a tune begins with an easier run the next time. A number to tune by playing
const waited = ([day, k], on = today()) => Math.round((Date.parse(on) - Date.parse(day)) / 864e5) - WAITS[k];
// Of two tunes to choose from only the picked one is asked for, and it is not missed while the other one is yours or played through.
const isAsked = (id, l = goalFor(id)) => !!l && tuneOf(l).id === id;
const missed = id => isAsked(id) && !tunesOf(goalFor(id)).some(p => save.mine[p.id] || save.through?.[p.id]);
const comesDaily = id => (missed(id) ? 2 : isAsked(id) && needsTime({id}) ? 1 : 0); // not yours yet: 2 for the notes, 1 for the timing
// Is it in the songbook? A piece that goes on after the finale is there once its last layer is done, which is the piece itself in time (content/more.js).
export const inBook = id => !byId(id)?.grown || !!save.layers?.[id];
// The big piece of a place (layers.js) never comes back by itself before it is yours, also not when you played it once: its layers teach it.
// Nor does the first half of a tune (half), as the whole one comes back.
// Nor does what goes round, as a scale: keys take turns by their own rule (dues() in keys.js). An old save may have one in save.back, or a piece that is gone, and neither is ever due.
export const mayComeBack = id => {
  const p = byId(id);
  return !!p && !p.loop && !p.half && (!LAYERS[id] || !!save.mine[id]) && inBook(id);
};
// How long ago a tune was learned, for the words on its page. In the first wait it is 'new' only when it was played on the last day you played, and else 'days', or 'week' after seven of them.
const sinceWhen = ([day, k], on) =>
  k ? HOW[k] : waited([day, 1], on) >= 0 ? 'week' : day < (lastPlayed(on) || '') ? 'days' : 'new';
// The tunes that are due. Those that are not yours yet come first, and of them the one that waited longest, so that they take turns. Then those in the first wait, the newest first, as the first return matters most while a tune is fresh. Then the week and the month, the one that waited longest first.
// how: 'new', 'days', 'week' or 'month'. missed: it is not yours yet. on: the day, today if left out
export const duesBack = (on = today()) =>
  Object.entries(save.back || {})
    .filter(([id, b]) => waited(b, on) >= 0 && mayComeBack(id))
    .sort(([x, a], [y, b]) => {
      const longest = waited(b, on) - waited(a, on);
      return comesDaily(y) - comesDaily(x) || a[1] - b[1] || (a[1] || comesDaily(x) ? longest : -longest);
    })
    .map(([id, back]) => ({id, how: sinceWhen(back, on), missed: comesDaily(id) > 0}));
// the one that the day begins with
export const dueBack = on => duesBack(on)[0];
// Is this the tune that tomorrow begins with? A day has room for few of them, so a tune that was only put in the queue may have to wait. Ask this before a page promises it.
export const comesTomorrow = id => dueBack(nextDay())?.id === id;
export const comesAgain = id => `It comes back ${comesTomorrow(id) ? 'tomorrow' : 'another day'}.`;
export const tomorrow = p => {
  (save.back ||= {})[p.id] = [today(), 0];
};
// save.missed: for each tune that is not yours yet, the last day it was missed and on how many days so far. With the mic, one that only misses the timing adds no day, and keeps those it has.
function countMissed(id, adds) {
  const [day, n = 0] = save.missed?.[id] || [];
  if (!comesDaily(id)) delete save.missed?.[id];
  else if (adds && day !== today()) (save.missed ||= {})[id] = [today(), n + 1];
}
// On how many days tune id was missed, once those are enough for an easier run first. Else 0.
export const stuckFor = id => {
  const n = save.missed?.[id]?.[1] || 0;
  return n >= STUCK ? n : 0;
};
// Tune p is yours now. The other versions of it that are yours too stop coming back, when they ask for no hand that p does not ask for: with both hands you play the right hand as well.
function endOthers(p) {
  for (const q of LESSONS.flatMap(allOf))
    if (
      save.back?.[q.id] &&
      q.id !== p.id &&
      yours(q) &&
      short(q) === short(p) &&
      [true, false].every(lh => !plays(q, lh).length || plays(p, lh).length)
    )
      delete save.back[q.id];
}
// Tune p was played to its end. Call it before save.fin knows, and after learn(). ok: right and in time. No answer when it was too slow, or without the band: then it still waits.
// fresh: this run made it yours. Learned is confirmed on the day it comes back: 'held' when it went well, 'again' when it did not, and then it comes once more the day after. It stays yours either way.
export function keepComing(p, ok, fresh) {
  if (p.half) return ''; // the whole tune comes back
  const back = save.back?.[p.id],
    daily = comesDaily(p.id) > (src === 'mic' ? 1 : 0); // by microphone there is no timing to come back for
  countMissed(p.id, daily);
  if (fresh && !p.added) endOthers(p);
  if (daily || (fresh && !p.added)) tomorrow(p);
  else if (!back) {
    if (p.taught && !p.added && (!hasRoad(p.id) || ended()) && !save.fin[p.id]) tomorrow(p); // a song with a road of its own takes no place of a lesson tune. After the finale there is none to take it from
  } else if (waited(back) >= 0 && ok !== undefined) {
    if (!ok) tomorrow(p);
    else if (back[1] < WAITS.length - 1) save.back[p.id] = [today(), back[1] + 1];
    else delete save.back[p.id];
    if (ok) (save.held ||= {})[p.id] = Math.max(heldOf(p), back[1] + 1);
    return ok ? 'held' : 'again';
  }
  return '';
}
// How often tune p came back and held, 0 to 3. Each time its arrangement got richer, for good (earned() in ladder.js). It never goes down.
export const heldOf = p => save.held?.[p.id] || 0;
// The same with the return that is due today: its run has already what it is about to earn.
export const heldNow = p => {
  const back = save.back?.[p.id];
  return back && waited(back) >= 0 && mayComeBack(p.id) && yours(p) ? Math.max(heldOf(p), back[1] + 1) : heldOf(p);
};
// Can its arrangement get richer? Not where it has a groove of its own or needs a plain one, nor where its bars differ.
const PLAIN = ['strings', 'swing', 'big', 'calls', 'jam', 'meters', 'groove'];
export const canGrow = p => !PLAIN.some(k => p[k]);

// ---------- what opens the gig of a venue ----------
// Its lessons are learned or played through, its big piece is played, and from the send-off on your own song is written and rehearsed. Then you can play it, whatever you own, and two stars open the next venue.

// A lesson has two marks. Played: every step was played to its end, however it went.
export const stepsDone = l => l.parts.map((_, k) => !!save.pd[l.id]?.[k]);
export const played = l => stepsDone(l).every(Boolean);
// Learned: its last tune is yours too. A tune is yours with the notes star and the timing star, with the band and at its speed (finish.js).
// save.mine keeps them by the id of the piece, and nothing takes one away.
export const tuneOf = l => stepsOf(l).findLast(p => !p.kind); // the one you picked, where there are two
// Its tune, or the two to choose from. Either of them is enough for the lesson.
export const tunesOf = l => {
  const p = l.parts.findLast(p => !p.kind);
  return p.or ? [p, p.or] : [p];
};
export const goalFor = id => LESSONS.find(l => tunesOf(l).some(p => p.id === id)); // the lesson that this piece is the goal of
// Is the tune of lesson l still to pick? Once its first part was begun the pick stands.
export const canPick = l => {
  const [p, or] = tunesOf(l);
  return !!or && !save.picked?.[p.id] && !stepsDone(l)[l.parts.indexOf(p)];
};
export const pickTune = (l, p) => {
  (save.picked ||= {})[tunesOf(l)[0].id] = p.id;
  store();
};
const isGoal = id => !!goalFor(id) || isAdded(id);
export const yours = p => !isGoal(p?.id) || !!save.mine[p.id];
export const learned = l => played(l) && tunesOf(l).some(yours);
export const learn = p => {
  if (isGoal(p.id)) save.mine[p.id] = 1;
};
// A tune with the notes star alone is played through: save.through keeps it, and a later run on a keyboard can still make it yours. By microphone the game hears neither timing nor wrong keys, so there no tune gets further.
// How it was: 1 by microphone, 2 on a keyboard. The keyboard tells more, so it is the larger number, which also stays when two saves are put together (js/sync.js).
const [BY_MIC, BY_KEYS] = [1, 2];
export const playThrough = p => {
  if (isGoal(p.id) && !save.mine[p.id])
    (save.through ||= {})[p.id] = Math.max(save.through[p.id] || 0, src === 'mic' ? BY_MIC : BY_KEYS);
};
export const isThrough = p => !!save.through?.[p.id] && !save.mine[p.id];
// played through on a keyboard: its notes were right, and it still comes back for the timing, or for its long notes
export const needsTime = p => isThrough(p) && save.through[p.id] === BY_KEYS;
// A lesson that came into the list after you were past its place (js/renumber.js). It is not done, and nothing waits for it.
const passedAs = l =>
  tunesOf(l)
    .map(p => save.passed?.[p.id])
    .find(Boolean);
const isPassed = l => !!passedAs(l);
// played to its end, with a tune that is played through
export const wentThrough = l => played(l) && tunesOf(l).some(isThrough);
// What the road goes on for: the lesson is learned, or played through: right notes open the road, and timing makes the tune yours.
export const ready = l => learned(l) || wentThrough(l) || isPassed(l);
// its mark in a word, or '' when some of it was not played yet. Behind you: it is easier than a tune that is yours (2, see js/renumber.js), so the road shows it as past, and no sitting brings it
export const markOf = l =>
  learned(l)
    ? 'learned'
    : played(l)
      ? wentThrough(l)
        ? 'played through'
        : 'played'
      : passedAs(l) === 2
        ? 'behind you'
        : '';
// the lessons to rehearse for the gig of venue v
export const setFor = v => LESSONS.filter((l, i) => VENUE[v].ids.includes(l.id) && i >= first());
// After a lower result in a second test you may choose to go on from there (woke() in dream.js), and save.low is that lesson. The lessons from it up to the newest place that are still to do: they come first. None for everybody else.
const lowLeft = () => {
  const low = LESSONS.findIndex(l => l.id === save.low);
  return low < 0 ? [] : LESSONS.filter((l, i) => i >= low && venueOf(l.id) < lastOpen() && !ready(l));
};
const lowAt = v => lowLeft().filter(l => venueOf(l.id) === v);
// The first lesson from `from` on that is still to do, or `until` when there is none before that one
export const firstLeft = (from, until) =>
  LESSONS.slice(LESSONS.indexOf(from), LESSONS.indexOf(until)).find(l => !ready(l)) || until;
// the place that Career opens at: the newest one, or the one you went back to
export const careerAt = () => {
  const [l] = lowLeft();
  return l ? venueOf(l.id) : lastOpen();
};
// The lesson you are at, or none when you are through with all. One whose tune was missed today has had enough for today: the one after it comes first.
// had: a missed tune that the day begins with. Then each played lesson whose tune is on its way back is passed over, as those come one a day by themselves, and the day also has something new. With only such lessons left it is another one than that of had, and one not tried today.
export const lessonNow = (had, v = careerAt()) => {
  const low = lowAt(v),
    left = low.length ? low : setFor(v).filter(l => !ready(l)),
    tried = l => lastDay(tuneOf(l).id) === today(),
    waits = l => played(l) && (tried(l) || (!!had && !!save.back?.[tuneOf(l).id])),
    rest = left.filter(l => !tried(l));
  return left.find(l => !waits(l)) || rest.find(l => tuneOf(l).id !== had) || rest[0] || left[0];
};
// What comes next on the road at venue v, which is open: a lesson, the big piece, your song or the gig. The road and the sitting of the day (play/rehearsal.js) both ask here, so there is one answer. had: as in lessonNow()
// On the way back up (save.low) the gigs are open already, so there it is always a lesson.
// With the finale behind you the day goes on all the same: 'beyond', number n of what is in beyond.js. A place that is added later comes first, until its gig is passed.
export function nextUp(v = careerAt(), had) {
  if (!lowAt(v).length && !locked(v))
    return ended() && v === lastOpen() && gigPassed(v) ? {id: 'beyond', v, n: save.beyond || 0} : {id: 'gig', v};
  const l = lessonNow(had, v);
  return l ? {id: 'lesson', l, v} : {id: needs(v).find(n => !n.done).id, v};
}
// A lesson that is new to you, though the road is past it: nothing of it was played before it came. The road and the sitting of today both say so.
export const newBehind = l => {
  const mark = passedAs(l);
  return !played(l) && (mark === 1 || (mark === 3 && !stepsDone(l).includes(true)));
};
// The lesson behind you that the sitting of today brings before what is next, one each time: first one you left half done, then the new ones as the road has them. Not one that would only be easier than what you play (2, see js/renumber.js).
// A tune you missed is none of them: that comes back by itself. Nor is a lesson you never opened though the road is past it, as after a dream that put you further back, nor one that is next anyway (lowLeft()).
// The first three come one day after another. From then on, who plays every day gets one every other day, so that it does not feel like being sent back. After a day without the piano there is always one.
const EASY = 3;
export const behind = () => {
  const low = lowLeft(),
    left = LESSONS.filter(
      (l, i) =>
        i >= first() &&
        !played(l) &&
        !low.includes(l) &&
        (newBehind(l) ||
          (stepsDone(l).includes(true) && (isPassed(l) ? markOf(l) !== 'behind you' : venueOf(l.id) < lastOpen()))),
    ),
    had = LESSONS.filter(l => isPassed(l) && passedAs(l) !== 2 && played(l)).length,
    day = Date.parse(today()) / 864e5,
    yesterday = new Date((day - 1) * 864e5).toISOString().slice(0, 10);
  if (had >= EASY && day % 2 && Object.values(save.last || {}).includes(yesterday)) return undefined;
  return left.find(l => !newBehind(l)) || left[0];
};
// why lesson l comes, or '' when it is not that one
export const whyNow = l =>
  !l || l !== behind() ? '' : `${newBehind(l) ? 'New since you were here' : 'Not finished yet'}: ${l.nick}`;
// Your level: the first lesson you are not through with. When all are, it is the last one, until the road opens further.
export const levelNow = () => {
  const set = setFor(lastOpen());
  return lowLeft()[0] || set.find(l => !ready(l)) || set.at(-1) || LESSONS.at(-1);
};
// The letters under the notes of p go as your level goes up. 'on': they are printed beside the finger numbers, so you learn both at once, in the garage.
// 'after': a letter comes once its note is played, in the open mic. 'off': none. Reading practice and the dream ask what you can read, so nothing is told before you play.
const [ON, AFTER] = [0, 1]; // the last places with them
export function lettersFor(p) {
  const v = venueOf(levelNow().id);
  return v > AFTER ? 'off' : v > ON || p.read || dreaming() ? 'after' : 'on';
}
// The hand that teaches a part steps back in the same way (teach.js). 'all': it plays the part and then shows every finger, in the garage and at the open mic.
// 'watch': it plays the part, and then you read, on the bar tour and in the studio. 'none': you only hear the part.
const [LEADS, PLAYS] = [1, 3]; // the last places with them
export function handFor() {
  const v = venueOf(levelNow().id);
  return v > PLAYS ? 'none' : v > LEADS ? 'watch' : 'all';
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

// Has the finale been played to the end? Then the road asks for nothing more.
export const ended = () => !!save.fin.finale;

// what is done in a key, in the order it is learned, each with the piece that does it
export const keySteps = k => {
  const t = KEYTUNE[k],
    o = [
      [save.best[k + '1'] || save.best[k], k + '1'],
      [save.best['ch' + k] || (k === 'C' && save.best.L6a), 'ch' + k],
    ];
  if (t) o.push([t.some(id => save.fin[id] || save.best[id]), t[0]]);
  return o;
};
// how many of the 24 keys have something done in them
export const keysBegun = () => [...CIRCLE, ...REL].filter(k => keySteps(k).some(x => x[0])).length;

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
export const readTo = () => [...TAUGHT.map(knows), false].indexOf(false);
// Are you through with the lesson that has this piece, or did the dream skip it?
export const taught = id => past(LESSONS.findIndex(l => l.parts.some(p => p.id === id)));
// the same for lesson number i, from 0
export const past = i => i < first() || ready(LESSONS[i]);

// ---------- what the warm-up may ask for ----------
// Each thing is taught in a lesson, found by a piece of it. The warm-up, the sitting of the day and the lists of the rehearsal ask for nothing before that.
// The order here is that of the steps, and a step waits for all before it: the left hand has its lesson before the dot, and its lines come after both.
// The last step of the reading lines (STEPS in content/reading.js) that you know the rhythms and the hands for, or -1: no line yet.
const RHYTHMS = [
  ['L1a', 1], // five notes on the page
  ['eighths', 3],
  ['dots', 5],
  ['L3a', 6], // the left hand
  ['C1', 9], // the hand moves along the keys
];
export function readMost() {
  const next = RHYTHMS.findIndex(([id]) => !knows(id));
  return next < 0 ? RHYTHMS.at(-1)[1] : next ? RHYTHMS[next - 1][1] : -1;
}
// Playing back by ear, as the last step of EARS in content/ear.js, or -1: three notes next to each other once you know five keys, longer tunes from the first round of it in a lesson, and in minor from the minor chords on.
export const earMost = () => (!knows('L1a') ? -1 : knows('L18a') ? 9 : knows('joyLeft') ? 2 : 0);
// How far the scales and the chords of a key go is in known.js, as turn() asks there too.
// The chase asks for the scale with the thumb under, so it waits for the lesson that teaches it.
export const canChase = () => taught('C1');
// The songbook and the wheel of keys show what is open by now, and the rest comes as you reach it: the kinds of practice, the lines to read, and the tunes by ear in so many hand positions.
export const kindOpen = kind =>
  ({
    scales: () => knows('C1') || SC1.some(levelFor),
    chords: () => knows('L6a') || CH.some(levelFor),
    read: () => readMost() >= 0,
    ear: () => earMost() > 0, // the songbook has no limit to its steps, so it waits for the round in a lesson
  })[kind]();
export function lineOpen(id) {
  const at = /^ln(\d)(.)$/.exec(id);
  if (at) return +at[1] <= readTo() && (at[2] === 'r' || knows('L3a'));
  return {
    lnreal: () => readTo() === TAUGHT.length, // it can be in any of the positions
    'r-treble': () => knows('C1'),
    'r-bass': leftScales,
    'r-both': leftScales,
  }[id]();
}
export const earOpen = i => i <= readTo();
// A key (its scale or its chords) is there once you have played it, or a lesson of it. From the studio on, so are the major keys with few signs, from the send-off on the minor ones too, and in the end all.
export function keyOpen(p) {
  const v = lastOpen(),
    [STUDIO, SENDOFF] = [3, 4],
    key = p.of.replace('ch', ''),
    minor = key.endsWith('m');
  if (levelFor(p) || LESSONS.some((l, i) => l.parts.some(x => x.of === p.of) && (i < first() || save.pd[l.id])))
    return true;
  return v > SENDOFF || (v >= (minor ? SENDOFF : STUDIO) && Math.abs(p.k || 0) <= v);
}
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
export const readWell = pos => pos >= 0 && ((save.lines ||= {})[pos] = 1); // -1: a position of MINOR in reading.js, which counts for nothing
