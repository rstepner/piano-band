// The rehearsal: the warm-up is the large card, and under it are the signs of the songbook, the chase (js/chase/) and the wheel of keys.
// The songbook has the lines to read and the tunes by ear too, and there you can add songs from your own files (content/musicxml.js). A tap on a piece leads to the page that tells about it (play/rehearsal.js).
// The wheel of keys, for one scale or its chords, opens from its sign here and from your profile (home.js).
// Only what your lessons have come to is here, and the rest comes as you reach it: kindOpen() and its neighbours in play/progress.js.

import {$, flow, g, save, to} from '../state.js';
import {addSong, addedSong, addedSongs, dropSong, isAdded} from '../content/added.js';
import {openChase} from '../chase/chase.js';
import {fromSign} from '../chase/daily.js';
import {taughtAt} from '../content/asks.js';
import {EARLINES} from '../content/ear.js';
import {LESSONS} from '../content/lessons.js';
import {readFile} from '../content/musicxml.js';
import {byId, hasRoad, short} from '../content/pieces.js';
import {ahead} from '../content/path.js';
import {LINES, READ} from '../content/reading.js';
import {CH, SC1} from '../content/scales.js';
import {SONGBOOK} from '../content/pieces.js';
import {ROOM, VENUE} from '../content/venues.js';
import {newSongs} from '../play/beyond.js';
import {brings, gigNow} from '../play/why.js';
import {esc, ic, tableau} from '../draw/art.js';
import {standing} from '../draw/places.js';
import {wheel} from '../draw/wheel.js';
import {LEVELS, due, levelFor} from '../play/keys.js';
import {
  canChase,
  earOpen,
  ended,
  inBook,
  keyOpen,
  kindOpen,
  lastOpen,
  levelNow,
  lineOpen,
  ready,
  tuneOf,
} from '../play/progress.js';
import {canMix, mixKeys, practise, putAway, warmup, warmupSays} from '../play/rehearsal.js';
import {openPage, view} from './page.js';
import {many} from '../util.js';

let on = 'pieces'; // the list that is open, or was last: the songbook, or the wheel of the scales or the chords

// from anywhere: whatever was played is put away first. The bookings open this way too.
export function arrive(show) {
  if (g || flow.busy) return;
  putAway();
  show();
}
export const openRehearsal = () => arrive(pickPage);
export const openList = () => arrive(list);
export const openSongbook = () => {
  on = 'pieces';
  arrive(list);
};
// A key of the wheel: its scale or its chords, whichever you left longest. Before the lesson with the scale there are only chords.
// from: the page it was opened from, your profile or the rehearsal. The way back leads there.
let wheelFrom = 'keys';
export const fromProfile = () => wheelFrom === 'keys';
export const openKey = (k, from = 'keys') => {
  const chords = !kindOpen('scales') || CH.includes(due([byId(k + '1'), byId('ch' + k)]));
  on = kindOpen('chords') && chords ? 'chords' : 'scales';
  key = k;
  wheelFrom = from;
  arrive(list);
};
// the sign of the rehearsal: the key you left longest. When none has a level yet, the first one that is open, or C
const canKeys = () => kindOpen('scales') || kindOpen('chords');
function openKeys() {
  const open = Object.keys(WHEELS)
      .filter(kindOpen)
      .flatMap(kind => WHEELS[kind])
      .filter(keyOpen),
    p = due(open) || open[0]; // none: the lesson had its chords as a piece of its own
  openKey(p ? keyOf(p) : 'C', 'pick');
}

// ---------- the page of the rehearsal ----------
// you at the piano, near, in a window so many times wider than high
function near(wide) {
  const h = Math.min(236, 700 / wide),
    w = h * wide;
  return [Math.max(4, standing(ROOM, 2).you[0] - w / 2), 254 - h, w, h];
}
export function pickPage() {
  openPage(
    'pick',
    `<div class="pick"><button class="next" data-warmup><em></em><span><b>Warm up</b><small>${warmupSays()}</small></span><i>${ic('play')}</i></button>` +
      `<div class="kinds"><button data-list="pieces">${ic('book')}<b>Songbook</b></button>${canChase() ? `<button data-chase>${ic('chase')}<b>Chase</b></button>` : ''}${canKeys() ? `<button data-keys>${ic('scales')}<b>Keys</b></button>` : ''}${canChase() ? '' : '<p>More comes with your lessons.</p>'}</div></div>`,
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
// the tunes you can play: those that are yours, and those of the lessons before the one the dream put you at
const known = () => {
  const from = LESSONS.findIndex(l => l.id === save.from),
    skipped = LESSONS.slice(0, Math.max(0, from));
  return [...Object.keys(save.mine).map(byId), ...skipped.map(tuneOf)].filter(p => p && !p.kind);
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
      news = `${song.t} is in: ${bars} bars, ${many(n, 'part')} to learn.`;
      if (lost) news += ` ${many(lost, 'very fast note')} left out.`;
      if (odd) news += ` ${many(odd, 'short bar')} filled up.`;
      news += ' ' + ahead(addedSong(id), known());
    } else news = 'There is no room for this song. Delete one you added.';
  } catch (e) {
    news = e.constructor === Error ? e.message : 'This file could not be read.';
  }
  $('file').value = ''; // the same file can be chosen again
  if (view() === 'list' && on === 'pieces' && !g && !flow.busy) list(news);
};

