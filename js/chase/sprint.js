// The sprint: race the ghost of your best scale round. The notes stand on one wide sign, each right one takes you a step along the road, and you set the speed: there is no band and no beat.
// It is a mode of the chase, opened from the page before a run (chase.js). This file is its page and its way in and out, the rules are in sprint-rules.js. The road is the one of the chase.
// While it is up all keys come here first (js/screens/onkey.js). It goes by the clock of the page, not by that of the sound engine, as it plays nothing itself.

import {$, calm, flow, src} from '../state.js';
import {rouse} from '../sound.js';
import {ic} from '../draw/art.js';
import {awake, drowse} from '../play/clock.js';
import {turn} from '../play/keys.js';
import {useKeys, useMic, wantMic} from '../piano/input.js';
import {onTurn, win} from '../screens/edges.js';
import {behind, ghost, line} from './picture/ghost.js';
import {counts} from './practice.js';
import {board} from './picture/far.js';
import {houses} from './picture/houses.js';
import {paint} from './picture/layers.js';
import {rider} from './picture/rider.js';
import {road} from './picture/road.js';
import {fit} from './picture/view.js';
import {staff} from './signs.js';
import {ROUNDS, clock, fits, ghostK, key, lead, result, sprint, stand} from './sprint-rules.js';

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="sprint" hidden role="dialog" aria-modal="true" aria-label="Race your ghost" tabindex="-1"><canvas aria-hidden="true"></canvas><div class="boards wall"></div><div class="hud" aria-hidden="true"></div>
  <button class="round" data-h="back" aria-label="Back">${ic('back')}</button><div class="said"><div role="status"></div><button class="go" data-h="go" aria-label="Go">${ic('play')}</button></div></section>`,
);
const box = $('sprint'),
  part = q => box.querySelector(q),
  LAYERS = [road, line, houses, board, ghost, rider],
  HAND = {r: 'right hand', l: 'left hand', b: 'both hands'};

// s: the sprint, or null while the page is closed. now: 'start' the page before it, 'run', 'pause', or 'over'
let s = null,
  now = '',
  raf = 0,
  before = 0, // the time of the picture before
  done = 0, // when the last note fell
  facts = null, // what the page after it says
  after = null, // where the way out leads
  key0 = null, // its key, as openSprint() got it
  away = false; // another app was in front, so any key goes on
export const sprinting = () => !!s;

// scale: a key you know, as its scale in SC1 (js/content/scales.js). It is played with the hand whose turn it is.
// back(): where the way out leads
export function openSprint(scale, back) {
  if (s || flow.busy) return;
  after = back;
  key0 = scale;
  s = sprint(turn(scale));
  box.hidden = false;
  const best = s.ghost && s.ghost.at(-1) / 10;
  say(
    'start',
    `<h2>${s.piece.t.split(',')[0]}, ${HAND[s.piece.side]}</h2><p>Up and down, three times. A wrong key costs time.</p>` +
      (keyed()
        ? `<p>Your first note starts the clock. ${best ? `Your ghost took ${seconds(best)}.` : 'You have no ghost yet: an even race makes one.'}</p>`
        : '<p>You need a keyboard for this.</p>'),
  );
  look();
  box.focus(); // Tab goes on from here, and a screen reader begins to read
}
function leave() {
  stop();
  s = null;
  drawSign();
  drawHud();
  box.hidden = true;
  after?.();
}
const stop = () => {
  cancelAnimationFrame(raf);
  drowse();
};
const seconds = x => `${x.toFixed(1)} seconds`;

// ---------- the page ----------
function say(what, html) {
  now = what;
  part('[role=status]').innerHTML = html;
  part('.said').hidden = false;
}
// the size of the screen, and the picture that stands on it
function look() {
  fit(part('canvas'), win.w, win.h);
  draw();
}
onTurn(() => s && look());
function draw(dt) {
  paint(s, dt, LAYERS);
  drawSign();
  drawHud();
}
// Both are drawn only when something changed. The sign has the notes of one round. For both hands it has those of the right one, as the left plays the same.
let sign = '',
  hud = '';
function drawSign() {
  let html = '';
  if (s && now !== 'over') {
    const {ev, k, of, side} = s.piece,
      notes = ev.map(e => e.n.at(-1)),
      left = s.k === s.all ? notes.length : s.k % notes.length,
      state = clock(s, performance.now()) < s.slip ? 'slip' : '';
    if (sign === (html = [of, side, left, state].join())) return;
    part('.boards').innerHTML =
      `<div class="${state}" role="img" aria-label="Your notes: ${notes.map(n => n.id).join(' ')}">${staff({notes, low: side === 'l', k, row: true, done: left}, true)}</div>`;
  } else part('.boards').replaceChildren();
  sign = html;
}
function drawHud() {
  const html =
    now === 'run' && s
      ? `<b>Round ${Math.min(ROUNDS, 1 + Math.floor(s.k / s.piece.ev.length))} of ${ROUNDS}</b>` +
        (behind(s) && lead(s) > 0 ? `<b>Ghost ${lead(s).toFixed(1)} s behind</b>` : '')
      : '';
  if (html !== hud) part('.hud').innerHTML = hud = html;
}

// ---------- the way into a sprint ----------
const keyed = () => src === 'midi' || src === 'ble'; // a microphone is too slow for this
// a tap on Go. With no keyboard it looks for one
async function go() {
  if (flow.busy) return;
  rouse(); // the sound of your keys can only be asked for inside the tap
  if (!keyed()) {
    const mic = wantMic;
    say(now, '<h2>Looking for your keyboard</h2>');
    await useKeys();
    $('note').hidden = true; // it is said here
    if (!s) return; // you left meanwhile
    if (!keyed()) {
      if (mic) useMic(); // as it was
      return say(now, '<h2>No keyboard found</h2><p>You need one for this. Connect it, then tap play.</p>');
    }
  }
  start();
}
function start() {
  if (now === 'over') s = sprint(s.piece);
  now = 'run';
  part('.said').hidden = true;
  before = performance.now();
  awake();
  draw();
  raf = requestAnimationFrame(frame);
}
function frame(t) {
  raf = requestAnimationFrame(frame);
  if (s.k === s.all) {
    if (t - done > 600) return over(); // time to see the last note green, and the line go by
  } else if (!keyed()) return pause('<h2>Lost the piano</h2><p>Connect it again, then play on.</p>');
  const dt = Math.min(0.05, (t - before) / 1000),
    near = Math.min(1, dt * 14);
  before = t;
  s.p += (s.k - s.p) * near;
  if (s.ghost) s.ghostP += (ghostK(s, performance.now()) - s.ghostP) * near;
  s.hurt = Math.max(0, s.hurt - dt * 2);
  draw(dt);
}

// ---------- a pause, and the end ----------
// The clock stands still, and goes on with your next right key.
function pause(html) {
  if (s.k === s.all) return over();
  stop();
  stand(s, performance.now());
  away = document.hidden;
  say('pause', html);
  drawHud();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && now === 'run' && s) pause('<h2>Paused</h2><p>Press any key to go on.</p>');
});
function over() {
  stop();
  const {secs, by, even, good, kept, slips, rounds} = facts,
    // up and down, a note after the other, where the scale of the rehearsal has two on a beat
    bpm = {scale: (30 * s.all) / secs},
    // a new best counts for its key: each of its rounds without a wrong key, when the notes were even
    counted = kept && rounds ? `<p><b>${counts(key0, {scale: rounds, bpm}).words}</b></p>` : '';
  // faster, and still not the next ghost: the wrong keys are named when too few notes were left to tell how even it was
  const ragged = by > 0 && !good && (even < 0 || (!even && slips < 2)),
    slower = 'Play a little slower, each one as long as the next.',
    against =
      by === null
        ? kept
          ? 'This is your ghost now. Race it next time.'
          : 'No ghost yet. It takes an even race with one wrong key at most.'
        : by > 0
          ? kept
            ? `You beat your ghost by ${seconds(by)}.`
            : `Faster than your ghost, but ${ragged ? 'uneven' : `with ${slips} wrong keys`}. Your ghost stays.`
          : by < 0
            ? `Your ghost was ${seconds(-by)} faster.`
            : 'You were as fast as your ghost.',
    how = ragged ? slower : {1: 'Your notes were even.', '-1': `Your notes were not even. ${slower}`}[even];
  say(
    'over',
    `<h2>${seconds(secs)}</h2><p>${against}</p>${how ? `<p>${how}</p>` : ''}${counted}<p class="next">Press any key to race again.</p>`,
  );
  draw();
}
box.onclick = e => {
  const what = e.target.closest('[data-h]')?.dataset.h;
  if (what === 'back') leave();
  else if (what === 'go') go();
  else if (now === 'run') pause('<h2>Paused</h2>');
};

// a key goes down, wherever the sprint is: m the key, ts when
export function sprintKey(m, ts) {
  if (!keyed() || flow.busy) return;
  const at = performance.now(),
    lag = at - ts, // the message took a moment to get here
    t = lag > 0 && lag < 100 ? ts : at;
  if (now !== 'run') {
    // before it the first right key starts, and after it any key, but not a stray one with the last note
    if (now === 'over' ? at - done > 1500 : (now === 'pause' && away) || (now === 'start' && fits(s, m))) start();
    else return;
    if (!fits(s, m)) return; // it only went on
  }
  const what = key(s, m, t);
  if (what === 'slip' && !calm) s.hurt = 1;
  if (what !== 'over') return;
  done = at;
  facts = result(s);
}
