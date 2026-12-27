// The rehearsal: one of the three signs on the first screen, and where every lesson is learnt. One rehearsal is one lesson: the steps of it that are still to do, one after another.
// Before them comes a piece for the next member of the band, or a scale or the chords of a key you know. After them comes a tune you have not played for a while.
// When the set of the next gig is learnt, it keeps you in form: a key, tunes by ear, a fresh reading line, and a tune of that gig.
// Your own song is rehearsed here too, once in the style of each city.
// The short lesson before a booking has the same row of signs: the parts of its song, one after another, and then the whole song, which is the booking itself.
// Each part is a run like any other, and counts like any other. Only its result gives way to the row of signs.

import {$, cur, flow, g, save, store, today} from '../state.js';
import {er} from '../content/ear.js';
import {LESSONS} from '../content/lessons.js';
import {ALL, byId, kind, piece, short} from '../content/pieces.js';
import {POS, rl} from '../content/reading.js';
import {sections} from '../content/sections.js';
import {ROOM, VENUE} from '../content/venues.js';
import {KIC, ic, ringPic, starPic, tableau} from '../draw/art.js';
import {MEMBERS} from '../draw/people.js';
import {band} from '../draw/stage.js';
import {connect} from '../piano/input.js';
import {STARS, card, meet, pick} from '../screens/cards.js';
import {onTurn, win} from '../screens/edges.js';
import {front} from '../screens/front.js';
import {openBookings} from '../screens/bookings.js';
import {rouse} from '../sound.js';
import {perform} from './bookings.js';
import {copy, isNew} from './copy.js';
import {finish, notDone} from './finish.js';
import {offer} from './garage.js';
import {dueKey, levelFor} from './keys.js';
import {earn, lastDay, lastOpen, lessonNow, longestAgo, songNow, stepsDone} from './progress.js';
import {end, gapT, play, setGapT} from './run.js';
import {count} from './score.js';
import {putUp} from './sets.js';

const LAPS = 3, // of the scale or the chords: when all are steady, their key grows
  KNOWN = 3, // tunes you can play before old ones come back
  SHOWN = 2200, // ms that the signs stay
  LONGER = 4000; // before the first part of a song, and before the booking

