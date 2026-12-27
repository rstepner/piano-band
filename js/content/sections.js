// The parts of a song, for the short lesson before a booking (play/rehearsal.js). Each is a piece of its own, cut out of the song.
//
// parts of a tune: [name, first bar, last bar, up], with bars counted from 1. up: the beats that lead in before its first bar, when that is not 0.
// A part that comes back in the song is there once.

import {layout} from '../music.js';

const EPS = 1e-6;

export function sections(p) {
  return p.parts.map(([name, first, last, up = 0], k) => {
    const next = p.parts[k + 1],
      start = (first - 1) * p.bar,
      from = start - up,
      // the notes that lead into the next part belong to that one
      to = Math.min(last * p.bar - (next?.[1] === last + 1 ? next[3] || 0 : 0), p.ev.at(-1).p + p.ev.at(-1).d),
      hb = p.hb || p.bar,
      ev = p.ev
        .filter(e => e.p > from - EPS && e.p < to - EPS)
        .map(e => ({
          ...e,
          d: Math.min(e.d, to - e.p),
          n: e.n.map(n => (n.len > to - e.p + EPS ? {...n, len: to - e.p} : {...n})),
        })),
      loud = (p.dyn || []).filter(([at]) => at < from + EPS).at(-1);
    const part = {
      ...p,
      id: p.id + '.part', // the speed you choose is kept for all of them together
      part: name,
      t: name,
      ev,
      pick: start - ev[0].p,
      h: p.h.slice(start / hb, Math.ceil(to / hb)),
      dyn: [
        ...(loud ? [[ev[0].p - start, loud[1]]] : []),
        ...(p.dyn || []).filter(([at]) => at > from + EPS && at < to).map(([at, x]) => [at - start, x]),
      ],
      hand: k ? {keys: {}, text: ''} : p.hand, // the words are about the start of the song
      reach: undefined,
    };
    layout(part);
    return part;
  });
}
