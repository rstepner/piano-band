// The concert hall of the dream.

import {$, seq} from '../state.js';
import {row} from './stage.js';

// where each player sits (x, y, group), in two rows round the piano, and what each group holds
const SEAT = [
  [216, 211, 0],
  [236, 175, 0],
  [267, 144, 0],
  [307, 120, 1],
  [354, 105, 1],
  [404, 100, 1],
  [454, 105, 2],
  [501, 120, 2],
  [541, 144, 3],
  [572, 175, 3],
  [592, 211, 3],
  [267, 214, 0],
  [292, 180, 0],
  [331, 154, 1],
  [379, 141, 1],
  [429, 141, 2],
  [477, 154, 2],
  [516, 180, 3],
  [541, 214, 3],
];
const TOOL = [
  '<path d="M-13 16L15 4"/>',
  '<path d="M11-9L5 25M-8 19L17 13"/>',
  '<path d="M1 5L11 25" stroke-width="4"/>',
  '<path d="M2 6H14"/><path class="f" d="M13 6l7-5v10z"/>',
];
const DRAPE =
  '<path d="M-2000-1200H112V-400Q104 150 60 300H-2000z" fill="#a02c3f"/><path d="M84-1200V-400Q78 150 40 300M40-1200V-400Q36 150 8 300M-10-1200V-400Q-12 150-30 300" stroke="#6f1a29" stroke-width="4" fill="none"/>';

// the hall, 808 by 336, everything round x=404. ins: the groups that play
export const hall = ins =>
  `<path d="M-2000-1200h4808v2600h-4808z" fill="#8a2233"/><circle cx="404" cy="270" r="236" fill="#e0b24f"/><circle cx="404" cy="270" r="214" fill="#f3c969"/>` +
  [0, 1, 2, 3]
    .map(
      k =>
        `<g class="gr${ins.includes(k) ? ' in' : ''}"><g class="sw">${SEAT.filter(s => s[2] === k)
          .map(
            ([x, y]) =>
              `<g transform="translate(${x} ${y})"><circle r="9" fill="currentColor"/><path d="M-14 29q0-20 14-20t14 20z" fill="currentColor"/><g class="bw">${TOOL[k]}</g></g>`,
          )
          .join('')}</g></g>`,
    )
    .join('') +
  `<path class="spot" d="M382-1200H426V-400L520 272H288L382-400z" fill="#fff6ea" opacity=".3"/><path d="M-2000 270h4808v1200h-4808z" fill="#3a0d16"/><path d="M-2000 270h4808v5h-4808z" fill="#5a1723"/>` +
  '<g transform="translate(420 270) scale(.95)"><path d="M-74-74H98L58-150zM-96-74H62q40 0 40 16v12H-96zM-72-48h8v48h-8zM42-48h8v48h-8zM84-48h8v48h-8zM-14-48h4v40h-4zM-22-10h20v4h-20zM-160-36h46v8h-46zM-154-30h5v30h-5zM-125-30h5v30h-5z" fill="#1f060b"/><rect x="-108" y="-64" width="18" height="8" rx="2" fill="#fff6ea"/></g>' +
  `<g class="cl">${DRAPE}</g><g class="cr"><g transform="matrix(-1 0 0 1 808 0)">${DRAPE}</g></g>`;
const pic = (view, align, art) =>
  `<svg class="hal" viewBox="${view}" preserveAspectRatio="${align} meet" aria-hidden="true">${art}</svg>`;
// the hall on the whole screen. people: the audience, in front. On a tall screen it is a little closer.
export const wholeHall = (tall, ins, people = '') =>
  pic(tall ? '174 0 460 336' : '104 0 600 336', 'xMidYMid', hall(ins) + people);

// a part of the hall, 640 by 330, drawn round 0 and 0 at a size of k, cut out by shape
export const CROP = [640, 330];
const cutOut = (id, shape, ins, k) =>
  `<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})"><g transform="scale(${k}) translate(-404 -168)">${hall(ins)}</g></g>`;

// The poster on the wall of the garage: 130 by 72 with its edge, the hall inside 120 by 62.
export const poster = (ins = [0, 1, 2, 3]) =>
  '<rect x="-65" y="-36" width="130" height="72" rx="3" fill="#fff6ea"/><rect class="pic" x="-60" y="-31" width="120" height="62" fill="#8a2233"/>' +
  cutOut('pcut', '<rect x="-60" y="-31" width="120" height="62" rx="1.500"/>', ins, 0.1875) +
  '<path d="M-72-29L-54-41M72-29L54-41" stroke="#ffe9a8" stroke-width="9"/>'; // a strip of tape at each top corner

// The hall at the end of the road: a gold sign on two posts, about 90 by 90, its feet at y 40
export const hallSign = () =>
  '<path d="M-27 20V40M27 20V40" stroke="#b9822a" stroke-width="7" stroke-linecap="round"/>' +
  '<path d="M-46 28V-6a46 42 0 0 1 92 0V28q0 4-4 4H-42q-4 0-4-4z" fill="#ffd05a" stroke="#e0a52e" stroke-width="2.500"/>' +
  cutOut('scut', '<path d="M-38 24V-6a38 34 0 0 1 76 0V24z"/>', [], 0.155) +
  [-72, -48, -24, 0, 24, 48, 72]
    .map(a => {
      const r = (a * Math.PI) / 180;
      return `<circle cx="${(42 * Math.sin(r)).toFixed(1)}" cy="${(-6 - 38 * Math.cos(r)).toFixed(1)}" r="2.200" fill="#fff6ea"/>`;
    })
    .join('');

// the hall while you play: who is in, who you play for, and a dot for each of the four parts
export function seats() {
  const h = $('hall'),
    now = seq.items[seq.k].sec;
  $('stage').classList.add('dream');
  if (!h.innerHTML) h.innerHTML = pic('104 62 600 215', 'xMidYMax', hall([]));
  h.querySelectorAll('.gr').forEach((e, k) => {
    const on = seq.in.includes(k);
    e.classList.toggle('in', on);
    e.classList.toggle('lean', !on && k === now);
  });
  row([0, 1, 2, 3].map(k => `<i${seq.in.includes(k) ? ' class="ok"' : k === now ? ' class="now"' : ''}></i>`).join(''));
}

// the groups that are in move with the beat, two and two. box: the element with the hall in it
export function sway(pos, box = $('hall'), ins = seq.in) {
  const s = Math.sin(Math.PI * pos);
  box.querySelectorAll('.gr').forEach((e, k) => {
    const q = ins.includes(k) ? s : 0,
      d = [
        [5, -2.1],
        [2, -0.5],
        [0, 1.5],
        [0, -2.5],
      ][k];
    e.firstChild.setAttribute('transform', `translate(0 ${(-4 * Math.abs(q) * (k % 2 ? 0.6 : 1)).toFixed(2)})`);
    e.querySelectorAll('.bw').forEach(b =>
      b.setAttribute('transform', `translate(${(d[0] * q).toFixed(2)} ${(d[1] * q).toFixed(2)})`),
    );
  });
}
