// What a piece practises and why, in one or two short lines: they stand on the page before it starts (play/rehearsal.js). Also what a key brings as it grows, for the wheel of keys (screens/rehearse.js).

import {save, src, today} from '../state.js';
import {left} from '../music.js';
import {LESSONS, allOf} from '../content/lessons.js';
import {ALL, KEYTUNE, byId, kind, short} from '../content/pieces.js';
import {VENUE, gigInText, nameInText} from '../content/venues.js';
import {LEVELS, canGrow, levelFor} from './keys.js';
import {canPick, careerAt, lastDay, lastOpen, tuneOf, tunesOf} from './progress.js';
import {list, lower} from '../util.js';

// what a key brings when it grows to this level (play/keys.js): a scale in the hand that comes next and what the band plays with it, chords with a new thing to do
const BRINGS = {
  scale: ['', 'your left hand', 'a walking bass', 'harder tunes', 'both hands together', 'tunes at full speed'],
  chords: ['', 'note by note', 'three shapes', 'both hands', 'from hand to hand', 'with a seventh'],
};
export const brings = (p, level) => BRINGS[p.of.startsWith('ch') ? 'chords' : 'scale'][level];

export const gigNow = () => gigInText(lastOpen());
// On the way back up after a lower result in the test: where to. There a count of lessons before the next gig would be wrong. '' for everybody else.
export const backUp = () => (careerAt() < lastOpen() ? `On your way back to ${nameInText(lastOpen())}.` : '');

// What the whole road has taught you, for the page after the finale: only what the save shows. keys: how many you have begun, as your profile counts them
const WORTH = 4; // fewer keys than this are not worth a number
export function youCan(keys) {
  const can = [
    `You play both hands${keys < WORTH ? '' : ` in ${keys} keys`}`,
    ...(Object.keys(save.lines || {}).length ? ['read new music'] : []),
    'play with a band',
  ];
  return save.song ? `${can.join(', ')}, and wrote a song.` : `${list(can)}.`;
}

// 'F major', for its scale and for its chords
export const keyName = p =>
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
// A line on the page that names the band. By microphone you lead and it does not, and that is known only once the page is up.
export const withBand = what => (src === 'mic' ? what.replace(/(rounds|Round and round) with the band/, '$1') : what);
const drills = p => kind(p) === 'Read' && !p.line; // one note at a time, in READ of content/reading.js. Not a round by ear, which is new every time too
// a tune you have played that is in the key of scale p
const tuneIn = p => kind(p) === 'Scale' && KEYTUNE[p.of]?.map(byId).find(t => save.fin[t.id]);
// How many days ago p was last played, or anything else of its key. Nothing when that is not known.
const SOME = 3, // days from which the page says it
  MANY = 15; // and from which it does not count them any more
