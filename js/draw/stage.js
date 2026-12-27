// The stage: the band, the lights, the crowd and the messages.

import {$, calm, dreaming, g, save, seq} from '../state.js';
import {inHand, left, song} from '../music.js';
import {ctx} from '../sound.js';
import {HALL, ROOM, VENUE} from '../content/venues.js';
import {esc, ic, keysSvg, pianoPic} from './art.js';
import {fingering} from './fingering.js';
import {MEMBERS, SINGER, dress, member, parts, pianist, put, singer, turnBy, you} from './people.js';
import {DREAM, NIGHT, beam, frame, matOf, matYou, room, spotOf, standing, things} from './places.js';
import {bare, dots, draw, evs, fence, here, mark, page, pg} from './sheet.js';
import {lapsLeft} from '../play/garage.js';
import {barOf, soloComes} from '../play/solo.js';
import {heard} from '../play/touch.js';
import {next, ui} from '../screens/cards.js';
import {edge, win} from '../screens/edges.js';
import {obK} from '../screens/first-run.js';
import {wayOut} from '../screens/front.js';
import {relay} from '../screens/home.js';

export function showKeys(want, lab) {
  $('keys').innerHTML = keysSvg(want, lab);
  $('keys').hidden = false;
  $('keys').classList.toggle('low', !!g?.solo?.page);
  if (page?.full || page?.slim) beside();
}
// the drawn hand, or both, plays these notes over and over, until the keyboard goes
let drawn = [];
export function showHand(ev) {
  showKeys([], {});
  $('keys').innerHTML = '';
  drawn = [true, false]
    .map(lh => ev.map(e => inHand(e, lh)))
    .map(own => own.filter(Boolean))
    .filter(own => own[0])
    .map(own => {
      const keys = Object.fromEntries(own.flatMap(e => e.n.map(n => [n.m, n.f ?? e.f]))),
        host = $('keys').appendChild(document.createElement('div'));
      return fingering(host, {
        keys,
        hand: own[0].lh ? 'left' : 'right',
        steps: own.map(e => e.n.map(n => n.m)),
        loop: true,
      });
    });
  drawn.forEach(h => h.play());
}
// The music has the whole screen, or all but a slim strip: the keyboard lies on a line you are not on. With one line, it is at the end away from your note.
function beside() {
  const {places, shown, top, lineOf, x} = page,
    i = pg(g.i),
    other = places.find((_, k) => shown[k] >= 0 && shown[k] !== lineOf[i]),
    {offsetWidth: w, offsetHeight: h, style} = $('keys');
  const left = other ? (win.w - w) / 2 : x[i] < $('score').clientWidth / 2 ? win.w - edge.r - w - 8 : edge.l + 8,
    over = other
      ? $('lane').getBoundingClientRect().top + top + other.y + (other.high - h) / 2
      : win.h - edge.b - h - 8;
  style.setProperty('--x', left + 'px');
  style.setProperty('--y', over + 'px');
}
export const hideKeys = () => {
  drawn.splice(0).forEach(h => h.stop());
  if (!$('stage').classList.contains('jam')) $('keys').hidden = true; // the keys for your solo stay
};

// the stage, from the back to the front: the room, what stands in it, the dark, a lamp, you, the band
const svg = $('stage').querySelector('svg');
svg.innerHTML =
  `<g id="room"></g><g id="things"></g>${NIGHT}<g id="lamp">${beam([0, 0, 1])}</g><g id="you"></g>` +
  MEMBERS.map((_, i) => `<g class="p on" id="p${i}">${member(i)}</g>`).join('');
export const WHO = MEMBERS.map(m => m.plays);
const people = MEMBERS.map((_, i) => $('p' + i)),
  bobs = people.map(p => p.querySelector('.b-body')),
  heads = people.map(p => parts(p, 'head')),
  strums = people.map(p => parts(p, 'foreL')),
  sticks = parts(people[0], 'foreR'),
  voice = singer(people[SINGER]);
