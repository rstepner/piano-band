// The rehearsal: what do you want to practise? The warm-up is the large card, and under it is a sign for each kind of practice, with the chase (js/chase/) as the last.
// The songbook is one of them, and there you can add songs from your own files (content/musicxml.js). A tap on a kind opens the list of it, and a tap there leads to the page that tells about the piece (play/rehearsal.js).
// Only what your lessons have come to is here, and the rest comes as you reach it: kindOpen() and its neighbours in play/progress.js.

import {$, flow, g, save, to} from '../state.js';
import {addSong, addedSong, addedSongs, dropSong, isAdded} from '../content/added.js';
import {openChase} from '../chase/chase.js';
import {fromSign} from '../chase/daily.js';
import {BOOKINGS} from '../content/bookings.js';
import {EARLINES} from '../content/ear.js';
import {LESSONS} from '../content/lessons.js';
import {readFile} from '../content/musicxml.js';
import {byId, short} from '../content/pieces.js';
import {ahead} from '../content/path.js';
import {LINES, READ} from '../content/reading.js';
import {CH, SC1} from '../content/scales.js';
import {SONGBOOK} from '../content/pieces.js';
import {ROOM, VENUE} from '../content/venues.js';
import {KINDS, brings, gigNow} from '../play/why.js';
import {esc, ic, tableau} from '../draw/art.js';
import {standing} from '../draw/places.js';
import {wheel} from '../draw/wheel.js';
import {LEVELS, due, levelFor} from '../play/keys.js';
import {canChase, earOpen, keyOpen, kindOpen, lastOpen, levelNow, lineOpen, ready, tuneOf} from '../play/progress.js';
import {canMix, mixKeys, practise, putAway, warmup, warmupSays} from '../play/rehearsal.js';
import {openPage, view} from './page.js';
import {many} from '../util.js';

let on = 'scales'; // the list that is open, or was last

// from anywhere: whatever was played is put away first. The bookings open this way too.
export function arrive(show) {
  if (g || flow.busy) return;
  putAway();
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
  const kinds = KINDS.filter(({id}) => kindOpen(id));
  openPage(
    'pick',
    `<div class="pick"><button class="next" data-warmup><em></em><span><b>Warm up</b><small>${warmupSays()}</small></span><i>${ic('play')}</i></button>` +
      `<div class="kinds">${kinds.map(({id, name, icon}) => `<button data-list="${id}">${ic(icon)}<b>${name}</b></button>`).join('')}${canChase() ? `<button data-chase>${ic('chase')}<b>Chase</b></button>` : ''}${kinds.length < KINDS.length ? '<p>More comes with your lessons.</p>' : ''}</div></div>`,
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

// ---------- the list of one kind ----------
// The songbook shows no grade, so the new songs stand in the order of the lessons: this is the place of the one that teaches the song.
// One that no lesson has goes by the venue whose gig it is in, a booking by its level (content/bookings.js), and any other by the lesson that teaches what it asks for (ASKS), or the one with the tune of its name.
const ASKS = {
  star: 'L4b', // six notes, so the hand moves: the C scale
  L11b: 'joyD', // in D major, right hand alone
};
function taughtAt(id) {
  const lessonWith = f => LESSONS.find(l => l.parts.some(f))?.id,
    venue = VENUE.find(v => v.gig.includes(id) || v.own === id),
    job = BOOKINGS.find(p => p.id === id),
    at =
      lessonWith(p => p.id === id) ||
      LESSONS.findLast(l => l.parts.some(p => p.whole === id))?.id || // its last layer
      venue?.ids.at(-1) || // known by the last lesson of the set
      (job
        ? job.level < 3
          ? VENUE[job.level].ids.at(-1) // level 1 ends with the second venue, level 2 with the third
          : VENUE[job.opens - 1].ids.at(-1) // level 3 is all the rest, so by where your career must be
        : lessonWith(p => p.id === ASKS[id] || (p.t && short(p) === short(byId(id))))),
    place = LESSONS.findIndex(l => l.id === at);
  return place < 0 ? Infinity : place; // one with no place at all is never new to you
}

// Scales and chords have the wheel of keys. The others have rows: the id of a piece and its name. Heads without a row are left out.
const lines = (head, all) => [head, all.map(({id, t}) => ({id, t}))];
const LISTS = {
  read: () => [
    lines(
      'New bars to read',
      LINES.filter(x => lineOpen(x.id)),
    ),
    lines(
      'One note at a time',
      READ.filter(x => lineOpen(x.id)),
    ),
  ],
  ear: () => [
    lines(
      'Where your hand is',
      EARLINES.filter((_, i) => earOpen(i)),
    ),
  ],
  pieces() {
    const {gig, own} = VENUE[lastOpen()],
      ids = [...gig, ...(own && save.song ? [own] : [])],
      l = levelNow(),
      here = LESSONS.indexOf(l) + ready(l), // the lessons before this one are behind you. The tune of the lesson you are at comes with that lesson
      open = SONGBOOK.filter(p => save.fin[p.id] || taughtAt(p.id) < here),
      rest = open.filter(p => !ids.includes(p.id));
    return [
      ['Songs you added', addedSongs().map(p => ({...p, added: true}))],
      [`For your ${gigNow()}`, open.filter(p => ids.includes(p.id))],
      ['Songs you know', rest.filter(p => save.fin[p.id])],
      ['New songs', rest.filter(p => !save.fin[p.id]).sort((a, b) => taughtAt(a.id) - taughtAt(b.id))],
    ];
  },
};
// news: in place of the line under the name
export function list(news) {
  if (WHEELS[on]) return keyPage();
  const {name, what} = KINDS.find(k => k.id === on);
  openPage(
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
  openPage(
    'list',
    `<div class="keyring">${wheel(
      k => [levelFor(at(k))],
      k => `data-key="${k}" aria-pressed="${k === key}" aria-label="${name(at(k))}, ${levelFor(at(k))} of ${LEVELS}"`,
      key,
      k => keyOpen(at(k)),
    )}<div><h2>${name(p)}</h2><p>${level ? (level < LEVELS ? `Next: ${brings(p, level + 1)}.` : 'All five pieces are yours.') : 'New to you. One steady round makes it yours.'}</p>` +
      `<button class="go" data-practise="${p.id}" aria-label="Practise ${name(p)}">${ic('play')}</button>` +
      `<span>${canMix(pieces) ? '<button data-practise="mix">Mix the keys you know</button>' : ''}${on === 'scales' ? `<button data-practise="${key}">Two octaves</button>` : ''}</span></div></div>`,
  );
}

$('card').addEventListener('click', e => {
  if (g || flow.busy) return;
  const hit = q => e.target.closest(q)?.dataset;
  if (hit('[data-warmup]')) return warmup();
  if (hit('[data-chase]')) return openChase(fromSign);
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
    isAdded(id) ? to.openPlace(id) : practise(id); // a song you added has a road of its own
  }
});
// Enter or Space on a key of a wheel, here and on your profile, is a tap on it
$('card').addEventListener('keydown', e => {
  const k = e.target.closest('.circle g');
  if (!k || (e.key !== 'Enter' && e.key !== ' ')) return;
  e.preventDefault();
  if (e.repeat) return;
  k.dispatchEvent(new MouseEvent('click', {bubbles: true}));
  // the wheel of the rehearsal is drawn anew: stay on the key
  if (k.dataset.key) $('ckeys').querySelector(`[data-key="${key}"]`)?.focus();
});
Object.assign(to, {openRehearsal, openList});
