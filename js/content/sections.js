// The parts of a song, for the short lesson before a booking and before the tune of a lesson (play/rehearsal.js). Each is a piece of its own, cut out of the song.
//
// parts of a tune: [name, first bar, last bar, up, why, hand, joins], with bars counted from 1. up: the beats that lead in before its first bar, when that is not 0.
// why: for the tune of a lesson, the line over the part: one cue for the hand (ADR 0014). hand: 'l' or 'r' when you play only that one, and the band plays the other. '1' when you play both, but only what begins on beat 1 of a bar, and the band plays the rest. joins: for so many bars you play the other hand too, and then the band has it.
// A part that comes back in the song is there once.

import {barFrom, barLen, barNo, layout, onOne} from '../music.js';

const EPS = 1e-6;

// the clef of the left hand from that bar on
const clefs = (at, bar) => {
  const was = Object.keys(at).findLast(b => +b <= bar),
    later = Object.entries(at).filter(([b]) => +b > bar);
  return {...(was && {0: at[was]}), ...Object.fromEntries(later.map(([b, c]) => [b - bar, c]))};
};

export function sections(p) {
  return p.parts.map(([name, first, last, up = 0, why, one, joins = 0], k) => {
    const next = p.parts[k + (joins ? 2 : 1)], // after the part where a hand joins come the same bars with both
      start = barFrom(p, first - 1),
      stop = barFrom(p, last),
      from = start - up,
      both = joins && barFrom(p, first - 1 + joins), // until this beat you play both hands
      end = p.ev.at(-1).p + p.ev.at(-1).d,
      // the notes that lead into the next part belong to that one. When what follows is no part, it leads in like this one, or like the tune
      lead = next?.[1] === last + 1 ? next[3] || 0 : up && Math.max(up, p.pick || 0),
      to = Math.min(stop - (stop >= end - EPS ? 0 : lead), end),
      ring = Math.min(stop, end), // a note held under them sounds on to the bar line, so it is printed as in the song
      hb = p.hb || p.bar,
      ev = p.ev
        .filter(e => e.p > from - EPS && e.p < to - EPS)
        .map(e => ({
          ...e,
          // you learn it here, so every note has its finger, but not those the band plays
          pf: !!e.f && (one === '1' ? onOne(p, e.p) : one !== 'l' || !!e.lh || (!!joins && e.p < both - EPS)),
          pl: !!e.lf && (one === '1' ? onOne(p, e.p) : one !== 'r' || (!!joins && e.p < both - EPS)),
          d: Math.min(e.d, to - e.p),
          n: e.n.map(n => {
            const len = n.len ?? (e.p + e.d > to + EPS ? e.d : undefined); // its event is cut, and the note is not
            return {...n, ...(len && {len: len > ring - e.p + EPS ? ring - e.p : len})};
          }),
        })),
      loud = (p.dyn || []).filter(([at]) => at < from + EPS).at(-1),
      later = (p.dyn || []).find(([at]) => at >= to); // a sign that grows or fades needs the one it leads to
    const part = {
      ...p,
      id: p.id + '.part', // the speed you choose is kept for all of them together
      part: name,
      why,
      one,
      joins: joins ? both - start : undefined, // in beats of the part
      from: first - 1, // the bars of the song before it
      duo: one || p.duet ? false : undefined, // no other hand to choose
      t: name,
      ev,
      pick: start - ev[0].p,
      bar: barLen(p, first - 1),
      sig: p.meters?.findLast(m => m[0] < first)?.slice(3) || p.sig,
      meters: p.meters?.filter(m => m[0] >= first).map(([bar, at, ...m]) => [bar - first + 1, at - start, ...m]),
      h: p.h.slice(start / hb, Math.ceil(ring / hb)),
      dyn: [
        ...(loud ? [[ev[0].p - start, loud[1]]] : []),
        ...(p.dyn || []).filter(([at]) => at > from + EPS && at < to).map(([at, x]) => [at - start, x]),
        // not on the page, also when it stands at the notes that lead into the next part
        ...(later ? [[Math.max(later[0], ring) - start, '<>'.includes(later[1]) ? '' : later[1]]] : []),
      ],
      // what the page prints at a bar or a beat, counted from the start of the part
      k: (p.keyAt || []).reduce((now, [bar, k]) => (bar < first ? k : now), p.k),
      keyAt: p.keyAt?.map(([bar, k]) => [bar - first + 1, k]).filter(([bar]) => bar > 0),
      rclef: p.rclef && clefs(p.rclef, first - 1),
      lclef: p.lclef && clefs(p.lclef, first - 1),
      pedal: Array.isArray(p.pedal) ? p.pedal.filter(x => x > from - EPS && x < to - EPS).map(x => x - start) : p.pedal,
      phr: p.phr?.filter(([a, b]) => a > from - EPS && b < to - EPS).map(([a, b]) => [a - start, b - start]),
      short: Array.isArray(p.short) ? p.short.map(([a, b]) => [a - start, b - start]) : p.short,
      jam: undefined, // a part is all printed
      calls: undefined,
      holds: p.holds?.filter(([b]) => b > from - EPS && b < to - EPS).map(([b, more]) => [b - start, more]),
      heart: p.heart?.filter(b => b >= first - 1 && b < last).map(b => b - first + 1),
      // the soloist leads into a part as into the song, and not into the one after it
      solo: p.solo && {
        ...p.solo,
        ev: p.solo.ev
          .filter(h => h.p > start - p.solo.up - EPS && h.p < (stop >= end - EPS ? end : stop - p.solo.up) - EPS)
          .map(h => ({...h, p: h.p - start})),
      },
      hand: k ? {keys: {}, text: ''} : p.hand, // the words are about the start of the song
      reach: undefined,
    };
    layout(part);
    return part;
  });
}

// What sounds in bar b of p, counted from 1, as text: two bars that are played the same have the same. lead: without the last beats, which lead into the next part.
export const sounds = (p, b, lead = 0) => {
  const at = barFrom(p, b - 1);
  return JSON.stringify(
    p.ev
      .filter(e => barNo(p, e.p) === b - 1 && e.p < barFrom(p, b) - lead - EPS)
      .map(e => [+(e.p - at).toFixed(3), e.n.map(n => n.m)]),
  );
};

// The parts of the tune of a lesson, and between them the piece as far as you know it, so that no part waits for the whole tune to be played again.
// After each part for both hands but the last: from the first bar that you can play without a gap up to its end. A bar that comes back is known too, and one bar more is not worth it.
// joined: you have learned all of it, so it goes in time at once. joint: the beat on which its newest part begins. The first time there is a rest before that (together() in play/lead.js).
// last: the last of them in this tune. It goes by without the rest too, however the first time went (speedUp() in play/finish.js).
export function growing(p) {
  const known = new Set();
  const all = sections(p).flatMap((part, k) => {
    const [, first, last, lead = 0, , one] = p.parts[k],
      next = p.parts[k + 1];
    for (let b = first; b <= last; b++) known.add(sounds(p, b));
    if (one || !next) return [part];
    let from = first;
    while (from > 1 && known.has(sounds(p, from - 1))) from--;
    if (first - from < 2) return [part];
    const up = p.parts.find(x => x[1] === from)?.[3];
    return [
      part,
      {
        ...sections({...p, parts: [['The piece so far', from, last, up, 'What you know now, in one go.'], next]})[0],
        joined: true,
        joint: barFrom(p, first - 1) - barFrom(p, from - 1) - lead,
      },
    ];
  });
  const end = all.findLast(x => x.joined);
  if (end) end.last = true;
  return all;
}
