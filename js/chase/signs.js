// The signs over the road: a staff for each lane, or one wide one. They stand still, so that they can be read.
// A sign: {notes, low, k, row, done, due, mark, name, label, html}. Only notes has to be there.
// notes: as note() in js/music.js makes them. low: in the bass clef. k: the key signature, sharps above 0 and flats below.
// row: a wide sign has its notes one after the other, not as a chord. done: how many of them are played, due: the place of the one to play now, or -1.
// mark: 'tune' where it spells a tune you know. name, label: what a screen reader says for the sign and in place of its notes. html: what it shows in place of a staff.

import {FLATS, KS_DN, KS_UP, SHARPS} from '../music.js';
import {ic} from '../draw/art.js';
import {GLYPH} from '../draw/glyphs.js';

const PLUM = '#35102e',
  GREEN = '#43931f',
  TEAL = '#12857b',
  LANE = ['Left', 'Middle', 'Right'],
  // what is drawn for an accidental, and how wide it is, in steps of the staff
  ACC = {'': [['n'], 1.34], '#': [['s'], 1.99], b: [['b'], 1.81], x: [['x'], 1.98], bb: [['b', 'b'], 3.5]},
  h = 6, // half the room between two lines
  EDGE = 5, // from the edge of the sign to its lines
  HEAD = 7.5, // half a note
  PITCH = 20, // from one note to the next, at least
  LOOSE = 38, // and at most, where there is room
  STEM = 6; // steps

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
function set({notes, low, k = 0, done = 0, due = -1}, chord) {
  const line = low ? 18 : 30, // the step of the lowest line
    y = step => (line + 8 - step) * h,
    mid = line + 4,
    glyph = (g, x, y, ink = PLUM) =>
      `<path d="${GLYPH[g]}" transform="translate(${+x.toFixed(1)} ${y}) scale(${h})" fill="${ink}"/>`,
    printed = accidentals(notes, k),
    space = (k > 0 ? 1.9 : 1.6) * h, // of a sharp or a flat in the key signature
    from = EDGE + 3 + 5.8 * h + Math.abs(k) * space + (k ? 6 : 3), // where the notes may begin
    head = `${glyph(low ? 'bass' : 'treble', EDGE + 2, y(line + (low ? 6 : 2)))}${Array.from({length: Math.abs(k)}, (_, j) => glyph(k > 0 ? 's' : 'b', EDGE + 3 + 5.8 * h + j * space, y((k > 0 ? KS_UP : KS_DN)[j] - (low ? 14 : 0)))).join('')}`;
  let top = y(line + 2) - 8.8 * h, // the treble clef, so that the lines of both clefs are equally large
    foot = y(line + 2) + 5.3 * h;
  const reach = (a, b) => ((top = Math.min(top, a)), (foot = Math.max(foot, b)));
  if (k > 0) reach(y(line + 9) - 3 * h, 0); // the sharp over the top line
  const sign = (i, x, ink) => {
    const [parts, wide] = printed[i];
    return parts.map((g, j) => glyph(g, x + (j * wide * h) / parts.length, y(notes[i].step), ink)).join('');
  };
  const ellipse = (x, Y, ink) =>
    `<ellipse cx="${x}" cy="${Y}" rx="7.8" ry="5.6" transform="rotate(-18 ${x} ${Y})" fill="${ink}"/>`;
  // the short lines of a note off the staff, from x to x
  const ledger = (step, a, b) => {
    const far = [];
    for (let s = line - 2; s >= step; s -= 2) far.push(s);
    for (let s = line + 10; s <= step; s += 2) far.push(s);
    return far.map(s => `<path d="M${a - 10.5} ${y(s)}H${b + 10.5}" stroke="${PLUM}" stroke-width="1.6"/>`).join('');
  };
  const stem = (x, a, b, up, ink) => {
    const tip = up ? Math.max(b + STEM, mid) : Math.min(a - STEM, mid);
    reach(y(tip), y(tip));
    return `<path d="M${x + (up ? 7 : -7)} ${y(up ? a : b)}V${y(tip)}" stroke="${ink}" stroke-width="2"/>`;
  };
  const ink = i => (i < done ? GREEN : i === due ? TEAL : PLUM);
  notes.forEach((n, i) => {
    const more = printed[i] ? 3.6 * h : h;
    reach(y(n.step) - more, y(n.step) + more);
  });

  let need, draw;
  if (chord) {
    const steps = notes.map(n => n.step),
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
      signs = cols.length * 2.3 * h;
    need = signs + left + right;
    stem(0, a, b, up); // for its reach
    draw = (x, room) => {
      const X = Math.round(x + room / 2 - need / 2 + signs + left);
      return (
        ledger(a, X + Math.min(...off), X + Math.max(...off)) +
        ledger(b, X + Math.min(...off), X + Math.max(...off)) +
        stem(X, a, b, up, PLUM) +
        notes
          .map(
            (n, i) =>
              ellipse(X + off[i], y(n.step), ink(i)) +
              (printed[i] ? sign(i, X - left - 2 - col[i] * 2.3 * h - printed[i][1] * h, ink(i)) : ''),
          )
          .join('')
      );
    };
  } else {
    const before = printed.map(p => (p ? p[1] * h + 1 : 0)), // the room in front of a note
      one = (n, i, x) => {
        const up = n.step < mid;
        return `${ledger(n.step, x, x)}${stem(x, n.step, n.step, up, ink(i))}${ellipse(x, y(n.step), ink(i))}${printed[i] ? sign(i, x - HEAD - 2 - printed[i][1] * h, ink(i)) : ''}`;
      };
    need = before.reduce((a, b) => a + b, 0) + (notes.length - 1) * PITCH + 2 * HEAD;
    notes.forEach((n, i) => one(n, i, 0)); // for its reach
    draw = (x, room) => {
      const gaps = notes.length - 1,
        more = gaps ? Math.min(LOOSE - PITCH, (room - need) / (gaps + 1)) : 0;
      let X = x + (room - need - gaps * more) / 2 + HEAD;
      return notes
        .map((n, i) => {
          X += before[i];
          const drawn = one(n, i, Math.round(X));
          X += PITCH + more;
          return drawn;
        })
        .join('');
    };
  }
  const wide = from + need + 2 + EDGE;
  return {
    wide,
    top: top - 4,
    foot: foot + 4,
    svg(W, top, foot) {
      const lines = [0, 2, 4, 6, 8].map(k => `M${EDGE} ${k * h}H${W - EDGE}`).join('');
      return `<svg viewBox="0 ${top} ${W} ${foot - top}" aria-hidden="true"><path d="${lines}" stroke="${PLUM}" stroke-width="1.2"/>${head}${draw(from, W - EDGE - 2 - from)}</svg>`;
    },
  };
}
// The staffs of some signs, all in one size, so that they stand side by side. shape: how much wider than high each has to be: the lines go from edge to edge.
// They are as narrow as their notes let them be, so on a phone held upright the notes are as large as can be.
function staffs(signs, wide, shape = 0) {
  const all = signs.map(s => set(s, wide && !s.row)),
    top = Math.min(...all.map(s => s.top)),
    foot = Math.max(...all.map(s => s.foot)),
    W = Math.round(Math.max(shape * (foot - top), ...all.map(s => s.wide)));
  return all.map(s => s.svg(W, top, foot));
}
// one of them. A sign with html of its own can hold two, side by side.
export const staff = (sign, wide = false, shape) => staffs([sign], wide, shape)[0];
const HERE = `<svg viewBox="0 0 110 110" aria-hidden="true"><path d="M55 26v44M37 54l18 20 18-20" fill="none" stroke="${TEAL}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const said = (sign, name) =>
  `${sign.name || name}${sign.mark === 'tune' ? ', a tune you know' : ''}: ${sign.label || sign.notes.map(n => n.id).join(' ')}`;
const board = (sign, name, state) =>
  sign
    ? `<div class="${state} ${sign.mark || ''}" role="img" aria-label="${said(sign, name)}">${sign.html || ''}</div>`
    : `<div class="here" role="img" aria-label="${name}: you are here">${HERE}</div>`;
let drawn = {};
// once a frame. The signs are drawn only when run.look says that they changed
export function drawSigns(box, run) {
  if (drawn.run === run && drawn.look === run?.look) return;
  drawn = {run, look: run?.look};
  if (!run) return box.replaceChildren();
  const {list, wide, state} = run.signs,
    row = wide && list[0].row;
  box.classList.toggle('wall', wide);
  box.classList.toggle('long', !!row && list[0].notes.length > 7);
  box.innerHTML = list.map((s, i) => board(s, row ? 'All lanes' : wide ? 'Wall' : LANE[i], state)).join('');
  // the boards stand, so now it is known how large they are
  const some = list.filter(s => s && !s.html),
    one = box.firstElementChild,
    pics = some.length ? staffs(some, wide, one.clientWidth / one.clientHeight || 0) : [];
  some.forEach((s, i) => {
    box.children[list.indexOf(s)].innerHTML = pics[i] + (s.mark === 'tune' ? ic('tune') : '');
  });
}
