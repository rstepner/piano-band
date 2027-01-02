// The pause panel and the controls while you play.

import {
  $,
  byKeys,
  cur,
  dreaming,
  flow,
  g,
  md,
  paused,
  save,
  seq,
  setCur,
  setG,
  setPaused,
  setSeq,
  src,
  store,
  to,
} from '../state.js';
import {duo} from '../music.js';
import {LESSONS, lesson} from '../content/lessons.js';
import {chasing, leaveChase} from '../chase/chase.js';
import {ctx} from '../sound.js';
import {piece, short} from '../content/pieces.js';
import {ic} from '../draw/art.js';
import {clearPage, draw, el, evs, feet, move, offTimes, pg} from '../draw/sheet.js';
import {hideKeys, say, show, tell} from '../draw/stage.js';
import {closeMic, useKeys} from '../piano/input.js';
import {micLevel} from '../piano/mic.js';
import {LIMIT, STEP} from '../play/ladder.js';
import {allNumbers, canFade, faded, forHand} from '../play/keys.js';
import {chosen, how, lineup, okey, pm, slipBars, tempo} from '../play/modes.js';
import {advance, frame, play, wentWrong} from '../play/run.js';
import {end, goOn, keepSlips, signOff, stopped} from '../play/clock.js';
import {countIn, roll} from '../play/lead.js';
import {resumeAt} from '../play/feel.js';
import {handSign, leave} from '../play/copy.js';
import {finish, notDone, onward} from '../play/finish.js';
import {handOf} from '../play/tale.js';
import {DREAMING} from '../play/dream.js';
import {offRehearsal, rehearse} from '../play/rehearsal.js';
import {seqShow} from '../play/sets.js';
import {notYet} from '../play/teach.js';
import {resting} from './cards.js';
import {band, bandOf} from '../draw/people.js';
import {choseIt, forBooking, rehearsing, wayName, wayOut} from '../play/part.js';

export function stop() {
  md.slip = false; // the next time is the whole tune
  if (g && (g.p.after || (g.p.loop && g.laps.length)) && ctx) {
    finish();
    offRehearsal();
    return closeMic();
  } // laps already played still count
  if (md.once) Object.assign(md, {hand: 'b', bpm: undefined, once: false}); // slower, or one hand, was for this run only
  const s = seq;
  setSeq(null);
  clearTimeout(flow.gapT);
  flow.gapT = 0;
  end();
  closeMic();
  if (s) {
    setCur(piece());
    draw(cur);
  }
  notDone();
  offRehearsal();
  show(Math.max(3, band())); // all who are in have their colours
  clearPage();
  move(0);
  say(short(cur));
}

