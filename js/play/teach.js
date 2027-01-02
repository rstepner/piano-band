// How a part of a tune is taught (content/sections.js), without a tap, so that your hands can stay on the keys. All of it on a strip over the music:
//   watch  the hand plays the part, and you hear it
//   turn   your first note starts it, or it starts by itself after a few seconds
//   own    at your own pace: the hand shows the next finger, and waits for you
// The hand steps back as you get further on the road (handFor() in progress.js): first it is gone at your own pace, and later in all three. It comes when you wait or miss, and with a tap.
// Then the part goes by in time with the band (speedUp() in finish.js). There the strip is gone, and you read. How it went is on the page between two parts (rehearsal.js).
// The first three are in the run: g.teach holds them. It has a clock of its own, so that a pause or a sleeping sound engine only stops it.

import {$, calm, g, src} from '../state.js';
import {octaveOff, span, swung} from '../music.js';
import {ctx, pno} from '../sound.js';
import {plays} from '../content/fingers.js';
import {esc, ic} from '../draw/art.js';
import {follow} from '../draw/fingering.js';
import {clearPage, draw, el, mark, redraw} from '../draw/sheet.js';
import {say} from '../draw/stage.js';
import {onTurn} from '../screens/edges.js';
import {ownPace} from './lead.js';
import {forBooking, wasWeak} from './part.js';
import {handFor} from './progress.js';

const WAIT = 5; // seconds until it goes on by itself
const MISSES = 2, // on one note, and the hand comes
  STUCK = 4; // or so many seconds after the note was due
const LONG = 8, // seconds: watching a part of a booking takes about this long, but never faster than printed or slower than
  SLOWEST = 0.6, // of the printed speed
  READY = 1.2; // seconds to see where the hand is

$('stage').insertAdjacentHTML(
  'beforeend',
  `<div id="teach" hidden><div class="words" role="status"></div><div class="pic"></div><div class="acts"><button class="go" data-t="go"></button><button data-t="more"></button></div><button data-t="hand" hidden></button></div>`,
);
const box = $('teach'),
  pic = box.querySelector('.pic'),
  go = box.querySelector('.go'),
  more = box.querySelector('[data-t=more]'),
  call = box.querySelector('[data-t=hand]');
let acts = {}; // what the buttons do now

// The page of the music is lower while the strip is there: draw() in sheet.js asks for the class.
function open(step, words, {icon, label, start, second} = {}) {
  box.dataset.step = step;
  box.hidden = false;
  document.body.classList.add('teach');
  box.querySelector('.words').innerHTML = words;
  go.hidden = !start;
  go.innerHTML = icon ? ic(icon) : '';
  go.setAttribute('aria-label', label || '');
  more.hidden = !second;
  more.textContent = second?.[0] || '';
  acts = {go: start, more: second?.[1]};
}
export function shutStrip() {
  if (box.hidden) return;
  box.hidden = true;
  pic.innerHTML = '';
  acts = {};
  document.body.classList.remove('teach');
}
box.onclick = e => {
  const act = acts[e.target.closest('[data-t]')?.dataset.t];
  if (!act) return; // the stage under it pauses
  e.stopPropagation();
  act();
};
const heading = (icon, small, text, more = '') =>
  `<small>${ic(icon)}${small}</small><h2>${esc(g.p.part)}</h2><p>${esc(text)}</p>${more}`;
export const ringOf = share =>
  `<svg class="wait" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="43" pathLength="1" style="${share}"/></svg>`;

// ---------- in the run ----------
// keys do not count yet
export const notYet = () => !!g?.teach && g.teach.step !== 'own';

