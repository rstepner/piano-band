// Everything you practise, one part after another, with a row of signs between them. It has four beginnings:
// The sitting of today, from the career sign on the first screen (sitting()): after a long break a tune you know, the tune that comes back, one round of keys, a line to read or a tune by ear, and what is next on the road, or after the finale what beyond.js has, with one more tune that comes back in the middle of it. It ends with the encore, a tune of yours that is not judged. It is there once a day, and goes on where you left it (day.js). Its back button leads to where you began it.
// A lesson, from its star on the road (rehearse()), when it is not the next one, which begins the sitting of today: the steps of it that are still to do, its tune while that is not yours, or all of them once it is learned.
// The warm-up, from the rehearsal, one of the three signs on the first screen (warmup()): the basics, and only what your lessons have taught (readMost() and its neighbours in progress.js). A minute of the chase (js/chase/), a piece for the next member of the band, a tune that was new last time, or that you learned a week or a month ago (dueBack() in progress.js),
// a scale or the chords of two keys you know, a tune by ear, a fresh reading line, and a tune you know, from the next gig once its lessons are learned.
// One piece that you choose (practise()), or your own song, from its star on the road.
// The short lesson before a booking has the same row of signs: the parts of its song, one after another, and then the whole song, which is the booking itself.
// The refresher before a gig of your own too: what the evening is about (content/refresh.js), and then the gig.
// Each part is a run like any other, and counts like any other. Only its result gives way to the row of signs.
// Between two parts is one page, always the same: how the last one went, and what comes next. Its yellow button goes on, and so does a key at the top of the piano. A key at the bottom plays the last one again.
// A song you added yourself (content/added.js) has a small road of its own (content/path.js), and each stop of it is a short rehearsal: learnStop().
// The big piece of a place has a stop on its road too: rehearseBig().
// You can also choose one piece yourself (screens/rehearse.js): then there is only that part, and its result is shown as always.

import {$, cur, flow, g, md, save, src, store, to, today} from '../state.js';
import {openChase} from '../chase/chase.js';
import {routeToday} from '../chase/daily.js';
import {er} from '../content/ear.js';
import {taughtAt} from '../content/asks.js';
import {LESSONS, allOf, stepsOf} from '../content/lessons.js';
import {ALL, byId, fullName, hasRoad, kind, piece, roadSong, short} from '../content/pieces.js';
import {POS, rl} from '../content/reading.js';
import {CH, SC1} from '../content/scales.js';
import {places} from '../content/fingers.js';
import {chordPart, had, rounds, scaleOf, stopsOf} from '../content/path.js';
import {fingered} from '../content/findfingers.js';
import {growing, sections} from '../content/sections.js';
import {isShort} from '../content/own.js';
import {goalOf, refreshers} from '../content/refresh.js';
import {STYLES} from '../content/pop.js';
import {FACES} from '../content/studio.js';
import {ROOM, VENUE, eventOf, gigNameOf, venueOf} from '../content/venues.js';
import {
  OFCHASE,
  backUp,
  gigNow,
  levelledUp,
  ofNew,
  ofPiece,
  ofSecond,
  ofStep,
  reason,
  titleOf,
  withBand,
} from './why.js';
import {KIC, esc, ic, starPic, tableau} from '../draw/art.js';
import {firstBars, sheet} from '../draw/engrave.js';
import {fingering} from '../draw/fingering.js';
import {MEMBERS} from '../content/members.js';
import {band, bandOf} from '../draw/people.js';
import {redden} from '../draw/sheet.js';
import {barName, duo} from '../music.js';
import {checkDelay, checking} from '../piano/delay.js';
import {connect} from '../piano/input.js';
import {onTurn, win} from '../screens/edges.js';
import {nextCard} from '../screens/nextmember.js';
import {rouse} from '../sound.js';
import {beyondAt, kindAt, nextLayers} from './beyond.js';
import {perform, tip} from './bookings.js';
import {secondVisit} from './change.js';
import {copy, hasBegun, isNew, rewatch, unseen} from './copy.js';
import {showOf} from '../content/shows.js';
import {finish, meet, notDone} from './finish.js';
import {offer} from './garage.js';
import {
  aboutTime,
  addTime,
  askWhen,
  dayEnds,
  dayNow,
  halfBehind,
  isRoad,
  keepDay,
  keepWhen,
  nextToday,
  oneMore,
  timeToday,
  toMend,
  whenPart,
} from './day.js';
import {dues, turn} from './keys.js';
import {knows} from './known.js';
import {
  behind,
  canChase,
  canGrow,
  canPick,
  dotsOf,
  dueBack,
  duesBack,
  earMost,
  ended,
  gigPassed,
  goalFor,
  heldNow,
  heldOf,
  inBook,
  keepLayer,
  lastDay,
  lastOpen,
  layersAt,
  learned,
  lessonNow,
  lettersFor,
  isThrough,
  kindOpen,
  longBreak,
  longerBreak,
  longestAgo,
  markOf,
  mayComeBack,
  near,
  needs,
  needsTime,
  nextUp,
  pickTune,
  played,
  readAt,
  readMost,
  ready,
  setFor,
  songNow,
  starsOf,
  stepsDone,
  stuckFor,
  tuneOf,
  tunesOf,
  wentThrough,
  whyNow,
  yours,
} from './progress.js';
import {easier, fixBars, gigPace, how, inTime, pm, practising, slowest, tempo} from './modes.js';
import {STARS, count, needed} from './score.js';
import {TAKES, drawScale, gig, pick, putUp, setOf} from './sets.js';
import {said} from './tale.js';
import {opening, whenOver} from '../scenes/scenes.js';
import {askName, naming} from '../screens/bandname.js';
import {friendly} from './band.js';
import {hush, playFirst, playPiece, playTape} from './tape.js';
import {ringOf} from './teach.js';
import {openWriting} from './write.js';
import {alsoThen, cameIn, choseIt, forGig, noTry, now, setNow, steadyLaps, toShow, wayBack} from './part.js';
import {end} from './clock.js';
import {inWords} from './solo.js';
import {card} from '../screens/page.js';
import {menu} from '../screens/menu.js';
import {list, lower, many, upper} from '../util.js';

