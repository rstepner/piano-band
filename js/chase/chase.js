// The chase: practice that you steer with your keys. Three lanes with a sign each: play its notes to swerve into it. A wall takes its chord, in time.
// It is no run like the others (g in js/state.js stays null). This file is its page, its clock and its way in and out. The rules are in run.js, and
// docs/changes.md, "The chase", tells where everything else goes. While it is up all keys come here first (js/screens/onkey.js).

import {$, flow, save, sleep, src, store} from '../state.js';
import {audio, ctx, rouse, struckAt, vol} from '../sound.js';
import {ic} from '../draw/art.js';
import {awake, drowse, forget, goOn, stopped, ticking} from '../play/clock.js';
import {levelOf} from '../play/keys.js';
import {ringOf} from '../play/teach.js';
import {useKeys, useMic, wantMic} from '../piano/input.js';
import {onTurn, win} from '../screens/edges.js';
import './features.js';
import {leftAt} from './daily.js';
import {endPage} from './end.js';
import {openSprint} from './sprint.js';
import {drawHud} from './hud.js';
import {nameOf, sideOf, wayOf, HANDS} from './inkey.js';
import {keysFor, named} from './key.js';
import {fit} from './picture/view.js';
import {paint} from './picture/layers.js';
import {begin, breathe, drop, endRun, key, metres, run, shift, step} from './run.js';
import {drawSigns} from './signs.js';

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="chase" hidden role="dialog" aria-modal="true" aria-label="Chase" tabindex="-1"><canvas aria-hidden="true"></canvas><div class="boards"></div><div class="hud" aria-hidden="true"></div>
  <button class="round" data-h="back" aria-label="Back">${ic('back')}</button><div class="said"><div><div role="status"></div><div class="picks" role="group" aria-label="What to practise">${[
    ['scales', 'Scales'],
    ['chords', 'Chords'],
    ['reading', 'Reading'],
  ]
    .map(([id, name]) => `<button data-focus="${id}">${name}</button>`)
    .join(
      '',
    )}<button data-h="key">Another key</button><button data-h="sprint">Race your ghost</button></div></div><button class="skip" data-h="choose">Choose</button><button class="go" data-h="go" aria-label="Go"></button><button class="skip" data-h="skip">Skip</button></div></section>`,
);
const box = $('chase'),
  part = s => box.querySelector(s),
  STAY = 5, // seconds the page after a run stays in the rehearsal
  SECS = 90, // how long the way to the next town is, in a free run
  FASTER = 6; // beats a minute that each leg starts faster than the one before

// use: what the chase was opened with, or null while it is closed. now: 'start' the page before a run, 'run', 'pause', or 'over'.
// still: the last picture of a run, which stays under the page after it.
let use = null,
  now = '',
  still = null,
  raf = 0,
  before = 0, // the time of the picture before
  since = 0, // when the run was over
  timer = 0, // until the rehearsal goes on
  held = 0, // where the clock of the sound engine was at the pause
  away = false, // another app was in front, so any key goes on
  daily = false; // this run is no free one, but the ones after it are
export const chasing = () => !!use;

// options: those of begin() in run.js (focus and key among them, so another page can open a run for the chords of one key), over(facts) for whoever wants to know how a run ended, and
// back(): where the way out leads, if not to the page that lies under it
// line(): one more line on the page before a run. route(): asked before each run, gives more options of begin() for that one
// free(): asked before each run too: may the player choose what it is for, and its key?
// now: the first run starts at once, as the tap was on a page before this one
// onward(): there is one run, and after its page this comes by itself. skip(): a pause has a button for it. The chase is closed before either of them
export function openChase(options = {}) {
  if (use || flow.busy) return;
  use = options;
  still = {p: 0, x: 0};
  at = 0;
  order = {};
  box.hidden = false;
  startPage();
  look();
  box.focus(); // Tab goes on from here, and a screen reader begins to read
  if (!use.now) return;
  part('.said').hidden = true; // until something is missing
  go();
}
export function leaveChase(then = use.back) {
  stop();
  if (run) leftAt(metres(run));
  drop();
  use = still = null;
  drawSigns(part('.boards'), null);
  drawHud(part('.hud'), null);
  box.hidden = true;
  then?.();
}

// The arrow leads one step back: out of a free run to the page after it, so that what you rode counts, and from there out of the chase.
const back = () => (run?.passed && !daily && !use.onward ? endRun() : leaveChase());

// ---------- what a run is for ----------
// at: which of the keys you know for it, the one left longest first. order: those keys for each focus, as they were when the chase was opened. A run that counts moves its key to the end, and would mix them up.
// leg: how many free runs you have won in a row since the page before a run. Each one leads to the next town, in the next key and a little faster.
let at = 0,
  order = {},
  leg = 0;
const free = () => !!use.free?.(),
  focus = () => use.focus || (free() ? save.chase.focus || 'scales' : 'mix'),
  keys = () => (order[focus()] ??= keysFor(focus())),
  keyNow = () => named(use.key) || keys()[at % keys().length];
// The page before a run says what comes, and in which key.
const WORDS = {
  scales: 'Play a sign to swerve into its lane. Ride up a ramp with the scale, a note on each beat.',
  chords: 'Play a sign to swerve into its lane. At the walls play the chord on its beat. Later they carry a real tune.',
  reading: 'Play a sign to swerve into its lane. At a wall play the chord, at a ramp a note on each beat.',
  mix: 'Play a sign to swerve into its lane. At a wall play the chord, at a ramp a note on each beat.',
};
function titleNow() {
  const key = keyNow(),
    name = nameOf(key);
  return {
    scales: () => `Scales in ${name}, ${HANDS[sideOf(key)]}`,
    chords: () => `Chords in ${name}, ${wayOf(levelOf('ch' + key.of))}`,
    reading: () => `Reading in ${name}`,
    mix: () => `Scales, chords and reading in ${name}`,
  }[focus()]();
}
function startPage() {
  leg = 0;
  const by = ['scales', 'chords'].includes(focus()) ? ' What you play right comes back without its notes.' : '',
    alone = focus() === 'scales' ? '<p>On some ramps the band stops: keep the beat alone.</p>' : '';
  say(
    'start',
    `<h2>${titleNow()}</h2><p>${WORDS[focus()]}${by}</p>${alone}${use.line ? `<p>${use.line()}</p>` : ''}${keyed() ? '' : '<p>You need a keyboard for this.</p>'}`,
  );
}
function race() {
  openSprint(keyNow(), () => {
    box.hidden = false;
    startPage();
    look();
    box.focus();
  });
  box.hidden = true;
}
function choose(what) {
  save.chase.focus = what;
  store();
  at = 0;
  order = {};
  startPage();
}

// ---------- the page ----------
function say(what, html) {
  now = what;
  part('[role=status]').innerHTML = html;
  part('.said').hidden = false;
  part('.go').innerHTML = ic(what === 'over' && use.onward ? 'next' : 'play');
  part('[data-h=skip]').hidden = !use.skip || what === 'over';
  part('[data-h=choose]').hidden = what !== 'over' || !free();
  // a race against your best time (sprint.js) is for a scale you know
  const races = what === 'start' && !use.onward && levelOf(keyNow().of) > 0;
  part('[data-h=sprint]').hidden = !races;
  part('.picks').hidden = what !== 'start' || !(free() || races);
  for (const b of box.querySelectorAll('[data-focus]')) {
    b.hidden = !free();
    b.setAttribute('aria-pressed', b.dataset.focus === focus());
  }
  part('[data-h=key]').hidden = !free() || !!use.key || keys().length < 2;
}
// the size of the screen, and the picture that stands on it
function look() {
  fit(part('canvas'), win.w, win.h);
  paint(run || still);
}
onTurn(() => use && look());

// ---------- the way into a run ----------
const keyed = () => src === 'midi' || src === 'ble'; // a microphone is too slow for this
async function ready() {
  if (!keyed()) {
    const mic = wantMic;
    say(now, '<h2>Looking for your keyboard</h2>');
    await useKeys();
    $('note').hidden = true; // it is said here
    if (!keyed()) {
      if (mic) useMic(); // as it was
      say(now, '<h2>No keyboard found</h2><p>You need one for this. Connect it, then tap play.</p>');
      return false;
    }
  }
  audio();
  await Promise.race([ctx.resume().catch(() => {}), sleep(900)]);
  if (ctx.state === 'running') return true;
  say(now, '<h2>The sound is asleep</h2><p>Tap play once more.</p>');
  return false;
}
async function go() {
  if (flow.busy) return;
  if (now === 'over' && use.onward) return leaveChase(use.onward);
  if (now === 'over' && daily) {
    // the route of the day is done, and now the runs are yours: what for?
    daily = false;
    return startPage();
  }
  const was = run;
  flow.busy = true;
  rouse(); // sound can only be asked for inside the tap
  let ok = false;
  try {
    ok = await ready();
  } finally {
    flow.busy = false;
  }
  if (!ok || !use || run !== was) return; // or you left meanwhile
  if (run) {
    shift(ctx.currentTime - held);
    breathe();
  } else {
    vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
    daily = !!use.free && !free();
    const all = {...use, focus: focus(), key: keyNow().of, ...use.route?.(), over};
    // a run without an end of its own is a free one
    begin(all.secs ? all : {...all, secs: SECS, goal: true, faster: leg * FASTER});
  }
  now = 'run';
  part('.said').hidden = true;
  before = performance.now();
  awake();
  raf = requestAnimationFrame(frame);
}
function over(facts) {
  stop();
  since = performance.now();
  drawSigns(part('.boards'), null);
  if (daily) order = {}; // its key has had its turn
  if (facts.won) {
    leg++;
    at++;
  }
  say('over', endPage({...facts, onward: use.onward}));
  use.over?.(facts);
  if (use.onward) stay();
}
// In the rehearsal the page goes by itself, as those between two parts do. A tap beside the button stops the ring, and then it waits.
function stay() {
  part('.go').insertAdjacentHTML('beforeend', ringOf(`animation-duration:${STAY}s`));
  // away in another app: the seconds begin again
  const count = () => (timer = setTimeout(() => (document.hidden ? count() : go()), STAY * 1000));
  count();
}
const wait = () => {
  clearTimeout(timer);
  part('.go .wait')?.remove();
};
const stop = () => {
  clearTimeout(timer);
  cancelAnimationFrame(raf);
  forget();
  drowse();
};

function frame(t) {
  raf = requestAnimationFrame(frame);
  if (!keyed()) return pause('<h2>Lost the piano</h2><p>Connect it again, then play on.</p>');
  if (!ticking(null, shift)) return (before = t);
  const dt = Math.min(0.05, (t - before) / 1000);
  before = t;
  still = run;
  step(dt);
  paint(still, dt);
  drawHud(part('.hud'), still);
  if (run) drawSigns(part('.boards'), run);
}

// ---------- a pause ----------
// The sound engine goes on, and the run is moved along by the time that went by.
function pause(html) {
  held = ctx.currentTime;
  stop();
  away = document.hidden;
  say('pause', html);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && now === 'run' && use) pause('<h2>Paused</h2><p>Press any key to go on.</p>');
});
box.onclick = e => {
  const what = e.target.closest('[data-h]')?.dataset.h;
  if (what === 'back') back();
  else if (what === 'skip') leaveChase(use.skip);
  else if (what === 'choose') startPage();
  else if (what === 'key') (at++, startPage());
  else if (what === 'sprint') race();
  else if (e.target.closest('[data-focus]')) choose(e.target.closest('[data-focus]').dataset.focus);
  else if (what === 'go') go();
  else if (now === 'over') wait();
  else if (now === 'run') pause('<h2>Paused</h2>');
};

// a key goes down, wherever the chase is: m the key, ts when, v how hard
export function chaseKey(m, ts, v) {
  if (now === 'run') return stopped() ? goOn() : key(m, v, struckAt(ts));
  if ((now === 'pause' && away) || (now === 'over' && performance.now() - since > 1500)) go(); // not with the last key of the run
}