// known: you saw it a moment ago, so it is your turn at once
export function teach(known) {
  const {p, ev} = g,
    printed = 60 / p.bpm,
    from = swung(p, ev[0].p),
    beats = swung(p, ev.at(-1).p) + ev.at(-1).d - from,
    per = p.taught ? g.tp : Math.max(printed, Math.min(printed / SLOWEST, LONG / beats)), // in a lesson you hear it as you will play it
    when = ev.map(e => READY + (swung(p, e.p) - from) * per);
  // help: how much of the hand there is. All of it where the hands join, for the song of a booking, and when the part was weak
  // asked: you tapped for it. came: the round in which it came by itself. at, idle: the note you are on, and how long it has been due
  const help = p.joins || p.one === '1' || forBooking() || wasWeak() ? 'all' : handFor();
  g.teach = {step: '', t: 0, seen: ctx.currentTime, when, per, k: -1};
  Object.assign(g.teach, {help, asked: false, came: -1, at: -1, idle: 0});
  open('watch', '');
  draw(p);
  known ? turn() : watch();
}
// a hand, or both, each beside the other
function drawHands() {
  const {ev, p, teach} = g;
  pic.className = 'pic';
  pic.innerHTML = '';
  teach.hands = [true, false].flatMap(lh => {
    const steps = plays(p, lh).flatMap(({i, n, f}) => {
      const at = ev.findIndex(e => e.k === i && e.n.includes(n[0]));
      return at < 0 ? [] : [{at, notes: n.map(x => x.m), len: n[0].len, f}];
    });
    if (!steps.length) return [];
    const host = pic.appendChild(document.createElement('div')),
      known = steps.every(s => s.f?.every(Boolean)),
      when = steps.map(s => teach.when[s.at]),
      hand = follow(host.appendChild(document.createElement('div')), {
        hand: lh ? 'left' : 'right',
        steps: steps.map(s => s.notes),
        fingers: known ? steps.map(s => s.f) : null,
        when,
      });
    const last = ev[steps.at(-1).at],
      end = when.at(-1) + span(p, last.p, last.p + (steps.at(-1).len ?? last.d)) * teach.per; // its last key comes up
    return [{...hand, when, known, end, at: steps.map(s => s.at), show: hand.at, t: 0}];
  });
}
const place = (h, t, quiet) => h.show((h.t = t), (h.quiet = quiet), away());
// Is the hand away now? Never by microphone, which can't hear a wrong key, nor where the fingers are not known: there the keys are the only help.
function away() {
  const {help, step, asked, came, hands} = g.teach;
  if (help === 'all' || asked || src === 'mic' || !hands.every(h => h.known)) return false;
  return step === 'own' ? came !== g.sec?.times : help === 'none';
}
// the strip with the hand or without it, as it is now
function showHands() {
  const {hands, step} = g.teach,
    off = away();
  pic.classList.toggle('alone', off);
  call.hidden = !off;
  call.textContent = `Show the hand${hands.length > 1 ? 's' : ''}`;
  acts.hand = off && askHand;
  if (step === 'own') box.querySelector('.words p').textContent = ownLine();
  hands.forEach(h => place(h, h.t, h.quiet));
}
function askHand() {
  g.teach.asked = true;
  showHands();
}
function ownLine() {
  const {hands} = g.teach,
    two = hands.length > 1;
  if (away()) return `Read the next note. The hand${two ? 's come' : ' comes'} when you wait.`;
  if (!hands.every(h => h.known)) return 'The keys show the next note.';
  return `The hand${two ? 's show' : ' shows'} the next finger.`;
}
// At your own pace: does the hand come now? It stays for this round, and the next one begins without it.
function stuck(dt) {
  const {teach} = g,
    e = g.ev[g.i - 1]; // it has its full time first
  if (away()) {
    teach.idle = teach.at !== g.i || ctx.currentTime < Math.max(g.last, g.hush) ? 0 : teach.idle + dt;
    teach.at = g.i;
    if (g.miss >= MISSES || teach.idle > STUCK + (e ? e.sp * g.per : 0)) teach.came = g.sec.times;
  }
  if (away() === call.hidden) showHands();
}

