// The signs over the road: a staff for each lane, or one wide one. They stand still, so that they can be read.

import {GLYPH} from '../draw/glyphs.js';

const PLUM = '#35102e',
  GREEN = '#43931f',
  LANE = ['Left', 'Middle', 'Right'];

// sign: {notes, low, done}, see deck.js. chord: its notes stand on one stem
export function staff({notes, low, done = 0}, chord = false) {
  const h = 6, // half the room between two lines
    W = chord ? 300 : 210,
    foot = low ? 18 : 30, // the step of the lowest line
    y = step => 74 - (step - foot) * h,
    lines = [0, 2, 4, 6, 8].map(k => `M8 ${74 - k * h}H${W - 8}`).join(''),
    wide = chord ? 0 : 38,
    x0 = chord ? 170 : 136 - ((notes.length - 1) * wide) / 2;
  const heads = notes
    .map((n, i) => {
      const x = x0 + i * wide,
        Y = y(n.step),
        ink = i < done ? GREEN : PLUM,
        up = n.step < foot + 4,
        far = []; // the short lines of a note off the staff
      for (let s = foot - 2; s >= n.step; s -= 2) far.push(s);
      for (let s = foot + 10; s <= n.step; s += 2) far.push(s);
      return (
        far.map(s => `<path d="M${x - 13} ${y(s)}h26" stroke="${PLUM}" stroke-width="1.6"/>`).join('') +
        `<ellipse cx="${x}" cy="${Y}" rx="7.8" ry="5.6" transform="rotate(-18 ${x} ${Y})" fill="${ink}"/>` +
        (chord ? '' : `<path d="M${up ? x + 7 : x - 7} ${Y}v${up ? -36 : 36}" stroke="${ink}" stroke-width="2"/>`)
      );
    })
    .join('');
  const stem = chord
      ? `<path d="M${x0 + 7} ${y(notes[0].step)}V${y(notes.at(-1).step) - 30}" stroke="${PLUM}" stroke-width="2"/>`
      : '',
    clef = `<path d="${low ? GLYPH.bass : GLYPH.treble}" transform="translate(14 ${low ? 74 - 6 * h : 74 - 2 * h}) scale(${h})" fill="${PLUM}"/>`;
  return `<svg viewBox="0 0 ${W} 110" aria-hidden="true"><path d="${lines}" stroke="${PLUM}" stroke-width="1.2"/>${clef}${stem}${heads}</svg>`;
}
const HERE = `<svg viewBox="0 0 110 110" aria-hidden="true"><path d="M55 26v44M37 54l18 20 18-20" fill="none" stroke="#12857b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// label: what a screen reader says in place of the notes
const board = (sign, name, wide, state) =>
  sign
    ? `<div class="${state}" role="img" aria-label="${name}: ${sign.label || sign.notes.map(n => n.id).join(' ')}">${sign.html || staff(sign, wide)}</div>`
    : `<div class="here" role="img" aria-label="${name}: you are here">${HERE}</div>`;
let drawn = {};
// once a frame. The signs are drawn only when run.look says that they changed
export function drawSigns(box, run) {
  if (drawn.run === run && drawn.look === run?.look) return;
  drawn = {run, look: run?.look};
  if (!run) return box.replaceChildren();
  const {list, wide, state} = run.signs;
  box.classList.toggle('wall', wide);
  box.innerHTML = list.map((s, i) => board(s, wide ? 'Wall' : LANE[i], wide, state)).join('');
}
