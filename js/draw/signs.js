// The signs along the way: the gold record, the band's van and the concert hall at the end of the road. Each is drawn once, here.

const GOLD = '#ffd05a',
  LINE = '#e0a52e',
  PLUM = '#35102e',
  IVORY = '#fff6ea';
const at = (r, a) => `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;

// The studio's record, radius 32: a wedge turns gold with each lesson done. whole: the deal is signed, so it is one gold record.
// c: the colour behind it.
export function record(done, whole, c) {
  const n = done.length,
    wedge = (ok, k) =>
      `<path d="M0 0L${at(32, (k * 2 * Math.PI) / n)}A32 32 0 ${n < 2 ? 1 : 0} 1 ${at(32, ((k + 0.9999) * 2 * Math.PI) / n)}z" fill="${ok ? GOLD : '#2b2f3c'}"/>`,
    gap = (_, k) => `<path d="M0 0L${at(33, (k * 2 * Math.PI) / n)}" stroke="${c}" stroke-width="3.500"/>`;
  return (
    (whole ? `<circle r="32" fill="${GOLD}"/>` : done.map(wedge).join('')) +
    `<g fill="none" stroke="${LINE}" stroke-width="1.300" opacity="${whole ? 1 : 0.5}"><circle r="26"/><circle r="21"/><circle r="16"/></g>` +
    (whole
      ? '<path d="M0 0L-12.400-27.800A30.400 30.400 0 0 1 0-30.400zM0 0L12.400 27.800A30.400 30.400 0 0 1 0 30.400z" fill="#ffe9a8" opacity=".8"/>'
      : done.map(gap).join('')) +
    `<circle r="11.500" fill="#f2577f"/><circle r="2.600" fill="${c}"/>`
  );
}

// The band's van, wheels on 0, driving to the right, with your keyboard on the roof. inside: what is seen in it, from x -77 to 47 and y -76 to -40.
const wheel = x =>
  `<g transform="translate(${x} -13)"><circle r="14" fill="${PLUM}"/><g class="wheel"><circle r="6.500" fill="${IVORY}"/><path d="M-10 0H10M0-10V10" stroke="${IVORY}" stroke-width="3"/></g></g>`;
export const van = inside =>
  `<rect x="-52" y="-103" width="88" height="15" rx="4" fill="${PLUM}"/><path d="M-48-97h80v6h-80z" fill="${IVORY}"/><path d="M-38-90v8M22-90v8" stroke="${PLUM}" stroke-width="4"/>` +
  `<path d="M-84-14V-74q0-10 10-10H48q8 0 13 7L80-46q8 2 8 11v21z" fill="#f2577f"/><path d="M-84-34H88v20H-84z" fill="#d13d66"/><path d="M54-74q5 0 8 6l10 22H52v-28z" fill="${IVORY}"/><circle cx="82" cy="-29" r="5" fill="${GOLD}"/>` +
  inside +
  wheel(-50) +
  wheel(52);

// what goes on tour: a box for each lesson, in the van once it is done
export const boxes = done => {
  const w = 122 / done.length;
  return (
    '<rect x="-78" y="-78" width="124" height="42" rx="4" fill="#8c2a4a"/>' +
    done
      .map((ok, k) => {
        const x = -77 + k * w + 2.5,
          b = w - 5;
        return ok
          ? `<rect x="${x.toFixed(1)}" y="-70" width="${b.toFixed(1)}" height="34" rx="3" fill="${GOLD}"/><path d="M${(x + b / 2).toFixed(1)}-70v34" stroke="${LINE}" stroke-width="${Math.min(7, b / 4).toFixed(1)}"/>`
          : `<rect x="${(x + 1.5).toFixed(1)}" y="-68.500" width="${(b - 3).toFixed(1)}" height="31" rx="3" fill="none" stroke="#f7a3b8" stroke-width="3" stroke-dasharray="6 5"/>`;
      })
      .join('')
  );
};
