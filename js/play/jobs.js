// The job of a booking: what a place asks of your playing (JOBS in content/venues.js), and whether you did it. Done, it brings one more tip. Missed, nothing is lost and nothing is said (ADR 0003).

import {save, seq, src} from '../state.js';
import {barNo, lasts} from '../music.js';
import {JOBS} from '../content/venues.js';
import {band} from '../draw/people.js';
import {gigScore, stars} from './score.js';
import {loudness} from './touch.js';
import {any} from '../util.js';

// Numbers to tune. STAY: so many beats longer the long note lasts at the wedding. SOFT: so much of how hard you usually play is soft. GONE: for so many bars the band is away. MOST: the share of your notes there, and in the bar after, that are right and in time.
const SOFT = 0.85,
  GONE = 2,
  MOST = 0.75,
  STAY = [2, 3, 4];

// The job of a place, where it can be judged. The microphone can't tell how hard you play, and by it no band leads, so none can drop out, wait or go faster. And the keyboard on the screen strikes every key alike.
const CAN = {
  soft: () => !!save.touch && src !== 'mic' && src !== 'screen',
  alone: () => true,
  gap: () => src !== 'mic' && band() > 0,
  wait: () => src !== 'mic',
  again: () => src !== 'mic',
};
export const jobOf = place => (JOBS[place] && CAN[JOBS[place].id]() ? JOBS[place] : null);

// The first of the bars in which the band is away: from the middle of tune p on, where you have notes and the music does not stay on a beat, with one more bar to come back in.
export function gapOf(p) {
  const last = barNo(p, p.ev.at(-1).p),
    fits = b => p.ev.some(e => barNo(p, e.p) === b) && !p.holds?.some(([x]) => barNo(p, x) === b);
  for (let a = Math.floor((last + 1) / 2); a + GONE <= last; a++)
    if (Array.from({length: GONE}, (_, k) => a + k).every(fits)) return a;
  return null;
}
// is the band away in bar b of run g?
export const inGap = (g, b) => g.gap !== null && b >= g.gap && b < g.gap + GONE;

// The long note of the wedding, as its place in p.ev: the last one of two beats or more in the middle third of tune p, or else in all of it. Never the last of all, as you come in again after it. -1: there is none.
export function stayOf(p) {
  if (p.stay !== undefined) return p.ev.findIndex(e => Math.abs(e.p - p.stay) < 1e-6);
  const from = p.ev[0].p,
    end = p.ev.at(-1),
    third = (end.p + end.d - from) / 3,
    long = p.ev.flatMap((e, i) => (e !== end && lasts(e) > 2 - 1e-6 ? [i] : []));
  return long.findLast(i => p.ev[i].p >= from + third && p.ev[i].p < from + 2 * third) ?? long.at(-1) ?? -1;
}
let last = 0; // how much longer it was the last time
// Tune p for the wedding: the band stays on that note, never as long as the time before.
export function staying(p) {
  const e = p.ev[stayOf(p)];
  if (!e) return p;
  last = any(STAY.filter(x => x !== last));
  return {...p, holds: [[e.p, last, Math.min(1, e.d)]]};
}
// That note in a run of such a tune. k: its event. at, to: the beat it is on, and the one where the band goes on. keys: all that sound there.
// rings: how often the band struck its chord. cued: the stroke before it goes on was given. held: you held it up to then. past: the run goes on from a place after it.
export function stayIn(p) {
  if (!p.holds?.length) return null;
  const [at, , over] = p.holds[0];
  return {
    k: p.ev.findIndex(e => Math.abs(e.p - at) < 1e-6),
    at,
    to: at + over,
    keys: p.ev.flatMap(e => e.n.filter(n => e.p < at + 1e-6 && e.p + (n.len ?? e.d) > at + 1e-6).map(n => n.m)),
    rings: 0,
    cued: false,
    held: false,
    past: false,
  };
}
// does the band of run g stay at beat x?
export const inStay = ({stay}, x) => !!stay && !stay.past && x > stay.at - 1e-6 && x < stay.to - 1e-6;

const late = g => new Set([...g.timing.keys()].map(k => +k.split(':')[1])); // the events out of time
const DONE = {
  soft: g => loudness(g) <= SOFT * save.touch, // undefined, when it can't be told, is no
  alone: (g, run) => stars(gigScore([run]))[1],
  gap(g) {
    const off = late(g),
      all = g.ev.flatMap((e, i) => {
        const b = barNo(g.p, e.p);
        return b >= g.gap && b <= g.gap + GONE ? [i] : [];
      });
    return g.gap !== null && all.filter(i => !g.bad.has(i) && !off.has(i)).length >= MOST * all.length;
  },
  wait: g => !!g.stay?.held && !g.bad.has(g.stay.k + 1) && !late(g).has(g.stay.k + 1),
  again: (g, run) => seq.k > 0 && stars(gigScore([run]))[0], // the second time
};
// Run g of a booking is over, and its numbers are run.
export const jobDone = (job, g, run) => !!job && !run.silent && DONE[job.id](g, run);
