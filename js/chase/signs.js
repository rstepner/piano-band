// The signs over the road: a staff for each lane, or one wide one. They stand still, so that they can be read.
// A sign: {notes, low, k, row, done, due, did, blank, over, under, bars, at, way, chord, num, head, mark, name, label, html}. Only notes has to be there.
// notes: as note() in js/music.js makes them. low: in the bass clef. k: the key signature, sharps above 0 and flats below.
// row: a wide sign has its notes one after the other, not as a chord. done: how many of them are played, due: the place of the one to play now, or -1.
// did: which notes over were played, where some may be missing. blank: for each note, is it held back? It is an empty place then, until it is played (known.js).
// over, under: finger numbers over the notes and under them, one for each note, '' for none.
// bars: a few chords, a bar each, in place of notes: {name, num, notes, state, blank}, at: the one that is asked now, way: how they are played (inkey.js). num: which chord of the key it is, state: '', 'hit' or 'miss'.
// chord, num: the sign is one chord, note by note. head: a line of words over the notes.
// alone: it is for a ramp without the band (inkey.js).
// mark: 'tune' where it spells a tune you know. name, label: what a screen reader says for the sign and in place of its notes. html: what it shows in place of a staff.

import {FLATS, KS_DN, KS_UP, SHARPS} from '../music.js';
import {ic} from '../draw/art.js';
import {GLYPH} from '../draw/glyphs.js';
import {sharps} from '../draw/wheel.js';

const PLUM = '#35102e',
  GREEN = '#43931f',
  TEAL = '#12857b',
  PINK = '#d13d66',
  LANE = ['Left', 'Middle', 'Right'],
  // what is drawn for an accidental, and how wide it is, in steps of the staff
  ACC = {'': [['n'], 1.34], '#': [['s'], 1.99], b: [['b'], 1.81], x: [['x'], 1.98], bb: [['b', 'b'], 3.5]},
  h = 6, // half the room between two lines
  EDGE = 5, // from the edge of the sign to its lines
  HEAD = 7.5, // half a note
  PITCH = 20, // from one note to the next, at least
  LOOSE = 38, // and at most, where there is room
  STEM = 6, // steps
  DIGIT = 15, // the size of a finger number,
  NAME = 21, // of the name of a chord over its bar,
  NUM = 13; // and of its number beside it
// words in the picture of a sign, their foot at y
const text = (x, y, size, what, ink = PLUM, at = 'middle') =>
  what === '' || what === undefined
    ? ''
    : `<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" font-size="${size}" font-weight="800" text-anchor="${at}" fill="${ink}">${what}</text>`;

// The accidental of each note, or undefined where the key signature or an earlier note of the sign says it: a sign is one bar.
function accidentals(notes, k) {
  const said = {};
  return notes.map(({step, acc}) => {
    const i = step % 7,
      was = said[step] ?? ((k > 0 ? SHARPS.indexOf(i) : FLATS.indexOf(i)) < Math.abs(k) ? (k > 0 ? '#' : 'b') : '');
    said[step] = acc;
    return acc === was ? undefined : ACC[acc];
  });
}
// The notes of a sign, set. wide: the room they need, top and foot: how far up and down they go. The top line is at 0. svg(): the picture, in as much room as it is given.
function set(sign, wide) {
  const {low, k = 0} = sign,
    line = low ? 18 : 30, // the step of the lowest line
    y = step => (line + 8 - step) * h,
    space = (k > 0 ? 1.9 : 1.6) * h, // of a sharp or a flat in the key signature
    from = EDGE + 3 + 5.8 * h + Math.abs(k) * space + (k ? 6 : 3), // where the notes may begin
    head = `${glyph(low ? 'bass' : 'treble', EDGE + 2, y(line + (low ? 6 : 2)))}${Array.from({length: Math.abs(k)}, (_, j) => glyph(k > 0 ? 's' : 'b', EDGE + 3 + 5.8 * h + j * space, y((k > 0 ? KS_UP : KS_DN)[j] - (low ? 14 : 0)))).join('')}`,
    // the treble clef, so that the lines of both clefs are equally large
    all = {top: y(line + 2) - 8.8 * h, foot: y(line + 2) + 5.3 * h};
  if (k > 0) all.top = Math.min(all.top, y(line + 9) - 3 * h); // the sharp over the top line
  const body = (sign.bars ? bars : wide && !sign.row ? stack : row)(sign, {line, y, k});
  return {
    wide: from + body.need + 2 + EDGE,
    top: Math.min(all.top, body.top) - 4,
    foot: Math.max(all.foot, body.foot) + 4,
    svg(W, top, foot) {
      const lines = [0, 2, 4, 6, 8].map(k => `M${EDGE} ${k * h}H${W - EDGE}`).join('');
      return `<svg viewBox="0 ${top} ${W} ${foot - top}" aria-hidden="true">${body.under?.(from, W - EDGE - 2 - from) || ''}<path d="${lines}" stroke="${PLUM}" stroke-width="1.2"/>${head}${body.draw(from, W - EDGE - 2 - from)}</svg>`;
    },
  };
}
const glyph = (g, x, y, ink = PLUM) =>
  `<path d="${GLYPH[g]}" transform="translate(${+x.toFixed(1)} ${y}) scale(${h})" fill="${ink}"/>`;
