// The sheet music: a still page, laid out in lines of bars, and the marks on it.

import {$, cur, g, save, seq} from '../state.js';
import {how} from '../play/modes.js';
import {edge, win} from '../screens/edges.js';
import {sheet} from './engrave.js';
import {ghost} from './ghost.js';
import {offTimes} from './timing.js';

const running = () => document.body.classList.contains('run');
// how high the band is over the music, at least: a slim strip on a phone, more in a large window. What the music does not need goes to the band too.
const BAR = 8; // the line over the music that shows how far you are
const strip = () =>
  win.low ? Math.min(118, win.h * 0.33) : win.w < 560 ? 96 : Math.min(300, Math.max(150, win.h * 0.24));

// Reading lines and drills have no band, so they have no stage either: while you play one, the music fills the screen.
// Laps keep their band, and so does a set.
export const bare = p => !seq && !p.loop && (!!p.read || p.kind === 'Drill') && running();

// n dots, c of them full: the beats of the count-in, at the foot of the clef, before the bar where you start. In a solo, its bars, in the middle of the page.
export function dots(n, c, mid) {
  let d = $('dots');
  if (!n) {
    d?.remove();
    return;
  }
  const key = [n, c, mid, g.i0].join();
  if (d && d.dataset.key === key) return;
  d?.remove();
  const k = pg(g.i0 || 0),
    bar = $('score').querySelectorAll('.bar')[page.barOf[k]],
    row = page.rows[page.lineOf[k]],
    sm = row.high < 150 || +bar.getAttribute('x') < 100, // little room
    r = mid ? 14 : sm ? 5 : 7,
    w = mid ? 44 : sm ? 16 : 22;
  const x = mid
      ? ($('lane').clientWidth - (n - 1) * w) / 2
      : Math.max(r + 7, +bar.getAttribute('x') - r - 6 - (n - 1) * w),
    // inside a line, the names and fingers of the bar before are at the foot
    y = mid
      ? $('lane').clientHeight / 2
      : bar.previousElementSibling?.matches('.bar')
        ? row.y + r + 8
        : row.y + Math.min(row.foot, row.high - 3) - r;
  d = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  d.id = 'dots';
  d.dataset.key = key;
  d.innerHTML =
    (mid
      ? ''
      : `<rect x="${x - r - 3}" y="${y - r - 3}" width="${(n - 1) * w + 2 * r + 6}" height="${2 * r + 6}" rx="${r + 3}"/>`) +
    Array.from(
      {length: n},
      (_, i) =>
        `<circle${i < c ? ' class="on"' : ''} cx="${x + i * w}" cy="${y}" r="${r}" stroke-width="${sm && !mid ? 2.5 : 3}"/>`,
    ).join('');
  $('score').append(d);
}

// A veil over the bars of line s that are not the ones to fix. The clef stays clear: you still need it. on: is this bar, by its number in the tune, one to fix?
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
// As many lines show as fit. On the last of them, the lines of the next page are over it already, so you can read ahead.
export let page = null;
// keep: as high as it is now, for a page that comes in the middle of a run
export function draw(p, keep) {
  const lane = $('lane'),
    high = win.h - edge.t - edge.b,
    wide = win.w - edge.l - edge.r,
    full = bare(p),
    above = full && win.w < 560 ? 62 : 0, // the pause button stands over the music on a narrow page, beside it on any other
    width = full ? Math.min(1100, wide - (above ? 0 : 132)) : Math.max(300, lane.clientWidth || wide);
  const room = keep
      ? lane.clientHeight - (full ? 0 : BAR)
      : full
        ? Math.min(660, high - above)
        : Math.max(170, high - strip()) - BAR,
    hand = how(p).hand,
    names = save.names !== 'off', // without the names there is more room for the notes
    s = sheet(p, {width, height: room, names, hand, full, many: !full}),
    height = full || keep ? room : Math.min(room, Math.ceil(Math.max(...s.rows.map(r => r.y + r.high)) + s.rows[0].y));
  // held upright the band gets a third of the screen, never more: then there is mostly floor. The lines of a short tune stand further apart.
  const tall = full || keep || !win.up ? height : Math.max(height, Math.round(win.h * 0.64 - edge.b) - BAR),
    alone = s.rows.at(-1).page === s.rows[0].page, // one page is all there is
    gap = alone ? Math.min(44, (tall - height) / (s.rows.length + 1)) : 0,
    rest = alone ? (tall - height - gap * (s.rows.length + 1)) / 2 : 0;
  s.rows.forEach((r, k) => (r.y += rest + gap * (k + 1)));
  lane.style.height = (full ? high : tall + BAR) + 'px';
  page = {
    sheet: s,
    lineOf: s.events.map(e => e.system),
    barOf: s.events.map(e => e.bar),
    K: s.K,
    SH: s.SH,
    rows: s.rows,
    n: s.n,
    grand: s.grand,
    bass: s.bass,
    full,
    top: full ? Math.max(above, (high - height) / 2) : BAR,
    x: s.events.map(e => e.x),
    hd: hand,
    names,
  };
  const sv = $('score');
  sv.setAttribute('width', width);
  sv.setAttribute('height', tall);
  sv.style.left = (full ? (wide - width) / 2 : 0) + 'px';
  sv.style.top = page.top + 'px';
  sv.innerHTML = s.svg;
  if (p.heart) cover(p.heart);
  move(0);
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
  draw(g?.solo?.page || g?.p || cur, !!g?.solo?.page);
  evs().forEach((e, i) => e.setAttribute('class', was[i]));
  feet();
  offTimes();
  move(g ? pg(g.lead ? Math.max(0, g.v) : g.i) : 0);
}
// the names were switched off or on again: the page has another size with them
new MutationObserver(() => {
  if (page && page.names !== (save.names !== 'off')) redraw();
}).observe($('lane'), {attributes: true, attributeFilter: ['data-names']});

