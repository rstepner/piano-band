// The stage: the band, the lights, the crowd and the messages.

import {$, calm, dreaming, g, paused, save, seq} from '../state.js';
import {left, song} from '../music.js';
import {ctx} from '../sound.js';
import {VENUE, venueOf} from '../content/venues.js';
import {FLIP, FLOOR, HAND, RAYS, SUN, amps, esc, keysSvg, tall} from './art.js';
import {poster, sway} from './hall.js';
import {BACK_TO_FRONT, MEMBERS, SINGER, YOU, lineUp, pianist, put, singer} from './people.js';
import {dots, draw, evs, fence, mark, page, pg, roomy, setFlat} from './sheet.js';
import {gigSoFar} from '../play/score.js';
import {ui} from '../screens/cards.js';
import {relay} from '../screens/home.js';

export function showKeys(want, lab, side) {
  $('keys').innerHTML = handPic(side) + keysSvg(want, lab);
  $('keys').hidden = false;
}
export const hideKeys = () => {
  if (!$('stage').classList.contains('jam')) $('keys').hidden = true; // the keys for your solo stay
};

// the stage, from the back to the front: rays, poster, sun, floor, amps, your lamp, the band, you
const svg = $('stage').querySelector('svg');
svg.innerHTML =
  `<g id="rays">${RAYS}</g><g id="poster"></g>${SUN}${FLOOR}<path class="edge" d="M-3000 252h6400v6h-6400z" fill="#7a2c5e"/><g id="amps"></g>` +
  '<g id="lamp" fill="#ffd05a"><path d="M-22-900H22L92 254H-92z"/><ellipse cy="254" rx="92" ry="11.500"/></g>' +
  BACK_TO_FRONT.map(i => `<g class="p on" id="p${i}">${MEMBERS[i].art}</g>`).join('') +
  `<g id="you">${YOU}</g>`;
export const WHO = MEMBERS.map(m => m.plays);
const bobs = MEMBERS.map((_, i) => $('p' + i).querySelector('.b-body'));
const armL = $('p0').querySelector('.b-armL'),
  armR = $('p0').querySelector('.b-armR'),
  me = pianist($('you')),
  voice = singer($('p' + SINGER));

// Everybody to their places. On the low strip of a phone on its side you sit beside the band, on any other stage before it.
// Your place is the front left from the first lesson on, also while the drums are still empty.
function arrange() {
  const {box, you, aside, amps: at, poster: hangs} = lineUp(Math.max(1, band()), !tall());
  put(svg, 'viewBox', box.join(' '));
  put($('you'), 'transform', `translate(${you.join(' ')})`);
  spot(-1);
  aside.forEach((x, i) => ($('p' + i).style.translate = `${x}px`));
  $('amps').innerHTML = amps(at);
  const [x, y, size] = hangs;
  put($('poster'), 'transform', `translate(${x} ${y}) scale(${size})`);
}
matchMedia('(min-height: 481px)').onchange = arrange;
// the light is on member i, or on you
export function spot(i) {
  const {you, aside} = lineUp(Math.max(1, band()), !tall()),
    [x, y] = i < 0 ? you : [MEMBERS[i].x + aside[i], 0];
  put($('lamp'), 'transform', `translate(${x} ${y})`);
  if (i >= 0) $('p' + i).classList.add('on', 'solo');
  else MEMBERS.forEach((_, k) => $('p' + k).classList.remove('solo'));
}

// the play screen
// While you play there are no messages: say() is only read out by a screen reader, and everything here is said by a picture.
// The place decides the colours of the stage: each venue has its own in style.css, by its number in VENUE. A gig is at its venue, a lesson at the venue that holds it.
// The dream has the colours of its hall, whatever the place.
// The poster of the hall hangs in the garage alone.
export function place(i) {
  $('stage').dataset.place = i;
  $('poster').innerHTML = i ? '' : poster();
}
export function setStage(p) {
  place(seq?.v ?? venueOf(save.piece));
  setFlat(null);
  if (roomy(p)) {
    draw(p);
    mark();
  }
  const K = seq && !seq.aud ? Math.min(24, VENUE[seq.v].cap) : 0;
  $('crowd').innerHTML = '<i><b></b></i>'.repeat(K);
  $('crowd').hidden = !K;
  scene();
}

