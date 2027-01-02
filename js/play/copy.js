// Hear it, copy it, then read it: how a lesson shows its new thing, before its first step.
// The game plays a short bit (content/hear.js), you find it on the piano by ear, then the same notes stand on the staff and you read them.
// A wrong key never sends you back: what you played stays, and the game waits on the note you missed.
// Before all that a lesson may have an animation of its new thing (content/shows.js), with one line of words at a time. A tap or a key ends it, and the lamp shows it again.
// A lesson with an intro first says what it is about, in a few short steps: a line, its picture, and a key to press.
// Where some of these steps wait (after, in content/lessons.js), the first part of the tune comes right after the others. The rest of them, and the bit, come when that was played.
// The ear round (ear.js) uses the same screen for its tunes, without the staff.
// It looks like a run to the rest of the game: g is set, and g.copy takes the keys. A lost piano or a closed microphone ends it like any other run.

import {$, byKeys, calm, flow, g, save, seq, setG, src, store, to} from '../state.js';
import {LOUD, NN, chordOf, lacking, layout, loudAt, octaveOff, swung} from '../music.js';
import {chime, ctx, guitar, pluck, pno, vol} from '../sound.js';
import {bit} from '../content/hear.js';
import {lesson} from '../content/lessons.js';
import {ready, showOf} from '../content/shows.js';
import {tune} from '../content/tune.js';
import {ic, keysSvg, sitSvg} from '../draw/art.js';
import {ghost} from '../draw/ghost.js';
import {fingering} from '../draw/fingering.js';
import {oneLine, showPic} from '../draw/show.js';
import {aim, hearMic} from '../piano/mic.js';
import {onTurn} from '../screens/edges.js';
import {menu} from '../screens/menu.js';
import {awake, end, getReady, ticking} from './clock.js';
import {needed, notThat, pitch} from './hint.js';
import {now as on, wayOut} from './part.js';
import {lettersFor} from './progress.js';

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="copy" hidden role="dialog" aria-modal="true" aria-describedby="copysay" tabindex="-1"><button class="round" data-c="home" aria-label="Back">${ic('back')}</button>
  <div class="signs"><button data-c="ear" aria-label="Hear it again">${ic('ear')}</button><i data-c="hand">${ic('right')}</i><i data-c="page">${ic('page')}</i><div class="dots"></div></div>
  <p class="learn" id="copysay" role="status"></p><div class="pic"></div><div class="low"></div><p class="off" role="status"></p><button data-c="footless" hidden>I have no pedal</button><button class="round" data-c="watch" aria-label="See the new thing again">${ic('idea')}</button><button class="round" data-c="next" aria-label="Next">${ic('next')}</button></section>`,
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

// c: what is on the screen now. step: 'watch' the animation plays, 'show' it says what the lesson is about, 'ear' the game plays, 'hand' you play by ear, 'page' you read.
// tries: how many notes went wrong. miss: how often the note you are on did.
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
    all = unseen(l),
    steps = (l.intro || []).filter(s => (lead ? !s.after : all || s.after) && (!s.foot || byKeys())); // only a real keyboard sends its pedal
  open({
    label: l.card.big,
    learn: l.learn,
    show: showOf(l),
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
    if (!lead) return bring(p, {hand});
    hasBegun(l.id);
    leave();
    to.play();
  };
  const first = () => (steps.length ? tell(steps, 0) : c.hear());
  c.show && all ? watch(first) : first();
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
  c.run.copy = {key, foot, move, hearing: () => c?.step === 'ear'};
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
  if (c.wait || c.step === 'watch') return; // a step has just ended, and the next one comes in a moment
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
    else hand?.play();
    c.since = ctx.currentTime;
    c.open = src === 'mic' ? dieAway(0.1) : 0;
  });
}
// The microphone must not take the end of the animation for your playing: it opens after so many seconds, and not before the last note has died away.
const dieAway = secs => Math.max(ctx.currentTime + secs, c.rung || 0);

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
    .map((_, j) => `<i class="${j < k ? 'ok' : j === k ? 'now' : ''}"></i>`)
    .join('');
  c.intro = intro;
  c.wait = 0;
  show('show');
  const both = print && keys; // the page with the hand, side by side or one over the other, as in an animation
  low.innerHTML = (print && !keys) || sit ? lit : '';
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
  } else if (!print) pic.innerHTML = sit ? `<div class="hand sit">${sitSvg()}</div>` : lit;
  c.t0 = ctx.currentTime;
  const times = steps.map((_, j) => c.hand?.times[j] ?? 0.6);
  // under an arc each one sounds until the next
  c.rings = steps.map((m, j) => [times[j], m, print?.phr && j + 1 < steps.length ? times[j + 1] - times[j] : 0.6]);
  c.open = src === 'mic' ? dieAway(c.rings.at(-1)[0] + 1.2) : 0; // when the last one has died away
}
function told() {
  off.textContent = '';
  chime(c.run.p);
  box.querySelector('.dots .now').className = 'ok';
  later(0.6, further);
}
const further = () => (c.intro[c.run.i + 1] ? tell(c.intro, c.run.i + 1) : c.hear());

// ---------- the picture ----------
const button = (what, label, html) => {
  const b = box.querySelector(`[data-c=${what}]`);
  b.setAttribute('aria-label', label);
  b.innerHTML = html;
};
const show = step => {
  const watching = step === 'watch',
    first = watching || step === 'show';
  // as the screen was left, maybe by another lesson
  if (step !== box.dataset.step) {
    button('ear', first ? 'Start over' : 'Hear it again', ic(first ? 'again' : 'ear'));
    button('next', watching ? 'Skip the animation' : first ? 'Skip the intro' : 'Next', first ? 'Skip' : ic('next'));
    for (const e of [pic, low]) e.ariaHidden = first; // the line says it all
  }
  c.step = step;
  box.querySelector('[data-c=footless]').hidden = !waitsForFoot();
  off.textContent = '';
  box.dataset.step = step;
  words();
};
// what to do now, and what this lesson brings
const TODO = {ear: 'Listen.', hand: 'Your turn.', page: 'Now read it.'};
function words() {
  if (c.step === 'watch') return; // roll() has its words
  if (c.step === 'show') {
    const {say, without} = c.intro[c.run.i];
    return (learn.textContent = without && (c.footless || !byKeys()) ? without : say);
  }
  const o = Math.abs(c.shift || 0) / 12,
    far =
      o && `You are ${o > 1 ? o + ' octaves' : 'one octave'} too ${c.shift > 0 ? 'high' : 'low'}. That is fine here.`;
  learn.innerHTML = `<b>${TODO[c.step]}</b> ${far || c.learn || ''}`;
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
  c.times = byHand ? c.hand.times : c.ev.map(e => swung(c.p, e.p) * per);
  c.t0 -= c.times[from];
  const last = c.ev.length - 1;
  c.lens = c.ev.map((e, k) =>
    k < last && byHand ? c.times[k + 1] - c.times[k] : Math.max(byHand ? 0.9 : 0, Math.min(2, e.d * per)),
  );
  c.end = c.t0 + c.times[last] + c.lens[last];
  c.hand?.play();
}
// over the microphone the guitar only scratches, so there the piano plays the chord
function chord(ch, t) {
  if (src !== 'mic') return guitar(ch, t, 1.2);
  const {mid, bass} = chordOf(ch);
  for (const x of [0, mid, 7]) pno(48 + bass + x, t, 1.2, LOUD.mf);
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

// has the page a dot at event e? It has none at a note of a beat or more
const dotted = ({short}, e) =>
  e.d < 1 && !!short && (short === true || short.some(([a, b]) => e.p >= a - 0.01 && e.p <= b + 0.01));
function frame() {
  if (!c) return;
  if (g !== c.run) return shut(); // something else ended it: the piano is gone
  if (!ticking()) return requestAnimationFrame(frame);
  const now = ctx.currentTime;
  if (c.step === 'watch') roll(now);
  else if (c.wait && now > c.wait) c.then();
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
    if (src === 'mic' && !c.wait) mic(now);
  }
  requestAnimationFrame(frame);
}
// the clock is another one now, see clock.js
function move(by) {
  for (const k of ['t0', 'end', 'wait', 'since', 'open', 'rung']) if (c[k]) c[k] += by;
  c.at = c.at.map(t => t + by);
}
// The microphone hears the right note and never a wrong one, so a long silence counts as a wrong try.
function mic(now) {
  if (c.open && now > c.open) {
    c.open = 0;
    aim(c.run.i);
  }
  if (c.open) return;
  hearMic(c.step === 'show' ? told : right);
  if (c && !c.wait && c.step !== 'show' && now - c.since > 7) wrong();
}
const later = (s, then) => {
  c.wait = ctx.currentTime + s;
  c.then = () => {
    c.wait = 0;
    then();
  };
};

// ---------- you play ----------
function key(m) {
  if (c.step === 'watch') return c.over(); // any key ends it, and is not judged
  if (c.wait) return;
  if (c.step === 'show') {
    const {press, steps = [], foot} = c.intro[c.run.i];
    if (foot) return; // no key is wrong here
    if ((m - press) % 12 === 0) return told();
    if (steps.slice(0, steps.indexOf(press)).some(x => (m - x) % 12 === 0)) return; // on the way there, as the hand shows it
    c.t0 = ctx.currentTime;
    c.rings = [[0.3, press]]; // how the right one sounds
    astray(m, press);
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
  else if (c.miss > 1) keyboard();
}
const waitsForFoot = () => c.step === 'show' && !!c.intro[c.run.i].foot;
// the pedal went down (pedal.js)
function foot() {
  if (c.wait || !waitsForFoot()) return;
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
    return keyboard();
  }
  shake();
  if (c.miss > 1) {
    dropHand();
    keyboard();
  }
  if (src === 'mic') return later(0.7, () => listen(c.run.i)); // it was silence, so the rest of the bit again
  const e = c.ev[c.run.i];
  for (const n of e.n) (c.guitar ? pluck : pno)(n.m, ctx.currentTime + 0.3, 0.8, LOUD.mf); // how the missed note sounds
}
// after a tap on the ear: the bit once more, and yours again
function again() {
  if (c.step === 'watch') return watch(c.over);
  if (c.step === 'show') return tell(c.intro, 0);
  box.classList.remove('no');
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
  low.innerHTML = '';
  page();
  c.since = ctx.currentTime;
  c.open = src === 'mic' ? dieAway(0) : 0;
  if (src === 'mic') aim(0);
}

function shut() {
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
  if (!what) return c.step === 'watch' ? c.over() : undefined; // a tap anywhere ends it
  if (what === 'home') {
    if (c.home) return c.home();
    const to = wayOut();
    leave();
    return to();
  }
  if (what === 'watch') return seeAgain();
  if (what === 'footless') return noFoot();
  if (what === 'next' && c.step === 'watch') return c.over();
  if (what === 'next' && c.step === 'show') return c.hear();
  if (what === 'next') return c.step === 'page' ? c.after() : c.skip(c.p, c.tries);
  if (what === 'ear') again();
};
onTurn(() => {
  if (c?.step === 'watch') film();
  else if (c?.step === 'page') page();
  else if (c?.step === 'show' && c.intro[c.run.i].page) staff();
});
// Away in another app no frame runs, and back again all the notes missed would sound at once.
// An intro stays at its step, and says it anew.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !c) return;
  if (c.step === 'ear' || c.step === 'watch') again();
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
