// What playing is worth. Every number a run or a gig is scored by is worked out here, and nothing is saved or drawn.

import {isLong} from '../music.js';

// A run keeps a list r of its steps from one note to the next. q: seconds for each beat. per: the band's speed at that moment, when it led. gap: seconds from the first key of the note to the last.
// held: how much of the step the note before was held, 1 at most. guess: that was not measured. v: how hard this note was struck.
// Your own speed is the step in the middle of the list, so a few slow ones do not change it.
export const usual = r => [...r].sort((a, b) => a.q - b.q)[r.length >> 1]?.q || 1;

const longNotes = (p, ev) => ev.filter(e => isLong(p, e)).length;

// How far your steps are from even, as a share of a step. 0: all just right.
function spread(r) {
  const own = usual(r);
  return Math.sqrt(r.reduce((sum, a) => sum + Math.log(a.q / (a.per || own)) ** 2, 0) / (r.length || 1));
}

// Is this lap of a scale steady? A step may be off by 22 percent, or by 75 milliseconds when you play fast, as a wireless piano is not exact.
// With both hands, one may come up to 80 milliseconds after the other.
// Long and short: only the beats have to be even, how long and how short is up to you.
export function even({p, r, lapR, ev}) {
  const lap = p?.swing ? beats(r.slice(lapR)) : r.slice(lapR);
  return (
    middle(r.slice(lapR).map(a => a.gap || 0)) <= 0.08 &&
    spread(lap) <= Math.max(0.22, 0.075 / (usual(lap) * (p?.swing ? 1 : ev[0].sp)))
  );
}
export const middle = list => [...list].sort((a, b) => a - b)[list.length >> 1] ?? 0;
const mean = list => list.reduce((a, b) => a + b, 0) / (list.length || 1);
// Two steps of a swung scale, long and short, make a beat. q counts for the share of a beat that the step has in print and sound: 2/3 and 1/3.
const beats = lap =>
  lap.flatMap((a, i) => {
    const b = lap[i + 1];
    return a.p % 1 && b?.p === a.p + 0.5 ? [{...a, q: (2 * a.q + b.q) / 3, long: 2 * a.q, brief: b.q}] : [];
  });

// A swing tune that you lead: were its pairs even, and not long and short? r: the steps of the run. A pause to think says nothing about a pair.
export function evenPairs(r) {
  const pairs = beats(r.filter(a => !a.wait)).map(a => a.long / a.brief);
  return pairs.length >= PAIRS && middle(pairs) < LONGER;
}
export const PAIRS = 4; // from so many on they say how you play
export const LONGER = 1.3; // the first of a pair is at least so many times as long as the second, or it is no swing

// Was the change in this lap of a scale played (change.js)? With wide limits, as a wireless piano is not exact.
export const played = {
  short: ({r, lapR}) => middle(r.slice(lapR).map(a => a.held)) <= 0.6,
  // a fifth louder around the top than at both ends
  swell({r, lapR, ev}) {
    const end = ev.at(-1).p,
      loud = f =>
        mean(
          r
            .slice(lapR)
            .filter(a => f(Math.abs(a.p / end - 0.5) * 2))
            .map(a => a.v),
        ); // f: how far from the top, 0 to 1
    return loud(x => x < 0.35) >= 1.2 * loud(x => x > 0.7);
  },
  swing({r, lapR}) {
    const b = beats(r.slice(lapR)),
      ratio = mean(b.map(a => a.long)) / mean(b.map(a => a.brief));
    return ratio >= LONGER && ratio <= 4;
  },
  // your last steady lap without a change was a fifth louder
  rain: ({r, lapR, plain = []}) =>
    mean(plain.map(a => a.v)) >= 1.2 * mean(r.slice(lapR).map(a => a.v)) && !!plain.length,
  night: even, // the numbers are gone, and it goes on as before
};

// The notes of this lap that were hard, the hardest first: those that went wrong, and those that came late.
// Late: the step to it took two fifths longer than your steps do, or 120 milliseconds when you play fast.
export function hard({r, lapR, ev, bad}) {
  const lap = r.slice(lapR),
    own = usual(lap),
    late = lap
      .map(a => ({i: ev.findIndex(e => e.p === a.p), by: a.q / own - 1}))
      .filter(a => a.by > Math.max(0.4, 0.12 / (own * ev[0].sp)))
      .sort((a, b) => b.by - a.by);
  return [...new Set([...bad, ...late.map(a => a.i)])];
}

