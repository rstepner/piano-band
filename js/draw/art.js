// Pictures as strings: icons, the signs of the places, marks on the road, the keyboard.

import {ON_BLACK} from './fingering.js';
import {GLYPH} from './glyphs.js';
import {scene} from './places.js';

const PLUM = '#35102e',
  CREAM = '#fff6ea';

// keyboard picture: where a note is after three wrong tries, and where the hand starts a scale
// want: the keys to press now. lab: finger numbers to print on keys, by MIDI note. Teal is where you are: strong for the first, light for the others.
// Middle C has its name on it, under its finger number. from, to: two white keys, when only these and the ones between them are to be seen.
export function keysSvg(want, lab = {}, [from, to] = []) {
  const all = [...want, ...Object.keys(lab).map(Number), ...(from ? [from, to] : [])],
    oct = m => Math.floor(m / 12) - 1,
    o0 = Math.min(3, oct(Math.min(...all))),
    o1 = Math.max(4, oct(Math.max(...all)));
  const W = 14,
    H = 60,
    lit = m => (want.includes(m) ? '#3fb0a2' : lab[m] ? '#bfe3dc' : ''),
    num = (m, x, y, c) =>
      lab[m]
        ? `<text x="${x}" y="${y}" text-anchor="middle" font-size="10" font-weight="800" fill="${c}">${lab[m]}</text>`
        : '';
  let white = '',
    black = '',
    left = 0,
    right,
    i = 0;
  for (let o = o0; o <= o1; o++)
    for (const k of [0, 2, 4, 5, 7, 9, 11]) {
      const m = 12 * (o + 1) + k,
        x = i++ * W;
      if (m < from || m > to) continue;
      if (m === from) left = x;
      if (m === to) right = x + W;
      white +=
        `<rect data-m="${m}" x="${x}" width="${W}" height="${H}" fill="${lit(m) || '#fff6ea'}" stroke="#35102e"/>` +
        num(m, x + W / 2, H - 14, '#35102e');
      if (m === 60)
        white += `<text x="${x + W / 2}" y="${H - 4}" text-anchor="middle" font-size="9" font-weight="800" fill="#35102e">C</text>`;
      if (k !== 4 && k !== 11)
        black +=
          `<rect data-m="${m + 1}" x="${x + W - 4.5}" width="9" height="${H * 0.62}" rx="1.5" fill="${ON_BLACK[lit(m + 1)] || '#35102e'}" stroke="#35102e"/>` +
          num(m + 1, x + W, H * 0.62 - 5, '#35102e');
    }
  return `<svg viewBox="${left - 4} -4 ${(right ?? i * W) - left + 8} ${H + 8}">${white + black}</svg>`;
}

// How to sit, from the side: the bench is so high that the lower arm is level with the keys, the hand is round and the back straight.
export const sitSvg = () =>
  `<svg viewBox="0 0 320 200"><g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 190H300" stroke="${CREAM}" stroke-width="3"/>
    <path d="M66 138H142M76 138V188M132 138V188" stroke="#e3d2c6" stroke-width="8"/>
    <path d="M196 104H292V60H262V104M206 108V188M284 108V188" fill="#e3d2c6" stroke="#e3d2c6" stroke-width="6"/>
    <path d="M200 98H258" stroke="${CREAM}" stroke-width="7"/>
    <path d="M108 128H166L172 180H188" stroke="#12857b" stroke-width="20"/>
    <path d="M106 126V66" stroke="#d9482b" stroke-width="28"/>
    <path d="M106 66L112 92" stroke="#ffd05a" stroke-width="13"/>
    <path d="M112 92H190" stroke="#f3c9a5" stroke-width="12"/>
    <path d="M190 90Q206 78 214 94" stroke="#f3c9a5" stroke-width="9"/>
    <path d="M128 92H252" stroke="${PLUM}" stroke-width="2.5" stroke-dasharray="6 6"/>
  </g><circle cx="108" cy="32" r="19" fill="#f3c9a5"/><path d="M89 32A19 19 0 0 1 127 26Q112 30 100 26Q96 40 89 32Z" fill="${PLUM}"/></svg>`;

