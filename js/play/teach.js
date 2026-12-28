// How a part of a tune is taught (content/sections.js), without a tap, so that your hands can stay on the keys. All of it on a strip over the music:
//   watch  the hand plays the part, and you hear it
//   turn   your first note starts it, or it starts by itself after a few seconds
//   own    at your own pace: the hand shows the next finger, and waits for you
//   told   how it went (tale.js): one thing that went well, one to work on. Then the next part
// Between own and told the part goes by in time with the band (speedUp() in finish.js). There the strip is gone, and you read.
// The first three are in the run: g.teach holds them. It has a clock of its own, so that a pause or a sleeping sound engine only stops it.

import {$, calm, g, src} from '../state.js';
import {octaveOff, span, swung} from '../music.js';
import {ctx, pno} from '../sound.js';
import {plays} from '../content/fingers.js';
import {ROOM} from '../content/venues.js';
import {esc, ic, tableau} from '../draw/art.js';
import {follow} from '../draw/fingering.js';
import {clearPage, draw, el, evs, mark, redraw} from '../draw/sheet.js';
import {hold, say} from '../draw/stage.js';
import {onTurn} from '../screens/edges.js';
import {ownPace} from './lead.js';
import {band} from '../draw/people.js';

export const WAIT = 5; // seconds until it goes on by itself
const LONG = 8, // seconds: watching a part of a booking takes about this long, but never faster than printed or slower than
  SLOWEST = 0.6, // of the printed speed
  READY = 1.2; // seconds to see where the hand is

$('stage').insertAdjacentHTML(
  'beforeend',
  `<div id="teach" hidden><button class="round" data-t="back" aria-label="Back">${ic('back')}</button><div class="words" role="status"></div><div class="pic"></div><div class="acts"><button class="go" data-t="go"></button><button data-t="more"></button></div></div>`,
);
const box = $('teach'),
  pic = box.querySelector('.pic'),
  go = box.querySelector('.go'),
  more = box.querySelector('[data-t=more]');
let acts = {}; // what the buttons do now. rest: a tap beside them

// The page of the music is lower while the strip is there: draw() in sheet.js asks for the class.
function open(step, words, {icon, label, start, second, back} = {}) {
  box.dataset.step = step;
  box.hidden = false;
  document.body.classList.add('teach');
  box.querySelector('.words').innerHTML = words;
  box.querySelector('[data-t=back]').hidden = !back;
  go.hidden = !start;
  go.innerHTML = icon ? ic(icon) : '';
  go.setAttribute('aria-label', label || '');
  more.hidden = !second;
  more.textContent = second?.[0] || '';
  acts = {go: start, more: second?.[1], back};
}
export function shutStrip() {
  if (box.hidden) return;
  box.hidden = true;
  pic.innerHTML = '';
  acts = {};
  document.body.classList.remove('teach');
}
box.onclick = e => {
  const act = acts[e.target.closest('[data-t]')?.dataset.t] || (g ? null : acts.rest);
  if (!act && g) return; // the stage under it pauses
  e.stopPropagation();
  act?.();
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
  g.teach = {step: '', t: 0, seen: ctx.currentTime, when, per, k: -1};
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
      return at < 0 ? [] : [{at, notes: n.map(x => x.m), f}];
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
    return [{...hand, when, known, at: steps.map(s => s.at), show: hand.at, t: 0}];
  });
}
const place = (h, t, quiet) => h.show((h.t = t), quiet);

function watch() {
  const {teach, p} = g;
  Object.assign(teach, {step: 'watch', t: 0, k: -1});
  open('watch', heading('ear', 'Watch and listen', p.why || 'This is how it goes.'), {second: ['Skip', turn]});
  say(`Watch and listen: ${p.part}`);
  drawHands();
  teach.hands.forEach(h => place(h, 0));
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
}
// struck: your first note did it
function own(struck) {
  const {teach} = g,
    all = teach.hands.every(h => h.known);
  teach.step = 'own';
  open(
    'own',
    heading(
      'read',
      'At your own pace',
      all ? `The hand${teach.hands.length > 1 ? 's show' : ' shows'} the next finger.` : 'The keys show the next note.',
      `<div class="rounds"><i class="now"></i><i></i>${g.p.taught ? '' : '<i></i>'}<p class="hint" aria-hidden="true"></p></div>`,
    ),
  );
  ownPace(struck);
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
    teach.hands.forEach(h => place(h, at));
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

// ---------- after it ----------
let shown = null;
export const telling = () => !g && !box.hidden;
// t: from tale(). p: the part. place: where the band stands. onward, again: what comes next, and the same part once more
export function tell(t, p, {at = ROOM, onward, again, back, rest}) {
  shown = {t, p, at};
  const line = (cls, icon, text) => `<p class="line"><b class="${cls}">${ic(icon)}</b><span>${esc(text)}</span></p>`;
  open(
    'told',
    `<small>${esc(t.head)}</small>${line('ok', 'ok', t.good)}${t.fix.startsWith('Nothing') ? line('ok', 'ok', t.fix) : line('fix', 'again', t.fix)}`,
    {
      icon: t.weak ? 'again' : 'next',
      label: t.weak ? 'Once more' : 'Go on',
      start: t.weak ? again : onward,
      second: t.weak ? ['Go on', onward] : ['Again', again],
      back,
    },
  );
  acts.rest = rest;
  hold(true);
  picture();
  say(t.head, `${t.good} ${t.fix}`);
  return go;
}
export function stopTelling() {
  shutStrip();
  hold(false);
  redraw();
}
// the music with its slips in pink, and the band
function picture() {
  const {t, p, at} = shown;
  draw(p);
  evs().forEach((e, i) => t.slips.includes(i) && e.classList.add('slip'));
  pic.className = 'pic band';
  pic.innerHTML = tableau(at, [pic.clientWidth, pic.clientHeight], band(), {up: !t.weak});
}
onTurn(() => {
  if (telling()) picture();
  else if (g?.teach) {
    const {hands} = g.teach;
    drawHands();
    g.teach.hands.forEach((h, i) => place(h, hands[i].t));
  }
});
