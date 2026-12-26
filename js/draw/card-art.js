// The picture on a lesson card: the new thing of the lesson, in notes.

import {FLATS, KS_DN, KS_UP, SHARPS, parse} from '../music.js';
import {keysSvg} from './art.js';

// the new thing of a lesson, as a picture
const head = (x, y, h, open) =>
  `<ellipse cx="${x}" cy="${y}" rx="${h * 1.3}" ry="${h * 0.95}" transform="rotate(-20 ${x} ${y})" fill="${open ? 'none' : 'currentColor'}" stroke="currentColor" stroke-width="2.4"/>`;

// Notes over the beats they last. Each text of the list is one picture: the lengths of its notes, joined by a tie where there is a ~.
// Thirds of a beat get wider beats, and a block for each note in place of one for each beat.
const size = s => {
  const [a, b = 1] = s.split('/');
  return a / b;
};
function beats(list) {
  const thirds = list.some(s => s.includes('/')),
    B = thirds ? 84 : 50,
    most = innerWidth <= 560 ? 240 : 999;
  let x = 6,
    y = 0,
    wd = 0,
    s = '';
  for (const txt of list) {
    const lens = txt.split(/[ ~]/).map(size),
      n = lens.reduce((a, b) => a + b),
      w = n * B;
    if (x > 6 && x + w > most) {
      x = 6;
      y += 134;
    }
    const blocks = thirds ? lens : Array.from({length: Math.ceil(n)}, (_, i) => Math.min(1, n - i));
    let at = 0;
    s +=
      `<g transform="translate(${x} ${y})">${thirds ? inThirds(lens, B) : notes(lens, txt.includes('~'))}` +
      blocks
        .map(b => {
          at += b;
          return `<rect x="${(at - b) * B + 2}" y="96" width="${b * B - 4}" height="24" rx="6" fill="#ffd05a" stroke="#35102e" stroke-width="2"/>`;
        })
        .join('') +
      '</g>';
    x += w + 18;
    wd = Math.max(wd, x);
  }
  return `<svg class="wide" viewBox="0 6 ${wd - 12} ${118 + y}">${s}</svg>`;
}
const stick = (x, y = 74) => `<path d="M${x + 11} ${y - 3}V20" stroke="currentColor" stroke-width="3"/>`;
// one picture: the notes, a beam over a pair of eighths, or a tie under two notes
function notes(lens, tied) {
  let at = 0,
    s = '';
  for (const len of lens) {
    const x = len < 1 ? 12 + at * 48 : 24 + at * 50;
    s += head(x, 74, 9, len >= 2) + (len < 4 ? stick(x) : '');
    if (len === 1.5) s += `<circle cx="${x + 19}" cy="70" r="3.200" fill="currentColor"/>`;
    at += len;
  }
  if (lens[0] === 0.5) s += '<path d="M21.500 20h27v8h-27z" fill="currentColor"/>';
  if (tied) s += '<path d="M24 84q25 13 50 0" fill="none" stroke="#d61f5c" stroke-width="3.500"/>';
  return s;
}

// The same for swing (2/3 1/3) and triplets: each note over its own block, with a beam from the first to the last of every beat.
function inThirds(lens, B) {
  let at = 0,
    from = 0,
    s = '';
  for (const len of lens) {
    const x = 14 + at * B;
    if (Math.abs(at % 1) < 0.01) from = x;
    s += head(x, 74, 9) + stick(x);
    at += len;
    if (len < 1 && Math.abs(at - Math.round(at)) < 0.01)
      s += `<path d="M${from + 9.5} 20H${x + 12.5}v8H${from + 9.5}z" fill="currentColor"/>`;
  }
  return s;
}

