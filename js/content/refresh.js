// The refresher before a gig: what the evening is about, and one short thing to play for it (play/rehearsal.js puts it before the gig).
// From the open mic on, a lesson that the dream skipped is taught here first, and everywhere the tune of a choice that you never played, so that nothing in the gig is new.

import {LESSONS, allOf} from './lessons.js';
import {byId, short} from './pieces.js';
import {rl} from './reading.js';
import {chord} from './fingers.js';
import {chordNotes, wideNotes} from './own.js';
import {sections} from './sections.js';
import {HALL, VENUE} from './venues.js';
import {barName, left, mine, note} from '../music.js';
import {save} from '../state.js';

const EASE = 'At your own pace, then once in time.',
  PAUSE = 'The arc with a dot is a pause sign. Hold your note there until the soloist moves on.';

// the left hand on a chord, for the picture of it. wide: spread out, with the low note, a middle one and the one on top
const shape = (ch, wide) => {
  const notes = (wide || chordNotes(ch)).map(note),
    f = wide ? [5, 2, 1] : chord(notes, true);
  return {
    name: ch,
    hand: 'left',
    keys: Object.fromEntries(notes.map((n, i) => [n.m, f[i]])),
    steps: [notes.map(n => n.m)],
  };
};
const shapes = (h, wide) => [...new Set(h)].map(ch => shape(ch, wide?.(ch)));

// bars from to last of p, as a part to play. quick: only one round in time (play/lead.js)
const cut = (p, name, from, last, hand) => ({
  ...sections({...p, parts: [[name, from, last, 0, '', hand]]})[0],
  quick: true,
});
const lessonOf = p => LESSONS.find(l => allOf(l).includes(p));

// the start of a tune you chose, or all its parts when its lesson was skipped, or when it is the tune of a choice that you did not pick
const opening = p => ({
  lesson: lessonOf(p),
  of: p,
  p: {...sections(p)[0], quick: true},
  all: sections(p),
  name: `${short(p)}: the start`,
  why: EASE,
});
// The same, with the part that had the most slips last time. Without any, or where two have as many, the one with the most for you to play.
export function hardest(p) {
  const bars = (save.mode[p.id]?.slips || []).map(barName),
    parts = sections(p).map((s, k) => {
      const [, first, last] = p.parts[k];
      return {
        s,
        slips: bars.filter(b => b >= first && b <= last).length,
        yours: s.ev.filter(e => e.n.some(n => mine(s, n, s.one || 'b', e))).length,
      };
    }),
    {s} = parts.reduce((a, b) => ((b.slips - a.slips || b.yours - a.yours) > 0 ? b : a));
  return {
    ...opening(p),
    p: {...s, quick: true},
    name: `${short(p)}: the hard bars`,
    what: 'The tune you picked comes first.',
  };
}
// the left hand of your own song in the style of the place. taught: a piece of the lesson that teaches it
function ownLeft(v, taught, wide) {
  const song = byId(VENUE[v].own),
    h = song.h.slice(0, 4),
    hands = shapes(h, wide),
    p = cut(song, 'Left hand', 1, 4, 'l');
  p.hand = {keys: hands[0].keys, text: ''};
  // single notes have their finger in print too
  for (const e of p.ev) {
    const own = e.n.filter(n => left(p, n));
    if (own.length !== 1) continue;
    const ch = hands.find(x => x.name === h[Math.floor(e.p / p.bar + 1e-6)]);
    e.lf = ch.keys[own[0].m];
    e.pl = true;
  }
  return {lesson: taught && lessonOf(byId(taught)), p, hands, name: 'Your song: left hand', why: EASE};
}

// For each venue: goal, what it is about, and plays(tunes, scale), what to play for it. tunes: the ones you chose. scale: the one that opens the set.
// lesson: where it is taught. what: the line for one that has its own, in place of the goal.
const REFRESH = [
  {
    goal: 'a steady beat. After a slip, play on.',
    plays(ps) {
      const fresh = ps.filter(p => !save.fin[p.id]); // two after a dream, and else the one you did not pick in its lesson
      return (fresh.length ? fresh : [ps[0]]).map(opening);
    },
  },
  {
    goal: 'changing chords in time, alone and under a tune, and waiting at the pause sign.',
    plays(ps) {
      const p = ps.find(p => p.h.includes('F')), // two of the three have all the chords, in these eight bars
        hands = shapes(['C', 'F', 'G']);
      return [
        {lesson: lessonOf(byId('L6a')), p: cut(p, 'The chords', 5, 12, 'l'), hands, name: 'The chords', why: EASE},
        {p: cut(p, 'Your turn', 9, 12), name: 'Your turn', what: PAUSE, why: EASE},
      ];
    },
  },
  {
    goal: 'an even scale, two tunes of yours, and a part you have never seen.',
    plays: (ps, scale) => [
      {
        lesson: lessonOf(scale),
        scale,
        what: `The scale opens the set: ${short(scale)}. Even notes count more than fast ones.`,
        why: 'Once up and down, with the drums.',
      },
      {
        gen: rl(0).gen,
        name: 'Reading line',
        what: 'A guest will hand you a part. Keep your eyes one note ahead of your fingers.',
        why: 'After a slip, play on.',
      },
    ],
  },
  {goal: 'a clean take: right notes, even timing, long notes held.', plays: ([p]) => [opening(p)]},
  {goal: 'your own song, with its chords on the beat.', plays: ([p]) => [hardest(p), ownLeft(4)]},
  {goal: 'the shuffle, steady under your song.', plays: () => [ownLeft(5, 'L24b', ch => wideNotes(ch).slice(0, 3))]},
  {
    goal: 'the wide left hand, even under your song.',
    plays: () => [ownLeft(6, 'L27b', ch => [0, 1, 3].map(i => wideNotes(ch)[i]))],
  },
  {goal: 'a quiet, even left hand: low, high, middle, high.', plays: () => [ownLeft(7, 'L14a')]},
  {
    goal: 'playing by heart. The second time, the page is empty.',
    plays() {
      const song = byId(VENUE[HALL].own);
      return [
        {p: cut(song, 'Look', 1, 4), hands: shapes(song.h.slice(0, 4)), name: 'Your song: look at it', why: EASE},
        {
          p: cut(song, 'By heart', 9, 12),
          name: 'Your song: by heart',
          what: 'The same tune, and the left hand rocks its chords. A bar shows itself when you need it.',
          why: EASE,
        },
      ];
    },
  },
];
export const goalOf = v => `Tonight is about ${REFRESH[v].goal}`;
export const refreshers = (v, ids, scale) => REFRESH[v].plays(ids.map(byId), byId(scale));
