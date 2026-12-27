// The result, and the Play, Next and Again buttons.

import {$, cur, flow, g, save, setSeq, store} from '../state.js';
import {song} from '../music.js';
import {EARLINES} from '../content/ear.js';
import {SONGS} from '../content/songs.js';
import {CH, SC, SC1} from '../content/scales.js';
import {LINES, READ} from '../content/reading.js';
import {LESSONS, lesson} from '../content/lessons.js';
import {TUNES, piece, short} from '../content/pieces.js';
import {HALL, VENUE, venueOf} from '../content/venues.js';
import {ic, ringPic, starPic, tableau, who} from '../draw/art.js';
import {MEMBERS, SINGER} from '../draw/people.js';
import {band, fit, say} from '../draw/stage.js';
import {begin} from '../play/copy.js';
import {lifted} from '../play/keys.js';
import {how, pm, tempo} from '../play/modes.js';
import {play} from '../play/run.js';
import {between, counted, goOn, offRehearsal, partOver} from '../play/rehearsal.js';
import {joins} from '../play/finish.js';
import {PASS, dotsOf, earn, gigPassed, isOpen, near} from '../play/progress.js';
import {finale} from '../play/finale.js';
import {count} from '../play/score.js';
import {gig, putUp} from '../play/sets.js';
import {joined} from '../scenes/scenes.js';
export {met} from '../scenes/scenes.js';
import {FIRST, at, garageNext, homeOn, path, stepsDone, tapStop, setHomeOn, view} from './home.js';
import {choosing, startSet} from './setlist.js';

export const idle = () => say(short(cur));

// controls
const opt = (v, t) => `<option value="${v}">${t}</option>`;
const grp = (l, a) => `<optgroup label="${l}">${a.map(s => opt(s.id, s.t)).join('')}</optgroup>`;
$('piece').innerHTML =
  grp('Lessons', LESSONS) +
  grp('Read the notes', READ) +
  grp('Reading lines, fresh each time', LINES) +
  grp('Play it back by ear', EARLINES) +
  grp('Pieces', SONGS) +
  `<optgroup label="Scale game">${opt('?', 'Surprise scale')}</optgroup>` +
  grp(
    'Tunes from the lessons',
    TUNES.filter(t => !t.loop && /[bc]$/.test(t.id)),
  ) +
  grp('Chords', CH) +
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
  const l = ['part', 'lesson', 'first'].includes(flow.pending) && lesson(),
    steps = l && stepsDone(l);
  $('play').innerHTML = (flow.pending ? 'Next' : 'Play') + (steps ? ringPic(steps, flow.part) : ''); // the steps of the lesson so far
  $('play').setAttribute(
    'aria-label',
    $('play').textContent + (steps ? `, ${count(steps)} of ${steps.length} steps done` : ''),
  );
  $('again').hidden = !flow.pending;
};

// what covers the music goes: home, the keys, the result
export function card() {
  $('res').hidden = true;
  setHomeOn(false);
  delete $('card').dataset.home;
  $('card').hidden = true;
}

// the result: your stars over the band, Again and Next
document.body.insertAdjacentHTML('beforeend', '<section id="res" hidden aria-label="Result"></section>');
// Each star has the sign of what it is for, so one that is missing says what to work on.
export const STARS = [
  ['aim', 'Right first time'],
  ['even', 'Steady'],
  ['long', 'Long notes held'],
];

// Who comes next: a shadow that takes on its colours from the feet up, with a dot for each thing that brings them: the sign of the skill, gold once it is done. What this run did pops in.
// Nobody is shown when all are in, or when the next one cannot be found yet.
let had = MEMBERS.map((_, i) => dotsOf(i)); // the dots at the last result
function nextMember() {
  const was = had,
    i = band();
  had = MEMBERS.map((_, k) => dotsOf(k));
  if (i === MEMBERS.length || !near(i)) return '';
  const {name, icon, x, dots} = MEMBERS[i],
    [left, top, w, h] = [x - 102, 58, 204, 200],
    lit = (h * had[i]) / dots, // so much of them has its colours
    dot = (_, k) => `<i class="${k < had[i] ? 'ok' : ''}${k >= was[i] && k < had[i] ? ' pop' : ''}">${ic(icon)}</i>`;
  return (
    `<div class="nm" role="img" aria-label="Next: ${name.toLowerCase()}, ${had[i]} of ${dots}"><svg viewBox="${left} ${top} ${w} ${h}">${who(i, false)}` +
    (lit
      ? `<svg x="${left}" y="${top + h - lit}" width="${w}" height="${lit}" viewBox="${left} ${top + h - lit} ${w} ${lit}">${who(i, true)}</svg>`
      : '') +
    `</svg>` +
    `<div>${Array.from({length: dots}, dot).join('')}</div></div>`
  );
}

