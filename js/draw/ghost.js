// The wrong key you struck, as a light grey note on the staff: it stands beside the note that was due, so you can read how far off you were.
// It is only a head, without a stem, it goes under everything that is printed, and it fades by itself. It moves nothing on the page.

import {keyNote, spell} from '../music.js';
import {BOTTOM, SIGN, WIDE} from './engrave.js';
import {GLYPH} from './glyphs.js';

const LASTS = 1500, // milliseconds, as long as the animation in style.css
  SMALL = 0.75, // the size of its sharp or flat, so that it fits between two notes
  TOGETHER = 120; // keys struck this close to each other are one chord, and are shown together. Else only the last one is.
const f = v => +v.toFixed(1);
const away = pos => Math.max(-pos, pos - 8, 0); // how far off the staff, in steps

// svg: the page, drawn from s = sheet(p). k: the event that was due. m: the key. quiet: no arrow when the note is too far off for the page.
export function ghost(svg, s, p, k, m, quiet) {
  const now = performance.now();
  svg.querySelectorAll('.ghost').forEach(e => (now - e.dataset.at > TOGETHER || +e.dataset.m === m) && e.remove());
  const ev = s.events[k],
    sys = svg.querySelectorAll('.sys')[ev.system],
    row = s.rows[ev.system],
    bar = s.bars[ev.bar],
    {h} = s,
    note = spell(m, p, bar.key, k);
  if (sys.style.display === 'none') return;

  // the staff of the note that was due, the nearest one of a chord. Far off that staff, it is easier to read on the other.
  const at = st => note.step - BOTTOM[bar.clefs[st]],
    y = (pos, st) => row.staves[st] + (8 - pos) * h;
  let st = 0;
  if (s.grand) {
    const due = [...sys.querySelectorAll(`.ev[data-i="${k}"] ellipse`)]
      .filter(e => !e.closest('g[opacity]')) // not the hand the band plays
      .map(e => {
        const low = +e.classList.contains('low');
        return {low, far: Math.abs(y(at(low), low) - e.getAttribute('cy'))};
      });
    st = due.sort((a, b) => a.far - b.far)[0]?.low ?? 0;
    if (away(at(st)) > 3 && away(at(1 - st)) < away(at(st))) st = 1 - st;
  }
  const pos = at(st),
    Y = y(pos, st);

  // its sign, where the key signature or this bar would let you read another note
  const other = p.ev.some(
      (e, i) => s.events[i]?.bar === ev.bar && e.n.some(n => n.step === note.step && n.acc !== note.acc),
    ),
    sign = other || keyNote(note.step, bar.key).acc !== note.acc ? SIGN[note.acc] : '',
    wide = sign ? WIDE[sign] * SMALL + 0.2 : 0;

  // Where it stands: beside the note, on the right if it can, or right over or under it. In a crowd, wherever its head covers the least.
  const m0 = sys.getScreenCTM(),
    ink = [...sys.querySelectorAll('ellipse, circle, text, path[data-g]')].map(e => {
      const r = e.getBoundingClientRect();
      return [(r.left - m0.e) / m0.a, (r.top - m0.f) / m0.d, (r.right - m0.e) / m0.a, (r.bottom - m0.f) / m0.d];
    }),
    covers = (x0, y0, x1, y1) =>
      ink.reduce(
        (sum, r) =>
          sum +
          Math.max(0, Math.min(x1, r[2]) - Math.max(x0, r[0])) * Math.max(0, Math.min(y1, r[3]) - Math.max(y0, r[1])),
        0,
      ) /
      h /
      h,
    xs = s.events.filter(e => e?.system === ev.system).map(e => e.x),
    cost = d => {
      const x = ev.x + d * h,
        head = covers(x - 1.35 * h, Y - h, x + 1.35 * h, Y + h),
        sharp = sign ? covers(x - (1.25 + wide) * h, Y - 2 * h, x - 1.35 * h, Y + 2 * h) : 0,
        lost = xs.some(o => Math.abs(o - x) < Math.abs(d) * h); // nearer to another note it would seem to belong there
      return 3 * head + sharp + (lost ? 4 : 0) + (d ? Math.abs(Math.abs(d) - 2.8) : 0.4) / 5 + (d < 0 ? 0.1 : 0);
    },
    places = [0, ...Array.from({length: 13}, (_, i) => 2 + i / 4).flatMap(d => [d, -d])],
    x = ev.x + h * places.map(d => [d, cost(d)]).sort((a, b) => a[1] - b[1])[0][0];

  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'),
    out = Y < 1.2 * h ? -1 : Y > row.high - 1.2 * h ? 1 : 0; // over or under this line of music
  if (out && quiet) return;
  g.setAttribute('class', 'ghost');
  Object.assign(g.dataset, {m, at: now});
  if (out) {
    const tip = out < 0 ? 3 : row.high - 3;
    g.innerHTML = `<path class="far" d="M${f(x - 7)} ${f(tip - out * 7)}L${f(x)} ${f(tip)}L${f(x + 7)} ${f(tip - out * 7)}"/>`;
  } else {
    const line = v => `<path d="M${f(x - 2 * h)} ${f(y(v, st))}H${f(x + 2 * h)}"/>`;
    let o = '';
    for (let v = -2; v >= pos; v -= 2) o += line(v);
    for (let v = 10; v <= pos; v += 2) o += line(v);
    if (sign)
      o += `<path class="sign" transform="translate(${f(x - (1.25 + wide) * h)} ${f(Y)}) scale(${(h * SMALL).toFixed(3)})" d="${GLYPH[sign]}"/>`;
    g.innerHTML = `${o}<ellipse cx="${f(x)}" cy="${f(Y)}" rx="${f(h * 1.25)}" ry="${f(h * 0.92)}" transform="rotate(-18 ${f(x)} ${f(Y)})"/>`;
  }
  sys.insertBefore(g, sys.querySelector('.ev'));
  setTimeout(() => g.remove(), LASTS);
}
