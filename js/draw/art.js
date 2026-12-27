// Pictures as strings: icons, players, places, the keyboard.

import {VENUE} from '../content/venues.js';
import {hallSign} from './hall.js';
import {BACK_TO_FRONT, MEMBERS, YOU as PIANIST, lineUp} from './people.js';
import {boxes, record, van} from './signs.js';

// keyboard picture: where a note is after three wrong tries, and where the hand starts a scale
// want: keys to colour pink. lab: finger numbers to print on keys, by MIDI note.
export function keysSvg(want, lab = {}) {
  const all = [...want, ...Object.keys(lab).map(Number)],
    oct = m => Math.floor(m / 12) - 1,
    o0 = Math.min(3, oct(Math.min(...all))),
    o1 = Math.max(4, oct(Math.max(...all)));
  const W = 14,
    H = 60,
    pink = m => (want.includes(m) ? '#f2577f' : lab[m] ? '#ffd05a' : ''),
    num = (m, x, y, c) =>
      lab[m]
        ? `<text x="${x}" y="${y}" text-anchor="middle" font-size="10" font-weight="800" fill="${c}">${lab[m]}</text>`
        : '';
  let white = '',
    black = '',
    i = 0;
  for (let o = o0; o <= o1; o++)
    for (const k of [0, 2, 4, 5, 7, 9, 11]) {
      const m = 12 * (o + 1) + k,
        x = i++ * W;
      white +=
        `<rect x="${x}" width="${W}" height="${H}" fill="${pink(m) || '#fff6ea'}" stroke="#35102e"/>` +
        num(m, x + W / 2, H - 6, '#35102e');
      if (m === 60)
        white += `<text x="${x + W / 2}" y="${H + 10}" text-anchor="middle" font-size="8" font-weight="700" fill="#fff6ea">middle C</text>`;
      if (k !== 4 && k !== 11)
        black +=
          `<rect x="${x + W - 4.5}" width="9" height="${H * 0.62}" rx="1.5" fill="${pink(m + 1) || '#35102e'}" stroke="#35102e"/>` +
          num(m + 1, x + W, H * 0.62 - 5, '#35102e');
    }
  return `<svg viewBox="-4 -4 ${i * W + 8} ${H + 18}">${white + black}</svg>`;
}

// the band, as a picture
// Home, your keys and the result each fill the page. body[data-at] says which one is up,
// and the CSS moves the same Play and Again buttons to where that screen wants them.

// a member as on the stage: lit or a shadow, and the drummer can throw the arms up
export const who = (i, on, up) =>
  `<g class="who${on ? '' : ' off'}">${up ? MEMBERS[i].art.replace(/class="b-arm([LR])"/g, (c, s) => c + (s === 'L' ? ' transform="rotate(72 172 156)"' : ' transform="rotate(-72 218 156)"')) : MEMBERS[i].art}</g>`;
export const face = (i, on) =>
  `<svg class="face1${on ? ' on' : ''}" viewBox="${MEMBERS[i].head.join(' ')} 56 56" role="img" aria-label="${MEMBERS[i].name}${on ? '' : ', not yet'}">${who(i, on)}</svg>`;
const you = (x, y) => `<g transform="translate(${x} ${y})">${PIANIST}</g>`;
export const YOU = you(195, 0); // where the drummer stands: the middle of a picture

// the rays behind the band
export const RAYS = [...Array(12)]
  .map((_, i) => {
    const a = -0.18 - (i * Math.PI) / 12,
      p = x => `${(195 + 900 * Math.cos(x)).toFixed(1)} ${(178 + 900 * Math.sin(x)).toFixed(1)}`;
    return `<path d="M195 178L${p(a)}L${p(a + 0.13)}z"/>`;
  })
  .join('');
const AMP =
  '<rect x="4" y="196" width="44" height="58" rx="5" fill="#7a2c5e"/><circle cx="26" cy="230" r="15" fill="#4d1b43"/><circle cx="26" cy="230" r="6" fill="#7a2c5e"/><rect x="10" y="202" width="32" height="7" rx="3" fill="#ffb84a"/>';
// at: where the left one and the right one stand
export const amps = at => at.map(x => `<g transform="translate(${x} 0)">${AMP}</g>`).join('');
export const SUN =
  '<path class="sun" d="M124 254A104 104 0 1 1 266 254z" fill="#ffd05a"/><path class="sun2" d="M91 178H299A104 104 0 0 1 266 254H124A104 104 0 0 1 91 178z" fill="#ffb84a"/>';
export const FLOOR = '<path class="floor" d="M-3000 252h6400v900h-6400z" fill="#35102e"/>';