// A tap while playing pauses: the clock stops, keys are ignored, and the controls drop in from the top.
// gone: the page went out of sight. Then a piano key goes on too; else you may want to try something on the piano first.
export let away = false;
let dropped = null; // the run whose keyboard was lost: it waits in the pause until there is one again
const adrift = () => !!g && dropped === g;
// what it says over the music. small: the line under it, if not the usual one
function sign(small) {
  if (adrift())
    small ||= src ? 'It is back. Press any key to go on.' : 'Connect it again, then press any key to go on.';
  else if (away) small = 'Press any piano key to go on';
  $('ptag').innerHTML = `${adrift() ? 'Keyboard lost' : 'Paused'}${small ? `<small>${small}</small>` : ''}`;
}
// Go on without a keyboard: look for one first, and only for a keyboard. In the tap itself, as the browser lets a page look for Bluetooth only then.
async function findKeys() {
  if (flow.busy) return; // it is looking already
  const run = g;
  await useKeys();
  if (g !== run || !paused) return;
  if (byKeys()) return pause(false);
  $('note').hidden = true; // one that does not answer says so there, and here it is said in the pause
  settings(false);
  sign('No keyboard found. Check the cable or Bluetooth.');
}
export function pause(on, gone = false) {
  if (on && !g && flow.gapT && !flow.busy) return play().then(() => pause(true)); // between two tunes of a set: go to the next one and stop there
  if (on === paused || (on && (!g || flow.busy))) return;
  if (!on && adrift() && !src) return findKeys();
  if (!on) dropped = null;
  setPaused(on);
  away = on && (gone || adrift());
  $('pause').hidden = !on;
  sign();
  if (on) {
    cancelAnimationFrame(flow.raf);
    signOff();
    if (ctx) ctx.suspend().catch(() => {});
    settings(false);
    $('pin').hidden = src !== 'mic'; // a keyboard that plays needs no words
    if (src === 'mic') $('pin').textContent = micLevel();
    $('psk').hidden = !!g.lead || notYet();
    $('pnx').hidden = !rehearsing() || choseIt();
    $('pst').innerHTML = dreaming()
      ? `${ic('skip')}<span>Skip test<small>You can find your level later, on your profile.</small></span>`
      : seq?.v !== undefined || forBooking()
        ? `${ic('leave')}<span>${seq?.booking || forBooking() ? 'Bookings' : 'Career'}</span>` // where wayOut() leads
        : rehearsing()
          ? `${ic('leave')}<span>${wayName()}</span>`
          : `${ic('leave')}<span>Home</span>`;
    keepSlips();
    side = g.p.side;
    few = faded(g.p);
    handSign(!seq);
    panel();
  } else {
    if (ctx) ctx.resume().catch(() => {});
    if (!g) return;
    if (side !== g.p.side || few !== faded(g.p)) {
      const p = side === g.p.side ? cur : forHand(g.p, side);
      end();
      setCur(p);
      draw(p);
      return play();
    }
    if (g.o.bpm && g.key !== okey(g.p)) {
      end();
      return play();
    } // another hand, other bars or another leader: from the top
    if (g.o.bpm) {
      const {bpm} = how(g.p);
      if (bpm !== g.eased) {
        g.o.bpm = bpm;
        g.eased = g.fits = 0;
      } // a band that goes slower for you stays so, unless you chose another speed just now
      g.tp = 60 / (g.o.bpm * g.p.q) / (g.rate || 1);
    }
    if (g.lead) countIn(resumeAt()); // your hands were on the screen: count in again from this bar
    flow.raf = requestAnimationFrame(frame);
  }
}
// The hand for a scale of one octave. Each hand has its own piece, so another one is loaded when the music goes on.
let side, few; // its finger numbers when you paused
// the choices for a tune, as they stand. They take effect when the music goes on.
function panel() {
  const p = g.p,
    o = how(p),
    on = !!o.bpm,
    shut = !!seq,
    set = (id, lit, off) => {
      $(id).setAttribute('aria-pressed', !!lit);
      $(id).disabled = shut || !!off;
    },
    hands = !!p.side && p.id !== p.of && !lesson(), // of one octave, and not the step of a lesson
    hand = hands ? side : o.hand,
    most = o.scale ? LIMIT[1] : p.bpm / p.q + 16;
  help();
  $('pwh').hidden = !o.song;
  $('psp').hidden = !on;
  $('ple').hidden = !on || !!o.slip;
  $('phd').hidden = !on || (!duo(p) && !hands);
  $('pfs').hidden = !canFade(p);
  $('pse').hidden = !on && $('psk').hidden && src !== 'mic'; // nothing to set
  if (!on) return;
  set('pl1', o.lead, src === 'mic');
  set('pl0', !o.lead);
  $('pcable').hidden = src !== 'mic'; // why the band can't lead
  $('psp').hidden = !o.lead;
  $('pb').textContent = o.bpm;
  $('pb0').disabled = shut || o.bpm - STEP < LIMIT[0];
  $('pb1').disabled = shut || o.bpm + STEP > most;
  set('phl', hand === 'l');
  set('phb', hand === 'b');
  set('phr', hand === 'r');
  if (canFade(p)) {
    set('pf0', faded(p));
    set('pf1', !faded(p));
  }
  set('pw', !o.slip);
  set('psl', o.slip, !slipBars(p, o.hand).length);
}
// the choices open over the music
const settings = open => {
  $('pm').hidden = !open;
  $('pse').setAttribute('aria-expanded', open);
  help();
};
// What makes a tune easier, on the first page of the pause. It is for this run only, and each button stands there only where it does something. The settings need the room.
const LESS = 0.15; // the share of the speed that a tap on Slower takes away, to tune
const goesAt = o => (o.bpm === g.eased ? g.o.bpm : o.bpm); // the speed at which the music goes on, also where the band went slower by itself
function help() {
  const o = how(g.p),
    one = duo(g.p) && o.hand !== 'b';
  $('phelp').hidden = !!seq || !o.song || !$('pm').hidden;
  if (seq || !o.song) return;
  $('pslow').hidden = !o.lead;
  $('pslow').disabled = goesAt(o) <= LIMIT[0];
  $('pslow').querySelector('small').textContent = `${5 * Math.round((20 * goesAt(o)) / g.o.bpm)}% speed`; // to the nearest 5, as a speed is a whole number
  $('pone').hidden = !duo(g.p);
  $('pone').innerHTML =
    `${ic(o.hand === 'l' ? 'left' : 'right')}<span>${one ? (o.hand === 'l' ? 'Left hand' : 'Right hand') : 'One hand'}</span>`;
  $('pone').setAttribute('aria-pressed', one);
  $('ptop').hidden = !duo(g.p) || o.hand === g.o.hand;
}
const ease = (id, f) =>
  ($(id).onclick = () => {
    if (!g || seq) return;
    f(how(g.p));
    md.once = true;
    panel();
  });
