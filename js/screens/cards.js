// The lesson card, the result, a new member, and the Play, Next and Again buttons.

import {$, cur, flow, g, save, setSeq, store} from '../state.js';
import {SONGS} from '../content/songs.js';
import {CH, SC, SC1} from '../content/scales.js';
import {LINES, READ} from '../content/reading.js';
import {LESSONS, lesson} from '../content/lessons.js';
import {TUNES, piece, short} from '../content/pieces.js';
import {VENUE, venueOf} from '../content/venues.js';
import {INST, SKIC, ic, starPic, tableau, who} from '../draw/art.js';
import {thing} from '../draw/card-art.js';
import {band, fit, say} from '../draw/stage.js';
import {play} from '../play/run.js';
import {joins} from '../play/finish.js';
import {PASS, earn, isOpen} from '../play/progress.js';
import {count} from '../play/score.js';
import {gig, putUp} from '../play/sets.js';
import {wokeAt} from '../play/dream.js';
import {at, homeOn, path, tapStop, setHomeOn, view} from './home.js';

export const idle = () => say(short(cur));

// controls
const opt = (v, t) => `<option value="${v}">${t}</option>`;
const grp = (l, a) => `<optgroup label="${l}">${a.map(s => opt(s.id, s.t)).join('')}</optgroup>`;
$('piece').innerHTML =
  grp('Lessons', LESSONS) +
  grp('Read the notes', READ) +
  grp('Reading lines, four fresh bars', LINES) +
  grp('Pieces', SONGS) +
  `<optgroup label="Scale game">${opt('?', 'Surprise scale')}</optgroup>` +
  grp(
    'Tunes from the lessons',
    TUNES.filter(t => !t.loop && /[bc]$/.test(t.id)),
  ) +
  grp('Chords, left hand', CH) +
  grp('Major scales, one octave', SC1.slice(0, 12)) +
  grp('Harmonic minor scales, one octave', SC1.slice(12)) +
  grp('Major scales, two octaves', SC.slice(0, 12)) +
  grp('Harmonic minor scales, two octaves', SC.slice(12));
$('piece').value = save.piece;
if (!$('piece').value) $('piece').value = save.piece = 'L1';
export const ticks = () =>
  [...$('piece').options].forEach(o => {
    const l = LESSONS.find(x => x.id === o.value);
    if (l) o.textContent = (save.done[l.id] ? '✓ ' : '') + l.t;
  });
export const buttons = () => {
  $('play').textContent = flow.pending ? 'Next' : 'Play';
  $('again').hidden = !flow.pending;
};

// The lesson card covers the music until Play (or a tap): the new thing in words and on the keyboard picture.
export function card(l) {
  $('res').hidden = true;
  setHomeOn(false);
  delete $('card').dataset.home;
  $('card').hidden = !l;
  if (!l) return;
  $('cbig').textContent = l.card.big;
  $('ctext').textContent = l.card.text;
  $('ckeys').innerHTML = thing(l);
}

// the result: your stars over the band, Again and Next
document.body.insertAdjacentHTML(
  'beforeend',
  '<section id="res" hidden aria-label="Result"></section><section id="join" hidden role="dialog"></section><section id="wk" hidden role="dialog"></section>',
);
// Each star has the sign of what it is for, so one that is missing says what to work on.
const STARS = [
  ['aim', 'Right first time'],
  ['even', 'Steady'],
  ['long', 'Long notes held'],
];

// won: which of the three stars. crowd: [stayed, room], drawn as heads in front of the stage
export function result(won, crowd, v = venueOf(save.piece)) {
  let heads = '';
  if (crowd) {
    const N = Math.min(24, crowd[1]),
      s = Math.round((crowd[0] / crowd[1]) * N);
    heads = [...Array(N)]
      .map((_, i) => {
        const row = i % 2,
          x = -46 + (i + 0.5) * (482 / N),
          y = row ? 250 : 240;
        return `<g class="hed${(i * 7) % N < s ? '' : ' gone'}"><circle cx="${x}" cy="${y - 13}" r="9"/><path d="M${x - 14} 256q0-${256 - y + 4} 14-${256 - y + 4}t14 ${256 - y + 4}z"/></g>`;
      })
      .join('');
  }
  $('res').style.setProperty('--c', VENUE[v].hue);
  $('res').innerHTML =
    `<div class="won">${STARS.map(([icon, what], i) => starPic(icon, `${what}: ${won[i] ? 'star' : 'no star'}`, won[i])).join('')}</div>` +
    `<div class="rp">${tableau(band(), {up: true, extra: heads})}</div>`;
  $('setup').classList.toggle('retry', count(won) < PASS); // the big button is Again
  $('res').hidden = false;
  ui();
  meet();
}