// The foot on the right pedal, from the side: the heel stays on the floor, and only the toes go up and down with the pedal. The right one of the three is nearest, and lit.
export const footSvg = down =>
  `<svg viewBox="0 0 320 200"><g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 174H300" stroke="${CREAM}" stroke-width="3"/>
    <path d="M250 24H296V170H250Z" fill="#e3d2c6" stroke="#e3d2c6" stroke-width="6"/>
    <path d="M252 84L192 80M252 110L170 105" stroke="${CREAM}" stroke-width="11"/>
    <path d="M252 136L146 ${down ? 156 : 124}" stroke="#3fb0a2" stroke-width="12"/>
    <path d="M${down ? 60 : 50} 119L70 -10" stroke="#12857b" stroke-width="32"/>
    <g transform="rotate(${down ? -12 : -24} 62 168)"><path d="M54 164V118H88Q96 136 128 140Q176 144 178 164Z" fill="#d9482b" stroke="#d9482b" stroke-width="4"/><path d="M54 167H178" stroke="${CREAM}" stroke-width="6"/></g>
    <path d="${down ? 'M132 30V66M120 54L132 66L144 54' : 'M132 66V30M120 42L132 30L144 42'}" stroke="${CREAM}" stroke-width="6"/>
  </g></svg>`;

// The band at place v in a picture of so many by so many pixels: the band cheers when up.
export const tableau = (v, [w, h], n, how) => scene(v, w / h, n, how);
// fetch the pictures of a drawing that comes up soon
export const fetchArt = art => {
  for (const [, file] of art.matchAll(/href="([^"]*)"/g)) new Image().src = file;
};

const HAND =
  '<rect x="7" y="11.500" width="13" height="10.500" rx="4.500"/><path class="l" d="M8.700 13V6.500M12 12V3.500M15.300 12V4.500M18.500 13V7.500M8.500 18.500L4 13.500"/>';
