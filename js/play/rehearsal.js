// Everything you practise, one part after another, with a row of signs between them. It has three beginnings:
// A lesson, from its star on the road (rehearse()): the steps of it that are still to do, its tune while that is not yours, or all of them once it is learned.
// The warm-up, from the rehearsal, one of the three signs on the first screen (warmup()): the basics. A minute of the chase (js/chase/), a piece for the next member of the band, a tune that was new last time or a week ago (dueBack() in progress.js),
// a scale or the chords of two keys you know, a tune by ear, a fresh reading line, and a tune you know, from the next gig once its lessons are learned.
// One piece that you choose (practise()), or your own song, from its star on the road.
// The short lesson before a booking has the same row of signs: the parts of its song, one after another, and then the whole song, which is the booking itself.
// The refresher before a gig of your own too: what the evening tests (content/refresh.js), and then the gig.
// Each part is a run like any other, and counts like any other. Only its result gives way to the row of signs.
// Before each part a page says what it is and why you play it (why.js), and waits until you are ready. The parts of a tune show themselves instead, and say how they went (teach.js).
// A song you added yourself (content/added.js) has a small road of its own (content/path.js), and each stop of it is a short rehearsal: learnStop().
// The big piece of a place has a stop on its road too: rehearseBig().
// You can also choose one piece yourself (screens/rehearse.js): then there is only that part, and its result is shown as always.

import {$, cur, flow, g, md, save, src, store, to, today} from '../state.js';
import {openChase} from '../chase/chase.js';
import {routeToday} from '../chase/daily.js';
import {er} from '../content/ear.js';
import {LESSONS} from '../content/lessons.js';
import {ALL, byId, kind, piece, short} from '../content/pieces.js';
import {POS, rl} from '../content/reading.js';
import {CH, SC1} from '../content/scales.js';
import {places} from '../content/fingers.js';
import {chordPart, had, rounds, scaleOf, stopsOf} from '../content/path.js';
import {fingered} from '../content/findfingers.js';
import {growing, sections} from '../content/sections.js';
import {goalOf, refreshers} from '../content/refresh.js';
import {ROOM, VENUE, gigNameOf, venueOf} from '../content/venues.js';
import {OFCHASE, gigNow, levelledUp, ofNew, ofPiece, ofStep, titleOf} from './why.js';
import {KIC, esc, ic, starPic, tableau} from '../draw/art.js';
import {fingering} from '../draw/fingering.js';
import {MEMBERS} from '../content/members.js';
import {band, bandOf} from '../draw/people.js';
import {barName, duo} from '../music.js';
import {connect} from '../piano/input.js';
import {onTurn, win} from '../screens/edges.js';
import {rouse} from '../sound.js';
import {perform, tip} from './bookings.js';
import {copy, isNew} from './copy.js';
import {finish, meet, notDone} from './finish.js';
import {offer} from './garage.js';
import {dues, turn} from './keys.js';
import {
  dueBack,
  keepLayer,
  lastDay,
  lastOpen,
  layersAt,
  learned,
  lessonNow,
  isThrough,
  longestAgo,
  markOf,
  mayComeBack,
  needs,
  played,
  readAt,
  ready,
  setFor,
  songNow,
  starsOf,
  stepsDone,
  tuneOf,
  yours,
} from './progress.js';
import {easier, fixBars, how, inTime, pm, tempo} from './modes.js';
import {STARS, count, needed} from './score.js';
import {drawScale, gig, pick, putUp, setOf} from './sets.js';
import {said} from './tale.js';
import {hush, playPiece} from './tape.js';
import {WAIT, ringOf, stopTelling, tell, telling} from './teach.js';
import {openWriting} from './write.js';
import {choseIt, forGig, noTry, now, setNow, toShow, wayBack} from './part.js';
import {end} from './clock.js';
import {card} from '../screens/page.js';
import {menu} from '../screens/menu.js';
import {lower, many, upper} from '../util.js';