let metAt = 0;
export function meet() {
  if (!joins.length) return;
  const a = joins.splice(0);
  const name = a.map(i => INST[i]).join(' + ');
  $('join').setAttribute('aria-label', name + ' joins the band');
  $('join').innerHTML =
    `<svg class="scn" viewBox="-60 -10 510 276" aria-hidden="true">${a
      .map(i => {
        const x = [195, 74, 316][i];
        return `<path d="M${x - 22} -400H${x + 22}L${x + 88} 262H${x - 88}z" fill="#ffd05a" opacity=".28"/>`;
      })
      .join('')}<path d="M-2000 252h4000v300h-4000z" fill="#35102e"/><g fill="#ffd05a">${[
      [20, 60, 12],
      [120, 30, 9],
      [262, 34, 12],
      [390, 70, 9],
      [-20, 150, 8],
      [410, 170, 11],
    ]
      .map(
        ([x, y, r]) =>
          `<path d="M${x} ${y - r}q0 ${r} ${r} ${r}q-${r} 0-${r} ${r}q0-${r}-${r}-${r}q${r} 0 ${r}-${r}z"/>`,
      )
      .join('')}</g>${[1, 2, 0].map(i => who(i, i < band(), a.includes(i))).join('')}</svg>` +
    `<div class="jn">${a.map(i => `<span class="sk1">${ic(SKIC[i])}</span>`).join('')}<b>${name}</b><button aria-label="Next">${ic('next')}</button></div>`;
  $('join').hidden = false;
  metAt = performance.now();
}

// a key moves on, but not the last keys of the tune that are still coming in
export const met = () => {
  if (!$('wk').hidden) {
    if (performance.now() - wokeAt > 2200) $('wk').hidden = true;
    return true;
  }
  if ($('join').hidden) return false;
  if (performance.now() - metAt > 800) $('join').hidden = true;
  return true;
};
$('join').onclick = $('wk').onclick = e => {
  e.stopPropagation();
  e.currentTarget.hidden = true;
};

// which of these screens is up
export function ui() {
  const c = $('card'),
    h = c.dataset.home;
  const at = !c.hidden ? (h === 'path' ? 'home' : h ? 'keys' : 'card') : $('res').hidden ? '' : 'res';
  document.body.dataset.at = at;
  document.body.classList.toggle('full', !!at);
}
new MutationObserver(ui).observe($('card'), {
  attributes: true,
  attributeFilter: ['hidden', 'data-home'],
  childList: true,
  subtree: true,
});
export const pick = () => {
  setSeq(null);
  flow.played = false;
  putUp(piece());
  const l = lesson();
  card(l && !flow.part ? l : null);
};
export const intro = () => {
  const l = lesson();
  say(l.t.replace(/^\d+\. /, ''));
};

// After a finished run in a lesson: offer the next part, or tick the lesson off and offer the next one.
export function done(won) {
  flow.redo = '';
  const l = lesson();
  if (!l) return;
  (save.pd[l.id] = save.pd[l.id] || {})[flow.part] = 1;
  earn(`${l.id}.${flow.part}`, count(won));
  const nx = LESSONS[LESSONS.indexOf(l) + 1];
  if (flow.part < l.parts.length - 1) {
    flow.pending = 'part';
    $('small').textContent += ` Next: ${l.parts[flow.part + 1].t.split(',')[0]}.`;
  } else {
    save.done[l.id] = 1;
    store();
    ticks();
    flow.pending = nx ? 'lesson' : 'first';
    $('small').textContent += !nx
      ? ' Lesson done. That is the whole path so far.'
      : ` Lesson done. Next: ${isOpen(venueOf(nx.id)) ? nx.t.replace(/^\d+\. /, '') : 'the gig'}.`;
  }
  buttons();
  fit();
}

// The Play button, or a key at the top of the keyboard.
export function next() {
  if (g || flow.busy) return;
  if (flow.pending === 'gig') return path();
  if (homeOn) {
    if (view === 'path') return tapStop(at);
    const l = lesson();
    if (l && !flow.part && !flow.pending) return card(l);
    card(null);
  }
  if (flow.pending === 'part') {
    flow.part++;
    pick();
    return play();
  }
  if (flow.pending === 'first') {
    flow.part = 0;
    pick();
    return intro();
  }
  if (flow.pending === 'lesson') {
    const nx = LESSONS[LESSONS.indexOf(lesson()) + 1];
    if (!isOpen(venueOf(nx.id))) return path(); // the gig comes first
    save.piece = $('piece').value = nx.id;
    store();
    flow.part = 0;
    pick();
    return intro();
  }
  play();
}

// The Again button, or a key at the bottom of the keyboard.
export function again() {
  if (g || flow.busy) return;
  if (flow.pending === 'gig') {
    gig(flow.lastGig);
    return play();
  }
  flow.redo = flow.pending;
  play();
}
export function choose(id) {
  save.piece = $('piece').value = id;
  store();
  flow.part = 0;
  pick();
  if (lesson()) return intro();
  const b = save.best[save.piece];
  say(save.piece === '?' ? 'A surprise scale' : short(cur), b ? `♩ ${b}` : '');
}
$('piece').onchange = e => choose(e.target.value);
$('play').onclick = next;
$('again').onclick = again;