// card.beats: rhythms, drawn over the beats. card.chords: chords, side by side. Otherwise the notes of card.keys, one by one, with their fingers.
export function thing(l) {
  if (l.card.beats) return beats(l.card.beats);
  const {keys: K, chords} = l.card,
    all = l.parts.filter(p => p.ev).flatMap(p => p.ev),
    k = l.card.k ?? (l.parts.find(p => p.k) || {}).k ?? 0,
    h = 7,
    cols = chords
      ? parse(chords.join(' '))
      : Object.keys(K).map(m => ({n: [all.flatMap(e => e.n).find(n => n.m === +m)], f: K[m]})),
    st = cols.flatMap(c => c.n.map(n => n.step)),
    bs = st.reduce((a, b) => a + b) / st.length < 26,
    lo = bs ? 18 : 30,
    y = s => (lo + 8 - s) * h,
    x0 = 66 + Math.abs(k) * 14,
    gap = chords ? 70 : Math.min(50, 330 / cols.length),
    W = x0 + gap * cols.length + 10;
  const inKey = n => {
      const l = n.step % 7;
      return k > 0 && SHARPS.indexOf(l) < k ? '#' : k < 0 && FLATS.indexOf(l) < -k ? 'b' : '';
    },
    leftHand = c => c.n[0].l ?? c.n[0].lh ?? bs;
  const bot = Math.max(y(lo), y(Math.min(...st))) + (chords ? 8 : 36),
    up = Math.min(-22, y(Math.max(...st)) - 14);
  let s = '';
  for (let q = 0; q < 5; q++)
    s += `<path d="M4 ${y(lo + 2 * q)}H${W - 4}" stroke="#35102e" stroke-opacity=".6" stroke-width="1.400"/>`;
  s += bs
    ? `<text class="m" x="8" y="${y(24) + h * 5.5}" font-size="${h * 8}">𝄢</text>`
    : `<text class="m" x="8" y="${y(32) + h * 2.15}" font-size="${h * 8}">𝄞</text>`;
  for (let j = 0; j < Math.abs(k); j++)
    s += `<text x="${64 + j * 14}" y="${y((k > 0 ? KS_UP : KS_DN)[j] - (bs ? 14 : 0)) + 8}" text-anchor="middle" font-size="25" style="fill:#d61f5c">${k > 0 ? '♯' : '♭'}</text>`;
  cols.forEach((c, i) => {
    const x = x0 + gap * (i + 0.5),
      lw = Math.min(...c.n.map(n => n.step)),
      hi = Math.max(...c.n.map(n => n.step)),
      u = !!chords || lw < lo + 4,
      a = cols[i - 1];
    let g = '';
    for (const n of c.n) {
      for (let q = lo - 2; q >= n.step; q -= 2)
        g += `<path d="M${x - 15} ${y(q)}h30" stroke="currentColor" stroke-width="2"/>`;
      for (let q = lo + 10; q <= n.step; q += 2)
        g += `<path d="M${x - 15} ${y(q)}h30" stroke="currentColor" stroke-width="2"/>`;
      const near = c.n.some(o => o.step === n.step - 1); // it stands beside its neighbour, not on it
      g += head(x + (near ? h * 2.4 : 0), y(n.step), h);
      if (n.acc !== inKey(n))
        g += `<text x="${x - 19}" y="${y(n.step) + 8}" text-anchor="middle" font-size="25" style="fill:#d61f5c">${{'#': '♯', b: '♭'}[n.acc] || '♮'}</text>`;
    }
    g += u
      ? `<path d="M${x + 8.5} ${y(lw) - 2}V${y(hi) - 42}" stroke="currentColor" stroke-width="2.200"/>`
      : `<path d="M${x - 8.5} ${y(hi) + 2}V${y(lw) + 42}" stroke="currentColor" stroke-width="2.200"/>`;
    // pink: the note the key signature changes, and the finger where the hand moves
    s += `<g${c.n[0].acc ? ' style="color:#d61f5c"' : ''}>${g}</g>`;
    if (c.f) {
      const mv = a && leftHand(a) === leftHand(c) && (leftHand(c) ? c.f > a.f : c.f < a.f);
      s += `<circle cx="${x}" cy="${bot}" r="13" fill="#ffd05a"${mv ? ' stroke="#d61f5c" stroke-width="3.500"' : ''}/><text x="${x}" y="${bot + 6}" text-anchor="middle" font-size="17">${c.f}</text>`;
    }
  });
  return keysSvg([], K) + `<svg class="note" viewBox="0 ${up} ${W} ${bot + 18 - up}">${s}</svg>`;
}