// the run is over: put away what belongs to playing, and give the page its size between runs. on: a set goes on, so the crowd and the hall stay
export function strike(on) {
  $('stage').classList.remove('dark', 'lit', 'count', 'nap', 'call', 'jam');
  $('lane').classList.remove('yours', 'solo');
  bobs.forEach(b => put(b, 'transform', ''));
  voice.move(0);
  me.rest();
  spot(-1);
  dots(0);
  fence();
  if (on) return;
  $('crowd').hidden = $('laps').hidden = true;
  $('stage').classList.remove('dream');
  if (page && $('lane').clientHeight > 340) relay();
}

// once a frame: the lights, the count, the laps and the crowd follow the state of the run
export function scene() {
  const st = $('stage'),
    now = ctx.currentTime,
    pos = g.lead ? (now - g.t0) / g.per : 0,
    count = !!g.lead && !g.hear && pos < g.from,
    solo = !!g.solo,
    ln = $('lane').classList,
    was = ln.contains('solo');
  st.classList.toggle('dark', !!g.sec);
  st.classList.toggle('lit', !g.sec && g.n >= band());
  st.classList.toggle('count', count);
  // your turn: the note that waits for you pulses until you play it
  ln.toggle('yours', !g.lead && !solo && (g.stall || (!g.laps.length && g.i === (g.sec ? g.sec.a : 0))));
  ln.toggle('solo', solo);
  if (count) {
    st.style.setProperty('--up', (calm ? 72 : 72 - 14 * Math.abs(Math.sin(Math.PI * pos))) + 'deg');
    dots(Math.ceil(g.from - g.c0 - 1e-6), Math.max(0, Math.floor(pos - g.c0) + 1));
  } else if (solo) dots(4, Math.max(0, Math.floor((now - g.solo.t0) / g.per / 4) + 1), true);
  else dots(0);
  if (solo && !was) {
    const lab = {};
    for (let m = 60; m < 84; m++) if (g.solo.pcs.has(m % 12)) lab[m] = '•';
    showKeys([], lab);
  } else if (was && !solo) hideKeys(); // a solo: every lit key is right
  if (!dreaming())
    row(
      g.p.loop && !seq && !g.hear
        ? g.laps.map(l => `<i${l.clean ? ' class="ok"' : ''}></i>`).join('') + '<i class="now"></i>'
        : '',
    );
  if (!calm && !dreaming()) hands();
  if (!$('crowd').hidden) {
    const all = [...$('crowd').children],
      K = all.length,
      n = Math.round(K * gigSoFar(seq, g).share);
    all.forEach((p, i) => p.classList.toggle('gone', (i * 7) % K >= n));
  }
}

// Your hands on the stage go down with each right key. The run says how far it is: every step on is a note you played or one that was skipped.
let was = {};
function hands() {
  const now = {g, i: g.i, lead: g.lead, hits: (g.solo || g).hits || 0};
  if (was.g === g) {
    if (now.i > was.i) evs()[pg(now.i - 1)].classList.contains('hit') && press(now.i - 1);
    else if (now.i < was.i && !was.lead)
      press(was.i); // the last note of a lap or of a stretch to practise: it goes round again
    else if (now.hits > was.hits) me.strike('R', ((now.hits * 3) % 8) / 7); // a solo: any of its notes
  }
  was = now;
  me.move();
}
function press(i) {
  for (const side of ['L', 'R']) {
    const own = e => e.n.filter(n => left(g.p, n) === (side === 'L')).map(n => n.m),
      note = own(g.ev[i]).at(-1),
      all = g.ev.flatMap(own),
      low = Math.min(...all);
    if (note) me.strike(side, (note - low) / (Math.max(...all) - low || 1));
  }
}
export const row = L => {
  const l = $('laps');
  if (l.hidden === !!L) l.hidden = !L;
  if (l.dataset.l !== L) l.innerHTML = l.dataset.l = L;
};

