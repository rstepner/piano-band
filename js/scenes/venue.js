// Arriving at a new venue, 7 seconds. The whole way is in sight, with the hall at its end. The van drives one stop on,
// that place grows over everything, its lights come on, and its guests are there.

import {ic, placePic} from '../draw/art.js';
import {byId} from '../content/pieces.js';
import {HALL, VENUE} from '../content/venues.js';
import {placeFile} from '../draw/places.js';
import {win} from '../screens/edges.js';
import {FADE_IN, together, whole} from './set.js';
import {chord, note, sweep, switchOn, wheels} from './sounds.js';

const VAN = 4; // the place that is the van itself
// where the places stand on the map, and its size
const maps = {
  side: {
    size: [932, 430],
    at: [
      [140, 84],
      [320, 74],
      [500, 84],
      [680, 74],
      [840, 190],
      [690, 340],
      [500, 332],
      [310, 342],
      [120, 316],
    ],
  },
  up: {
    size: [430, 760],
    at: [
      [110, 700],
      [310, 640],
      [115, 560],
      [312, 490],
      [130, 408],
      [310, 330],
      [115, 262],
      [312, 186],
      [130, 90],
    ],
  },
};
// a smooth way through the places. s counts them: 0 is the garage, and the last one is the hall
function way(at) {
  const p = k => at[Math.max(0, Math.min(at.length - 1, k))],
    f = s => {
      const k = Math.min(at.length - 2, Math.floor(s)),
        t = s - k,
        [a, b, c, d] = [p(k - 1), p(k), p(k + 1), p(k + 2)];
      return [0, 1].map(
        i =>
          0.5 *
          (2 * b[i] +
            (c[i] - a[i]) * t +
            (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t +
            (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t),
      );
    };
  const line = (a, b) => {
    let d = '';
    for (let s = a; s <= b + 1e-6; s += 0.05)
      d += `${d ? 'L' : 'M'}${f(Math.min(s, b))
        .map(x => x.toFixed(1))
        .join(' ')}`;
    return d;
  };
  return {f, line};
}

// to: the place. band: who is in
export function venue({to, band}) {
  const from = to - 1,
    {size, at} = maps[win.up ? 'up' : 'side'],
    {f, line} = way(at),
    [w, h] = size;
  const card = v => {
    const big = v === HALL ? 1.25 : 1;
    if (v === VAN)
      return `<g transform="translate(${at[v]}) scale(1.150)">${v === to || v === from ? '' : placePic(v)}</g>`;
    return (
      `<g class="${v === HALL ? 'v-hall' : ''}"><g transform="translate(${at[v]}) rotate(${[-3, 2, -2, 2, 0, -2, 2, -3, 2][v]}) scale(${big})"><svg x="-78" y="-49" width="156" height="98" viewBox="0 0 156 98"><clipPath id="v${v}"><rect width="156" height="98" rx="13"/></clipPath><image clip-path="url(#v${v})" href="${placeFile(v)}" width="156" height="98" preserveAspectRatio="xMidYMid slice"/></svg><rect x="-78" y="-49" width="156" height="98" rx="13" fill="none" stroke="#35102e" stroke-width="4"/></g></g>` +
      (v <= from
        ? `<g class="v-tick" transform="translate(${at[v][0] + 66 * big} ${at[v][1] + 42 * big})"><circle r="16"/><svg x="-10" y="-10" width="20" height="20" viewBox="0 0 24 24">${ic('ok')}</svg></g>`
        : '')
    );
  };
  const hills = win.up
    ? '<path d="M-900 260Q100 190 250 240T1400 200V2000H-900z" fill="#e3b777"/><path d="M-900 560Q90 480 260 540T1400 500V2000H-900z" fill="#d49a55"/>'
    : '<path d="M-900 90Q240 30 470 80T1900 60V2000H-900z" fill="#e3b777"/><path d="M-900 250Q260 190 500 240T1900 220V2000H-900z" fill="#d49a55"/>';
  const html =
    whole(to, band.length, {
      crowd: true,
      extra: '<path class="v-night" opacity="0" d="M-4000-4000h9000v9000h-9000z" fill="#2b0c22"/>',
    }) +
    `<div class="v-map"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${hills}<g class="v-road"><path class="rim" d="${line(0, HALL)}"/><path class="to-come" d="${line(0, HALL)}"/><path class="been" d="${line(0, from)}"/><path class="been v-new" pathLength="1" stroke-dasharray="1 2" d="${line(from, to)}"/></g>` +
    VENUE.map((_, v) => v)
      .reverse()
      .map(card)
      .join('') +
    `<g class="v-van"><g transform="translate(0 -34) scale(.9)">${placePic(VAN)}</g></g></svg></div>`;

  return {
    html,
    length: 7000,
    last: 5000,
    act({all, move, cue}) {
      const [map] = all('.v-map'),
        pic = map.firstChild,
        k = Math.min(map.clientWidth / w, map.clientHeight / h),
        point = s => {
          const [x, y] = f(s);
          return [(map.clientWidth - w * k) / 2 + x * k, (map.clientHeight - h * k) / 2 + y * k];
        },
        near = point(from + 0.4),
        there = point(to);
      move(map, 0, 3850, [{visibility: 'visible'}, {visibility: 'visible'}]);
      // near the old place first, then the whole way
      move(pic, 0, 1100, [
        {
          transform: `translate(${map.clientWidth / 2 - 2.3 * near[0]}px,${map.clientHeight / 2 - 2.3 * near[1]}px) scale(2.3)`,
          transformOrigin: '0 0',
        },
        {transform: 'none', transformOrigin: '0 0'},
      ]);
      cue(note(72, 0.16), 1050);
      cue(note(79, 0.16), 1200);
      move('.v-hall', 1000, 500, [{transform: 'none'}, {transform: 'scale(1.150)'}, {transform: 'none'}]);

      // the van looks where it goes, and the road behind it takes its colour
      const steps = 30;
      move(
        '.v-van',
        1400,
        1500,
        Array.from({length: steps + 1}, (_, i) => {
          const s = from + i / steps,
            [x, y] = f(s),
            back = f(Math.min(HALL, s + 0.02))[0] < x - 0.2;
          return {transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scaleX(${back ? -1 : 1})`};
        }),
        {fill: 'both'},
      );
      move('.v-new', 1400, 1500, [{strokeDashoffset: 1}, {strokeDashoffset: 0}]);
      for (let i = 0; i < 6; i++) cue(wheels, 1400 + i * 250);

      // the place grows until it is all there is
      cue(sweep, 3000);
      const far = 7;
      move(
        pic,
        3000,
        850,
        [
          {transform: 'none', transformOrigin: '0 0'},
          {
            transform: `translate(${map.clientWidth / 2 - far * there[0]}px,${map.clientHeight / 2 - far * there[1]}px) scale(${far})`,
            transformOrigin: '0 0',
          },
        ],
        {easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'both'},
      );
      move(map, 3500, 350, [{opacity: 1}, {opacity: 0}]);

      // it is dark there, and the lights come on one by one
      const on = [5000, 5300, 5600, 5900];
      on.forEach(t => cue(switchOn, t));
      const frames = [0.8, 0.55, 0.3, 0.12, 0];
      move(
        '.v-night',
        0,
        5950,
        [
          {opacity: 0.8, offset: 0},
          ...on.flatMap((t, i) => [
            {opacity: frames[i], offset: t / 5950},
            {opacity: frames[i + 1], offset: (t + 50) / 5950},
          ]),
        ],
        {easing: 'linear'},
      );
      move('.crowd', 5950, 300, FADE_IN);
      cue(chord(byId(VENUE[to].gig[0]).h[0], band), 6400);
      together(move, band, 6400);
    },
  };
}