function watch() {
  const {teach, p} = g;
  Object.assign(teach, {step: 'watch', t: 0, k: -1});
  open('watch', heading('ear', 'Watch and listen', (!(p.chart && src === 'mic') && p.why) || 'This is how it goes.'), {
    second: ['Skip', turn],
  });
  say(`Watch and listen: ${p.part}`);
  drawHands();
  teach.hands.forEach(h => place(h, 0));
  showHands();
}
function turn() {
  const {teach, p} = g;
  clearPage();
  g.i = 0;
  mark();
  Object.assign(teach, {step: 'turn', t: 0});
  open(
    'turn',
    heading(
      'right',
      'Your turn',
      src === 'mic' ? 'It starts by itself.' : 'Play the first note. Or wait, and it starts by itself.',
    ),
    {
      icon: 'play',
      label: `Start: ${p.part}`,
      start: () => own(),
      second: ['Watch again', watch],
    },
  );
  go.insertAdjacentHTML('beforeend', ringOf('animation:none'));
  say(`Your turn: ${p.part}`);
  drawHands();
  teach.hands.forEach(h => place(h, h.when[0] + 0.02, h.at[0] > 0));
  showHands();
}
// struck: your first note did it
function own(struck) {
  g.teach.step = 'own';
  open(
    'own',
    heading(
      'read',
      'At your own pace',
      ownLine(),
      `<div class="rounds"><i class="now"></i><i></i>${g.p.taught ? '' : '<i></i>'}<p class="hint" aria-hidden="true"></p></div>`,
    ),
  );
  ownPace(struck);
  showHands();
}
// Key m at your turn. True when it is the first note, and the part has begun.
export function firstKey(m) {
  if (g.teach.step !== 'turn' || octaveOff(g.ev[0], m) === undefined) return false;
  own(true);
  return true;
}

// once a frame
export function teachTick() {
  const {teach, p, ev} = g,
    now = ctx.currentTime,
    dt = Math.min(0.1, Math.max(0, now - teach.seen));
  teach.seen = now;
  teach.t += dt;
  const {t, when, per} = teach;
  if (teach.step === 'turn') {
    go.querySelector('circle').style.strokeDashoffset = 1 - Math.min(1, t / WAIT);
    if (t > WAIT) own();
  } else if (teach.step === 'own') {
    stuck(dt);
    for (const h of teach.hands) {
      const next = h.at.findIndex(i => i >= g.i),
        rests = next < 0 || h.at[next] !== g.i, // only the other hand plays now
        to = (next < 0 ? h.when.at(-1) : h.when[next]) + (rests ? -0.1 : 0.02);
      if (h.t === to) continue;
      const from = to < h.t ? to - 0.3 : h.t; // it goes round again
      place(h, calm ? to : Math.min(to, from + Math.max(dt, ((to - from) * dt) / 0.12)), rests);
    }
  } else {
    while (when[teach.k + 1] <= t + 0.02) {
      const k = ++teach.k,
        e = ev[k];
      if (k) el(k - 1).setAttribute('class', 'ev');
      g.i = k;
      mark();
      for (const n of e.n) pno(n.m, now, span(p, e.p, e.p + (n.len ?? e.d)) * per, 0.32);
    }
    const at = calm ? (when[Math.max(0, teach.k)] ?? 0) + 0.02 : t;
    teach.hands.forEach(h => place(h, at, at > h.end && teach.k > h.at.at(-1))); // the other hand goes on alone
    if (t > when.at(-1) + Math.min(2, ev.at(-1).d * per) + 0.5) turn();
  }
}
// The part goes on in time, or it is over: the band is back in view, and the music has its full size.
export function stopTeaching() {
  if (!g?.teach) return;
  g.teach = null;
  shutStrip();
  redraw();
}

onTurn(() => {
  if (!g?.teach) return;
  const {hands} = g.teach;
  drawHands();
  g.teach.hands.forEach((h, i) => place(h, hands[i].t));
  showHands();
});
