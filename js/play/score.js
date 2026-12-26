// What playing is worth. Every number a run or a gig is scored by is worked out here, and nothing is saved or drawn.

import {isLong} from '../music.js';

// A run keeps a list r of its steps from one note to the next. q: seconds for each beat. per: the band's speed at that moment, when it led. gap: seconds from the first key of the note to the last.
// Your own speed is the step in the middle of the list, so a few slow ones do not change it.
export const usual = r => [...r].sort((a, b) => a.q - b.q)[r.length >> 1]?.q || 1;

const longNotes = (p, ev) => ev.filter(e => isLong(p, e)).length;

// How far your steps are from even, as a share of a step. 0: all just right.
function spread(r) {
  const own = usual(r);
  return Math.sqrt(r.reduce((sum, a) => sum + Math.log(a.q / (a.per || own)) ** 2, 0) / (r.length || 1));
}

// Is this lap of a scale steady? A step may be off by 15 percent, or by 50 milliseconds when you play fast, as a wireless piano is not exact.
// With both hands, one may come up to 80 milliseconds after the other.
export function even({r, lapR, ev}) {
  const lap = r.slice(lapR),
    gaps = lap.map(a => a.gap || 0).sort((a, b) => a - b);
  return gaps[gaps.length >> 1] <= 0.08 && spread(lap) <= Math.max(0.15, 0.05 / (usual(lap) * ev[0].sp));
}

// The notes of this lap that were hard, the hardest first: those that went wrong, and those that came late.
// Late: the step to it took a quarter longer than your steps do, or 80 milliseconds when you play fast.
export function hard({r, lapR, ev, bad}) {
  const lap = r.slice(lapR),
    own = usual(lap),
    late = lap
      .map(a => ({i: ev.findIndex(e => e.p === a.p), by: a.q / own - 1}))
      .filter(a => a.by > Math.max(0.25, 0.08 / (own * ev[0].sp)))
      .sort((a, b) => b.by - a.by);
  return [...new Set([...bad, ...late.map(a => a.i)])];
}

// How steady a run is, 0 to 100. While it lasts, as if the rest goes well.
// The band keeps the beat for you when it leads, so there the notes you missed count against steady.
function steadiness({r, i, ev, o, st = []}) {
  const missed = o.lead ? st.filter(x => x === 2).length : 0;
  return Math.max(0, Math.round((100 - (100 * spread(r) * i) / ev.length) * (1 - missed / ev.length)));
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

// The same for a piece in laps: all its whole laps, as one long tune.
export function lapNumbers(run) {
  const L = run.laps.length,
    r = run.r.slice(0, run.lapR);
  return {
    p: run.p,
    N: run.ev.length * L,
    bad: run.lapMiss,
    steady: steadiness({...run, r, i: run.ev.length}),
    longs: longNotes(run.p, run.ev) * L,
    cuts: [...run.cut].filter(k => parseInt(k) < L).length,
  };
}

// the numbers of a tune still to come, as if all of it goes well
const perfect = p => ({N: p.ev.length, bad: 0, steady: 100, longs: longNotes(p, p.ev), cuts: 0});

// The score of a gig, or of one tune, from the numbers of its tunes: notes right first time, steady time, long notes held.
// share: how much of the crowd stays to the end.
export function gigScore(tunes) {
  const sum = k => tunes.reduce((a, t) => a + t[k], 0);
  const longs = sum('longs');
  const first = 1 - sum('bad') / sum('N');
  const steady = sum('steady') / tunes.length / 100;
  const held = longs ? 1 - Math.min(1, sum('cuts') / longs) : 1;
  return {first, steady, held, share: 0.55 * first + 0.3 * steady + 0.15 * held};
}

// One star for each of the three, in the same order. A tune without long notes gives you that star, once half of the notes are right.
export const stars = ({first, steady, held}) => [first >= 0.85, steady >= 0.75, held >= 0.75 && first >= 0.5];
export const count = won => won.filter(Boolean).length;

// The same score while a gig is played, as if every note still to come goes well. At the last note the two are equal.
export const gigSoFar = (set, run) =>
  gigScore([...set.res, numbers(run), ...set.items.slice(set.k + 1).map(it => perfect(it.p))]);
