// The timing bar: when to play the next note, and whether you played it too early or too late. What you played wrong is the note's own colour, and the grey note of ghost.js.
// While the band leads, a grey bar runs up to the next note and fills with teal: it is full when the note is due. When you lead there is no clock, so there is no bar.
// The right note at the wrong time makes it red. Too early: it stops short of the note, where you played. Too late: it runs on past the note.

import {$, g, seq} from '../state.js';
import {along, el, ends, page, pg} from './sheet.js';

const HIGH = 7, // of the bar, in pixels
  LEAST = 12, // so long is a red bar at least on each side, or it can't be told from the note
  LEAD = 1; // beats that it fills before a note with nothing before it: the first one, and that of the next lap

// where beat x of the piece is on the page: the line of music, and how far along it
function spot(x) {
  const E = g.p.ev,
    k = Math.max(
      0,
      E.findLastIndex(e => e.p <= x + 1e-6),
    ),
    to = E[k + 1]?.p ?? E[k].p + E[k].d;
  return {line: page.lineOf[k], x: along(k, Math.max(0, Math.min(1, (x - E[k].p) / (to - E[k].p))))};
}

// the highest note head of event i that is yours to play
const head = i =>
  el(i)
    .els.flatMap(e => [...e.querySelectorAll('ellipse:not(.tied)')])
    .filter(e => !e.closest('g[opacity]'))
    .map(e => ({x: +e.getAttribute('cx'), y: +e.getAttribute('cy'), r: +e.getAttribute('rx')}))
    .sort((a, b) => a.y - b.y)[0];

const NS = 'http://www.w3.org/2000/svg';
const rect = (to, cls) => {
  const r = document.createElementNS(NS, 'rect');
  r.setAttribute('class', cls);
  r.setAttribute('height', HIGH);
  r.setAttribute('rx', HIGH / 2);
  to.append(r);
  return r;
};
const lay = (r, a, b, y) => {
  r.setAttribute('x', a.toFixed(1));
  r.setAttribute('width', Math.max(0, b - a).toFixed(1));
  r.setAttribute('y', (y - HIGH / 2).toFixed(1));
};
// under everything that is printed on line L
const under = (L, cls) => {
  const s = $('score').querySelectorAll('.sys')[L],
    e = document.createElementNS(NS, 'g');
  e.setAttribute('class', cls);
  s.insertBefore(e, s.querySelector('.ev'));
  return e;
};

export const barOff = () => $('score').querySelector('.due')?.remove();

// once a frame while the band leads: the clock is at beat pos, on event c. A gig, the dream and the finale are yours alone.
export function fillBar(pos, c) {
  const i = g.ev[c].p > pos + 1e-6 ? c : c + 1,
    e = g.ev[i];
  if (!e || e.jam || g.hear || seq || i in g.when) return barOff();
  const {events} = page.sheet,
    t = events[pg(i)],
    first = i === c, // nothing before it
    prev = first ? null : events[pg(c)],
    h = head(prev && prev.system !== t.system ? c : i); // the next note is on another line: the bar runs to the end of this one
  if (!h) return barOff();
  const L = prev ? prev.system : t.system,
    from = prev ? prev.x : Math.min(ends(L)[0], t.x - 30),
    to = prev && prev.system !== t.system ? ends(L)[1] : t.x,
    now = first ? to - (to - from) * Math.min(1, (e.p - pos) / LEAD) : spot(pos).x,
    key = [i, from, to].join();
  let b = $('score').querySelector('.due');
  if (b?.dataset.key !== key) {
    b?.remove();
    b = under(L, 'due');
    b.dataset.key = key;
    lay(rect(b, 'track'), from, to, h.y);
    rect(b, 'fill');
  }
  lay(b.lastChild, from, now, h.y);
}

// Event i was played at beat x, too early or too late: its bar is red, and a word says which for a moment. fresh: just now
export function offTime(i, x, fresh) {
  const h = head(i),
    t = page.sheet.events[pg(i)],
    L = t.system,
    {p} = g.ev[i],
    before = page.sheet.events[pg(i) - 1],
    at = spot(x),
    late = x > p;
  onTime(i);
  if (!h || seq) return;
  const near = h.r + LEAST,
    start = i && before?.system === L ? before.x : ends(L)[0],
    end = ends(L)[1],
    b = under(L, 'offtime');
  b.dataset.i = i;
  if (late) lay(rect(b, 'red'), start, Math.min(end, Math.max(h.x + near, at.line === L ? at.x : end)), h.y);
  else {
    // the rest of it stays grey, up to the note: so much too early
    const stop = Math.min(h.x - h.r - 7, Math.max(start + LEAST, at.line === L ? at.x : 0)),
      from = Math.min(start, stop - LEAST);
    lay(rect(b, 'track'), from, h.x, h.y);
    lay(rect(b, 'red'), from, stop, h.y);
  }
  if (!fresh) return;
  const w = document.createElementNS(NS, 'text');
  w.textContent = late ? 'late' : 'early';
  w.setAttribute('text-anchor', 'middle');
  w.setAttribute('x', h.x);
  const high = page.rows[L].high;
  w.setAttribute('y', h.y > 34 ? h.y - 14 : Math.min(high - 4, h.y + 26));
  b.parentNode.append(w);
  w.setAttribute('class', 'when');
  w.addEventListener('animationend', () => w.remove());
}
// it was in time after all, or it is to be played again
export const onTime = i => $('score').querySelector(`.offtime[data-i="${i}"]`)?.remove();
export const allOnTime = () =>
  $('score')
    .querySelectorAll('.offtime, .due, .when')
    .forEach(e => e.remove());
// the page was drawn again
export const offTimes = () => Object.entries(g?.when || {}).forEach(([i, x]) => offTime(+i, x));
