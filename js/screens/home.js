// The road, which is your career: its places, and in each one a small road with the lessons and the gig. Also the stats page with your keys. The first screen is front.js.

import {$, calm, flow, g, save, seq} from '../state.js';
import {LESSONS} from '../content/lessons.js';
import {CIRCLE, KEYTUNE, REL, byId} from '../content/pieces.js';
import {HALL, VENUE, gigNameOf} from '../content/venues.js';
import {confetti, ic, placePic, ringPic, roadPic, roadY, starPic, tableau} from '../draw/art.js';
import {frame} from '../draw/places.js';
import {redraw} from '../draw/sheet.js';
import {band} from '../draw/stage.js';
import {nums} from '../play/finish.js';
import {play} from '../play/run.js';
import {offRehearsal, refresh, rehearse, rehearseSong} from '../play/rehearsal.js';
import {
  gigPassed,
  isOpen,
  lastOpen,
  learnt,
  lessonNow,
  lockOf,
  locked,
  needs,
  starsOf,
  stepsDone,
} from '../play/progress.js';
import {openWriting} from '../play/write.js';
import {ended, finale, finaleLeft} from '../play/finale.js';
import {LEVELS, due, levelOf} from '../play/keys.js';
import {choose, meet, pick, ui} from './cards.js';
import {gigs, openBookings, shop} from './bookings.js';
import {edge, onTurn, win} from './edges.js';
import {DREAMING, ob} from './first-run.js';
import {drawFront, front, wayOut} from './front.js';
import {list, openRehearsal, pickPage} from './rehearse.js';
import {menu} from './menu.js';
import {askGig} from './needs.js';
import {chooseSet} from './setlist.js';
import {standAt, travel} from '../scenes/scenes.js';
import {rouse, tuneUp} from '../sound.js';

