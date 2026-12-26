// The lesson card, the result, and the Play, Next and Again buttons.

import {$, cur, flow, g, save, setCur, setMd, setSeq, store} from '../state.js';
import {SONGS} from '../content/songs.js';
import {CH, SC, SC1} from '../content/scales.js';
import {LINES, READ} from '../content/reading.js';
import {LESSONS, lesson} from '../content/lessons.js';
import {TUNES, piece, short} from '../content/pieces.js';
import {HUE, venueOf} from '../content/venues.js';
import {ic, tableau} from '../draw/art.js';
import {thing} from '../draw/card-art.js';
import {draw} from '../draw/sheet.js';
import {band, fit, say} from '../draw/stage.js';
import {play} from '../play/run.js';
import {joins} from '../play/finish.js';
import {gig} from '../play/sets.js';
import {joined} from '../scenes/scenes.js';
export {met} from '../scenes/scenes.js';
import {homeOn, path, setHomeOn, view} from './home.js';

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

// the result: the band, a few numbers, Again and Next
document.body.insertAdjacentHTML('beforeend', '<section id="res" hidden aria-label="Result"></section>');
const chipOf = ([icon, val, label, star]) =>
  `<div class="rc" role="img" aria-label="${label}: ${val}">${ic(icon)}<b>${val}</b>${star ? '<svg class="best" viewBox="-52 -52 104 104"><path d="M0-48L13-15 48-12 21 11 30 46 0 27-30 46-21 11-48-12-13-15z"/></svg>' : ''}</div>`;
export const slipChip = n => [n ? 'no' : 'ok', n, 'Slips'];

// chips: [icon, number, what it is, new best]. crowd: [stayed, room], drawn as heads in front of the stage
export function result(chips, crowd, v = venueOf(save.piece)) {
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
  const half = Math.ceil(chips.length / 2),
    set = a => `<div class="rs">${a.map(chipOf).join('')}</div>`;
  $('res').style.setProperty('--c', HUE[v]);
  $('res').innerHTML =
    set(chips.slice(0, half)) +
    `<div class="rp">${tableau(band(), {up: true, extra: heads})}</div>` +
    set(chips.slice(half));
  said.takeRecords();
  $('res').hidden = false;
  ui();
  meet();
}

// anything new to say belongs on the stage, so it takes the result down
const said = new MutationObserver(() => {
  $('res').hidden = true;
  ui();
});
said.observe($('big'), {childList: true});
export const meet = () => joins.splice(0).forEach(i => joined(i, venueOf(save.piece)));

// which of these screens is up
export function ui() {
  const c = $('card'),
    h = c.dataset.home;
  const at = !c.hidden
    ? h === 'path'
      ? view === 'path'
        ? 'home'
        : 'level'
      : h
        ? 'keys'
        : $('ckeys').querySelector('.sk')
          ? 'num'
          : 'card'
    : $('res').hidden
      ? ''
      : 'res';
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
  setMd({hand: 'b', slip: false});
  flow.played = false;
  flow.pending = flow.redo = '';
  setCur(piece());
  draw(cur);
  $('prog').style.width = 0;
  buttons();
  const l = lesson();
  card(l && !flow.part ? l : null);
};
export const intro = () => {
  const l = lesson();
  say(l.t.replace(/^\d+\. /, ''));
};

// After a finished run in a lesson: offer the next part, or tick the lesson off and offer the next one.
export function done() {
  flow.redo = '';
  const l = lesson();
  if (!l) return;
  (save.pd[l.id] = save.pd[l.id] || {})[flow.part] = 1;
  store();
  const nx = LESSONS[LESSONS.indexOf(l) + 1];
  if (flow.part < l.parts.length - 1) {
    flow.pending = 'part';
    $('small').textContent += ` Next: ${l.parts[flow.part + 1].t.split(',')[0]}.`;
  } else {
    save.done[l.id] = 1;
    store();
    ticks();
    flow.pending = nx ? 'lesson' : 'first';
    $('small').textContent += nx
      ? ` Lesson done. Next: ${nx.t.replace(/^\d+\. /, '')}.`
      : ' Lesson done. That is the whole path so far.';
  }
  buttons();
  fit();
}

// The Play button, or a key at the top of the keyboard.
export function next() {
  if (g || flow.busy) return;
  if (flow.pending === 'gig') return path();
  if (homeOn) {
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
    save.piece = $('piece').value = LESSONS[LESSONS.indexOf(lesson()) + 1].id;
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
