// The part of the rehearsal that is on, as the runs and the screens see it: how long it is, whether the band stays, how it went, and where the way back leads. rehearsal.js makes the parts and shows them.

import {cur, flow, g, save, seq, src, to} from '../state.js';
import {barName, barNo} from '../music.js';
import {short} from '../content/pieces.js';
import {esc} from '../draw/art.js';
import {brings, levelledUp} from './why.js';
import {fixBars, slowest} from './modes.js';
import {tale, verdict} from './tale.js';
import {LESSONS, lesson} from '../content/lessons.js';
import {earn, goalFor, yours} from './progress.js';
import {count, needed} from './score.js';
import {buttons} from '../screens/page.js';

// k: the part that is on, or comes next while the signs are up. ready: the piano is there, so the rehearsal has begun. just: the part played just now.
// Each part has its sign, a name for a screen reader, and go() to play it. done: it was played to its end.
// what, why: the lines that tell about it. fresh(): its piece, when that is new every time. member: it can bring the next one. won: the stars of the step. bit: a part of the tune that comes after it.
// lesson: the one that is on, if there is one. big: the big piece whose last layers these are. place: the venue, or the id of the song you added, whose road it was tapped on, and where it leads back to. chosen: you chose the piece yourself. job: the booking this is the lesson for. gig: the venue whose gig comes last. plan(): the warm-up makes its parts once more when the piano is there. day: 'today' for the sitting of today, or 'more' for a lesson after it.
// hands: where the hands go at its start (content/fingers.js). went: how it went, {head: which part, how: in a few words, good: most of it was right, read: more about it, fine: and that is nothing to fix}. story: the same for a part of a tune (tale.js). seen: it was shown and played already. as: what it is made from, to make it again tomorrow or after a reload (day.js). real: the gig itself, so it waits for you. listen: the band plays it, and you listen. tried: a try at a tune that was not yours yet, {ok: notes right, again: it comes once more now}. taught: a part of a tune. recap: the tune whose parts you can have first, when you come back to it.
export let now = null;
export const setNow = x => {
  now = x;
};
export const rehearsing = () => !!now;
export const forBooking = () => !!now?.job;
export const forGig = () => now?.gig !== undefined;
export const toShow = () => forBooking() || forGig(); // the last part is the real thing
// the piece you chose itself, not a part of it
export const choseIt = () => !!now?.chosen && now.k === now.parts.length - 1 && !now.parts[now.k].bit;
// One step back from here: the page where you chose, or the road. A function that goes there, also when the rehearsal is over by then.
export function wayBack() {
  const {gig, job, place = gig, chosen, day} = now || {};
  if (day) return to.front;
  if (job) return to.openBookings;
  if (place !== undefined) return () => to.openPlace(place);
  return chosen ? to.openList : to.openRehearsal;
}
// what the way back is called: your career, or the road of the song
export const wayName = () =>
  now?.day ? 'Home' : now?.place === undefined ? 'Rehearsal' : typeof now.place === 'string' ? 'Song' : 'Career';
export const seenIt = () => !!now?.parts[now.k]?.seen;
export const listening = () => !!now?.parts[now.k]?.listen;
export const freshPiece = () => now?.parts[now.k]?.fresh?.();
// is this the piece for the next member of the band?
const forMember = () => !!now?.parts[now.k]?.member;
// where the back button leads while something is played
export const wayOut = () =>
  seq?.booking || forBooking() || flow.pending === 'booking'
    ? to.openBookings
    : seq?.v !== undefined || flow.pending === 'gig'
      ? to.path
      : rehearsing()
        ? wayBack()
        : to.front;

