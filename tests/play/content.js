// The lessons and venues themselves, for the scenarios that need their numbers. They need two things of a browser.
globalThis.localStorage ??= {getItem: () => null, setItem() {}};
globalThis.matchMedia ??= () => ({matches: false});
export const {SONGBOOK, byId, short} = await import('../../js/content/pieces.js');
export const {CH, SC1} = await import('../../js/content/scales.js');
export const {LINES, READ} = await import('../../js/content/reading.js');
export const {EARLINES} = await import('../../js/content/ear.js');
export const {HALL, VENUE} = await import('../../js/content/venues.js');
export const {LAYERS} = await import('../../js/content/layers.js');
export const {LESSONS} = await import('../../js/content/lessons.js');
export const {tuneOf} = await import('../../js/play/progress.js');
export const {PARTS, nextPart} = await import('../../js/play/placing.js');

// When each printed event sounds, and how long it is until the next one that is yours. In swing an off-beat eighth falls at 2/3 of the beat.
const at = (p, x) => (p.swing && Math.abs(x % 1) === 0.5 ? x + 1 / 6 : x);
export const lengths = p =>
  p.ev.map((e, i) => {
    const next = p.ev.slice(i + 1).find(e => !p.calls?.includes(Math.floor(e.p / p.bar)));
    return next ? at(p, next.p) - at(p, e.p) : e.d;
  });
