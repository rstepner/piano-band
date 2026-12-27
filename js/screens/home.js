// The road, which is your career: your own gigs, one after another, and the stats page with your keys. The first screen is front.js.

import {$, calm, flow, g, save} from '../state.js';
import {nick} from '../content/lessons.js';
import {CIRCLE, KEYTUNE, REL, byId} from '../content/pieces.js';
import {HALL, VENUE} from '../content/venues.js';
import {confetti, ic, placePic, ringPic, roadPic, roadY, starPic, tableau, thingPic} from '../draw/art.js';
import {frame} from '../draw/places.js';
import {redraw} from '../draw/sheet.js';
import {band} from '../draw/stage.js';
import {nums} from '../play/finish.js';
import {play} from '../play/run.js';
import {offRehearsal, rehearse} from '../play/rehearsal.js';
import {gigPassed, isOpen, lastOpen, lessonNow, lockOf, locked, starsOf, toBuy} from '../play/progress.js';
import {ended, hallGig} from '../play/finale.js';
import {LEVELS, due, levelOf} from '../play/keys.js';
import {choose, meet, pick, ui} from './cards.js';
import {gigs, openBookings, openShop, shop} from './bookings.js';
import {edge, onTurn, win} from './edges.js';
import {DREAMING, ob} from './first-run.js';
import {drawFront, front, wayOut} from './front.js';
import {book} from './songbook.js';
import {menu} from './menu.js';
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
    `<div class="nums">${nums()}<button data-find>${ic('moon')}Find my level</button></div><svg class="circle" viewBox="-101 -101 202 202">${ring(CIRCLE, 62, 99, 13) + ring(REL, 27, 62, 8.5)}</svg>`;
}

// ---------- the road ----------
// Your career: a sign for each place, and its gig. One gig is big, with a play sign, and a tap on a small one makes that the big one.
// The big one can have a lock: a ring with a piece for each lesson of its set and one for what must be bought. The sign in it is what to do next, and a tap takes you there.

export let at = ''; // the big stop: 'gig0' for the gig of the first venue
const gigOf = v => 'gig' + v,
  placeOf = id => +id.slice(3); // the venue of a stop

// a tap on a stop. The big one plays at once: the browser lets sound and MIDI start only inside the tap.
export function tapStop(id) {
  const shut = !isOpen(placeOf(id));
  if (shut) id = gigOf(lastOpen()); // it opens with this one
  const v = placeOf(id);
  if (id === at && !shut) {
    if (locked(v)) return lessonNow() ? rehearse() : openShop(toBuy(v).id);
    if (v !== HALL) return chooseSet(v);
    hallGig();
    return play();
  }
  if (v === HALL) travel(HALL, -1); // the band arrives there also when a tap takes you
  at = id;
  show($('ckeys').querySelector('.row').scrollLeft);
}

// All stops keep their place whichever one is big, so nothing jumps when another one is picked.
const unit = () => win.u * (win.up ? 1.35 : 1); // held upright there is more room under the band, so the road is larger there
function road() {
  const u = unit();
  let end = Math.max(16, edge.l) + 10 * u, // of what is on the road so far
    first = 0, // the middle of the first thing on it
    x = 0, // the middle of the last one
    come = 0, // the road is coloured up to here
    stops = '';
  const put = (w, on, html) => {
    x = end + (w * u) / 2;
    end += w * u;
    first ||= x;
    if (on) come = x;
    stops += html(`style="--x:${x.toFixed(1)}px;--y:${roadY(x, u).toFixed(1)}px"`);
  };
  const lock = '<span class="lock">' + ic('lock') + '</span>';
  // the gig of venue v. small: what stands there while it is not the big one
  const stop = (v, label, name, small) => pos => {
    if (gigOf(v) !== at)
      return `<button class="stop${gigPassed(v) ? ' done' : ''}${isOpen(v) ? '' : ' shut'}" data-stop="${gigOf(v)}" aria-label="${label}" ${pos}>${small}</button>`;
    const shut = locked(v),
      buy = toBuy(v),
      l = lessonNow(),
      does = !shut ? `Play ${label}` : l ? `Rehearse ${nick(l)} for ${label}` : `Buy ${buy.name} for ${label}`;
    return (
      `<button class="stop big" data-stop="${gigOf(v)}" aria-label="${does}" aria-current="true" ${pos}>${ringPic(shut ? lockOf(v) : [gigPassed(v)])}<i class="go">${!shut ? ic('play') : l ? ic('sun') : thingPic(buy.id)}</i>${shut ? lock : ''}</button>` +
      `<div class="tag" ${pos}>${name}</div>`
    );
  };
  const won = n => (n ? `, ${n} of 3 stars` : ''),
    sign = v => `<svg viewBox="-46 -40 92 80" aria-hidden="true">${placePic(v)}</svg>`;
  VENUE.forEach(({name, gigName = name + ' gig'}, v) => {
    if (v === HALL) return;
    const open = isOpen(v);
    put(
      116,
      open,
      pos =>
        `<div class="venue" role="img" aria-label="${name}${open ? '' : ', closed'}" ${pos}>${sign(v)}${open ? '' : lock}</div>`,
    );
    put(
      132,
      open,
      stop(v, gigName + won(starsOf(gigOf(v))) + (open ? '' : ', closed'), gigName, starPic('tune', '', gigPassed(v))),
    );
  });
  // The concert hall of the dream, at the far end of the road. Its sign is the stop.
  // Once you are there it stands on the road like any place, with its play sign after it.
  const id = gigOf(HALL),
    {name} = VENUE[HALL],
    label = name + won(starsOf(id)) + (isOpen(HALL) ? '' : ', closed');
  if (at !== id)
    put(
      118,
      starsOf(id),
      pos => `<button class="goal" data-stop="${id}" aria-label="${label}" ${pos}>${sign(HALL)}</button>`,
    );
  else {
    put(140, true, pos => `<div class="venue there" role="img" aria-label="${name}" ${pos}>${sign(HALL)}</div>`);
    put(136, true, stop(HALL, label, name, ''));
    end += Math.max(0, win.w / 2 - 68 * u); // room after it, so that it can stand in the middle
  }
  return `<div class="road" style="--u:${u.toFixed(3)}px;width:${end + (at === id ? 0 : Math.max(0, edge.r - 24 * u))}px"><svg class="line" width="${end}" height="1" aria-hidden="true">${roadPic(first, x, come, u)}</svg>${stops}</div>`;
}