// ---------- its laps ----------
// how many laps of a scale one run has: the warm-up is over sooner
export const mostLaps = () => now?.parts[now.k]?.laps ?? 6;
const mixing = () => !!now?.parts[now.k]?.mix;
// how many rounds the band has to come in: those of the run, or of all the keys that take turns
export const rounds = () => (mixing() ? now.parts.filter(p => p.mix).length : mostLaps());
// A step of a lesson. The warm-up has none, though a lesson stays picked meanwhile.
const inLesson = () => (now ? !!now.parts[now.k]?.step : !!lesson());
// Does a tune follow the scale? Not in a lesson, where the next step comes, nor on the road of a song you added. When keys take turns, only the last one has it.
export const tuneLast = () => !inLesson() && !now?.song && (!mixing() || !!now.parts[now.k].tune);
// The band stays on from one key to the next: how far it is up its ladder.
export const keepRung = rung => {
  if (mixing()) now.rung = rung;
};
export const rungNow = () => (mixing() && now.rung) || 0;
// So many steady laps of this key, and how many it needs to grow. Rounds with another key between them add up, and two are enough.
export function steadyLaps(p, n) {
  if (!mixing()) return [n];
  now.steady ||= {};
  now.steady[p.of] = (now.steady[p.of] || 0) + n;
  return [now.steady[p.of], 2];
}
// Laps for a new member are over after the first good one, or after three.
export const lapsOver = laps => forMember() && (laps.at(-1).clean || laps.length > 2);
// how many there are at the most
export const lapsLeft = done => (forMember() ? 3 : mostLaps()) - done;

// ---------- how it went ----------
// How it went: ok of n notes were right, or laps. It counts either way, and then the page of the next one says so.
// grown: the key of these laps (finish.js).
export function went(ok, n, what = 'notes right', grown) {
  const part = now?.parts[now.k];
  if (!part) return;
  if (src === 'mic') what = what.replace(/right|clean/, 'heard'); // it can't hear wrong keys
  if (grown?.level > grown?.was) {
    (now.grew ||= []).push(grown.p);
    part.went = {head: levelledUp([grown.p]), how: `Next time: ${brings(grown.p, grown.level)}`};
    return;
  }
  part.went = {
    head: part.name,
    how: part.mix ? (ok ? 'A steady round' : 'Not steady yet') : `${ok} of ${n} ${what}`,
    good: part.mix ? ok > 0 : ok >= 0.75 * n,
  };
}
// and what is said after that. fine: it is nothing to fix, as about the tune that followed a scale
export function wentOn(words, fine) {
  const part = now?.parts[now.k];
  if (part?.went) Object.assign(part.went, {read: words, fine});
}
// it was too slow, or without the band
export const noTry = p => wentOn(`It counts with the band, at ${slowest(p)} beats a minute or more.`);
// The tune of a lesson, or a whole song you added, that was not yours before this run. Call it after went(), while the run is still there. counts: it was in time, and not too slow. If not, it was no try.
export function tried(run, counts) {
  const part = now?.parts[now.k];
  if (!part) return;
  const {p, N, bad} = run,
    was = part.tried?.ok,
    l = goalFor(p.id);
  part.tried = counts ? {ok: N - bad, again: !yours(p) && was === undefined} : null;
  if (!counts) return noTry(p);
  const bars = [...g.bad].map(i => barNo(p, g.ev[i].p)).sort((a, b) => a - b),
    times = b => bars.filter(x => x === b).length,
    worst = bars.reduce((a, b) => (times(b) > times(a) ? b : a), bars[0]),
    fix = fixBars(p, 'b'), // these are played slowly, and the worst one is not always there
    most = fix.includes(worst),
    some = most ? [worst] : bars.filter(b => fix.includes(b));
  Object.assign(
    part.went,
    verdict({
      name: esc(short(p)),
      ok: N - bad,
      n: N,
      need: needed(N),
      was,
      from: barName(some[0]),
      to: barName(some.at(-1)),
      most,
      can: l ? l.can || `You used it in real music: ${l.nick}.` : 'You can play it from start to end.',
      added: !!p.added,
      more: !!l && l !== LESSONS.at(-1),
      mic: src === 'mic',
    }),
  );
}
// The same for a part of a tune: it has a page of its own.
export function told(run, numbers) {
  const part = now?.parts[now.k];
  if (part?.taught) part.story = tale(run, numbers, {again: part.seen, comesBack: part.bit, mic: src === 'mic'});
}
// The part was played. True when it was not the step of the lesson: then it is only that piece that gets its stars.
export function counted(won) {
  if (!now) return false;
  const part = now.parts[now.k];
  part.done = true;
  part.learns?.();
  if (part.spot) return true;
  if (part.step) {
    part.won = won;
    return false;
  }
  for (const l of LESSONS) {
    const k = l.parts.indexOf(cur);
    if (k >= 0 && save.pd[l.id]?.[k]) earn(`${l.id}.${k}`, count(won));
  }
  if (choseIt()) {
    flow.pending = 'chosen'; // Next leads back to where you chose it
    buttons();
  }
  return true;
}
export const onlySpot = () => !!now?.parts[now.k]?.spot;
