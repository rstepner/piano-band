// The picture of a lesson's animation (content/shows.js): its music on the page, rows that count the beats, the keyboard with the hands, and the marks that point at the new thing.
// showPic(host, show, names) draws it in host and gives {at}: at(t) shows it at t seconds. names: with the letters under the notes.

import {barLen, barNo, inBar, loudAt, LOUD, pedals} from '../music.js';
import {sheet} from './engrave.js';
import {keyX, together} from './fingering.js';

// Music of a few notes on one line, as large as its room lets it be, and in the middle. Gives the page as the engraver made it.
export function oneLine(paper, p, names) {
  const notes = p.ev.map(e => e.n.map(n => n.id).join(' ')).join(', '),
    one = p.ev.reduce((a, e) => a + e.d, 0) <= p.bar,
    big = Math.max(1, paper.clientWidth / 580), // a few notes only: on a wide page all of it grows
    [width, height] = [paper.clientWidth / big, paper.clientHeight / big],
    page = sheet(p, {width, height, names, full: one, line: !one});
  paper.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${notes}">${page.svg}</svg>`;
  const ends = [...paper.querySelectorAll('.bar')].map(b => +b.getAttribute('x') + +b.getAttribute('width'));
  paper.firstChild.style.translate = ((width - Math.max(...ends)) / 2) * big + 'px'; // it is short: in the middle
  return page;
}

const EPS = 1e-6,
  OVER = 34, // the room over the keys for the marks there
  SEEN = 236; // from the top of the keys down to the back of the hand
export function showPic(host, show, names) {
  const {p, marks, notes, hands, when, end} = show,
    rows = marks.filter(m => m.show === 'beats'),
    till = m => (m.till === undefined ? Infinity : when(m.till)),
    timed = []; // [what is on the screen, from when, until when]: it has the class on meanwhile
  host.innerHTML = `<div class="sheet-music"><div class="page"></div>${rows.map(m => beats(show, m)).join('')}</div><div class="board"></div>`;
  const paper = host.querySelector('.page'),
    board = host.querySelector('.board'),
    onKeys = marks.flatMap((m, k) =>
      ['arrow', 'keys', 'chord'].includes(m.show) ? {...m, k, over: keysOf(m, notes)} : [],
    ),
    page = oneLine(paper, p, names);
  const c = keyX(60),
    near = onKeys.flatMap(m => m.over.map(keyX)).filter(x => Math.abs(x - c) < 48),
    play = together(board, hands, {
      over: onKeys.length ? OVER : 0,
      tall: SEEN,
      also: onKeys.flatMap(m => m.over),
      middleC: !near.length ? 'over' : near.every(x => x > c) ? 'beside' : '',
    });

  paper.firstChild.insertAdjacentHTML('beforeend', marks.map((m, k) => mark(k, onPage(m, paper, page, p))).join(''));
  board.firstChild.insertAdjacentHTML('beforeend', onKeys.map(m => mark(m.k, overKeys(m))).join(''));
  marks.forEach((m, k) => host.querySelectorAll(`[data-k="${k}"]`).forEach(e => timed.push([e, when(m.at), till(m)])));
  p.ev.forEach((e, i) =>
    host.querySelectorAll(`.ev[data-i="${i}"]`).forEach(x => timed.push([x, when(e.p), when(e.p + e.d) - 0.02])),
  );
  const grow = [...host.querySelectorAll('.beats [data-a]')].map(e => [e, when(+e.dataset.a), when(+e.dataset.z)]);
  host.querySelectorAll('.beats [data-b]').forEach(e => {
    const b = +e.dataset.b;
    timed.push([e, when(b), when(+e.dataset.to)]);
  });
  return {
    at(t) {
      const last = Math.min(t, when(end) - 0.1); // the last notes stay in sight
      play.at(last);
      for (const [e, a, z] of timed) e.classList.toggle('on', a <= last && last < z);
      for (const [e, a, z] of grow) {
        const k = Math.max(0, Math.min(1, (t - a) / (z - a)));
        e.style.scale = `${k} 1`;
        e.classList.toggle('on', k > 0 && k < 1);
      }
    },
  };
}
const mark = (k, art) => (art ? `<g class="mark" data-k="${k}">${art}</g>` : '');