ease('pslow', o => (md.bpm = Math.max(LIMIT[0], Math.round(goesAt(o) - LESS * g.o.bpm))));
// the hand that slipped more, then the other one, then both
ease('pone', o => {
  const hands = handOf(g) === 'r' ? ['r', 'l', 'b'] : ['l', 'r', 'b'];
  md.hand = hands[(hands.indexOf(o.hand) + 1) % 3];
});
$('pse').onclick = () => settings($('pm').hidden);
const tap = (id, f) =>
  ($(id).onclick = () => {
    if (!g || seq) return;
    f(pm(g.p));
    store();
    panel();
  });
tap('pl1', m => delete m.me);
tap('pl0', m => (m.me = 1));
const speed = by => {
  chosen(g.p).bpm = (md.bpm ?? tempo(g.p)) + by;
  delete md.bpm;
};
tap('pb0', () => speed(-STEP));
tap('pb1', () => speed(STEP));
for (const h of ['l', 'b', 'r']) tap('ph' + h, () => (g.p.side ? (side = h) : (md.hand = h)));
tap('pf0', () => allNumbers(g.p, false));
tap('pf1', () => allNumbers(g.p, true));
tap('pw', () => (md.slip = false));
tap('psl', () => (md.slip = true));
$('phe').onclick = hear;
$('stage').onclick =
  $('lane').onclick =
  $('pz').onclick =
    () => {
      if (waking) waking = false;
      else if (g?.hear) g.hear();
      else pause(true);
    };
// the tap that wakes the sound does nothing else. If it stays asleep, the next one lets you out.
$('nap').onclick = () => {
  if (waking) {
    waking = false;
    goOn(true); // some phones only listen to the click
  } else if (chasing()) leaveChase();
  else if (g?.copy) {
    const to = wayOut();
    leave();
    to();
  } else pause(true);
};
$('on').onclick = () => {
  if (g && !paused && ctx.currentTime >= g.hush) onward();
};
$('pause').onclick = e => {
  if (e.target.id === 'pause') pause(false);
};
$('pgo').onclick = () => pause(false);

