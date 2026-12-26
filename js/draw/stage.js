// The stage: the band, the lights, the crowd and the messages.

import {$, calm, cur, dreaming, g, paused, save, seq} from '../state.js';
import {isLong, left} from '../music.js';
import {ctx} from '../sound.js';
import {VENUE, venueOf} from '../content/venues.js';
import {FLIP, FLOOR, HAND, SUN, amps, esc, keysSvg, tall} from './art.js';
import {sway} from './hall.js';
import {BACK_TO_FRONT, BAND, YOU, lineUp, pianist, put} from './people.js';
import {bare, dots, draw, evs, fence, mark, page, pg, roomy, setFlat} from './sheet.js';
import {relay} from '../screens/home.js';

export function showKeys(want, lab) {
  $('keys').innerHTML = handPic() + keysSvg(want, lab);
  $('keys').hidden = false;
  if (page?.full) beside();
}
// The music has the whole screen: the keyboard lies on the line you are not on. With one line, it is at the end away from your note.
function beside() {
  const {K, SH, top, lineOf, x} = page,
    i = pg(g.i),
    {offsetWidth: w, offsetHeight: h, style} = $('keys');
  const left = K === 2 ? (innerWidth - w) / 2 : x[i] < $('score').clientWidth / 2 ? innerWidth - w - 8 : 8,
    over = K === 2 ? top + (1 - (lineOf[i] % 2)) * SH + (SH - h) / 2 : innerHeight - h - 8;
  style.setProperty('--x', left + 'px');
  style.setProperty('--y', over + 'px');
}
export const hideKeys = () => {
  $('keys').hidden = true;
};

// the stage, from the back to the front: rays, sun, floor, amps, your lamp, the band, you
const ray = i => {
  const a = -0.18 - (i * Math.PI) / 12,
    p = x => `${195 + 900 * Math.cos(x)} ${178 + 900 * Math.sin(x)}`;
  return `<path d="M195 178L${p(a)}L${p(a + 0.13)}z"/>`;
};
const svg = $('stage').querySelector('svg');
svg.innerHTML =
  `<g id="rays">${[...Array(12)].map((_, i) => ray(i)).join('')}</g>${SUN}${FLOOR}<path class="edge" d="M-3000 252h6400v6h-6400z" fill="#7a2c5e"/><g id="amps"></g>` +
  '<g id="lamp" fill="#ffd05a"><path d="M-22-900H22L92 254H-92z"/><ellipse cy="254" rx="92" ry="11.500"/></g>' +
  BACK_TO_FRONT.map(i => `<g class="p on" id="p${i}">${BAND[i].art}</g>`).join('') +
  `<g id="you">${YOU}</g>`;
export const WHO = ['Drums', 'Bass', 'Guitar'];
export const bobs = WHO.map((_, i) => $('p' + i).querySelector('.b-body'));
export const base = bobs.map(() => '');
const armL = $('p0').querySelector('.b-armL'),
  armR = $('p0').querySelector('.b-armR'),
  me = pianist($('you'));

// Everybody to their places. On the low strip of a phone on its side you sit beside the band, on any other stage before it.
// Your place is the front left from the first lesson on, also while the drums are still empty.
function arrange() {
  const {box, you, apart} = lineUp(Math.max(1, band()), !tall());
  put(svg, 'viewBox', box.join(' '));
  for (const id of ['you', 'lamp']) put($(id), 'transform', `translate(${you.join(' ')})`);
  $('p1').style.translate = `${-apart}px`;
  $('p2').style.translate = `${apart}px`;
  $('amps').innerHTML = amps(apart);
}
matchMedia('(min-height: 481px)').onchange = arrange;

// the play screen
// While you play there are no messages: say() is only read out by a screen reader, and everything here is said by a picture.
// The place decides the colours of the stage: each venue has its own in style.css, by its number in VENUE. A gig is at its venue, a lesson at the venue that holds it.
// The dream has the colours of its hall, whatever the place.
export const place = i => ($('stage').dataset.place = i);
export function setStage(p) {
  place(seq?.v ?? venueOf(save.piece));
  setFlat(null);
  document.body.classList.toggle('bare', bare(p));
  if (bare(p) || roomy(p)) {
    draw(p);
    mark();
  }
  const K = seq && !seq.aud ? Math.min(24, VENUE[seq.v][3]) : 0;
  $('crowd').innerHTML = '<i><b></b></i>'.repeat(K);
  $('crowd').hidden = !K;
  scene();
}