// You and the band on the sun. ghosts: also show who is still to come. box: room to keep in sight, x y width height; it grows when somebody would fall outside it.
// In a box much wider than high you sit beside the band, in any other before it. extra stands along the front edge, drawn for a floor at y 254.
export const tableau = (n, {up, ghosts, extra = '', box} = {}) => {
  const [x, y, w, h] = box ? box.split(' ').map(Number) : [195, 254, 0, 1],
    line = lineUp(ghosts ? Math.max(n, 3) : n, w > 2.5 * h),
    [X, Y, W, H] = line.box,
    left = Math.min(x, X),
    top = Math.min(y, Y),
    bottom = Math.max(y + h, Y + H);
  const stand = i => `<g transform="translate(${line.aside[i]} 0)">${who(i, i < n, up)}</g>`;
  return (
    `<svg class="scn" viewBox="${left} ${top} ${Math.max(x + w, X + W) - left} ${bottom - top}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${SUN}${FLOOR}${amps(line.amps)}` +
    `${BACK_TO_FRONT.filter(i => i < n || (ghosts && !MEMBERS[i].from))
      .map(stand)
      .join('')}${you(...line.you)}<g transform="translate(0 ${bottom - 254})">${extra}</g></svg>`
  );
};

// icons, 24 by 24. Class l: a line, not a filled shape.
const IC = {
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
  ear: '<path class="l" d="M6 9.500a6.300 6.300 0 0 1 12.600 0c0 4.300-4.300 5-4.300 9a3.500 3.500 0 0 1-6.600 1.600M9.600 9.700a2.700 2.700 0 0 1 5.400 0c0 2-2.400 2.300-2.400 4.300"/>',
  shade: '<path class="l" d="M10.500 5.500L1.500 12l9 6.500M13.500 5.500l9 6.500-9 6.500"/>',
  over: '<ellipse cx="12" cy="7.500" rx="8" ry="5.500"/><ellipse class="l" cx="12" cy="19" rx="4" ry="2.600"/>',
  idea: '<path class="l" d="M9 18q0-3-1.500-4.500a6.500 6.500 0 1 1 9 0Q15 15 15 18zM10 21.500h4"/>',
  more: '<path class="l" d="M5 9l7 7 7-7"/>',
  back: '<path class="l" d="M15 4l-8 8 8 8"/>',
  next: '<path class="l" d="M4 12h15M13 6l6 6-6 6"/>',
  lock: '<path d="M5 10.500h14V21H5z"/><path class="l" d="M8 10V7.500a4 4 0 0 1 8 0V10"/>',
  home: '<path d="M12 2L1.500 11.500h3V21h5.500v-6h4v6h5.500v-9.500h3z"/>',
};
export const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
export const KIC = {Scale: 'scales', Chords: 'chords', Read: 'read', Ear: 'ear', Drill: 'lap', Tune: 'tune'};

// the road
// Every stop draws its own piece of the road, so the pieces join up whatever is on them. Returns the piece and the height of the road at the stop.
// As style.css asks it. innerHeight is still the old one for a moment after the phone is turned, in an app like MIDIWeb Browser.
const high = matchMedia('(min-height: 481px)');
export const tall = () => high.matches;
export function road(x, w, col) {
  const A = tall() ? 62 : 26,
    f = x => A * Math.sin(x / 88 - 0.6),
    y = Math.round(f(x + w / 2));
  let d = '';
  for (let q = 0; q <= w; q += 8) d += `${q ? 'L' : 'M'}${q} ${f(x + q).toFixed(1)}`;
  return {
    y,
    w,
    svg: `<svg class="rd" width="${w}" height="1" aria-hidden="true"><path d="${d}" fill="none" stroke="${col}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`,
  };
}
export const SAND = '#eadbd0';