// k: the part that is on, or comes next while the signs are up. ready: the piano is there, so the rehearsal has begun. just: the part played just now.
// Each part has its sign, a name for a screen reader, and go() to play it. done: it was played to its end.
// fresh(): its piece, when that is new every time. member: it can bring the next one. won: the stars of the step.
// job: the booking this is the lesson for.
let now = null;

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="warm" hidden><button class="round" data-w="home" aria-label="Home">${ic('home')}</button><div class="rp"></div><div class="today" role="status"></div><button class="round skip" data-w="skip" aria-label="Skip this part">${ic('next')}</button></section>`,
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
const step = (l, k) => {
  const p = l.parts[k];
  return {
    step: true,
    go: () => start(l, k),
    ...(!k && isNew(l) ? {sign: 'idea', name: l.card.big} : {sign: KIC[kind(p)], name: short(p)}),
  };
};
// any other piece. make(): the piece
const own = (sign, name, make, more) => ({
  sign,
  name,
  go() {
    flow.played = false;
    putUp(make());
    play();
  },
  ...more,
});
const fresh = (sign, name, gen) => own(sign, name, gen, {fresh: gen});
// a scale or the chords of a key you know, unless you played them today
function key() {
  const p = byId(dueKey()),
    played = ALL.some(x => x.of === p.of && lastDay(x.id) === today()); // with either hand
  return levelFor(p) && !played && own(KIC[kind(p)], short(p), () => p, {laps: LAPS});
}
const tune = p => own('tune', short(p), () => p);

function plan() {
  const l = lessonNow(),
    mine = songNow();
  if (!l && mine) return [key(), tune(byId(mine))].filter(Boolean);
  if (!l) {
    return [
      key(),
      lastOpen() && fresh('ear', 'Play it back', er(Math.min(save.rp ?? 0, POS.length - 1)).gen),
      fresh('read', 'Reading line', rl(POS.length - 1).gen), // as far as your reading has come
      tune(longestAgo(VENUE[lastOpen()].gig.map(byId))),
    ].filter(Boolean);
  }
  const next = offer(),
    done = stepsDone(l),
    known = ALL.filter(p => kind(p) === 'Tune' && save.fin[p.id]),
    old = longestAgo(known.filter(p => !l.parts.includes(p)));
  return [
    next && !l.parts.includes(next)
      ? own(MEMBERS[band()].icon, short(next), () => next, {member: true})
      : !l.parts.some(p => ['Scale', 'Chords'].includes(kind(p))) && key(),
    ...l.parts.map((_, k) => !done[k] && step(l, k)),
    known.length >= KNOWN && old && lastDay(old.id) !== today() && tune(old),
  ].filter(Boolean);
}

// the part to play after part k
const after = k => {
  const next = now.parts.findIndex((p, i) => i > k && !p.done);
  return next < 0 ? now.parts.length : next;
};
// Its picture was tapped, or the lock of a gig.
export function rehearse() {
  now = {parts: plan(), k: 0, just: -1, ready: false};
  begin();
}
// o: a booking from the list. First its song in parts, each at your own pace and then in time.
export function learnSong(o) {
  const parts = sections(byId(o.id)).map(p => own('tune', p.t, () => p, {step: true})),
    whole = {
      sign: 'coin',
      name: 'Full song',
      go() {
        now = null;
        perform(o);
      },
    };
  now = {parts: [...parts, whole], k: 0, just: -1, ready: false, job: o};
  begin();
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
export const between = () => !!now && (!now.ready || !box.hidden);
export const freshPiece = () => now?.parts[now.k]?.fresh?.();
// is this the piece for the next member of the band?
export const forMember = () => !!now?.parts[now.k]?.member;

// ---------- between two parts ----------
function signs() {
  drawSigns();
  box.hidden = false;
  clearTimeout(gapT);
  setGapT(setTimeout(soon, now.job && [0, now.parts.length - 1].includes(now.k) ? LONGER : SHOWN));
  meet();
}
// a road from sign to sign, coloured as far as you have come. The next one is the main button, with its ring.
function drawSigns() {
  const {parts, k, just, job} = now,
    home = box.querySelector('[data-w=home]'),
    to = box.querySelector('.skip');
  box.querySelector('.today').innerHTML = parts
    .map(({sign, name, step, won, done}, i) => {
      const state = done ? 'done' : i === k ? 'now' : '',
        stars = won ? STARS.map(([icon], j) => starPic(icon, '', won[j])).join('') : '';
      return (
        `<span class="${state}${step ? ' step' : ''}${i === just ? ' fresh' : ''}" ${job ? `role="button" data-p="${i}"` : 'role="img"'} aria-label="${name}${done ? ', done' : i === k ? ', next' : ''}${won ? `, ${count(won)} of 3 stars` : ''}">` +
        `${i === k ? ringPic([false]) : ''}<i class="${i === k ? 'go' : ''}">${ic(sign)}</i><b>${name}</b>${stars ? `<em>${stars}</em>` : ''}</span>`
      );
    })
    .join('');
  box.classList.toggle('over', k === parts.length);
  box.classList.toggle('many', parts.length > 5); // held upright they are smaller then
  if (k === parts.length)
    box
      .querySelector('.today')
      .insertAdjacentHTML('beforeend', `<span class="now">${ringPic([true])}<i class="go">${ic('ok')}</i></span>`);
  box.querySelector('.rp').innerHTML = tableau(job ? job.place : ROOM, [win.w, win.h * 0.51], band(), {
    up: k === parts.length,
  });
  box.classList.toggle('job', !!job); // each part says its name
  home.innerHTML = ic(job ? 'back' : 'home');
  home.setAttribute('aria-label', job ? 'Bookings' : 'Home');
  to.setAttribute('aria-label', job ? 'Straight to the full song' : 'Skip this part');
  to.hidden = k === parts.length - (job ? 1 : 0);
}
onTurn(() => now && !box.hidden && drawSigns());
// a new member on the stage, or a phone put away: the music waits
function soon() {
  if ($('scene').hidden && $('way').hidden && !document.hidden) return goOn();
  setGapT(setTimeout(soon, 500));
}
export function goOn() {
  if (!now.ready) return begin();
  clearTimeout(gapT);
  setGapT(0);
  box.hidden = true;
  const part = now.parts[now.k];
  part ? part.go() : front();
}
function skip() {
  now.k = after(now.k);
  now.just = -1;
  now.k < now.parts.length ? signs() : front();
}
box.onclick = e => {
  const what = e.target.closest('[data-w]')?.dataset.w,
    part = e.target.closest('[data-p]')?.dataset.p; // of a song: play this one, again or already
  if (what === 'home') now.job ? openBookings() : front();
  else if (what === 'skip' && !now.job) skip();
  else if (what === 'skip' || part) {
    now.k = part ? +part : now.parts.length - 1;
    goOn();
  } else goOn();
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

// The part was played. True when it was not the step of the lesson: then it is only that piece that gets its stars.
export function counted(won) {
  if (!now) return false;
  const part = now.parts[now.k];
  part.done = true;
  if (part.step) {
    part.won = won;
    return false;
  }
  for (const l of LESSONS) {
    const k = l.parts.indexOf(cur);
    if (k >= 0 && save.pd[l.id]?.[k]) earn(`${l.id}.${k}`, count(won));
  }
  return true;
}
// In place of the result. False: no rehearsal is on.
export function partOver() {
  if (!now) return false;
  now.just = now.k;
  now.k = after(now.k);
  signs();
  return true;
}

// Left, or over. What was not played yet comes first the next time.
export function offRehearsal() {
  if (!now) return;
  now = null;
  clearTimeout(gapT);
  setGapT(0);
  box.hidden = true;
  putUp(piece());
}