function daysAgo(p) {
  const alike = p.of ? ALL.filter(x => x.of === p.of) : [p],
    last = [save.keys?.[p.of]?.day, ...alike.map(x => lastDay(x.id))].filter(Boolean).sort().at(-1);
  return last && Math.round((Date.parse(today()) - Date.parse(last)) / 864e5);
}
// Why p comes today, in one short line, or '' when there is nothing to say. The days are those of the piece, never those you missed (ADR 0003).
// steady: on the second visit to a key, how many steady rounds it has had in this warm-up. The first visit has said the rest.
export function reason(p, steady) {
  const grows = steady && canGrow(p);
  if (steady !== undefined) return grows ? 'One steady round already. One more takes it up.' : '';
  const tune = tuneIn(p),
    days = daysAgo(p);
  if (tune) return `${short(tune)} is in it.`;
  if (days >= MANY) return 'It has been a while.';
  if (days >= SOME) return `Not played for ${days} days.`;
  return p.of && !levelFor(p) && days === undefined ? 'New to you.' : '';
}
// p: the piece, or the step of a lesson. laps: how many rounds, when the rehearsal says so. tune: one in the same key follows. picked: the page says why it comes today, and that takes the place of "then something else"
function what(p, laps, tune, picked) {
  const then = tune ? ', then a short tune in this key' : '',
    rounds =
      {
        1: picked && !then ? '' : ` One round${then || ', then something else'}.`,
        3: ` Three rounds with the band${then}.`,
      }[laps] ?? ` Round and round with the band${then}.`;
  switch (kind(p)) {
    case 'Scale':
      return `Up and down with ${handsOf(p)}.${rounds}`;
    case 'Read':
      if (drills(p)) return 'Random notes on the staff. Find each one on your piano.';
      if (p.real) return 'A short real tune that you have not met yet. Its name comes at the end.';
      return 'A few new bars that you have never seen. Read them as you play.';
    case 'Ear':
      return 'The game plays a short tune. Sing it in your head, then find it on your piano.';
    case 'Fits':
      return 'The flute plays a bar. You try a chord, and hear the bar again over it.';
    case 'Jam':
      return p.hand?.text || 'The band plays, and you make up your own tune over it.';
  }
  return p.hand?.text || `The whole piece, with ${handsOf(p)}.`;
}
const SKILL = {
  Scale: 'Even fingers here make the runs in every piece easier.',
  Chords: 'When your hand knows these, it can go with many songs.',
  Drill: 'Small steps now make whole pieces easy later.',
  Read: 'It is new each time, so you learn to read and not to remember.',
  Ear: 'It teaches your ear which key a sound comes from.',
  Jam: 'Who makes up a little now plays freely later.',
};
const skill = p => (drills(p) ? 'The ones you read slowly come up more often.' : SKILL[kind(p)]);
const inGig = p => VENUE[lastOpen()].gig.includes(p.id) || VENUE[lastOpen()].own === p.id;

// the minute of the chase (js/chase/)
export const OFCHASE = {
  what: 'Today’s route to your next gig. Play a sign to swerve into its lane. A wall breaks with its chord, and a ramp wants the scale.',
  why: 'Clean scales and chords count as practice of their key. The van behind you is another band after the same booking.',
};
// the tune of lesson l, or both while you have not picked one
const itsTune = l => (canPick(l) ? tunesOf(l) : [tuneOf(l)]).map(short).join(' or ');
// how a lesson begins. first: the tune whose first part comes before all else
export const ofNew = (l, first) => ({
  what: l.learn,
  why: first
    ? l.soon === false
      ? `You need it for ${short(first)}. First its slow part, then the quick notes.`
      : `You will use it right away in ${short(first)}.`
    : `You need it for ${itsTune(l)}. Hear it, find it on your piano, then read it.`,
});
// a step of lesson l
export function ofStep(l, p) {
  return {
    what: what(p, 3),
    why: p.why || (tunesOf(l).includes(p) ? `Here you use it in real music: ${l.nick}.` : skill(p)),
  };
}
const CHANGED = {
  short: ', with short notes',
  swell: ': soft, louder to the top, and soft again',
  swing: ' with a swing: long, short, long, short',
  rain: ' in the rain: play it softly',
  night: ' at night, without finger numbers',
};
// The second visit to a key in the warm-up, and what it brings: see secondVisit() in change.js.
export function ofSecond({change, late, slip}, tune) {
  if (change) return `The same key${CHANGED[change]}${tune ? ', then a short tune in this key' : ''}.`;
  const around = late.startsWith('chord') ? 'the four chords' : 'four notes'; // see hardest() in finish.js
  return `Last time the ${late} ${slip ? 'went wrong' : 'came late'}. First ${around} around it, slowly${tune ? ', then the round and a short tune in this key' : ''}.`;
}
// any other piece. afterwards: when keys take turns, the last one, which a tune follows. picked: the game picked it for today, and says why
export function ofPiece(p, laps, afterwards, picked) {
  const k = kind(p),
    from = LESSONS.find(l => allOf(l).includes(p)),
    tune = !picked && tuneIn(p), // else reason() has said it
    level = p.of ? levelFor(p) : 0;
  let why = skill(p);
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
  const does = what(p, laps, !!p.of && (afterwards ?? laps !== 1), picked);
  return {what: [does, picked && reason(p)].filter(Boolean).join(' '), why};
}