const FLIP = `<g transform="matrix(-1 0 0 1 24 0)">${HAND}</g>`;
const note = x => `<ellipse cx="${x}" cy="16" rx="3" ry="2.300"/><path class="l" d="M${x + 2} 16V7"/>`;
// icons, 24 by 24. Class l: a line, not a filled shape.
const IC = {
  play: '<path d="M7 4l13 8-13 8z"/>',
  seek: '<path class="l" d="M12 3a9 9 0 1 0 9 9"/>',
  bpm: '<path class="l" d="M8.500 3h7L19 21H5zM6.300 15.500h11.400M12 15.500L17.500 6"/>',
  even: '<path class="l" d="M3 7v10M9 7v10M15 7v10M21 7v10"/>',
  ok: '<path class="l" d="M4 13l5 5L20 6"/>',
  long: '<ellipse class="l" cx="6" cy="17" rx="3.700" ry="2.800"/><path class="l" d="M9.700 17V4M14 17h8"/>',
  aim: '<circle class="l" cx="12" cy="12" r="9"/><circle class="l" cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r="1.500"/>',
  lap: '<path class="l" d="M4 11V9q0-3 3-3h12M16 2.500L19.500 6 16 9.500M20 13v2q0 3-3 3H5M8 14.500L4.500 18 8 21.500"/>',
  chords:
    '<ellipse cx="9" cy="19" rx="4.200" ry="2.900"/><ellipse cx="9" cy="13.500" rx="4.200" ry="2.900"/><ellipse cx="9" cy="8" rx="4.200" ry="2.900"/><path class="l" d="M13.200 19V2"/>',
  scales:
    '<ellipse cx="4" cy="19" rx="3" ry="2.300"/><ellipse cx="9.500" cy="14.500" rx="3" ry="2.300"/><ellipse cx="15" cy="10" rx="3" ry="2.300"/><ellipse cx="20.500" cy="5.500" rx="3" ry="2.300"/>',
  tune: '<path class="l" d="M9 18V5.500L20 3v13"/><ellipse cx="6" cy="18" rx="3.500" ry="2.700"/><ellipse cx="17" cy="16" rx="3.500" ry="2.700"/>',
  read: '<path class="l" d="M1.500 12q10.500-14 21 0q-10.500 14-21 0z"/><circle cx="12" cy="12" r="3.500"/>',
  chase: '<path class="l" d="M9 3L2.500 21M15 3l6.500 18M12 3.500v2.500M12 10.500v3M12 18v3"/>',
  ear: '<path class="l" d="M6 9.500a6.300 6.300 0 0 1 12.600 0c0 4.300-4.300 5-4.300 9a3.500 3.500 0 0 1-6.600 1.600M9.600 9.700a2.700 2.700 0 0 1 5.400 0c0 2-2.400 2.300-2.400 4.300"/>',
  shade: '<path class="l" d="M10.500 5.500L1.500 12l9 6.500M13.500 5.500l9 6.500-9 6.500"/>',
  over: '<ellipse cx="12" cy="7.500" rx="8" ry="5.500"/><ellipse class="l" cx="12" cy="19" rx="4" ry="2.600"/>',
  ped: `<path transform="translate(.8 18) scale(2.7)" d="${GLYPH.ped}"/>`,
  chart:
    '<path class="l" d="M15.500 4.500a4.500 4.500 0 1 0 0 6"/><ellipse cx="5" cy="18.500" rx="3" ry="2.300"/><ellipse cx="12" cy="18.500" rx="3" ry="2.300"/><ellipse cx="19" cy="18.500" rx="3" ry="2.300"/>',
  idea: '<path class="l" d="M9 18q0-3-1.500-4.500a6.500 6.500 0 1 1 9 0Q15 15 15 18zM10 21.500h4"/>',
  more: '<path class="l" d="M5 9l7 7 7-7"/>',
  back: '<path class="l" d="M15 4l-8 8 8 8"/>',
  next: '<path class="l" d="M4 12h15M13 6l6 6-6 6"/>',
  lock: '<path d="M5 10.500h14V21H5z"/><path class="l" d="M8 10V7.500a4 4 0 0 1 8 0V10"/>',
  settings:
    '<path class="l" d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle class="l" cx="15" cy="7" r="2.800"/><circle class="l" cx="9" cy="17" r="2.800"/>',
  page: '<path class="l" d="M4 3h16v18H4z"/><ellipse cx="10" cy="16" rx="2.800" ry="2.200"/><path class="l" d="M12.500 16V7"/>',
  piano:
    '<path class="l" d="M2 5h20v14H2zM7.500 13v6M12 13v6M16.500 13v6"/><path d="M6 5h3v8H6zM10.500 5h3v8h-3zM15 5h3v8h-3z"/>',
  book: '<path class="l" d="M5 3h14v18H7q-2 0-2-2zM5 18q0-2 2-2h12M9 7h6"/>',
  sun: '<circle cx="12" cy="12" r="5"/><path class="l" d="M12 1.500v2M12 20.500v2M1.500 12h2M20.500 12h2M4.600 4.600l1.400 1.400M18 18l1.400 1.400M4.600 19.400l1.400-1.400M18 6l1.400-1.400"/>',
  moon: '<path d="M14 3a9 9 0 1 0 7 13A8 8 0 0 1 14 3z"/>',
  hail: '<path d="M6 13a4.500 4.500 0 0 1 .5-9 6 6 0 0 1 11 1.500 3.800 3.800 0 0 1 0 7.500z"/><circle cx="7" cy="17" r="1.700"/><circle cx="12" cy="20.500" r="1.700"/><circle cx="17" cy="17" r="1.700"/>',
  wind: '<path class="l" d="M2 9h11.500a3 3 0 1 0-3-3M2 13.500h16.500a3 3 0 1 1-3 3M2 18h8"/>',
  snow: '<path class="l" d="M12 2v20M3.300 7l17.400 10M3.300 17L20.700 7M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500"/>',
  rain: '<path d="M6 13a4.500 4.500 0 0 1 .5-9 6 6 0 0 1 11 1.500 3.800 3.800 0 0 1 0 7.500z"/><path class="l" d="M8 16l-1.500 5M13 16l-1.500 5M18 16l-1.500 5"/>',
  pen: '<path class="l" d="M4 20l1.200-5L16 4.200l3.800 3.800L9 18.800zM13.500 6.700l3.800 3.800"/>',
  rec: '<circle cx="12" cy="12" r="8.500"/>',
  again: '<path class="l" d="M5 5v5.500h5.500M5.500 10.500a7.500 7.500 0 1 1-1 5"/>',
  close: '<path class="l" d="M5 5l14 14M19 5L5 19"/>',
  hear: '<path d="M2 9v6h4l6 5V4L6 9z"/><path class="l" d="M15.500 9q2.500 3 0 6M18.500 6q5 6 0 12"/>',
  drum: '<path class="l" d="M3.500 11v7c0 4 17 4 17 0v-7M8 2.500l5 7M20 3l-6 6.500"/><ellipse class="l" cx="12" cy="11" rx="8.500" ry="3"/>',
  coin: '<circle class="l" cx="12" cy="12" r="10"/><rect x="10" y="6.500" width="4" height="11" rx="1.500"/>',
  shirt: '<path class="l" d="M8.500 3L2 7l2.500 4.500L7 10.500V21h10V10.500l2.500 1L22 7l-6.500-4q-3.500 3.500-7 0z"/>',
  gear: '<path class="l" d="M2.500 8h19v12h-19zM8.500 8V4h7v4M2.500 13.500h19M12 12v3.500"/>',
  shop: '<path class="l" d="M4 8.500h16L21 21H3zM8 11V7a4 4 0 0 1 8 0v4"/>',
  // the sounds of the shop: a wire brush, a double bass, a crash cymbal, a trumpet
  brushes:
    '<path class="l" d="M3 21.500l6.500-7M9.500 14.500L12 3M9.500 14.500l7-9.500M9.500 14.500l10-5.500M9.500 14.500L21 13"/>',
  walk: '<path class="l" d="M12 1.500v9M9.500 3h5M12 9.500c-3 0-4 1.300-4 2.800s1 1.700 1 2.700-2.500 1.700-2.500 4 2.500 3.500 5.500 3.500 5.500-1.200 5.500-3.500-2.500-3-2.500-4 1-1.200 1-2.700-1-2.800-4-2.800z"/>',
  ending:
    '<path class="l" d="M3 11.500L21 7.500M12 9.500v12M8 22h8M4.500 4l2 2.500M11.500 1.500v3.500M18 1.500l-1 2.500"/>',
  horns:
    '<path class="l" d="M2 12h12q5 0 7.500-5v10q-2.500-5-7.500-5M6 12v3.500q0 2 2 2h4q2 0 2-2V12M7.500 8v4M10 8v4M12.500 8v4"/>',
  you: '<circle cx="12" cy="7" r="4.700"/><path d="M3 22q0-9 9-9t9 9z"/>',
  right: HAND,
  left: FLIP,
  hands: `${FLIP}<g transform="translate(24 0)">${HAND}</g>`,
  whole: note(7) + note(19) + note(31),
  missed: `<g opacity=".45">${note(5)}${note(33)}</g>${note(19)}`,
  less: '<path class="l" d="M5 12h14"/>',
  plus: '<path class="l" d="M5 12h14M12 5v14"/>',
  mic: '<rect x="9" y="2.500" width="6" height="11" rx="3"/><path class="l" d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7"/>',
  pause: '<rect x="5" y="4" width="5" height="16"/><rect x="14" y="4" width="5" height="16"/>',
  skip: '<path d="M3 4v16l12.500-8zM16.500 4H20v16h-3.500z"/>',
  home: '<path d="M12 2L1.500 11.500h3V21h5.500v-6h4v6h5.500v-9.500h3z"/>',
  road: '<path class="l" d="M5 19.500h9.500a3.700 3.700 0 0 0 0-7.400h-5a3.700 3.700 0 0 1 0-7.400H14"/><circle cx="5" cy="19.500" r="2.600"/><path d="M19 1.500l1.100 2.300 2.500.3-1.800 1.700.5 2.500-2.300-1.200-2.300 1.200.5-2.500-1.800-1.700 2.500-.3z"/>',
  leave: '<path class="l" d="M12 3H4v18h8M9 12h12M16.500 7.500L21 12l-4.500 4.500"/>',
};
const WIDE = {hands: 48, whole: 40, missed: 40};
export const ic = k => `<svg class="ic" viewBox="0 0 ${WIDE[k] || 24} 24" aria-hidden="true">${IC[k]}</svg>`;
export const KIC = {
  Scale: 'scales',
  Chords: 'chords',
  Read: 'read',
  Ear: 'ear',
  Fits: 'ear',
  Drill: 'lap',
  Tune: 'tune',
  Layer: 'tune',
  Jam: 'tune',
};