// the run is over: put away what belongs to playing, and give the page its size between runs. on: a set goes on, so the crowd and the hall stay
export function strike(on) {
  $('stage').classList.remove('dark', 'lit', 'count', 'nap');
  $('lane').classList.remove('yours', 'solo');
  me.rest();
  dots(0);
  fence();
  if (on) return;
  $('crowd').hidden = $('laps').hidden = true;
  $('stage').classList.remove('dream');
  document.body.classList.remove('bare');
  if (page && (page.full || $('lane').clientHeight > 340)) relay();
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
      n = Math.round(K * turnout());
    all.forEach((p, i) => p.classList.toggle('gone', (i * 7) % K >= n));
  }
}

// Your hands on the stage go down with each right key. The run says how far it is: every step on is a note you played or one that was skipped.
let was = {};
function hands() {
  const now = {g, i: g.i, lead: g.lead, hits: g.solo ? g.solo.hits : 0};
  if (was.g === g) {
    if (now.i > was.i) evs()[pg(now.i - 1)].classList.contains('hit') && press(now.i - 1);
    else if (now.i < was.i && !was.lead)
      press(was.i); // the last note of a lap or of a stretch to practise: it goes round again
    else if (now.hits > was.hits) me.strike('R', ((now.hits * 3) % 8) / 7); // a solo: any note of the scale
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

// The share of the crowd still there, from the numbers gigEnd() scores with, as if every note still to come goes well. At the last note it is the score.
function turnout() {
  const s = seq,
    ps = s.items.map((it, i) => (i === s.k ? cur : it.p)),
    sum = k => s.res.reduce((a, r) => a + r[k], 0),
    N = ps.reduce((a, p) => a + p.ev.length, 0),
    longs = ps.reduce((a, p) => a + p.ev.filter(e => isLong(p, e)).length, 0);
  const n = g.ev.length,
    med = g.o.lead ? g.tp : [...g.r].sort((a, b) => a.q - b.q)[g.r.length >> 1]?.q || 1,
    dev = Math.sqrt(g.r.reduce((a, r) => a + Math.log(r.q / med) ** 2, 0) / (g.r.length || 1));
  const steady = Math.max(
    0,
    Math.round((100 - (100 * dev * g.i) / n) * (g.o.lead ? 1 - (g.st || []).filter(x => x === 2).length / n : 1)),
  );
  return (
    0.55 * (1 - (sum('bad') + g.bad.size) / N) +
    (0.3 * (sum('steady') + steady + 100 * (ps.length - s.k - 1))) / ps.length / 100 +
    0.15 * (longs ? 1 - Math.min(1, (sum('cuts') + g.cut.size) / longs) : 1)
  );
}

// which hand the keyboard picture is for
const handPic = () => {
  if (!g) return '';
  const ns = (g.miss ? [g.ev[g.i]] : g.ev).flatMap(e => e.n),
    pic = x => `<svg class="hd" viewBox="0 0 24 24">${x}</svg>`;
  return (ns.some(n => left(g.p, n)) ? pic(FLIP) : '') + (ns.some(n => !left(g.p, n)) ? pic(HAND) : '');
};

// the phone stopped the sound: a play sign over the band, any tap carries on
export const nap = () =>
  $('stage').classList.toggle('nap', !!g && !paused && !!ctx && ctx.state !== 'running' && ctx.state !== 'closed');

// the story: band members join for good, each for a skill you have shown. Drummer, then bass, then guitar.
export const MEMBER = [
  ['The drummer', 'you held the beat through a whole tune'],
  ['The bass player', 'you changed chords cleanly in the left hand'],
  ['The guitarist', 'you played scales cleanly in several keys'],
];
export const band = () => {
  const f = save.flag;
  return f.beat ? (f.chords ? (f.scales ? 3 : 2) : 1) : 0;
};
export const crew = () => {
  WHO.forEach((_, i) => $('p' + i).classList.toggle('no', i >= band()));
  arrange();
};
export function show(n) {
  $('stage').dataset.n = n;
  WHO.forEach((_, i) => $('p' + i).classList.toggle('on', i < n));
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
  bobs.forEach((b, i) => put(b, 'transform', `translate(0 ${i < n ? (-5 * s * (i ? 1 : 0.5)).toFixed(2) : 0})`));
  put(armL, 'transform', `rotate(${n ? (16 * s).toFixed(1) : 0} 172 156)`);
  put(armR, 'transform', `rotate(${n ? (-16 * s).toFixed(1) : 0} 218 156)`);
  me.dance(s);
}