// for the first screen: how much of the road you have come, 0 to 1. What is done for the next gig counts too.
export const come = () => {
  const v = lastOpen(),
    done = [...lockOf(v), gigPassed(v)];
  return (v + done.filter(Boolean).length / done.length) / VENUE.length;
};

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
// draw home as it stands. was: another stop was picked with the road here, so only the road and the colour change, and the road glides to it.
function show(was) {
  setView('path');
  $('card').hidden = false;
  $('card').dataset.home = 'path';
  const box = $('ckeys');
  const picked = was !== undefined;
  if (!picked || !box.querySelector('.row'))
    box.innerHTML = '<div class="home"><div class="hs"></div><div class="row"></div></div>';
  const row = box.querySelector('.row');
  const v = placeOf(at);
  standAt(v);
  if (v === HALL) tuneUp(); // the orchestra is large: fetch it now
  box.firstChild.classList.toggle('new', !Object.keys(save.pd).length); // nothing done yet: the big sign beats
  row.innerHTML = road();
  ui(); // the page takes its new shape now, or the row could not be scrolled yet
  // the band where it plays now. After the last concert there is still paper in the air.
  const hs = box.querySelector('.hs'),
    size = [hs.clientWidth, hs.clientHeight],
    gold = v === HALL && ended();
  hs.innerHTML = tableau(v, size, band(), {extra: gold ? confetti(46, frame(v, size[0] / size[1], band())) : ''});
  const big = row.querySelector('.big');
  if (picked) {
    row.scrollLeft = was;
    big.focus({preventScroll: true});
  }
  const go = (to, smooth) =>
    row.scrollTo({
      left: to.offsetLeft - row.clientWidth / 2,
      behavior: smooth && !calm ? 'smooth' : 'auto',
    });
  go(big, picked);
  watch(row, () => go(big, true));
}

// Top left: from the road and the list of gigs to the first screen. From the stats and the songbook back to where they were opened, and from anything else to the road or the list.
let cameFrom = 'path';
$('hm').onclick = () => {
  if (g || flow.busy) return;
  const page = homeOn && ['keys', 'book'].includes(view);
  if (homeOn && ['path', 'gigs'].includes(view)) front();
  else (page ? {front, path, gigs: openBookings}[cameFrom] : wayOut())();
};
export let view = '';
export const setView = x => {
  if (['keys', 'book'].includes(x) && ['front', 'path', 'gigs', 'shop'].includes(view))
    cameFrom = view === 'shop' ? 'gigs' : view;
  view = x;
  homeOn = true;
};
export function path() {
  offRehearsal();
  menu(false);
  $('res').hidden = true;
  const played = flow.pending === 'gig' ? flow.lastGig : -1; // pick() forgets it
  // the newest gig, but after the concert in the hall you are still there
  at = gigOf(played === HALL ? HALL : lastOpen());
  pick(); // out of a gig: back to the piece you were at
  meet();
  travel(placeOf(at), played);
  show();
}

// a tap on a key opens the first thing not yet done in it, and after that its scale or its chords, whichever you left longest
function go(k) {
  const st = keySteps(k);
  choose(st.find(x => !x[0])?.[1] ?? due([byId(k + '1'), byId('ch' + k)]).id);
}
$('card').onclick = e => {
  e.stopPropagation();
  const on = q => homeOn && e.target.closest(q);
  if (['book', 'gigs', 'shop'].includes(view)) return;
  if (on('[data-k]')) return go(on('[data-k]').dataset.k);
  if (homeOn && view === 'path') {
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
  if (homeOn) ({front: drawFront, path: () => show(), keys: home, book, gigs, shop})[view]?.();
};
onTurn(relay);