const SAND = '#e3d2c6';

const LINED = `stroke="${PLUM}" stroke-width="3" stroke-linejoin="round"`;
// The sign of each place on the road, about 76 by 70, drawn round its middle
const PLACE = [
  // garage
  `<path d="M-36-8L0-32 36-8V30H-36z" fill="#e0713c" ${LINED}/><path d="M-23 2H23V30H-23zM-23 11H23M-23 20H23" fill="${CREAM}" ${LINED}/>`,
  // openmic
  `<circle r="33" fill="#2b8f7f" ${LINED}/><rect x="-8" y="-24" width="16" height="27" rx="8" fill="${CREAM}" ${LINED}/><path d="M-14-5a14 14 0 0 0 28 0M0 9V22M-10 22H10" fill="none" stroke="${CREAM}" stroke-width="4" stroke-linecap="round"/>`,
  // bar
  `<path d="M-34-10V30H34V-10" fill="#2f4aa8" ${LINED}/><path d="M-32-28H32L38-8H-38z" fill="${CREAM}" ${LINED}/><path d="M-32-28h16l-4 20h-18zM0-28h16l4 20H0z" fill="#f2577f" ${LINED}/><path d="M10 4H25V30H10zM-26 4H0V20H-26z" fill="${CREAM}" ${LINED}/>`,
  // studio
  `<rect x="-34" y="-32" width="68" height="62" rx="8" fill="#5b6885" ${LINED}/><circle cy="-1" r="24" fill="${PLUM}"/><circle cy="-1" r="17" fill="none" stroke="${SAND}" stroke-width="1.500"/><circle cy="-1" r="9" fill="#f2577f"/><circle cy="-1" r="2.500" fill="${PLUM}"/>`,
  // van
  `<path d="M-38 20V-14q0-8 8-8H18q6 0 9 6l6 14q6 2 6 8V20z" fill="#f2577f" ${LINED}/><path d="M-32-14H-12V0H-32zM-7-14H12V0H-7zM17-14h4l6 14H17z" fill="${CREAM}" ${LINED}/><circle cx="-20" cy="21" r="9" fill="${CREAM}" ${LINED}/><circle cx="20" cy="21" r="9" fill="${CREAM}" ${LINED}/>`,
  // jazz
  `<path d="M-34 28V-4H-18V-22H3V-10H13V-32H30V2H36V28z" fill="#2f3f9e" ${LINED}/><path d="M-28 4h6v7h-6zM-28 16h6v7h-6zM-12-14h6v7h-6zM-3-2h6v7h-6zM-12 12h6v7h-6zM18-24h6v7h-6zM18-10h6v7h-6zM8 4h6v7h-6zM23 14h6v7h-6z" fill="${CREAM}"/>`,
  // pop
  `<path d="M-34 28V-2A34 30 0 0 1 34-2V28z" fill="#1f7fc0" ${LINED}/><path d="M-18-18L-26 18H-6zM18-18L26 18H6z" fill="${CREAM}"/><path d="M-34 18H34V28H-34z" fill="#f2577f" ${LINED}/>`,
  // classical
  `<circle r="33" fill="#8a2338" ${LINED}/><path d="M-6-14V14M0-14V16M6-14V14" stroke="${CREAM}" stroke-width="2.500"/><path d="M-8 17C-28 10-8-6-18-23M8 17C28 10 8-6 18-23M-16-14H16M-11 18H11" fill="none" stroke="${CREAM}" stroke-width="4.500" stroke-linecap="round"/>`,
  // hall
  `<path d="M-38 34V-4A38 34 0 0 1 38-4V34z" fill="${CREAM}" ${LINED}/><path d="M-28 24V-2A28 25 0 0 1 28-2V24z" fill="#9a2a3d" stroke="${PLUM}" stroke-width="2.500" stroke-linejoin="round"/><path d="M-14 12h22q8 0 8-6 0-5-8-6-6-1-8-6L-14 0zM-11 12v9M12 12v9" fill="${PLUM}" stroke="${PLUM}" stroke-width="2.500" stroke-linejoin="round"/><path d="M-10-2L10-14" stroke="${PLUM}" stroke-width="3"/><path d="M-43 34H43" stroke="${PLUM}" stroke-width="6" stroke-linecap="round"/>`,
];
export const placePic = v => PLACE[v];
// How far through something you are: a ring with a piece for each part of it, full once the part is done. The only sign for that, on the road and on the result.
// done: for each part, is it? fresh: the one that was done just now
export function ringPic(done, fresh = -1) {
  const n = done.length,
    gap = n > 1 ? 3 : 0, // all of it is 100 round
    piece = (cls, k, more) =>
      `<circle class="${cls}" r="50" pathLength="100" stroke-dasharray="${(100 / n - gap + more).toFixed(2)} 100" transform="rotate(${(((k * 100) / n + (gap - more) / 2) * 3.6 - 90).toFixed(1)})"/>`;
  return `<svg class="ring" viewBox="-60 -60 120 120" aria-hidden="true"><circle class="rim" r="58"/>${done
    .map((ok, k) => piece('under', k, n > 1 ? 1 : 0) + piece((ok ? 'on' : 'off') + (k === fresh ? ' fresh' : ''), k, 0))
    .join('')}</svg>`;
}
// a star with a sign on it. label: what it is, for a screen reader. won: it is yours. word: under it
// word: what it is for, under it. more: small lines under that.
export const starPic = (icon, label, won, word = '', more = []) =>
  `<svg class="star${won ? ' won' : ''}" viewBox="-52 -52 104 104" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path d="M0-48L13-15 48-12 21 11 30 46 0 27-30 46-21 11-48-12-13-15z"/><g transform="translate(-15 -14) scale(1.25)">${IC[icon] || ''}</g>${word && `<text y="76" text-anchor="middle">${word}</text>`}${more.map((t, i) => `<text class="more" y="${102 + 23 * i}" text-anchor="middle">${t}</text>`).join('')}</svg>`;
