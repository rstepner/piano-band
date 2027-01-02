// The sheet music: a still page, laid out in lines of bars, and the marks on it.

import {$, calm, cur, g, save, seq} from '../state.js';
import {barNo} from '../music.js';
import {faded} from '../play/keys.js';
import {how} from '../play/modes.js';
import {edge, onTurn, win} from '../screens/edges.js';
import {sheet} from './engrave.js';
import {ghost} from './ghost.js';
import {lapsLeft} from '../play/part.js';
import {lettersFor} from '../play/progress.js';

const running = () => document.body.classList.contains('run');
// how high the band is over the music, at least: a slim strip on a phone, more in a large window. What the music does not need goes to the band too.
const BAR = 8; // the line over the music that shows how far you are
const strip = () =>
  win.low ? Math.min(118, win.h * 0.33) : win.w < 560 ? 96 : Math.min(300, Math.max(150, win.h * 0.24));
// while a part is taught, the strip over the music has words and a hand, or both hands (play/teach.js)
const TAUGHT = () =>
  win.low ? Math.min(200, win.h * 0.46) : win.up ? Math.min(400, win.h * 0.4) : Math.min(330, win.h * 0.34);
const teaching = () => document.body.classList.contains('teach');
const SLIM = 56; // of the band, where two lines of music need the room

// Reading lines and drills have no band, so they have no stage either: while you play one, the music fills the screen.
// Laps keep their band, and so does a set.
export const bare = p => !seq && !p.loop && (!!p.read || p.kind === 'Drill') && running();

// n dots, c of them full: the beats of the count-in, at the foot of the clef, before the bar where you start.
export function dots(n, c) {
  let d = $('dots');
  if (!n) {
    d?.remove();
    return;
  }
  const key = [n, c, g.i0].join();
  if (d && d.dataset.key === key) return;
  d?.remove();
  // where the band begins and you come in bars later, they are at its first bar
  const k = !g.i0 && g.p.calls?.includes(0) ? 0 : pg(g.i0 || 0),
    bar = $('score').querySelectorAll('.bar')[page.barOf[k]],
    row = page.rows[page.lineOf[k]],
    edge = +bar.getAttribute('x'),
    sm = row.high < 150 || edge < 100, // little room
    w = Math.min(sm ? 16 : 22, (edge - 14) / (n - 1)), // they end before the bar, where the fingers begin
    r = Math.min(sm ? 5 : 7, w / 3);
  const x = Math.max(r + 5, edge - r - 6 - (n - 1) * w),
    // inside a line, the names and fingers of the bar before are at the foot
    y = bar.previousElementSibling?.matches('.bar') ? row.y + r + 8 : row.y + Math.min(row.foot, row.high - 3) - r;
  d = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  d.id = 'dots';
  d.dataset.key = key;
  d.innerHTML =
    `<rect x="${x - r - 3}" y="${y - r - 3}" width="${(n - 1) * w + 2 * r + 6}" height="${2 * r + 6}" rx="${r + 3}"/>` +
    Array.from(
      {length: n},
      (_, i) =>
        `<circle${i < c ? ' class="on"' : ''} cx="${x + i * w}" cy="${y}" r="${r}" stroke-width="${Math.min(sm ? 2.5 : 3, r / 2)}"/>`,
    ).join('');
  $('score').append(d);
}

// These bars of tune p, by their place on the page: a pickup stands there as a bar of its own, so all after it are one further on.
export const onPage = (p, bars) => bars.map(b => b + page.barOf[0] - barNo(p, p.ev[0].p));
// A veil over the bars of line s that are not the ones to fix. The clef stays clear: you still need it. on: is this bar, by its place on the page, one to fix?
export function veil(s, high, first, on) {
  const f = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  f.setAttribute('class', 'fence');
  f.innerHTML = [...s.querySelectorAll('.bar')]
    .map((b, k) =>
      on(first + k)
        ? ''
        : `<rect x="${+b.getAttribute('x') - 2}" y="0" width="${+b.getAttribute('width') + 4}" height="${high}"/>`,
    )
    .join('');
  s.append(f);
}
// the bars to fix (g.tint) stay clear
export function fence() {
  $('score')
    .querySelectorAll('.fence')
    .forEach(e => e.remove());
  if (!g || !g.tint) return;
  let q = 0;
  $('score')
    .querySelectorAll('.sys')
    .forEach((s, L) => {
      veil(s, page.rows[L].high, q, i => g.tint.has(i));
      q += s.querySelectorAll('.bar').length;
    });
}