let me, // you, in the drawing that belongs to the place
  at = null, // the place that is drawn: its number in VENUE, or DREAM
  wide = 0; // the stage is so many times wider than high

// Everybody to their places, for the size the stage has now.
function arrange() {
  const box = $('stage').getBoundingClientRect();
  if (!box.height || at === null) return;
  const n = at === DREAM ? 0 : there ? MEMBERS.length : band();
  wide = box.width / box.height;
  const [x, ...size] = frame(at, wide, n);
  // held upright, the pause button would lie on the face at the left of the hall
  put(svg, 'viewBox', [x - (at === HALL && win.up ? 62 : 0), ...size].map(v => v.toFixed(1)).join(' '));
  draw1($('room'), room(at, wide, {quiet: true}));
  draw1(
    $('things'),
    things(at, n) + matYou(at, wide) + MEMBERS.map((_, i) => (i < n ? matOf(at, wide, i) : '')).join(''),
  );
  put($('you'), 'transform', spotOf(at, wide, -1));
  people.forEach((p, i) => put(p, 'transform', spotOf(at, wide, i)));
  spot(-1);
}
// something new from the shop is in use
export function dressUp() {
  dress(svg);
  arrange();
}
// draw a part of the stage again only when it is another one
const draw1 = (el, art) => {
  if (el.art !== art) el.innerHTML = el.art = art;
};
new ResizeObserver(arrange).observe($('stage'));
// the light is on member i, or on you
export function spot(i) {
  if (at === null) return;
  const st = standing(at, wide || 2),
    [x, y, size] = i < 0 ? st.you : st.band[i];
  put($('lamp'), 'transform', `translate(${x} ${y}) scale(${size})`);
  if (i >= 0) people[i].classList.add('on', 'solo');
  else people.forEach(p => p.classList.remove('solo'));
}

// the play screen
// While you play there are no messages: say() is only read out by a screen reader, and everything here is said by a picture.
// A gig is at its venue, what you practise is in the garage, and the dream in its concert hall, whatever the place.
export function place(i) {
  if (i === at) return arrange();
  at = i;
  const own = i === DREAM ? 'gala' : i === HALL ? 'hall' : '';
  if (!me || $('you').dataset.at !== own) {
    $('you').dataset.at = own;
    $('you').innerHTML = you(own);
    me = pianist($('you'));
    me.rest();
  }
  arrange();
}
export function setStage(p) {
  place(dreaming() ? DREAM : (seq?.v ?? ROOM));
  document.body.classList.toggle('bare', bare(p));
  draw(p);
  mark();
  scene();
}
// The parts of the dream, a dot for each: played well, the one you are at, still to come.
export const seats = () => {
  const now = seq.items[seq.k].sec;
  $('stage').classList.add('dream');
  place(DREAM);
  row([0, 1, 2, 3].map(k => `<i${seq.in.includes(k) ? ' class="ok"' : k === now ? ' class="now"' : ''}></i>`).join(''));
};

// the run is over: put away what belongs to playing, and give the page its size between runs. on: a set goes on, so the place stays
export function strike(on) {
  $('stage').classList.remove('lit', 'count', 'nap', 'call', 'jam', 'over');
  $('lane').classList.remove('yours', 'solo', 'back');
  $('turn').hidden = true;
  document.body.classList.remove('hush', 'fix');
  bobs.forEach(b => put(b, 'transform', ''));
  voice.move(0);
  [...heads, ...strums, sticks].forEach(l => turnBy(l, 0));
  me?.rest();
  spot(-1);
  dots(0);
  here(-1);
  fence();
  if (on) return;
  guest();
  $('laps').hidden = true;
  $('stage').classList.remove('dream');
  document.body.classList.remove('bare', 'slim');
  relay();
}

