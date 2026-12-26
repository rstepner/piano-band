// Signing the record deal, 8 seconds. Everybody signs, the red light comes on, and the studio's ring closes into a gold record on the wall.

import {BACK_TO_FRONT, LEFT_TO_RIGHT, MEMBERS, SINGER} from '../draw/people.js';
import {who} from '../draw/art.js';
import {record} from '../draw/signs.js';
import {colours, floor, lamp, nod, room, sign, stagePicture, wash, you} from './set.js';
import {chord, held, stamp, swell, switchOn, tap} from './sounds.js';

const PLUM = '#35102e',
  IVORY = '#fff6ea',
  BUTTER = '#ffd05a';
// the sign of everybody who is in, and yours last: a piano key
const signs = band => [
  ...LEFT_TO_RIGHT.filter(i => band.includes(i)).map(i => sign(i, 22)),
  `<rect x="-17" y="-24" width="34" height="48" rx="5" fill="#fff" stroke="${PLUM}" stroke-width="3.500"/><path d="M-17-22h11v27h-11zM6-22h11v27H6z" fill="${PLUM}"/>`,
];
const paper = band => {
  const list = signs(band),
    step = Math.min(58, 250 / list.length),
    x = k => (k - (list.length - 1) / 2) * step;
  return (
    `<rect x="-130" y="-62" width="260" height="124" rx="7" fill="${IVORY}"/><path d="M-112-42h150M-112-27h100" stroke="#d9c6cf" stroke-width="6" stroke-linecap="round"/>` +
    list
      .map(
        (s, k) =>
          `<path d="M${x(k) - step / 2 + 6} 48h${step - 12}" stroke="#d9c6cf" stroke-width="3"/><g transform="translate(${x(k)} 17)"><g class="d-stamp">${s}</g></g>`,
      )
      .join('')
  );
};
const foam = (x, y) =>
  `<g transform="translate(${x} ${y})"><rect width="66" height="66" rx="6" style="fill:var(--out)"/><path d="M11 16h44M11 33h44M11 50h44" style="stroke:var(--st)" stroke-width="5" stroke-linecap="round"/></g>`;