// The places, about 90 by 80, drawn round their middle. c: their colour. done: for each lesson there, is it done? won: the gig there is played.
export const PLACE = [
  c =>
    `<path d="M-46-12L0-42L46-12V38H-46z" fill="${c}"/><rect x="-31" y="-4" width="62" height="42" rx="3" fill="#ffd05a"/><path d="M-31 9h62M-31 22h62" stroke="${c}" stroke-width="4"/>`,
  c =>
    `<circle r="42" fill="${c}"/><path d="M0 12V30M-13 30h26" stroke="#fff6ea" stroke-width="5" stroke-linecap="round"/><rect x="-10" y="-31" width="20" height="33" rx="10" fill="#fff6ea"/><path d="M-17-8a17 17 0 0 0 34 0" fill="none" stroke="#fff6ea" stroke-width="4" stroke-linecap="round"/>`,
  c =>
    `<rect x="-46" y="-38" width="92" height="76" rx="6" fill="${c}"/><path d="M-40-24h80l6 16h-92z" fill="#f2577f"/><path d="M-20-24h20l0 16h-23zM20-24h20l6 16h-23z" fill="#fff6ea"/><rect x="-38" y="0" width="38" height="24" rx="3" fill="#ffd05a"/><rect x="12" y="-1" width="24" height="39" rx="3" fill="#ffd05a"/><path d="M-26 5h14l-7 8zM-19 12v7M-24 20h10" fill="${c}" stroke="${c}" stroke-width="2"/>`,
  (c, done, won) => `<rect x="-44" y="-40" width="88" height="80" rx="8" fill="${c}"/>${record(done, won, c)}`,
  (c, done) => `<circle r="42" fill="${c}"/><g transform="translate(0 30) scale(.560)">${van(boxes(done))}</g>`,
  // jazz: a town at night
  c =>
    `<path d="M-46 38V-6H-24V-26H4V-12H16V-38H38V2H46V38z" fill="${c}"/><path d="M-38 4h8v9h-8zM-38 21h8v9h-8zM-16-16h8v9h-8zM-4 1h8v9h-8zM-16 18h8v9h-8zM23-28h8v9h-8zM23-11h8v9h-8zM12 6h8v9h-8zM30 21h8v9h-8z" fill="#fca311"/><path d="M-26-44a13 13 0 1 0 5 21a11 11 0 0 1-5-21z" fill="#ffd05a"/>`,
  // pop: a big stage
  c =>
    `<path d="M-46 38V-2A46 40 0 0 1 46-2V38z" fill="${c}"/><path d="M-27-24L-40 26H-8zM27-24L40 26H8z" fill="#fff6ea" opacity=".55"/><path d="M0-25l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffd05a"/><rect x="-46" y="26" width="92" height="12" rx="3" fill="#f2577f"/>`,
  // classical: a lyre
  c =>
    `<circle r="42" fill="${c}"/><path d="M-7-19V18M0-19V20M7-19V18" stroke="#fff6ea" stroke-width="2.500"/><path d="M-9 21C-34 14-10-8-23-30M9 21C34 14 10-8 23-30M-20-19H20" fill="none" stroke="#f3c969" stroke-width="5" stroke-linecap="round"/><path d="M-13 18h26l4 12h-34z" fill="#f3c969"/>`,
  (c, done, won) => hallSign(won),
];
export const placePic = (v, done = [1], won = 1) => PLACE[v](VENUE[v].hue, done, won);
// How far through something you are: a ring with a piece for each part of it, full once the part is done. The only sign for that, on the road and on the result.
// done: for each part, is it? fresh: the one that was done just now
export function ringPic(done, fresh = -1) {
  const n = done.length,
    gap = n > 1 ? 5 : 0, // all of it is 100 round
    piece = (ok, k) =>
      `<circle r="45" pathLength="100" stroke-dasharray="${(100 / n - gap).toFixed(2)} 100" transform="rotate(${((k * 100) / n + gap / 2) * 3.6 - 90})" class="${ok ? 'on' : ''}${k === fresh ? ' fresh' : ''}"/>`;
  return `<svg class="ring" viewBox="-50 -50 100 100" aria-hidden="true">${done.map(piece).join('')}</svg>`;
}
// a star with a sign on it. label: what it is, for a screen reader. won: it is yours
export const starPic = (icon, label, won) =>
  `<svg class="star${won ? ' won' : ''}" viewBox="-52 -52 104 104" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path d="M0-48L13-15 48-12 21 11 30 46 0 27-30 46-21 11-48-12-13-15z" fill="#ffd05a" stroke="#35102e" stroke-width="4" stroke-linejoin="round"/><g transform="translate(-14 -15) scale(1.150)">${IC[icon]}</g></svg>`;
export const TICK =
  '<g transform="translate(24 22)"><circle r="12" fill="#35102e"/><path d="M-5 0l4 4 7-8" fill="none" stroke="#ffd05a" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></g>';
export const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

// first run: one thing a screen (the piano, the band's name, the dream), then the road. Also the backup screen.
IC.play = '<path d="M7 4l13 8-13 8z"/>';
export const PIANO =
  '<svg viewBox="0 0 150 96" aria-hidden="true"><rect x="3" y="14" width="144" height="70" rx="10" fill="#35102e"/><rect x="11" y="34" width="128" height="42" rx="4" fill="#fff6ea"/><path d="M29 34v42M47 34v42M65 34v42M84 34v42M102 34v42M120 34v42" stroke="#35102e" stroke-width="2"/><path d="M24 34h10v25H24zM42 34h10v25H42zM79 34h10v25H79zM97 34h10v25H97zM115 34h10v25h-10z" fill="#35102e"/><circle cx="20" cy="24" r="3.500" fill="#ffd05a"/><circle cx="32" cy="24" r="3.500" fill="#f0613f"/></svg>';
IC.seek = '<path class="l" d="M12 3a9 9 0 1 0 9 9"/>';
export const HAND =
  '<rect x="7" y="11.500" width="13" height="10.500" rx="4.500"/><path class="l" d="M8.700 13V6.500M12 12V3.500M15.300 12V4.500M18.500 13V7.500M8.500 18.500L4 13.500"/>';
export const FLIP = '<g transform="matrix(-1 0 0 1 24 0)">' + HAND + '</g>';