const LAPS = 3, // of the scale or the chords: when all are steady, their key grows
  KNOWN = 3, // tunes you can play before old ones come back
  WENT = 4, // seconds to see how a part went
  READ = 10; // seconds to read what comes next

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="warm" hidden><button class="round" data-w="back" aria-label="Back">${ic('back')}</button><div class="rp"></div><div class="today"></div><div class="tell"><div role="status"></div><button class="go" data-w="go"></button><button class="round" data-w="hear" aria-label="Hear it first">${ic('hear')}</button><div class="ease"><button data-w="slower">Slower</button><button data-w="hand">One hand</button></div><button class="skip" data-w="skip">Skip</button></div></section>`,
);
const box = $('warm');

// a step of a lesson: on the page, and playing. A new lesson first shows its new thing (copy.js).
export function start(l, k) {
  save.piece = l.id;
  store();
  flow.part = k;
  pick();
  !k && isNew(l) ? copy(l) : to.play();
}
// the piece that the ear on the page plays. Not what you read or find by ear: there it would give the notes away.
const tone = p => !['Read', 'Ear'].includes(kind(p)) && p;
const step = (l, k) => {
  const p = l.parts[k];
  return {
    step: true,
    ...(p.loop && {laps: LAPS}),
    hear: !(!k && isNew(l)) && tone(p), // a new thing has its own way to be heard (copy.js)
    go: () => start(l, k),
    ...(!k && isNew(l)
      ? {sign: 'idea', name: l.card.big, ...ofNew(l)}
      : {sign: KIC[kind(p)], name: titleOf(p), ...ofStep(l, p)}),
    // a layer of the big piece goes as a part of a tune (run.js, teach.js)
    ...(kind(p) === 'Layer' && {taught: true, joined: p.joined, hands: places(p), hear: false}),
  };
};
// any other piece. make(): the piece
const own = (sign, name, make, more) => ({
  sign,
  name,
  ...ofPiece(make(), more?.laps, more?.tune),
  hear: !more?.fresh && tone(make()),
  go() {
    flow.played = false;
    putUp(make());
    to.play();
  },
  ...more,
});
const fresh = (sign, name, gen) => own(sign, name, gen, {fresh: gen});
const playedNow = p => ALL.some(x => x.of === p.of && lastDay(x.id) === today()); // with either hand
// One round of a key at a time, and the keys take turns. again: the sign is small, as you have been there. tune: a tune follows the last of them.
const oneRound = (p, more) => own(KIC[kind(p)], titleOf(p), () => p, {laps: 1, mix: true, ...more});
// The warm-up: the scale or chords of two keys you know, the first of them twice. With one key it is that one. Nothing you have played today.
function keysInTurn() {
  const [a, b] = dues([...SC1, ...CH])
    .filter(p => !playedNow(p))
    .map(turn);
  if (a && b) {
    const [twice, once] = kind(a) !== 'Scale' && kind(b) === 'Scale' ? [b, a] : [a, b]; // a tune follows a scale only
    return [oneRound(twice), oneRound(once), oneRound(twice, {again: true, tune: true})];
  }
  return a ? [own(KIC[kind(a)], titleOf(a), () => a, {laps: LAPS})] : [];
}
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
  `It is not yours yet. Play ${needed(p.ev.length)} of its ${p.ev.length} notes right, and in time with the band.`;
// the tune that was new last time, or a week ago
function comeBack() {
  const back = dueBack(),
    p = back && byId(back.id),
    hard = p && pm(p).hard && fixBars(p, 'b').length > 0; // a stretch of it would not go the last time: that comes first, and then all of it
  return (
    p &&
    tune(p, {
      missed: back.missed,
      ...(hard && {
        what: 'Its hard bars first, slowly. Then all of it.',
        go() {
          flow.played = false;
          delete pm(p).hard;
          slowly(p);
        },
      }),
      why: back.missed
        ? notYours(p)
        : `${back.week ? 'You learned it a week or more ago.' : 'It was new last time.'} Play it once more, so that it stays.`,
    })
  );
}

// The tune of a lesson comes after its parts (content/sections.js), so that nothing in it is new. Each says what it takes from the steps before.
// How it goes on from there is said step by step on the strip (teach.js), not here.
const taughtPart = (icon, x, more) =>
  own(icon, x.t, () => x, {taught: true, bit: true, hands: places(x), hear: false, why: '', ...more}); // it is played for you anyway, so there is no ear
const buildUp = p =>
  (p.taught && p.parts ? growing(p) : []).map(x => taughtPart('tune', x, {what: x.why, joined: x.joined}));
const TITLE = 26; // letters of a song's name over the music: with more, a narrow phone has no room for the hand
// One stop on the road of song p, which you added. What you had already is left out, until you had all of it.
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
const playsWell = p => LESSONS.some(l => starsOf(`${l.id}.${l.parts.indexOf(p)}`) > 1);

// A minute of the chase, on the route of the day (js/chase/daily.js). It is no run of a piece, so what the others have from counted() and partOver() is done here.
// It needs a keyboard, and whoever plays it has read some notes before: a lesson is learned, or the dream skipped one.
const canRide = () =>
  (src === 'midi' || src === 'ble') && (LESSONS.findIndex(l => l.id === save.from) > 0 || LESSONS.some(learned));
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

// The warm-up. The chase wakes you up, and then what was new comes back, before you are warm. The piece for a new player is even before that. A tune that you missed is before them all.
function plan() {
  const next = offer(),
    back = comeBack(),
    known = ALL.filter(p => kind(p) === 'Tune' && save.fin[p.id] && mayComeBack(p.id)),
    old = lessonNow() ? known.length >= KNOWN && longestAgo(known) : longestAgo(VENUE[lastOpen()].gig.map(byId)),
    met = [next?.id, back?.id], // no tune twice
    again = back?.id !== next?.id && back;
  return [
    again?.missed && again,
    canRide() && ride(),
    next &&
      own(MEMBERS[band()].icon, titleOf(next), () => next, {
        member: true,
        id: next.id,
        why: `Play it well, and it helps to bring a new player: the ${MEMBERS[band()].name.toLowerCase()}.`,
      }),
    !again?.missed && again,
    ...keysInTurn(),
    lastOpen() && fresh('ear', 'Play it back', er(Math.min(readAt(), POS.length - 1)).gen),
    fresh('read', 'Reading line', () => rl(readAt()).gen()), // asked each time, as a good line moves you on
    old && !met.includes(old.id) && tune(old),
  ].filter(Boolean);
}
// what the next warm-up has, in a few words
export function warmupSays() {
  const parts = plan(),
    keys = new Set(parts.filter(x => ['scales', 'chords'].includes(x.sign) && !x.member).map(x => x.name)).size,
    has = sign => parts.some(x => x.sign === sign && !x.member);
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
const starts = o => {
  setNow({k: 0, just: -1, ready: false, ...o});
  begin();
};
export const warmup = () => starts({parts: plan(), plan});
// A lesson, from the road: what is still to do of it, or all of it again.
export function rehearse(l) {
  const done = stepsDone(l),
    all = learned(l),
    missed = p => p === tuneOf(l) && !yours(p); // had already, so its parts wait behind a button
  starts({
    parts: l.parts.flatMap((p, k) =>
      !done[k] || all ? [...buildUp(p), step(l, k)] : missed(p) ? [{...step(l, k), recap: p}] : [],
    ),
    lesson: l,
    place: venueOf(l.id),
  });
}
// your own song in the style of venue v, from its road
export const rehearseSong = v => starts({parts: [tune(byId(VENUE[v].own))], chosen: true, place: v});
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
        learns: () => (inTime(p, how(p)) ? keepLayer(p) : noTry(p)),
      });
// The big piece of venue v, from its road: the lesson with the first layer you have not played, or the last layers that are left. When all are done, the piece once more.
export function rehearseBig(v) {
  const all = layersAt(v),
    left = all.filter(x => !x.done),
    big = all.at(-1).p;
  if (!left.length) return starts({parts: [tune(big)], chosen: true, place: v});
  if (left[0].l) return rehearse(left[0].l);
  starts({parts: left.map(x => lastLayer(x.p)), big, place: v});
}
// One piece that you chose, by its id. From then on it is the piece that is picked.
export function practise(id) {
  if (id === 'own' && !save.song) return openWriting(to.openList); // nothing to play yet
  save.piece = id;
  store();
  flow.part = 0;
  const p = piece(),
    laps = p.of ? LAPS : 0;
  const part = own(KIC[kind(p)] || 'read', titleOf(p), piece, {laps, ...(p.added && !yours(p) && {why: notYours(p)})});
  starts({parts: [...(p.added || playsWell(p) ? [] : buildUp(p)), part], chosen: true, ...(p.added && {place: p.id})});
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
  why: '',
  go() {
    setNow(null);
    gig(v, again);
    to.play();
  },
});
// Before the gig of venue v: a reminder of what it tests. A lesson for it that was never opened is taught first.
export function refresh(v) {
  const ids = setOf(v),
    parts = refreshers(v, ids, drawScale()).flatMap(({lesson: l, p, all, scale, gen, name, hands, ...lines}) => {
      const isNew = l && v && !save.pd[l.id]?.[0],
        words = {what: goalOf(v), ...lines},
        part = p =>
          own('tune', isNew && all ? p.t : name, () => p, {
            hands: hands || places(p),
            taught: !p.quick,
            hear: !!p.quick && p,
            ...words,
          });
      if (gen) return {...fresh('read', name, gen), ...words};
      const taught = isNew ? [{...step(l, 0), laps: LAPS, ...(hands && {hands})}] : [];
      if (scale) return isNew ? taught : {...oneRound(scale), ...words};
      return [...taught, ...(isNew && all ? all : [p]).map(part)];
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
  card();
  if (!now.ready) return; // the message about the piano is up, and Play tries again
  if (now.plan) now.parts = now.plan(); // only now it is known what hears you, and the chase needs a keyboard
  signs();
}

export const toChoice = () => wayBack()();
export const between = () => !!now && (!now.ready || !box.hidden || telling());

// ---------- between two parts ----------
// First how the part before went, by itself, and then what comes next. A part of a tune has said how it went already (howItWent()).
function signs(over) {
  now.over = !!over && !!now.parts[now.just].went;
  drawSigns();
  box.hidden = false;
  meet();
  countDown();
}
// the bars of p that went wrong, slowly
const slowly = p => {
  putUp(p);
  md.slip = fixBars(p, 'b').length > 0;
  to.play();
};
// a tune that was missed the first time: its worst bars slowly, and then all of it follows (whole() in finish.js)
const onceMore = () => now.over && !!now.parts[now.just].tried?.again;
function showNext() {
  const again = onceMore();
  now.over = false;
  if (again) {
    box.hidden = true;
    if (!now.parts[now.just].tried.easy) return slowly(cur);
    putUp(cur); // that was practice, and now it is the tune itself
    return to.play();
  }
  if (now.chosen && now.k === now.parts.length) return toChoice();
  drawSigns();
  countDown();
}
// The next part starts by itself, so your hands can stay on the keys. The ring of the button fills meanwhile, and a tap beside the buttons stops it.
// Not the first page: you have just tapped, and there is much to read. Not the whole song of a booking, or a gig: that is the real thing, and it waits for you.
let timer = 0,
  ring = null; // button: the one with the ring. secs: how long it takes. then(): what it does by itself. wait(): not yet. quiet: no words about it
function countDown() {
  hold();
  if (now.over) {
    const {tried} = now.parts[now.just]; // more to read than how a part went
    return countOn({
      button: box.querySelector('.tell .go'),
      secs: tried ? READ : WENT,
      quiet: !tried,
      then: showNext,
    });
  }
  if (now.just < 0 || now.k === now.parts.length || (toShow() && now.k === now.parts.length - 1)) return;
  countOn({
    button: box.querySelector('.tell .go'),
    secs: READ,
    then: () => !box.hidden && goOn(),
    wait: () => !!box.querySelector('[data-w=hear].on'), // while you listen to it, the seconds have not begun
  });
}
function countOn(what) {
  hold();
  ring = what;
  // while a new player comes in, the page under it has not been seen yet
  if (!$('scene').hidden || ring.wait?.()) return (timer = setTimeout(countOn, 300, what));
  const {button, secs = WAIT, quiet} = ring;
  button.insertAdjacentHTML('beforeend', ringOf(`animation-duration:${secs}s`));
  if (!quiet)
    document
      .querySelector(telling() ? '#teach .words' : '#warm .tell')
      .insertAdjacentHTML('beforeend', '<p class="auto">Tap the page to wait.</p>');
  timer = setTimeout(() => {
    if (!now) return hold();
    hold();
    what.then();
  }, secs * 1000);
}
function hold() {
  clearTimeout(timer);
  timer = 0;
  ring?.button.querySelector('.wait')?.remove();
  document.querySelector('.auto')?.remove();
}
// away in another app: the seconds begin again when you are back
document.addEventListener('visibilitychange', () => {
  if (!timer) return;
  if (document.hidden) clearTimeout(timer);
  else countOn(ring);
});
// what the page says right after a part, about how it went. next: the one that follows, if there is one
const wentWords = ({went: {head, how, read, then = ''}}, next) => {
  const last = [then, next && `Next: ${next.name}`].filter(Boolean).join(' ');
  return {head, name: how, what: read || last, why: read ? last : ''};
};
// what the page says when all is played
function overWords({lesson, song, stop, grew, big, place, parts}) {
  // not one note was right: no praise, but what to do
  const tries = parts.filter(p => p.went);
  if (!grew && tries.length && tries.every(p => p.went.none))
    return {
      head: '',
      name: `No note was ${src === 'mic' ? 'heard' : 'right'} yet`,
      what: 'Is your piano on, and does the game hear it? Then play it again, slowly.',
      why: '',
    };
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
    what: left
      ? `${many(left, 'more lesson')} before your ${gigNow()}.`
      : piece
        ? `One more thing before your ${gigNow()}: ${short(piece)}.`
        : songNow()
          ? 'Your own song is next.'
          : `You are ready for your ${gigNow()}.`,
    why: '',
  };
}
// a road from sign to sign, coloured as far as you have come. The next one is the main button, with its ring.
function drawSigns() {
  const {parts, k, just, over, lesson, chosen, job, gig, song, big} = now,
    show = toShow(),
    all = k === parts.length,
    last = parts[just], // you come from it
    hands = (!all && !over && parts[k].hands) || [],
    {
      head = song
        ? esc(short(song)) + (k ? `, ${k + 1} of ${parts.length}` : '')
        : k
          ? `Next, ${k + 1} of ${parts.length}`
          : lesson
            ? `Lesson ${lesson.t}`
            : big
              ? short(big)
              : job
                ? titleOf(byId(job.id))
                : forGig()
                  ? k < parts.length - 1 && gigNameOf(gig)
                  : chosen
                    ? ''
                    : `Warm up for your ${gigNow()}`,
      name,
      what,
      why,
    } = over ? wentWords(last, !onceMore() && parts[k]) : all ? overWords(now) : parts[k];
  box.querySelector('.today').innerHTML = parts
    .map(({sign, name, step, bit, again, won, done}, i) => {
      const state = over && i === just ? 'done now' : done ? 'done' : i === k && !over ? 'now' : '',
        stars = won ? STARS.map(([icon], j) => starPic(icon, '', won[j])).join('') : '';
      return (
        `<span class="${state}${step ? ' step' : ''}${bit || again ? ' bit' : ''}${i === just ? ' fresh' : ''}" ${show ? `role="button" data-p="${i}"` : 'role="img"'} aria-label="${name}${done ? ', done' : i === k ? ', next' : ''}${won ? `, ${count(won)} of 3 stars` : ''}">` +
        `<i>${bit || again ? '' : ic(sign)}</i>${stars ? `<em>${stars}</em>` : ''}</span>`
      );
    })
    .join('');
  box.querySelector('.today').hidden = parts.length < 2;
  box.querySelector('.today').classList.toggle('many', parts.length > 9);
  box.querySelector('.tell > div').innerHTML =
    `${head ? `<small>${head}</small>` : ''}<h2>${name}</h2><p>${what}</p>${why ? `<p>${why}</p>` : ''}`;
  const go = box.querySelector('.tell .go'),
    past = box.querySelector('.skip');
  go.innerHTML = ic(onceMore() ? 'again' : over ? 'next' : all ? 'ok' : 'play');
  go.setAttribute('aria-label', onceMore() ? 'Once more' : over ? 'Go on' : all ? 'Done' : `Start: ${name}`);
  const place = box.querySelector('.rp');
  place.className = hands.length ? 'rp hands' : 'rp';
  place.innerHTML = hands.length
    ? ''
    : tableau(job ? job.place : (gig ?? ROOM), [win.w, win.h * (win.up ? 0.4 : 0.36)], band(), {
        up: all || (over && (!last.tried || yours(cur))),
      });
  hands.forEach(x => {
    fingering(place.appendChild(document.createElement('div')), x);
    if (x.name) place.lastChild.insertAdjacentHTML('beforeend', `<b>${x.name}</b>`);
  });
  // straight after a refresher, you can have it once more. A part of a tune asks that on its own page. The lesson before a booking can be left out
  const more = !!last && !last.taught && forGig() && k === parts.length - 1;
  past.dataset.w = more ? 'again' : 'skip';
  past.textContent = onceMore() ? 'Go on' : more ? 'Again' : job ? 'Full song' : show ? 'Play the gig' : 'Skip';
  past.hidden = over
    ? !onceMore()
    : more
      ? false
      : all ||
        (!!song && parts.length < 2) ||
        (!!chosen && !parts[k].bit && !parts[k].mix) ||
        (show && k === parts.length - 1);
  // a tune that is not yours yet: the next run slower, or with one hand. It is practice, and then the tune comes once more
  const ease = over && !!last.tried && !yours(cur) && !isThrough(cur) && !last.tried.easy;
  box.querySelector('.ease').hidden = !ease;
  box.querySelector('[data-w=slower]').hidden = src === 'mic'; // there you go at your own speed anyway
  box.querySelector('[data-w=hand]').hidden = !ease || !duo(cur);
  // back at a tune you had before: its parts first, if you like
  if (!over && !all && parts[k].recap) {
    past.dataset.w = 'recap';
    past.textContent = 'Practice with the lesson';
    past.hidden = false;
  }
  box.querySelector('.tell [data-w=hear]').hidden = over || all || !parts[k].hear;
}
onTurn(() => {
  if (!now || box.hidden) return;
  drawSigns();
  if (timer) countDown();
});
export function goOn() {
  hold();
  if (telling()) return goFromTale();
  if (!now.ready) return begin();
  if (now.over) return showNext();
  box.hidden = true;
  const part = now.parts[now.k];
  part ? part.go() : toChoice();
}
function skip() {
  now.k = after(now.k);
  now.just = -1;
  now.k < now.parts.length ? signs() : toChoice();
}
box.onclick = e => {
  const what = e.target.closest('[data-w]')?.dataset.w,
    part = e.target.closest('[data-p]')?.dataset.p; // of a song: play this one, again or already
  if (what === 'hear') {
    const {hear} = now.parts[now.k];
    playPiece(hear, now.job ? hear.bpm / hear.q : tempo(hear), bandOf(hear), e.target.closest('[data-w]'), box);
    return countDown();
  }
  hush();
  if (part) now.over = false;
  if (what === 'back') {
    hold();
    toChoice();
  } else if (what === 'again') {
    now.k = now.just;
    goOn();
  } else if (what === 'slower' || what === 'hand') {
    hold();
    now.over = false;
    now.k = now.just;
    box.hidden = true;
    putUp(cur);
    easier(cur, what === 'hand' && (said?.hand || 'r'));
    to.play();
  } else if (what === 'recap') {
    const part = now.parts[now.k];
    now.parts.splice(now.k, 0, ...buildUp(part.recap));
    part.recap = null; // once: after its parts comes the tune
    goOn();
  } else if (what === 'skip' && !toShow()) skip();
  else if (what === 'skip' || part) {
    now.k = part ? +part : now.parts.length - 1;
    goOn();
  } else if (what === 'go') goOn();
  else hold();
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

// In place of the result. False: no rehearsal is on.
export function partOver() {
  const {tried} = now?.parts[now.k] || {};
  if (!now || (choseIt() && !tried)) return false;
  if (!tried || yours(cur)) later(); // a tune that was missed comes back by itself
  now.just = now.k;
  if (!tried?.again) now.k = after(now.k);
  now.parts[now.just].story ? howItWent() : signs(true);
  return true;
}
// How a part of a tune went, for a few seconds. Then the next one shows itself, so there is no page between two parts. A weak one comes once more first, but only once.
let goFromTale = null;
function howItWent() {
  const {parts, just, k, job} = now,
    part = parts[just],
    {story} = part,
    to = i => () => {
      hold();
      now.k = i;
      const {taught, joined} = parts[i] || {};
      if (!taught || joined) stopTelling(); // a joined one has no strip
      if (taught) return parts[i].go();
      signs();
    };
  part.seen = true;
  goFromTale = to(story.weak ? just : k);
  const button = tell(story, cur, {
    at: job ? job.place : ROOM,
    onward: to(k),
    again: to(just),
    back() {
      hold();
      toChoice();
    },
    rest: hold,
  });
  meet();
  countOn({button, then: goFromTale});
}
// What went wrong in a tune comes back once, after the next piece. It is slow, and the band waits.
function later() {
  const {parts, k} = now,
    p = cur,
    next = parts.findIndex((x, i) => i > k && !x.done && !x.bit);
  if (toShow() || next < 0 || parts[k].spot || kind(p) !== 'Tune' || p.part) return;
  const bars = fixBars(p, 'b');
  if (!bars.length) return;
  const from = barName(bars[0]),
    last = barName(bars.at(-1));
  parts.splice(next + 1, 0, {
    sign: 'tune',
    name: `${short(p)}, once more`,
    what: `Only ${from === last ? `bar ${from}` : `bars ${from} to ${last}`}, where it went wrong. Slowly first, then with the band.`,
    why: 'After something else in between, it stays with you longer.',
    again: true,
    spot: true,
    go: () => slowly(p),
  });
}

// Left, or over. What was not played yet comes first the next time.
export function offRehearsal() {
  if (!now) return;
  setNow(null);
  hold();
  if (telling()) stopTelling();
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