// How many notes of a run came in time with the band: all but those with a red mark (lead.js), and those that never came. lap: only in this round, and st is that of the round.
export function inTime({ev, st, timing}, lap) {
  const marks = [...timing.keys()].map(k => k.split(':').map(Number)),
    off = new Set(marks.filter(([l]) => lap === undefined || l === lap).map(([, k]) => k));
  st.forEach((x, k) => x === 2 && off.add(k));
  return ev.length - off.size;
}
// How steady a run is, 0 to 100. While it lasts, as if the rest goes well.
// When the band leads, steady is what a teacher means by it: with the beat. It is the share of the notes that came in time. Even steps alone would not do: who is always half a beat behind has those too.
// When you lead there is no beat but your own, so there it is how even your steps are. The laps of a scale are looked at that way too.
function steadiness(run, laps) {
  const {r, i, ev, o, st = []} = run;
  if (o.lead && !laps) return Math.floor((100 * inTime(run)) / ev.length + 1e-9);
  const missed = o.lead ? st.filter(x => x > 1).length : 0;
  const own = laps ? r : r.filter(a => !a.wait); // to stop and think costs nothing when no band goes on without you
  return Math.max(0, Math.round((100 - (100 * spread(own) * i) / ev.length) * (1 - missed / ev.length)));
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
    onTime: run.o.lead ? inTime(run) : undefined, // notes in time with the band
    longs: longNotes(p, ev),
    cuts: run.cut.size,
    timing: [...(run.timing?.values() || [])], // the ear rounds have none
    silent: !run.vel && run.skips >= ev.length, // no key at all, or nothing the microphone could hear
  };
}

// The rounds of a drill that the drummer led (drum in content/tune.js) are judged by time, and the one before them by how even your own steps were. How many notes were in time, in all of them.
function drummedTime(run, r) {
  const led = run.laps.map((l, k) => l.st && inTime({...run, st: l.st}, k)).filter(n => n !== undefined),
    own = steadiness({...run, r: r.filter(a => !a.per), i: run.ev.length}, true); // only a step with the drummer has his speed
  return led.reduce((a, b) => a + b, 0) + ((run.laps.length - led.length) * run.ev.length * own) / 100;
}
// The same for a piece in laps: all its whole laps, as one long tune.
export function lapNumbers(run) {
  const L = run.laps.length,
    r = run.r.slice(0, run.lapR);
  return {
    p: run.p,
    N: run.ev.length * L,
    bad: run.lapMiss,
    steady: steadiness({...run, r, i: run.ev.length}, true),
    onTime: run.laps.some(l => l.st) ? drummedTime(run, r) : undefined,
    longs: longNotes(run.p, run.ev) * L,
    cuts: [...run.cut].filter(k => parseInt(k) < L).length,
    timing: [...run.timing].filter(([k]) => parseInt(k) < L).map(([, v]) => v),
  };
}

// The score of a gig, or of one tune, from the numbers of its tunes: notes right first time, steady time, long notes held.
// share: how much of the crowd stays to the end.
export function gigScore(tunes) {
  const sum = k => tunes.reduce((a, t) => a + t[k], 0);
  const longs = sum('longs');
  const first = 1 - sum('bad') / sum('N');
  // of notes in time with the band, all tunes are counted as one
  const steady = tunes.reduce((a, t) => a + (t.onTime ?? (t.steady / 100) * t.N), 0) / sum('N');
  const held = longs ? 1 - Math.min(1, sum('cuts') / longs) : 1;
  return {first, steady, held, share: 0.55 * first + 0.3 * steady + 0.15 * held};
}

// What the result says under the first two stars, so that a wrong key and a wrong moment are told apart: how many notes were right first time, and how many came too early or too late.
export let apart = {notes: [], timing: []};
export function tellApart(tunes = []) {
  const N = tunes.reduce((a, t) => a + t.N, 0),
    bad = tunes.reduce((a, t) => a + t.bad, 0),
    off = tunes.flatMap(t => t.timing);
  apart = {
    notes: N ? [`${N - bad} of ${N}`] : [],
    timing: ['early', 'late']
      .map(w => [off.filter(x => x === w).length, w])
      .flatMap(([n, w]) => (n ? `${n} ${w}` : [])),
  };
}

// The lines for the notes star and the timing star. A tune is yours, and a gig is passed, with both of them (progress.js): so many of the notes right first time, and so many in time.
// Four notes in five in time is a beginner who goes with the band and slips now and then, not a machine. With three in four, every fourth note could be late. needed, neededInTime: how many that is of n.
const RIGHT = 0.85;
export const STEADY = 0.8;
// and of the long notes so many held to their end, for the star, and for a tune that is about them (held in content/tune.js). neededHeld: how many that is of n.
const HELD = 0.75;
export const needed = n => Math.ceil(RIGHT * n - 1e-9);
export const neededInTime = n => Math.ceil(STEADY * n - 1e-9);
export const neededHeld = n => Math.ceil(HELD * n - 1e-9);
// One star for each of the three, in the same order. A tune without long notes gives you that star, once half of the notes are right.
export const stars = ({first, steady, held}) => [first >= RIGHT, steady >= STEADY, held >= HELD && first >= 0.5];
export const count = won => won.filter(Boolean).length;

// Each star has the sign and the word of what it is for, so one that is missing says what to work on.
export const STARS = [
  ['aim', 'Notes right first time', 'Notes'],
  ['even', 'Steady timing', 'Timing'],
  ['long', 'Long notes held', 'Held'],
];
export const UNHEARD = ['No notes heard.', 'Check your piano.'];
