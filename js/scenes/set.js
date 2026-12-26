// What the scenes are built from, beside the people and the places in js/draw: walls, lights, and the small moves the band makes in more than one scene.
// Units are those of the stage: feet at y 254, the sun round x 195.

import {$} from '../state.js';
import {ic} from '../draw/art.js';
import {MEMBERS, SINGER, YOU} from '../draw/people.js';

// Upright and in a window that is not wide, a picture is stacked in height. In any other it is spread in width.
export const upright = () => innerWidth < innerHeight * 1.4;
const WIDE = '-319 -74 866 360',
  TALL = '-48 -290 480 700';
// A drawing that fills the screen. view is what is always in sight; the drawing runs on past it to every edge.
export const picture = (view, art, align = 'xMidYMid', cls = '') =>
  `<svg class="${cls}" viewBox="${view}" preserveAspectRatio="${align} meet" aria-hidden="true">${art}</svg>`;
// low: more of the floor is in sight, for what is written on it. more: so much more of the right, see room()
export const stagePicture = (tall, art, {low, more = 0} = {}) => {
  const [x, y, w, h] = (tall ? TALL : low ? '-319 -46 866 360' : WIDE).split(' ');
  return picture([x, y, +w + more, h].join(' '), art, tall ? 'xMidYMid' : 'xMidYMax');
};
// the singer stands at the right end, past what is in sight without one
export const room = band => (band.includes(SINGER) ? 75 : 0);

export const wash = (fill = 'var(--st)') => `<path d="M-3000-3000h6400v6000h-6400z" style="fill:${fill}"/>`;
export const floor = (fill = 'var(--fl)', edge) =>
  `<path d="M-3000 252h6400v3000h-6400z" style="fill:${fill}"/>` +
  (edge ? `<path d="M-3000 252h6400v6h-6400z" fill="${edge}"/>` : '');
// a cone of light from far above that lands on the floor at x, y, with its round there
export const beam = (x, y, half, light, fill = '#ffd05a') =>
  `<path d="M${x - 22}-900H${x + 22}L${x + half} ${y}H${x - half}z" fill="${fill}" opacity="${light}"/>` +
  `<ellipse cx="${x}" cy="${y}" rx="${half}" ry="${half / 8}" fill="${fill}" opacity="${light}"/>`;
export const lamp = (x, y) => beam(x, y, 92, 0.22);

// The colours of a venue, as style.css has them for the stage: put them on a group, and its walls, sun, rays, floor and shadows take them.
export function colours(v) {
  const stage = $('stage'),
    was = stage.dataset.place;
  stage.dataset.place = v;
  const css = getComputedStyle(stage),
    all = [...['--st', '--ray', '--sun', '--sun2', '--fl', '--out', '--ps'].map(k => [k, k]), ['--sil', '--out']]
      .map(([name, k]) => `${name}:${css.getPropertyValue(k).trim()}`)
      .join(';');
  if (was === undefined) delete stage.dataset.place;
  else stage.dataset.place = was;
  return `class="at" style="${all}"`;
}

// the sign of member i on its round, r wide each way. Inside a drawing an icon needs its size as attributes.
export const sign = (i, r) =>
  `<circle r="${r}" fill="#ffd05a"/><g transform="scale(${r / 18}) translate(-12 -12)" color="#35102e">${ic(MEMBERS[i].icon).replace('<svg', '$& width="24" height="24"')}</g>`;

// you at your keyboard, feet at x, y. The two hands stand ready over the keys that light when they come down.
export const you = (x, y, cls = '') =>
  `<g transform="translate(${x} ${y - 254})"><g class="s-you ${cls}">${YOU.replace('class="b-keyL" x="-71"', 'class="b-keyL" x="-57"').replace('class="b-keyR" x="-71"', 'class="b-keyR" x="41"')}</g></g>`;

// ---------- moves ----------
export const FADE_IN = [{opacity: 0}, {opacity: 1}],
  FADE_OUT = [{opacity: 1}, {opacity: 0}],
  HOP = [{transform: 'none'}, {transform: 'translateY(-6px)'}, {transform: 'none'}];
// a turn round a point, written so that it needs no transform-origin
export const turn = (deg, x, y) => ({
  transform: `translate(${x}px,${y}px) rotate(${deg}deg) translate(${-x}px,${-y}px)`,
});
// a nod: the head goes forward and comes back. neck: where it turns
export const nod = (move, who, neck, at) =>
  move(`${who} .b-head`, at, 460, [
    {transform: 'none'},
    {transform: `translate(0,7px) ${turn(5, ...neck).transform}`},
    {transform: 'none'},
  ]);
// the singer sings from at, for so many ms
export const sing = (move, who, at, ms) => {
  for (const [part, visibility] of [
    ['open', 'visible'],
    ['shut', 'hidden'],
  ])
    move(`${who} .b-${part}`, at, ms, [{visibility}, {visibility}], {fill: 'none'});
};
// the drummer: which arm, which way is up, the shoulder
export const ARMS = [
  ['L', 1, 172, 156],
  ['R', -1, 218, 156],
];
// your hands come down on the keys, one of them or both
export const strike = (move, at, sides = 'LR', ms = 420) => {
  for (const s of sides) {
    move(
      `.s-you .b-hand${s}`,
      at,
      ms,
      [
        {transform: 'none'},
        {transform: 'translateY(8px)', offset: 0.15},
        {transform: 'translateY(8px)', offset: 0.7},
        {transform: 'none'},
      ],
      {fill: 'none'},
    );
    move(`.s-you .b-key${s}`, at + ms * 0.12, ms * 0.6, [{visibility: 'visible'}, {visibility: 'visible'}], {
      fill: 'none',
    });
  }
};