// which hand the keyboard picture is for: side, or the hands that have notes to play
const handPic = side => {
  if (!g) return '';
  const ns = (g.miss ? [g.ev[g.i]] : g.ev).flatMap(e => e.n),
    pic = x => `<svg class="hd" viewBox="0 0 24 24">${x}</svg>`;
  if (side) return pic(side === 'L' ? FLIP : HAND);
  return (ns.some(n => left(g.p, n)) ? pic(FLIP) : '') + (ns.some(n => !left(g.p, n)) ? pic(HAND) : '');
};

// the phone stopped the sound: a play sign over the band, any tap carries on
export const nap = () =>
  $('stage').classList.toggle('nap', !!g && !paused && !!ctx && ctx.state !== 'running' && ctx.state !== 'closed');

// the story: band members join for good, each for a skill you have shown, and always in the same order. How many are in?
export const band = () => {
  const next = MEMBERS.findIndex(m => !save.flag[m.flag]);
  return next < 0 ? MEMBERS.length : next;
};
export const crew = () => {
  MEMBERS.forEach((_, i) => $('p' + i).classList.toggle('no', i >= band()));
  arrange();
};
export function show(n) {
  $('stage').dataset.n = n;
  MEMBERS.forEach((_, i) => $('p' + i).classList.toggle('on', i < n));
}
let noteT = 0;
export function tell(a, b = '') {
  say(a, b);
  const n = $('note');
  n.innerHTML = `<b>${esc(a)}</b>${esc(b)}`;
  n.hidden = false;
  clearTimeout(noteT);
  noteT = setTimeout(() => (n.hidden = true), 12000);
}
$('note').onclick = () => ($('note').hidden = true);
export function say(a, b = '') {
  if (!$('res').hidden) {
    $('res').hidden = true; // anything new to say belongs on the stage, so it takes the result down
    ui();
  }
  $('big').textContent = a;
  $('small').textContent = b;
  fit();
}

// on a short screen a long title stays on one line and a long message gets smaller type, so nothing is cut off
export function fit() {
  $('say').dataset.long =
    ($('big').textContent.length > 22 ? 'a' : '') +
    ($('small').textContent.length > 88 ? 'b' : '') +
    ($('small').textContent.length > 150 ? 'c' : '');
}
export function dance(pos, n) {
  if (calm) return;
  if (dreaming()) return sway(pos);
  const s = Math.sin(Math.PI * (((pos % 1) + 1) % 1));
  // the singer sways instead, over two beats
  voice.move(n > SINGER ? Math.sin(Math.PI * pos) : 0, n > SINGER && sings(pos));
  bobs.forEach(
    (b, i) => i === SINGER || put(b, 'transform', `translate(0 ${i < n ? (-5 * s * (i ? 1 : 0.5)).toFixed(2) : 0})`),
  );
  put(armL, 'transform', `rotate(${n ? (16 * s).toFixed(1) : 0} 172 156)`);
  put(armR, 'transform', `rotate(${n ? (-16 * s).toFixed(1) : 0} 218 156)`);
  me.dance(s);
}

// Does the singer sing now? As long as a note of the tune sounds, with a breath before the next one. Not in scales and drills, and not while it is somebody's turn to play alone.
function sings(pos) {
  if (!g || !song(g.p) || g.sec || $('stage').matches('.call, .jam')) return false;
  const e = g.ev[g.lead ? g.c : g.i - 1];
  return !!e && pos >= e.p && pos < e.p + e.d * 0.75;
}
