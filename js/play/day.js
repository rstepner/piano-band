// The sitting of today, as it is kept: after a long break a tune you know and that of your last lesson, or else the tune that comes back, a round of keys, a line to read or a tune by ear, and what is next on the road, with one more tune that comes back in the middle of it. rehearsal.js makes it and plays it, the career sign of the first screen (screens/front.js) says what it holds and begins it.
// It is there once a day. You can leave in the middle and go on where you stopped, also in a browser that was closed. When all is done, so is the day, until tomorrow.

import {save, store, today, tomorrow} from '../state.js';
import {LESSONS, nick, stepsOf} from '../content/lessons.js';
import {byId, short} from '../content/pieces.js';
import {barName} from '../music.js';
import {lower, many, upper} from '../util.js';
import {
  behind,
  careerAt,
  dueBack,
  duesBack,
  ended,
  gigPassed,
  goalFor,
  lastDay,
  lastOpen,
  layersAt,
  longBreak,
  needs,
  needsTime,
  nextUp,
  isThrough,
  played,
  playedBefore,
  ready,
  setFor,
  stepsDone,
  whyNow,
  yours,
} from './progress.js';
import {beyondSays} from './beyond.js';
import {fixBars} from './modes.js';
import {backUp, gigNow, titleOf} from './why.js';

// save.day: [the day, its parts, which of them are done, the place of the one that comes next, the seconds it has gone on]. A day from before there were any has no seconds.
// A part is kept as what it takes to make it again: the name of its maker in rehearsal.js, and what that asks for. Add new makers at the end of the list there.
const kept = () => (save.day?.[0] === today() ? save.day : null);
export function keepDay(parts, k) {
  const all = parts.filter(p => p.as),
    asks = all.find(p => ['read', 'ear'].includes(p.as[0]));
  if (asks) save.turn = asks.as[0]; // the next day has the other one
  save.day = [
    today(),
    all.map(p => p.as),
    all.map(p => +!!p.done),
    parts.slice(0, k).filter(p => p.as).length,
    timeToday(),
  ];
  store();
}
// how many seconds of today were played so far. They only say when to stop, and are never shown
export const timeToday = () => kept()?.[4] || 0;
export function addTime(secs) {
  if (kept()) save.day[4] = Math.round(timeToday() + secs);
}
// Was this part done somewhere else meanwhile, as in the career? An encore never was: the same tune played elsewhere is none.
const DONE = {
  back: id => lastDay(id) === today(),
  step(id, k, recap) {
    const l = LESSONS.find(l => l.id === id);
    if (!recap) return !!stepsDone(l)[k];
    const p = stepsOf(l)[k];
    return yours(p) || (isThrough(p) && (!needsTime(p) || lastDay(p.id) === today())); // one that needs the timing still gets its tries, once a day
  },
  bit: (id, k) => DONE.step(id, k),
  layer: (v, id) => !!layersAt(v).find(x => x.p.id === id)?.done,
  song: v => !!needs(v).find(n => n.id === 'song')?.done,
  gig: (v, before) => !before && gigPassed(v),
  reunion: id => DONE.back(id),
  // new each time, so one that was played elsewhere is another one
  read: () => false,
  ear: () => false,
  turn: () => false, // see dayNow()
  beyond: n => (save.beyond || 0) > n,
  check: id => DONE.back(id),
  riff: more => !more && DONE.back('riff'), // with two bars more it is another one
  // redo has none: its steps were done long before today
};
// The sitting as it stands: what each part is made of, which are done, and where it goes on. over: that was all for today. Nothing at all when today has not begun.
export function dayNow() {
  const day = kept();
  if (!day) return null;
  const [, parts, was, from] = day,
    went = parts.map((as, i) => !!was[i] || !!DONE[as[0]]?.(...as.slice(1))),
    done = parts.map(([id], i) => went[i] || (id === 'turn' && went[i + 1])), // the tune it stands in was played elsewhere, or went on without it
    next = done.findIndex((x, i) => i >= from && !x),
    k = next < 0 ? parts.length : next;
  return {parts, done, k, over: k === parts.length && done.includes(true)};
}

