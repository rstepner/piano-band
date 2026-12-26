// The sheet music: a still page, laid out in lines of bars, and the marks on it.

import {$, g} from '../state.js';
import {FLATS, KS_DN, KS_UP, SHARPS, mine, pass, top} from '../music.js';
import {how} from '../play/modes.js';

// Upright, a tune gets a tall page with two lines on it while you play. flat: a piece that turned out to need one line only.
export let flat = null;
export const setFlat = x => {
  flat = x;
};
export const roomy = p =>
  flat !== p && innerHeight > 480 && innerHeight - 251 > 340 && document.body.classList.contains('run');

// n dots, c of them full: the beats of the count-in, above the bar where you start. In a solo, its bars, in the middle of the page.
export function dots(n, c, mid) {
  let d = $('dots');
  if (!n) {
    d?.remove();
    return;
  }
  const key = [n, c, mid, g.i0].join();
  if (d && d.dataset.key === key) return;
  d?.remove();
  const sm = page.SH < 150,
    r = mid ? 14 : sm ? 5 : 7,
    w = mid ? 44 : sm ? 16 : 22,
    k = pg(g.i0 || 0),
    bar = $('score').querySelectorAll('.bar')[page.barOf[k]];
  const x = mid
      ? ($('lane').clientWidth - (n - 1) * w) / 2
      : Math.max(r + 7, +bar.getAttribute('x') - r - 6 - (n - 1) * w),
    y = mid ? $('lane').clientHeight / 2 : (page.K === 2 ? (page.lineOf[k] % 2) * page.SH : 0) + r + 3;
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

// in the stretch to practise, the notes that slipped are pink until you play them
export const pinks = () => {
  for (let i = g.sec.a; i <= g.sec.b; i++) if (g.bad.has(i)) el(i).classList.add('slip');
};
export const heads = i => {
  const o = [];
  el(i)?.els.forEach(e => o.push(...e.querySelectorAll('ellipse')));
  return o.map(e => [+e.getAttribute('cx'), +e.getAttribute('cy'), +e.getAttribute('rx'), e.closest('.ev')]);
};
export const pen = (to, cls, d) => {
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

// sheet music: a still page
// The piece is laid out in lines of up to four bars, like print. Notes never move: your eyes do.
// When two lines fit, both show, and the one you are not on swaps to the line after it ahead of time.
// letter indexes (C=0) in key signature order
export const INK = '#35102e';
export let page = null;
export function draw(p) {
  const lane = $('lane'),
    short = innerHeight <= 480,
    W = Math.max(300, lane.clientWidth || innerWidth);
  const LH = short
    ? Math.max(170, innerHeight - 120)
    : roomy(p)
      ? Math.min(480, innerHeight - 251)
      : Math.round(Math.min(340, Math.max(216, innerHeight * 0.42)));
  lane.style.height = LH + 'px';
  const st = p.ev.flatMap(e => e.n.map(n => n.step)),
    lo = Math.min(...st),
    hi = Math.max(...st),
    grand = lo < 25;
  // On two staves there is a gap between them, as in printed music: middle C hangs just under the treble staff
  // (or just over the bass staff when it belongs to the left hand), instead of floating in one even grid of eleven lines.
  const GAP = grand ? 5 : 0,
    low = n => grand && (n.lh ?? (n.step < 28 || (n.step === 28 && p.lowC)));
  const bot = Math.min(grand ? 18 : 30, lo) - 3,
    tp = Math.max(38, hi) + 3,
    span = tp - bot + GAP; // 3 steps of room above and below for stems and beams
  const hd = how(p).hand,
    dim = n => !mine(p, n, hd),
    DIM = ' opacity=".25"'; // the hand you leave out is faint
  const ks = p.k || 0,
    rows = 18 + (p.ev.some(e => e.pf) ? 16 : 0),
    len = e => e.d / p.q,
    wide = e => 16 + 26 * len(e) ** 0.6;
  // the sharp or flat a letter carries from the key signature
  const inKey = li =>
    ks > 0 && SHARPS.slice(0, ks).includes(li) ? '#' : ks < 0 && FLATS.slice(0, -ks).includes(li) ? 'b' : '';
  // 1. bars, then lines of bars
  const bars = [];
  let cb = null;
  // A note that runs over a bar line is printed as two or more notes joined by a tie: one event, several pieces.
  const VAL = [4, 3, 2, 1.75, 1.5, 1, 0.75, 0.5, 0.25];
  const pieces = e => {
    if (e.p + e.d <= (Math.floor(e.p / p.bar + 1e-6) + 1) * p.bar + 1e-6) return [e];
    const out = [];
    let at = e.p,
      left = e.d;
    while (left > 1e-6) {
      const room = (Math.floor(at / p.bar + 1e-6) + 1) * p.bar - at,
        m = Math.min(left, room),
        d = (VAL.find(v => v * p.q <= m + 1e-6) || m / p.q) * p.q;
      out.push({...e, p: at, d});
      at += d;
      left -= d;
    }
    return out;
  };
  p.ev.forEach((e, i) => {
    let pv = null;
    pieces(e).forEach((pe, j) => {
      const b = Math.floor(pe.p / p.bar + 1e-6);
      if (!cb || cb.b !== b) {
        cb = {b, ev: [], w: 14};
        bars.push(cb);
      }
      const it = {i, e: pe, tie: j > 0};
      if (pv) pv.nextBar = cb;
      pv = it;
      cb.ev.push(it);
      cb.w += wide(pe);
    });
  });
  // 2. one line or two on the page, and the size of a staff step (h). Two lines only when they stay readable.
  const total = bars.reduce((a, b) => a + b.w, 0),
    h2 = (LH / 2 - 8 - rows) / span,
    K = total > W - 110 && h2 >= 5.2 ? 2 : 1,
    h = K === 2 ? Math.min(7, h2) : Math.min(W < 500 ? 6.5 : 8.5, (LH - 10 - rows) / span);
  const clefW = h * 5.6,
    pre = first => 18 + clefW + Math.abs(ks) * 9 + (first ? h * 3.6 + 8 : 4),
    lines = [[]];
  let sum = 0;
  for (const b of bars) {
    const row = lines[lines.length - 1],
      avail = W - pre(lines.length === 1) - 14;
    if (row.length && (sum + b.w > avail || row.length >= 4)) {
      lines.push([b]);
      sum = b.w;
    } else {
      row.push(b);
      sum += b.w;
    }
  }
  const SH = LH / K,
    y0 = (SH - (span * h + rows)) / 2,
    y = (s, lw = grand && s < 28) => y0 + (tp - s + (lw ? GAP : 0)) * h;
  const hline = (s, x1, x2, lw) => `<path d="M${x1} ${y(s, lw)}H${x2}" stroke="${INK}" stroke-opacity=".55"/>`;
  const sign = a => a.replace(/#/g, '♯').replace(/b/g, '♭') || '♮';
  // beam groups: eighths in 4/4 go in fours, a 3/8 bar is one group, everything else groups by the beat
  const busy = new Set(p.ev.filter(e => len(e) < 0.5).map(e => Math.floor(e.p / 2 + 1e-6)));
  const grp = e =>
    p.q === 2
      ? 'b' + Math.floor(e.p / p.bar + 1e-6)
      : p.bar === 4 && !busy.has(Math.floor(e.p / 2 + 1e-6))
        ? 'h' + Math.floor(e.p / 2 + 1e-6)
        : 'q' + Math.floor(e.p / p.q + 1e-6);
  const lineOf = [],
    barOf = [],
    tied = [];
  let nb = 0,
    html = '';
  lines.forEach((row, L) => {
    const x0 = pre(L === 0),
      nat = row.reduce((a, b) => a + b.w, 0),
      k = Math.min(1.7, (W - x0 - 14) / nat),
      xEnd = x0 + nat * k,
      last = L === lines.length - 1;
    let s = '',
      marks = '',
      tint = '',
      x = x0;
    for (let q = 30; q <= 38; q += 2) s += hline(q, 6, xEnd);
    if (grand) {
      for (let q = 18; q <= 26; q += 2) s += hline(q, 6, xEnd);
      s += `<path d="M6 ${y(38)}V${y(18)}" stroke="${INK}"/>`;
    }
    // clefs, key signature, and the time signature on the first line
    const staves = grand ? [0, 1] : [0]; // the bass staff sits 12 steps under the treble staff, and its notes read 2 steps lower
    s +=
      `<text class="m" x="12" y="${y(32) + h * 2.15}" style="font-size:${h * 8}px">𝄞</text>` +
      (grand ? `<text class="m" x="12" y="${y(24) + h * 5.5}" style="font-size:${h * 8}px">𝄢</text>` : '');
    for (const bass of staves) {
      for (let j = 0; j < Math.abs(ks); j++)
        s += `<text x="${20 + clefW + j * 9}" y="${y((ks > 0 ? KS_UP : KS_DN)[j] - bass * 14) + 5.5}" text-anchor="middle" style="font-size:17px">${ks > 0 ? '♯' : '♭'}</text>`;
      if (L === 0)
        [p.bar, 4 * p.q].forEach(
          (d, j) =>
            (s += `<text x="${x0 - h * 1.8 - 6}" y="${y(34 - 4 * j - bass * 12) - h * 0.15}" text-anchor="middle" style="font-size:${h * 5.3}px;font-family:'Bowlby One',Impact,sans-serif;font-weight:400">${d}</text>`),
        );
    }
    const items = [[], []]; // per staff: the stems on this line, for beaming
    for (const b of row) {
      const bx = x;
      x += Math.max(10, 10 * k);
      let alt = {};
      for (const it of b.ev) {
        const i = it.i,
          e = it.e,
          L1 = len(e),
          tp0 = tied[i];
        let g = '';
        if (!it.tie) {
          lineOf[i] = L;
          barOf[i] = nb;
        }
        const arc = (x1, x2, n, Y) => {
          const d = n.step < 34 ? 1 : -1;
          return `<path d="M${x1} ${Y + d * h * 1.3}Q${(x1 + x2) / 2} ${Y + d * h * 3.4} ${x2} ${Y + d * h * 1.3}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
        };
        tied[i] = {x, L};
        e.n.forEach(n => {
          const lw = low(n),
            Y = y(n.step, lw),
            nl = (n.len ?? e.d) / p.q,
            g0 = g;
          g = '';
          if (it.tie) g += tp0.L === L ? arc(tp0.x + h * 1.5, x - h * 1.5, n, Y) : arc(x - h * 4.5, x - h * 1.5, n, Y); // the tie from the piece before
          if (it.nextBar && !row.includes(it.nextBar)) g += arc(x + h * 1.5, x + h * 4.5, n, Y); // the tie carries on to the next line
          // short lines for notes off the staff
          const led = (s, l) =>
            `<path d="M${x - h * 2.2} ${y(s, l)}h${h * 4.4}" stroke="currentColor" stroke-width="1.8"/>`; // wider than the note head, as dark as the note
          if (!grand) for (let q = 28; q >= n.step; q -= 2) g += led(q);
          else if (n.step === 28) g += led(28, lw);
          for (let q = 40; q <= n.step; q += 2) g += led(q);
          for (let q = 16; q >= n.step; q -= 2) g += led(q);
          g += `<ellipse cx="${x}" cy="${Y}" rx="${h * 1.25}" ry="${h * 0.92}" transform="rotate(-18 ${x} ${Y})" fill="${nl >= 2 ? 'none' : 'currentColor'}" stroke="currentColor" stroke-width="1.6"/>`;
          // a sharp, flat or natural is printed only where the note differs from the key signature and from earlier in the bar
          const was = alt[n.step] ?? inKey(n.step % 7);
          alt[n.step] = n.acc;
          if (n.acc !== was)
            g += `<text x="${x - h * 1.6 - 3}" y="${Y + 5.5}" text-anchor="end" style="font-size:17px;fill:currentColor">${sign(n.acc)}</text>`;
          for (let q = 0; q < ({0.75: 1, 1.5: 1, 3: 1, 1.75: 2}[nl] || 0); q++)
            g += `<circle cx="${x + h * 2.1 + q * 6}" cy="${Y - (n.step % 2 ? 0 : h)}" r="2" fill="currentColor"/>`;
          g = g0 + (dim(n) ? `<g${DIM}>${g}</g>` : g);
        });
        // one stem per staff; notes that last the whole event share it, a longer held note gets its own
        for (const side of [0, 1]) {
          const all = e.n.filter(n => !!low(n) === !!side),
            held = all.filter(n => n.len && n.len !== e.d),
            ns = all.filter(n => !held.includes(n));
          const stemOf = (ns, L1) => {
            const ys = ns.map(n => y(n.step, side)),
              avg = ns.reduce((a, n) => a + n.step, 0) / ns.length;
            return {
              i,
              x,
              top: Math.min(...ys),
              bot: Math.max(...ys),
              up: avg < (side ? 22 : 34),
              L1,
              side,
              dim: ns.every(dim),
              grp: nb + grp(e),
            };
          };
          held.forEach(n => {
            const t = stemOf([n], n.len / p.q);
            if (t.L1 < 4) g += stem(t, t.up ? t.top - h * 6 : t.bot + h * 6);
          });
          if (ns.length && L1 < 4) {
            const t = stemOf(ns, L1);
            if (L1 < 1) items[side].push(t);
            else g += stem(t, t.up ? t.top - h * 6 : t.bot + h * 6);
          }
        }
        const own = e.n.filter(n => !dim(n)),
          nm = own[own.length - 1];
        if (!it.tie && nm)
          g += `<text class="name" x="${x}" y="${SH - (rows > 18 ? 24 : 8)}" text-anchor="middle" font-size="14">${sign(nm.s).replace('♮', '')}</text>`;
        if (e.pf && !it.tie && nm === top(e))
          g +=
            `<text x="${x}" y="${SH - 8}" text-anchor="middle" font-size="13">${e.f}</text>` +
            (pass(p.ev, i)
              ? `<circle cx="${x}" cy="${SH - 12.5}" r="8.5" fill="none" stroke="#d61f5c" stroke-width="1.8"/>`
              : ''); // circled: the hand moves here
        marks += `<g class="ev" data-i="${i}">${g}</g>`;
        x += wide(e) * k;
      }
      x += 4 * k;
      nb++;
      tint += `<rect class="bar" x="${bx + 2}" y="2" width="${x - bx - 4}" height="${SH - 4}" rx="8"/>`;
      const end = last && b === row[row.length - 1];
      s += `<path d="M${x} ${y(38)}V${y(grand ? 18 : 30)}" stroke="${INK}" stroke-opacity="${end ? 1 : 0.55}" stroke-width="${end ? 4 : 1}"/>`;
      if (end) {
        s += `<path d="M${x - 6} ${y(38)}V${y(grand ? 18 : 30)}" stroke="${INK}"/>`;
        if (p.loop)
          for (const bass of staves)
            for (const q of [33, 35]) s += `<circle cx="${x - 12}" cy="${y(q - bass * 12)}" r="2.2" fill="${INK}"/>`;
      } // repeat sign
    }
    // beams: runs of short notes next to each other in the same beat group share a beam; a lone one gets flags
    let beams = '';
    for (const list of items)
      for (let a = 0; a < list.length;) {
        let z = a + 1;
        while (z < list.length && list[z].grp === list[a].grp && list[z].i === list[z - 1].i + 1) z++;
        const run = list.slice(a, z);
        a = z;
        if (run.length < 2) {
          const t = run[0];
          beams += `<g class="ev" data-i="${t.i}">${stem(t, t.up ? t.top - h * 6 : t.bot + h * 6, true)}</g>`;
          continue;
        }
        const up = run.reduce((n, t) => n + (t.up ? 1 : -1), 0) >= 0,
          d = up ? -1 : 1,
          sx = t => t.x - d * h * 1.15,
          tip = t => (up ? t.top : t.bot) + d * h * 6;
        const A = run[0],
          Z = run[run.length - 1],
          m = Math.max(-0.22, Math.min(0.22, (tip(Z) - tip(A)) / (sx(Z) - sx(A))));
        let c = tip(A) - m * sx(A);
        for (const t of run) {
          const need = (up ? t.top : t.bot) + d * h * 5 - (m * sx(t) + c);
          if (d * need > 0) c += need;
        } // every stem at least 2.5 spaces long
        const at = X => m * X + c,
          T = -d * h * 0.85,
          bar = (x1, x2, lvl) =>
            `<path${run.every(t => t.dim) ? DIM : ''} d="M${x1} ${at(x1) + T * lvl * 1.6}L${x2} ${at(x2) + T * lvl * 1.6}v${T}L${x1} ${at(x1) + T * lvl * 1.6 + T}z" fill="${INK}"/>`; // T: beam thickness, towards the note heads
        beams += bar(sx(A), sx(Z), 0);
        run.forEach((t, j) => {
          beams += `<g class="ev" data-i="${t.i}"><path${t.dim ? DIM : ''} d="M${sx(t)} ${up ? t.bot : t.top}V${at(sx(t))}" stroke="currentColor" stroke-width="1.6"/></g>`;
          if (t.L1 > 0.375) return; // sixteenths: a second beam to the next sixteenth, or a stub
          const nx = run[j + 1],
            pv = run[j - 1];
          if (nx && nx.L1 <= 0.375) beams += bar(sx(t), sx(nx), 1);
          else if (!(pv && pv.L1 <= 0.375)) beams += bar(sx(t), sx(t) + (pv && !nx ? -9 : 9), 1);
        });
      }
    html += `<g class="sys">${tint}${s}${marks}${beams}</g>`;
    function stem(t, endY, flags) {
      const sx = t.up ? t.x + h * 1.15 : t.x - h * 1.15,
        d = t.up ? 1 : -1;
      let o = `<path${t.dim ? DIM : ''} d="M${sx} ${t.up ? t.bot : t.top}V${endY}" stroke="currentColor" stroke-width="1.6"/>`;
      if (flags)
        for (let f = 0; f < (t.L1 <= 0.375 ? 2 : 1); f++)
          o += `<path${t.dim ? DIM : ''} d="M${sx} ${endY + d * f * 7}q2 ${6 * d} 9 ${11 * d}" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
      return o;
    }
  });
  page = {lineOf, barOf, K, SH, n: lines.length, grand, hd};
  if (K === 1 && roomy(p)) {
    flat = p;
    return draw(p);
  } // one line only: it does not need the tall page
  const sv = $('score');
  sv.setAttribute('width', W);
  sv.setAttribute('height', LH);
  sv.innerHTML = html;
  move(0);
}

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
export class Ev {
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