// Events in playing order. A note's stem can sit in its own group, so one event may be several elements.
export const evs = () => {
  const out = [];
  $('score')
    .querySelectorAll('.ev')
    .forEach(el => (out[el.dataset.i] = out[el.dataset.i] || new Ev()).els.push(el));
  return out;
};

// event i of the run, on the page
export const pg = i => g.ev[i]?.k ?? i;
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

// Show the lines of the page that holds event i, and mark the bar being played. On the last line, what fits over it is already the next page.
export function move(i) {
  if (!page) return;
  const {lineOf, barOf, rows} = page,
    j = Math.min(i, lineOf.length - 1),
    L = lineOf[j],
    here = rows[L],
    ends = rows[L + 1]?.page !== here.page,
    shown = (r, q) =>
      r.page === here.page
        ? q >= L || !ends || !rows[L + 1]
        : ends && r.page === here.page + 1 && r.y + r.high <= here.y + 1;
  $('score')
    .querySelectorAll('.sys')
    .forEach((s, q) => {
      const r = rows[q],
        on = shown(r, q);
      s.style.display = on ? '' : 'none';
      if (on) s.setAttribute('transform', `translate(0 ${r.y})`);
    });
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
}
// how far along its line of music that is: from event i of the printed piece, f of the way to the next one, or to the end of the line
export function along(i, f) {
  const at = page.sheet.events[i],
    to = page.sheet.events[i + 1];
  return at.x + ((to?.system === at.system ? to.x : ends(at.system)[1]) - at.x) * f;
}
// where the bars of line L start and end
export const ends = L => {
  const b = [...$('score').querySelectorAll('.sys')[L].querySelectorAll('.bar')],
    at = (e, k) => +e.getAttribute(k);
  return [at(b[0], 'x'), at(b.at(-1), 'x') + at(b.at(-1), 'width')];
};
// Where the music is: a thin line through the page. It goes with the beat of the band, and jumps back to the start with it. When you lead, it stands at the note that waits for you.
// event i of the printed piece, and how far it is from there to the next one, 0 to 1. i below 0: no line.
export function scan(i, f = 0) {
  let l = $('scan');
  const at = page.sheet.events[i];
  if (!at || g.p.ev.length !== page.lineOf.length) return l?.remove();
  const sys = $('score').querySelectorAll('.sys')[at.system],
    {staves} = page.rows[at.system],
    {h} = page.sheet,
    x = along(i, f).toFixed(1);
  if (l?.parentNode !== sys) {
    l?.remove();
    l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.id = 'scan';
    l.setAttribute('y1', staves[0] - 3 * h);
    l.setAttribute('y2', staves[page.grand ? 1 : 0] + 10 * h);
    sys.insertBefore(l, sys.querySelector('.ev'));
  }
  if (l.getAttribute('x1') === x) return;
  l.setAttribute('x1', x);
  l.setAttribute('x2', x);
}
// is the line after the one with event i in sight, while you play that one?
export const ahead = i => {
  const {rows, lineOf} = page,
    a = rows[lineOf[i]],
    b = rows[lineOf[i] + 1];
  return !b || b.page === a.page || b.y + b.high <= a.y + 1;
};
