// The wheel of the 24 keys: major keys outside, their minor partners inside.

import {CIRCLE, REL} from '../content/pieces.js';
import {LEVELS} from '../play/keys.js';

const pt = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`,
  sec = (r0, r1, a0, a1) =>
    `M${pt(r0, a0)}L${pt(r1, a0)}A${r1} ${r1} 0 0 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0} ${r0} 0 0 0 ${pt(r0, a0)}z`,
  field = (d, ok) => `<path d="${d}" class="${ok ? 'ok' : ''}"/>`;
// a field that fills in ring by ring, from the inside, one for each level
const rings = (level, r0, r1, a0, a1) =>
  Array.from({length: LEVELS}, (_, i) => {
    const r = x => r0 + ((r1 - r0) * x) / LEVELS;
    return field(sec(r(i), r(i + 1), a0, a1), i < level);
  }).join('');
export const sharps = k => k.replace('#', '♯').replace(/(?<=^[A-G])b/, '♭');

// parts(k): what key k is made of, side by side: a level, or true or false. attr(k): what its field says to a tap and to a screen reader. now: the key that is chosen. open(k): is it there yet? One that is not is a pale shape without a name.
// Each key is a button. screens/rehearse.js makes Enter and Space tap it, as a group of a drawing does not by itself.
export function wheel(parts, attr, now, open = () => true) {
  const rim = (i, r0, r1) => sec(r0, r1, ((i * 30 - 105) * Math.PI) / 180, ((i * 30 - 75) * Math.PI) / 180),
    ring = (keys, r0, r1, fs) =>
      keys
        .map((k, i) => {
          const list = parts(k),
            mid = ((i * 30 - 90) * Math.PI) / 180,
            r = (r0 + r1) / 2,
            a = j => ((i * 30 - 105 + (j * 30) / list.length) * Math.PI) / 180;
          if (!open(k)) return `<path class="shut" d="${rim(i, r0, r1)}"/>`;
          return (
            `<g role="button" tabindex="0" ${attr(k)}>` +
            list
              .map((x, j) =>
                typeof x === 'number' ? rings(x, r0, r1, a(j), a(j + 1)) : field(sec(r0, r1, a(j), a(j + 1)), x),
              )
              .join('') +
            `<path class="rim" d="${rim(i, r0, r1)}"/><text x="${(r * Math.cos(mid)).toFixed(1)}" y="${(r * Math.sin(mid) + fs * 0.36).toFixed(1)}" text-anchor="middle" font-size="${fs}">${sharps(k)}</text></g>`
          );
        })
        .join(''),
    chosen = CIRCLE.includes(now)
      ? rim(CIRCLE.indexOf(now), 62, 99)
      : REL.includes(now)
        ? rim(REL.indexOf(now), 27, 62)
        : '';
  return `<svg class="circle" viewBox="-101 -101 202 202">${ring(CIRCLE, 62, 99, 13) + ring(REL, 27, 62, 8.5)}${chosen && `<path class="chosen" d="${chosen}"/>`}</svg>`;
}