// What is next on the road, for today. A tune that was missed comes first in the sitting, so its lesson has had its turn with that.
export function nextToday() {
  const back = dueBack();
  return nextUp(careerAt(), back?.missed && back.id);
}

// The tune that cost the most at the gig of venue v, when that was not enough: its bars come before the next try. Nothing when it has none left to fix, or when the tune was played today or comes back today by itself, as no tune comes twice in a day.
export function toMend(v) {
  const {id} = save.again?.[v] || {},
    p = id && !gigPassed(v) && byId(id);
  return p && fixBars(p, 'b').length && lastDay(id) !== today() && !duesBack().some(x => x.id === id) ? p : null;
}

// ---------- when you will play next ----------
// Asked at the end of a day, and never checked: nothing says that a time was missed (ADR 0003). save.when has the answer.
const WHEN = {morning: 'After breakfast', work: 'After work', bed: 'Before bed', none: 'Not sure'},
  ASKS = 2; // days on which it is asked. Without an answer it then counts as "Not sure"
// Is it asked today? Not on your first day. After a reunion it is asked anew, once: save.asked has today then.
export function askWhen() {
  if (longBreak() && save.asked?.[0] !== today()) {
    delete save.when;
    delete save.asked;
  }
  const [day, n = 0] = save.asked || [];
  if (save.when || !playedBefore()) return false;
  if (day === today()) return true;
  if (n >= ASKS) return false;
  save.asked = [today(), n + 1];
  store();
  return true;
}
export function keepWhen(id) {
  save.when = id;
  store();
}
// The question with its answers, or what is said after one: the one that was tapped
export const whenPart = said =>
  `<div class="when"><p>${
    said ? (said === 'none' ? 'Any time is fine.' : `${WHEN[said]} it is. See you then.`) : 'When will you play next?'
  }</p>${
    said
      ? ''
      : `<div>${Object.entries(WHEN)
          .map(([id, name]) => `<button data-w="when" data-when="${id}">${name}</button>`)
          .join('')}</div>`
  }</div>`;
// The line on the profile. '' as long as the question is still open
export function whenYouPlay() {
  const id = save.when || (save.asked?.[1] >= ASKS && 'none');
  return !WHEN[id] ? '' : `You play ${id === 'none' ? 'at any time' : lower(WHEN[id])}`;
}
// a tap on it goes on to the next answer
export function turnWhen() {
  const ids = Object.keys(WHEN);
  keepWhen(ids[(ids.indexOf(save.when || 'none') + 1) % ids.length]);
}