// won: which of the three stars. crowd: [stayed, room], drawn as heads in front of the stage
// signs: how the tune was touched, see touched() in touch.js
export function result(won, crowd, v = venueOf(save.piece), signs = []) {
  if (partOver()) return;
  let heads = '';
  if (crowd) {
    const N = Math.min(24, crowd[1]),
      s = Math.round((crowd[0] / crowd[1]) * N),
      along = band() > SINGER ? 536 : 482; // the stage is longer with the singer on it
    heads = [...Array(N)]
      .map((_, i) => {
        const row = i % 2,
          x = -46 + (i + 0.5) * (along / N),
          y = row ? 250 : 240;
        return `<g class="hed${(i * 7) % N < s ? '' : ' gone'}"><circle cx="${x}" cy="${y - 13}" r="9"/><path d="M${x - 14} 256q0-${256 - y + 4} 14-${256 - y + 4}t14 ${256 - y + 4}z"/></g>`;
      })
      .join('');
  }
  $('res').style.setProperty('--c', VENUE[v].hue);
  $('res').innerHTML =
    `<div class="won">${STARS.map(([icon, what], i) => starPic(icon, `${what}: ${won[i] ? 'star' : 'no star'}`, won[i])).join('')}</div>` +
    (signs.length
      ? `<div class="touch">${signs.map(([icon, what, ok]) => `<i class="${ok ? 'ok' : ''}" role="img" aria-label="${what}: ${ok ? 'yes' : 'not yet'}">${ic(icon)}</i>`).join('')}</div>`
      : '') +
    nextMember() +
    `<div class="rp">${tableau(band(), {up: true, extra: heads})}</div>`;
  $('setup').classList.toggle('retry', count(won) < PASS); // the big button is Again
  const more = song(cur) && !crowd && count(won) >= PASS && how(cur).lead && lifted(cur) > tempo(cur);
  $('faster').hidden = !more;
  if (more) {
    $('faster').innerHTML = `${ic('bpm')}<s>${tempo(cur)}</s>${ic('next')}${lifted(cur)}`;
    $('faster').setAttribute('aria-label', `Again, faster: ${lifted(cur)} beats a minute`);
  }
  $('res').hidden = false;
  ui();
  meet();
}

export const meet = () => joins.splice(0).forEach(i => joined(i, venueOf(save.piece)));

// which of these screens is up
export function ui() {
  const c = $('card'),
    h = c.dataset.home;
  const at = !c.hidden ? (h === 'path' ? 'home' : 'keys') : $('res').hidden ? '' : 'res';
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
  card();
};
export const intro = () => {
  const l = lesson();
  say(l.t.replace(/^\d+\. /, ''));
};

// After a finished run in a lesson: offer the next part, or tick the lesson off and offer the next one.
export function done(won) {
  flow.redo = '';
  if (counted(won)) return;
  const l = lesson();
  if (!l) {
    if (at === FIRST) flow.pending = 'road';
    return buttons();
  }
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
  // a new member came, and another one can come soon: that first, and then the lesson goes on
  if (joins.length && garageNext()) flow.pending = 'road';
  buttons();
  fit();
}

// The Play button, or a key at the top of the keyboard.
export function next() {
  if (g || flow.busy) return;
  if (between()) return goOn();
  if (choosing()) return startSet();
  if (flow.pending === 'gig' && flow.lastGig === HALL && gigPassed(HALL)) {
    finale(); // the last concert went well
    return play();
  }
  if (['gig', 'road', 'lesson', 'first'].includes(flow.pending)) return path(); // a lesson is over: see the road move on
  if (homeOn) {
    if (view === 'path') return tapStop(at);
    card();
  }
  if (flow.pending === 'part') {
    flow.part++;
    pick();
    return play();
  }
  begin();
}

// The Again button, or a key at the bottom of the keyboard.
export function again() {
  if (g || flow.busy || choosing()) return;
  if (flow.pending === 'gig') {
    gig(flow.lastGig);
    return play();
  }
  flow.redo = flow.pending;
  play();
}
// You know the scale of this key well, so the band can take the tune faster. It stays that way until you change it on the pause panel.
$('faster').onclick = () => {
  if (g || flow.busy) return;
  pm(cur).bpm = lifted(cur);
  store();
  again();
};
export function choose(id) {
  offRehearsal();
  save.piece = $('piece').value = id;
  store();
  flow.part = 0;
  pick();
  if (lesson()) return intro();
  const b = save.piece !== '?' && save.best[cur.id];
  say(save.piece === '?' ? 'A surprise scale' : short(cur), b ? `♩ ${b}` : '');
}
$('piece').onchange = e => choose(e.target.value);
$('play').onclick = next;
$('again').onclick = again;
