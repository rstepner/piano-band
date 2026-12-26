// What playing is worth. Every number a run or a gig is scored by is worked out here, and nothing is saved or drawn.

import {isLong} from '../music.js';

// A run keeps a list r of its steps from one note to the next. q: seconds for each beat. per: the band's speed at that moment, when it led.
// Your own speed is the step in the middle of the list, so a few slow ones do not change it.
export const usual = r => [...r].sort((a, b) => a.q - b.q)[r.length >> 1]?.q || 1;

const longNotes = (p, ev) => ev.filter(e => isLong(p, e)).length;

// How steady a run is, 0 to 100. While it lasts, as if the rest goes well.
// The band keeps the beat for you when it leads, so there the notes you missed count against steady.
function steadiness({r, i, ev, o, st = []}) {
  const own = usual(r);
  const off = r.reduce((sum, a) => sum + Math.log(a.q / (a.per || own)) ** 2, 0);
  const spread = Math.sqrt(off / (r.length || 1));
  const missed = o.lead ? st.filter(x => x === 2).length : 0;
  return Math.max(0, Math.round((100 - (100 * spread * i) / ev.length) * (1 - missed / ev.length)));
}

// The numbers of a run. beat: seconds for each beat, at the slowest speed the band played when it led.
export function numbers(run) {
  const {p, ev, r} = run;
  const beat = run.o.lead ? Math.max(run.tp, ...r.map(a => a.per)) : usual(r);
  return {
    p,
    N: ev.length,
    bad: run.bad.size,
    miss: run.wrong + run.skips,
    beat,
    bpm: Math.round(60 / (beat * p.q)),
    steady: steadiness(run),
    longs: longNotes(p, ev),
    cuts: run.cut.size,
  };
}

// the numbers of a tune still to come, as if all of it goes well
const perfect = p => ({N: p.ev.length, bad: 0, steady: 100, longs: longNotes(p, p.ev), cuts: 0});

// The score of a gig, from the numbers of its tunes: notes right first time, steady time, long notes held.
// share: how much of the crowd stays to the end.
export function gigScore(tunes) {
  const sum = k => tunes.reduce((a, t) => a + t[k], 0);
  const longs = sum('longs');
  const first = 1 - sum('bad') / sum('N');
  const steady = sum('steady') / tunes.length / 100;
  const held = longs ? 1 - Math.min(1, sum('cuts') / longs) : 1;
  return {first, steady, held, share: 0.55 * first + 0.3 * steady + 0.15 * held};
}

// The same score while a gig is played, as if every note still to come goes well. At the last note the two are equal.
export const gigSoFar = (set, run) =>
  gigScore([...set.res, numbers(run), ...set.items.slice(set.k + 1).map(it => perfect(it.p))]);
