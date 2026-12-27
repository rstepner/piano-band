// Everything you practise, one part after another, with a row of signs between them. It has three beginnings:
// A lesson, from its star on the road (rehearse()): the steps of it that are still to do, or all of them once it is learnt.
// The warm-up, from the rehearsal, one of the three signs on the first screen (warmup()): the basics. A piece for the next member of the band, a tune that was new last time or a week ago (dueBack() in progress.js),
// a scale or the chords of two keys you know, a tune by ear, a fresh reading line, and a tune you know, from the next gig once its set is learnt.
// One piece that you choose (practise()), or your own song, from its star on the road.
// The short lesson before a booking has the same row of signs: the parts of its song, one after another, and then the whole song, which is the booking itself.
// The refresher before a gig of your own too: what the evening tests (content/refresh.js), and then the gig.
// Each part is a run like any other, and counts like any other. Only its result gives way to the row of signs.
// Before each part a page says what it is and why you play it (content/why.js), and waits until you are ready. The parts of a tune show themselves instead, and say how they went (teach.js).
// A song you added yourself (content/added.js) has a small road of its own (content/path.js), and each stop of it is a short rehearsal: learnStop().
// You can also choose one piece yourself (screens/rehearse.js): then there is only that part, and its result is shown as always.

import {$, cur, flow, g, md, save, src, store, today} from '../state.js';
import {er} from '../content/ear.js';
import {LESSONS} from '../content/lessons.js';
import {ALL, byId, kind, piece, short} from '../content/pieces.js';
import {POS, rl} from '../content/reading.js';
import {CH, SC1} from '../content/scales.js';
import {places} from '../content/fingers.js';
import {chordPart, had, hardPart, scaleOf, stopsOf} from '../content/path.js';
import {fingered} from '../content/findfingers.js';
import {sections} from '../content/sections.js';
import {goalOf, refreshers} from '../content/refresh.js';
import {ROOM, VENUE, gigNameOf, venueOf} from '../content/venues.js';
import {brings, gigNow, ofNew, ofPiece, ofStep, titleOf} from '../content/why.js';
import {KIC, esc, ic, starPic, tableau} from '../draw/art.js';
import {fingering} from '../draw/fingering.js';
import {MEMBERS} from '../draw/people.js';
import {band} from '../draw/stage.js';
import {connect} from '../piano/input.js';
import {STARS, buttons, card, meet, pick} from '../screens/cards.js';
import {onTurn, win} from '../screens/edges.js';
import {setOf} from '../screens/setlist.js';
import {openBookings} from '../screens/bookings.js';
import {openPlace} from '../screens/home.js';
import {openList, openRehearsal} from '../screens/rehearse.js';
import {rouse} from '../sound.js';
import {perform, tip} from './bookings.js';
import {copy, isNew} from './copy.js';
import {finish, notDone} from './finish.js';
import {offer} from './garage.js';
import {dues, turn} from './keys.js';
import {
  dueBack,
  earn,
  lastDay,
  lastOpen,
  learnt,
  lessonNow,
  longestAgo,
  setFor,
  songNow,
  starsOf,
  stepsDone,
} from './progress.js';
import {fixBars, pm, tempo} from './modes.js';
import {end, play} from './run.js';
import {count} from './score.js';
import {drawScale, gig, putUp} from './sets.js';
import {tale} from './tale.js';
import {hush, playPiece} from './tape.js';
import {WAIT, ringOf, stopTelling, tell, telling} from './teach.js';
import {openWriting} from './write.js';

const LAPS = 3, // of the scale or the chords: when all are steady, their key grows
  KNOWN = 3; // tunes you can play before old ones come back