// Four notes of a scale to practise: the one that was hard is pink until you play it, and the notes that are not in it are faint.
export function pinks() {
  const {a, b, bad} = g.sec;
  g.ev.forEach((_, i) => {
    const out = i < a || i > b;
    if (!out && bad.has(i)) el(i).classList.add('slip');
    if (out) el(i).classList.add('out');
  });
}

// The notes that went wrong, in pink on music that is only shown. slips: the events, by their place on the page. some: the events of which only some notes were missing, each with their keys: there only these heads are pink.
export const redden = (place, slips, some) =>
  place.querySelectorAll('.ev').forEach(e => {
    const i = +e.dataset.i,
      keys = some.get(i);
    e.classList.toggle('slip', slips.has(i) && !keys);
    e.querySelectorAll('[data-m]').forEach(h => h.classList.toggle('slip', !!keys?.includes(+h.dataset.m)));
  });

// The music waits for a chord: the notes of it that are down already look played.
export const downs = () =>
  el(g.i)?.els.forEach(e =>
    e.querySelectorAll('[data-m]').forEach(h => h.classList.toggle('down', g.got.has(+h.dataset.m))),
  );

// the note heads of event i, the lowest first: [x, y, half its width, the group it is in]
const heads = i =>
  (el(i)?.els || [])
    .flatMap(e => [...e.querySelectorAll('ellipse:not(.tied)')])
    .map(e => [+e.getAttribute('cx'), +e.getAttribute('cy'), +e.getAttribute('rx'), e.closest('.ev')])
    .sort((a, b) => b[1] - a[1]);
const pen = (to, cls, d) => {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('class', cls);
  p.setAttribute('d', d);
  to.append(p);
};

// a long note let go too soon: a dotted line from the note as far as it should have been held. It is about the end of the note, so it is grey: red is for when a note starts (timing.js)
export function holdBar(i) {
  const nx = heads(i + 1)[0],
    W = $('lane').clientWidth;
  heads(i).forEach(([x, y, r, to]) => {
    if (to.querySelector('.hold[d^="M' + (x + r + 5) + ' ' + y + '"]')) return;
    pen(
      to,
      'hold',
      `M${x + r + 5} ${y}H${Math.max(x + r + 12, nx && nx[0] > x ? nx[0] - r - 9 : Math.min(W - 20, x + 90))}`,
    );
  });
}

// a wrong key: the note shakes. The right note in the wrong octave: arrows beside it point to where it is, one for each octave.
export function oops(d) {
  const e = el(g.i),
    h = heads(g.i),
    t = h[h.length - 1];
  e.classList.remove('no');
  e.els.forEach(x => x.querySelectorAll('.oct').forEach(a => a.remove()));
  if (d && t)
    for (let j = 0, s = d < 0 ? -1 : 1; j < Math.abs(d) / 12; j++)
      pen(t[3], 'oct', `M${t[0] + t[2] + 6} ${t[1] + s * (j * 7 - 3)}l6 ${s * 6}l6 ${-s * 6}`);
  void $('score').getBoundingClientRect();
  e.classList.add('no');
}

// the wrong key x itself, in grey beside event i. A gig, the dream and the finale are yours alone: nothing is shown there. octave: the arrows of oops() are up
export const strayed = (i, x, octave) => seq || ghost($('score'), page.sheet, g.p, pg(i), x, octave);