// ---------- the beats ----------
// One row: the beats from m.at to m.to with their numbers, and in each line the notes of one hand as blocks. All of it lies as it sounds, so swung notes are not even.
function beats(show, m) {
  const {p, notes, felt} = show,
    long = m.to - m.at,
    x = b => +(((felt(b) - m.at) / long) * 100).toFixed(2),
    here = notes.filter(n => n.from >= m.at - EPS && n.from < m.to - EPS),
    // loud ones are high
    high = n =>
      p.dyn.length ? ` height:${Math.round(20 + (80 * (loudAt(p, n.from) - LOUD.pp)) / (LOUD.f - LOUD.pp))}%;` : '',
    block = (a, z, cls, more = '') =>
      `<b class="${cls}" style="left:${x(a)}%;width:calc(${(x(z) - x(a)).toFixed(2)}% - 3px);${more}"><i data-a="${a}" data-z="${z}"></i></b>`,
    line = own => {
      const all = own.filter((n, i) => own.findIndex(o => o.from === n.from && o.to === n.to) === i); // a chord is one block
      // a note that the pedal still holds keeps its line, and the next one has a line above it
      const lines = [];
      for (const n of all) {
        const free = lines.find(l => l.at(-1).rings <= n.from + EPS);
        free ? free.push(n) : lines.unshift([n]);
      }
      return lines
        .map(
          l =>
            `<div>${l.map(n => (n.rings > n.to + EPS ? block(n.to, Math.min(n.rings, m.to), 'rings', high(n)) : '') + block(n.from, Math.min(n.to, m.to), '', high(n))).join('')}</div>`,
        )
        .join('');
    };
  const lifts = pedals(p),
    foot = lifts
      .map((b, i) => [Math.max(b, m.at), Math.min(lifts[i + 1] ?? show.end, m.to)])
      .filter(([a, z]) => z > a + EPS)
      .map(([a, z]) => block(a, z, 'foot'))
      .join('');
  const count = [];
  for (let b = m.at; b < m.to - EPS; b++) {
    const half = here.some(n => Math.abs(n.from - b - 0.5) < EPS),
      num = Math.round(inBar(p, b)) + 1,
      strong = p.big ? (num - 1) % p.big === 0 : num === 1;
    count.push(
      `<span class="${strong ? 'one' : ''}" style="left:${x(b)}%" data-b="${b}" data-to="${b + (half ? 0.5 : 1)}">${num}</span>`,
    );
    if (half) count.push(`<span style="left:${x(b + 0.5)}%" data-b="${b + 0.5}" data-to="${b + 1}">and</span>`);
  }
  // a line for each beat, a strong one where a bar begins
  const ticks = Array.from({length: Math.round(long) + 1}, (_, i) => m.at + i)
    .map(
      b =>
        `<u class="${Math.abs(inBar(p, b)) < EPS || b === m.to ? 'one' : ''}" style="left:${(((b - m.at) / long) * 100).toFixed(2)}%"></u>`,
    ) // prettier-ignore
    .join('');
  return `<div class="beats">${m.word ? `<em>${m.word}</em>` : ''}<div class="tracks">${ticks}${line(here.filter(n => !n.left && !n.inner))}${line(here.filter(n => n.inner))}${line(here.filter(n => n.left))}${foot ? `<div>${foot}</div>` : ''}</div><div class="counted">${count.join('')}</div></div>`;
}

// ---------- the marks over the keys ----------
const chordOfHand = (m, notes) =>
  notes.filter(n => Math.abs(n.from - m.at) < EPS && (!m.hand || n.left === (m.hand === 'left')));
const keysOf = (m, notes) =>
  m.show === 'arrow' ? [m.from, m.to] : m.show === 'keys' ? m.keys : chordOfHand(m, notes).map(n => n.m);
const word = (x, y, t) => (t ? `<text x="${x}" y="${y}" font-size="${t.length > 1 ? 18 : 30}">${t}</text>` : '');
function overKeys({show, over, word: said}) {
  if (show === 'arrow') {
    const [a, b] = over.map(keyX),
      high = said ? -40 : -44;
    return `<path class="way" pathLength="1" d="M${a} -5C${a} ${high} ${b} ${high} ${b} -14"/><path class="tip" d="M${b - 9} -16h18l-9 13z"/>${word((a + b) / 2, -44, said)}`;
  }
  const x = over.map(keyX),
    [a, b] = [Math.min(...x) - 12, Math.max(...x) + 12];
  return `<path class="way" pathLength="1" d="M${a} -5V-20H${b}V-5"/>${word((a + b) / 2, -34, said)}`;
}

