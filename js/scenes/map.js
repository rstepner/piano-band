// The map of the big road, for the scenes in which the van drives: arriving at a new place (venue.js), and where the dream puts you (placed.js).

import {esc, ic, placePic} from '../draw/art.js';
import {HALL, VENUE} from '../content/venues.js';
import {placeFile} from '../draw/places.js';
import {bandName, wide} from '../screens/bandname.js';
import {win} from '../screens/edges.js';

const VAN = 4; // the place that is the van itself: its sign is not there where the van starts and where it stops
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

// A board with the name of your band, its middle at x y. Nothing without a name. A long name has smaller letters
function board(x, y) {
  const name = bandName();
  if (!name) return '';
  const size = Math.min(14, 150 / wide(name)),
    w = wide(name) * size + 16;
  return `<g transform="translate(${x} ${y})"><rect x="${(-w / 2).toFixed(1)}" y="-10" width="${w.toFixed(1)}" height="20" rx="5" fill="#fff6ea" stroke="#35102e" stroke-width="2.500"/><text y="${(size * 0.35).toFixed(1)}" font-size="${size.toFixed(1)}" font-weight="800" text-anchor="middle" fill="#35102e">${esc(name)}</text></g>`;
}

// The road as it is when the van has come from one place to the other. ticks(v): is there a tick at place v?
// size: of the map. f(s): the point of the road at s. van(s, up): the van there, so far over the road, looking where it goes. sign(s, up): the board on its roof, which never turns round, as it has to be read. html: the picture
// .v-new is the part that the van drives, and .v-van the van, and .v-name its board.
export function roadMap({from, to, ticks}) {
  const {size, at} = maps[win.up ? 'up' : 'side'],
    {f, line} = way(at),
    [w, h] = size;
  const card = v => {
    const big = v === HALL ? 1.25 : 1;
    if (v === VAN)
      return `<g class="v-sign" transform="translate(${at[v]}) scale(1.150)">${v === to || v === from ? '' : placePic(v)}</g>`;
    return (
      `<g class="${v === HALL ? 'v-hall' : ''}"><g transform="translate(${at[v]}) rotate(${[-3, 2, -2, 2, 0, -2, 2, -3, 2][v]}) scale(${big})"><svg x="-78" y="-49" width="156" height="98" viewBox="0 0 156 98"><clipPath id="v${v}"><rect width="156" height="98" rx="13"/></clipPath><image clip-path="url(#v${v})" href="${placeFile(v)}" width="156" height="98" preserveAspectRatio="xMidYMid slice"/></svg><rect x="-78" y="-49" width="156" height="98" rx="13" fill="none" stroke="#35102e" stroke-width="4"/></g></g>` +
      (ticks(v)
        ? `<g class="v-tick" transform="translate(${at[v][0] + 66 * big} ${at[v][1] + 42 * big})"><circle r="16"/><svg x="-10" y="-10" width="20" height="20" viewBox="0 0 24 24">${ic('ok')}</svg></g>`
        : '') +
      (v === HALL ? board(at[v][0], at[v][1] - 49 * big) : '')
    );
  };
  const hills = win.up
    ? '<path d="M-900 260Q100 190 250 240T1400 200V2000H-900z" fill="#e3b777"/><path d="M-900 560Q90 480 260 540T1400 500V2000H-900z" fill="#d49a55"/>'
    : '<path d="M-900 90Q240 30 470 80T1900 60V2000H-900z" fill="#e3b777"/><path d="M-900 250Q260 190 500 240T1900 220V2000H-900z" fill="#d49a55"/>';
  const sign = (s, up = 0) => {
    const [x, y] = f(s);
    return `translate(${x.toFixed(1)}px,${(y - up).toFixed(1)}px)`;
  };
  const van = (s, up) => {
    const back = f(Math.min(HALL, s + 0.02))[0] < f(s)[0] - 0.2;
    return `${sign(s, up)} scaleX(${back ? -1 : 1})`;
  };
  const html =
    `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${hills}<g class="v-road"><path class="rim" d="${line(0, HALL)}"/><path class="to-come" d="${line(0, HALL)}"/><path class="been" d="${line(0, from)}"/><path class="been v-new" pathLength="1" stroke-dasharray="1 2" d="${line(from, to)}"/></g>` +
    VENUE.map((_, v) => v)
      .reverse()
      .map(card)
      .join('') +
    `<g class="v-van" style="transform:${van(to)}"><g transform="translate(0 -34) scale(.9)">${placePic(VAN)}</g></g><g class="v-name" style="transform:${sign(to)}">${board(0, -62)}</g></svg>`;
  return {size, f, van, sign, html};
}

// Close to a point of the road, as a frame of a move of the picture in box: close(s, z), z times as large with the point at s in the middle
export function closeTo(box, {size: [w, h], f}) {
  const [W, H] = [box.clientWidth, box.clientHeight],
    k = Math.min(W / w, H / h);
  return (s, z) => {
    const [x, y] = f(s);
    return {
      transform: `translate(${W / 2 - z * ((W - w * k) / 2 + x * k)}px,${H / 2 - z * ((H - h * k) / 2 + y * k)}px) scale(${z})`,
      transformOrigin: '0 0',
    };
  };
}
