// Writing your own song, before the world tour. You pick two bars at a time from three cards, until there are eight. Then you can play another tune over the chords, and the game writes it down as sheet music.
// The song is kept in save.song, and content/own.js makes a piece of it, in the style of each city.
// While you play it looks like a run to the rest of the game: g is set, and g.copy takes the keys, as in copy.js.

import {$, flow, g, save, setG, src, store} from '../state.js';
import {bass, click, ctx, guitar, hat, kick, pno, root, rouse, snare, struckAt, vol} from '../sound.js';
import {END, PICKS, cardPage, chordNotes, choices, draft, toPrint} from '../content/own.js';
import {note} from '../music.js';
import {ic} from '../draw/art.js';
import {sheet} from '../draw/engrave.js';
import {onTurn} from '../screens/edges.js';
import {menu} from '../screens/menu.js';
import {awake, end, getReady, ticking} from './clock.js';
import {band} from '../draw/people.js';

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="write" hidden role="dialog" aria-label="Your song"><button class="round" data-wr="home" aria-label="Back">${ic('back')}</button>
  <p class="learn" aria-live="polite"></p><div class="slots"></div><div class="desk"></div><div class="pads"></div></section>`,
);
const box = $('write'),
  part = c => box.querySelector('.' + c);
const PER = 60 / 84,
  COUNT = 4, // beats before you start
  FEW = 6; // notes that make a tune

// w: the song on the desk, as far as it is. h: its chords, tune: as in save.song. k: the pick you are at, cards: its three cards, on: the one that is chosen, or -1.
// step: 'pick', 'rec' while you play, 'hear' while the game does, 'done' to look at it. run: the music is on. A card is heard at 'pick'.
let w = null;

// after(): where it goes once the song is kept, or left
export function openWriting(after) {
  if (g || flow.busy) return;
  menu(false);
  const {h, tune} = save.song || {h: [], tune: []};
  w = {h, tune, after};
  box.hidden = false;
  pickAt(tune.length ? PICKS : 0);
}
// Pick k is next. What was written from there on goes.
function pickAt(k) {
  w.tune = w.tune.filter(([p]) => p < 8 * k);
  if (k < 2) w.h = w.h.slice(0, 2 * k);
  Object.assign(w, {k, on: -1, step: k < PICKS ? 'pick' : 'done', cards: k < PICKS ? choices(w, k) : []});
  draw();
}

const SAY = {
  pick: 'Pick two bars. A tap plays them.',
  rec: '',
  hear: 'Listen.',
  done: 'This is your song. Keep it, or go back to any two bars.',
};
const button = (id, label, icon, cls = '', word = '') =>
  `<button class="${cls}" data-wr="${id}" aria-label="${label}">${ic(icon)}${word ? `<span>${word}</span>` : ''}</button>`;
function draw() {
  const {step, h, k: now} = w,
    busy = ['rec', 'hear'].includes(step);
  box.dataset.step = step;
  part('learn').textContent = w.say || SAY[step];
  w.say = '';
  part('slots').innerHTML = Array.from({length: PICKS}, (_, k) => {
    const two = k < now ? h.slice(2 * (k % 2), 2 * (k % 2) + 2) : [];
    return `<button data-slot="${k}" aria-pressed="${k === now}" aria-label="Bars ${2 * k + 1} and ${2 * k + 2}: ${two.join(', ') || 'none yet'}"${busy || k > now ? ' disabled' : ''}>${two.join(' ') || '?'}</button>`;
  }).join('');
  part('pads').innerHTML =
    step === 'pick'
      ? w.on < 0
        ? ''
        : button('take', 'Take these two bars', 'next', 'main')
      : busy
        ? button('stop', 'Stop', 'close')
        : button('keep', 'Keep it', 'ok', 'main') +
          (src === 'mic' ? '' : button('rec', 'Play another tune', 'rec', 'rec', 'Play it')) +
          button('hear', 'Hear it', 'hear', '', 'Hear it');
  paper();
}
// the three cards, or the eight bars as far as they are written
function paper() {
  const at = part('desk');
  if (w.step === 'pick') {
    at.innerHTML = `<div class="cards">${w.cards
      .map((card, i) => {
        const {svg} = sheet(cardPage(card, w.k), {width: 300, height: 130, names: false, line: true});
        return `<button data-card="${i}" aria-pressed="${i === w.on}" aria-label="Card ${i + 1}: ${card.h.join(', ')}"><svg viewBox="0 0 300 130" aria-hidden="true">${svg}</svg></button>`;
      })
      .join('')}</div>`;
    return;
  }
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
// The band as far as you have one, from time t0 on, given out a moment ahead. Without a drummer the sticks keep the beat.
function comp(x, at) {
  const ch = w.song.h[Math.floor(x / 4) % 4],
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
// song: what is heard of it, from beat from to beat to
function start(step, song = w, from = 0, to = END) {
  const run = {
    p: {}, // whoever ends a run looks at its piece
    o: {},
    laps: [],
    bad: new Set(),
    copy: {key, move: by => (w.t0 += by), hearing: () => w?.step !== 'rec'},
  };
  setG(run);
  vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
  awake();
  Object.assign(w, {
    run,
    step,
    song,
    to,
    t0: ctx.currentTime + 0.4 + (step === 'rec' ? COUNT : -from) * PER,
    nx: step === 'rec' ? -COUNT : from,
    i: song.tune.filter(([p]) => p < from).length,
    bar: 0,
  });
  if (step !== 'pick') draw();
  w.raf = requestAnimationFrame(tick);
}
function tick() {
  if (!w?.run) return;
  if (g !== w.run) return over(); // something else ended it: the piano is gone
  if (!ticking()) return (w.raf = requestAnimationFrame(tick));
  const now = ctx.currentTime,
    x = (now - w.t0) / PER;
  for (; w.nx < w.to && w.t0 + w.nx * PER < now + 0.15; w.nx += 0.5) comp(w.nx, Math.max(now, w.t0 + w.nx * PER));
  if (w.step !== 'rec')
    for (let n; (n = w.song.tune[w.i]) && w.t0 + n[0] * PER < now + 0.1; w.i++)
      pno(n[2], Math.max(now, w.t0 + n[0] * PER), n[1] * PER, 0.34);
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
  if (x > w.to + 0.4) return over();
  w.raf = requestAnimationFrame(tick);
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
  const {run} = w;
  if (!run) return;
  w.run = null;
  cancelAnimationFrame(w.raf); // the next card may start before that frame
  if (g === run) end();
  if (w.step === 'pick') return; // the cards stay as they are
  w.step = 'done';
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
// a card is chosen, and you hear it, with the bar before it for the join
function choose(i) {
  stop();
  w.on = i;
  draw();
  box.querySelector(`[data-card="${i}"]`).focus();
  rouse();
  if (ctx) start('pick', withCard(), Math.max(0, 8 * w.k - 4), 8 * w.k + 8);
}
// the song with the chosen card at its end
function withCard() {
  const {h, tune} = w.cards[w.on];
  return {h: w.k < 2 ? [...w.h, ...h] : w.h, tune: [...w.tune, ...tune]};
}
box.onclick = async e => {
  const slot = e.target.closest('[data-slot]')?.dataset.slot,
    card = e.target.closest('[data-card]')?.dataset.card,
    what = e.target.closest('[data-wr]')?.dataset.wr;
  if (!w || flow.busy) return;
  if (slot) {
    stop();
    pickAt(+slot);
  } else if (card) choose(+card);
  else if (what === 'take') {
    stop();
    Object.assign(w, withCard());
    pickAt(w.k + 1);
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
