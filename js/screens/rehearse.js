// The rehearsal: what do you want to practise? The warm-up is the large card, and under it is a sign for each kind of practice.
// The songbook is one of them. A tap on a kind opens the list of it, and a tap there leads to the page that tells about the piece (play/rehearsal.js). Nothing here is locked.

import {$, flow, g, save} from '../state.js';
import {EARLINES} from '../content/ear.js';
import {byId} from '../content/pieces.js';
import {LINES, READ} from '../content/reading.js';
import {CH, SC, SC1} from '../content/scales.js';
import {GROUPS} from '../content/songbook.js';
import {ROOM, VENUE} from '../content/venues.js';
import {KINDS, gigNow} from '../content/why.js';
import {esc, ic, tableau} from '../draw/art.js';
import {standing} from '../draw/places.js';
import {due, levelFor} from '../play/keys.js';
import {lastOpen} from '../play/progress.js';
import {canMix, mixKeys, offRehearsal, practise, warmup, warmupSays} from '../play/rehearsal.js';
import {pick, ui} from './cards.js';
import {setView} from './home.js';
import {menu} from './menu.js';

let on = 'scales'; // the list that is open, or was last

function up(name, html) {
  setView(name);
  $('card').hidden = false;
  $('card').dataset.home = name;
  $('ctext').textContent = '';
  $('ckeys').innerHTML = html;
  ui();
}
// from anywhere: whatever was played is put away first
function arrive(show) {
  if (g || flow.busy) return;
  menu(false);
  offRehearsal();
  $('res').hidden = true;
  pick();
  show();
}
export const openRehearsal = () => arrive(pickPage);
export const openList = () => arrive(list);

// ---------- what do you want to practise? ----------
// you at the piano, near, in a window so many times wider than high
function near(wide) {
  const h = Math.min(236, 700 / wide),
    w = h * wide;
  return [Math.max(4, standing(ROOM, 2).you[0] - w / 2), 254 - h, w, h];
}
export function pickPage() {
  up(
    'pick',
    `<div class="pick"><button class="next" data-warmup><em></em><span><b>Warm up</b><small>${warmupSays()}</small></span><i class="go">${ic('play')}</i></button>` +
      `<div class="kinds">${KINDS.map(({id, name, icon}) => `<button data-list="${id}">${ic(icon)}<b>${name}</b></button>`).join('')}</div></div>`,
  );
  const em = $('ckeys').querySelector('em'),
    size = [em.clientWidth, em.clientHeight];
  em.innerHTML = tableau(ROOM, size, 0, {only: [-1], view: near(size[0] / size[1])});
}

// ---------- the list of one kind ----------
// Each row: the id of a piece and its name. Groups without a row are left out.
const KEY = p =>
  p.t
    .split(',')[0]
    .replace(/ (harmonic )?(major|minor)( scale)?$/, (_, h, m) => ' ' + m)
    .replace(/^Chords in /, '');
function keys(pieces) {
  const known = pieces.filter(levelFor),
    first = due(pieces),
    row = p => ({id: p.id, t: KEY(p)});
  return [
    ['Two or three keys in turn', canMix(pieces) ? [{id: 'mix', t: 'Mix the keys you know'}] : []],
    ['Not played for the longest', first && known.length > 1 ? [row(first)] : []],
    ['Keys you know', known.filter(p => known.length < 2 || p !== first).map(row)],
    ['New keys', pieces.filter(p => !levelFor(p)).map(row)],
  ];
}
const twoOctaves = SC.map(p => p.id);
const group = name => GROUPS.find(x => x.name === name).all;
const lines = (head, all) => [head, all.map(({id, t}) => ({id, t}))];
const LISTS = {
  scales: () => [...keys(SC1), ['Two octaves', group('Scales').filter(p => twoOctaves.includes(p.id))]],
  chords: () => keys(CH),
  read: () => [lines('New bars to read', LINES), lines('One note at a time', READ)],
  ear: () => [lines('Where your hand is', EARLINES)],
  pieces() {
    const {gig, own} = VENUE[lastOpen()],
      ids = [...gig, ...(own && save.song ? [own] : [])],
      all = group('Tunes'),
      rest = all.filter(p => !ids.includes(p.id));
    return [
      [`For your ${gigNow()}`, ids.map(id => all.find(p => p.id === id) || byId(id))],
      ['Songs you know', rest.filter(p => save.fin[p.id])],
      ['New songs', rest.filter(p => !save.fin[p.id])],
    ];
  },
};
export function list() {
  const {name, what} = KINDS.find(k => k.id === on);
  up(
    'list',
    `<div class="choose"><header><h2>${name}</h2><p>${what}</p></header><div class="songs">${LISTS[on]()
      .filter(([, rows]) => rows.length)
      .map(
        ([head, rows]) =>
          `<h3>${head}</h3>` +
          rows.map(({id, t}) => `<button data-practise="${id}"><span>${esc(t)}</span></button>`).join(''),
      )
      .join('')}</div></div>`,
  );
}

$('card').addEventListener('click', e => {
  if (g || flow.busy) return;
  const hit = q => e.target.closest(q)?.dataset;
  if (hit('[data-warmup]')) return warmup();
  if (hit('[data-list]')) {
    on = hit('[data-list]').list;
    return list();
  }
  if (hit('[data-practise]')) {
    const id = hit('[data-practise]').practise;
    if (id === 'mix') return mixKeys(on === 'chords' ? CH : SC1);
    practise(id);
  }
});