// the page
// The piece is laid out in lines of bars, like print (engrave.js). Notes never move: your eyes do.
// As many lines show as fit, two at least where that can be: for two hands on a phone the band gets a slimmer strip. So you can always read ahead: see lineAt().
export let page = null;
// keep: as high as it is now, for a page that comes in the middle of a run
export function draw(p, keep) {
  const lane = $('lane'),
    high = win.h - edge.t - edge.b,
    wide = win.w - edge.l - edge.r,
    full = bare(p),
    bar = p.loop && !seq ? 0 : BAR, // a scale has its rounds on the stage
    above = full && win.w < 560 ? 62 : 0, // the pause button stands over the music on a narrow page, beside it on any other
    width = full ? Math.min(1100, wide - (above ? 0 : 132)) : Math.max(300, lane.clientWidth || wide);
  let room = keep
      ? lane.clientHeight - (full ? 0 : bar)
      : full
        ? Math.min(660, high - above)
        : Math.max(170, high - (teaching() ? TAUGHT() : strip())) - bar,
    hand = how(p).hand,
    names = lettersFor(p),
    printed = names !== 'off', // without the names there is more room for the notes
    lay = (height, letters = printed) =>
      sheet(p, {width, height, names: letters, hand, full, many: !full, few: faded(p)});
  let s = lay(room);
  if (!full && !keep && !teaching() && (s.n > 1 || p.loop) && (s.K < 2 || s.h < 4.4)) {
    const most = high - SLIM - bar,
      two = [printed, !!p.loop && printed].map(letters => lay(most, letters)).find(o => o.K > 1); // in a tune the next line helps more than the letters. Scales and chords keep them
    if (two && (two.K > s.K || two.h > s.h)) [s, room] = [two, most];
  }
  const {places} = s,
    height = full || keep ? room : Math.min(room, Math.ceil(places.at(-1).y + places.at(-1).high + places[0].y));
  // held upright the band gets a third of the screen, never more: then there is mostly floor. The lines of a short tune stand further apart.
  // In a large window a short tune gets almost half of it, or the band would leave it a strip.
  const alone = s.n <= s.K, // all of it is on the page
    least = win.up
      ? Math.round(win.h * 0.64 - edge.b) - bar
      : alone && !win.low
        ? Math.min(room, Math.round(win.h * 0.47))
        : 0,
    tall = full || keep ? height : Math.max(height, least),
    gap = alone ? Math.min(44, (tall - height) / (s.K + 1)) : 0,
    rest = alone ? (tall - height - gap * (s.K + 1)) / 2 : 0;
  places.forEach((r, k) => (r.y += rest + gap * (k + 1)));
  // the left hand alone stands at the foot of the page, where its staff is in music for two hands
  const last = places.at(-1),
    foot = Math.max(...s.rows.filter((_, L) => p.loop || L % s.K === s.K - 1).map(r => r.foot)),
    drop = s.bass ? Math.max(0, tall - last.y - Math.min(last.high, foot + 6)) : 0;
  places.forEach(r => (r.y += drop));
  s.rows.forEach((r, L) => (r.y = places[L % s.K].y));
  lane.dataset.names = names;
  lane.style.height = (full ? high : tall + bar) + 'px';
  page = {
    sheet: s,
    lineOf: s.events.map(e => e.system),
    barOf: s.events.map(e => e.bar),
    K: s.K,
    places,
    loop: !!p.loop && s.K > 1,
    SH: s.SH,
    rows: s.rows,
    n: s.n,
    grand: s.grand,
    bass: s.bass,
    full,
    top: full ? Math.max(above, (high - height) / 2) : bar,
    x: s.events.map(e => e.x),
    hd: hand,
    names,
    slim: !full && win.h - edge.t - edge.b - tall - bar < 90, // too little left of the stage for the keyboard
    peek: null, // the first bar of the next line, while it is in sight: see peek()
  };
  document.body.classList.toggle('slim', page.slim && running());
  const sv = $('score');
  sv.setAttribute('width', width);
  sv.setAttribute('height', tall);
  sv.style.left = (full ? (wide - width) / 2 : 0) + 'px';
  sv.style.top = page.top + 'px';
  sv.innerHTML = s.svg;
  let q = 0;
  page.ends = [...sv.querySelectorAll('.sys')].map(s => (q += s.querySelectorAll('.bar').length) - 1); // the last bar of each line
  if (p.loop && (s.K > 1 || s.n > 1)) twins(sv);
  if (p.heart) cover(p.heart);
  move(0);
}
// A piece that goes round: a second copy of each line, for the round that comes next. It is only to look at, so it has none of the names by which the lines you play are found.
function twins(sv) {
  sv.querySelectorAll('.sys').forEach(s => {
    const t = s.cloneNode(true);
    t.setAttribute('class', 'twin');
    t.querySelectorAll('.name, .bar ~ .bar').forEach(e => e.remove());
    t.querySelectorAll('.ev, .ped, .bar').forEach(e => {
      e.removeAttribute('class');
      delete e.dataset.i;
    });
    sv.append(t);
  });
}
// Bars to play by heart (heart in content/own.js) are empty until you have played them, or until a note in them goes wrong.
function cover(bars) {
  $('score')
    .querySelectorAll('.bar')
    .forEach((b, q) => {
      if (!bars.includes(q)) return;
      const c = b.cloneNode();
      c.setAttribute('class', 'heart');
      c.dataset.b = q;
      b.closest('.sys').append(c);
    });
}
// b: this bar. past: and all before it
export const uncover = (b, past) =>
  $('score')
    .querySelectorAll('.heart')
    .forEach(c => (+c.dataset.b === b || (past && +c.dataset.b < b)) && c.remove());
