// Home: the road with one big stop to play, and the stats page with your keys.

import {$, calm, cur, flow, g, save, store} from '../state.js';
import {LESSONS, lesson, nick} from '../content/lessons.js';
import {CIRCLE, KEYTUNE, REL, byId, kind, short} from '../content/pieces.js';
import {HALL, VENUE, venueOf} from '../content/venues.js';
import {KIC, SAND, esc, ic, placePic, ringPic, starPic, tableau, tall} from '../draw/art.js';
import {hallBand, hallSign} from '../draw/hall.js';
import {MEMBERS} from '../draw/people.js';
import {draw, redraw} from '../draw/sheet.js';
import {band} from '../draw/stage.js';
import {nums} from '../play/finish.js';
import {play} from '../play/run.js';
import {offRehearsal, rehearse} from '../play/rehearsal.js';
import {copy, isNew} from '../play/copy.js';
import {PASS, gigPassed, isOpen, lastOpen, starsOf} from '../play/progress.js';
import {ended, hallGig} from '../play/finale.js';
import {LEVELS, due, levelOf} from '../play/keys.js';
import {offer} from '../play/garage.js';
import {choose, meet, pick, ui} from './cards.js';
import {edge} from './edges.js';
import {NIGHT, ob} from './first-run.js';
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
  if (!x) $('steps')?.remove();
};
export function home() {
  menu(false);
  homeOn = true;
  view = 'keys';
  $('card').hidden = false;
  $('card').dataset.home = 1;
  $('cbig').textContent = 'Your keys';
  const all = [...CIRCLE, ...REL],
    begun = all.filter(k => keySteps(k).some(x => x[0])).length,
    nx = LESSONS.find(l => !save.done[l.id]);
  $('ctext').textContent =
    `Each key fills in as you learn its scale, its three chords and its tune. Major keys are outside, their minor partners inside. A scale and its chords fill in ring by ring, one for each new day of steady laps. ${begun} of 24 begun. Tap a key to work on it${nx && lesson() ? ', or press Play for lesson ' + lesson().t.split('.')[0] : ''}.`;
  const pt = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`,
    sec = (r0, r1, a0, a1) =>
      `M${pt(r0, a0)}L${pt(r1, a0)}A${r1} ${r1} 0 0 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0} ${r0} 0 0 0 ${pt(r0, a0)}z`;
  // the scale and the chords of a key fill in ring by ring, from the inside, one for each level
  const rings = (level, r0, r1, a0, a1) =>
    Array.from({length: LEVELS}, (_, i) => {
      const r = x => r0 + ((r1 - r0) * x) / LEVELS;
      return `<path d="${sec(r(i), r(i + 1), a0, a1)}" fill="${i < level ? '#ffd05a' : '#eadbd0'}" stroke="#fff6ea"/>`;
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
                ? `<path d="${sec(r0, r1, a(j), a(j + 1))}" fill="${x[0] ? '#ffd05a' : '#eadbd0'}"/>`
                : rings(levelOf((j ? 'ch' : '') + k) || +!!x[0], r0, r1, a(j), a(j + 1)),
            )
            .join('') +
          `<path d="${sec(r0, r1, a(0), a(st.length))}" fill="none" stroke="#fff6ea" stroke-width="2"/><text x="${(((r0 + r1) / 2) * Math.cos(mid)).toFixed(1)}" y="${(((r0 + r1) / 2) * Math.sin(mid) + fs * 0.36).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#35102e">${k.replace('#', '♯').replace(/(?<=^[A-G])b/, '♭')}</text></g>`
        );
      })
      .join('');
  const tall = innerWidth <= 560;
  if (tall) $('cbig').textContent = 'Your keys: tap one';
  $('cbig').textContent = '';
  $('ckeys').innerHTML =
    `<div class="nums">${nums()}<button data-find><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/></svg>Find my level</button></div><svg class="circle" height="${Math.max(120, $('lane').clientHeight - 22 - (tall ? 30 : 0))}" viewBox="-100 -100 200 200">${ring(CIRCLE, 62, 99, 13) + ring(REL, 27, 60, 8.5)}</svg>`;
}
$('ckeys').addEventListener('change', e => {
  if (e.target.id === 'bn') {
    e.target.value = save.band = e.target.value.trim().slice(0, 24) || NIGHT;
    store();
  }
});

// ---------- the road ----------
// One stop is big and has a play sign: the lesson you are at. The others are small. A tap on a small stop makes it the big one.

let own = ''; // the stop home opened at
export let at = ''; // the big stop: the id of a lesson, 'gig0' for the gig of the first venue, or FIRST
const lessonOf = id => LESSONS.find(l => l.id === id);
const placeOf = id => (id.startsWith('gig') ? +id.slice(3) : venueOf(id)); // the venue of a stop

// After the dream you first play for the members of your band, so that you find them wherever you start: what offer() in garage.js says.
// That has a stop of its own in the garage. Home opens there while each try brings something. After one that did not, or a tap on any other stop, it goes on, until the next visit.
export const FIRST = 'first';
let tried = false;
export const garageNext = () => !tried && !!offer();
export function offerFirst(id) {
  save.first = id;
  tried = false;
}
function loadFirst() {
  const l = lesson();
  if (l) save.aud.play = l.id; // where the road goes on after it
  save.piece = $('piece').value = offer().id;
  store();
  pick();
}
export const stepDone = (l, k) => !!(save.pd[l.id] && save.pd[l.id][k]);
// For each step of a lesson, is it done? Progress saved before there were steps only says that the whole lesson is done.
export const stepsDone = l => l.parts.map((_, k) => stepDone(l, k) || !!(save.done[l.id] && !save.pd[l.id]));
// how much of a lesson is done, 0 to 1
export const frac = l => stepsDone(l).filter(Boolean).length / l.parts.length;

// the step that sums a lesson up: its tune. The stars of the lesson are the stars of that step.
function tuneOf(l) {
  const k = l.parts.findLastIndex(p => kind(p) === 'Tune');
  return k < 0 ? l.parts.length - 1 : k;
}
// what the play sign starts: the new thing, to hear, copy and read (-1), then the first step not done yet, and the tune again once all are done
export function toDo(l) {
  if (isNew(l)) return -1;
  return frac(l) < 1 ? l.parts.findIndex((_, k) => !stepDone(l, k)) : tuneOf(l);
}

// where home opens: at the lesson you were in, or at the next one not done yet when that one is done.
// flow.pending is 'lesson' when its last step was just played: Next on the result goes on too, even if a step was left out.
// When the next one is in a venue that is not open yet, or there is none, home opens at the last gig that is open: in the end, that is the hall.
// played: the venue whose gig was played just now, or -1. After the concert in the hall you are still there.
function nextStop(played) {
  if (played === HALL) return 'gig' + HALL;
  if (garageNext()) return FIRST;
  const l = lesson() || lessonOf(at) || lessonOf(save.aud?.play) || LESSONS[0];
  if (frac(l) < 1 && flow.pending !== 'lesson') return l.id;
  const nx = LESSONS.slice(LESSONS.indexOf(l) + 1).find(x => frac(x) < 1);
  if (nx && isOpen(venueOf(nx.id))) return nx.id;
  return 'gig' + lastOpen();
}

// put a step on the page, ready to play, so that a high piano key starts the same thing as the big button
function load(l, k) {
  save.piece = $('piece').value = l.id;
  store();
  flow.part = Math.max(0, k);
  pick();
}
export function start(l, k) {
  load(l, k);
  k < 0 ? copy(l) : play();
}

// a tap on a stop. The big one plays at once: the browser lets sound and MIDI start only inside the tap.
export function tapStop(id) {
  const shut = !isOpen(placeOf(id));
  if (shut) id = 'gig' + lastOpen(); // it opens with this one
  const l = lessonOf(id);
  if (id === at && !shut) {
    // the daily rehearsal does not come between you and a stop you picked yourself
    if (l) return (id === own && rehearse(l)) || start(l, toDo(l));
    if (id === FIRST) loadFirst();
    else if (id === 'gig' + HALL) hallGig();
    else return chooseSet(+id.slice(3));
    return play();
  }
  if (id === 'gig' + HALL) travel(HALL, -1); // the band arrives there also when a tap takes you, with lessons left out on the way
  at = id;
  tried = id !== FIRST;
  const was = $('ckeys').querySelector('.row').scrollLeft; // load() hides home for a moment, and then the road forgets it
  if (l) load(l, toDo(l));
  else if (id === FIRST) loadFirst();
  show(was);
}

// How far along the road you are: the place in STOPS of the last one you came to, by playing or because the dream set you down there.
// The road is coloured up to it, also past what the dream left out.
const STOPS = VENUE.flatMap(({ids}, v) => [...ids, 'gig' + v]);
const reached = () =>
  STOPS.findLastIndex(id => {
    const l = lessonOf(id);
    return isOpen(placeOf(id)) && (id === own || id === save.aud?.play || (l ? frac(l) : starsOf(id)) > 0);
  });

// The lesson home stood at, while it was not finished. Once it is, home comes back to it: its stop gets the tick, and the road goes on to the next one.
// finished: that lesson, while the road is drawn this one time.
let begun = '',
  finished = '';

// All stops keep their place whichever one is big, so nothing jumps when another one is picked.
function road() {
  const s = tall() ? Math.max(1.3, Math.min(2.1, innerWidth / 600)) : 1, // the size of everything on it
    A = tall() ? 18 * s : 10,
    y = x => +(A * Math.sin(x / (66 * s) - 0.6)).toFixed(1),
    along = (x, w) => {
      let d = '';
      for (let q = 0; q <= w; q += 8) d += `${q ? 'L' : 'M'}${x + q} ${y(x + q)}`;
      return d;
    },
    line = (x, w, col) => `<path d="${along(x, w)}" stroke="${col}"/>`;
  const far = reached(),
    been = id => STOPS.indexOf(id) <= far;
  let x = 16 + edge.l,
    lines = '',
    stops = '',
    left = 0; // where the lesson finished just now stands
  // on: the road is coloured up to here
  const put = (w, on, c, html) => {
    const cut = stops ? 0 : (w * s) / 2; // the road starts at the garage
    lines += line(x + cut, w * s - cut, on ? c : SAND);
    stops += html(`style="--x:${x + (w * s) / 2}px;--y:${y(x + (w * s) / 2)}px;--c:${c}"`);
    x += w * s;
  };
  // parts: for each part of it, is it done? n: its stars. shut: the venue is not open yet. more: it has steps to pick from
  // Small, it is a tick once it is done, a dot when the road went past it, and white when it is still to come.
  const stop = (id, parts, label, name, small, n, shut, more) => pos => {
    if (id !== at) {
      const state = parts.every(Boolean) ? ' done' : id !== FIRST && STOPS.indexOf(id) < far ? ' past' : '';
      return `<button class="stop${state}${n >= PASS ? ' gold' : ''}${shut ? ' shut' : ''}${id === finished ? ' finished' : ''}" data-stop="${id}" aria-label="${label}" ${pos}>${small}</button>`;
    }
    // the road from the lesson finished just now is still bare, and fills up
    if (left) lines += `<path class="bare" pathLength="1" d="${along(left, x + 88 * s - left)}" stroke="${SAND}"/>`;
    return (
      `<button class="stop big" data-stop="${id}" aria-label="Play ${label}" aria-current="true" ${pos}>${ringPic(parts)}${ic('play')}</button>` +
      (more
        ? `<button class="tag" data-more="1" aria-label="Steps of ${name}" aria-haspopup="dialog" ${pos}>${name}${ic('more')}</button>`
        : `<div class="tag" ${pos}>${name}</div>`)
    );
  };
  const won = n => (n ? `, ${n} of 3 stars` : '');
  VENUE.forEach(({name, ids, hue: c, gigName = name + ' gig'}, v) => {
    if (v === HALL) return;
    const ls = ids.map(lessonOf),
      shut = !isOpen(v),
      closed = shut ? ', closed' : '';
    put(
      96,
      been(ids[0]),
      c,
      pos =>
        `<svg class="venue${shut ? ' shut' : ''}" viewBox="-50 -50 100 100" role="img" aria-label="${name}${closed}" ${pos}>${placePic(
          v,
          ls.map(l => frac(l) >= 1),
          gigPassed(v),
        )}</svg>` + (shut ? `<i class="lock" ${pos}>${ic('lock')}</i>` : ''),
    );
    if (!v && offer()) {
      const name = short(offer());
      put(80, true, c, stop(FIRST, [false], name, name, `<i>${ic(MEMBERS[band()].icon)}</i>`));
    }
    for (const l of ls) {
      const parts = stepsDone(l),
        ok = parts.every(Boolean),
        n = starsOf(`${l.id}.${tuneOf(l)}`),
        label = `level ${LESSONS.indexOf(l) + 1}, ${nick(l)}${ok ? ', done' : ''}${won(n)}${closed}`;
      if (l.id === finished) left = x + 40 * s;
      put(80, been(l.id), c, stop(l.id, parts, label, nick(l), `<i>${ok ? ic('ok') : ''}</i>`, n, shut, true));
    }
    const id = 'gig' + v,
      n = starsOf(id);
    put(
      80,
      been(id),
      c,
      stop(id, [n >= PASS], gigName + won(n) + closed, gigName, starPic('tune', '', n >= PASS), n, shut),
    );
  });
  // The concert hall of the dream, at the far end. Its sign is the stop, and stands at the right edge of the screen until you get there.
  // Once you are there it stands on the road like any place, with its play sign after it.
  const id = 'gig' + HALL,
    {name, hue} = VENUE[HALL],
    n = starsOf(id),
    label = name + won(n) + (isOpen(HALL) ? '' : ', closed'),
    sign = `viewBox="-50 -50 100 100"`;
  if (at !== id)
    put(
      104,
      n,
      hue,
      pos =>
        `<button class="goal" data-stop="${id}" aria-label="${label}" ${pos}><svg ${sign} aria-hidden="true">${hallSign(ended())}</svg></button>`,
    );
  else {
    put(
      132,
      true,
      hue,
      pos => `<svg class="venue there" ${sign} role="img" aria-label="${name}" ${pos}>${hallSign(ended())}</svg>`,
    );
    put(84, true, hue, stop(id, [n >= PASS], label, name, '', n));
    x += Math.max(0, innerWidth / 2 - 100 * s); // room after it, so that the two stand in the middle
  }
  return `<div class="road" style="--s:${s};width:${x + edge.r}px"><svg class="line" width="${x}" height="1" aria-hidden="true" style="stroke-width:${12 * s}">${lines}</svg>${stops}</div>`;
}

let glide = 0; // the timer of the road that goes on
const TICKED = 700; // ms that the tick of a finished lesson stands alone, as in style.css

// draw home as it stands. was: another stop was picked with the road here, so only the road and the colour change, and the road glides to it.
function show(was) {
  homeOn = true;
  view = 'path';
  $('card').hidden = false;
  $('card').dataset.home = 'path';
  const box = $('ckeys');
  const picked = was !== undefined;
  // load() may have put the card of a new lesson here
  if (!picked || !box.querySelector('.row'))
    box.innerHTML = `<div class="home"><div class="hs"></div><input id="bn" maxlength="24" autocomplete="off" aria-label="Band name" placeholder="Band name" value="${esc(save.band || '')}"><div class="row"></div></div>`;
  const row = box.querySelector('.row');
  const v = placeOf(at);
  standAt(v);
  if (v === HALL) tuneUp(); // the orchestra is large: fetch it now
  box.querySelector('.hs').innerHTML =
    v === HALL ? hallBand(band(), ended() ? [0, 1, 2, 3] : [], !tall()) : tableau(band());
  box.firstChild.style.setProperty('--c', VENUE[v].hue);
  box.firstChild.classList.toggle('new', !LESSONS.some(frac)); // nothing done yet: the play sign beats
  row.innerHTML = road();
  ui(); // the page takes its new shape now, or the row could not be scrolled yet
  const big = row.querySelector('.big');
  if (picked) {
    row.scrollLeft = was;
    big.focus({preventScroll: true});
  }
  const go = (to, smooth) =>
    row.scrollTo({
      left: to.offsetLeft - row.clientWidth / 2 - (v === HALL ? row.querySelector('.there').clientWidth / 2 : 0),
      behavior: smooth && !calm ? 'smooth' : 'auto',
    });
  clearTimeout(glide);
  const from = !calm && row.querySelector('.finished');
  row.firstChild.classList.toggle('on', !!from);
  if (from) {
    go(from);
    glide = setTimeout(go, TICKED, big, true);
  } else go(big, picked);
  finished = '';
  begun = lessonOf(at) && frac(lessonOf(at)) < 1 ? at : '';
}

// the steps of the big lesson, to play one again
function steps() {
  const l = lessonOf(at);
  if (!l || $('steps')) return;
  const kinds = l.parts.map(kind),
    sign = (k, icon, name, all, ok) =>
      `<button data-step="${k}" aria-label="${all}${ok ? ', done' : ''}"><span>${ic(icon)}${ok ? `<i>${ic('ok')}</i>` : ''}</span>${name}</button>`;
  $('ckeys').insertAdjacentHTML(
    'beforeend',
    `<dialog id="steps" aria-label="Steps of ${nick(l)}" tabindex="-1"><div>${
      sign(-1, 'idea', 'New', l.card.big, frac(l) > 0) +
      l.parts
        .map((p, k) => {
          // the kind of step says enough, but a tune has its name, and so have two steps of one kind
          const own = kinds[k] === 'Tune' || kinds.filter(x => x === kinds[k]).length > 1;
          return sign(k, KIC[kinds[k]] || 'tune', own ? short(p) : kinds[k], short(p), stepDone(l, k));
        })
        .join('')
    }</div></dialog>`,
  );
  $('steps').onclose = e => e.target.remove();
  $('steps').showModal();
  $('steps').focus();
}

// a long press on the big button opens its steps. held: the click that ends the long press must not play.
let press = 0,
  held = false,
  from = null;
const letGo = () => clearTimeout(press);
$('card').addEventListener('pointerdown', e => {
  held = false;
  letGo();
  if (!homeOn || e.button || !e.target.closest('.big') || !lessonOf(at)) return; // a gig has no steps
  from = e;
  press = setTimeout(() => {
    held = true;
    steps();
  }, 500);
});
addEventListener('pointermove', e => {
  if (from && Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) > 10) letGo();
});
addEventListener('keydown', () => (held = false));
addEventListener('pointerup', letGo);
addEventListener('pointercancel', letGo);
$('card').addEventListener('contextmenu', e => {
  if (!homeOn || !e.target.closest('.home')) return;
  if (e.target.id !== 'bn') e.preventDefault();
  if (e.target.closest('.big, .tag')) steps();
});

document
  .querySelector('header')
  .insertAdjacentHTML('afterbegin', `<button id="hm" aria-label="Home">${ic('home')}</button>`);
$('hm').onclick = () => {
  if (!g && !flow.busy) path();
};
export let view = '';
export function path() {
  offRehearsal();
  menu(false);
  $('res').hidden = true;
  const played = flow.pending === 'gig' ? flow.lastGig : -1; // load() forgets it
  if (flow.played && save.piece === offer()?.id) tried = true; // still on offer, so it brought nothing
  at = own = nextStop(played);
  finished = begun && begun !== at && frac(lessonOf(begun)) === 1 ? begun : '';
  const l = lessonOf(at);
  if (l) load(l, toDo(l));
  else if (at === FIRST) loadFirst();
  else pick(); // out of a gig: back to the piece you were at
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
  if (on('[data-k]')) return go(on('[data-k]').dataset.k);
  if (homeOn && view === 'path') {
    if (held) return;
    if (on('[data-step]')) return start(lessonOf(at), +on('[data-step]').dataset.step);
    if (e.target.id === 'steps') return e.target.close(); // beside the sheet
    if (on('[data-more]')) return steps();
    if (on('[data-stop]')) tapStop(on('[data-stop]').dataset.stop);
    return;
  }
  if (on('[data-find]')) {
    if (g || flow.busy) return;
    rouse();
    return ob(2); // the dream again
  }
  path(); // beside the keys
};

// the page is laid out for the screen's width, so lay it out again when that changes, and keep what was played
export const relay = () => {
  redraw();
  if (homeOn) view === 'keys' ? home() : show();
};
let rz = 0;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(relay, 120);
});
