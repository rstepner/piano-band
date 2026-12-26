// The daily rehearsal: the first press of the big button each day plays about five minutes, one part after another.
// 1 a scale you know, two laps. 2 the step you pressed for. 3 a fresh reading line. 4 a tune you finished before.
// Each part is a run like any other, and counts like any other. Only its result gives way to the row of signs.

import {$, cur, flow, g, save, store, today} from '../state.js';
import {LESSONS} from '../content/lessons.js';
import {ALL, byId, kind, piece, short} from '../content/pieces.js';
import {POS, line} from '../content/reading.js';
import {VENUE, venueOf} from '../content/venues.js';
import {KIC, ic, starPic, tableau} from '../draw/art.js';
import {band} from '../draw/stage.js';
import {connect} from '../piano/input.js';
import {STARS, card, meet} from '../screens/cards.js';
import {frac, path, start, toDo} from '../screens/home.js';
import {rouse} from '../sound.js';
import {finish, lap, notDone} from './finish.js';
import {dueKey} from './keys.js';
import {earn, lastDay, longestAgo} from './progress.js';
import {end, gapT, play, setGapT} from './run.js';
import {count} from './score.js';
import {putUp} from './sets.js';

const LAPS = 2, // of the scale
  STEPS = 3, // done before the first rehearsal
  SHOWN = 2200; // ms that the signs stay

// k: the part that is on, or comes next while the signs are up. ready: the piano is there, so the rehearsal has begun.
// Each part has its sign, a name for a screen reader, and go() to play it. fresh(): its piece, when that is new every time. done: it was played. won: the stars of the step.
let now = null;

document.body.insertAdjacentHTML(
  'beforeend',
  `<section id="warm" hidden><button data-w="home" aria-label="Home">${ic('home')}</button><div class="signs" role="status"></div><div class="rp"></div><button class="next" data-w="skip" aria-label="Skip this part">${ic('next')}</button></section>`,
);
const box = $('warm');

// The parts for today, or none: not twice a day, not on the first day (when everything you know was played today), not before there is enough to play.
function plan(l) {
  const k = toDo(l),
    step = l.parts[Math.max(0, k)],
    scale = byId(dueKey()),
    tunes = ALL.filter(p => kind(p) === 'Tune' && save.fin[p.id]),
    tune = longestAgo(tunes.filter(p => p !== step)),
    steps = LESSONS.reduce((n, x) => n + frac(x) * x.parts.length, 0);
  if (save.rehearsed === today() || !scale || !tunes.length || steps < STEPS) return [];
  if ([scale, ...tunes].every(p => lastDay(p.id) === today())) return [];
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
  const fresh = () => line(POS[Math.min(save.rp ?? 0, POS.length - 1)]);
  return [
    own('scales', short(scale), () => scale, {laps: LAPS}),
    {sign: k < 0 ? 'idea' : KIC[kind(step)], name: k < 0 ? l.card.big : short(step), step: true, go: () => start(l, k)},
    own('read', 'Reading line', fresh, {fresh}),
    tune && own('tune', short(tune), () => tune),
  ].filter(Boolean);
}

// The big button was pressed for lesson l. False: no rehearsal now, so just play it.
export function rehearse(l) {
  const parts = plan(l);
  if (parts.length < 3) return false;
  now = {parts, k: 0, place: venueOf(l.id), ready: false};
  begin();
  return true;
}
async function begin() {
  flow.busy = true;
  rouse(); // sound, MIDI and the microphone can only be asked for inside the tap
  try {
    now.ready = await connect();
  } finally {
    flow.busy = false;
  }
  card(null);
  if (!now.ready) return; // the message about the piano is up, and Play tries again
  save.rehearsed = today();
  store();
  signs();
}

export const rehearsing = () => !!now;
export const between = () => !!now && (!now.ready || !box.hidden);
export const freshPiece = () => now?.parts[now.k]?.fresh?.();

// ---------- between two parts ----------
function signs() {
  const {parts, k, place} = now;
  box.style.setProperty('--c', VENUE[place].hue);
  box.querySelector('.signs').innerHTML = parts
    .map(({sign, name, step, done, won}, i) => {
      const state = done ? 'done' : i === k ? 'now' : '',
        stars = won ? STARS.map(([icon], j) => starPic(icon, '', won[j])).join('') : '';
      return (
        `<span class="${state}${step ? ' step' : ''}${done && i === k - 1 ? ' fresh' : ''}" role="img" aria-label="${name}${done ? ', done' : i === k ? ', next' : ''}${won ? `, ${count(won)} of 3 stars` : ''}">` +
        `<i>${ic(sign)}</i>${step ? `<b>${stars}</b>` : ''}</span>`
      );
    })
    .join('');
  box.querySelector('.rp').innerHTML = tableau(band(), {up: k === parts.length});
  box.querySelector('.next').hidden = k === parts.length;
  box.hidden = false;
  clearTimeout(gapT);
  setGapT(setTimeout(soon, SHOWN));
  meet();
}
// a new member on the stage, or a phone put away: the music waits
function soon() {
  if ($('scene').hidden && !document.hidden) return goOn();
  setGapT(setTimeout(soon, 500));
}
export function goOn() {
  if (!now.ready) return begin();
  clearTimeout(gapT);
  setGapT(0);
  box.hidden = true;
  const part = now.parts[now.k];
  part ? part.go() : path();
}
function skip() {
  now.k++;
  now.k < now.parts.length ? signs() : path();
}
box.onclick = e => {
  const what = e.target.closest('[data-w]')?.dataset.w;
  if (what === 'home') path();
  else if (what === 'skip') skip();
  else goOn();
};

// the same next sign in the pause panel
$('pst').insertAdjacentHTML('beforebegin', `<button id="pnx" aria-label="Skip this part">${ic('next')}</button>`);
$('pnx').onclick = () => {
  if (g.p.loop && g.laps.length) return finish(); // laps already played still count
  end();
  notDone();
  skip();
};

// ---------- a part comes to its end ----------
// The scale is over after its laps: no solo, and nobody new for so short a time.
export function lapEnd() {
  const last = now?.parts[now.k].laps === g.laps.length + 1;
  if (last) {
    g.soloed = true;
    g.n = band();
  }
  lap();
  if (last && g) finish();
}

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
    if (k >= 0 && (save.done[l.id] || save.pd[l.id]?.[k])) earn(`${l.id}.${k}`, count(won));
  }
  return true;
}
// In place of the result. False: no rehearsal is on.
export function partOver() {
  if (!now) return false;
  now.k++;
  signs();
  return true;
}

// Left, or over: the lesson you are at is on the page again.
export function offRehearsal() {
  if (!now) return;
  now = null;
  clearTimeout(gapT);
  setGapT(0);
  box.hidden = true;
  putUp(piece());
}