// ---------- the marks on the page ----------
function onPage(m, paper, {h, events}, p) {
  const i = p.ev.findIndex(e => Math.abs(e.p - m.at) < EPS),
    of = (i, what) => [...paper.querySelectorAll(`.ev[data-i="${i}"] ${what}`)],
    num = (e, a) => +e.getAttribute(a),
    place = e =>
      e
        .getAttribute('transform')
        .match(/-?[\d.]+/g)
        .map(Number), // of a sign: x, y
    signs = i => of(i, '[data-g=s],[data-g=b],[data-g=n],[data-g=x]').map(place),
    heads = (i, own) => of(i, 'ellipse').filter(e => !own || !!own.lh === e.classList.contains('low'));
  if (m.show === 'arrow') {
    const at = (i, key) => {
      const k = p.ev[i]?.n.findIndex(n => n.m === key) ?? -1;
      return k < 0 ? null : heads(i)[k];
    };
    const [a, b] = [at(i - 1, m.from), at(i, m.to)];
    if (!a || !b || num(a, 'cy') === num(b, 'cy')) return ''; // a sharp or a flat is no way up or down on the page
    const x1 = num(a, 'cx') + 1.7 * h,
      x2 = num(b, 'cx') - (signs(i).length ? 4.2 : 1.6) * h,
      [y1, y2] = [num(a, 'cy'), num(b, 'cy')];
    if (x2 - x1 < 1.5 * h) return '';
    const d = Math.hypot(x2 - x1, y2 - y1),
      [u, v] = [(x2 - x1) / d, (y2 - y1) / d],
      s = 1.3 * h;
    return `<path class="way" pathLength="1" d="M${x1} ${y1}L${x2 - u * s} ${y2 - v * s}"/><path class="tip" d="M${x2} ${y2}L${x2 - u * s * 1.5 - v * s} ${y2 - v * s * 1.5 + u * s}L${x2 - u * s * 1.5 + v * s} ${y2 - v * s * 1.5 - u * s}z"/>`;
  }
  if (m.show === 'chord') {
    const own = heads(i, m.hand && events.length && paper.querySelector('.low') && {lh: m.hand === 'left'}),
      y = own.map(e => num(e, 'cy')),
      x = Math.min(...own.map(e => num(e, 'cx'))) - (signs(i).length ? 5.2 : 2.8) * h,
      [a, b] = [Math.min(...y) - 1.4 * h, Math.max(...y) + 1.4 * h];
    return `<path class="way" pathLength="1" d="M${x + h} ${a}H${x}V${b}H${x + h}"/>`;
  }
  if (m.show === 'group') {
    const own = p.ev.flatMap((e, i) => (e.p >= m.at - EPS && e.p < m.to - EPS ? [i] : [])),
      y = Math.max(p.sym ? 26 : m.word ? 22 : 8, Math.min(...own.map(i => events[i].top)) - 1.6 * h),
      [a, b] = [events[own[0]].x - 2 * h, events[own.at(-1)].x + 2.4 * h];
    return `<path class="way" pathLength="1" d="M${a} ${y + h}V${y}H${b}V${y + h}"/>${m.word ? `<text x="${(a + b) / 2}" y="${y - 6}" font-size="15">${m.word}</text>` : ''}`;
  }
  if (m.show === 'ring') {
    if (m.sign) {
      // a rest stands where no note starts: after the note before it
      const before = i < 0 ? p.ev.findLastIndex(e => e.p < m.at) : i - 1,
        from = before >= 0 ? events[before].x + h : 0,
        to = events[before + 1]?.x ?? Infinity,
        all = [...paper.querySelectorAll(`[data-g="${m.sign}"]`)].map(place).filter(([x]) => x > from && x < to);
      if (!all.length) return '';
      const clef = ['bass', 'treble'].includes(m.sign),
        [w, top, foot] = clef ? [6, m.sign === 'bass' ? 3 : 11, m.sign === 'bass' ? 6 : 6] : [2, 3.4, 3.4],
        x = all.map(a => a[0]),
        y = all.map(a => a[1]);
      return oval(Math.min(...x) - 0.8 * h, Math.max(...x) + (w + 0.6) * h, Math.min(...y) - top * h, Math.max(...y) + foot * h); // prettier-ignore
    }
    const own = heads(i),
      x = own.map(e => num(e, 'cx')),
      y = own.map(e => num(e, 'cy')),
      dots = of(i, 'circle').length;
    return oval(Math.min(...x) - (signs(i).length ? 4.3 : 2.4) * h, Math.max(...x) + (dots ? 4.2 : 2.4) * h, Math.min(...y) - 2.6 * h, Math.max(...y) + 2.6 * h); // prettier-ignore
  }
  return '';
}
const oval = (x1, x2, y1, y2) =>
  `<rect class="way" pathLength="1" x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="${Math.min(x2 - x1, y2 - y1) / 2}"/>`;