// the pedal marks where your foot was in time (play/pedal.js)
export const feet = () =>
  $('score')
    .querySelectorAll('.ped')
    .forEach(e => e.classList.toggle('ok', !!g?.foot?.ok.has(+e.dataset.k)));
// draw the page again, and keep what was played
export function redraw() {
  const was = evs().map(e => e.getAttribute('class'));
  draw(g?.p || cur);
  evs().forEach((e, i) => e.setAttribute('class', was[i]));
  if (g?.got?.size) downs();
  feet();
  offTimes();
  move(g ? pg(g.lead ? Math.max(0, g.v) : g.i) : 0);
}
// here and not on a page: it comes before all that is laid out in the room the music leaves
onTurn(redraw);

// Events in playing order. A note's stem can sit in its own group, so one event may be several elements.
export const evs = () => {
  const out = [];
  $('score')
    .querySelectorAll('.ev')
    .forEach(el => (out[el.dataset.i] = out[el.dataset.i] || new Ev()).els.push(el));
  return out;
};

// event i of the run, on the page
export const pg = i => g.ev?.[i]?.k ?? i; // the start of a lesson has no events yet
export const el = i => evs()[pg(i)];
class Ev {
  els = [];
  setAttribute(k, v) {
    this.els.forEach(e => e.setAttribute(k, v));
  }
  getAttribute(k) {
    return this.els[0].getAttribute(k);
  }
  get classList() {
    const els = this.els;
    return {
      add: c => els.forEach(e => e.classList.add(c)),
      remove: c => els.forEach(e => e.classList.remove(c)),
      contains: c => els[0].classList.contains(c),
    };
  }
}

