// What a piece practises and why, in one or two short lines: they stand on the page before it starts (play/rehearsal.js) and on the page where you choose (screens/rehearse.js).

import {save} from '../state.js';
import {left} from '../music.js';
import {LESSONS} from '../content/lessons.js';
import {KEYTUNE, byId, kind, short} from '../content/pieces.js';
import {VENUE, gigNameOf} from '../content/venues.js';
import {LEVELS, levelFor} from './keys.js';
import {lastDay, lastOpen, tuneOf} from './progress.js';
import {list, lower} from '../util.js';

// The kinds of practice you can choose. what: what it is good for.
export const KINDS = [
  {id: 'scales', name: 'Scales', icon: 'scales', what: 'For quick, even fingers'},
  {id: 'chords', name: 'Chords', icon: 'chords', what: 'To go with any tune'},
  {id: 'read', name: 'Reading', icon: 'read', what: 'Music you have never seen'},
  {id: 'ear', name: 'By ear', icon: 'ear', what: 'Hear a tune, then find it'},
  {id: 'pieces', name: 'Songbook', icon: 'book', what: 'Real music, start to end'},
];

// what a key brings when it grows to this level (play/keys.js): a scale in the hand that comes next and what the band plays with it, chords with a new thing to do
const BRINGS = {
  scale: ['', 'your left hand', 'a walking bass', 'harder tunes', 'both hands together', 'tunes at full speed'],
  chords: ['', 'note by note', 'three shapes', 'both hands', 'from hand to hand', 'with a seventh'],
};
export const brings = (p, level) => BRINGS[p.of.startsWith('ch') ? 'chords' : 'scale'][level];

export const gigNow = () => lower(gigNameOf(lastOpen()));

// 'F major', for its scale and for its chords
const keyName = p =>
  short(p)
    .replace(' harmonic', '')
    .replace(/^Chords in /, '');
// Keys that went up a level, in words: 'F major scale and chords levelled up'.
export function levelledUp(pieces) {
  const kinds = new Map(); // of each key: its scale, its chords, or both
  for (const p of pieces) kinds.set(keyName(p), [...(kinds.get(keyName(p)) || []), lower(kind(p))]);
  const all = [...kinds.values()].flat(),
    alike = kinds.size > 1 && all.every(k => k === all[0]);
  const names = alike
    ? `${list([...kinds.keys()])} ${all[0] === 'scale' ? 'scales' : 'chords'}`
    : list([...kinds].map(([key, has]) => `${key} ${list(has)}`));
  return `${names} levelled up`;
}

function handsOf(p) {
  const sides = p.ev.flatMap(e => e.n.map(n => left(p, n)));
  return sides.every(Boolean) ? 'your left hand' : sides.some(Boolean) ? 'both hands' : 'your right hand';
}
// its name on the page: 'G major' alone does not say that it is a scale
export const titleOf = p =>
  (kind(p) === 'Drill' ? p.t : short(p)) + (kind(p) === 'Scale' && !/scale/i.test(p.t) ? ' scale' : '');
// p: the piece, or the step of a lesson. laps: how many rounds, when the rehearsal says so. tune: one in the same key follows
function what(p, laps, tune) {
  const then = tune ? ', then a short tune in this key' : '',
    rounds =
      {
        1: ` One round${then || ', then something else'}.`,
        3: ` Three rounds with the band${then}.`,
      }[laps] || ` Round and round with the band${then}.`;
  switch (kind(p)) {
    case 'Scale':
      return `Up and down with ${handsOf(p)}.${rounds}`;
    case 'Read':
      if (p.real) return 'A short real tune that you have not met yet. Its name comes at the end.';
      return 'A few new bars that you have never seen. Read them as you play.';
    case 'Ear':
      return 'The game plays a short tune. You find it on your piano.';
  }
  return p.hand?.text || `The whole piece, with ${handsOf(p)}.`;
}
const SKILL = {
  Scale: 'Even fingers here make the runs in every piece easier.',
  Chords: 'When your hand knows these, it can go with many songs.',
  Drill: 'Small steps now make whole pieces easy later.',
  Read: 'It is new each time, so you learn to read and not to remember.',
  Ear: 'It teaches your ear which key a sound comes from.',
};
const inGig = p => VENUE[lastOpen()].gig.includes(p.id) || VENUE[lastOpen()].own === p.id;

// the minute of the chase (js/chase/)
export const OFCHASE = {
  what: 'Today’s route to your next gig. Play a sign to swerve into its lane. A wall breaks with its chord, and a ramp wants the scale.',
  why: 'Clean scales and chords count as practice of their key. The van behind you is another band after the same booking.',
};
// how a lesson begins
export const ofNew = l => ({
  what: l.learn,
  why: `You need it for ${short(tuneOf(l))}. Hear it, find it on your piano, then read it.`,
});
// a step of lesson l
export function ofStep(l, p) {
  const goal = tuneOf(l);
  return {
    what: what(p, 3),
    why: p === goal ? `Here you use it in real music: ${l.nick}.` : p.why || SKILL[kind(p)],
  };
}
// any other piece. afterwards: when keys take turns, the last one, which a tune follows
export function ofPiece(p, laps, afterwards) {
  const k = kind(p),
    from = LESSONS.find(l => l.parts.includes(p)),
    tune = k === 'Scale' && KEYTUNE[p.of]?.map(byId).find(t => save.fin[t.id]),
    level = p.of ? levelFor(p) : 0;
  let why = SKILL[k];
  if (laps === 1) why = 'Keys take turns: it is harder than one key in a row, and it stays with you longer.';
  else if (tune) why = `${short(tune)} is in this key, so it gets easier too.`;
  else if (level && level < LEVELS) why += ' Steady rounds bring something new next time.';
  if (k === 'Tune')
    why = inGig(p)
      ? `You can play it at your ${gigNow()}.`
      : lastDay(p.id)
        ? 'You know this one. Playing it again keeps it in your fingers.'
        : from
          ? `It uses what you learned in: ${from.nick}.`
          : 'Scales and chords are for this: a whole piece.';
  return {what: what(p, laps, !!p.of && (afterwards ?? laps !== 1)), why};
}
