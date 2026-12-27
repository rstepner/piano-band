// The right note at the wrong time: a red mark beside it, on its left when you were too early, on its right when you were too late, and the word for a moment.
// The further off, the longer the mark. What you played wrong is the note's own colour, and the grey note of ghost.js. The time itself is told by here() in sheet.js.

import {$, g, seq} from '../state.js';
import {el, page, pg} from './sheet.js';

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
export const allOnTime = () =>
  $('score')
    .querySelectorAll('.offtime, .when')
    .forEach(e => e.remove());
// the page was drawn again
export const offTimes = () => Object.entries(g?.when || {}).forEach(([i, x]) => offTime(+i, x));
