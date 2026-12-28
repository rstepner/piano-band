// Writing your own song, before the world tour. First four chords, then you play a tune over them, and the game writes it down as sheet music.
// The song is kept in save.song, and content/own.js makes a piece of it, in the style of each city.
// While you play it looks like a run to the rest of the game: g is set, and g.copy takes the keys, as in copy.js.

import {$, flow, g, save, setG, src, store} from '../state.js';
import {bass, click, ctx, guitar, hat, kick, pno, root, rouse, snare, struckAt, vol} from '../sound.js';
import {CHORDS, END, chordNotes, draft, idea, toPrint} from '../content/own.js';
import {note} from '../music.js';
import {ic, keysSvg} from '../draw/art.js';
import {sheet} from '../draw/engrave.js';
import {onTurn} from '../screens/edges.js';
import {menu} from '../screens/menu.js';
import {awake, end, getReady, ticking} from './clock.js';
import {band} from '../draw/people.js';

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="write" hidden role="dialog" aria-label="Your song"><button class="round" data-wr="home" aria-label="Back">${ic('back')}</button>
  <p class="learn" aria-live="polite"></p><div class="slots"></div><div class="desk"></div><div class="keys"></div><div class="pads"></div></section>`,
);
const box = $('write'),
  part = c => box.querySelector('.' + c);
const PER = 60 / 84,
  COUNT = 4, // beats before you start
  FEW = 6; // notes that make a tune

// w: the song on the desk. h: its four chords, '' for one still to choose. at: the one you choose now. tune: as in save.song.
// step: 'chords', 'tune' before there is one, 'rec' while you play, 'hear' while the game does, 'done' to look at it.
let w = null;

// after(): where it goes once the song is kept, or left
export function openWriting(after) {
  if (g || flow.busy) return;
  menu(false);
  const {h, tune} = save.song || {h: ['', '', '', ''], tune: []};
  w = {h: [...h], tune: [...tune], at: 0, step: tune.length ? 'done' : 'chords', after};
  box.hidden = false;
  draw();
}

const SAY = {
  chords: 'Pick four chords. They go round and round under your song.',
  tune: 'Now a tune, one note at a time. You hear the chords go round twice while you play.',
  rec: '',
  hear: 'Listen.',
  done: 'This is your song. Keep it, or play another tune.',
};
const button = (id, label, icon, cls = '', word = '') =>
  `<button class="${cls}" data-wr="${id}" aria-label="${label}">${ic(icon)}${word ? `<span>${word}</span>` : ''}</button>`;
function draw() {
  const {step, h, at} = w,
    full = h.every(Boolean),
    picking = step === 'chords',
    busy = ['rec', 'hear'].includes(step);
  box.dataset.step = step;
  part('learn').textContent = w.say || SAY[step];
  w.say = '';
  part('slots').innerHTML = h
    .map(
      (c, k) =>
        `<button data-slot="${k}" aria-pressed="${picking && k === at}" aria-label="Chord ${k + 1}: ${c || 'none yet'}"${busy ? ' disabled' : ''}>${c || '?'}</button>`,
    )
    .join('');
  part('keys').innerHTML =
    picking && h[at]
      ? keysSvg([], Object.fromEntries(chordNotes(h[at]).map((n, i) => [note(n).m, [5, h[at] === 'F' ? 2 : 3, 1][i]])))
      : '';
  part('pads').innerHTML = picking
    ? `<div>${CHORDS.map(c => `<button data-chord="${c}">${c}</button>`).join('')}</div>` +
      (full ? button('next', 'Next: the tune', 'next', 'main') : '')
    : step === 'tune'
      ? (src === 'mic' ? '' : button('rec', 'Play the tune', 'rec', 'main rec')) +
        button('idea', 'Give me an idea', 'idea', '', 'Give me an idea')
      : busy
        ? button('stop', 'Stop', 'close')
        : button('keep', 'Keep it', 'ok', 'main') +
          button('rec', 'Play another tune', 'rec', 'rec', 'Play it') +
          button('hear', 'Hear it', 'hear', '', 'Hear it') +
          button('idea', 'Another idea', 'idea', '', 'Idea');
  paper();
}
// the eight bars, as far as they are written. now: the beat the music is at
function paper() {
  const at = part('desk');
  at.hidden = w.step === 'chords';
  if (at.hidden) return;
  const [width, height] = [at.clientWidth, at.clientHeight];
  // all eight bars at once: where they do not fit, the whole page is drawn smaller
  let k = 1,
    page;
  do page = sheet(draft(w), {width: width * k, height: height * k, names: false, many: true});
  while (page.rows.at(-1).page && (k += 0.1) < 3);
  at.innerHTML = `<svg width="${width}" height="${height}" viewBox="0 0 ${width * k} ${height * k}" role="img" aria-label="${w.tune.length} notes">${page.svg}</svg>`;
  at.querySelectorAll('.sys').forEach((s, i) => s.setAttribute('transform', `translate(0 ${page.rows[i].y})`));
}
onTurn(() => w && paper());

// ---------- the chords go round ----------
// The band as far as you have one, over eight bars from time t0, given out a moment ahead. Without a drummer the sticks keep the beat.
function comp(x, at) {
  const ch = w.h[Math.floor(x / 4) % 4],
    b = x % 4,
    n = band();
  if (x < 0) return x % 1 === 0 && click(at, x === -COUNT, 0.5);
  if (b % 1 === 0) {
    if (n) b % 2 ? snare(at) : kick(at);
    else click(at, !b, 0.15);
  }
  if (n) hat(at, b % 1 ? 0.07 : 0.12);
  if (n > 1 && b % 2 === 0) bass(root(ch), at, PER * 1.6);
  if (n > 2 && b % 1 === 0 && b) guitar(ch, at);
  if (!b) for (const m of chordNotes(ch)) pno(note(m).m, at, PER * 3.6, 0.16);
}
function start(step) {
  const run = {
    o: {},
    laps: [],
    bad: new Set(),
    copy: {key, move: by => (w.t0 += by), hearing: () => w?.step === 'hear'},
  };
  setG(run);
  vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
  awake();
  Object.assign(w, {
    run,
    step,
    t0: ctx.currentTime + 0.4 + (step === 'rec' ? COUNT * PER : 0),
    nx: step === 'rec' ? -COUNT : 0,
    i: 0,
    bar: 0,
  });
  draw();
  requestAnimationFrame(tick);
}
function tick() {
  if (!w?.run) return;
  if (g !== w.run) return stop(); // something else ended it: the piano is gone
  if (!ticking()) return requestAnimationFrame(tick);
  const now = ctx.currentTime,
    x = (now - w.t0) / PER;
  for (; w.nx < END && w.t0 + w.nx * PER < now + 0.15; w.nx += 0.5) comp(w.nx, Math.max(now, w.t0 + w.nx * PER));
  if (w.step === 'hear')
    for (; w.tune[w.i] && w.t0 + w.tune[w.i][0] * PER < now + 0.1; w.i++)
      pno(w.tune[w.i][2], Math.max(now, w.t0 + w.tune[w.i][0] * PER), w.tune[w.i][1] * PER, 0.34);
  else {
    part('learn').textContent =
      x < 0 ? String(Math.max(1, Math.floor(x + COUNT) + 1)) : `Play. Bar ${Math.min(8, Math.floor(x / 4) + 1)} of 8`;
    // what you played stands on the page one bar later
    const bar = Math.floor(x / 4);
    if (bar > w.bar) {
      w.bar = bar;
      w.tune = toPrint(w.hits.filter(([p]) => p < bar * 4 - 0.25));
      paper();
    }
  }
  if (x > END + 0.4) return over();
  requestAnimationFrame(tick);
}
// a key went down: it is part of the tune, from a little before the first beat on
function key(m, ts) {
  if (w?.step !== 'rec') return;
  w.hits.push([(struckAt(ts ?? performance.now()) - w.t0) / PER, m]);
}
function over() {
  if (w.step === 'rec') {
    const played = toPrint(w.hits);
    if (played.length < FEW) {
      w.tune = w.old;
      w.say = 'That was only a few notes. Play on through all eight bars.';
    } else w.tune = played;
  }
  stop();
}
function stop() {
  const run = w.run;
  w.run = null;
  w.step = w.tune.length ? 'done' : 'tune';
  if (g === run) end();
  draw();
}

async function ready() {
  flow.busy = true;
  try {
    return await getReady();
  } finally {
    flow.busy = false;
  }
}
function chord(c) {
  rouse();
  w.h[w.at] = c;
  const next = w.h.findIndex(x => !x);
  if (ctx) {
    vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
    for (const n of chordNotes(c)) pno(note(n).m, ctx.currentTime + 0.05, 1.4, 0.25);
  }
  draw(); // its keys are shown
  if (next >= 0) w.at = next;
  part('slots')
    .querySelectorAll('button')
    .forEach((b, k) => b.setAttribute('aria-pressed', k === w.at));
}
box.onclick = async e => {
  const slot = e.target.closest('[data-slot]')?.dataset.slot,
    c = e.target.closest('[data-chord]')?.dataset.chord,
    what = e.target.closest('[data-wr]')?.dataset.wr;
  if (!w || flow.busy) return;
  if (slot !== undefined && !w.run) {
    Object.assign(w, {at: +slot, step: 'chords'});
    draw();
  } else if (c) chord(c);
  else if (what === 'next') {
    w.step = w.tune.length ? 'done' : 'tune';
    draw();
  } else if (what === 'idea') {
    w.tune = idea(w.h);
    w.step = 'done';
    rouse();
    if (ctx) start('hear');
    else draw();
  } else if (what === 'hear' || what === 'rec') {
    if (!(await ready())) return;
    if (what === 'rec') Object.assign(w, {old: w.tune, tune: [], hits: []});
    start(what);
  } else if (what === 'stop') {
    if (w.step === 'rec') w.tune = w.old;
    stop();
  } else if (what === 'keep') {
    save.song = {h: w.h, tune: w.tune};
    store();
    leave();
  } else if (what === 'home') leave();
};
function leave() {
  const {after, run} = w;
  w = null;
  box.hidden = true;
  if (run && g === run) end();
  after();
}