// once a frame: the lights, the count and the laps follow the state of the run
export function scene() {
  const st = $('stage'),
    now = ctx.currentTime,
    pos = g.lead ? (now - g.t0) / g.per : 0,
    solo = !!g.solo,
    count = !!g.lead && !g.hear && !solo && pos < g.from,
    ln = $('lane').classList,
    was = ln.contains('solo');
  if (+st.dataset.n !== heard()) show(heard());
  const hush = now < g.hush;
  if ($('turn').hidden === hush) {
    $('turn').hidden = !hush;
    document.body.classList.toggle('hush', hush);
  }
  document.body.classList.toggle('fix', !!g.sec || !!g.bars);
  st.classList.toggle('lit', !g.sec && g.n >= band());
  st.classList.toggle('count', count);
  // your turn: the note that waits for you pulses until you play it
  ln.toggle('yours', !g.lead && !solo && (g.stall || (!g.laps.length && g.i === (g.sec ? g.sec.a : 0))));
  ln.toggle('solo', solo);
  if (count) {
    st.style.setProperty('--up', (calm ? 0 : 26 * Math.abs(Math.sin(Math.PI * pos))) + 'deg');
    dots(Math.ceil(g.from - g.c0 - 1e-6), Math.max(0, Math.floor(pos - g.c0) + 1));
  } else if (solo) {
    // your own bars, one dot each. In any other bar there is something to read, and the dots are its beats
    const {bars, t0} = g.solo,
      beat = (now - t0) / g.per,
      k = Math.max(0, Math.min(bars.length - 1, Math.floor(beat / 4))),
      read = bars[k] !== 's' || k === bars.length - 1,
      first = bars.indexOf('s'),
      own = bars.split('s').length - 1;
    ln.toggle('read', read);
    if (beat < 0) dots(0);
    else if (read) dots(4, Math.floor(beat % 4) + 1);
    else dots(own, k - first + 1, true);
  } else dots(0);
  if (solo && !was) {
    const lab = {};
    for (let m = 60; m < 84; m++) if (g.solo.pcs.has(m % 12)) lab[m] = '•';
    showKeys([], lab);
  } else if (was && !solo) hideKeys(); // a solo: every lit key is right
  if (!dreaming()) row(g.p.loop && !seq && !g.hear ? rounds() : whose());
  if (!calm) hands();
}

// Your hands on the stage go down with each right key. The run says how far it is: every step on is a note you played or one that was skipped.
let was = {};
// The rounds of a scale: a bead for each, those behind you and those to come. In the last bar of a round it says what follows, and the dots of the repeat sign light up.
const NEW = {short: 'Short notes', swell: 'Soft, loud, soft', swing: 'Long, short'};
const SOLO = {c: 'Listen', y: 'Play it back', s: 'Make it up', a: 'Listen'}; // the bars of a solo, see PLANS in play/solo.js
// a tune in which the band has bars of its own, or you make some up
function whose() {
  if (!g.p.calls && !g.p.jam) return '';
  const st = $('stage').classList;
  if (g.p.gift && !st.contains('jam')) return ''; // a tune you know, with a solo at its end
  return `<b>${st.contains('call') ? 'Listen' : st.contains('jam') ? 'Make it up' : 'Read and play'}</b>`;
}
function rounds() {
  const left = lapsLeft(g.laps.length),
    near =
      !g.sec &&
      !g.solo &&
      g.i > 0 &&
      g.ev[g.ev.length - 1].p - (g.ev[g.i]?.p ?? Infinity) < g.p.bar &&
      g.i >= g.ev.length / 2,
    word = g.solo
      ? SOLO[barOf(Math.max(0, (ctx.currentTime - g.solo.t0) / g.per))]
      : left < 2
        ? near && soloComes()
          ? 'Your solo'
          : 'Last time'
        : near
          ? 'Again'
          : NEW[g.p.change] || '';
  $('lane').classList.toggle('back', near && left > 1);
  return (
    (word && `<b>${word}</b>`) +
    g.laps.map(l => `<i${l.clean ? ' class="ok"' : ''}></i>`).join('') +
    (g.solo?.last ? '' : '<i class="now"></i>') +
    '<i class="to"></i>'.repeat(Math.max(0, left - 1)) +
    (soloComes() || g.solo?.last ? `<s${g.solo ? ' class="now"' : ''}>${ic('tune')}</s>` : '')
  );
}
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