// leave: what was played still counts, a dream or gig left early changes nothing, and you land where you came from.
// The first time, before a right key in the dream, that is the hall with its two choices
$('pst').onclick = () => {
  const out = dreaming() && !save.ob ? () => to.ob(DREAMING) : wayOut();
  stop();
  $('res').hidden = true;
  out();
};
// out of the test, to the first lesson (offer.js)
export function firstLesson() {
  stop();
  save.ob = 1; // also when no key was right
  store();
  $('res').hidden = true;
  rehearse(LESSONS[0]);
}
$('offer').onclick = firstLesson;
$('psk').onclick = () => {
  pause(false);
  if (!g || paused) return; // paused: there is no keyboard to go on with
  el(g.i).setAttribute('class', 'ev skip');
  if (!g.miss) g.skips++; // it counts once, as a wrong note or as a skip
  wentWrong(g.i);
  g.flow = 0;
  say('Skipped', '');
  advance(g.i + 1, ctx.currentTime);
};
// from the top: a set starts again at its first piece
export function restart() {
  if (g && flow.busy) return; // it is looking for the keyboard, see findKeys()
  const s = seq;
  end(!!s);
  clearPage();
  move(0);
  if (s) fromFirst(s, true);
  else play();
}
function fromFirst(s, go) {
  setSeq(s);
  s.k = 0;
  s.res = [];
  s.in = [];
  s.joined = '';
  seqShow(go);
}
// The piano is gone. keys: it was a keyboard. A tune waits in the pause until it is back, and goes on from the same bar.
// A gig is one take. It waits at its first tune, so that Play starts the gig again and not some other piece.
to.pianoLost = (what, next, keys) => {
  if (resting()) return; // nothing is being played: it is only switched off
  if (keys && g && !seq && !g.copy && !g.hear && !g.teach) {
    dropped = g;
    g.hold = null; // no key is down any more
    g.got.clear();
    if (!paused) return pause(true, true);
    away = true;
    return sign();
  }
  tell(what, next, 'lost'); // before stop(), which may show a result: a message after it would take that down
  if (!g && !flow.gapT) return;
  const s = seq;
  stop();
  if (s) fromFirst(s);
};
// There is a keyboard again. The music does not go on by itself: your hands may still be at the cable.
to.pianoBack = () => {
  if (paused && adrift()) sign();
};
$('pre').onclick = restart;

// A call, Siri or a locked screen pauses the sound on a phone. Any tap wakes it, and does nothing else.
let waking = false,
  sleptAt = -1;
export function wake(tap) {
  const asleep = !paused && !!ctx && (stopped() || ctx.state !== 'running') && ctx.state !== 'closed';
  waking = asleep && !!tap && ctx.currentTime !== sleptAt; // only the first tap: if the sound stays asleep, the next one can still pause and leave
  if (!asleep) return;
  if (waking) sleptAt = ctx.currentTime;
  goOn(tap); // ticking() in play/clock.js sees when it does
}

// Hear it: the band and a piano play the tune. The run you paused is put aside and comes back, still paused.
function hear() {
  const held = g,
    cls = evs().map(e => e.getAttribute('class')),
    p = g.p,
    o = how(p),
    q = 60 / (o.bpm * p.q);
  if (!o.song || seq || flow.busy) return;
  setPaused(false);
  $('pause').hidden = true;
  ctx.resume().catch(() => {});
  setG({p, o, hear: hearEnd, held, cls, t: ctx.currentTime, ...lineup(p, o, true), tp: q, laps: [], n: bandOf(p)});
  clearPage();
  hideKeys();
  say('');
  show(g.n);
  const P = g.p0;
  roll(P, Math.floor(P), 0.3);
  flow.raf = requestAnimationFrame(frame);
}
function hearEnd() {
  const h = g;
  cancelAnimationFrame(flow.raf);
  setG(h.held);
  g.last += ctx.currentTime - h.t;
  const E = evs();
  h.cls.forEach((c, i) => E[i].setAttribute('class', c));
  feet();
  offTimes();
  document.body.classList.toggle('led', !!g.lead);
  show(g.n);
  move(pg(g.lead ? Math.max(0, g.v) : g.i));
  pause(true);
}
to.pause = pause;