// What is in place k, of the places the page has, while you play event i: a line, counted from the first one of this round. The line you play never moves. In the places after it are the next ones,
// so a place gets its new line when the old one is played: not at once, as your eyes jump then, but when you are in the second bar of the new line.
// The last lines have none after them: over them stay those you played, and under them it is empty. In a piece that goes round, the next round comes after them.
// base: the place of the first line. n and above: a line of the next round. -1: nothing.
function lineAt(k, i, base, again) {
  const {lineOf, barOf, K, n} = page,
    L = lineOf[i],
    own = (base + L) % K,
    away = (k - own + K) % K,
    justHere = barOf[i] === barOf[lineOf.indexOf(L)] && barOf[lineOf.lastIndexOf(L)] !== barOf[i];
  if (K > 1 && L && away === K - 1 && justHere) return L - 1;
  if (L + away < (again ? 2 * n : n)) return L + away;
  return k < own && L + away - K >= 0 ? L + away - K : -1;
}
// does another round of a piece that goes round come at all?
const inRounds = () => !seq && running() && !!g && !g.hear && !g.sec;
// Show the lines around event i. A line that comes into the place of one that is played slides in from the right.
// In a scale each round begins one place further on than the last one ended: you read on, as in any other music, and never jump back.
// The left hand alone never has its only line at the top, where the right hand is in music for two hands.
export function move(i) {
  if (!page) return;
  const {lineOf, rows, places, K, n, loop} = page,
    at = Math.min(i, lineOf.length - 1),
    done = (loop && !seq && g?.laps?.length) || 0,
    left = loop && inRounds() ? lapsLeft(done) : 1, // rounds, with this one
    again = left > 1,
    // one line for the left hand alone: its last round, with nothing after it, is in the lowest place
    base = page.bass && n === 1 ? (((K - left) % K) + K) % K : (done * n) % K,
    now = places.map((_, k) => lineAt(k, at, base, again)),
    was = page.shown,
    begun = unpeek(); // its first bar stands there already, so it does not slide in
  page.shown = now;
  const lay = (s, q) => {
    const k = now.indexOf(q);
    s.style.display = k < 0 ? 'none' : '';
    if (k < 0) return;
    const {y} = places[k];
    if (q < n) rows[q].y = y;
    s.setAttribute('transform', `translate(0 ${y})`);
    if (calm || s === begun || !running() || !lineOf[at] || was?.[k] !== q - K) return;
    s.animate([{transform: `translate(${$('score').clientWidth}px, ${y}px)`}, {transform: `translate(0, ${y}px)`}], {
      duration: K > 1 ? 450 : 250,
      easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)',
    });
  };
  $('score').querySelectorAll('.sys').forEach(lay);
  $('score')
    .querySelectorAll('.twin')
    .forEach((s, q) => lay(s, n + q));
  $('score')
    .querySelectorAll('.bar')
    .forEach((b, q) => {
      b.classList.toggle('sec', !!g && !!g.tint && g.tint.has(q));
    });
  fence();
}
export function mark() {
  el(g.i)?.classList.add('now');
  move(pg(g.i));
  peek(page.barOf[pg(g.i)]);
}
// Where the page holds one line only: in its last bar, b, the first bar of the next line comes into sight, in the place it will have when its line comes. So you can read on without a gap.
// Nothing moves: of this line only the last bar stays, and a thin upright line stands at the end of the next one's first bar. move() takes it all away.
function peek(b) {
  if (page.peek?.b === b) return;
  unpeek();
  const {K, n, ends, shown, rows, places, barOf} = page,
    L = shown[0];
  if (K > 1 || !g || b !== ends[L] || b - (ends[L - 1] ?? -1) < 2) return;
  const on = L + 1 < n, // else its first line comes again, in a piece that goes round
    next = on ? b + 1 : 0;
  if (!on && (n < 2 || !inRounds() || lapsLeft(g.laps?.length || 0) < 2)) return;
  if (g.tint && !g.tint.has(next)) return; // not one of the bars to fix
  if (!g.hear && g.ev[g.i] && barOf[pg(g.i)] < b) return; // a note of the bar before may still come
  const score = $('score'),
    bars = score.querySelectorAll('.bar'),
    cut = bars[b].parentNode,
    line = on ? bars[next].parentNode : score.querySelector('.twin');
  if (!line) return;
  // the bar lines: where the next one's first bar ends, and where the last bar begins
  const end = +bars[next].getAttribute('x') + +bars[next].getAttribute('width') + 2,
    from = +bars[b].getAttribute('x') - 2;
  if (end + 4 > from) return; // no room for both
  const {y} = places[0],
    q = on ? L + 1 : 0,
    edges = document.createElementNS('http://www.w3.org/2000/svg', 'g'),
    clip = (id, x, w) => `<clipPath id="${id}"><rect x="${x}" y="-500" width="${w}" height="2000"/></clipPath>`;
  edges.id = 'peek';
  edges.setAttribute('transform', `translate(0 ${y})`);
  edges.innerHTML =
    clip('peekNext', -500, end + 500) +
    clip('peekLast', from, 5000) +
    `<path d="M${end} 4V${Math.max(rows[L].high, rows[q].high) - 4}"/>`;
  score.append(edges);
  cut.setAttribute('clip-path', 'url(#peekLast)');
  line.setAttribute('clip-path', 'url(#peekNext)');
  line.setAttribute('transform', `translate(0 ${y})`);
  line.style.display = '';
  page.peek = {b, q, cut, line, end};
}
// all of this line again, and nothing of the next. Returns the line that was in sight with its first bar
function unpeek() {
  const {cut, line} = page.peek || {};
  page.peek = null;
  if (!line) return null;
  $('peek')?.remove();
  for (const s of [cut, line]) s.removeAttribute('clip-path');
  line.style.display = 'none';
  return line;
}
// where that first bar is on the screen, for what looks for a free place. Nothing when there is none
export function peekBox() {
  if (!page.peek) return null;
  const {left, top} = $('score').getBoundingClientRect(),
    {q, end} = page.peek,
    y = top + page.places[0].y;
  return {left, right: left + end, width: end, top: y, bottom: y + page.rows[q].foot};
}
// is event i, by its place on the page, not in one of the lines that are cut? Of the line you play, the last bar is in sight; the next one's first bar is in peekBox()
export const uncut = i => !page.peek || page.barOf[i] === page.peek.b;
// Where the music is: the bar you are in is tinted, and over it is a dot for each beat, all at the same distance, as beats are. They light up in time, one after the other.
// b: the bar, counted on the page from 0, or -1 for none. n: its beats, or 0 when the band does not lead: then there is no clock. x: how many of them have begun.
// In the last bar of a line, the bar where the next line begins has an edge: your eyes go there next.
export function here(b, n = 0, x = 0) {
  peek(b);
  const key = [b, n, x].join();
  if (page.here === key) return;
  page.here = key;
  const bars = [...$('score').querySelectorAll('.bar')],
    bar = bars[b],
    next = bars[b + 1] || $('score').querySelector('.twin rect'), // of the next round
    turns = bar && next && next.parentNode !== bar.parentNode && (!g.tint || g.tint.has(b + 1));
  $('score').querySelector('.next')?.classList.remove('next');
  if (turns) next.classList.add('next');
  bars.forEach((e, q) => e.classList.toggle('here', q === b));
  let t = $('beats');
  if (!bar || !n) return t?.remove();
  if (t?.dataset.key !== b + ',' + n) {
    t?.remove();
    t = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    t.id = 'beats';
    t.dataset.key = b + ',' + n;
    const w = +bar.getAttribute('width'),
      gap = Math.min(18, (w - 16) / n),
      x0 = +bar.getAttribute('x') + (w - (n - 1) * gap) / 2;
    t.innerHTML = Array.from(
      {length: n},
      (_, k) => `<circle cx="${(x0 + k * gap).toFixed(1)}" cy="7.5" r="3.5"/>`,
    ).join('');
    bar.parentNode.append(t);
  }
  [...t.children].forEach((c, k) => c.classList.toggle('on', k < x));
}
// is the line after the one with event i in sight, while you play that one?
export const ahead = i => {
  const {K, n, lineOf} = page;
  return K > 1 || lineOf[i] + 1 === n;
};

