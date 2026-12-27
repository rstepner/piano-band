// The sheet music: a still page, laid out in lines of bars, and the marks on it.

import {$, cur, g, save, seq} from '../state.js';
import {how} from '../play/modes.js';
import {edge} from '../screens/edges.js';
import {sheet} from './engrave.js';

// Upright, a tune gets a tall page with two lines on it while you play. flat: a piece that turned out to need one line only.
let flat = null;
export const setFlat = x => {
  flat = x;
};
export const roomy = p =>
  flat !== p && innerHeight > 480 && innerHeight - 251 > 340 && document.body.classList.contains('run');

// Reading lines and drills have no band, so they have no stage either: while you play one, the music fills the screen.
// Laps keep their band, and so does a set.
export const bare = p => !seq && !p.loop && (!!p.read || p.kind === 'Drill') && document.body.classList.contains('run');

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
    sm = page.SH < 150 || +bar.getAttribute('x') < 100, // little room
    r = mid ? 14 : sm ? 5 : 7,
    w = mid ? 44 : sm ? 16 : 22;
  const x = mid
      ? ($('lane').clientWidth - (n - 1) * w) / 2
      : Math.max(r + 7, +bar.getAttribute('x') - r - 6 - (n - 1) * w),
    line = page.K === 2 ? (page.lineOf[k] % 2) * page.SH : 0,
    y = mid ? $('lane').clientHeight / 2 : line + Math.min(page.foot, page.SH - (page.K === 1 || line ? 12 : 3)) - r; // clear of the edge of the screen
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

// the bars to fix (g.tint): brackets where they start and end, and a veil over every other bar. The clef stays clear: you still need it.
export function fence() {
  $('score')
    .querySelectorAll('.fence')
    .forEach(e => e.remove());
  if (!g || !g.tint) return;
  let q = 0;
  const on = i => g.tint.has(i),
    h = page.SH - 10;
  $('score')
    .querySelectorAll('.sys')
    .forEach(s => {
      let o = '';
      s.querySelectorAll('.bar').forEach(b => {
        const x = +b.getAttribute('x') - 2,
          w = +b.getAttribute('width') + 4;
        if (!on(q)) o += `<rect x="${x}" y="0" width="${w}" height="${page.SH}"/>`;
        else
          o +=
            (on(q - 1) ? '' : `<path d="M${x + 10} 5h-12v${h}h12"/>`) +
            (on(q + 1) ? '' : `<path d="M${x + w - 10} 5h12v${h}h-12"/>`);
        q++;
      });
      const f = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      f.setAttribute('class', 'fence');
      f.innerHTML = o.replace(/(<path.*?\/>)/g, '') + (o.match(/<path.*?\/>/g) || []).join('');
      s.append(f);
    });
}

// In the stretch to practise, the notes that slipped are pink until you play them. In a drill the notes that are not in it are faint.
export function pinks() {
  const {a, b, bad, drill} = g.sec;
  g.ev.forEach((_, i) => {
    const out = i < a || i > b;
    if (!out && bad.has(i)) el(i).classList.add('slip');
    if (out && drill) el(i).classList.add('out');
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

// a long note let go too soon: a line from the note as far as it should have been held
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

// the page
// The piece is laid out in lines of bars, like print (engrave.js). Notes never move: your eyes do.
// When two lines fit, both show, and the one you are not on swaps to the line after it ahead of time.
export let page = null;
// keep: as high as it is now, for a page that comes in the middle of a run
export function draw(p, keep) {
  const lane = $('lane'),
    high = innerHeight - edge.t - edge.b,
    wide = innerWidth - edge.l - edge.r,
    short = innerHeight <= 480,
    full = bare(p),
    above = full && innerWidth < 560 ? 62 : 0, // the pause button stands over the music on a narrow page, beside it on any other
    width = full ? Math.min(1100, wide - (above ? 0 : 132)) : Math.max(300, lane.clientWidth || wide);
  const height = keep
    ? lane.clientHeight
    : full
      ? Math.min(660, high - above)
      : short
        ? Math.max(170, high - 120)
        : roomy(p)
          ? Math.min(480, high - 251)
          : Math.round(Math.min(340, Math.max(216, innerHeight * 0.42)));
  lane.style.height = (full ? high : height) + 'px';
  const hand = how(p).hand,
    names = save.names !== 'off', // without the names there is more room for the notes
    s = sheet(p, {width, height, names, hand, full});
  page = {
    lineOf: s.events.map(e => e.system),
    barOf: s.events.map(e => e.bar),
    K: s.K,
    SH: s.SH,
    foot: s.foot,
    n: s.n,
    grand: s.grand,
    bass: s.bass,
    full,
    top: full ? Math.max(above, (high - height) / 2) : 0,
    x: s.events.map(e => e.x),
    hd: hand,
    names,
  };
  if (s.K === 1 && !full && !keep && roomy(p)) {
    flat = p;
    return draw(p);
  } // one line only: it does not need the tall page
  const sv = $('score');
  sv.setAttribute('width', width);
  sv.setAttribute('height', height);
  sv.style.left = (full ? (wide - width) / 2 : 0) + 'px';
  sv.style.top = page.top + 'px';
  sv.innerHTML = s.svg;
  move(0);
}
// draw the page again, and keep what was played
export function redraw() {
  const was = evs().map(e => e.getAttribute('class'));
  draw(g?.solo?.page || g?.p || cur, !!g?.solo?.page);
  evs().forEach((e, i) => e.setAttribute('class', was[i]));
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

// Show the line that holds event i (and its neighbour when two fit), and mark the bar being played.
export function move(i) {
  if (!page) return;
  const {lineOf, barOf, K, SH, n} = page,
    j = Math.min(i, lineOf.length - 1),
    L = lineOf[j],
    other = K === 2 ? (L + 1 < n ? L + 1 : L - 1) : -1;
  $('score')
    .querySelectorAll('.sys')
    .forEach((s, q) => {
      const on = q === L || q === other;
      s.style.display = on ? '' : 'none';
      if (on) s.setAttribute('transform', `translate(0 ${K === 2 ? (q % 2) * SH : 0})`);
    });
  $('score')
    .querySelectorAll('.bar')
    .forEach((b, q) => {
      b.classList.toggle('here', !!g && q === barOf[j]);
      b.classList.toggle('sec', !!g && !!g.tint && g.tint.has(q));
    });
  fence();
}
export function mark() {
  el(g.i)?.classList.add('now');
  move(pg(g.i));
}