// k: the part that is on, or comes next while the signs are up. ready: the piano is there, so the rehearsal has begun. just: the part played just now.
// Each part has its sign, a name for a screen reader, and go() to play it. done: it was played to its end.
// what, why: the lines that tell about it. fresh(): its piece, when that is new every time. member: it can bring the next one. won: the stars of the step. bit: a part of the tune that comes after it.
// lesson: the one that is on, if there is one. place: the venue, or the id of the song you added, whose road it was tapped on, and where it leads back to. chosen: you chose the piece yourself. job: the booking this is the lesson for. gig: the venue whose gig comes last. Either of them waits for a tap.
// hands: where the hands go at its start (content/fingers.js). went: how it went, as a line of words. story: the same for a part of a tune (tale.js). seen: it was shown and played already. taught: a part of a tune.
let now = null;

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="warm" hidden><button class="round" data-w="back" aria-label="Back">${ic('back')}</button><div class="rp"></div><div class="today"></div><div class="tell"><div role="status"></div><button class="round" data-w="hear" aria-label="Hear it first">${ic('hear')}</button><button class="skip" data-w="skip">Skip</button><button class="go" data-w="go"></button></div></section>`,
);
const box = $('warm');

// a step of a lesson: on the page, and playing. A new lesson first shows its new thing (copy.js).
export function start(l, k) {
  save.piece = l.id;
  store();
  flow.part = k;
  pick();
  !k && isNew(l) ? copy(l) : play();
}
// the piece that the ear on the page plays. Not what you read or find by ear: there it would give the notes away.
const tone = p => !['Read', 'Ear'].includes(kind(p)) && p;
const step = (l, k) => {
  const p = l.parts[k];
  return {
    step: true,
    hear: !(!k && isNew(l)) && tone(p), // a new thing has its own way to be heard (copy.js)
    go: () => start(l, k),
    ...(!k && isNew(l)
      ? {sign: 'idea', name: l.card.big, ...ofNew(l)}
      : {sign: KIC[kind(p)], name: titleOf(p), ...ofStep(l, p)}),
  };
};
// any other piece. make(): the piece
const own = (sign, name, make, more) => ({
  sign,
  name,
  ...ofPiece(make(), more?.laps, more?.solo),
  hear: !more?.fresh && tone(make()),
  go() {
    flow.played = false;
    putUp(make());
    play();
  },
  ...more,
});
const fresh = (sign, name, gen) => own(sign, name, gen, {fresh: gen});
const playedNow = p => ALL.some(x => x.of === p.of && lastDay(x.id) === today()); // with either hand
// One round of a key at a time, and the keys take turns. again: the sign is small, as you have been there. solo: the last of them ends in your solo.
const oneRound = (p, more) => own(KIC[kind(p)], titleOf(p), () => p, {laps: 1, mix: true, ...more});
// The warm-up: the scale or chords of two keys you know, the first of them twice. With one key it is that one. Nothing you have played today.
function keysInTurn() {
  const [a, b] = dues([...SC1, ...CH])
    .filter(p => !playedNow(p))
    .map(turn);
  if (a && b) {
    const [twice, once] = kind(a) !== 'Scale' && kind(b) === 'Scale' ? [b, a] : [a, b]; // the solo is over a scale
    return [oneRound(twice), oneRound(once), oneRound(twice, {again: true, solo: true})];
  }
  return a ? [own(KIC[kind(a)], titleOf(a), () => a, {laps: LAPS})] : [];
}
// Two or three keys in turn, twice: the ones you left longest.
export const canMix = list => dues(list).length > 1;
export function mixKeys(list) {
  const keys = dues(list).slice(0, 3).map(turn);
  starts({
    parts: [...keys, ...keys].map((p, i, all) => oneRound(p, {solo: i === all.length - 1})),
    chosen: true,
  });
}
const tune = (p, more) => own('tune', short(p), () => p, {id: p.id, ...more});
// the tune that was new last time, or a week ago
function comeBack() {
  const back = dueBack();
  return (
    back &&
    byId(back.id) &&
    tune(byId(back.id), {
      why: `${back.week ? 'You learnt it a week or more ago.' : 'It was new last time.'} Play it once more, so that it stays.`,
    })
  );
}

// The tune of a lesson comes after its parts (content/sections.js), so that nothing in it is new. Each says what it takes from the steps before.
const STEPS = 'Watch it, then play it at your own pace, then in time.';
const buildUp = p =>
  (p.taught ? sections(p) : []).map(x =>
    own('tune', x.t, () => x, {
      bit: true,
      taught: true,
      hands: places(x),
      hear: false, // it is played for you anyway
      what: x.why,
      why: STEPS,
    }),
  );
// One stop on the road of song p, which you added. What you had already is left out, until you had all of it.
export function learnStop(p, id) {
  if (id === 'whole') return practise(p.id);
  const {name, icon, parts, from, to, done} = stopsOf(p).find(s => s.id === id),
    // it counts when it is played to its end
    learns = x => () => {
      (save.parts ||= {})[p.id] = [...new Set([...had(p), x])];
      store();
    },
    part = (x, k, more) =>
      own(icon, x.t, () => x, {
        bit: parts.length > 1,
        taught: true,
        hands: places(x),
        hear: false, // it is played for you anyway
        why: STEPS,
        learns: learns(parts[k]),
        ...more,
      }),
    scale = () =>
      own(icon, titleOf(scaleOf(p)), () => turn(scaleOf(p)), {
        laps: LAPS,
        why: 'The notes of this song come from it.',
        learns: learns(id),
      }),
    of = {
      scale: () => [scale()],
      chords: () => [part(chordPart(p), 0, {what: 'The song uses these the most.'})],
      hard: () => [part(hardPart(p), 0, {name, what: hardPart(p).why})],
    }[id],
    all = of ? of() : sections(p).slice(from, to).map((x, k) => part(x, k, {what: `Part ${from + k + 1} of ${p.parts.length}.`})); // prettier-ignore
  starts({parts: done.every(Boolean) ? all : all.filter((_, k) => !done[k]), song: p, stop: id, place: p.id});
}
// two stars for the tune of a lesson: when you choose it, it needs no parts any more
const playsWell = p => LESSONS.some(l => starsOf(`${l.id}.${l.parts.indexOf(p)}`) > 1);

// The warm-up. What was new comes back first, before you are warm, but the piece for a new player is even before it.
function plan() {
  const next = offer(),
    back = comeBack(),
    known = ALL.filter(p => kind(p) === 'Tune' && save.fin[p.id]),
    old = lessonNow() ? known.length >= KNOWN && longestAgo(known) : longestAgo(VENUE[lastOpen()].gig.map(byId)),
    met = [next?.id, back?.id]; // no tune twice
  return [
    next &&
      own(MEMBERS[band()].icon, titleOf(next), () => next, {
        member: true,
        id: next.id,
        why: `Play it well, and it helps to bring a new player: the ${MEMBERS[band()].name.toLowerCase()}.`,
      }),
    back?.id !== next?.id && back,
    ...keysInTurn(),
    lastOpen() && fresh('ear', 'Play it back', er(Math.min(save.rp ?? 0, POS.length - 1)).gen),
    fresh('read', 'Reading line', rl(POS.length - 1).gen), // as far as your reading has come
    old && !met.includes(old.id) && tune(old),
  ].filter(Boolean);
}
// what the next warm-up has, in a few words
export function warmupSays() {
  const parts = plan(),
    keys = new Set(parts.filter(x => ['scales', 'chords'].includes(x.sign) && !x.member).map(x => x.name)).size,
    has = sign => parts.some(x => x.sign === sign && !x.member);
  if (parts[0].member) return `It can bring a new player: the ${MEMBERS[band()].name.toLowerCase()}`;
  const says = [
    keys && (keys > 1 ? 'two keys' : 'one key'),
    has('ear') && 'one tune by ear',
    has('read') && 'one line to read',
    has('tune') && 'a tune you know',
  ]
    .filter(Boolean)
    .join(', ');
  return says[0].toUpperCase() + says.slice(1);
}

// the part to play after part k
const after = k => {
  const next = now.parts.findIndex((p, i) => i > k && !p.done);
  return next < 0 ? now.parts.length : next;
};
const starts = o => {
  now = {k: 0, just: -1, ready: false, ...o};
  begin();
};
export const warmup = () => starts({parts: plan()});
// A lesson, from the road: what is still to do of it, or all of it again.
export function rehearse(l) {
  const done = stepsDone(l),
    all = learnt(l);
  starts({
    parts: l.parts.flatMap((p, k) => (done[k] && !all ? [] : [...buildUp(p), step(l, k)])),
    lesson: l,
    place: venueOf(l.id),
  });
}
// your own song in the style of venue v, from its road
export const rehearseSong = v => starts({parts: [tune(byId(VENUE[v].own))], chosen: true, place: v});
// One piece that you chose, by its id. From then on it is the piece that is picked.
export function practise(id) {
  if (id === 'own' && !save.song) return openWriting(openList); // nothing to play yet
  save.piece = id;
  store();
  flow.part = 0;
  const p = piece(),
    laps = p.of ? LAPS : 0;
  const part = own(KIC[kind(p)] || 'read', titleOf(p), piece, {laps});
  starts({parts: [...(p.added || playsWell(p) ? [] : buildUp(p)), part], chosen: true, ...(p.added && {place: p.id})});
}
// the last part of the lesson for booking o: the booking itself
const fullSong = o => ({
  sign: 'coin',
  name: 'Full song',
  what: 'This is the gig: the whole song, one take, and then you are paid.',
  why: `Each star adds ${tip(o.id)} coins.`,
  hear: byId(o.id),
  go() {
    now = null;
    perform(o);
  },
});
// o: a booking from the list. First its song in parts, each at your own pace and then in time.
export function learnSong(o) {
  const parts = sections(fingered(byId(o.id))).map(p =>
    own('tune', p.t, () => p, {
      step: true,
      taught: true,
      hands: places(p),
      hear: false,
      what: STEPS,
      why: '',
    }),
  );
  starts({parts: [...parts, fullSong(o)], job: o});
}
// Booking o went badly: the bars that went wrong, slowly, and then the full song is offered again.
export function fixSong(o) {
  const p = byId(o.id),
    {slips} = pm(p),
    fix = {
      sign: 'missed',
      name: 'Fix this bit',
      spot: true,
      go() {
        flow.played = false;
        putUp(p);
        pm(p).slips = slips; // also when you tap its sign to play it once more
        md.slip = true;
        play();
      },
    };
  now = {k: 0, just: -1, ready: true, parts: [fix, fullSong(o)], job: o};
  fix.go();
}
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
    }),
    whole = {
      sign: 'mic',
      name: gigNameOf(v),
      what: goalOf(v),
      why: '',
      go() {
        now = null;
        gig(v);
        play();
      },
    };
  starts({parts: [...parts, whole], gig: v});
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
  signs();
}

export const rehearsing = () => !!now;
export const forBooking = () => !!now?.job;
export const forGig = () => now?.gig !== undefined;
const toShow = () => forBooking() || forGig(); // the last part is the real thing
// the piece you chose itself, not a part of it
export const choseIt = () => !!now?.chosen && now.k === now.parts.length - 1 && !now.parts[now.k].bit;
// One step back from here: the page where you chose, or the road. A function that goes there, also when the rehearsal is over by then.
export function wayBack() {
  const {gig, job, place = gig, chosen} = now || {};
  if (job) return openBookings;
  if (place !== undefined) return () => openPlace(place);
  return chosen ? openList : openRehearsal;
}
export const toChoice = () => wayBack()();
// what the way back is called: your career, or the road of the song
export const wayName = () =>
  now?.place === undefined ? 'Rehearsal' : typeof now.place === 'string' ? 'Song' : 'Career';
export const between = () => !!now && (!now.ready || !box.hidden || telling());
export const seenIt = () => !!now?.parts[now.k]?.seen;
export const freshPiece = () => now?.parts[now.k]?.fresh?.();
// is this the piece for the next member of the band?
export const forMember = () => !!now?.parts[now.k]?.member;

// ---------- between two parts ----------
function signs() {
  drawSigns();
  box.hidden = false;
  meet();
  countDown();
}
// The next part starts by itself, so your hands can stay on the keys. The ring of the button fills meanwhile, and a tap beside the buttons stops it.
// Not the whole song of a booking, or a gig: that is the real thing, and it waits for you.
let timer = 0,
  ring = null; // button: the one with the ring. then(): what it does by itself. wait(): not yet
function countDown() {
  hold();
  if (now.k === now.parts.length || (toShow() && now.k === now.parts.length - 1)) return;
  countOn({
    button: box.querySelector('.tell .go'),
    then: () => !box.hidden && goOn(),
    wait: () => !!box.querySelector('[data-w=hear].on'), // while you listen to it, the seconds have not begun
  });
}
function countOn(what) {
  hold();
  ring = what;
  if (ring.wait?.()) return (timer = setTimeout(countOn, 300, what));
  ring.button.insertAdjacentHTML('beforeend', ringOf(`animation-duration:${WAIT}s`));
  document
    .querySelector(telling() ? '#teach .words' : '#warm .tell')
    .insertAdjacentHTML('beforeend', '<p class="auto">Starts by itself. Tap the page to wait.</p>');
  timer = setTimeout(() => {
    if (!now) return hold();
    if (!$('scene').hidden) return countOn(what); // a new player may still be coming in
    hold();
    what.then();
  }, WAIT * 1000);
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
// what the page says when all is played
function overWords({lesson, song, stop, grew}) {
  if (song) {
    const next = stopsOf(song).find(s => !s.done.every(Boolean)),
      name = next && next.name[0].toLowerCase() + next.name.slice(1);
    return {
      head: grew ? `${grew.join(' and ')} grew` : '',
      name: 'Well played',
      what:
        next?.id === stop ? '' : next ? `Next: the ${name}.`.replace('the bars', 'bars') : 'You have played all of it.',
      why: '',
    };
  }
  const left = setFor(lastOpen()).filter(l => !learnt(l)).length;
  return {
    head: grew ? `${grew.join(' and ')} grew` : '',
    name: lesson && learnt(lesson) ? `Lesson ${parseInt(lesson.t)} learnt` : 'Well played',
    what: left
      ? `${left} more lesson${left > 1 ? 's' : ''} before your ${gigNow()}.`
      : songNow()
        ? 'Your own song is next.'
        : `You are ready for your ${gigNow()}.`,
    why: '',
  };
}
// a road from sign to sign, coloured as far as you have come. The next one is the main button, with its ring.
function drawSigns() {
  const {parts, k, just, lesson, chosen, job, gig, song} = now,
    show = toShow(),
    all = k === parts.length,
    last = parts[just], // you come from it: how it went says why the next one is open
    hands = (!all && parts[k].hands) || [],
    {
      head = last?.went
        ? last.went
        : lesson
          ? `Lesson ${lesson.t}`
          : job
            ? titleOf(byId(job.id))
            : forGig()
              ? k < parts.length - 1 && gigNameOf(gig)
              : song
                ? esc(titleOf(song))
                : chosen
                  ? ''
                  : `Warm up for your ${gigNow()}`,
      name,
      what,
      why,
    } = all ? overWords(now) : parts[k];
  box.querySelector('.today').innerHTML = parts
    .map(({sign, name, step, bit, again, won, done}, i) => {
      const state = done ? 'done' : i === k ? 'now' : '',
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
  go.innerHTML = ic(all ? 'ok' : 'play');
  go.setAttribute('aria-label', all ? 'Done' : `Start: ${name}`);
  const place = box.querySelector('.rp');
  place.className = hands.length ? 'rp hands' : 'rp';
  place.innerHTML = hands.length
    ? ''
    : tableau(job ? job.place : (gig ?? ROOM), [win.w, win.h * (win.up ? 0.4 : 0.36)], band(), {
        up: all,
      });
  hands.forEach(x => {
    fingering(place.appendChild(document.createElement('div')), x);
    if (x.name) place.lastChild.insertAdjacentHTML('beforeend', `<b>${x.name}</b>`);
  });
  // straight after a refresher, you can have it once more. A part of a tune asks that on its own page. The lesson before a booking can be left out
  const more = !!last && !last.taught && forGig() && k === parts.length - 1;
  past.dataset.w = more ? 'again' : 'skip';
  past.textContent = more ? 'Again' : job ? 'Full song' : show ? 'Play the gig' : 'Skip';
  past.hidden = more
    ? false
    : all ||
      (!!song && parts.length < 2) ||
      (!!chosen && !parts[k].bit && !parts[k].mix) ||
      (show && k === parts.length - 1);
  box.querySelector('.tell [data-w=hear]').hidden = all || !parts[k].hear;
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
    playPiece(hear, now.job ? hear.bpm / hear.q : tempo(hear), band(), e.target.closest('[data-w]'), box);
    return countDown();
  }
  hush();
  if (what === 'back') {
    hold();
    toChoice();
  } else if (what === 'again') {
    now.k = now.just;
    goOn();
  } else if (what === 'skip' && !toShow()) skip();
  else if (what === 'skip' || part) {
    now.k = part ? +part : now.parts.length - 1;
    goOn();
  } else if (what === 'go') goOn();
  else hold();
};

// the same next sign in the pause panel
$('pst').insertAdjacentHTML('afterend', `<button id="pnx">${ic('next')}<span>Skip</span></button>`);
$('pnx').onclick = () => {
  if (g.p.loop && g.laps.length) return finish(); // laps already played still count
  end();
  notDone();
  skip();
};

// ---------- a part comes to its end ----------
// how many laps of a scale one run has: the warm-up is over sooner
export const mostLaps = () => now?.parts[now.k]?.laps ?? 6;
const mixing = () => !!now?.parts[now.k]?.mix;
// how many rounds the band has to come in: those of the run, or of all the keys that take turns
export const rounds = () => (mixing() ? now.parts.filter(p => p.mix).length : mostLaps());
// Does the run end in your solo? When keys take turns, only the last one does.
export const soloLast = () => !mixing() || !!now.parts[now.k].solo;
// The band stays on from one key to the next: how far it is up its ladder.
export const keepRung = rung => {
  if (mixing()) now.rung = rung;
};
export const rungNow = () => (mixing() && now.rung) || 0;

// So many steady laps of this key, and how many it needs to grow. Rounds with another key between them add up, and two are enough.
export function steadyLaps(p, n) {
  if (!mixing()) return [n];
  now.steady ||= {};
  now.steady[p.of] = (now.steady[p.of] || 0) + n;
  return [now.steady[p.of], 2];
}

// How it went: ok of n notes were right, or laps. It counts either way, and then the page of the next one says so.
// grown: the key of these laps (finish.js).
export function went(ok, n, what = 'notes right', grown) {
  const part = now?.parts[now.k];
  if (!part) return;
  if (src === 'mic') what = what.replace(/right|clean/, 'heard'); // it can't hear wrong keys
  if (grown?.level > grown?.was) {
    (now.grew ||= []).push(part.name);
    part.went = `${part.name} grew. ${brings(grown.p, grown.level)}.`.replace(/\. ./, x => x.toUpperCase());
    return;
  }
  part.went = part.mix
    ? `${part.name}: ${ok ? 'a steady round' : 'not steady yet'}.`
    : `${part.name}: ${ok} of ${n} ${what}.`;
}
// The same for a part of a tune: it has a page of its own.
export function told(run, numbers) {
  const part = now?.parts[now.k];
  if (part?.taught) part.story = tale(run, numbers, {again: part.seen, comesBack: part.bit, mic: src === 'mic'});
}

// The part was played. True when it was not the step of the lesson: then it is only that piece that gets its stars.
export function counted(won) {
  if (!now) return false;
  const part = now.parts[now.k];
  part.done = true;
  part.learns?.();
  if (part.spot) return true;
  if (part.step) {
    part.won = won;
    return false;
  }
  for (const l of LESSONS) {
    const k = l.parts.indexOf(cur);
    if (k >= 0 && save.pd[l.id]?.[k]) earn(`${l.id}.${k}`, count(won));
  }
  if (choseIt()) {
    flow.pending = 'chosen'; // Next leads back to where you chose it
    buttons();
  }
  return true;
}
// In place of the result. False: no rehearsal is on.
export function partOver() {
  if (!now || choseIt()) return false;
  later();
  now.just = now.k;
  now.k = after(now.k);
  now.parts[now.just].story ? howItWent() : signs();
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
      if (parts[i]?.taught) return parts[i].go();
      stopTelling();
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
  const from = bars[0] + 1,
    to = bars.at(-1) + 1;
  parts.splice(next + 1, 0, {
    sign: 'tune',
    name: `${short(p)}, once more`,
    what: `Only ${from === to ? `bar ${from}` : `bars ${from} to ${to}`}, where it went wrong. The band waits for you.`,
    why: 'After something else in between, it stays with you longer.',
    again: true,
    spot: true,
    go() {
      putUp(p);
      md.slip = true;
      play();
    },
  });
}
export const onlySpot = () => !!now?.parts[now.k]?.spot;

// Left, or over. What was not played yet comes first the next time.
export function offRehearsal() {
  if (!now) return;
  now = null;
  hold();
  if (telling()) stopTelling();
  box.hidden = true;
  putUp(piece());
}
