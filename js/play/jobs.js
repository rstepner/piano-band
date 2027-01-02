// The job of a booking: what a place asks of your playing (JOBS in content/venues.js), and whether you did it. Done, it brings one more tip. Missed, nothing is lost and nothing is said (ADR 0003).

import {save, src} from '../state.js';
import {barFrom, barNo} from '../music.js';
import {JOBS} from '../content/venues.js';
import {band} from '../draw/people.js';
import {gigScore, stars} from './score.js';
import {loudness} from './touch.js';

// Numbers to tune. SOFT: so much of how hard you usually play is soft. GONE: for so many bars the band is away. MOST: the share of your notes there, and in the bar after, that are right and in time.
const SOFT = 0.85,
  GONE = 2,
  MOST = 0.75;

// The job of a place, where it can be judged. The microphone hears neither how hard you play nor keeps the band in time, and the keyboard on the screen strikes every key alike.
const CAN = {
  soft: () => !!save.touch && src !== 'mic' && src !== 'screen',
  alone: () => true,
  gap: () => src !== 'mic' && band() > 0,
};
export const jobOf = place => (JOBS[place] && CAN[JOBS[place].id]() ? JOBS[place] : null);

// The first of the bars in which the band is away: from the middle of tune p on, where you have notes and the music does not stay on a beat, with one more bar to come back in.
export function gapOf(p) {
  const last = barNo(p, p.ev.at(-1).p),
    fits = b =>
      p.ev.some(e => barNo(p, e.p) === b) && !p.holds?.some(([x]) => x >= barFrom(p, b) && x < barFrom(p, b + 1));
  for (let a = Math.floor((last + 1) / 2); a + GONE <= last; a++)
    if (Array.from({length: GONE}, (_, k) => a + k).every(fits)) return a;
  return null;
}
// is the band away in bar b of run g?
export const inGap = (g, b) => g.gap !== null && b >= g.gap && b < g.gap + GONE;

const DONE = {
  soft: g => loudness(g) <= SOFT * save.touch, // undefined, when it can't be told, is no
  alone: (g, run) => stars(gigScore([run]))[1],
  gap(g) {
    const off = new Set([...g.timing.keys()].map(k => +k.split(':')[1])),
      all = g.ev.flatMap((e, i) => {
        const b = barNo(g.p, e.p);
        return b >= g.gap && b <= g.gap + GONE ? [i] : [];
      });
    return g.gap !== null && all.filter(i => !g.bad.has(i) && !off.has(i)).length >= MOST * all.length;
  },
};
// Run g of a booking is over, and its numbers are run.
export const jobDone = (job, g, run) => !!job && !run.silent && DONE[job.id](g, run);