// What a note is made of, on a staff with its lowest line on step line. y: where a step is
function pen({line, y}) {
  const mid = line + 4,
    tip = (a, b, up) => (up ? Math.max(b + STEM, mid) : Math.min(a - STEM, mid)); // the end of a stem over or under the notes from step a to b
  return {
    mid,
    tip,
    ellipse: (x, Y, ink) =>
      `<ellipse cx="${x}" cy="${Y}" rx="7.8" ry="5.6" transform="rotate(-18 ${x} ${Y})" fill="${ink}"/>`,
    // the short lines of a note off the staff, from x to x
    ledger(step, a, b) {
      const far = [];
      for (let s = line - 2; s >= step; s -= 2) far.push(s);
      for (let s = line + 10; s <= step; s += 2) far.push(s);
      return far.map(s => `<path d="M${a - 10.5} ${y(s)}H${b + 10.5}" stroke="${PLUM}" stroke-width="1.6"/>`).join('');
    },
    stem: (x, a, b, up, ink) =>
      `<path d="M${x + (up ? 7 : -7)} ${y(up ? a : b)}V${y(tip(a, b, up))}" stroke="${ink}" stroke-width="2"/>`,
    accidental: ([parts, wide], x, step, ink) =>
      parts.map((g, j) => glyph(g, x + (j * wide * h) / parts.length, y(step), ink)).join(''),
    // the place of a note that is held back
    slot: (x, Y, w, high, ink) =>
      `<rect x="${x - w / 2}" y="${(Y - high / 2).toFixed(1)}" width="${w}" height="${high}" rx="5" fill="#fff6ea" stroke="${ink}" stroke-width="2.4"/>`,
  };
}
// how far up and down some notes go, with their stems and what is in front of them
const reachOf = (notes, printed, y, ...tips) => {
  const more = printed.map(p => (p ? 3.6 * h : h));
  return {
    top: Math.min(...notes.map((n, i) => y(n.step) - more[i]), ...tips.map(y)),
    foot: Math.max(...notes.map((n, i) => y(n.step) + more[i]), ...tips.map(y)),
  };
};
// all at once
function stack({notes, ink = PLUM}, {line, y, k}) {
  const {mid, tip, ellipse, ledger, stem, accidental} = pen({line, y}),
    printed = accidentals(notes, k),
    steps = notes.map(n => n.step),
    [a, b] = [Math.min(...steps), Math.max(...steps)],
    up = mid - a > b - mid,
    // two notes a step apart sit on both sides of the stem, the one at its foot on its own side
    off = notes.map(() => 0),
    order = notes.map((_, i) => i).sort((i, j) => (steps[i] - steps[j]) * (up ? 1 : -1));
  order.forEach((i, j) => {
    const was = order[j - 1];
    if (j && !off[was] && Math.abs(steps[i] - steps[was]) < 2) off[i] = up ? 14 : -14;
  });
  // accidentals that would touch step to the left, from the top note down
  const cols = [],
    col = {};
  for (const i of notes.map((_, i) => i).sort((i, j) => steps[j] - steps[i])) {
    if (!printed[i]) continue;
    let c = 0;
    while (cols[c]?.some(s => Math.abs(s - steps[i]) < 6)) c++;
    (cols[c] ??= []).push(steps[i]);
    col[i] = c;
  }
  const left = HEAD - Math.min(...off),
    right = HEAD + Math.max(...off),
    signs = cols.length * 2.3 * h,
    need = signs + left + right;
  return {
    ...{need, up},
    ...reachOf(notes, printed, y, tip(a, b, up)),
    draw(x, room) {
      const X = Math.round(x + room / 2 - need / 2 + signs + left),
        ends = [X + Math.min(...off), X + Math.max(...off)];
      return (
        ledger(a, ...ends) +
        ledger(b, ...ends) +
        stem(X, a, b, up, ink) +
        notes
          .map(
            (n, i) =>
              ellipse(X + off[i], y(n.step), ink) +
              (printed[i]
                ? accidental(printed[i], X - left - 2 - col[i] * 2.3 * h - printed[i][1] * h, n.step, ink)
                : ''),
          )
          .join('')
      );
    },
  };
}
// one after the other
function row({notes, done = 0, due = -1, did, blank, over, under, tight}, {line, y, k}) {
  const {mid, tip, ellipse, ledger, stem, accidental, slot} = pen({line, y}),
    printed = accidentals(notes, k),
    before = printed.map(p => (p ? p[1] * h + 1 : 0)), // the room in front of a note
    ink = i => (did?.[i] === false ? PINK : i < done ? GREEN : i === due ? TEAL : PLUM),
    up = notes.map(n => n.step < mid),
    reach = reachOf(notes, printed, y, ...notes.map((n, i) => tip(n.step, n.step, up[i]))),
    has = list => list?.some(f => f !== ''),
    // finger numbers stand in one line, off the staff
    high = Math.min(-2, reach.top) - 4,
    low = Math.max(8 * h + 2, reach.foot) + DIGIT - 1,
    level = notes.reduce((a, n) => a + n.step, 0) / notes.length,
    one = (n, i, x) => {
      const c = ink(i);
      return (
        // the places climb and fall with the notes, but not so far that they could be read
        (blank?.[i] && i >= done
          ? slot(x, 4 * h - (n.step - level) * 2.4, 14, 20, c)
          : ledger(n.step, x, x) +
            stem(x, n.step, n.step, up[i], c) +
            ellipse(x, y(n.step), c) +
            (printed[i] ? accidental(printed[i], x - HEAD - 2 - printed[i][1] * h, n.step, c) : '')) +
        text(x, high, DIGIT, over?.[i], c) +
        text(x, low, DIGIT, under?.[i], c)
      );
    },
    need = before.reduce((a, b) => a + b, 0) + (notes.length - 1) * PITCH + 2 * HEAD;
  return {
    need,
    top: has(over) ? high - DIGIT + 3 : reach.top,
    foot: has(under) ? low + 1 : reach.foot,
    draw(x, room) {
      const gaps = notes.length - 1,
        more = gaps && !tight ? Math.min(LOOSE - PITCH, (room - need) / (gaps + 1)) : 0;
      let X = x + (room - need - gaps * more) / 2 + HEAD;
      return notes
        .map((n, i) => {
          X += before[i];
          const drawn = one(n, i, Math.round(X));
          X += PITCH + more;
          return drawn;
        })
        .join('');
    },
  };
}
// the changes: a few chords, each in a bar of its own. Over it stands its name and which chord of the key it is, and the fingers of the hand that plays it stand in one line, as low to high.
function bars({bars: list, at, way, low, done}, staff) {
  const {slot} = pen(staff),
    inks = {hit: GREEN, miss: PINK},
    two = way === 'both', // the left hand has the key note of each chord, which stands under it
    all = list.map(({notes, state}, i) => {
      const own = two ? notes.slice(1) : notes;
      return way === 'row'
        ? row(
            {
              ...{notes: own, tight: true},
              ...(state === 'miss'
                ? {did: own.map(() => false)}
                : {done: state === 'hit' ? own.length : i === at ? done : 0}),
            },
            staff,
          )
        : stack({notes: own, ink: inks[state]}, staff);
    }),
    each = Math.max(...all.map(b => b.need), 72) + 12,
    high = Math.min(-2, ...all.map(b => b.top)),
    deep = Math.max(8 * h + 2, ...all.map(b => b.foot)),
    over = high - 4, // the line of the right hand's fingers
    under = deep + DIGIT - 1, // and the one of the left hand
    name = (low ? high : over - DIGIT + 2) - 5,
    top = name - NAME + 4,
    foot = low || two ? under + 2 : deep;
  return {
    ...{need: each * list.length, top, foot},
    // behind the lines: the bar you are in
    under(x, room) {
      const w = room / list.length;
      return list.length < 2
        ? ''
        : `<rect x="${x + at * w + 1}" y="${top - 1}" width="${w - 2}" height="${foot - top + 3}" rx="7" fill="#ffd05a" opacity=".55"/>`;
    },
    draw(x, room) {
      const w = room / list.length;
      return list
        .map((bar, i) => {
          const from = x + i * w,
            mid = from + w / 2,
            hidden = bar.blank && !bar.state,
            ink = inks[bar.state] || PLUM,
            fingers = (two ? bar.notes.slice(1) : bar.notes).map(n => n.f).join('\u2009\u2009'); // prettier-ignore
          return (
            (i ? `<path d="M${from} 0V${8 * h}" stroke="${PLUM}" stroke-width="1.6"/>` : '') +
            (hidden
              ? slot(mid, 4 * h, 26, 32, PLUM)
              : all[i].draw(from, w) + text(mid, low ? under : over, DIGIT, fingers, ink)) +
            text(mid, name, NAME, `${sharps(bar.name)}<tspan font-size="${NUM}"> chord ${bar.num}</tspan>`, ink) +
            (two && !hidden ? text(mid, under, NUM, `left ${sharps(bar.notes[0].s)}`, ink) : '')
          );
        })
        .join('');
    },
  };
}
// The staffs of some signs, all in one size, so that they stand side by side. shape: how much wider than high each has to be: the lines go from edge to edge.
// They are as narrow as their notes let them be, so on a phone held upright the notes are as large as can be.
function staffs(signs, wide, shape = 0) {
  const all = signs.map(s => set(s, wide)),
    top = Math.min(...all.map(s => s.top)),
    foot = Math.max(...all.map(s => s.foot)),
    W = Math.round(Math.max(shape * (foot - top), ...all.map(s => s.wide)));
  return all.map(s => s.svg(W, top, foot));
}
// one of them. A sign with html of its own can hold two, side by side.
export const staff = (sign, wide = false, shape) => staffs([sign], wide, shape)[0];
const HERE = `<svg viewBox="0 0 110 110" aria-hidden="true"><path d="M55 26v44M37 54l18 20 18-20" fill="none" stroke="${TEAL}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const spoken = s =>
  s
    .replace('#', ' sharp')
    .replace(/(?<=^[A-G])b/, ' flat')
    .replace('m', ' minor')
    .replace('7', ' seventh');
// what a screen reader says in place of the notes. It does not tell what is held back
function told({label, bars, at, notes, done = 0, blank, head}) {
  if (label) return label;
  if (bars)
    return bars
      .slice(at)
      .map(b => `${spoken(b.name)}, chord ${b.num}${b.blank ? '' : ` ${b.notes.map(n => n.id).join(' ')}`}`)
      .join('. ');
  const empty = notes.filter((_, i) => blank?.[i] && i >= done).length,
    way = notes.at(-1).step > notes[0].step ? 'up' : 'down';
  return (
    notes
      .filter((_, i) => !blank?.[i] || i < done)
      .map(n => n.id)
      .join(' ') + (empty ? `, and ${empty} by heart${head ? '' : `, ${way}`}` : '')
  );
}
const said = (sign, name) =>
  `${sign.name || name}${sign.mark === 'tune' ? ', a tune you know' : ''}${sign.chord ? `, ${spoken(sign.chord)}, chord ${sign.num}` : ''}${sign.head ? `, ${sign.head}` : ''}: ${told(sign)}`;
const headOf = ({chord, num, head}) => (chord ? `<b>${sharps(chord)}</b> chord ${num}` : sharps(head || ''));
const board = (sign, name, state) =>
  sign
    ? `<div class="${state} ${sign.mark || ''}" role="img" aria-label="${said(sign, name)}">${sign.html || `${headOf(sign) && `<p>${headOf(sign)}</p>`}<span></span>`}</div>`
    : `<div class="here" role="img" aria-label="${name}: you are here">${HERE}</div>`;
let drawn = {};
// once a frame. The signs are drawn only when run.look says that they changed
export function drawSigns(box, run) {
  if (drawn.run === run && drawn.look === run?.look) return;
  drawn = {run, look: run?.look};
  if (!run) return box.replaceChildren();
  const {list, wide, state} = run.signs,
    row = wide && list[0].row,
    bars = wide && list[0].bars;
  box.classList.toggle('wall', wide);
  box.classList.toggle('long', !!row && (list[0].notes.length > 8 || !!list[0].alone)); // without the band it has more words
  box.classList.toggle('bars', bars?.length > 1);
  box.innerHTML = list.map((s, i) => board(s, row ? 'All lanes' : wide ? 'Wall' : LANE[i], state)).join('');
  // the boards stand, so now it is known how large they are
  const some = list.filter(s => s && !s.html),
    places = [...box.querySelectorAll('span:empty')],
    pics = some.length ? staffs(some, wide, places[0].clientWidth / places[0].clientHeight || 0) : [];
  places.forEach((place, i) => {
    place.innerHTML = pics[i] + (some[i].mark === 'tune' ? ic('tune') : '');
  });
}