// ---------- in words ----------
const upNext = () => {
  const {id, l, v, n} = nextToday();
  return {
    id,
    name: {
      lesson: () => lessonSays(l),
      big: () => short(layersAt(v).at(-1).p),
      song: () => 'Your own song',
      gig: () => `Your ${gigNow()}`,
      beyond: () => beyondSays(n),
    }[id](),
  };
};
// How close the gig of venue v was the last time, and with bars the ones that come before the next try. Without the numbers, as in an old save, only what it lacks.
function lastTry(v, bars) {
  const {ok, n, need} = save.again?.[v] || {},
    time = save.lacks[v] === 'time',
    p = bars && toMend(v);
  if (!n) return time ? 'It still needs steadier time.' : 'It still needs more right notes.';
  const close = `${ok} of ${n} notes ${time ? 'in time' : 'right'} last time, and ${need} is enough.`;
  if (!p) return close;
  const fix = fixBars(p, 'b'),
    [from, to] = [fix[0], fix.at(-1)].map(barName);
  return `${close} First ${from === to ? `bar ${from}` : `bars ${from} to ${to}`} of ${short(p)}.`;
}
// how far the gig is. bars: also say which bars come before it
function untilGig(bars = true) {
  const v = lastOpen(),
    left = setFor(v).filter(l => !ready(l)).length,
    {id} = nextToday();
  if (backUp()) return backUp();
  if (ended()) return '';
  if (left) return `${many(left, 'lesson')} left before your ${gigNow()}.`;
  if (id === 'gig' && !gigPassed(v) && save.lacks?.[v]) return lastTry(v, bars);
  return id === 'gig' ? (gigPassed(v) ? '' : 'You are ready for it.') : `One more thing before your ${gigNow()}.`;
}
// Is the gig what comes next, and still to pass? Not while the rest of a lesson from behind you comes before it.
const gigNext = () => nextToday().id === 'gig' && !gigPassed(lastOpen()) && !cutShort();
// what tomorrow begins with. An open gig is what it is about, so that is named before the tune that comes back
function tomorrowSays() {
  const back = dueBack(tomorrow()),
    comes = back && `Tomorrow ${short(byId(back.id))} comes back`,
    l = cutShort(),
    goesOn = l && `esson ${LESSONS.indexOf(l) + 1} goes on`;
  if (gigNext())
    return `Tomorrow: your ${gigNow()}${save.lacks?.[lastOpen()] ? ', once more.' : '. You are ready for it.'}`;
  if (l) return back ? `${comes}, and l${goesOn}.` : `L${goesOn} tomorrow.`;
  return back ? `${comes}.` : `Next time: ${upNext().name}.`;
}
// The two lines of a day that is over, on its last page and on the career sign: what tomorrow begins with, and under it how far the gig is, or with the gig itself next the tune before it.
export function dayEnds() {
  const back = dueBack(tomorrow()),
    isOpen = nextToday().id === 'gig' && !gigPassed(lastOpen());
  return {
    what: tomorrowSays(),
    why: gigNext()
      ? back
        ? `${short(byId(back.id))} is the warm-up.`
        : ''
      : isOpen // the rest of a lesson comes first, so "You are ready for it" would be about that
        ? `After that comes your ${gigNow()}.`
        : untilGig(),
  };
}
const WARM = ['back', 'key', 'fix', 'reunion', 'solo', 'encore', 'read', 'ear', 'check', 'riff']; // the parts of a day that are not of the road
export const isRoad = as => !!as && !WARM.includes(as[0]);
const isOf = l => as => ['step', 'bit'].includes(as[0]) && as[1] === l.id;
const lessonSays = l => `Lesson ${LESSONS.indexOf(l) + 1}: ${nick(l)}`;
// the tune of the last lesson in a reunion, in words. id: that tune
const lookAt = id => `a look at lesson ${LESSONS.indexOf(goalFor(id)) + 1}`;
// What is left of today: in a reunion the look at the last lesson, as the rest hangs on it. Else the lesson that comes first in it, or with the road behind you the tune that comes back, or a key, or a line to read, a tune by ear, the tune of a reunion, or the encore. '' for anything else of the road.
function leftOf({parts, done, k}) {
  const left = parts.filter((_, i) => i >= k && !done[i]),
    look = left.find(([id]) => id === 'check'),
    l = LESSONS.find(l => l.id === left.find(as => ['step', 'bit', 'redo'].includes(as[0]))?.[1]);
  if (look) return upper(lookAt(look[1]));
  if (l) return lessonSays(l);
  const more = left.find(([id]) => id === 'beyond');
  if (more) return beyondSays(more[1], more[2]);
  if (left.some(([id]) => !WARM.includes(id))) return '';
  const [id, piece] = left[0];
  if (id === 'read') return 'A line to read';
  if (id === 'ear') return 'A tune by ear';
  if (id === 'riff') return 'Your riff';
  return id === 'back'
    ? `${short(byId(piece))} comes back`
    : ['key', 'reunion'].includes(id)
      ? titleOf(byId(piece))
      : id === 'solo'
        ? byId(byId(piece).small).t
        : `${short(byId(piece))}, ${id === 'encore' ? 'your encore' : 'once more'}`;
}
// what follows the tune of a reunion, or one that was missed. old: the lesson from behind you, if there is one. The name of a big piece stays as it is
function afterKnown(old) {
  const {id, name} = upNext();
  return old ? lower(lessonSays(old)) : id === 'big' ? name : lower(name);
}
// How long something takes, in whole minutes, and '' for 0
export const aboutTime = n => (n > 1 ? `about ${many(n, 'minute')}` : n ? 'about a minute' : '');
const ROOM = 96; // letters that the sign has in two lines on a low phone
// The line of a new day: what it holds, how long it is, and how far the gig is. Where that is too long, the gig is left out. The numbers of a gig that was not enough stay, and the first page says the time.
function newLine(what, time, gig) {
  const tried = gig && nextToday().id === 'gig' && save.lacks?.[lastOpen()],
    all = [what, !tried && time, gig].filter(Boolean).join(' ');
  return tried || !time || `Today. ${all}`.length <= ROOM ? all : `${what} ${time}`;
}
// The line of a day that is over. How far the gig is gives way where there is no room for it, as with a time that you said.
function overLine() {
  const {what, why} = dayEnds(),
    said = save.when !== 'none' && WHEN[save.when],
    short = said ? `${what} ${said}, as you said.` : what,
    all = `${short} ${why}`.trim();
  return `Done for today. ${all}`.length > ROOM ? short : all;
}
// What the first screen says of today, on its career sign. ahead(): what a new day would hold (rehearsal.js), as a lesson from behind you can take all of it. minutes(): how long the rest of it is, or a new day, 0 when that is not known.
export function daySays(ahead, minutes = () => 0) {
  const day = dayNow();
  if (day?.over) return {done: true, name: 'Done for today', line: overLine()};
  const {name} = upNext(),
    about = aboutTime(minutes()),
    time = about && `${upper(about)}.`;
  if (day?.done.includes(true))
    return {
      name: 'Go on with today',
      line: [`${leftOf(day) || name}.`, about && `${upper(about)} to go.`].filter(Boolean).join(' '),
    };
  const old = behind(),
    left = day ? day.parts.slice(day.k) : longBreak() || dueBack()?.missed ? ahead() : [], // a day that was begun, and nothing of it played yet, is as it was kept
    known = left.find(([id]) => id === 'reunion')?.[1],
    look = left.find(([id]) => id === 'check')?.[1], // how it will go nobody knows, so nothing is said of what follows
    then = look ? lookAt(look) : known && afterKnown(old);
  if (known) return {name: 'Welcome back', line: newLine(`First ${short(byId(known))}, then ${then}.`, time)};
  if (look) return {name: 'Today', line: newLine(`First ${then}.`, time)}; // the tune before it was passed over
  const [what, id, how] = left[0] || [];
  if (!old && what === 'back' && how === 'missed') {
    const more = left.some(([id]) => !WARM.includes(id)), // something of the road comes after it
      again = `${short(byId(id))} again`;
    return {
      name: 'Today',
      line: newLine(`${more ? `First ${again}, then ${afterKnown()}` : again}.`, time, untilGig(false)),
    };
  }
  if (!old) return {name: 'Today', line: newLine(`${name}.`, time, untilGig())};
  const both = ahead().some(
    as => !['back', 'key', 'encore', 'read', 'ear', 'riff', 'turn'].includes(as[0]) && !isOf(old)(as),
  );
  return {name: 'Today', line: newLine(both ? `${name}. First, ${lower(whyNow(old))}.` : `${whyNow(old)}.`, time)};
}
// Today stopped in the middle of lesson l, as it was too long for one day.
const stoppedIn = l =>
  !!l && !!dayNow()?.parts.some(isOf(l)) && stepsDone(l).includes(true) && stepsDone(l).includes(false);
// the lesson from behind you that this happened to, if any
export const halfBehind = () => (stoppedIn(behind()) ? behind() : null);
// the lesson that today stopped in, that one or the next on the road
const cutShort = () => halfBehind() || LESSONS.find(l => l === nextToday().l && stoppedIn(l));
// what one more is, on the button of the page at the end
export function oneMore() {
  if (cutShort()) return 'Rest of the lesson';
  const {id, l} = nextToday(),
    lesson = l && played(l) ? 'Another try' : 'One more lesson'; // played already, so only its tune is missing
  return {lesson, big: 'The big piece', song: 'Your own song', gig: 'Play the gig', beyond: 'One more'}[id];
}