const LAPS = 3, // of the scale or the chords: when all are steady, their key grows
  KNOWN = 3, // tunes you can play before old ones come back
  READ = 10, // seconds to read the page between two parts
  GLANCE = 4, // and when it has only a tick and the names
  EARLY = 800; // ms: the last keys of a part, or a second tap, do not take you past that page

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="warm" hidden><button class="round" data-w="back" aria-label="Back">${ic('back')}</button><div class="rp"></div><div class="today"></div><div class="tell"><div role="status"></div><div class="acts"><button class="go" data-w="go"></button><div><button class="round" data-w="again" aria-label="Play it again">${ic('again')}</button><button class="round" data-w="idea" aria-label="See the new thing of this lesson again">${ic('idea')}</button><button class="skip" data-w="skip">Skip</button><button class="skip pass" data-w="skip" hidden>Skip</button><span class="ease"><button data-w="slower">Slower</button><button data-w="hand">One hand</button></span><button class="round" data-w="hear" aria-label="Hear it first">${ic('hear')}</button><button class="solo first" data-w="first" hidden>${ic('hear')}<span>You, the first time<small></small></span></button><button class="solo" data-w="solo" aria-label="Hear your solo">${ic('hear')}<span>Hear your solo</span></button><button class="delay" data-w="delay" aria-label="Check the delay">${ic('drum')}<span>Check the delay</span></button></div></div><p class="foot"></p></div></section>`,
);
const box = $('warm');

// About how many seconds a part takes when it all goes well. A part of a tune is shown, played at your own pace, and then in time. One you know all of (joined) goes in time at once, and the piece so far is counted twice, as its second round may come (speedUp() in finish.js). tune: a short tune follows the scale.
function secondsOf(p, {laps, taught, joined, tune} = {}) {
  const e = p.ev?.at(-1);
  if (!e || kind(p) === 'Ear') return 40;
  if (kind(p) === 'Fits') return 50;
  const once = ((e.p + e.d) * 60) / p.bpm;
  if (p.joint !== undefined) return 3 * once + (3 * p.bar * 60) / p.bpm + 8;
  return taught ? (joined ? 1.5 * once + 6 : 3 * once + 8) : (laps || 1) * once + 12 + (tune ? 18 : 0);
}
// a step of a lesson: on the page, and playing. A new lesson first shows its new thing (copy.js).
export function start(l, k) {
  save.piece = l.id;
  store();
  flow.part = k;
  pick();
  !k && isNew(l) ? copy(l) : to.play();
}
// the piece that the ear on the page plays. Not what you read or find by ear: there it would give the notes away.
const tone = p => !['Read', 'Ear', 'Fits'].includes(kind(p)) && p;
const step = (l, k, p = stepsOf(l)[k]) => {
  return {
    step: true,
    secs: secondsOf(p, {laps: p.loop && LAPS, taught: kind(p) === 'Layer', joined: p.joined}),
    ...(p.loop && {laps: LAPS}),
    plays: p,
    hear: !(!k && isNew(l)) && tone(p), // a new thing has its own way to be heard (copy.js)
    go: () => start(l, k),
    ...(!k && isNew(l)
      ? {sign: 'idea', name: l.card.big, ...ofNew(l)}
      : {sign: KIC[kind(p)], name: titleOf(p), ...ofStep(l, p)}),
    // a layer of the big piece goes as a part of a tune (run.js, teach.js)
    ...(kind(p) === 'Layer' && {taught: true, joined: p.joined, hands: places(p), hear: false}),
  };
};
// any other piece. make(): the piece. go(play): play() is what starts it, when that is not the run itself
const own = (sign, name, make, more) => ({
  sign,
  name,
  secs: secondsOf(make(), more),
  ...ofPiece(make(), more?.laps, more?.tune, more?.picked),
  plays: !more?.fresh && make(),
  hear: !more?.fresh && tone(make()),
  go(play = to.play) {
    flow.played = false;
    putUp(make());
    play();
  },
  ...more,
});
const fresh = (sign, name, gen) => own(sign, name, gen, {fresh: gen});
const playedNow = p => ALL.some(x => x.of === p.of && lastDay(x.id) === today()); // with either hand
// One round of a key at a time, and the keys take turns. again: the sign is small, as you have been there. tune: a tune follows the last of them.
const oneRound = (p, more) => own(KIC[kind(p)], titleOf(p), () => p, {laps: 1, mix: true, ...more});
// The warm-up: the scale or chords of two keys you know, the first of them twice. With one key it is that one. Nothing you have played today.
// once: there is room for one round of each, and the tune follows the second.
function keysInTurn(once) {
  const [a, b] = dues([...SC1, ...CH])
    .filter(p => !playedNow(p))
    .map(turn);
  if (a && b && once) {
    const [x, y] = kind(a) === 'Scale' && kind(b) !== 'Scale' ? [b, a] : [a, b]; // a tune follows a scale only
    return [keyPart(x.id), keyPart(y.id, 'tune')];
  }
  if (a && b) {
    const [twice, other] = kind(a) !== 'Scale' && kind(b) === 'Scale' ? [b, a] : [a, b]; // a tune follows a scale only
    return [keyPart(twice.id), keyPart(other.id), keyPart(twice.id, 'last')];
  }
  return a ? [keyPart(a.id, 'alone')] : [];
}
// how: 'last' of the keys that take turns, 'tune' when a tune follows its one round, or 'alone'
const keyPart = (id, how) => {
  const p = byId(id);
  if (how === 'alone')
    return {...own(KIC[kind(p)], titleOf(p), () => p, {laps: LAPS, picked: true}), as: ['key', id, how]};
  const last = how === 'last',
    part = oneRound(p, last ? {again: true, tune: true} : {picked: true, tune: how === 'tune'});
  if (!last) return {...part, as: ['key', id, how]};
  return {
    ...part,
    as: ['key', id, how],
    // read when the page is up: by then it is known how the first visit went
    get what() {
      const visit = secondVisit(p);
      if (visit) return ofSecond(visit, kind(p) === 'Scale');
      return [part.what, reason(p, steadyLaps(p, 0)[0])].filter(Boolean).join(' ');
    },
  };
};
// Two or three keys in turn, twice: the ones you left longest.
export const canMix = list => dues(list).length > 1;
export function mixKeys(list) {
  const keys = dues(list).slice(0, 3).map(turn);
  starts({
    parts: [...keys, ...keys].map((p, i, all) => oneRound(p, {tune: i === all.length - 1})),
    chosen: true,
  });
}
const tune = (p, more) => own('tune', short(p), () => p, {id: p.id, ...more});
const notYours = p =>
  `It is not yours yet. Play ${needed(p.ev.length)} of its ${p.ev.length} notes right, and in time with the band.${p.held ? ' Hold its long notes to their end.' : ''}`;
// the tune that was new last time, or that you learned some days, a week or a month ago
function comeBack() {
  const back = dueBack();
  return back && backAgain(back.id, back.missed ? 'missed' : back.how);
}
// The others that come back on the same day, as many as RETURNS has room for: the next ones that are yours, or played through by microphone, as one that is not yet has two tries and is one a day.
// parts: what the day has of other tunes. lessons: those of today. Without any, the road holds only a gig, a song or the last of the big piece, and there is room for one more. No tune twice in a day, and no other version of one either.
function alsoBack(parts, lessons) {
  const names = new Set(
      [...parts.filter(x => x?.id).map(x => byId(x.id)), ...lessons.flatMap(allOf).filter(p => p.t)].map(short),
    ),
    more = duesBack().filter(({id, missed}) => {
      const p = byId(id);
      if (missed || !(yours(p) || (isThrough(p) && !needsTime(p))) || names.has(short(p))) return false;
      return names.add(short(p));
    });
  const full = lessons.length || parts.some(x => x?.bit); // a new song with its parts is as long as a lesson
  return more.slice(0, RETURNS - (full ? 1 : 0)).map(({id, how}) => backAgain(id, how));
}
const SINCE = {
  new: 'It was new last time.',
  days: 'You learned it a few days ago.',
  week: 'You learned it a week or more ago.',
  month: 'You learned it a month or more ago.',
};
// A return that did not go well begins again the day after, and then the tune is not new any more: it held before, or its first run is older than the day it waits from.
const PLAYED = {new: 'You played it last time.', days: 'You played it a few days ago.'};
const sinceOf = (p, how) =>
  ((heldOf(p) || save.firsts?.[p.id]?.d < save.back?.[p.id]?.[0]) && PLAYED[how]) || SINCE[how];
// What is new in the arrangement of tune p on the return that is due, once that player is in your band, and '' when nothing is (earned() in ladder.js).
function newIn(p, how) {
  const k = heldNow(p);
  if (!canGrow(p) || k === heldOf(p) || band() < k) return '';
  return [
    `${how === 'new' ? PLAYED.new : sinceOf(p, how)} Now the drummer fills in.`,
    'A week later: now the bass walks under it.',
    'A month later: now the guitar plays between the beats.',
  ][k - 1];
}
// The easier run that a tune begins with when it was missed on two days: 'l' or 'r', the hand that plays alone, in turn from day to day, or 'slow' for a tune of one hand. '' for none: where you lead, the speed is yours anyway.
function easyFirst(p) {
  const n = stuckFor(p.id);
  if (!n) return '';
  if (duo(p)) return n % 2 ? 'l' : 'r';
  return src === 'mic' || pm(p).me ? '' : 'slow';
}
const EASY = {
  l: 'The left hand alone first. Then both.',
  r: 'The right hand alone first. Then both.',
  slow: 'Slower first, as practice. Then all of it at its speed.',
};
const backAgain = (id, how) => {
  const p = ended() ? asLearned(id) : byId(id), // a song that came after the finale keeps the speed it has got to
    missed = how === 'missed',
    hard = pm(p).hard && fixBars(p, 'b').length > 0; // a stretch of it would not go the last time: that comes first, and then all of it
  const part = tune(p, {
    name: fullName(p),
    brief: short(p),
    missed,
    ...(hard && {
      what: 'Its hard bars first, slowly. Then all of it.',
      go() {
        flow.played = false;
        delete pm(p).hard;
        slowly(p);
      },
    }),
    why: missed ? notYours(p) : `${sinceOf(p, how)} Play it once more, so that it stays.`,
    as: ['back', id, how],
  });
  if (!missed) {
    const {why} = part,
      news = newIn(p, how);
    return {
      ...part,
      // read when the page is up: by microphone the band plays as always
      get why() {
        return (src !== 'mic' && news) || why;
      },
    };
  }
  if (hard) return part;
  const {what, go} = part;
  let eased = false; // only once: played again from the page, it is the tune itself
  return {
    ...part,
    // read when the page is up: by then it is known what hears you
    get what() {
      return EASY[easyFirst(p)] || what;
    },
    go() {
      const first = !eased && easyFirst(p);
      if (!first) return go();
      eased = true;
      flow.played = false;
      putUp(p);
      easier(p, first !== 'slow' && first);
      if (first === 'slow') md.bpm = Math.min(md.bpm, slowest(p) - 1); // practice also at a faster speed that you chose: else it would be a try
      to.play();
    },
  };
};

// After a long break the sitting starts with a tune you know: of those that are yours, or played through by microphone, the one that held most often, and of two alike the one from the earlier lesson. Not that of your last lesson, if there is another. One that still needs the timing comes back on its own day. back: the part that comes back today. No tune twice in a day.
function knownFirst(back) {
  if (!longBreak()) return null;
  const met = nextParts().map(
      ({id: tune, as: [what, id, k]}) =>
        (what === 'step' && stepsOf(lessonOf(id))[k].id) || (what === 'beyond' && tune),
    ),
    known = ALL.filter(
      p =>
        kind(p) === 'Tune' &&
        (save.mine[p.id] || (isThrough(p) && !needsTime(p))) &&
        mayComeBack(p.id) &&
        lastDay(p.id) !== today() &&
        ![back?.id, ...met].includes(p.id),
    );
  const newest = LESSONS.findLast(l => learned(l) || wentThrough(l)),
    older = known.filter(p => !newest || !tunesOf(newest).includes(p)),
    [first] = (older.length ? older : known).sort(
      (a, b) => returned(b) - returned(a) || taughtAt(a.id) - taughtAt(b.id) || 0,
    );
  return first ? reunion(first.id) : null;
}
// How many returns tune p has behind it: all of them when it waits for none any more. 0 by microphone, for one that was never played, and for one of no lesson, as that has no returns.
const returned = p => (!save.mine[p.id] || !save.fin[p.id] || !goalFor(p.id) ? 0 : (save.back?.[p.id]?.[1] ?? 3));
// How it goes is not counted (light, see part.js).
const reunion = id => {
  const n = Object.values(save.mine).filter(Boolean).length;
  return tune(byId(id), {
    light: true,
    why: `Good to have you back. ${n > 2 ? `${n} tunes are yours${band() ? ', and your band is here' : ''}.` : 'Everything is still here.'} Start with one you know.`,
    as: ['reunion', id],
  });
};

// Then comes the tune of the last lesson you learned before the one you are at, in place of the tune that comes back: a lesson rests on the one before it. How it goes decides what the day goes on with (lookedAt()).
// first: the tune that the day starts with. back: the part that comes back today. None before a gig, as that has tunes you know, nor after the finale, nor when it is of the lesson of the first tune. Nor when a tune that is not yours yet comes back from a later lesson: that one is the look at where you were.
function lastLesson(first, back) {
  const {id, l, v} = nextToday();
  if (!first || ['gig', 'beyond'].includes(id)) return null;
  const was = LESSONS.findLast((x, i) => (l ? i < LESSONS.indexOf(l) : venueOf(x.id) <= v) && learned(x)),
    p = was && [tuneOf(was), ...tunesOf(was)].find(yours);
  if (!p || !mayComeBack(p.id) || tunesOf(was).some(x => x.id === first.id) || lastDay(p.id) === today()) return null;
  return back?.missed && taughtAt(back.id) > taughtAt(p.id) ? null : MAKE.check(p.id);
}
const checkPart = id => {
  const p = byId(id);
  return tune(p, {
    name: fullName(p),
    brief: short(p),
    check: true,
    what: `From lesson ${LESSONS.indexOf(goalFor(id)) + 1}. Is it still in your fingers?`, // not as its why: after another part that is left out
    why: '',
    as: ['check', id],
  });
};
// A part of a lesson that is played again after that. j: a part of its tune. It is the same part under another name, as a step that was done before counts as done after a reload (DONE in day.js).
const redoPart = (id, k, j) =>
  j == null ? {...MAKE.step(id, k), as: ['redo', id, k]} : {...MAKE.bit(id, k, j), as: ['redo', id, k, j]};
const redoOf = l =>
  stepsOf(l).flatMap((_, k) => [...bitsOf(l, k).map((_, j) => redoPart(l.id, k, j)), redoPart(l.id, k)]);
// The tune of the last lesson was played. With too few notes right that lesson is the day: what is still to come of the road makes room for it, and waits. Only the first try counts. Nothing that was learned is taken away (ADR 0003).
function lookedAt(part) {
  if (!part.check || part.looked) return;
  part.looked = true;
  if (!part.lost) return;
  const l = goalFor(part.id),
    at = now.k + 1,
    stay = now.parts.filter((x, i) => i < at || x.done || !isRoad(x.as));
  now.parts = [...stay.slice(0, at), ...fitting(redoOf(l), stay), ...stay.slice(at)];
  alsoThen(`Your fingers need a day. Lesson ${LESSONS.indexOf(l) + 1} once more, then on.`);
}

// The encore: the last part of a sitting, a tune you know with everyone who is in the band. It never stops and is not judged (finishEncore() in finish.js). other: the tune you can have in its place
const encorePart = (id, other) => {
  const part = tune(byId(id), {
    encore: true,
    ...(other && {or: byId(other), hear: false}), // the button that skips it needs the room
    why: '',
    as: ['encore', id, other],
  });
  return {
    ...part,
    // read when the page is up: the drummer may have joined since the day began
    get what() {
      return now?.crew === 0 && band()
        ? 'Your first tune with your drummer. Nothing is counted.'
        : 'The encore: one you know, just for fun. Nothing is counted.';
    },
  };
};
// The two tunes for it are those of yours that you left longest. With none of your own it is one that was played through.
// parts: what the day has of other tunes. Nothing that comes back today or has its bars before a gig, no other version of it, and no song you added, as that waits on its own road.
function encoreFor(parts) {
  const mend = nextToday().id === 'gig' && toMend(lastOpen()), // its bars come before the gig
    met = [
      ...duesBack(),
      ...parts.filter(x => x.id && ['back', 'reunion', 'beyond', 'check'].includes(x.as?.[0])),
      ...parts.filter(x => x.as?.[2] === 'gig').map(x => ({id: x.as[1]})), // and once they were played
      ...(mend ? [mend] : []),
    ].map(x => short(byId(x.id))),
    all = ALL.filter(p => kind(p) === 'Tune' && !p.added && mayComeBack(p.id) && !met.includes(short(p))),
    mine = lastTaught(all.filter(p => save.mine[p.id])),
    first = longestAgo(mine) || longestAgo(all.filter(isThrough)),
    other = longestAgo(mine.filter(p => p !== first));
  return first && MAKE.encore(first.id, other?.id);
}
// The day is at its end and has no encore, as you knew no tune when it began, or it began before there was one: now it gets one, if you know a tune by now.
function addEncore() {
  const {day, just, k, parts} = now;
  if (day !== 'today' || just < 0 || k < parts.length || parts.some(x => x.encore)) return;
  const part = encoreFor(parts);
  if (part) parts.push(part);
}

// The tune of a lesson comes after its parts (content/sections.js), so that nothing in it is new. Each has one line over it, a cue for the hand.
// How it goes on from there is said step by step on the strip (teach.js), not here.
const taughtPart = (icon, x, more) =>
  own(icon, x.t, () => x, {taught: true, bit: true, hands: places(x), hear: false, why: '', ...more}); // it is played for you anyway, so there is no ear
const buildUp = p =>
  (p.taught && p.parts ? growing(p) : []).map(x =>
    taughtPart('tune', x, {what: x.why, joined: x.joined, ...(x.joined && {twice: () => how(x).lead})}),
  );
const TITLE = 26; // letters of a song's name over the music: with more, a narrow phone has no room for the hand
// One stop on the road of song p, which you added or which no lesson teaches. What you had already is left out, until you had all of it.
export function learnStop(p, id) {
  if (id === 'whole') return practise(p.id);
  const {icon, from, to, parts, done} = stopsOf(p).find(s => s.id === id),
    // it counts when it is played to its end
    learns = x => () => {
      (save.parts ||= {})[p.id] = [...new Set([...had(p), x])];
      store();
    },
    title =
      short(p).length > TITLE
        ? short(p)
            .slice(0, TITLE)
            .replace(/\s+\S*$/, '') + '…'
        : short(p),
    part = (x, more) => {
      const name = `${title}, ${x.t.replace(/^(Bar|Hardest|Its)/, lower)}`; // over the music it says which song it is from
      return taughtPart(icon, {...x, part: name}, {bit: parts.length > 1, learns: learns(x.t), what: x.why, ...more});
    },
    hand = x => ({r: ', the right hand', l: ', the left hand'})[x.one] || (duo(x) ? ', both hands' : ''),
    round = (x, k) => part(x, !x.why && {what: `Part ${k + 1} of ${p.parts.length}${hand(x)}.`}),
    of = {
      hear: () =>
        own(icon, 'Hear it', () => p, {
          listen: true,
          hear: false, // the ear on the page would play the same
          learns: learns(id),
          what: 'The band plays the whole song. The page goes along.',
          why: 'Tap the music when you have heard enough.',
        }),
      scale: () =>
        own(icon, titleOf(scaleOf(p)), () => turn(scaleOf(p)), {
          laps: LAPS,
          tune: false,
          learns: learns(id),
          why: 'A warm-up for this song. Its notes come from this scale.',
        }),
      chords: () =>
        part(chordPart(p), {learns: learns(id), why: 'A warm-up for this song. It uses these chords the most.'}),
    }[id],
    all = of
      ? [of()]
      : rounds(p)
          .slice(from, to)
          .flatMap((list, k) => list.map(x => round(x, from + k)));
  starts({parts: done.every(Boolean) ? all : all.filter((_, k) => !done[k]), song: p, stop: id, place: p.id});
}
// two stars for the tune of a lesson: when you choose it, it needs no parts any more
const playsWell = p =>
  LESSONS.some(
    l => starsOf(`${l.id}.${stepsOf(l).indexOf(p)}`) > 1 || (tunesOf(l).includes(p) && p !== tuneOf(l) && yours(p)),
  ); // the tune you did not pick has no stars

// A minute of the chase, on the route of the day (js/chase/daily.js). It is no run of a piece, so what the others have from counted() and partOver() is done here.
// It needs a keyboard, and the scale that its ramps ask for: you are through with the lesson of it, or the dream skipped it.
const canRide = () => (src === 'midi' || src === 'ble') && canChase();
const ride = () => ({
  sign: 'chase',
  name: 'A minute of the chase',
  ...OFCHASE,
  go() {
    const part = now.parts[now.k];
    openChase({
      route: routeToday,
      now: true,
      back: toChoice,
      skip,
      over({metres, practised = '', counted, slow = ''}) {
        part.done = true;
        if (counted?.grew.length) (now.grew ||= []).push(...counted.grew);
        part.went = {
          head: part.name,
          how: many(metres, 'metre'),
          read: [practised, counted?.words, slow].filter(Boolean).join(' '),
        };
      },
      onward() {
        now.just = now.k;
        now.k = after(now.k);
        signs(true);
      },
    });
  },
});

// The last tune of the warm-up comes from the lessons near yours, so that you can hear what you learned in it.
const NEAR = 12, // lessons before yours. To tune by playing
  FEW = 3; // with fewer tunes than this there, it may be any you know
// of tunes with the same name only the one taught last
function lastTaught(tunes) {
  const named = new Map();
  for (const p of tunes) {
    const was = named.get(short(p));
    if (!was || taughtAt(p.id) >= taughtAt(was.id)) named.set(short(p), p);
  }
  return [...named.values()];
}
// a tune by ear and a fresh reading line, as far as your lessons have come
const earPart = () => fresh('ear', 'Play it back', er(Math.min(readAt(), POS.length - 1), earMost()).gen);
const readPart = () =>
  fresh('read', 'Reading line', () => rl(readAt(), undefined, undefined, readMost(), knows('three')).gen()); // asked each time, as a good line moves you on
// The warm-up. The chase wakes you up, and then what was new comes back, before you are warm. The piece for a new player is even before that. A tune that you missed is before them all.
export function plan() {
  const next = offer(),
    back = comeBack(),
    known = ALL.filter(p => kind(p) === 'Tune' && save.fin[p.id] && mayComeBack(p.id)),
    met = [next, back && byId(back.id)].filter(Boolean).map(short), // no tune twice, and no other version of one
    riffKnown = save.riff && save.fin.riff ? [byId('riff')] : [],
    here = LESSONS.indexOf(lessonNow()), // -1 when you are through with all
    pool = lastTaught(
      here >= 0 ? (known.length >= KNOWN ? [...known, ...riffKnown] : []) : VENUE[lastOpen()].gig.map(byId),
    ).filter(
      p => !met.includes(short(p)) && !needsTime(p), // those come one a day, with their own try
    ),
    close = pool.filter(p => taughtAt(p.id) < here && taughtAt(p.id) >= here - NEAR),
    old = longestAgo(close.length < FEW ? pool : close),
    other = longestAgo(pool.filter(p => p !== old)), // an old one can come back here
    again = new Set(met).size === met.length && back; // the piece for a new player may be a version of it
  const parts = [
    again?.missed && again,
    canRide() && ride(),
    next &&
      own(MEMBERS[band()].icon, titleOf(next), () => next, {
        member: true,
        id: next.id,
        picked: true,
        why: `Play it well, and it helps to bring a new player: the ${MEMBERS[band()].name.toLowerCase()}.`,
      }),
    !again?.missed && again,
    ...keysInTurn(),
    earMost() >= 0 && earPart(),
    readMost() >= 0 && readPart(),
    old && tune(old, {or: other, picked: true}),
  ].filter(Boolean);
  if (parts.length) return parts;
  // In your first days there is little to warm up with: a tune you know, or the first lesson itself
  return known.length ? [tune(longestAgo(known), {picked: true})] : nextParts();
}
// what the next warm-up has, in a few words
export function warmupSays() {
  const parts = plan(),
    keys = new Set(parts.filter(x => ['scales', 'chords'].includes(x.sign) && !x.member).map(x => x.name)).size,
    has = sign => parts.some(x => x.sign === sign && !x.member);
  if (parts.some(x => x.step)) return 'Your next lesson';
  if (parts.some(x => x.member)) return `It can bring a new player: the ${MEMBERS[band()].name.toLowerCase()}`;
  const says = [
    has('chase') && 'a chase',
    keys && (keys > 1 ? 'two keys' : 'one key'),
    has('ear') && 'one tune by ear',
    has('read') && 'one line to read',
    has('tune') && 'a tune you know',
  ]
    .filter(Boolean)
    .join(', ');
  return upper(says);
}

// the part to play after part k
const after = k => {
  const next = now.parts.findIndex((p, i) => i > k && !p.done);
  return next < 0 ? now.parts.length : next;
};
const dotsNow = () => MEMBERS.map((_, i) => dotsOf(i));
const starts = o => {
  const {dots = dotsNow(), crew = band()} = (o.day === 'more' && now) || {}; // one more on the same day: it goes on from how the day began
  setNow({
    dots,
    crew,
    k: 0,
    just: -1,
    ready: false,
    had: !!o.lesson && (learned(o.lesson) || wentThrough(o.lesson)),
    ...o,
  });
  begin();
};
// In your first days it is the next lesson, and that is the sitting of today.
export const warmup = () => (plan().some(x => x.step) ? sitting() : starts({parts: plan(), plan}));
// In the middle of a long tune (between in content/lessons.js) comes one short thing you know, and then the tune goes on (ADR 0014). It is one round of the key you left longest, or with none the drill of an earlier lesson that you left longest: its id, and nothing when there is none.
// Nothing that was played today, that lesson l has itself, or that is in met, the other parts of the day.
function knownThing(l, met) {
  const there = [...stepsOf(l), ...met.map(x => x.plays)].filter(Boolean),
    has = p => there.some(x => (p.of ? x.of === p.of : x.id === p.id)),
    key = dues([...SC1, ...CH]).find(p => !playedNow(p) && !has(p)),
    drills = LESSONS.slice(0, LESSONS.indexOf(l)).flatMap(x => {
      const done = stepsDone(x);
      return stepsOf(x).filter((p, k) => done[k] && kind(p) === 'Drill' && lastDay(p.id) !== today() && !has(p));
    });
  return key ? turn(key).id : longestAgo(drills)?.id;
}
// The page before it says what it is, also after a part of the tune. bit: the day never ends there, and its sign is a small one, as those of the parts.
const turnPart = id =>
  oneRound(byId(id), {
    mix: !!byId(id).of,
    bit: true,
    what: 'One round of something you know. Then the tune goes on.',
    why: '',
    as: ['turn', id],
  });
const isTurn = x => x.as?.[0] === 'turn';
// It goes before the part that follows so many others, so a part and its piece so far stay together. bits: the parts of tune p
function withKnown(l, p, bits, met) {
  const at = bits.flatMap((x, i) => (x.joined ? [] : [i]))[p.between],
    id = at && knownThing(l, met);
  return id ? [...bits.slice(0, at), MAKE.turn(id), ...bits.slice(at)] : bits;
}
// The steps of a lesson that are still to do, or all of them again once it is learned. Each tune comes after its parts. met: the other parts of the day
function stepsLeft(l, met = []) {
  const done = stepsDone(l),
    all = learned(l),
    missed = p => p === tuneOf(l) && !yours(p), // had already, so its parts wait behind a button
    left = stepsOf(l).flatMap((p, k) =>
      !done[k] || all
        ? [
            ...withKnown(l, p, bitsOf(l, k), met),
            MAKE.step(l.id, k),
            ...(p.face ? [MAKE.faces(p.id)] : []),
            ...(p.styles ? [MAKE.styles(p.id)] : []),
          ]
        : missed(p)
          ? [MAKE.step(l.id, k, true)]
          : [],
    );
  return [...left.filter(x => x.leads), ...left.filter(x => !x.leads)];
}
// Right after the tune with the last of its left hands: the same tune with each of them (FACES in content/studio.js). You hear them, and play the one you like. It is no step of the lesson, has no stars, and says nothing of slips.
// Its page stays after a run, so that you can play the others too, and Skip goes on. save.face: the one you picked last.
const facePicked = () => FACES.find(p => p.id === save.face);
const facesPart = id => ({
  sign: 'tune',
  name: 'Pick a left hand',
  secs: 50,
  spot: true,
  faces: true,
  why: '',
  as: ['faces', id],
  // read when the page is up: before a run, or after one
  get head() {
    return this.went ? '' : undefined;
  },
  get what() {
    return this.went
      ? 'The other two are still here. Skip goes on.'
      : 'The same tune has three faces. Tap one to hear it, and play the one you like.';
  },
  go() {
    flow.played = false;
    putUp(facePicked());
    md.bpm = tempo(byId(id)); // as fast as the tune goes by now
    to.play();
  },
});
// Right after the four chords of the loop, in the lesson on it: the same chords once through in each style (STYLES in content/pop.js), one after another with the band (finishStyle() in finish.js). It is no step either, and is not judged.
const stylesPart = id => ({
  sign: 'chords',
  name: 'One loop, three styles',
  secs: 60,
  spot: true,
  styles: true,
  what: 'The same four chords with the band: as pop, as a shuffle, and as a slow song.',
  why: '',
  as: ['styles', id],
  go() {
    flow.played = false;
    putUp(STYLES[0]);
    to.play();
  },
});
// the cards of the page with the left hands
const faceCards = () =>
  `<div class="cards">${FACES.map(
    p =>
      `<button data-w="face" data-face="${p.id}" aria-pressed="${p.id === save.face}">${firstBars(p, 320, 'meet', {high: 120, past: 0})}<b>${p.face}</b></button>`,
  ).join('')}</div>`;
const HEARD = 4; // bars of it that a tap on its card plays
// A tap on a card: it is picked, and you hear it. A second tap while it sounds stops it.
function tapFace(card) {
  const p = byId(card.dataset.face),
    sounds = card.classList.contains('on');
  hush();
  save.face = p.id;
  store();
  box.querySelectorAll('[data-face]').forEach(b => b.setAttribute('aria-pressed', b === card));
  faceGo();
  foot();
  if (!sounds) playPiece(p, tempo(byId(now.parts[now.k].as[1])), 0, card, box, HEARD * p.bar); // without the band, so that the left hand is clear
}
// the yellow button there: it waits until one is picked
function faceGo() {
  const p = facePicked(),
    go = box.querySelector('.go');
  go.disabled = !p;
  go.setAttribute('aria-label', p ? `Start: ${p.face}` : 'Start');
}
// Where some steps of the intro wait (after, in content/lessons.js), the first part of the first tune comes before all the steps of a new lesson. Which step that tune is, or -1. Once the first step was played, all parts are together before their tune.
function leadOf(l) {
  const k = l.parts.findIndex(p => p.parts),
    done = stepsDone(l);
  return l.intro?.some(s => s.after) && !done[0] && !done[k] ? k : -1;
}
// that part: the start of the lesson leads into it, without a page between them
const leading = (l, k, part) => ({
  leads: true,
  ...(unseen(l) && {name: l.card.big, ...ofNew(l, stepsOf(l)[k]), hands: undefined}),
  go: () => part.go(unseen(l) ? () => copy(l, true) : undefined),
});
// Over the second tune of a hard lesson (next in content/lessons.js). On the first page of a sitting the small line has the name of the lesson, so there it stands under the name of the part.
const ANOTHER = 'The same two hands in another tune';
// p: the tune, which is another one than that of the lesson only while you choose
const bitsOf = (l, k, p = stepsOf(l)[k]) =>
  buildUp(p).map((x, j) => ({
    ...x,
    ...(!j && k === leadOf(l) && leading(l, k, x)),
    ...(!j && canPick(l) && tunesOf(l).includes(p) && choosing(l, k, p)),
    ...(!j && p.next && {another: true}),
    ...(!j && says(l, k)),
    as: ['bit', l.id, k, j],
  }));
// A lesson with a choice of tune: on the page before the first part you pick one. It shows tune p, and with its first part the pick stands.
const choosing = (l, k, p) => ({
  choice: true,
  name: short(p),
  what: 'You pick the tune of this lesson. Its first part comes next.',
  why: k === leadOf(l) && unseen(l) ? l.learn : '', // the page is the start of the lesson too
  hands: undefined,
  hear: tone(p),
  or: tunesOf(l).find(x => x !== p),
  go() {
    pickTune(l, p);
    putIn(l, k, p);
    saveDay();
    now.parts[now.k].go();
  },
});
// From the page on, step k of lesson l and its parts are those of tune p. The first part may lead the lesson (leadOf()), and then other steps stand between it and the rest, and stay. Something you know that stood between the parts goes with them.
function putIn(l, k, p) {
  const ofIt = ({as}, i) => i > now.k && ['bit', 'step'].includes(as?.[0]) && as[1] === l.id && as[2] === k,
    from = now.parts.findIndex(ofIt),
    to = now.parts.findIndex((x, i) => ofIt(x, i) && x.as[0] === 'step'),
    [first, ...rest] = bitsOf(l, k, p);
  first.friend = now.parts[now.k].friend; // what the page said about the friend on guitar stays there (friendNew())
  now.parts.splice(from, to - from + 1, ...rest, {...step(l, k, p), as: ['step', l.id, k]});
  now.parts[now.k] = first;
}
// over the page with the first part of a lesson that was behind you: why it comes
const says = (l, k) => {
  const lead = leadOf(l);
  return k === (lead < 0 ? stepsDone(l).indexOf(false) : lead) && whyNow(l) && {head: whyNow(l)};
};
// A lesson, from its star on the road. The one that is next is what the day is about, so it comes with the rest of the day: the tune that is due before it, and the page at the end. Any other star, far ahead or behind, is that lesson and nothing else.
// alone: only this, also when it is the next one. The list of what a gig still needs asks for it like that (screens/needs.js), as each of its lines names one thing.
export function rehearse(l, alone) {
  if (alone || !inDay('lesson', l, venueOf(l.id))) only(l);
}
const only = l => starts({parts: stepsLeft(l), lesson: l, place: venueOf(l.id)});

// ---------- the sitting of today ----------
// A day has at most so many parts, and is planned for so many seconds, as this player plays.
const FULL = 18,
  LONG = 640,
  ENOUGH = 12 * 60, // seconds of playing. After them a day has no new steps of a lesson
  TURN = 6, // seconds for the page before a part
  RETURNS = 2; // tunes that come back in one day. A number to tune by playing
const secsOf = part => part.secs || 60,
  slower = () => save.slower || 1; // how much longer a part takes this player than secs has it, see clocked()
const inOneDay = parts => parts.length <= FULL && parts.reduce((sum, x) => sum + secsOf(x), 0) * slower() <= LONG;
// the whole minutes that these parts take this player, with their pages. 0 when none is left to do
function minutesOf(parts) {
  const secs = parts.filter(x => !x.done).reduce((sum, x) => sum + secsOf(x) + TURN, 0) * slower();
  return secs && (secs < 120 ? 1 : Math.round(secs / 60));
}
// the places where the parts can stop: after a step of a lesson, never between a tune and its parts, or a tune and the page with its left hands, or the loop and its three styles. Each is how many parts come before it
const goesWith = x => !!(x?.faces || x?.styles), // a page that belongs to the part before it
  endsOf = parts => parts.map((x, i) => (x.bit || goesWith(parts[i + 1]) ? 0 : i + 1)).filter(Boolean);
// These tunes go into the middle of the parts of the road, at the nearest such place, or before them all when there is none.
function putBetween(tunes, parts) {
  const far = n => Math.abs(2 * n - parts.length),
    at = endsOf(parts)
      .filter(n => n < parts.length)
      .reduce((a, b) => (far(b) < far(a) ? b : a), 0);
  return [...parts.slice(0, at), ...tunes, ...parts.slice(at)];
}
// As many of these as there is room for after the parts in warm. It stops only after a step of a lesson, never between a tune and its parts, and one step always comes. When only one or two parts would be left, they come too.
// The turn of something you know in the middle of a tune is the first to give way: it comes only where nothing of the road is left out for it.
function fitting(parts, warm = []) {
  const cut = list => {
      const ends = endsOf(list),
        n = Math.max(ends[0], ...ends.filter(n => inOneDay([...warm, ...list.slice(0, n)])));
      return list.length - n <= 2 ? list : list.slice(0, n);
    },
    all = cut(parts),
    bare = cut(noTurn(parts));
  return noTurn(all).length === bare.length && inOneDay([...warm, ...all]) ? all : bare;
}
const noTurn = parts => parts.filter(x => !isTurn(x));
// A new day ends before the second tune of a hard lesson (next in content/lessons.js), whatever room is left, when a step of that lesson comes before it: the tune waits for the next day (ADR 0008). One more on the same day brings it.
function tillNextDay(parts) {
  const ofRoad = ({as}) => ['step', 'bit'].includes(as?.[0]),
    n = parts.findIndex(
      (x, i) =>
        ofRoad(x) &&
        stepsOf(lessonOf(x.as[1]))[x.as[2]].next &&
        parts.slice(0, i).some(({as}) => as?.[0] === 'step' && as[1] === x.as[1]),
    );
  return n < 0 ? parts : parts.slice(0, n);
}
// What is next on the road, as much as fits after the parts in warm. Before it, a lesson that is new behind you, or half done (behind() in progress.js): one each time. When the two are too long for one day, or its second tune waits for the next one, only that one comes, and the road goes on after it.
function nextParts(warm = []) {
  const old = behind();
  if (!old) return fitting(tillNextDay(roadParts(warm)), warm);
  const all = stepsLeft(old, warm),
    first = tillNextDay(all),
    both = [...first, ...tillNextDay(roadParts([...warm, ...first]))],
    fits = first === all && [both, noTurn(both)].find(x => inOneDay([...warm, ...x]));
  return fits || fitting(first, warm);
}
// what is next on the road, as parts: a lesson, a step of the big piece, your own song or the gig. Before a gig that was not enough come the bars that cost the most there. met: the other parts of the day
function roadParts(met) {
  const {id, l, v, n} = nextToday();
  if (id === 'beyond') return beyondParts(n);
  if (id === 'lesson') return stepsLeft(l, met);
  if (id === 'big') {
    const left = layersAt(v).filter(x => !x.done);
    return left[0].l ? stepsLeft(left[0].l, met) : left.map(x => MAKE.layer(v, x.p.id));
  }
  if (id === 'song') return [MAKE.song(v)];
  const mend = toMend(v);
  return [...(mend ? [MAKE.fix(mend.id, 'gig')] : []), MAKE.gig(v, gigPassed(v))];
}
// Every part of the sitting can be made again from its name here and what it asks for, as save.day has it (day.js). Add at the end.
const MAKE = {
  back: backAgain,
  key: keyPart,
  step: (id, k, recap) => ({
    ...step(lessonOf(id), k),
    ...(!bitsOf(lessonOf(id), k).length && says(lessonOf(id), k)),
    recap,
    as: ['step', id, k, recap],
  }), // recap: you had it before, so its parts wait behind a button
  bit: (id, k, j) => {
    const all = bitsOf(lessonOf(id), k);
    return all[j] || all.at(-1); // the other tune of a choice may have had more parts
  },
  layer: (v, id) => ({...lastLayer(byId(id) || layersAt(v).find(x => x.p.id === id).p), as: ['layer', v, id]}),
  song: v => ({
    ...(save.song
      ? tune(byId(VENUE[v].own))
      : {
          sign: 'pen',
          name: 'Your own song',
          what: 'Pick two bars at a time, until your song has eight.',
          why: '',
          go() {
            const from = cameIn(),
              back = wayBack();
            setNow(null);
            openWriting(() => (save.song ? sitting(from) : back()));
          },
        }),
    as: ['song', v],
  }),
  // It leads to the road, where the gig begins. before: you had passed it already, so it counts for today as soon as you go there.
  gig: (v, before) => {
    const part = {
      sign: 'mic',
      name: gigNameOf(v),
      secs: 180,
      what: eventOf(v).what,
      why: '',
      real: true,
      as: ['gig', v, before],
      go() {
        part.done = before;
        saveDay();
        setNow(null);
        to.toGig(v);
      },
    };
    return part;
  },
  fix: (id, of) => fixPart(byId(id), of), // of: 'gig' when they are from a gig that was not enough
  reunion,
  solo: id => smallSolo(byId(id)),
  encore: encorePart,
  faces: facesPart,
  read: () => ({...readPart(), as: ['read']}),
  ear: () => ({
    ...earPart(),
    as: ['ear'],
    // read when the page is up, as a lesson may have moved you on. The first two steps begin on the lowest key of the hand
    get what() {
      const onC = !readAt() && Math.min(save.ear[0], earMost()) < 2;
      return `The game plays a short tune. You find it on your piano.${onC ? ' It starts on C.' : ''}`;
    },
  }),
  // after the finale (beyond.js). id: its tune or its scale. j: a part of that tune
  beyond: (n, id, j) => {
    if (kindAt(n) === 'own') return ownMusic(n);
    id ??= beyondAt(n).id;
    const bits = (j ?? -1) < 0 ? [] : bitsOfSong(asLearned(id));
    return bits.length ? {...(bits[j] || bits.at(-1)), as: ['beyond', n, id, j]} : beyondPart(n, id);
  },
  check: checkPart,
  redo: redoPart,
  // your riff: a page with the pen until you have written it, and then the tune (content/own.js). more: you have two bars, and write two more
  riff: more => ({
    ...(riffDone(more)
      ? tune(byId('riff'), {
          what: isShort(save.riff) ? 'Your two bars four times, and then C.' : 'Your four bars twice, and then C.',
          why: '',
        })
      : {
          sign: 'pen',
          name: 'Your riff',
          what: more
            ? 'Two more bars, and your left hand gets the chords.'
            : 'Two bars of your own, and the drummer plays along.',
          why: '',
          go() {
            const from = cameIn(),
              back = wayBack();
            setNow(null);
            openWriting(() => (riffDone(more) ? sitting(from) : back()), {riff: true});
          },
        }),
    as: more ? ['riff', more] : ['riff'],
  }),
  turn: turnPart,
  styles: stylesPart,
};
const lessonOf = id => LESSONS.find(l => l.id === id);
// the lesson that the next part is of: the one of the page, or in the sitting of today the one of its step
function lessonAt() {
  const {as} = now.parts[now.k] || {};
  return now.lesson || (['step', 'bit', 'redo'].includes(as?.[0]) && lessonOf(as[1]));
}
// is it written, as far as its part of the day asks for it
const riffDone = more => !!save.riff && !(more && isShort(save.riff));
// Your riff is offered once (save.riffed, see signs()), from the day after the garage gig on. Not on the day that you played that gig. No lesson and no gig asks for it (ADR 0004).
// Two more bars for it are offered once in the same way, from the day after the open mic gig on, if you have a riff.
function riffNow() {
  const more = save.riff ? 'more' : undefined,
    v = more ? 1 : 0,
    justNow = setOf(v).every(id => lastDay(id) === today());
  return gigPassed(v) && !riffDone(more) && !(save.riffed > v) && !justNow ? [MAKE.riff(more)] : [];
}
// All the parts of a new day. After a longer break it is lighter: the keys are left out, and no more of the road comes in their place.
function newDay() {
  const due = comeBack(),
    first = knownFirst(due),
    back = lastLesson(first, due) || due,
    known = [first, back].filter(Boolean),
    ours = nextToday().id === 'beyond' ? roadParts() : [], // its tune is not the encore too
    last = [encoreFor([...known, ...ours])].filter(Boolean),
    riff = riffNow(),
    beside = [...known, ...riff],
    warm = [...known, ...(withTurn([...beside, ...last]) || keysFor(beside, last)), ...riff],
    ids = nextParts([...warm, ...last]).map(({as: [what, id]}) => ['step', 'bit'].includes(what) && id),
    more = alsoBack(
      [...warm, ...ours, ...last],
      LESSONS.filter(l => ids.includes(l.id)),
    ),
    next = nextParts([...warm, ...more, ...last]).filter(
      x => !(x.recap && tuneOf(lessonOf(x.as[1])).id === back?.id) && !(x.spot && warm.some(p => p.id === x.as[1])), // no tune twice
    );
  return [...(longerBreak() ? warm.filter(x => x.as[0] !== 'key') : warm), ...putBetween(more, next), ...last];
}
// Each day asks once for something you have never met before: a tune by ear, or the next time a line to read. Which one: not that of the last time (save.turn, see keepDay() in day.js), and of one that is open alone always that one.
function turnNow() {
  const open = [earMost() >= 0 && 'ear', readMost() >= 0 && 'read'].filter(Boolean);
  return open.find(x => x !== save.turn) || open[0];
}
// The keys of a new day with that part after them. It takes the place of the last round of the keys. Nothing before its lesson, or when a step of today's lesson is of the same kind and the day has no room for both.
// others: what else the day has beside the road
function withTurn(others) {
  const what = turnNow();
  if (!what) return null;
  const parts = [...keysInTurn(true), MAKE[what]()],
    next = nextParts([...others, ...parts.slice(0, -1)]),
    same = next.some(x => x.as[0] === 'step' && KIC[kind(x.plays)] === what);
  return same && !inOneDay([...others, ...parts, ...next]) ? null : parts;
}
// The keys of a new day without it. Where the step that always comes would not fit any more, the last round of them is left out, and not the encore (last).
function keysFor(known, last) {
  const keys = keysInTurn(),
    all = [...known, ...keys, ...last],
    next = nextParts(all);
  return inOneDay([...all, ...next.slice(0, endsOf(next)[0])]) ? keys : keys.filter(x => x.as[2] !== 'last');
}
// what a new day would hold, for the words on the first screen
export const dayAhead = () => newDay().map(p => p.as);
const saveDay = () => now.day === 'today' && keepDay(now.parts, now.k);
// the parts of a day as it is kept. No copies, as the words of some are only read on the page
const madeAgain = day => day.parts.map(([id, ...as], i) => Object.assign(MAKE[id](...as), {done: day.done[i]}));
// how many minutes today still has, or a new day would have
export function minutesLeft() {
  const day = repicked(dayNow());
  return minutesOf(day ? madeAgain(day).slice(day.k) : newDay());
}
// The day has gone on for long enough, and part was a step of a lesson: the steps that are still to come wait for tomorrow, and so do the bars that would come once more. Not when only one or two parts are left. A gig, a song, a layer and the tunes that come back stay.
function stopInTime(part) {
  if (now.day !== 'today' || !['step', 'redo'].includes(part?.as?.[0]) || part.bit || timeToday() <= ENOUGH) return;
  const {parts, k} = now,
    toCome = (x, ...what) => !x.done && parts.indexOf(x) >= k && what.includes(x.as?.[0]),
    steps = parts.filter(x => toCome(x, 'step', 'bit', 'redo')),
    goes = x =>
      steps.includes(x) ||
      toCome(x, 'turn') || // it stands between two parts of a tune
      (toCome(x, 'fix') && x.as[2] !== 'gig') || // those of a gig belong to it
      (toCome(x, 'faces', 'styles') && steps.some(y => y.plays?.id === x.as[1])); // the left hands of a tune and the styles of the loop come after it
  if (steps.length <= 2) return;
  now.parts = parts.filter(x => !goes(x));
  now.k = after(k - 1);
}
// Begin the day, or go on where you left it. When it is done, its last page is there again, and leads to one more lesson.
// from: where it was begun, and so where its back button leads. {home: true} for the first screen, {place: v} for a star on the road of venue v, nothing for the rehearsal. way: what plays before its first page, see begin().
export function sitting(from = {}) {
  const day = repicked(dayNow());
  if (!day) return starts({parts: newDay(), day: 'today', ...from});
  const parts = madeAgain(day);
  for (const p of parts) if (p.leads && p.done) hasBegun(p.as[1]); // also after a reload the show does not come twice
  if (!day.over) return starts({parts, day: 'today', k: day.k, ...from});
  setNow({parts, day: 'today', k: parts.length, just: -1, ready: true, ...from});
  card();
  signs();
}
// The parts of a tune as the day kept them are those of the other tune of a choice, when the pick was made outside the sitting or on another device. Then they are made again for the picked one, and each that was done stays done.
function repicked(day) {
  const key = as => as.slice(0, 3).join(),
    bits = as => bitsOf(lessonOf(as[1]), as[2]).length,
    had = as => day.parts.filter(x => x[0] === 'bit' && key(x) === key(as)),
    off = as => as[0] === 'bit' && had(as).length !== bits(as),
    gone = i => day.parts[i]?.[0] === 'turn' && !!day.parts[i + 1] && off(day.parts[i + 1]); // something you know between such parts goes with them
  if (!day?.parts.some(off)) return day;
  const parts = [],
    done = [],
    at = [],
    start = {};
  day.parts.forEach((as, i) => {
    at[i] = parts.length;
    if (gone(i)) return;
    if (!off(as)) return parts.push(as) && done.push(day.done[i]);
    const n = bits(as),
      old = had(as);
    if (key(as) in start) return (at[i] = start[key(as)] + Math.min(as[3], n - 1) - 1);
    // the first part stays where it was, as it may lead the lesson, and all the others stand where the second one was
    const first = !as[3] && old.length > 1;
    if (!first) start[key(as)] = parts.length;
    for (let j = as[3]; j < (first ? 1 : n); j++) {
      const was = old.find(x => x[3] === j) || old.at(-1);
      parts.push([...as.slice(0, 3), j]);
      done.push(day.done[day.parts.indexOf(was)]);
    }
  });
  let k = day.k < day.parts.length ? at[day.k + gone(day.k)] : parts.length;
  while (k < parts.length && done[k]) k++;
  return {parts, done, k, over: k === parts.length && done.includes(true)};
}
// Is this stop of the road what the day is about? Then the sitting begins with it, or goes on, or after its end there is one more. False: it is not, and nothing has begun.
// id: 'lesson', 'big' or 'song', as nextUp() has them. l: the lesson. v: the venue whose road it was tapped on
function inDay(id, l, v) {
  const day = dayNow(),
    next = nextToday(),
    isNext = next.id === id && next.l === l,
    ofIt = {
      lesson: ([what, x]) =>
        what === 'back' ? x === tuneOf(l).id && !ready(l) : ['step', 'bit', 'redo'].includes(what) && x === l.id,
      big: ([what, x]) =>
        what === 'layer' || (['step', 'bit'].includes(what) && layersAt(lastOpen()).some(a => a.l?.id === x)),
      song: ([what]) => what === 'song',
    }[id];
  if (day?.over) return isNext && (further(roadParts(), {place: v}), true);
  // a tune that was missed is the next stop of the road, and the day begins with it. Not when a lesson from behind you takes all of the day
  const ours = day
    ? day.parts.some((as, i) => !day.done[i] && ofIt(as))
    : (isNext || (!!l && nextUp().l === l)) && dayAhead().some(ofIt);
  if (ours) sitting({place: v});
  return ours;
}
// A lesson from the road that was not the next one, and is learned now: it is the lesson of the day all the same. What the day had besides it stays to do. True when that is nothing, so the day is done.
function countsToday() {
  const l = now.lesson;
  if (now.day || !l || now.had || !played(l) || now.k < now.parts.length) return false;
  const day = dayNow(),
    all = now.parts.map(p => ({...p, done: true})),
    warm = day ? [] : [knownFirst(comeBack()), comeBack(), ...(longerBreak() ? [] : keysInTurn())],
    rest = day
      ? day.parts
          .map(([id, ...as], i) => ({...MAKE[id](...as), done: day.done[i]}))
          .filter(
            p => p.done || ['back', 'key', 'fix', 'reunion', 'solo', 'encore', 'read', 'ear', 'riff'].includes(p.as[0]),
          )
      : [...warm.filter(p => p && p.id !== tuneOf(l).id), ...alsoBack(warm, [l])],
    parts = [...rest.filter(p => p.done), ...all, ...rest.filter(p => !p.done)],
    k = parts.findIndex(p => !p.done);
  keepDay(parts, k < 0 ? parts.length : k);
  if (k >= 0) return false;
  Object.assign(now, {parts, k: parts.length, just: parts.indexOf(all.at(-1)), day: 'today'});
  return true;
}
// After the day is done: the rest of a lesson that was too long for it, or whatever is next on the road.
const further = (parts, from) => starts({parts: fitting(parts), day: 'more', ...from}),
  goFurther = () => further(halfBehind() ? stepsLeft(halfBehind()) : roadParts(), cameIn());

// your own song in the style of venue v, from its road
export const rehearseSong = (v, alone) =>
  (!alone && v === lastOpen() && inDay('song', undefined, v)) ||
  starts({parts: [tune(byId(VENUE[v].own))], chosen: true, place: v});
// one of the last layers of a big piece. Each is taught or goes in time as in a lesson, and the piece itself comes straight from the page. That one counts only in time.
const lastLayer = p =>
  kind(p) === 'Layer'
    ? own('tune', titleOf(p), () => p, {
        taught: true,
        joined: p.joined,
        hands: places(p),
        hear: false,
        why: p.why,
        learns: () => keepLayer(p),
      })
    : tune(p, {
        what: 'The whole piece, straight from the page.',
        why: 'You have played every bar of it. Now it is music.',
        learns() {
          const o = how(p),
            easy = practising(p, o);
          inTime(p, o) && !easy ? keepLayer(p) : noTry(p, easy === 'near');
        },
      });
// ---------- after the finale ----------
// What the day has in place of the next lesson (beyond.js). When it is over, and however it went, the next day has the next one.
const SONG = 400; // seconds. Where a song with its parts would take longer, the piece so far is left out between them
const asLearned = id => (hasRoad(id) ? roadSong(id) : byId(id));
const beyondDone = n => () => {
  save.beyond = Math.max(save.beyond || 0, n + 1);
  store();
};
// the parts of a song you never played
function bitsOfSong(p) {
  const all = buildUp(p),
    secs = all.reduce((sum, x) => sum + x.secs, secondsOf(p));
  return (secs > SONG ? all.filter(x => !x.joined) : all).map((x, j) => ({
    ...x,
    name: `${short(p)}, ${lower(x.name)}`,
    what: j ? x.what || 'Watch it, then play it at your own pace, then in time.' : 'A tune from the songbook.',
    ...(!j && x.what && {why: x.what}),
  }));
}
function beyondParts(n) {
  const {id} = beyondAt(n),
    next = nextLayers();
  if (id && next[0]?.id === id) return next.map(x => MAKE.beyond(n, x.id));
  const p = id && byId(id),
    bits = !p || p.of || kindAt(n) === 'solo' || save.fin[id] ? [] : bitsOfSong(asLearned(id));
  return [...bits.map((_, j) => MAKE.beyond(n, id, j)), MAKE.beyond(n, id)];
}
// A layer of a piece that the road cut short, or the whole piece while it is the last layer. The day's place is filled once no layer of the same bars is left, and the whole piece fills it however it went.
function nextBars(n, p) {
  const part = lastLayer(p);
  return {
    ...part,
    learns() {
      part.learns();
      if (p.grown || !nextLayers().some(x => x.bars === p.bars)) beyondDone(n)();
    },
    as: ['beyond', n, p.id],
  };
}
// the tune itself, the tune with a solo, or the scale
function beyondPart(n, id) {
  const p = asLearned(id),
    more = {learns: beyondDone(n), as: ['beyond', n, id]};
  if (p.bars || !inBook(id)) return nextBars(n, p);
  if (p.of) return own(KIC[kind(p)], titleOf(p), () => p, {laps: LAPS, picked: true, ...more});
  if (kindAt(n) === 'solo') return tune(p, {what: 'Make up a new solo. Leave one bar empty.', why: '', ...more});
  return tune(p, {...(kindAt(n) === 'tune' && {what: 'A tune from the songbook.'}), ...more});
}
// Music that the game does not know. It hears nothing of it, so you say yourself when you have played.
const ownMusic = n => ({
  sign: 'book',
  name: 'Bring your own music',
  what: 'Put a page you like on the piano, or add a song from a file. Play one line of it today.',
  why: '',
  paper: true,
  secs: 120,
  as: ['beyond', n],
  go() {
    const part = now.parts[now.k];
    part.done = true;
    beyondDone(n)();
    part.went = {head: 'Your own music', how: '', good: true, well: true};
    now.just = now.k;
    now.k = after(now.k);
    signs();
  },
});

// The big piece of venue v, from its road: the lesson with the first layer you have not played, or the last layers that are left. When all are done, the piece once more.
export function rehearseBig(v, alone) {
  const all = layersAt(v),
    left = all.filter(x => !x.done),
    big = all.at(-1).p;
  if (!left.length) return starts({parts: [tune(big)], chosen: true, place: v});
  if (!alone && v === lastOpen() && inDay('big', undefined, v)) return;
  if (left[0].l) return only(left[0].l);
  starts({parts: left.map(x => lastLayer(x.p)), big, place: v});
}
// One piece that you chose, by its id. From then on it is the piece that is picked.
export function practise(id) {
  if (id === 'own' && !save.song) return openWriting(to.openList); // nothing to play yet
  if (id === 'riff' && !save.riff) return openWriting(to.openList, {riff: true});
  save.piece = id;
  store();
  flow.part = 0;
  const p = piece(),
    laps = p.of ? LAPS : 0,
    road = p.added || p.road; // its parts are on its road
  const part = own(KIC[kind(p)] || 'read', titleOf(p), piece, {
    laps,
    ...(p.added && !yours(p) && {why: notYours(p)}),
    ...(p.road && save.fin[p.id] && {recap: true}), // a tap in the songbook led straight here
  });
  starts({parts: [...(road || playsWell(p) ? [] : buildUp(p)), part], chosen: true, ...(road && {place: p.id})});
}
// the last part of the lesson for booking o: the booking itself
const fullSong = o => ({
  sign: 'coin',
  name: 'Full song',
  what: 'The booking: the whole song in one take. The more notes are right, the better it pays.',
  why: `Each star adds ${tip(o.id)} coins.`,
  hear: byId(o.id),
  go() {
    setNow(null);
    perform(o);
  },
});
// o: a booking from the list. First its song in parts, each at your own pace and then in time.
export function learnSong(o) {
  const parts = sections(fingered(byId(o.id))).map(p =>
    taughtPart('tune', p, {bit: false, step: true, what: 'Watch it, then play it at your own pace, then in time.'}),
  );
  starts({parts: [...parts, fullSong(o)], job: o});
}
// the bars of a tune that went wrong, as a part of its own
function badBars(id) {
  const p = byId(id),
    {slips} = pm(p);
  return {
    sign: 'missed',
    name: 'Fix this bit',
    spot: true,
    go() {
      flow.played = false;
      putUp(p);
      pm(p).slips = slips; // also when you tap its sign to play it once more
      md.slip = true;
      to.play();
    },
  };
}
// Booking o went badly: the bars that went wrong, slowly, and then the full song is offered again.
export function fixSong(o) {
  const fix = badBars(o.id);
  setNow({k: 0, just: -1, ready: true, parts: [fix, fullSong(o)], job: o});
  fix.go();
}
// The gig of venue v went badly: the bars of tune id that cost the most, slowly, and then the gig is offered again. Of a recording that is the next take.
export function fixGig(v, id) {
  const fix = badBars(id);
  setNow({k: 0, just: -1, ready: true, parts: [fix, wholeGig(v, true)], gig: v});
  fix.go();
}
// the gig of venue v itself, as the last part of a rehearsal for it
const wholeGig = (v, again) => ({
  sign: 'mic',
  name: gigNameOf(v),
  what: goalOf(v),
  // read when the page is up: by then it is known what hears you, and by microphone you set the speed
  get why() {
    const slow = src !== 'mic' && setOf(v).some(id => gigPace(byId(id)) < 1);
    return slow ? 'It goes at the speed you practised.' : '';
  },
  go() {
    const take = again && flow.takes ? TAKES - flow.takes + 1 : 1;
    setNow(null);
    // sound and piano are there since the first page (begin()), so the gig can also start without a tap
    opening(
      v,
      () => {
        gig(v, again);
        to.play();
      },
      take,
    );
  },
});
// Before the gig of venue v: a reminder of what it is about. A lesson for it that was never opened is taught first. So is a tune of a lesson with a choice that you never played to its end, in any place: only its parts, as you know the new thing of that lesson.
export function refresh(v) {
  const ids = setOf(v),
    parts = refreshers(v, ids, drawScale()).flatMap(({lesson: l, p, of, all, scale, gen, name, hands, ...lines}) => {
      const isNew = l && v && !save.pd[l.id]?.[0],
        unmet = !!of && !!l && tunesOf(l).length > 1 && !save.fin[of.id],
        inParts = (isNew || unmet) && all,
        words = {
          what: goalOf(v),
          ...lines,
          ...(unmet && {why: `${short(of)} is new to you, so its parts come first.`}),
        },
        part = p =>
          own('tune', inParts ? p.t : name, () => p, {
            hands: hands || places(p),
            taught: !p.quick,
            hear: !!p.quick && p,
            ...words,
          });
      if (gen) return {...fresh('read', name, gen), ...words};
      const taught = isNew ? [{...step(l, 0), laps: LAPS, ...(hands && {hands})}] : [];
      if (scale) return isNew ? taught : {...oneRound(scale), ...words};
      return [...taught, ...(inParts || [p]).map(part)];
    });
  starts({parts: [...parts, wholeGig(v)], gig: v});
}
async function begin() {
  flow.busy = true;
  rouse(); // sound, MIDI and the microphone can only be asked for inside the tap
  try {
    now.ready = await connect();
  } finally {
    flow.busy = false;
  }
  // from the first screen there is a way to the page (toToday() in screens/ways.js), which puts the page under itself. Only while that screen is up: not when Play tries again
  const way = now.ready && now.way;
  now.way = null;
  if (!now.ready) return card(); // the message about the piano is up, and Play tries again
  if (now.plan) now.parts = now.plan(); // only now it is known what hears you, and the chase needs a keyboard
  const open = () => {
    card();
    signs();
  };
  way ? way(open) : open();
}

export const toChoice = () => wayBack()();
export const between = () => !!now && (!now.ready || !box.hidden);

// ---------- between two parts ----------
// One page: how the part before went, and what comes next.
let since = 0; // when it came up
function signs() {
  countsToday();
  if (!onceMore()) stopInTime(last());
  addEncore();
  saveDay();
  if (now.parts[now.k]?.as?.[0] === 'riff') {
    save.riffed = Math.max(save.riffed || 0, now.parts[now.k].as[1] ? 2 : 1); // its page is up, so no later day offers it again
    store();
  }
  now.said = '';
  now.asks = !!now.day && now.k === now.parts.length && !nothingYet(now) && askWhen();
  since = performance.now();
  box.hidden = false; // first, as the music is as wide as its box
  drawSigns();
  meet();
  if (now.day && now.k === now.parts.length && !nothingYet(now)) whenOver(askName); // a band from before there were names
  countDown();
}
// the bars of p that went wrong, slowly
const slowly = p => {
  putUp(p);
  md.slip = fixBars(p, 'b').length > 0;
  to.play();
};
const last = () => now.parts[now.just]; // the part you come from
const mine = () => yours(cur) || (src === 'mic' && isThrough(cur)); // its tune is yours, or played through by microphone. On a keyboard the timing is still to fix
// A tune that was missed the first time: its worst bars slowly, and then all of it follows (whole() in finish.js). A weak part of a tune comes once more too, and so does one with less than half of its notes in time. Each only once.
const onceMore = () => !!last()?.tried?.again || !!last()?.story?.weak;
// Did it go wrong? Then there is something to put right on the page, and it waits until you have read it. It waits as well when a run that was good enough has a line about what to work on (went.mend).
const toFix = part =>
  part?.story
    ? !part.story.well
    : part?.tried
      ? part.tried.again || !mine()
      : !!part?.went?.read && !part.went.fine && part.sign !== 'chase';
// The page waits for you: at the beginning, as you have just tapped and there is much to read, at the end, where you pick a tune, the encore too, while your own music is played, and before the whole song of a booking or a gig, which is the real thing.
const waits = () =>
  now.just < 0 ||
  now.k === now.parts.length ||
  now.parts[now.k].real ||
  now.parts[now.k].choice ||
  now.parts[now.k].paper ||
  now.parts[now.k].faces ||
  (now.parts[now.k].encore && now.parts[now.k].or) ||
  (toShow() && now.k === now.parts.length - 1);

// The last part went well, and there is nothing to read but its name and the next one.
function onlyTick() {
  const {story, went} = last() || {};
  return (
    !!(story || went)?.well &&
    !story?.names &&
    !went?.read &&
    !went?.also &&
    !box.querySelector('.tell [role=status] p:not(.line)')
  );
}
// Any other page goes on by itself, so your hands can stay on the keys, unless there is something to fix on it. The ring of the button fills meanwhile. A tap beside the buttons stops it, and the next one goes on.
let timer = 0;
function countDown() {
  hold();
  if (waits() || onceMore() || toFix(last()) || last()?.went?.mend) return;
  // while a new player comes in or the band gets its name, the page under it has not been seen yet. And while you listen to what comes next, or check the delay, the seconds have not begun
  if (
    !$('scene').hidden ||
    naming() ||
    checking() ||
    box.querySelector(':is([data-w=hear], [data-w=first], [data-w=solo]).on')
  )
    return (timer = setTimeout(countDown, 300));
  const secs = onlyTick() ? GLANCE : READ;
  box.querySelector('.go').insertAdjacentHTML('beforeend', ringOf(`animation-duration:${secs}s`));
  timer = setTimeout(() => {
    hold();
    if (now && !box.hidden) goOn();
  }, secs * 1000);
  foot();
}
function hold() {
  clearTimeout(timer);
  timer = 0;
  box.querySelector('.wait')?.remove();
  if (now) foot();
}
// away in another app: the seconds begin again when you are back
document.addEventListener('visibilitychange', () => {
  if (!timer) return;
  if (document.hidden) clearTimeout(timer);
  else countDown();
});
// Your own music comes next: then the keys are for that, and do nothing here.
const onPaper = () => now.ready && !onceMore() && !!now.parts[now.k]?.paper;
// what the piano does on this page, and a tap on it
function foot() {
  const end = now.k === now.parts.length,
    piano = src === 'midi' || src === 'ble',
    faces = !onceMore() && !!now.parts[now.k]?.faces,
    unpicked = faces && !facePicked(),
    top = onceMore()
      ? 'plays it once more'
      : faces
        ? 'plays the one you picked'
        : end
          ? now.day
            ? 'goes home'
            : 'ends it'
          : now.just < 0
            ? 'starts it'
            : 'goes on',
    low =
      end && now.day
        ? 'brings one more'
        : now.just >= 0 && now.just !== now.k && !onceMore() && !last().paper
          ? 'plays the last one again'
          : '',
    tap = timer
      ? 'Tap the page to wait.'
      : unpicked
        ? 'Tap a card to hear it.'
        : waits()
          ? piano
            ? ''
            : `Tap the yellow button to ${faces ? 'play it' : end ? (now.day ? 'go home' : 'end') : now.just < 0 ? 'start' : 'go on'}.` // no key does it by microphone
          : onceMore() && piano
            ? ''
            : `Tap the page to ${onceMore() ? 'play it once more' : 'go on'}.`;
  const says = onPaper()
    ? 'Tap the yellow button when you have played it.'
    : [piano && now.ready && !unpicked && `A key at the top ${top}${low ? `, one at the bottom ${low}` : ''}.`, tap]
        .filter(Boolean)
        .join(' ');
  if (says !== box.querySelector('.foot').textContent) box.querySelector('.foot').textContent = says;
}
// not one note was right: no praise, but what to do
function nothingYet({grew, parts}) {
  const tries = parts.map(p => p.story || p.went).filter(Boolean);
  if (grew || !tries.length || !tries.every(x => x.none)) return null;
  return {
    head: '',
    name: `No note was ${src === 'mic' ? 'heard' : 'right'} yet`,
    what: 'Is your piano on, and does the game hear it? Then play it again, slowly.',
    why: '',
  };
}
// what the page says when all is played
function overWords({lesson, song, stop, grew, big, place}) {
  if (song) {
    const next = stopsOf(song).find(s => !s.side && !s.done.every(Boolean)),
      name = next && ({hear: 'hear it once', whole: 'the whole song'}[next.id] || lower(next.name));
    return {
      head: grew ? levelledUp(grew) : '',
      name: stop === 'hear' ? `That was ${esc(short(song))}` : 'Well played',
      what: next?.id === stop ? '' : next ? `Next: ${name}.` : 'You have played all of it.',
      why: '',
    };
  }
  const left = setFor(lastOpen()).filter(l => !ready(l)).length,
    piece = needs(lastOpen()).find(n => n.id === 'big' && !n.done)?.p;
  return {
    head: grew ? levelledUp(grew) : '',
    name:
      lesson && played(lesson)
        ? `Lesson ${parseInt(lesson.t)} ${markOf(lesson)}`
        : big && layersAt(place).every(x => x.done)
          ? `That was all of ${short(big)}`
          : 'Well played',
    what:
      backUp() ||
      (left
        ? `${many(left, 'more lesson')} before your ${gigNow()}.`
        : piece
          ? `One more thing before your ${gigNow()}: ${short(piece)}.`
          : songNow()
            ? 'Your own song is next.'
            : ended()
              ? '' // the road asks for nothing more
              : `You are ready for your ${gigNow()}.`),
    why: '',
  };
}
// Who of the band comes next, for the end of a day: {i, was, have, asks}, with the dots at its start and now, and the line that says what brings them. Only when it means something: they can join by now, you can do what it asks, and a dot was filled today or one is left.
// Not when somebody joined today, as their scene was the moment.
function comesNext({parts, dots, crew}) {
  const i = band();
  if (i === MEMBERS.length || (crew !== undefined && i !== crew) || !near(i)) return null;
  const {icon, dots: all, asks, last} = MEMBERS[i],
    have = dotsOf(i),
    was = dots?.[i] ?? have,
    left = all - have;
  if (i && !kindOpen(icon)) return null; // the drummer asks for a tune, and there is always one
  if (!left || (have === was && left > 1)) return null;
  // one dot is always the last one, so that would be every day: only when there were chords
  if (icon === 'chords' && !parts.some(p => p.plays && kind(p.plays) === 'Chords')) return null;
  return {i, was, have, asks: (left === 1 && last) || asks};
}
// and the same when it was the sitting of today
function dayWords({grew, parts, asks}) {
  const l = lessonOf(parts.findLast(p => p.as?.[0] === 'step')?.as[1]),
    redone = parts.filter(p => p.as?.[0] === 'redo' && !p.bit && p.done).map(p => p.as),
    old = lessonOf(redone[0]?.[1]), // the last lesson, when all of it was played again
    isBack = old && redone.length === old.parts.length && `Lesson ${parseInt(old.t)} is back.`;
  return {
    head: grew ? levelledUp(grew) : isBack || (l && played(l) ? `Lesson ${parseInt(l.t)} ${markOf(l)}` : ''),
    name: 'Done for today',
    ...dayEnds(),
    ...(asks && {why: ''}), // the question when you will play next has its place
    asks: comesNext(now)?.asks, // the last line, so that fit() drops it first
  };
}
// How the part before went, over what comes next. When it went well that is a tick with its name. If not, a part of a tune has two lines: what went well, and what to work on.
// more: what the sign says to a screen reader
const line = (how, text, more = '') =>
  `<p class="line">${how && `<b class="${how}"${more}>${ic(how === 'ok' ? 'ok' : 'again')}</b>`}<span>${text}</span></p>`;
const tick = text => line('ok', text, ' role="img" aria-label="Went well:"');
// brief: there is little room, so only the numbers and what to work on.
function wentLines(part, brief) {
  const {story, went} = part,
    named = words => esc(words) + (story.names ? '<br>' + esc(story.names) : ''); // names: how many chords fit, in a tune with only their names
  if (story)
    return story.well
      ? tick(named(story.head))
      : `<small>${esc(story.head)}</small>${story.good && !brief ? line('ok', named(story.good)) : ''}${line('fix', esc(story.fix))}`;
  if (!went || (part.light && went.none)) return ''; // nothing was heard in the tune of a reunion
  const sign = toFix(part) && !part.tried?.easy ? 'fix' : went.good === false ? '' : 'ok',
    then = !onceMore() && !(now.day && now.k === now.parts.length) && went.then; // what comes once more says it under its own name, and the end of the day says what comes tomorrow
  // went.also stands in place of the rest of it: there is no room for both
  const more = went.also ? [went.also] : brief ? [went.fix || went.read] : [went.read, then];
  const text = [[went.head, went.how].filter(Boolean).join(': '), ...more].filter(Boolean).join('<br>');
  return went.well ? tick(text) : line(sign, text);
}
// The notes that went wrong, in pink on their music: as many lines as there is room for, with the worst one.
function slipped({p, slips, some}, place) {
  const {rows, places, events, K, n, svg} = sheet(p, {
      width: place.clientWidth - parseFloat(getComputedStyle(place).paddingLeft),
      height: place.clientHeight,
      names: lettersFor(p),
      hand: how(p).hand,
    }),
    worst = rows.reduce((a, _, L) => (slipsIn(L) > slipsIn(a) ? L : a), 0),
    from = Math.min(worst, n - Math.min(K, n));
  function slipsIn(L) {
    return slips.filter(i => events[i].system === L).length;
  }
  place.innerHTML = `<svg class="music">${svg}</svg>`;
  const shown = rows.slice(from, from + K),
    free = place.clientHeight - shown.reduce((sum, r) => sum + r.high, 0);
  let y = free / (shown.length + 1);
  place.querySelectorAll('.sys').forEach((s, L) => {
    if (L < from || L >= from + K) return s.remove();
    s.setAttribute('transform', `translate(0 ${y})`);
    y += rows[L].high + free / (shown.length + 1);
  });
  redden(place, new Set(slips), some);
}
// Said once, before the first tune that has the friend under it (friend() in band.js). It stays while the page is up, also when the phone is turned.
const friendNew = part =>
  (part.friend || !save.flag.friend) && !!part.plays && friendly(part.plays, band())
    ? '<p class="friend">A friend from next door plays along on guitar.</p>'
    : '';
// a road from sign to sign, coloured as far as you have come. The next one is the main button, with its ring.
function drawSigns() {
  const {parts, k, just, lesson, chosen, job, gig, song, big, day} = now,
    show = toShow(),
    all = k === parts.length,
    was = last(),
    more = onceMore(),
    faces = !more && !all && !!parts[k].faces,
    alone = all && chosen && was?.went, // you chose it, so the page is only about how it went
    hands = (!all && !was && parts[k].hands) || [],
    wordless = src === 'mic' && !all && !!parts[k].taught && !!parts[k].plays?.chart, // its line is about the chords, which cannot be told apart there
    {
      head = song
        ? esc(short(song)) + (k ? `, ${k + 1} of ${parts.length}` : '')
        : k
          ? parts[k]?.another
            ? ANOTHER
            : `Next, ${k + 1} of ${parts.length}`
          : lesson
            ? `Lesson ${lesson.t}`
            : big
              ? short(big)
              : job
                ? titleOf(byId(job.id))
                : day
                  ? ['step', 'bit'].includes(parts[k]?.as?.[0])
                    ? `Lesson ${lessonOf(parts[k].as[1]).t}`
                    : 'Today'
                  : forGig()
                    ? k < parts.length - 1 && gigNameOf(gig)
                    : chosen
                      ? ''
                      : ended()
                        ? 'Warm up'
                        : `Warm up for your ${gigNow()}`,
      name,
      what,
      why,
      asks,
    } = more
      ? {head: '', name: 'Once more', what: was.went?.then || '', why: ''}
      : alone
        ? {
            head: was.went.head,
            name: was.went.how,
            what: was.went.also || was.went.read || was.went.then || '',
            why: (!was.went.also && was.went.read && was.went.then) || '',
          }
        : all
          ? nothingYet(now) || (day ? dayWords(now) : overWords(now))
          : parts[k].twice?.() // the piece so far, when the band leads
            ? {
                ...parts[k],
                what: `What you know now: first with a rest${parts[k].plays.last ? ', then in one go.' : '. If it goes well, that is it.'}`,
              }
            : parts[k],
    time = day === 'today' && !k && !was && aboutTime(minutesOf(parts)), // on its first page: how long the day is
    before = !!was && !alone && !!(was.story || was.went),
    twice = !more && !alone && !all && !!parts[k].twice?.(), // this line is new each time, so it stands there also after a part of the tune
    aside = !more && !alone && !all && isTurn(parts[k]); // and so does this one, as it says why the tune stops
  box.querySelector('.today').innerHTML = parts
    .map(({sign, name, step, bit, again, won, done}, i) => {
      const state = done ? (i === just && more ? 'done now' : 'done') : i === k && !more ? 'now' : '',
        stars = won ? STARS.map(([icon], j) => starPic(icon, '', won[j])).join('') : '';
      return (
        `<span class="${state}${step ? ' step' : ''}${bit || again ? ' bit' : ''}${i === just ? ' fresh' : ''}" ${show ? `role="button" data-p="${i}"` : 'role="img"'} aria-label="${name}${done ? ', done' : i === k ? ', next' : ''}${won ? `, ${count(won)} of 3 stars` : ''}">` +
        `<i>${bit || again ? '' : ic(sign)}</i>${stars ? `<em>${stars}</em>` : ''}</span>`
      );
    })
    .join('');
  box.querySelector('.today').classList.toggle('none', parts.length < 2);
  box.querySelector('.today').classList.toggle('many', parts.length > 9);
  // With a part behind you, why you play the next one is left out: there is enough to read
  const write = brief =>
    (box.querySelector('.tell > div').innerHTML =
      (before ? wentLines(was, brief) : '') +
      (more ? '' : `${head ? `<small>${[head, time].filter(Boolean).join(', ')}</small>` : ''}<h2>${name}</h2>`) +
      (what && !wordless && (all || more || twice || aside || faces || !(was?.taught || was?.went?.then))
        ? `<p>${withBand(what)}</p>`
        : '') +
      (!k && !more && !all && parts[k].another ? `<p>${ANOTHER}.</p>` : '') +
      (why && (!before || waits()) ? `<p>${why}</p>` : '') +
      (all && now.asks ? whenPart(now.said) : '') +
      (asks ? `<p>${asks}</p>` : '') +
      (more || all || brief ? '' : friendNew(parts[k])));
  write();
  box.querySelector('.tell').classList.toggle('much', before && !!was.went?.read); // smaller, where the page is low
  const go = box.querySelector('.go'),
    past = box.querySelector('.skip'),
    again = box.querySelector('[data-w=again]');
  go.innerHTML = ic(more ? 'again' : all ? (day ? 'home' : 'ok') : 'play');
  go.setAttribute('aria-label', more ? 'Once more' : all ? (day ? 'Home' : 'Done') : `Start: ${name}`);
  const paper = !more && !all && parts[k].paper;
  if (paper) {
    go.innerHTML = ic('ok');
    go.setAttribute('aria-label', 'I played it');
  }
  go.disabled = false;
  if (faces) faceGo();
  const place = box.querySelector('.rp'),
    music = was?.story?.slips.length && !all && !faces;
  place.className = `rp${hands.length ? ' hands' : ''}${music ? ' slips' : ''}${faces ? ' faces' : ''}`;
  const comes = asks && comesNext(now);
  const picture = high =>
    (place.innerHTML =
      tableau(job ? job.place : (gig ?? ROOM), [win.w, win.h * high], band(), {
        up: all || (!!was && !more && !was.tried) || (!!was?.tried && mine()),
      }) + (comes ? nextCard(comes.i, comes.was, comes.have, 'coming') : ''));
  if (music) slipped(was.story, place);
  else if (faces) place.innerHTML = faceCards();
  else if (hands.length) place.innerHTML = '';
  else picture(win.up ? 0.4 : 0.31);
  hands.forEach(x => {
    fingering(place.appendChild(document.createElement('div')), x);
    if (x.name) place.lastChild.insertAdjacentHTML('beforeend', `<b>${x.name}</b>`);
  });
  again.hidden = !was || !!was.paper || more || was === parts[k] || (all && !!day);
  // The lesson before a booking can be left out, and a gig can be played at once. At the end of the day there is one more lesson
  past.dataset.w = all && day ? 'more' : 'skip';
  past.textContent = more ? 'Go on' : all && day ? oneMore() : job ? 'Full song' : show ? 'Play the gig' : 'Skip';
  past.hidden =
    !more &&
    (all
      ? !day
      : (!!song && parts.length < 2) ||
        (!!chosen && !parts[k].bit && !parts[k].mix) ||
        (show && k === parts.length - 1));
  // back at a tune you had before: its parts first, if you like
  if (!more && !all && parts[k].recap) {
    past.dataset.w = 'recap';
    past.textContent = 'Its parts first';
    past.hidden = false;
  }
  // the tune that ends the warm-up: the one you left next longest, if you like that better. And the other tune of a lesson with a choice
  past.removeAttribute('aria-label');
  if (!more && !all && parts[k].or) {
    past.dataset.w = 'or';
    past.textContent = 'Another tune';
    past.setAttribute('aria-label', `Another tune: ${short(parts[k].or)}`);
    past.hidden = false;
  }
  // music of your own: a song from a file is added in the songbook
  if (paper) {
    past.dataset.w = 'add';
    past.textContent = 'Add a song';
  }
  // there the encore has both, so that the day can end without it, and so has your own music
  box.querySelector('.pass').hidden = !paper && (more || all || !parts[k].encore || !parts[k].or);
  // who has played nothing yet has one thing to do on the first page of lesson 1
  if (past.dataset.w === 'skip' && !all && !was && lessonAt() === LESSONS[0] && !Object.keys(save.pd).length)
    past.hidden = true;
  // a tune that is not yours yet: the next run slower, or with one hand. It is practice, and then the tune comes once more
  const ease = !!was?.tried && !mine() && !was.tried.easy && !(all && day);
  const delay = !!was?.went?.delay; // your notes came late, and the delay was never measured. The ear and the lamp make room
  // before the encore the other tune gives way to the two ways to practise, or to what there is to hear of the last part: there is no room for all. Skip stays
  if (!more && !all && parts[k].encore && parts[k].or && (ease || was?.went?.first || (was?.went?.tape && delay)))
    past.hidden = true;
  box.querySelector('.ease').hidden = !ease;
  box.querySelector('[data-w=slower]').hidden = src === 'mic'; // there you go at your own speed anyway
  box.querySelector('[data-w=hand]').hidden = !duo(cur);
  box.querySelector('[data-w=hear]').hidden =
    more || all || ease || delay || !parts[k].hear || !!was?.went?.tape || !!was?.went?.first; // one ear at a time
  const first = !more && was?.went?.first, // a tune that came back went better than that
    then = box.querySelector('[data-w=first]');
  then.hidden = !first;
  then.querySelector('small').textContent = first ? first.when : '';
  box.querySelector('[data-w=solo]').hidden = !was?.went?.tape;
  box.querySelector('[data-w=delay]').hidden = !delay;
  // the animation its lesson started with, once more. While you choose how to put a tune right it stays out of the way, and where your solo can be heard there is no room for it
  const l = lessonAt();
  box.querySelector('[data-w=idea]').hidden =
    more || all || faces || ease || delay || !!first || !!was?.went?.tape || !l || unseen(l) || !showOf(l);
  foot();
  fit(before && (() => write(true)), !music && !hands.length && !faces && picture);
  // where there was no room for it, the next page says it
  if (save.flag.friend || !box.querySelector('.tell .friend')) return;
  save.flag.friend = 1;
  parts[k].friend = true;
  store();
}
// The words never run into the buttons or the line at the foot: while they are too long for their room, one thing after another gives way.
// The question when you will play next stays, with what tomorrow begins with: there the lesson gives way, and at the very last how the encore went.
// Smaller letters, and held upright a lower picture (0.4 and 0.26 of the page, as in style.css). Then how it went is said in short, what comes is said in fewer words, and at the very last lines are cut. brief(): says it in short, see wentLines(). picture(high): draws it anew. Either is false when there is none
function fit(brief, picture) {
  const tell = box.querySelector('.tell'),
    text = tell.querySelector('div'),
    over = () => text.scrollHeight > text.clientHeight + 1,
    asks = !!text.querySelector('.when'),
    drop = () =>
      (asks
        ? text.querySelector('.when ~ p') || text.querySelector('small')
        : text.querySelector('h2 ~ p:last-child')
      )?.remove();
  box.classList.remove('flat');
  tell.classList.remove('short', 'least');
  for (const step of [
    () => tell.classList.add('much'),
    () => {
      if (!win.up || !picture) return;
      box.classList.add('flat');
      picture(0.26);
    },
    () => text.querySelector('.friend')?.remove(), // a later page can say it
    () => brief && brief(),
    drop,
    () => tell.querySelector('.delay:not([hidden])') && !asks && text.querySelector('.line ~ p:not(h2 ~ p)')?.remove(), // what to do about the delay is said to its end
    () => tell.classList.add('short'),
    drop,
    () => tell.classList.add('least'),
    () => asks && text.querySelectorAll('.line').forEach(x => x.remove()),
  ]) {
    if (!over()) return;
    step();
  }
}
onTurn(() => {
  if (!now || box.hidden) return;
  drawSigns();
  if (timer) countDown();
});
export function goOn() {
  hold();
  if (!now.ready) return begin();
  if (onceMore()) return playAgain();
  if (now.parts[now.k]?.faces && !facePicked()) return; // a card has to be tapped first
  box.hidden = true;
  const part = now.parts[now.k];
  began = performance.now();
  part ? part.go() : now.day ? to.front() : toChoice(); // the day is done: home. Its back button leads to where the day was begun, like every page of the day
}
// The part you come from, once more. A tune that was missed begins with the bars that went wrong. At the end of the day there is nothing to repeat: one more lesson comes instead.
export function playAgain() {
  if (now.day && now.k === now.parts.length) return goFurther();
  const part = last();
  if (!part || part.paper) return;
  hold();
  box.hidden = true;
  began = performance.now();
  if (part.tried?.again) {
    if (!part.tried.easy) return slowly(cur);
    putUp(cur); // that was practice, and now it is the tune itself
    return to.play();
  }
  flow.beat = !!part.story?.shaky;
  now.k = now.just;
  part.go();
}
// A key of the piano was struck on this page: the top one is the yellow button, the lowest plays the last part again.
export function keyBetween(low) {
  if (onPaper() || (now.ready && performance.now() - since < EARLY)) return;
  hush();
  low && now.ready ? playAgain() : goOn();
}
// A part was passed over. When all that is left was, and nothing was played, there is no page about it.
function skip() {
  now.k = after(now.k);
  now.just = -1;
  if (now.k < now.parts.length || countsToday() || (now.day && now.parts.some(p => p.done))) return signs();
  if (now.day === 'today') now.k = 0;
  saveDay();
  toChoice();
}
box.onclick = e => {
  const what = e.target.closest('[data-w]')?.dataset.w,
    part = e.target.closest('[data-p]')?.dataset.p; // of a song: play this one, again or already
  if (what === 'hear') {
    const {hear} = now.parts[now.k];
    playPiece(hear, now.job ? hear.bpm / hear.q : tempo(hear), bandOf(hear), e.target.closest('[data-w]'), box);
    return countDown();
  }
  if (what === 'first') {
    playFirst(last().went.first.id, e.target.closest('[data-w]'), box);
    return countDown();
  }
  if (what === 'solo') {
    playTape(e.target.closest('[data-w]'), box);
    return countDown();
  }
  if (what === 'face') return tapFace(e.target.closest('[data-face]'));
  if (what === 'when') {
    now.said = e.target.closest('[data-when]').dataset.when;
    keepWhen(now.said);
    e.target.closest('.when').outerHTML = whenPart(now.said); // the buttons go
    return;
  }
  hush();
  if (what === 'delay') {
    checkDelay();
    return countDown();
  }
  if (what === 'idea') {
    hold();
    return rewatch(lessonAt(), countDown);
  }
  if (what === 'back') {
    hold();
    toChoice();
  } else if (what === 'add') {
    hold();
    to.openSongbook();
  } else if (what === 'again') playAgain();
  else if (what === 'more') goFurther();
  else if (what === 'slower' || what === 'hand') {
    hold();
    now.k = now.just;
    box.hidden = true;
    began = performance.now();
    putUp(cur);
    easier(cur, what === 'hand' && (said?.hand || 'r'));
    to.play();
  } else if (what === 'recap') {
    const part = now.parts[now.k],
      {as} = part;
    if (!as) return to.openPlace(now.place); // a song of the songbook: they are on its road
    now.parts.splice(now.k, 0, ...bitsOf(lessonOf(as[1]), as[2]));
    part.recap = null; // once: after its parts comes the tune
    goOn();
  } else if (what === 'or') {
    hold(); // you are choosing, so it waits
    const {id, or, choice, encore, as} = now.parts[now.k];
    if (choice) putIn(lessonOf(as[1]), as[2], or);
    else if (encore) {
      now.parts[now.k] = MAKE.encore(or.id, id);
      saveDay();
    } else now.parts[now.k] = tune(or, {or: byId(id), picked: true});
    drawSigns();
  } else if (what === 'skip' && (onceMore() || last()?.faces)) {
    // enough of it: on to the next one
    const was = last();
    now.k = after(now.just);
    now.just = -1;
    stopInTime(was);
    const next = now.parts[now.k];
    if (next?.taught && !next.leads && !next.choice)
      goOn(); // it shows itself
    else next || !now.chosen ? signs() : toChoice();
  } else if (what === 'skip' && !toShow()) skip();
  else if (what === 'skip' || part) {
    now.k = part ? +part : now.parts.length - 1;
    now.just = -1;
    goOn();
  } else if (what === 'go') goOn();
  else if (timer) hold();
  else if (!waits() && performance.now() - since > EARLY) goOn();
};

// the same next sign in the pause panel
$('pre').insertAdjacentHTML('afterend', `<button id="pnx">${ic('next')}<span>Skip</span></button>`);
$('pnx').onclick = () => {
  if (g.p.after || (g.p.loop && g.laps.length)) return finish(); // laps already played still count
  end();
  notDone();
  skip();
};

// ---------- a part comes to its end ----------
let began = null; // when the part that is on began, and null when its time was counted
// How long it took goes to the time of today, and to save.slower, which learns how much longer this player takes than planned. All tries of a part count as one, as the next day has to have room for them too.
// Somebody may have gone to the door meanwhile, so one try is at most three times the plan and a minute, and what is learned from a part is no more than that either.
function clocked(part) {
  if (began === null || !(now.day || now.lesson)) return;
  const most = 3 * secsOf(part) + 60,
    took = Math.min((performance.now() - began) / 1000, most);
  began = null;
  if (now.day === 'today') addTime(took);
  // a left hand that is played again, or another one, is more than was planned and says nothing of your pace
  if (part.secs && !(part.faces && part.took)) {
    part.was ??= slower(); // before its first try
    part.took = (part.took || 0) + took;
    const pace = 0.8 * part.was + (0.2 * Math.min(part.took, most)) / part.secs; // somebody may play a part ten times for fun
    save.slower = +Math.max(0.8, Math.min(pace, 3)).toFixed(2);
  }
  store();
}

// In place of the result. False: no rehearsal is on.
export function partOver() {
  const {tried} = now?.parts[now.k] || {};
  if (!now || (choseIt() && !tried)) return false;
  if (!tried || mine()) later(); // a tune that was missed comes back by itself
  now.just = now.k;
  const part = last();
  clocked(part);
  if (part.story) {
    part.story.p = cur;
    part.seen = true;
  }
  if (!onceMore()) {
    lookedAt(part);
    littler();
    if (!part.faces) now.k = after(now.k); // there the others can be played too
  }
  signs();
  return true;
}
// What went wrong in a tune comes back once, after the next piece, but never after the encore. It is slow, and the band waits. Not that of a tune that came back today and is still yours (cameBack() in part.js), nor those of a reunion.
function later() {
  const {parts, k} = now,
    p = cur,
    next = parts.findIndex((x, i) => i > k && !x.done && !x.bit && !x.faces); // the same tune with another left hand is nothing in between
  if (toShow() || next < 0 || parts[next].encore) return;
  if (parts[k].spot || parts[k].held || parts[k].light || parts[k].check || kind(p) !== 'Tune' || p.part) return;
  const bars = fixBars(p, 'b');
  if (!bars.length || parts.some(x => x.spot && !x.faces && !x.done && x.as?.[1] === p.id)) return; // it comes already
  parts.splice(next + 1, 0, fixPart(p));
}
const fixPart = (p, of) => {
  const bars = fixBars(p, 'b'),
    [from, to] = [bars[0], bars.at(-1)].map(b => barName(b ?? 1));
  return {
    sign: 'tune',
    name: `${short(p)}, once more`,
    what: `Only ${from === to ? `bar ${from}` : `bars ${from} to ${to}`}, where it went wrong. Slowly first, then with the band.`,
    why:
      of === 'gig'
        ? 'These bars cost the most at your gig.'
        : 'After something else in between, it stays with you longer.',
    again: true,
    spot: true,
    as: of ? ['fix', p.id, of] : ['fix', p.id],
    go: () => slowly(p),
  };
};

// You played nothing in a solo of your own: once, a smaller one (small, content/tune.js) comes after the next piece, or right away when none follows but the encore.
function littler() {
  const {parts, k, chosen} = now,
    p = cur,
    next = parts.findIndex((x, i) => i > k && !x.done && !x.bit);
  if (toShow() || chosen || !p.small || !parts[k].went?.empty) return;
  if (parts.some(x => x.as?.[0] === 'solo' && x.as[1] === p.id)) return;
  parts.splice(next < 0 ? parts.length : parts[next].encore ? next : next + 1, 0, smallSolo(p));
}
const smallSolo = p => {
  const small = byId(p.small),
    two = list(small.jam.notes.split(' ').map(inWords));
  return own('tune', small.t, () => small, {
    what: `Only two notes, ${two}, over four bars. Play one, wait, play the other.`,
    why: '',
    again: true,
    as: ['solo', p.id],
  });
};

// Left, or over. What was not played yet comes first the next time.
export function offRehearsal() {
  if (!now) return;
  setNow(null);
  hold();
  box.hidden = true;
  putUp(piece());
}
// Whatever was played is put away, and the piece that is picked is on the page again: before a page opens.
export function putAway() {
  menu(false);
  offRehearsal();
  $('res').hidden = true;
  pick();
}