// ---------- the songbook ----------
// Rows: the id of a piece and its name. Heads without a row are left out. The lines to read and the tunes by ear wait for their lesson.
function songs() {
  const {gig, own} = VENUE[lastOpen()],
    ids = [...gig, ...(own && save.song ? [own] : [])],
    l = levelNow(),
    here = LESSONS.indexOf(l) + ready(l), // the lessons before this one are behind you. The tune of the lesson you are at comes with that lesson
    open = SONGBOOK.filter(p => inBook(p.id) && (save.fin[p.id] || taughtAt(p.id) < here)),
    rest = open.filter(p => !ids.includes(p.id)),
    [read, ear] = ['read', 'ear'].map(kindOpen);
  return [
    ['Songs you added', addedSongs().map(p => ({...p, added: true}))],
    [ended() ? 'From your last concert' : `For your ${gigNow()}`, open.filter(p => ids.includes(p.id))],
    ['Songs you know', rest.filter(p => save.fin[p.id])],
    ['New songs', newSongs()],
    ['New bars to read', LINES.filter(x => read && lineOpen(x.id))],
    ['One note at a time', READ.filter(x => read && lineOpen(x.id))],
    ['Play it back by ear', EARLINES.filter((_, i) => ear && earOpen(i))],
  ];
}
// news: in place of the line under the name
export function list(news) {
  if (WHEELS[on]) return keyPage();
  openPage(
    'list',
    `<div class="choose"><header><h2>Songbook</h2><p role="status">${esc(news || 'Real music, start to end')}</p><button data-add aria-label="Add a song">${ic('plus')}<b>Add a song</b></button></header><div class="songs">${songs()
      .filter(([, rows]) => rows.length)
      .map(([head, rows]) => `<h3>${head}</h3>` + rows.map(row).join(''))
      .join('')}</div></div>`,
  );
}

// ---------- the wheel of keys ----------
// It fills in as your keys grow. One key is chosen, at first the one you tapped on your profile or the one you left longest, and beside it stands what it brings next.
const WHEELS = {scales: SC1, chords: CH};
let key = ''; // the chosen one, as 'Am'
const keyOf = p => p.of.replace(/^ch/, '');
function keyPage() {
  const pieces = WHEELS[on],
    at = k => pieces.find(p => keyOf(p) === k),
    p = at(key),
    other = on === 'scales' ? 'chords' : 'scales',
    level = levelFor(p),
    name = p =>
      p.t
        .split(',')[0]
        .replace(' harmonic', '')
        .replace(/^Chords in (.*)/, '$1 chords');
  openPage(
    'list',
    `<div class="keyring">${wheel(
      k => [levelFor(at(k))],
      k => `data-key="${k}" aria-pressed="${k === key}" aria-label="${name(at(k))}, ${levelFor(at(k))} of ${LEVELS}"`,
      key,
      k => keyOpen(at(k)),
    )}<div><h2>${name(p)}</h2><p>${level ? (level < LEVELS ? `Next: ${brings(p, level + 1)}.` : 'All five pieces are yours.') : 'New to you. One steady round makes it yours.'}</p>` +
      `<button class="go" data-practise="${p.id}" aria-label="Practise ${name(p)}">${ic('play')}</button>` +
      `<span>${canMix(pieces) ? '<button data-practise="mix">Mix the keys you know</button>' : ''}${on === 'scales' ? `<button data-practise="${key}">Two octaves</button>` : ''}${kindOpen(other) ? `<button data-list="${other}">Its ${other === 'chords' ? 'chords' : 'scale'}</button>` : ''}</span></div></div>`,
  );
}

$('card').addEventListener('click', e => {
  if (g || flow.busy) return;
  const hit = q => e.target.closest(q)?.dataset;
  if (hit('[data-warmup]')) return warmup();
  if (hit('[data-chase]')) return openChase(fromSign);
  if (hit('[data-keys]')) return openKeys();
  if (hit('[data-list]')) {
    on = hit('[data-list]').list;
    going = '';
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
    // a song you added has a road of its own, and so has one that no lesson teaches, until you played it once
    isAdded(id) || (hasRoad(id) && !save.fin[id]) ? to.openPlace(id) : practise(id);
  }
});
// Enter or Space on a key of a wheel, here and on your profile, is a tap on it
$('card').addEventListener('keydown', e => {
  const k = e.target.closest('.circle g');
  if (!k || (e.key !== 'Enter' && e.key !== ' ')) return;
  e.preventDefault();
  if (e.repeat) return;
  k.dispatchEvent(new MouseEvent('click', {bubbles: true}));
  // the wheel here is drawn anew: stay on the key
  if (k.dataset.key) $('ckeys').querySelector(`[data-key="${key}"]`)?.focus();
});
Object.assign(to, {openRehearsal, openList, openSongbook});