// The road from x = a to b, in pixels, at a scale: a plum line with sand in it, coral as far as you have come.
export const roadY = (x, u, high = 8) => high * u * Math.sin(x / (75 * u) - 0.6);
export function roadPic(a, b, to, u, {high} = {}) {
  const along = (a, b) => {
      let d = '';
      for (let x = a; ; x = Math.min(b, x + 8)) {
        d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${roadY(x, u, high).toFixed(1)}`;
        if (x >= b) return d;
      }
    },
    line = (cls, a, b) => `<path class="${cls}" d="${along(a, b)}"/>`;
  return line('rim', a, b) + line('to-come', a, b) + (to > a ? line('been', a, to) : '');
}
// paper in the air: n pieces, the same every time, in the box x, y, width, height
export const confetti = (n, [x, y, w, h], size = 1) =>
  Array.from({length: n}, (_, i) => {
    const at = k => (((i + 1) * k) % 1).toFixed(3);
    return `<g transform="translate(${(x + at(0.381966) * w).toFixed(1)} ${(y + at(0.7548) * h).toFixed(1)}) scale(${size})"><g class="bit"><rect x="-6" y="-3.500" width="13" height="7" transform="rotate(${(i * 47) % 180})" fill="${['#d9482b', CREAM, '#f2577f', '#2b8f7f', '#2f4aa8'][i % 5]}" stroke="${PLUM}" stroke-width="1.500"/></g></g>`;
  }).join('');
export const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

// a keyboard as it stands in your room. off: with a cross on it
export function pianoPic(off) {
  const W = 52,
    n = 14,
    keys = f => Array.from({length: n}, (_, i) => f(i)).join('');
  return `<svg class="pianopic" viewBox="0 -14 784 214" aria-hidden="true"><rect x="4" y="6" width="776" height="190" rx="22" fill="${PLUM}"/><path d="M28 26H608" stroke="#5a2a50" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 20"/><circle cx="736" cy="28" r="9" fill="#d9482b"/><circle cx="706" cy="28" r="9" fill="${CREAM}"/>${keys(
    i =>
      `<rect x="${28 + i * W}" y="50" width="${W}" height="126" rx="5" fill="${CREAM}" stroke="${PLUM}" stroke-width="3"/>`,
  )}${keys(i =>
    i === n - 1 || i % 7 === 2 || i % 7 === 6
      ? ''
      : `<rect x="${64 + i * W}" y="48" width="32" height="78" rx="4" fill="${PLUM}"/><path d="M${71 + i * W} 54v58" stroke="#5a2a50" stroke-width="4" stroke-linecap="round"/>`,
  )}${off ? `<g transform="translate(732 34)"><circle r="46" fill="${CREAM}" stroke="${PLUM}" stroke-width="5"/><path d="M-16-16l32 32M16-16l-32 32" stroke="${PLUM}" stroke-width="9" stroke-linecap="round"/></g>` : ''}</svg>`;
}
