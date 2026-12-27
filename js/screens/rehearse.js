// The rehearsal: what do you want to practise? The warm-up is the large card, and under it is a sign for each kind of practice.
// The songbook is one of them, and there you can add songs from your own files (content/musicxml.js). A tap on a kind opens the list of it, and a tap there leads to the page that tells about the piece (play/rehearsal.js). Nothing here is locked.

import {$, flow, g, save} from '../state.js';
import {addSong, addedSong, addedSongs, dropSong, isAdded} from '../content/added.js';
import {EARLINES} from '../content/ear.js';
import {readFile} from '../content/musicxml.js';
import {byId} from '../content/pieces.js';
import {LINES, READ} from '../content/reading.js';
import {CH, SC1} from '../content/scales.js';
import {GROUPS} from '../content/songbook.js';
import {ROOM, VENUE} from '../content/venues.js';
import {KINDS, brings, gigNow} from '../content/why.js';
import {esc, ic, tableau} from '../draw/art.js';
import {standing} from '../draw/places.js';
import {wheel} from '../draw/wheel.js';
import {LEVELS, due, levelFor} from '../play/keys.js';
import {lastOpen} from '../play/progress.js';
import {canMix, mixKeys, offRehearsal, practise, warmup, warmupSays} from '../play/rehearsal.js';
import {pick, ui} from './cards.js';
import {openPlace, setView} from './home.js';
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

// ---------- your own songs ----------
let going = ''; // the song you may be about to take out: a second tap does it
const row = ({id, t, added}) => {
  const play = `<button data-practise="${id}"><span>${esc(t)}</span></button>`;
  if (!added) return play;
  return id === going
    ? `<div class="mine"><button data-keep>Keep</button><button data-drop="${id}">Delete</button></div>`
    : `<div class="mine">${play}<button data-going="${id}" aria-label="Delete ${esc(t)}">${ic('close')}</button></div>`;
};
// No list of file types: a phone would grey out the ones it does not know.
document.body.insertAdjacentHTML('beforeend', '<input type="file" id="file" hidden>');
$('file').onchange = async () => {
  const [file] = $('file').files;
  if (!file) return;
  let news;
  try {
    const {song, bars, lost, odd} = await readFile(await file.arrayBuffer(), file.name),
      id = addSong(song);
    if (id) {
      const n = addedSong(id).parts.length;
      news = `${song.t} is in: ${bars} bars, ${n} part${n > 1 ? 's' : ''} to learn.`;
      if (lost) news += ` ${lost} very fast note${lost > 1 ? 's' : ''} left out.`;
      if (odd) news += ` ${odd} short bar${odd > 1 ? 's' : ''} filled up.`;
    } else news = 'There is no room for this song. Delete one you added.';
  } catch (e) {
    news = e.constructor === Error ? e.message : 'This file could not be read.';
  }
  $('file').value = ''; // the same file can be chosen again
  if ($('card').dataset.home === 'list' && on === 'pieces' && !g && !flow.busy) list(news);
};

// ---------- the list of one kind ----------
// Scales and chords have the wheel of keys. The others have rows: the id of a piece and its name. Groups without a row are left out.
const group = name => GROUPS.find(x => x.name === name).all;
const lines = (head, all) => [head, all.map(({id, t}) => ({id, t}))];
const LISTS = {
  read: () => [lines('New bars to read', LINES), lines('One note at a time', READ)],
  ear: () => [lines('Where your hand is', EARLINES)],
  pieces() {
    const {gig, own} = VENUE[lastOpen()],
      ids = [...gig, ...(own && save.song ? [own] : [])],
      all = group('Tunes'),
      rest = all.filter(p => !ids.includes(p.id));
    return [
      ['Songs you added', addedSongs().map(p => ({...p, added: true}))],
      [`For your ${gigNow()}`, ids.map(id => all.find(p => p.id === id) || byId(id))],
      ['Songs you know', rest.filter(p => save.fin[p.id])],
      ['New songs', rest.filter(p => !save.fin[p.id])],
    ];
  },
};
// news: in place of the line under the name
export function list(news) {
  if (WHEELS[on]) return keyPage();
  const {name, what} = KINDS.find(k => k.id === on);
  up(
    'list',
    `<div class="choose"><header><h2>${name}</h2><p role="status">${esc(news || what)}</p>${on === 'pieces' ? `<button data-add aria-label="Add a song">${ic('plus')}<b>Add a song</b></button>` : ''}</header><div class="songs">${LISTS[
      on
    ]()
      .filter(([, rows]) => rows.length)
      .map(([head, rows]) => `<h3>${head}</h3>` + rows.map(row).join(''))
      .join('')}</div></div>`,
  );
}

// ---------- the wheel of keys ----------
// It fills in as your keys grow. One key is chosen, at first the one you left longest, and beside it stands what it brings next.
const WHEELS = {scales: SC1, chords: CH};
let key = ''; // the chosen one, as 'Am'
const keyOf = p => p.of.replace(/^ch/, '');
function keyPage() {
  const pieces = WHEELS[on],
    at = k => pieces.find(p => keyOf(p) === k),
    p = at(key) || due(pieces) || pieces[0],
    level = levelFor(p),
    name = p =>
      p.t
        .split(',')[0]
        .replace(' harmonic', '')
        .replace(/^Chords in (.*)/, '$1 chords');
  key = keyOf(p);
  up(
    'list',
    `<div class="keyring">${wheel(
      k => [levelFor(at(k))],
      k => `data-key="${k}" role="button" aria-label="${name(at(k))}, ${levelFor(at(k))} of ${LEVELS}"`,
      key,
    )}<div><h2>${name(p)}</h2><p>${level ? (level < LEVELS ? `Next: ${brings(p, level + 1)}.` : 'All five pieces are yours.') : 'New to you. One steady round makes it yours.'}</p>` +
      `<button class="go" data-practise="${p.id}" aria-label="Practise ${name(p)}">${ic('play')}</button>` +
      `<span>${canMix(pieces) ? '<button data-practise="mix">Mix the keys you know</button>' : ''}${on === 'scales' ? `<button data-practise="${key}">Two octaves</button>` : ''}</span></div></div>`,
  );
}

$('card').addEventListener('click', e => {
  if (g || flow.busy) return;
  const hit = q => e.target.closest(q)?.dataset;
  if (hit('[data-warmup]')) return warmup();
  if (hit('[data-list]')) {
    on = hit('[data-list]').list;
    key = going = '';
    return list();
  }
  if (hit('[data-add]')) return $('file').click();
  if (hit('[data-drop]')) dropSong(hit('[data-drop]').drop);
  if (hit('[data-going], [data-keep], [data-drop]')) {
    going = hit('[data-going]')?.going || '';
    return list();
  }
  if (hit('[data-key]')) {
    key = hit('[data-key]').key;
    return keyPage();
  }
  if (hit('[data-practise]')) {
    const id = hit('[data-practise]').practise;
    if (id === 'mix') return mixKeys(on === 'chords' ? CH : SC1);
    isAdded(id) ? openPlace(id) : practise(id); // a song you added has a road of its own
  }
});
