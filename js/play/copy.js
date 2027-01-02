// Hear it, copy it, then read it: how a lesson shows its new thing, before its first step.
// The game plays a short bit (content/hear.js), you find it on the piano by ear, then the same notes stand on the staff and you read them.
// In the first lessons a hand shows the keys while you listen. After those it is there when you are stuck, and when you read.
// A wrong key never sends you back: what you played stays, and the game waits on the note you missed.
// Before all that a lesson may have an animation of its new thing (content/shows.js), with one line of words at a time. A tap or a key ends it, and the lamp shows it again.
// Then a new lesson plays its tune with your band, while you look at the page. A tap or a key ends that too.
// A lesson with an intro first says what it is about, in a few short steps: a line, its picture, and a key to press.
// Some of these steps are felt before they are read: keys in time with the drummer, a key held while you count, a rhythm to play back.
// Where some of these steps wait (after, in content/lessons.js), the first part of the tune comes right after the others. The rest of them, and the bit, come when that was played.
// The ear round (ear.js) uses the same screen for its tunes, without the staff, and so does the one where you find the chord under a bar (fits.js).
// It looks like a run to the rest of the game: g is set, and g.copy takes the keys. A lost piano or a closed microphone ends it like any other run.

import {$, byKeys, calm, flow, footless, g, save, seq, setG, src, store, to} from '../state.js';
import {LOUD, NN, barFrom, chordOf, lacking, layout, loudAt, octaveOff, span, swung, top} from '../music.js';
import {chime, ctx, guitar, hat, kick, pluck, pno, ringOn, snare, soloist, struckAt, vol} from '../sound.js';
import {bit} from '../content/hear.js';
import {LESSONS, lesson, stepsOf} from '../content/lessons.js';
import {short} from '../content/pieces.js';
import {ready, showOf} from '../content/shows.js';
import {tune} from '../content/tune.js';
import {footSvg, ic, keysSvg, sitSvg} from '../draw/art.js';
import {sheet} from '../draw/engrave.js';
import {ghost} from '../draw/ghost.js';
import {fingering} from '../draw/fingering.js';
import {bandOf} from '../draw/people.js';
import {oneLine, showPic} from '../draw/show.js';
import {aim, hearMic} from '../piano/mic.js';
import {onTurn} from '../screens/edges.js';
import {menu} from '../screens/menu.js';
import {awake, end, getReady, ticking} from './clock.js';
import {needed, notThat, pitch} from './hint.js';
import {allowed, heardLate} from './lead.js';
import {now as on, wayOut} from './part.js';
import {footDown} from './pedal.js';
import {canPick, lettersFor} from './progress.js';
import {LONGER} from './score.js';
import {EVEN} from './tale.js';
import {hush, playPiece, ringing} from './tape.js';

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="copy" hidden role="dialog" aria-modal="true" aria-describedby="copysay" tabindex="-1"><button class="round" data-c="home" aria-label="Back">${ic('back')}</button>
  <div class="signs"><button data-c="ear" aria-label="Hear it again">${ic('ear')}</button><i data-c="hand">${ic('right')}</i><i data-c="page">${ic('page')}</i><div class="dots"></div></div>
  <p class="learn" id="copysay" role="status"></p><div class="pic"></div><div class="low"></div><p class="off" role="status"></p><button data-c="footless" hidden>I have no pedal</button><div class="which" hidden><button data-c="first">The first</button><button data-c="second">The second</button></div><button class="round" data-c="watch" aria-label="See the new thing again">${ic('idea')}</button><button class="round" data-c="next" aria-label="Next">${ic('next')}</button></section>`,
);
const box = $('copy'),
  pic = box.querySelector('.pic'),
  low = box.querySelector('.low'),
  learn = box.querySelector('.learn'),
  off = box.querySelector('.off'); // a wrong key in the intro: what it was, and where to go

const heard = new Set(); // the lessons shown to the end since the page was opened: leaving their first step and coming back does not show it again
// By its first step, which shows its new thing. Later ones may be done before it: skipped to, or played when they were in another lesson (renumber.js).
export const isNew = l => !save.pd[l.id]?.[0] && !heard.has(l.id);
const begun = new Set(); // the lessons whose start led into the first part of their tune: what is left is the rest of the intro and the bit
export const hasBegun = id => begun.add(id);
// its animation is still to come as well
export const unseen = l => isNew(l) && !begun.has(l.id);

// what Play starts: this, for a lesson that is new, or the step on the page
export const begin = () => {
  if (seq) return to.play(); // a set that waits for a piano goes on as it was
  const part = on?.parts[on.k];
  if (part?.leads) return part.go(); // the first part of a tune, which the start of its lesson leads into
  return lesson() && !flow.part && isNew(lesson()) ? copy(lesson()) : to.play();
};

const SHOWN = 2; // so many lessons, from the first, show the hand in the step by ear. To tune by playing

// c: what is on the screen now. step: 'watch' the animation plays, 'whole' the tune of the lesson does, 'show' it says what the lesson is about, 'ear' the game plays, 'hand' you play by ear, 'page' you read.
// tries: how many notes went wrong. miss: how often the note you are on did.
// alone: you find the bit without the hand. late: that hand, when the bit has one, for when you are stuck or read.
// What it is used for says what comes next: copied(p, tries, at) when you have played it back, skip(p, tries) after a tap on the arrow, after() when you have read it.
let c = null;

// lead: the first part of its tune is on the page, and only the steps before that come now
export async function copy(l, lead) {
  if (g || flow.busy) return;
  flow.busy = true;
  menu(false);
  try {
    if (!(await getReady())) return;
  } finally {
    flow.busy = false;
  }
  const {p, hand} = bit(l),
    alone = LESSONS.indexOf(l) >= SHOWN,
    all = unseen(l),
    steps = (l.intro || []).filter(
      s => (lead ? !s.after : all || s.after) && (!s.foot || s.foot === 'hear' || byKeys()),
    ); // only a real keyboard sends its pedal, and the ear needs none
  open({
    label: l.card.big,
    learn: l.learn,
    show: showOf(l),
    alone,
    late: alone && hand,
    copied: read,
    skip: read,
    // on to the first step of the lesson
    after() {
      heard.add(l.id);
      leave();
      to.play();
    },
  });
  c.run.p = p; // whoever ends a run looks at its piece, also during the intro
  // what comes after the intro
  c.hear = () => {
    if (!lead) return bring(p, {hand: !alone && hand});
    hasBegun(l.id);
    leave();
    to.play();
  };
  const first = () => (steps.length ? tell(steps, 0) : c.hear());
  c.tune = all && tuneFor(l);
  const start = c.tune ? () => whole(first) : first;
  c.show && all ? watch(start) : start();
}
// The animation of lesson l once more, from the page before one of its steps (rehearsal.js). after(): it is over.
export function rewatch(l, after) {
  if (g || flow.busy) return;
  open({label: l.card.big, show: showOf(l)});
  const over = () => {
    leave();
    after();
  };
  c.home = over;
  watch(over);
  c.run.p = c.film.p;
}
// the screen, before there is anything on it
export function open(use) {
  c = {...use, run: {o: {}, laps: [], bad: new Set()}};
  c.run.copy = {key, up, foot, move, hearing: () => c?.step === 'ear' || !!c?.sung || listening()};
  setG(c.run);
  vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
  awake();
  box.querySelector('[data-c=watch]').hidden = !c.show;
  box.setAttribute('aria-label', c.label);
  box.hidden = false;
  box.focus(); // Tab goes on from here, and a screen reader begins to read
  requestAnimationFrame(frame);
}
// A bit to play back, ready for beat 0 like the one of bit(). hand: the picture of its fingers. plays: how often it is heard before it is your turn.
// dots: one for each bit of a round, with what came of it
export function bring(p, {hand, plays = 1, dots = []}) {
  Object.assign(c, {p, ev: p.ev, tries: 0, miss: 0, plays, strum: c.guitar, got: new Set(), at: []});
  dropHand(); // a skipped intro leaves the one of its step
  Object.assign(c.run, {p, ev: p.ev, i: 0});
  box.classList.remove('no');
  box.classList.toggle('by-ear', !!dots.length);
  box.querySelector('.dots').innerHTML = dots.map(x => `<i class="${x}"></i>`).join('');
  low.innerHTML = pills();
  if (hand) {
    pic.innerHTML = '<div class="hand"></div>';
    c.hand = fingering(pic.firstChild, {...hand, loop: true});
  } else {
    c.step = 'ear';
    keyboard();
  }
  listen();
}

// ---------- the animation ----------
// Plays c.show from its start. then(): what comes after it, also after a skip.
function watch(then) {
  dropHand();
  c.wait = 0;
  box.classList.remove('no');
  low.innerHTML = '';
  c.film = ready(c.show);
  c.over = then;
  c.shown = -1;
  show('watch');
  film();
  c.t0 = ctx.currentTime;
  c.next = 0;
  roll(c.t0); // its first words at once
}
function film() {
  pic.innerHTML = '<div class="film"></div>';
  c.pic = showPic(pic.firstChild, c.film, lettersFor(c.film.p) === 'on');
  c.pic.at(calm ? c.film.secs : 0); // asked for less motion: its last picture, and the sound
}
function roll(now) {
  const {notes, when, say, secs, p} = c.film,
    t = now - c.t0;
  for (let n; (n = notes[c.next]) && when(n.from) <= t + 0.02; c.next++) {
    const lasts = when(n.rings) - when(n.from);
    pno(n.m, now, lasts, loudAt(p, n.from) * (n.left && p.right ? 0.8 : 1), n.brief ? 0.15 : undefined);
    c.rung = Math.max(c.rung || 0, now + Math.min(3, lasts) + 0.4);
  }
  const k = calm ? 0 : say.findLastIndex(([b]) => !b || when(b) <= t);
  if (k !== c.shown) {
    c.shown = k;
    learn.textContent = calm ? say.map(x => x[1]).join(' ') : say[k][1];
  }
  if (!calm) c.pic.at(t);
  if (t >= secs) c.over();
}
// Once more, at any time. What was on the screen comes back as it was, with what you had played.
function seeAgain() {
  if (c.wait || playing()) return; // a step has just ended, and the next one comes in a moment
  const {step, hand} = c,
    art = [...pic.childNodes],
    under = [...low.childNodes];
  c.hand = null; // it stays as it is, out of sight
  hand?.stop();
  watch(() => {
    if (step === 'show') return tell(c.intro, c.run.i);
    pic.replaceChildren(...art);
    low.replaceChildren(...under);
    c.hand = hand;
    c.step = step;
    if (step === 'ear') return again();
    show(step);
    if (step === 'page') page();
    hand?.play();
    c.since = ctx.currentTime;
    c.open = src === 'mic' ? dieAway(0.1) : 0;
  });
}
// The microphone must not take the end of the animation for your playing: it opens after so many seconds, and not before the last note has died away.
const dieAway = secs => Math.max(ctx.currentTime + secs, c.rung || 0);

// ---------- the whole tune ----------
const LONG = 30, // seconds of it at most, to tune by playing
  EPS = 1e-6;
// The tune of lesson l, and the beat where it stops: a bar line, after so many bars as the lesson says (whole), or the last one in time.
// None where you still pick the tune, as that page has its own ear, nor one that leaves bars to you.
function tuneFor(l) {
  const p = stepsOf(l).find(p => p.parts);
  if (!p || p.jam || p.calls || canPick(l)) return null;
  const last = p.ev.at(-1),
    end = last.p + last.d,
    bar = b => Math.min(end, barFrom(p, b)),
    secs = x => (span(p, Math.min(0, p.ev[0].p), x) * 60) / p.bpm;
  let b = 1;
  while (b < (l.whole || Infinity) && bar(b) < end - EPS && secs(bar(b + 1)) <= LONG) b++;
  return {p, to: bar(b)};
}
// Plays c.tune from its start, at the printed speed. then(): what comes after it, also after a skip.
function whole(then) {
  const {p, to} = c.tune;
  hush();
  c.wait = 0;
  low.innerHTML = '';
  c.over = () => {
    hush();
    c.rung = Math.max(c.rung || 0, ringing());
    then();
  };
  show('whole');
  lines();
  playPiece(p, p.bpm / p.q, bandOf(p), null, box, to, () => c.over());
}
// its music, as many lines as fit
function lines() {
  pic.innerHTML = '<div class="page"></div>';
  const {p} = c.tune,
    paper = pic.firstChild,
    [width, height] = [paper.clientWidth, paper.clientHeight],
    {svg, rows, K} = sheet(p, {width, height, names: lettersFor(p) === 'on', many: true});
  paper.innerHTML = `<svg viewBox="0 0 ${width} ${height}">${svg}</svg>`;
  paper
    .querySelectorAll('.sys')
    .forEach((s, L) => (L < K ? s.setAttribute('transform', `translate(0 ${rows[L].y})`) : s.remove()));
}

// ---------- what the lesson is about ----------
// Step k of an intro (content/lessons.js). The key sounds once, or all that lead to it, and then it waits for you as long as you like.
function tell(intro, k) {
  const {press, look = [], keys, left, page: print, sit, foot} = intro[k],
    steps = foot ? [] : (!calm && intro[k].steps) || [press], // a hand that stands still shows only the key you press
    lit = foot ? '' : `<div class="keys">${keysSvg([press], Object.fromEntries(look.map(m => [m, ' '])))}</div>`;
  dropHand();
  off.textContent = '';
  // only the steps up to this one, so that the microphone does not listen for the next
  Object.assign(c.run, {i: k, ev: intro.slice(0, k + 1).map(b => ({n: [{m: b.press}], d: 1}))});
  box.classList.remove('no');
  box.querySelector('.dots').innerHTML = intro
    .map((s, j) => (leftOut(s) ? '' : `<i class="${j < k ? 'ok' : j === k ? 'now' : ''}"></i>`))
    .join('');
  c.intro = intro;
  c.wait = 0;
  show('show');
  const both = print && keys; // the page with the hand, side by side or one over the other, as in an animation
  c.live = feels(intro[k]);
  low.innerHTML = ((print && !keys) || sit ? lit : '') + (c.live && foot !== 'hear' ? row() : '');
  if (both)
    pic.innerHTML =
      '<div class="film"><div class="sheet-music"><div class="page"></div></div><div class="board"></div></div>';
  else if (keys) pic.innerHTML = '<div class="hand"></div>';
  if (print) {
    c.p = tune({bar: 4, h: '', dyn: [], ...print});
    c.p.h = c.p.h.split(' ');
    layout(c.p);
    c.ev = c.p.ev;
    for (const n of c.ev.flatMap(e => e.n)) n.lh ??= n.m < 60; // below middle C it is the left hand, on its own staff
    both ? staff() : paper();
  }
  if (keys) {
    c.hand = fingering(pic.querySelector('.hand, .board'), {
      keys,
      hand: left ? 'left' : 'right',
      steps: steps.map(m => [m]),
      loop: true,
    });
    c.hand.play();
  } else if (foot === 'hear') chordKeys(0);
  else if (foot) shoe(foot === 'beat' || footDown());
  else if (!print) pic.innerHTML = sit ? `<div class="hand sit">${sitSvg()}</div>` : lit;
  c.t0 = ctx.currentTime;
  const times = steps.map((_, j) => c.hand?.times[j] ?? 0.6);
  // under an arc each one sounds until the next
  c.rings = steps.map((m, j) => [times[j], m, print?.phr && j + 1 < steps.length ? times[j + 1] - times[j] : 0.6]);
  c.drums = src === 'mic' && intro[k].echo ? given(intro[k]) : [];
  if (c.drums.length) c.rings[0][0] += BAR * beatOf(intro[k]); // the key comes after them
  c.open = src === 'mic' ? dieAway((c.rings.at(-1)?.[0] ?? 0) + 1.2) : 0; // when the last one has died away
  if (c.live?.hold)
    c.rings[0][2] = c.live.hold * c.live.per; // as long as you are to hold it
  else if (c.live) c.rings = []; // the drummer begins
}
const READ = 2.5; // seconds for a line after the right key. To tune by playing
// line: what there is to say about the key, in place of the words of the step
function told(line) {
  c.live = null;
  off.textContent = '';
  if (line) {
    box.querySelectorAll('.stray').forEach(k => k.classList.remove('stray'));
    learn.textContent = line;
  }
  chime(c.run.p);
  box.querySelector('.dots .now').className = 'ok';
  later(line ? READ : 0.6, further);
}
// Another C than the one asked for. A small keyboard may be set to another octave, so it is not called wrong.
const elsewhere = (m, want) => {
  const name = NN[pitch(want)],
    far = Math.abs(m - want) > 12 ? `a few ${name}s` : `one ${name}`;
  return `That is a ${name} too. On a full piano, middle ${name} is ${far} further ${m < want ? 'right' : 'left'}.`;
};
const further = () => {
  const k = c.intro.findIndex((s, j) => j > c.run.i && !leftOut(s));
  k < 0 ? c.hear() : tell(c.intro, k);
};
// the foot with the drummer, for who has no pedal
const leftOut = s => s.foot === 'beat' && (c.footless || footless());

// ---------- a step that you feel ----------
// pulse, hold and echo of a step (content/lessons.js). The microphone hears no key come up, and when one went down only roughly: there such a step ends like any other.
const BPM = 70, // where the step names no speed
  ON = 0.2, // of a beat: a press so near to the drum is with it
  ECHO = 0.25, // and one so near to the rhythm is right
  AHEAD = 0.05, // of a beat: the drum is asked for so long before it sounds
  OPEN = 0.3, // of a beat: your keys are on so long before your turn
  SOON = 0.2, // of a beat: a key may come up so long before the count is over
  TRIES = 3, // short ones, and then a held note goes on all the same
  BAR = 4;
const felt = s => !!(s.pulse || s.hold || s.echo);
const beatOf = s => 60 / (s.bpm || BPM); // seconds
// per: seconds a beat. t0: when the first beat comes, or when the key went down that you hold (m). beat, next: the beat and the note of the rhythm that sound next. got: your presses. tries: how often it went wrong
const feels = s => {
  if (s.foot) return s.foot === true ? null : footwork(s.foot);
  return src !== 'mic' && felt(s)
    ? {
        ...s,
        per: beatOf(s),
        k: 0,
        t0: ctx.currentTime + 0.6,
        beat: 0,
        next: 0,
        got: [],
        tries: 0,
        on: s.echo && starts(s),
      }
    : null;
};
// the beats on which the notes of bar k of an echo sound. In swing the note between two beats comes later than it is written
const starts = ({echo, swing}, k = 0) => {
  let at = 0;
  return echo[k].split(' ').map(d => swung({swing}, (at += +d) - d));
};
// Your bar of a swung echo: is the first note of each pair so much longer than the second?
function longShort({echo, k, got}) {
  const printed = starts({echo}, k);
  return printed.every((p, j) => {
    if (p % 1 || printed[j + 1] !== p + 0.5) return true;
    return got[j + 1] - got[j] >= LONGER * ((got[j + 2] ?? BAR) - got[j + 1]);
  });
}
// By microphone the drums alone give a rhythm, before it opens: a bar that is not the plain first one. When each of them sounds, {t, low}, in seconds.
function given(s) {
  const per = beatOf(s),
    at = low => x => ({t: 0.6 + x * per, low}),
    bar = starts(s, Math.min(1, s.echo.length - 1));
  return [...bar.map(at(true)), ...[0, 1, 2, 3].map(at(false))].sort((a, b) => a.t - b.t);
}
// under the picture: a dot for each press, as far apart as they sound, or a bar that fills. Over it the count, or whose turn it is.
function row() {
  const {pulse, hold, echo, foot, on} = c.live,
    far = (x, j) => +((on[j + 1] ?? BAR) - x).toFixed(3),
    dots = pulse || foot ? Array(pulse || LIFTS).fill(1) : echo && on.map(far);
  return `<div class="felt"><b></b><div${hold ? ' class="fill"' : ''}>${hold ? '<i></i>' : dots.map(d => `<i style="--d:${d}"></i>`).join('')}</div></div>`;
}
const dot = (k, cls) => low.querySelectorAll('.felt i')[k]?.classList.add(cls);
const over = text => {
  const b = low.querySelector('.felt b');
  if (b.textContent !== text) b.textContent = text;
};
const beatsIn = t => (t - c.live.t0) / c.live.per;
// the drummer plays a rhythm for you to play back
const listening = () =>
  c?.step === 'show' && (c.live?.foot === 'hear' || (!!c.live?.echo && beatsIn(ctx.currentTime) < BAR - OPEN));
// once a frame
function feel(now) {
  if (c.live.foot) return c.live.foot === 'beat' ? drumFoot(now) : compare(now);
  const L = c.live,
    x = beatsIn(now),
    at = beat => Math.max(now, L.t0 + beat * L.per);
  if (L.hold) {
    if (L.m === undefined) return;
    filled(x);
    return x >= L.hold ? told() : undefined;
  }
  if (L.echo && x >= 2 * BAR - AHEAD) return turnOver();
  for (; x >= L.beat - AHEAD; L.beat++) {
    if (L.pulse) kick(at(L.beat));
    hat(at(L.beat), 0.25);
  }
  if (!L.echo) return;
  for (; x >= L.on[L.next] - AHEAD; L.next++) {
    const t = at(L.on[L.next]);
    kick(t);
    pno(L.press, t, 0.4 * L.per, LOUD.mf);
    dot(L.next, 'on');
  }
  if (listening()) return over(L.tries ? 'Once more. Listen.' : 'Listen.');
  if (!L.yours) low.querySelectorAll('.felt i').forEach(i => i.classList.remove('on'));
  L.yours = true;
  over('Your turn.');
}
// how far the held key has come, in beats. Asked for less motion, only the count changes.
function filled(x) {
  const {hold} = c.live;
  over(x < 0 ? '' : '' + Math.min(hold, 1 + Math.floor(x)));
  if (!calm) low.querySelector('.fill i').style.width = `${100 * Math.max(0, Math.min(1, x / hold))}%`;
}
// Your bar is over. A wrong one comes once more, and then the next one. Where you played nothing it comes again for as long as you like.
// In swing the pairs have to be long and short as well.
function turnOver() {
  const L = c.live,
    all = L.got.length === L.on.length,
    flat = all && !!L.swing && !longShort(L),
    ok = all && !flat && L.got.every((x, j) => Math.abs(x - L.on[j]) <= ECHO);
  if (L.swing) off.textContent = flat && !L.tries ? EVEN : '';
  if (ok || (L.got.length && L.tries)) {
    L.k++;
    L.tries = 0;
  } else if (L.got.length) L.tries++;
  if (!L.echo[L.k]) return told();
  Object.assign(L, {t0: L.t0 + 2 * BAR * L.per, beat: 0, next: 0, got: [], yours: false, on: starts(L, L.k)});
  low.innerHTML = row();
}
const behind = () => heardLate() + allowed(save.lag?.[src] || 0); // a speaker or a piano without wires is late, and you are not
// the right key went down, at time t
function press(m, t) {
  const L = c.live,
    x = beatsIn(t - behind());
  off.textContent = '';
  box.querySelectorAll('.stray').forEach(k => k.classList.remove('stray'));
  if (L.hold) {
    if (L.m !== undefined) return;
    c.rings = [];
    Object.assign(L, {m, t0: t});
  } else if (L.pulse) {
    const k = Math.round(x);
    if (k < 0 || Math.abs(x - k) > ON || k === L.got.at(-1)) return; // one dot for a beat
    dot(L.got.length, 'ok');
    if (L.got.push(k) === L.pulse) told();
  } else {
    const k = L.got.push(x - BAR) - 1;
    if (Math.abs(L.got[k] - L.on[k]) <= ECHO) dot(k, 'ok');
  }
}
// a key came up (input.js)
function up(m) {
  const L = c?.step === 'show' && !c.wait && c.live;
  if (!L || !L.hold || L.m !== m) return;
  if (beatsIn(ctx.currentTime) >= L.hold - SOON) return told();
  L.m = undefined;
  filled(-1);
  if (++L.tries === TRIES) return told();
  off.textContent = `Hold it a little longer. Count ${Array.from({length: L.hold}, (_, k) => k + 1).join(', ')}.`;
}

// ---------- the foot alone ----------
// Two steps of the lesson on the pedal, at 60 beats a minute: one for the ear, and one with the drummer.
const LIFTS = 4, // so many bars with the foot in time, and it goes on
  BARS = 8, // and after so many it goes on all the same
  NEAR = 0.25, // seconds: the foot comes up so near to beat 1. To tune by playing
  CHANGE = [
    [48, 52, 55],
    [43, 50, 55],
  ], // the two chords, two beats each
  AGAIN = 5; // beats from the start of the first line to the start of the second
// t0: when beat 1 comes. beat: the half beat of the drums that sounds next. got: the bars that were in time. next: the chord that sounds next, of four. clean: which of the two lines is, 0 or 1
const footwork = foot => ({
  foot,
  t0: ctx.currentTime + 0.6,
  beat: 0,
  next: 0,
  got: [],
  clean: Math.random() < 0.5 ? 0 : 1,
});
// the picture of the foot, drawn anew only when it moves
function shoe(down) {
  if (c.down === down && pic.querySelector('.shoe')) return;
  c.down = down;
  pic.innerHTML = `<div class="hand shoe">${footSvg(down)}</div>`;
}
// the keys of both chords, with those of chord k lit
function chordKeys(k) {
  const all = Object.fromEntries(CHANGE.flat().map(m => [m, ' ']));
  pic.innerHTML = `<div class="keys">${keysSvg(CHANGE[k], all)}</div>`;
}
// The drummer plays, and the picture shows when the foot moves.
function drumFoot(now) {
  const L = c.live,
    x = now - L.t0;
  if (x >= BARS * BAR - AHEAD) return told();
  for (; x >= L.beat / 2 - AHEAD; L.beat++) {
    const t = Math.max(now, L.t0 + L.beat / 2),
      at = (L.beat / 2) % BAR;
    if (!at) kick(t);
    if (at === 2) snare(t);
    hat(t, at % 1 ? 0.12 : 0.25);
  }
  if (x < 0) return;
  const at = x % BAR;
  shoe(at >= 0.5);
  over(at >= 0.5 && at < 1 ? 'and' : '' + (1 + Math.floor(at)));
}
// The pedal moved, at time t: up around beat 1 and down again before beat 2 is a dot, one for a bar.
function lift(down, t) {
  const L = c.live,
    x = t - behind() - L.t0;
  if (!down) return (L.up = x);
  if (L.up === undefined) return;
  const bar = Math.round(L.up / BAR);
  if (bar < 0 || Math.abs(L.up - bar * BAR) > NEAR || x >= bar * BAR + 1 || bar === L.got.at(-1)) return;
  dot(L.got.length, 'ok');
  if (L.got.push(bar) === LIFTS) told();
}
// The two lines, one after the other. named: you picked the muddy one, so they come once more with their names and the foot.
const which = k =>
  box.querySelectorAll('.which button').forEach((b, j) => {
    b.classList.toggle('on', j === k);
    b.classList.remove('ok');
  });
const pickable = on => box.querySelectorAll('.which button').forEach(b => (b.disabled = !on));
function compare(now) {
  const L = c.live,
    x = now - L.t0,
    start = k => (k >> 1) * AGAIN + (k % 2) * 2;
  if (L.asked) return;
  for (; L.next < 4 && x >= start(L.next) - AHEAD; L.next++) {
    const line = L.next >> 1,
      late = L.next % 2,
      t = Math.max(now, L.t0 + start(L.next)),
      len = late || line === L.clean ? 2 : 4; // the muddy one keeps its first chord through the second
    for (const m of CHANGE[late]) ringOn(m, t, len, LOUD.mf);
    c.rung = Math.max(c.rung || 0, t + len + 0.4);
    which(line);
    if (L.named) learn.innerHTML = `<b>${line === L.clean ? 'Clean' : 'Muddy'}</b>`;
    else chordKeys(late);
  }
  if (L.named && L.next) {
    const line = (L.next - 1) >> 1,
      at = x - line * AGAIN;
    shoe(line !== L.clean || at < 2 - AHEAD || at >= 2.5); // up with the new chord, and down just after
  }
  if (x < AGAIN + 4.3) return;
  which(-1);
  if (L.named) return passed(0.6);
  L.asked = true;
  pickable(true);
}
// you picked line k
function picked(k) {
  const L = c.step === 'show' && !c.wait && c.live;
  if (!L?.asked) return;
  if (k === L.clean) {
    box.querySelectorAll('.which button')[k].classList.add('ok');
    learn.textContent = 'Yes. Lifting the foot wipes the old notes away.';
    chime(c.run.p);
    return passed(3);
  }
  pickable(false);
  Object.assign(L, {named: true, asked: false, next: 0, t0: ctx.currentTime + 0.6});
}
// on, after so many seconds
function passed(secs) {
  c.live = null;
  pickable(false);
  box.querySelector('.dots .now').className = 'ok';
  later(secs, further);
}

// ---------- the picture ----------
// the animation or the whole tune: any key and any tap ends it
const playing = () => c.step === 'watch' || c.step === 'whole';
const button = (what, label, html) => {
  const b = box.querySelector(`[data-c=${what}]`);
  b.setAttribute('aria-label', label);
  b.innerHTML = html;
};
const show = step => {
  const watching = step === 'watch',
    first = watching || step === 'whole' || step === 'show';
  // as the screen was left, maybe by another lesson
  if (step !== box.dataset.step) {
    button('ear', first ? 'Start over' : 'Hear it again', ic(first ? 'again' : 'ear'));
    const skip = {watch: 'Skip the animation', whole: 'Skip the tune', show: 'Skip the intro'};
    const word = {watch: 'Skip animation', whole: 'Skip tune', show: 'Skip intro'};
    button('next', skip[step] || 'Next', word[step] || ic('next'));
    for (const e of [pic, low]) e.ariaHidden = first; // the line says it all
  }
  c.step = step;
  box.querySelector('[data-c=footless]').hidden = !waitsForFoot();
  box.querySelector('.which').hidden = step !== 'show' || c.intro[c.run.i].foot !== 'hear';
  which(-1);
  pickable(false);
  off.textContent = '';
  box.dataset.step = step;
  words();
};
// what to do now, and what this lesson brings
const TODO = {
  ear: 'Listen.',
  hand: 'Your turn.',
  alone: 'Play back what you heard. It starts on the marked key.',
  page: 'Now read it.',
};
function words() {
  if (c.step === 'watch') return; // roll() has its words
  if (c.step === 'whole') return (learn.textContent = `This is what you will play: ${short(c.tune.p)}. Just listen.`);
  if (c.step === 'show') {
    const s = c.intro[c.run.i],
      {say, without} = s;
    return (learn.textContent = without && (felt(s) ? src === 'mic' : c.footless || !byKeys()) ? without : say);
  }
  const o = Math.abs(c.shift || 0) / 12,
    far =
      o && `You are ${o > 1 ? o + ' octaves' : 'one octave'} too ${c.shift > 0 ? 'high' : 'low'}. That is fine here.`;
  learn.innerHTML = `<b>${TODO[c.step === 'hand' && c.alone ? 'alone' : c.step]}</b> ${far || c.learn || ''}`;
}
// One bar for each note, as long as the note. A chord is a pile of them.
function pills() {
  const least = Math.min(...c.ev.map(e => e.d)),
    all = c.ev.reduce((a, e) => a + e.d, 0);
  return `<div class="pills" style="--all:${all / least};--n:${c.ev.length}">${c.ev
    .map(e => `<span style="--b:${e.d / least}">${'<i></i>'.repeat(e.n.length)}</span>`)
    .join('')}</div>`;
}
const pill = (k, cls, on = true) => low.querySelectorAll('.pills span')[k]?.classList.toggle(cls, on);
const clear = () => low.querySelectorAll('.pills span').forEach(s => (s.className = ''));

// The keyboard. At first it shows only where to start: the lowest note of each hand. After a second miss on a note it lights the keys of the bit, the ones to play now in teal.
function keyboard() {
  const lost = c.miss > 1,
    ev = c.ev[c.run.i],
    lab = {};
  for (const e of lost ? c.ev : [c.ev[0]])
    for (const n of e.n) if (lost || n === e.n.find(o => o.l === n.l)) lab[n.m] = e.fingers[n.m] || '•';
  const want = lost ? lacking(c.p, ev, m => c.got.has(m)).map(n => n.m) : [],
    art = `<div class="keys">${keysSvg(want, lab)}</div>`;
  if (c.step !== 'page') pic.innerHTML = art;
  else low.innerHTML = lost ? art : '';
}
// The same notes on the staff.
function page() {
  paper();
  c.ev.forEach((_, k) => mark(k, k < c.run.i ? 'hit' : k === c.run.i ? 'now' : ''));
}
function paper() {
  pic.innerHTML = '<div class="page"></div>';
  staff();
}
const staff = () => (c.sheet = oneLine(pic.querySelector('.page'), c.p, lettersFor(c.p) === 'on'));
const mark = (k, cls) => pic.querySelectorAll(`.ev[data-i="${k}"]`).forEach(e => e.setAttribute('class', 'ev ' + cls));

// ---------- the game plays ----------
// With the hand on the screen the notes come when its fingers go down, else at the speed of the piece.
// A note with a dot sounds for half of its length, so that you hear what you will read.
// from: the event it starts at. What was played before it stays.
function listen(from = 0) {
  const per = 60 / c.p.bpm,
    byHand = c.hand && !calm;
  show('ear');
  if (!from) restart();
  c.wait = 0;
  c.next = from;
  c.t0 = ctx.currentTime + (byHand ? 0 : 0.6);
  if (c.strum) {
    // the chord of the key first
    chord(c.p.h[0], c.t0);
    c.strum = false;
    c.t0 += 2 * per;
  }
  // a late hand begins at event from, and the first sound waits until its finger is down
  c.times = byHand ? [...Array(from).fill(0), ...c.hand.times] : c.ev.map(e => swung(c.p, e.p) * per);
  if (!byHand || !c.late) c.t0 -= c.times[from];
  const last = c.ev.length - 1;
  c.lens = c.ev.map((e, k) =>
    k < last && byHand ? c.times[k + 1] - c.times[k] : Math.max(byHand ? 0.9 : 0, Math.min(2, e.d * per)),
  );
  c.end = c.t0 + c.times[last] + c.lens[last];
  c.hand?.play();
}
// over the microphone the guitar only scratches, so there the piano plays the chord
function chord(ch, t, len = 1.2) {
  if (src !== 'mic') return guitar(ch, t, len);
  const {mid, bass} = chordOf(ch);
  for (const x of [0, mid, 7]) pno(48 + bass + x, t, len, LOUD.mf);
}
function restart() {
  c.run.i = c.miss = 0;
  c.at = [];
  c.got.clear();
  c.shift = null;
  clear();
}
// your turn. Over the microphone the last note has to die away first.
function yours() {
  show('hand');
  c.ev.forEach((_, k) => pill(k, 'on', false));
  c.since = ctx.currentTime;
  c.open = src === 'mic' ? dieAway(0.4) : 0;
}

// ---------- a bar and its chord ----------
// The step of fits.js, which has the words and the picture and judges the keys: c.played(m, t) gets each one, and c.idle(now) comes once a frame while it is your turn. Its sign is the one for listening, or the one for playing.
const chords = (sign, say) => {
  show(sign);
  c.step = 'chords';
  line(say);
};
export const line = say => (learn.textContent = say);
// The soloist plays bar p, over chord ch when there is one. Your keys are off until then(), which comes when it is over. dots: as in bring()
export function sing(p, {ch, art, dots, say}, then) {
  Object.assign(c, {p, ev: p.ev, ch, wait: 0, next: 0, t0: ctx.currentTime + 0.6, sung: then});
  Object.assign(c.run, {p, ev: p.ev, i: 0});
  box.classList.add('by-ear');
  box.querySelector('.dots').innerHTML = dots.map(x => `<i class="${x}"></i>`).join('');
  pic.innerHTML = art;
  low.innerHTML = pills();
  chords('ear', say);
}
// your turn. ev: the keys that the microphone listens for, one for each event
export function askChord({ev, art, say}) {
  Object.assign(c.run, {ev, i: 0});
  pic.innerHTML = art;
  clear();
  chords('hand', say);
  c.open = src === 'mic' ? dieAway(0.4) : 0;
}
function sings(now) {
  const per = 60 / c.p.bpm,
    all = c.p.bar * per;
  for (; c.next < c.ev.length && now >= c.t0 + c.ev[c.next].p * per - 0.02; c.next++) {
    const e = c.ev[c.next],
      [{m}] = e.n;
    if (!c.next && c.ch) chord(c.ch, now, all);
    src === 'mic' ? pno(m, now, e.d * per, LOUD.mf) : soloist(m, now, e.d * per, 0.5); // the microphone is not open yet
    pill(c.next - 1, 'on', false);
    pill(c.next, 'on');
  }
  if (now < c.t0 + all + 0.3) return;
  const then = c.sung;
  c.sung = null;
  c.rung = Math.max(c.rung || 0, now + 0.4);
  then();
}

// has the page a dot at event e? It has none at a note of a beat or more
const dotted = ({short}, e) =>
  e.d < 1 && !!short && (short === true || short.some(([a, b]) => e.p >= a - 0.01 && e.p <= b + 0.01));
function frame() {
  if (!c) return;
  if (g !== c.run) return shut(); // something else ended it: the piano is gone
  if (!ticking()) return requestAnimationFrame(frame);
  if (c.step === 'whole') return requestAnimationFrame(frame); // the tape plays it (tape.js)
  const now = ctx.currentTime;
  if (c.step === 'watch') roll(now);
  else if (c.wait && now > c.wait) c.then();
  else if (c.sung) sings(now);
  else if (c.step === 'ear') {
    for (; c.next < c.ev.length && now >= c.t0 + c.times[c.next] - 0.02; c.next++) {
      const e = c.ev[c.next],
        dot = dotted(c.p, e);
      for (const n of e.n)
        if (c.guitar) pluck(n.m, now, c.lens[c.next]);
        else {
          const len = Math.min(c.lens[c.next], (n.len / e.d) * c.lens[c.next]);
          pno(n.m, now, dot ? len / 2 : len, loudAt(c.p, e.p), dot ? 0.15 : undefined);
        }
      pill(c.next - 1, 'on', false);
      pill(c.next, 'on');
    }
    if (now > c.end) --c.plays > 0 ? listen() : yours();
  } else {
    while (c.step === 'show' && c.rings[0]?.[0] <= now - c.t0) {
      const [, m, len = 0.6] = c.rings.shift();
      pno(m, now, len, LOUD.mf);
    }
    while (c.step === 'show' && c.drums[0]?.t <= now - c.t0) c.drums.shift().low ? kick(now) : hat(now, 0.25);
    if (c.step === 'show' && c.live) feel(now);
    else if (src === 'mic' && !c.wait) mic(now);
    else if (c.step === 'chords' && !c.wait) c.idle(now);
  }
  requestAnimationFrame(frame);
}
// the clock is another one now, see clock.js
function move(by) {
  for (const k of ['t0', 'end', 'wait', 'since', 'open', 'rung']) if (c[k]) c[k] += by;
  if (c.live) c.live.t0 += by;
  c.at = c.at?.map(t => t + by);
  if (c.step === 'whole') again(); // the tape goes by the old clock
}
// The microphone hears the right note and never a wrong one, so a long silence counts as a wrong try.
function mic(now) {
  if (c.open && now > c.open) {
    c.open = 0;
    aim(c.run.i);
  }
  if (c.open) return;
  if (c.step === 'chords') return hearMic(k => c.played(top(c.run.ev[k]).m, now));
  hearMic(c.step === 'show' ? () => told() : right); // it does not know the octave for sure
  if (c && !c.wait && c.step !== 'show' && now - c.since > 7) wrong();
}
export const later = (s, then) => {
  c.wait = ctx.currentTime + s;
  c.then = () => {
    c.wait = 0;
    then();
  };
};

// ---------- you play ----------
function key(m, ts) {
  if (playing()) return c.over(); // any key ends it, and is not judged
  if (c.wait) return;
  if (c.step === 'chords') return c.played(m, struckAt(ts));
  if (c.step === 'show') {
    const {press: want, steps = [], foot, spot} = c.intro[c.run.i];
    if (foot) return; // no key is wrong here
    if ((m - want) % 12 === 0) return c.live ? press(m, struckAt(ts)) : told(spot && m !== want && elsewhere(m, want));
    if (steps.slice(0, steps.indexOf(want)).some(x => (m - x) % 12 === 0)) return; // on the way there, as the hand shows it
    c.t0 = ctx.currentTime;
    c.rings = c.live && !c.live.hold ? [] : [[0.3, want]]; // how the right one sounds, but not across the drum
    astray(m, want);
    return shake();
  }
  const e = c.ev[c.run.i],
    printed = e.n.some(n => n.m === m) && !e.n.some(n => n.m === m - c.shift), // just what is asked for, whatever came before
    off = printed ? 0 : (c.shift ?? octaveOff(e, m) ?? 0),
    x = m - off,
    ok = e.n.some(n => n.m === x);
  if (!ok) {
    const before = c.ev[c.run.i - 1];
    return before?.n.some(n => n.m === x) ? undefined : wrong(x);
  }
  if (c.shift !== off) {
    c.shift = off; // a keyboard set to another octave, or your own place on it, is fine
    words();
  }
  c.got.add(x);
  if (!lacking(c.p, e, m => c.got.has(m)).length) right(c.run.i);
  else if (c.miss > 1 && !c.hand) keyboard();
}
const waitsForFoot = () => c.step === 'show' && c.intro[c.run.i].foot === true;
// the pedal went down or came up, at time t (pedal.js)
function foot(down, t) {
  if (waitsForFoot()) shoe(down);
  else if (c.step === 'show' && c.live?.foot === 'beat') return lift(down, t);
  if (!down || c.wait || !waitsForFoot()) return;
  c.footless = false;
  told();
}
// or there is none: on without it
function noFoot() {
  if (c.wait) return;
  c.footless = true;
  save.footless = 1;
  store();
  further();
}
// The key you pressed turns pink on the picture, when it is there, and a line says what it was and which way to go. In the words of the drills.
function astray(m, press) {
  const {keys, page} = c.intro[c.run.i],
    printed = page && c.ev.flatMap(e => e.n).find(n => n.m === press); // B flat is not A sharp
  box.querySelectorAll('.stray').forEach(k => k.classList.remove('stray'));
  box.querySelectorAll(`[data-m="${m}"]`).forEach(k => k.classList.add('stray'));
  off.innerHTML = `<b>${notThat(m)}. Further ${m < press ? 'right' : 'left'}.</b> ${needed(printed ? printed.s : NN[pitch(press)], true, keys?.[press])}`;
}
// event k is played (the microphone may have missed the one before it)
function right(k) {
  if (c.hand) {
    dropHand(); // it has shown the way
    keyboard();
  }
  c.at[k] = ctx.currentTime;
  for (let j = c.run.i; j <= k; j++) c.step === 'page' ? mark(j, 'hit') : pill(j, 'ok');
  c.run.i = k + 1;
  c.got.clear();
  c.since = ctx.currentTime;
  const lost = c.miss > 1;
  c.miss = 0;
  box.classList.remove('no');
  if (c.run.i === c.ev.length) {
    c.run.i--; // the keys still coming in are for no note
    chime(c.run.p);
    return later(0.9, () => (c.step === 'page' ? c.after() : c.copied(c.p, c.tries, c.at)));
  }
  if (c.step === 'page') mark(c.run.i, 'now');
  if (lost || c.step === 'page') keyboard();
  if (src === 'mic') aim(c.run.i);
}
const dropHand = () => {
  c.hand?.stop();
  c.hand = null;
};
// The late hand over the keyboard: once, from the note you are on, and then it stays on its key. By microphone it goes with the notes, in listen().
function stuck() {
  pic.innerHTML = '<div class="hand"></div>';
  c.hand = fingering(pic.firstChild, {...c.late, steps: c.late.steps.slice(c.run.i)});
  if (src !== 'mic') c.hand.play();
}
function shake() {
  box.classList.remove('no');
  void box.offsetWidth;
  box.classList.add('no');
}
// x: the key, which the microphone does not know
function wrong(x) {
  if (!c.miss++) c.tries++;
  c.since = ctx.currentTime;
  if (c.step === 'page') {
    if (x !== undefined) ghost(pic.querySelector('svg'), c.sheet, c.p, c.run.i, x);
    // reading: stay on the note. It shakes, turns pink, and then the keyboard shows it.
    mark(c.run.i, 'now');
    void pic.offsetWidth;
    mark(c.run.i, 'now no' + (c.miss > 1 ? ' help' : ''));
    if (c.miss > 1) dropHand(); // the keys take its place
    return c.hand ? undefined : keyboard();
  }
  shake();
  if (c.miss > 1) {
    dropHand();
    c.late ? stuck() : keyboard();
  }
  // it was silence, so the rest of the bit again
  if (src === 'mic')
    return later(0.7, () => {
      const {miss} = c;
      listen(c.run.i);
      if (c.late) c.miss = miss; // from the first note listen() starts over, and the hand would never come
    });
  const e = c.ev[c.run.i];
  for (const n of e.n) (c.guitar ? pluck : pno)(n.m, ctx.currentTime + 0.3, 0.8, LOUD.mf); // how the missed note sounds
}
// after a tap on the ear: the bit once more, and yours again
function again() {
  if (c.step === 'watch') return watch(c.over);
  if (c.step === 'whole') return whole(c.over);
  if (c.step === 'show') return tell(c.intro, 0);
  if (c.step === 'chords') return c.again();
  box.classList.remove('no');
  if (c.late) dropHand();
  if (c.step === 'page') low.innerHTML = pills();
  listen();
  if (!c.hand) keyboard();
}
function read() {
  dropHand();
  c.wait = c.tries = c.miss = c.run.i = 0;
  c.got.clear();
  box.classList.remove('no');
  show('page');
  low.innerHTML = c.late ? '<div class="hand"></div>' : '';
  page();
  if (c.late) {
    c.hand = fingering(low.firstChild, {...c.late, loop: true});
    c.hand.play();
  }
  c.since = ctx.currentTime;
  c.open = src === 'mic' ? dieAway(0) : 0;
  if (src === 'mic') aim(0);
}

function shut() {
  hush();
  c = null;
  box.hidden = true;
  box.classList.remove('no');
  pic.innerHTML = low.innerHTML = off.innerHTML = '';
}
export function leave() {
  shut();
  end();
}
box.onclick = e => {
  const what = e.target.closest('[data-c]')?.dataset.c;
  if (!c) return;
  if (!what) return playing() ? c.over() : undefined; // a tap anywhere ends it
  if (what === 'home') {
    if (c.home) return c.home();
    const to = wayOut();
    leave();
    return to();
  }
  if (what === 'watch') return seeAgain();
  if (what === 'footless') return noFoot();
  if (what === 'first' || what === 'second') return picked(what === 'first' ? 0 : 1);
  if (what === 'next' && playing()) return c.over();
  if (what === 'next' && c.step === 'show') return c.hear();
  if (what === 'next') return c.step === 'page' ? c.after() : c.skip(c.p, c.tries);
  if (what === 'ear') again();
};
onTurn(() => {
  if (c?.step === 'watch') film();
  else if (c?.step === 'whole') lines();
  else if (c?.step === 'page') page();
  else if (c?.step === 'show' && c.intro[c.run.i].page) staff();
});
// Away in another app no frame runs, and back again all the notes missed would sound at once.
// An intro stays at its step, and says it anew.
document.addEventListener('visibilitychange', () => {
  if (!c) return;
  if (document.hidden) return c.step === 'whole' ? hush() : undefined; // no frame is needed for the tape
  if (c.step === 'ear' || c.sung || playing()) again();
  else if (c.step === 'show') tell(c.intro, c.run.i);
});

// ---------- the hand again, from the pause panel ----------
const handFor = l => (l ? bit(l).hand : null);
$('pfi').onclick = () => {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div id="fingers" role="dialog" aria-label="The hand"><div></div><button class="round" aria-label="Close">${ic('close')}</button></div>`,
  );
  const o = $('fingers');
  o.onclick = () => o.remove();
  fingering(o.firstChild, {...handFor(lesson()), loop: true}).play();
};
// the pause panel has a sign for it when the lesson brings a new hand
export const handSign = on => ($('pfi').hidden = !on || !handFor(lesson()));