// the phone stopped the sound: a play sign over the band, any tap carries on
export const nap = on => document.body.classList.toggle('nap', on);

// the story: band members join for good, each for a skill you have shown, and always in the same order. How many are in?
export const band = () => {
  const next = MEMBERS.findIndex(m => !save.flag[m.flag]);
  return next < 0 ? MEMBERS.length : next;
};
export const crew = () => {
  MEMBERS.forEach((_, i) => $('p' + i).classList.toggle('no', i >= band() && !(there && i === SINGER)));
  arrange();
};
// The one who sings at the open mic is there before the singer joins your band for good.
let there = false;
export function guest(v = -1) {
  const now = VENUE[v]?.kind === 'sing' && band() <= SINGER;
  if (now === there) return;
  there = now;
  crew();
}
const sung = () => !!g?.p?.sung;
export function show(n) {
  $('stage').dataset.n = n;
  MEMBERS.forEach((_, i) => $('p' + i).classList.toggle('on', i < n || (there && i === SINGER)));
}
// Something is wrong, and you can put it right: it is said over everything, with one button to try again.
// kind: 'none' no piano, with a picture of one. 'lost' it was there. 'sound' the phone keeps the sound asleep.
export function tell(a, b = '', kind = 'lost') {
  say(a, b);
  const n = $('note');
  n.dataset.kind = kind;
  n.innerHTML = `<button class="round" data-n="home" aria-label="Back">${ic('back')}</button><div>${kind === 'none' ? pianoPic(true) : ''}${kind === 'sound' ? '' : `<h2>${esc(a)}</h2><p>${esc(b)}</p>`}<button class="main" data-n="go" aria-label="${kind === 'sound' ? esc(b) : 'Try again'}">${ic({none: 'piano', lost: 'play', sound: 'hear'}[kind])}</button>${kind === 'sound' ? `<h2 class="tag">${esc(b)}</h2>` : ''}</div>`;
  n.hidden = false;
}
$('note').onclick = e => {
  const what = e.target.closest('[data-n]')?.dataset.n;
  if (!what && $('note').dataset.kind !== 'sound') return;
  $('note').hidden = true;
  if (obK >= 0) return $('ob').querySelector('.main').click();
  what === 'home' ? wayOut()() : next();
};
export function say(a, b = '') {
  if (!$('res').hidden) {
    $('res').hidden = true; // anything new to say belongs on the stage, so it takes the result down
    ui();
  }
  $('big').textContent = a;
  $('small').textContent = b;
}
export function dance(pos, n) {
  if (calm) return;
  const s = Math.sin(Math.PI * (((pos % 1) + 1) % 1)); // up and down once a beat
  me.dance(s);
  if (dreaming()) return;
  // the singer sways instead, over two beats
  const sing = n > SINGER || sung();
  voice.move(sing ? Math.sin(Math.PI * pos) : 0, sing && sings(pos));
  bobs.forEach((b, i) => {
    if (i === SINGER) return;
    const on = i < n ? s : 0;
    put(b, 'transform', on ? `translate(0 ${(-3 * on * (i ? 1 : 0.6)).toFixed(2)})` : '');
    turnBy(heads[i], [-5, 4, 5][i] * on);
    turnBy(strums[i], [22, 9, 14][i] * on);
  });
  turnBy(sticks, n ? 24 * s : 0);
}

// Does the singer sing now? As long as a note of the tune sounds, with a breath before the next one. Not in scales and drills, and not while it is somebody's turn to play alone.
function sings(pos) {
  if (!g || !song(g.p) || g.sec || $('stage').matches('.call, .jam')) return false;
  const e = g.ev[g.lead ? g.c : g.i - 1];
  return !!e && pos >= e.p && pos < e.p + e.d * 0.75;
}