// what is done in a key, in the order it is learned, each with the piece that does it
const keySteps = k => {
  const t = KEYTUNE[k],
    o = [
      [save.best[k + '1'] || save.best[k], k + '1'],
      [save.best['ch' + k] || (k === 'C' && save.best.L6a), 'ch' + k],
    ];
  if (t) o.push([t.some(id => save.fin[id] || save.best[id]), t[0]]);
  return o;
};
export let homeOn = false;
export const setHomeOn = x => {
  homeOn = x;
};
export function home() {
  menu(false);
  setView('keys');
  $('card').hidden = false;
  $('card').dataset.home = 1;
  const all = [...CIRCLE, ...REL],
    begun = all.filter(k => keySteps(k).some(x => x[0])).length;
  $('ctext').textContent =
    `Each key fills in as you learn its scale, its three chords and its tune. Major keys are outside, their minor partners inside. A scale and its chords fill in ring by ring, one for each new day of steady laps. ${begun} of 24 begun. Tap a key to work on it.`;
  const pt = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`,
    sec = (r0, r1, a0, a1) =>
      `M${pt(r0, a0)}L${pt(r1, a0)}A${r1} ${r1} 0 0 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0} ${r0} 0 0 0 ${pt(r0, a0)}z`;
  // the scale and the chords of a key fill in ring by ring, from the inside, one for each level
  const rings = (level, r0, r1, a0, a1) =>
    Array.from({length: LEVELS}, (_, i) => {
      const r = x => r0 + ((r1 - r0) * x) / LEVELS;
      return `<path d="${sec(r(i), r(i + 1), a0, a1)}" class="${i < level ? 'ok' : ''}"/>`;
    }).join('');
  const ring = (keys, r0, r1, fs) =>
    keys
      .map((k, i) => {
        const st = keySteps(k),
          mid = ((i * 30 - 90) * Math.PI) / 180,
          w = 30 / st.length,
          a = j => ((i * 30 - 105 + j * w) * Math.PI) / 180;
        return (
          `<g data-k="${k}">` +
          st
            .map((x, j) =>
              j > 1
                ? `<path d="${sec(r0, r1, a(j), a(j + 1))}" class="${x[0] ? 'ok' : ''}"/>`
                : rings(levelOf((j ? 'ch' : '') + k) || +!!x[0], r0, r1, a(j), a(j + 1)),
            )
            .join('') +
          `<path class="rim" d="${sec(r0, r1, a(0), a(st.length))}"/><text x="${(((r0 + r1) / 2) * Math.cos(mid)).toFixed(1)}" y="${(((r0 + r1) / 2) * Math.sin(mid) + fs * 0.36).toFixed(1)}" text-anchor="middle" font-size="${fs}">${k.replace('#', '♯').replace(/(?<=^[A-G])b/, '♭')}</text></g>`
        );
      })
      .join('');
  $('ckeys').innerHTML =
    `<div class="nums">${nums()}</div><div class="wheel"><svg class="circle" viewBox="-101 -101 202 202">${ring(CIRCLE, 62, 99, 13) + ring(REL, 27, 62, 8.5)}</svg><button data-find>${ic('moon')}Find my level</button></div>`;
}

// ---------- the road ----------
// The big road has only places. Each one opens a small road: a star for each of its lessons, from the send-off on your own song, and its gig last.
// One stop is big: on the big road the place you have come to, on a small one what comes next. Every other stop can be tapped too, and a tap always leads somewhere.
// Lessons are never locked, not even far ahead. Those the dream skipped are white, like all you have not played, and no gig waits for them.

let here = -1; // the place whose small road is up, or -1 for the big road
export let at = ''; // the big stop, by its id: 'at0' the first place, 'gig0' its gig, 'song4' your song at the fifth, 'L1' a lesson. '' when there is none
const placeOf = id => +id.replace(/^\D+/, ''); // the venue of a stop that is no lesson
const lessonOf = id => LESSONS.find(l => l.id === id);

// what comes next at venue v. A place you have not come to has nothing that is next.
function nextAt(v) {
  if (!isOpen(v)) return '';
  if (!locked(v)) return 'gig' + v;
  return lessonNow()?.id || 'song' + v;
}

// a tap on a stop. A lesson or a gig starts at once: the browser lets sound and MIDI start only inside the tap.
export function tapStop(id) {
  if (g || flow.busy || !id) return;
  const l = lessonOf(id),
    v = placeOf(id);
  if (l) return rehearse(l);
  if (id.startsWith('at')) return openPlace(v);
  if (id.startsWith('song')) return save.song ? rehearseSong(v) : openWriting(() => openPlace(v));
  if (!isOpen(v)) return locked(lastOpen()) ? askGig(lastOpen()) : openPlace(lastOpen()); // it opens with this one
  if (locked(v)) return askGig(v);
  if (v !== HALL) return chooseSet(v);
  if (!finaleLeft()) return refresh(HALL);
  finale();
  play();
}

const unit = () => win.u * (win.up ? 1.35 : 1); // held upright there is more room under the band, so the road is larger there
const LOCK = `<span class="lock">${ic('lock')}</span>`,
  DONE = `<span class="lock ok">${ic('ok')}</span>`,
  sign = v => `<svg viewBox="-46 -40 92 80" aria-hidden="true">${placePic(v)}</svg>`,
  won = n => (n ? `, ${n} of 3 stars` : '');

// The stops of a road: id, the name under it, label: more of it for a screen reader, pic: what stands there, ring and inside: the same when it is big, open: the road is coloured as far as here.
const places = () =>
  VENUE.map(({name}, v) => ({
    id: 'at' + v,
    name,
    label: isOpen(v) ? (gigPassed(v) ? ', done' : '') : ', closed',
    pic: sign(v) + (isOpen(v) ? (gigPassed(v) ? DONE : '') : LOCK),
    ring: () => [...lockOf(v), gigPassed(v)],
    inside: sign(v),
    open: isOpen(v),
  }));
function stopsAt(v) {
  const {ids, own} = VENUE[v],
    song = needs(v).find(n => n.id === 'song');
  return [
    ...ids.map(lessonOf).map(l => ({
      id: l.id,
      name: l.nick,
      label: learnt(l) ? ', learnt' : '',
      pic: starPic(learnt(l) ? 'ok' : '', '', learnt(l)),
      ring: () => stepsDone(l),
      inside: ic('play'),
    })),
    ...(own
      ? [
          {
            id: 'song' + v,
            name: 'Your song',
            label: song.done ? ', done' : '',
            pic: starPic(song.done ? 'ok' : song.written ? 'tune' : 'pen', '', song.done),
            ring: () => [song.written, song.done],
            inside: ic(song.written ? 'play' : 'pen'),
          },
        ]
      : []),
    {
      id: 'gig' + v,
      name: gigNameOf(v),
      label: isOpen(v) && !locked(v) ? won(starsOf('gig' + v)) : ', locked',
      pic: sign(v) + (isOpen(v) && !locked(v) ? '' : LOCK),
      ring: () => [gigPassed(v)],
      inside: `${sign(v)}<b>${ic('play')}</b>`,
      gig: true,
    },
  ];
}

const SLOT = 100, // the least room for a stop of a small road, and the most
  WIDE = 170,
  TIGHT = 130, // with less, the large name of a gig needs two lines
  APART = 150; // from place to place
function road() {
  const u = unit(),
    small = here >= 0,
    stops = small ? stopsAt(here) : places(),
    n = stops.length,
    room = win.w - edge.l - edge.r - 24 * u,
    slot = small ? Math.max(SLOT * u, Math.min(WIDE * u, room / n)) : APART * u,
    fits = n * slot <= win.w - edge.l - edge.r;
  // a small road stands in the middle when all of it fits, a little to the left if the name of its gig would come too near the edge
  let start = Math.max(16, edge.l) + 6 * u;
  if (fits) {
    start = (win.w - n * slot) / 2;
    if (small) start -= Math.max(0, start + (n - 0.5) * slot + 84 * u - (win.w - Math.max(16, edge.r)));
  }
  const mid = i => start + (i + 0.5) * slot,
    big = stops.findIndex(s => s.id === at),
    come = small ? (isOpen(here) ? mid(big) : 0) : mid(stops.findLastIndex(s => s.open)),
    end = fits ? win.w : mid(n - 1) + slot / 2 + Math.max(16, edge.r);
  const html = stops.map(({id, name, label, pic, ring, inside, gig}, i) => {
    const pos = `style="--x:${mid(i).toFixed(1)}px;--y:${roadY(mid(i), u).toFixed(1)}px"`,
      kind = id.startsWith('at') ? ' place' : gig ? ' gig' : '';
    return i === big
      ? `<button class="stop big${kind}" data-stop="${id}" aria-label="${name}${label}, next" aria-current="true" ${pos}>${ringPic(ring())}<i class="go">${inside}</i></button><div class="tag${gig && slot < TIGHT * u ? ' two' : ''}" ${pos}>${name}</div>`
      : `<button class="stop${kind}" data-stop="${id}" aria-label="${name}${label}" ${pos}>${pic}<span class="nick">${name}</span></button>`;
  });
  return `<div class="road" style="--u:${u.toFixed(3)}px;--slot:${slot.toFixed(1)}px;width:${end}px"><svg class="line" width="${end}" height="1" aria-hidden="true">${roadPic(mid(0), mid(n - 1), come, u)}</svg>${html.join('')}</div>`;
}

// When you looked along the road and stopped, it goes back by itself, so that home always has its play sign.
let back = 0; // the timer of that
const LOOK = 5000; // ms
function watch(row, home) {
  row.onscroll = () => {
    clearTimeout(back);
    const mid = row.querySelector('.big').offsetLeft - row.scrollLeft;
    if (mid < 0 || mid > row.clientWidth) back = setTimeout(() => row.isConnected && homeOn && home(), LOOK);
  };
  row.onscroll();
}
// draw the road that is up as it stands
function show() {
  const small = here >= 0,
    v = small ? here : placeOf(at);
  setView(small ? 'place' : 'path');
  $('card').hidden = false;
  $('card').dataset.home = view;
  const box = $('ckeys');
  if (isOpen(v)) standAt(v);
  if (v === HALL && isOpen(v)) tuneUp(); // the orchestra is large: fetch it now
  box.innerHTML = `<div class="home${Object.keys(save.pd).length ? '' : ' new'}"><div class="hs"></div>${small ? `<h2>${VENUE[v].name}</h2>` : ''}<div class="row">${road()}</div></div>`; // new: nothing done yet, the big sign beats
  const row = box.querySelector('.row');
  ui(); // the page takes its new shape now, or the row could not be scrolled yet
  // the band where it plays now. After the last concert there is still paper in the air.
  const hs = box.querySelector('.hs'),
    size = [hs.clientWidth, hs.clientHeight],
    gold = v === HALL && ended();
  hs.innerHTML = tableau(v, size, band(), {extra: gold ? confetti(46, frame(v, size[0] / size[1], band())) : ''});
  const big = row.querySelector('.big');
  if (!big) return;
  const go = smooth =>
    row.scrollTo({left: big.offsetLeft - row.clientWidth / 2, behavior: smooth && !calm ? 'smooth' : 'auto'});
  go();
  watch(row, () => go(true));
}

// Top left: from a small road to the big one, and from there, the list of gigs and the rehearsal to the first screen. From the stats back to where they were opened, and from anything else to the road or the list.
let cameFrom = 'path';
$('hm').onclick = () => {
  if (g || flow.busy) return;
  const page = homeOn && view === 'keys';
  if (homeOn && view === 'place') bigRoad();
  else if (homeOn && ['path', 'gigs', 'pick'].includes(view)) front();
  else if (homeOn && view === 'list') openRehearsal();
  else
    (page
      ? {front, path: bigRoad, place: () => openPlace(here), gigs: openBookings, pick: openRehearsal}[cameFrom]
      : wayOut())();
};
export let view = '';
export const setView = x => {
  if (x === 'keys' && ['front', 'path', 'place', 'gigs', 'shop', 'pick', 'list'].includes(view))
    cameFrom = {shop: 'gigs', list: 'pick'}[view] || view;
  view = x;
  homeOn = true;
};
// Whatever was played is put away, and the band goes to venue v. played: the venue whose gig was played just now, or -1
function arrive(v, played = -1) {
  offRehearsal();
  menu(false);
  $('res').hidden = true;
  pick(); // out of a gig: back to the piece you were at
  meet();
  if (isOpen(v)) travel(v, played);
}
// the big road, at the newest place
function bigRoad(played) {
  arrive(lastOpen(), played);
  here = -1;
  at = 'at' + lastOpen();
  show();
}
// the small road of venue v
export function openPlace(v, played) {
  arrive(v, played);
  here = v;
  at = nextAt(v);
  show();
}
// Your career: the small road you are at. After a gig it is that of the gig, or, when a new place has just opened, the big road, to see it move on.
export function path() {
  const gig = flow.pending === 'gig',
    played = gig ? flow.lastGig : -1; // pick() forgets it
  if (gig && played === lastOpen() - 1) bigRoad(played);
  else openPlace(gig ? played : (seq?.v ?? lastOpen()), played);
}

// a tap on a key opens the first thing not yet done in it, and after that its scale or its chords, whichever you left longest
function go(k) {
  const st = keySteps(k);
  choose(st.find(x => !x[0])?.[1] ?? due([byId(k + '1'), byId('ch' + k)]).id);
}
$('card').onclick = e => {
  e.stopPropagation();
  const on = q => homeOn && e.target.closest(q);
  if (['gigs', 'shop', 'pick', 'list'].includes(view)) return;
  if (on('[data-k]')) return go(on('[data-k]').dataset.k);
  if (homeOn && ['path', 'place'].includes(view)) {
    if (on('[data-stop]')) tapStop(on('[data-stop]').dataset.stop);
    return;
  }
  if (on('[data-find]')) {
    if (g || flow.busy) return;
    rouse();
    return ob(DREAMING); // the dream again
  }
};

// the page is laid out for the screen's width, so lay it out again when that changes, and keep what was played
export const relay = () => {
  redraw();
  if (homeOn) ({front: drawFront, path: show, place: show, keys: home, gigs, shop, pick: pickPage, list})[view]?.();
};
onTurn(relay);