// place: the studio. lessons: how many it has. name: of the band, the only words in the picture.
export function deal(tall, {place, lessons, band, name}) {
  // where things are: you, the door, the table, the record on the wall, and the paper while it is signed
  // With the singer in, a wide studio is longer, and what stands at its right end moves on.
  const more = band.includes(SINGER) ? 145 : 0,
    at = tall
      ? {
          you: [38, 395],
          door: -40,
          table: [318, 370],
          disc: [195, -120],
          big: [195, 200],
          band: 0,
          size: 2.6,
          wide: 340,
        }
      : {
          you: [-126, 254],
          door: -300,
          table: [386 + more, 256],
          disc: [441 + more, 34],
          big: [165 + more / 2, 150],
          band: -26,
          size: 1.94,
          wide: 156,
        },
    flat = [0.36, 0.15],
    [tx, ty] = [at.table[0], at.table[1] - 62],
    foams = tall
      ? [
          [-30, -60],
          [354, -60],
        ]
      : [-186, -104, -22, 60, 142, 224].map(x => [x, -40]);

  const html = stagePicture(
    tall,
    `<g ${colours(place)}><radialGradient id="dglow"><stop stop-color="#ff5a5f" stop-opacity=".85"/><stop offset=".350" stop-color="#ff5a5f" stop-opacity=".4"/><stop offset="1" stop-color="#ff5a5f" stop-opacity="0"/></radialGradient>` +
      `${wash()}${foams.map(p => foam(...p)).join('')}` +
      `<g transform="translate(${at.door} 0)"><rect y="104" width="88" height="150" rx="4" style="fill:var(--fl)"/><rect x="7" y="111" width="74" height="143" rx="2" fill="#8f5438"/><rect x="25" y="126" width="38" height="46" rx="4" style="fill:var(--out)"/><circle cx="70" cy="190" r="5" fill="${BUTTER}"/>` +
      `<rect x="18" y="68" width="52" height="26" rx="7" style="fill:var(--fl)"/><circle cx="44" cy="81" r="9" fill="#7c2f38"/>` +
      `<g class="d-red"><circle cx="44" cy="81" r="110" fill="url(#dglow)"/><circle cx="44" cy="81" r="10" fill="#ff5a5f"/><circle cx="41" cy="78" r="3" fill="${IVORY}"/></g></g>` +
      `${floor()}${tall ? lamp(...at.you) : ''}<g transform="translate(${at.band} 0)">${BACK_TO_FRONT.filter(i =>
        band.includes(i),
      )
        .map(i => `<g class="d-m${i}">${who(i, true)}</g>`)
        .join('')}</g>` +
      (tall ? `<ellipse cx="${tx}" cy="${at.table[1]}" rx="76" ry="10" style="fill:var(--st)"/>` : '') +
      you(...at.you) +
      `<g transform="translate(${tx} ${ty})"><path d="M-46 0L-54 62M46 0L54 62" stroke="#6b2a1a" stroke-width="7" stroke-linecap="round"/><path d="M-50-13H50L64 5H-64z" fill="#a5623f"/><path d="M-64 5H64v7H-64z" fill="#6b2a1a"/></g>` +
      `<g transform="translate(${tx} ${ty - 4}) scale(${flat})"><g class="d-paper">${paper(band)}</g></g>` +
      `<g transform="translate(${at.disc[0]} ${at.disc[1] + 45 * at.size})"><g class="d-plate"><rect class="d-frame" height="34" y="-17" rx="7" fill="${BUTTER}"/><text text-anchor="middle" font-size="22" fill="${PLUM}"></text></g></g>` +
      // the ring as home draws it, one wedge a lesson, and over it the whole record
      `<g transform="translate(${at.disc}) scale(${at.size})"><g class="d-disc"><g class="d-ring" opacity="0">${record(Array(lessons).fill(1), 0, 'var(--st)')}</g><g class="d-gold">${record([], 1, 'var(--st)')}</g><circle class="d-close" r="36.500" fill="none" stroke="${IVORY}" stroke-width="5" pathLength="100" stroke-dasharray="100 100" transform="rotate(-90)" opacity="0"/></g></g></g>`,
    {more: tall ? room(band) : more},
  );

  return {
    html,
    length: 8000,
    last: 6500,
    // the player typed the name: it is set as text, never as markup, and made smaller until it fits its plate
    ready(box) {
      const text = box.querySelector('.d-plate text'),
        frame = box.querySelector('.d-frame');
      text.textContent = name;
      const long = text.getComputedTextLength(),
        size = Math.min(1, at.wide / (long || 1));
      text.setAttribute('font-size', 22 * size);
      text.setAttribute('y', 8 * size);
      frame.setAttribute('width', long * size + 26);
      frame.setAttribute('x', -(long * size + 26) / 2);
    },
    act({all, move, cue}) {
      LEFT_TO_RIGHT.filter(i => band.includes(i)).forEach((i, k, all) =>
        nod(move, `.d-m${i}`, MEMBERS[i].neck, 300 + k * Math.min(420, 1260 / all.length)),
      );
      nod(move, '.s-you', [0, 134], 1500);

      // The paper comes in upright and large to be signed, then lies down on the table.
      const big = (dx = 0) => ({
        transform: `translate(${(at.big[0] - tx + dx) / flat[0]}px,${(at.big[1] - ty + 4) / flat[1]}px) scale(${1 / flat[0]},${1 / flat[1]})`,
      });
      move(
        '.d-paper',
        0,
        4500,
        [
          {...big(900), offset: 0},
          {...big(900), offset: 0.444, easing: 'ease-out'},
          {...big(), offset: 0.533},
          {...big(), offset: 0.9, easing: 'ease-in-out'},
          {transform: 'none', offset: 1},
        ],
        {easing: 'linear'},
      );
      const stamps = all('.d-stamp');
      stamps.forEach((el, k) => {
        const t = 2550 + k * (1150 / Math.max(1, stamps.length - 1));
        move(
          el,
          t,
          180,
          [
            {opacity: 0, transform: 'scale(2.6)'},
            {opacity: 1, transform: 'none'},
          ],
          {easing: 'ease-in'},
        );
        cue(stamp(Math.max(0, 4 - stamps.length) + k), t + 180);
      });
      cue(tap, 4500);

      cue(switchOn, 4700);
      cue(held, 4800);
      cue(held, 5600);
      move('.d-red', 4700, 700, [
        {opacity: 0},
        {opacity: 1, offset: 0.15},
        {opacity: 0.45, offset: 0.35},
        {opacity: 1},
      ]);

      // the ring stands before the band, its last gap closes, and it spins up onto the wall as gold
      for (let k = 0; k < 8; k++) cue(swell(k), 6550 + k * 90);
      const here = `translate(${(at.big[0] - at.disc[0]) / at.size}px,${(at.big[1] - at.disc[1]) / at.size}px)`;
      move(
        '.d-disc',
        0,
        7550,
        [
          {opacity: 0, transform: `${here} scale(.5)`, offset: 0},
          {opacity: 0, transform: `${here} scale(.5)`, offset: 6500 / 7550},
          {opacity: 1, transform: `${here} scale(1.35)`, offset: 6650 / 7550},
          {opacity: 1, transform: `${here} scale(1.35)`, offset: 7020 / 7550, easing: 'ease-in-out'},
          {opacity: 1, transform: 'none', offset: 1},
        ],
        {easing: 'linear'},
      );
      move('.d-ring', 0, 7060, [{opacity: 1}, {opacity: 1}]);
      move('.d-close', 0, 7060, [{opacity: 1}, {opacity: 1}]);
      move('.d-close', 6600, 420, [{strokeDashoffset: 100 / lessons}, {strokeDashoffset: 0}], {easing: 'ease-in'});
      move('.d-gold', 0, 7000, [{opacity: 0}, {opacity: 0}]);
      move('.d-gold', 7020, 700, [{transform: 'rotate(-720deg)'}, {transform: 'none'}], {
        easing: 'ease-out',
        fill: 'none',
      });
      cue(chord('C', band), 7550);
      move('.d-plate', 7500, 350, [
        {opacity: 0, transform: 'scale(.4)'},
        {opacity: 1, transform: 'scale(1.12)', offset: 0.7},
        {opacity: 1, transform: 'none'},
      ]);
    },
  };
}