// ---------- early and late ----------
// The right note at the wrong time: a red mark beside it, on its left when you were too early, on its right when you were too late, and the word for a moment.
// The further off, the longer the mark. What you played wrong is the note's own colour, and the grey note of ghost.js. The time itself is told by here() in sheet.js.
const HIGH = 7, // of the mark, in pixels
  LEAST = 10, // and how long it is: at least, and this much more for each beat
  BEAT = 26;

// the highest note head of event i that is yours to play
const head = i =>
  el(i)
    .els.flatMap(e => [...e.querySelectorAll('ellipse:not(.tied)')])
    .filter(e => !e.closest('g[opacity]'))
    .map(e => ({x: +e.getAttribute('cx'), y: +e.getAttribute('cy'), r: +e.getAttribute('rx')}))
    .sort((a, b) => a.y - b.y)[0];

const make = (tag, cls, at) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  e.setAttribute('class', cls);
  for (const k in at) e.setAttribute(k, at[k]);
  return e;
};

// Event i was played at beat x, too early or too late. fresh: just now. A gig, the dream and the finale are yours alone.
export function offTime(i, x, fresh) {
  const h = head(i),
    L = page.lineOf[pg(i)],
    {p} = g.ev[i],
    late = x > p;
  onTime(i);
  if (!h || seq) return;
  const s = $('score').querySelectorAll('.sys')[L],
    width = LEAST + BEAT * Math.min(1, Math.abs(x - p)),
    gap = h.r + 5;
  s.insertBefore(
    make('rect', 'offtime', {
      'data-i': i,
      x: (late ? h.x + gap : h.x - gap - width).toFixed(1),
      y: (h.y - HIGH / 2).toFixed(1),
      width: width.toFixed(1),
      height: HIGH,
      rx: HIGH / 2,
    }),
    s.querySelector('.ev'), // under everything that is printed
  );
  if (!fresh) return;
  const y = h.y > 34 ? h.y - 14 : Math.min(page.rows[L].high - 4, h.y + 26),
    w = make('text', 'when', {'text-anchor': 'middle', x: h.x, y});
  w.textContent = late ? 'late' : 'early';
  s.append(w);
  w.addEventListener('animationend', () => w.remove());
}
// it was in time after all, or it is to be played again
export const onTime = i => $('score').querySelector(`.offtime[data-i="${i}"]`)?.remove();
const allOnTime = () =>
  $('score')
    .querySelectorAll('.offtime, .when')
    .forEach(e => e.remove());
// the page was drawn again
export const offTimes = () => Object.entries(g?.when || {}).forEach(([i, x]) => offTime(+i, x));
// all notes black again
export const clearPage = () => {
  evs().forEach(e => e.setAttribute('class', 'ev'));
  feet();
  allOnTime();
  if (g) g.when = {};
};
