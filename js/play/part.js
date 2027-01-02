// The part of the rehearsal that is on, as the runs and the screens see it: how long it is, whether the band stays, how it went, and where the way back leads. rehearsal.js makes the parts and shows them.

import {cur, flow, footless, g, save, seq, src, to} from '../state.js';
import {barName} from '../music.js';
import {kind, short} from '../content/pieces.js';
import {esc} from '../draw/art.js';
import {band} from '../draw/people.js';
import {brings, levelledUp} from './why.js';
import {fixBars, slowest} from './modes.js';
import {tale, tally, verdict} from './tale.js';
import {LESSONS, lesson, stepsOf} from '../content/lessons.js';
import {comesAgain, comesTomorrow, earn, goalFor, lacks, yours} from './progress.js';
import {count, needed, neededHeld, neededInTime} from './score.js';
import {buttons} from '../screens/page.js';
import {lower} from '../util.js';

// k: the part that is on, or comes next while the signs are up. ready: the piano is there, so the rehearsal has begun. just: the part played just now.
// Each part has its sign, a name for a screen reader, and go() to play it. done: it was played to its end.
// what, why: the lines that tell about it. fresh(): its piece, when that is new every time. member: it can bring the next one. won: the stars of the step. bit: a part of the tune that comes after it.
// lesson: the one that is on, if there is one. big: the big piece whose last layers these are. place: the venue, or the id of the song, whose road it was tapped on, and where it leads back to. home: it was begun on the first screen, and leads back there. chosen: you chose the piece yourself. job: the booking this is the lesson for. gig: the venue whose gig comes last. plan(): the warm-up makes its parts once more when the piano is there. day: 'today' for the sitting of today, or 'more' for a lesson after it.
// dots, crew: how many dots each member had when the day began, and how many were in the band.
// asks, said: on the last page of a day, if it asks when you will play next, and the answer that was tapped there (askWhen() in day.js).
// brief: its short name, for how it went, when name is a longer one. held: a tune that came back was played and is still yours, so its bars do not come once more.
// plays: its piece, when that is known before. picked: the game picked it for today, and its page says why (reason() in why.js). friend: its page said that a friend plays along.
// hands: where the hands go at its start (content/fingers.js). went: how it went, {head: which part, how: in a few words, good: most of it was right, well: it went well, so the page has a tick and no count, read: more about it, fine: and that is nothing to fix, mend: it says what to work on, so the page waits until you have read it, fix: only that, for where there is little room, then: what comes of it, none: not one note was right}. story: the same for a part of a tune (tale.js). seen: it was shown and played already. as: what it is made from, to make it again tomorrow or after a reload (day.js). real: the gig itself, so it waits for you. listen: the band plays it, and you listen. tried: a try at a tune that was not yours yet, {ok: notes right, or in time, or long notes held, what: which of them, again: it comes once more now, easy: that was practice, with one hand or slower}. taught: a part of a tune. leads: the first part of a tune, which the start of its lesson leads into. recap: the tune whose parts you can have first, when you come back to it. Those of a song in the songbook are on its road. or: the other tune you can have in its place. encore: the last part of a sitting, which is not judged. paper: music of your own, which the game does not hear, so the page waits until you say that you played it. faces: one tune with several left hands, of which you pick one. It is not judged either, and its page stays until you skip it. light: the tune of a reunion: how it went is not counted, and its bars do not come once more. choice: with the tune of a lesson, it is picked on this page, so the page waits. check: the tune of your last lesson, in a reunion. lost: fewer of its notes were right than it takes, and then that lesson is the day. looked: it was played, as only its first try says so.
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
// One step back from here is where you came from: the first screen, the road it was tapped on, or the page where you chose. A function that goes there, also when the rehearsal is over by then.
// The sitting of today has three ways in, and each is its way back: the career sign of the first screen, its star on the road, and in your first days the warm-up.
const wayOf = ({gig, job, place = gig, chosen, home} = {}) =>
  home
    ? to.front
    : job
      ? to.openBookings
      : place !== undefined
        ? () => to.openPlace(place)
        : chosen
          ? to.openList
          : to.openRehearsal;
export const wayBack = () => wayOf(now || {});
// where the rehearsal that is on was begun, for one that goes on from it
export const cameIn = () => ({home: now?.home, place: now?.place});
// what the way back is called: the first screen, your career, or the road of the song
export const wayName = () =>
  now?.home ? 'Home' : now?.place === undefined ? 'Rehearsal' : typeof now.place === 'string' ? 'Song' : 'Career';
export const seenIt = () => !!now?.parts[now.k]?.seen;
// it was weak, so it comes once more (tale.js)
export const wasWeak = () => !!now?.parts[now.k]?.story?.weak;
// a run that is not judged: the encore, the left hand you picked, or the loop in three styles
export const encoring = () => !!now?.parts[now.k]?.encore || facing() || styling();
export const facing = () => !!now?.parts[now.k]?.faces;
export const styling = () => !!now?.parts[now.k]?.styles;
export const isLight = () => !!now?.parts[now.k]?.light;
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
// how many rounds the band has to come in: those of the run, or of all the keys that take turns. A key in the middle of a long tune ('turn' in rehearsal.js) comes long after them and is none of these
export const rounds = () => (mixing() ? now.parts.filter(p => p.mix && p.as?.[0] !== 'turn').length : mostLaps());
// A step of a lesson. The warm-up has none, though a lesson stays picked meanwhile.
const inLesson = () => (now ? !!now.parts[now.k]?.step : !!lesson());
// Does a tune follow the scale? Not in a lesson, where the next step comes, nor on the road of a song. When keys take turns, only the last one has it.
export const tuneLast = () => !inLesson() && !now?.song && (!mixing() || !!now.parts[now.k].tune);
// The band stays on from one key to the next: how far it is up its ladder.
export const keepRung = rung => {
  if (mixing()) now.rung = rung;
};
export const rungNow = () => (mixing() && now.rung) || 0;
// How the last round of each key went, for its second visit: {steady, hard: its hard notes, r: the steps of the last steady round without a change, late, slip: see hardest() in finish.js}. Not saved: after a reload the second visit is a plain round.
export const keepLap = (of, x) => {
  if (mixing()) (now.heard ||= {})[of] = x;
};
export const lastLap = of => now?.heard?.[of];
// is this the second visit to a key, in the warm-up or the sitting?
export const secondTime = () => mixing() && !!now.parts[now.k].again;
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
  if (part.light) return void (part.went = lightly(part, ok, ok >= needed(n)));
  if (part.check) part.lost = ok < needed(n);
  if (src === 'mic') what = what.replace(/right|clean/, 'heard'); // it can't hear wrong keys
  if (grown?.level > grown?.was) {
    (now.grew ||= []).push(grown.p);
    part.went = {head: levelledUp([grown.p]), how: `Next time: ${brings(grown.p, grown.level)}`};
    return;
  }
  part.went = {
    head: part.brief || part.name,
    how: part.mix ? (ok ? 'A steady round' : 'Not a steady round yet') : `${ok} of ${n} ${what}`,
    good: part.mix ? ok > 0 : ok >= 0.75 * n,
    none: !ok && !part.mix, // nothing to praise
  };
}
// The same for the tune of a reunion, without a number. enough: of its notes were right. With none at all there is nothing to say.
const lightly = ({name}, ok, enough) =>
  ok
    ? {
        head: name,
        how: enough ? 'you still know it.' : 'your fingers remember as you play.',
        good: enough,
        well: enough,
      }
    : {head: '', how: '', none: true};
// The same for a drill, a reading line, or the bars of a tune that came once more: a tick when it went well, and if not, the count of what is short. real: the tune that the line was, as the page before it promised its name.
export function wentBy(run, won, real) {
  const part = now?.parts[now.k],
    lack = lacks(won, run.p);
  if (!part) return;
  part.went = {
    head: part.name,
    how: lack
      ? tally(run, lack, src === 'mic') + (real ? `. That was ${real.t}.` : '')
      : real
        ? `that was ${real.t}.`
        : '',
    good: !lack,
    well: !lack,
    none: run.bad >= run.N,
  };
}
// The same for a round by ear: first of its n tunes were right at the first try. none: all were left out. how: in other words, when they were no tunes.
export function heardBy(
  first,
  n,
  none,
  how = `${first} of ${n} tunes ${src === 'mic' ? 'heard' : 'right'} first time`,
) {
  const part = now?.parts[now.k];
  if (!part) return;
  part.went = {
    head: part.name,
    how,
    good: first >= 0.75 * n,
    none,
  };
}
// and what is said after that. fine: it is nothing to fix, as about the tune that followed a scale
export function wentOn(words, fine) {
  const part = now?.parts[now.k];
  if (part?.went) Object.assign(part.went, {read: words, fine});
}
// The bars of a tune would not go, so they are left for today. once: the last round had no slip, which is no fault to fix, and not yet twice in a row. again: they come again by themselves. That is left out where the day ends, as any word on what comes.
export function leftIt(once, again) {
  const went = now?.parts[now.k]?.went;
  if (!went) return;
  if (once) went.how = `${src === 'mic' ? 'heard' : 'right'} once`;
  wentOn('We leave it there.', once);
  if (again) went.then = 'These bars come again another day.';
}
// it was too slow, or without the band. near: fast enough, but slower for this run only, which is practice. slowed: the band slowed down for you, and what is said about that stays (slowsDown() in tale.js)
export function noTry(p, near, slowed) {
  const went = now?.parts[now.k]?.went;
  if (went?.slowed) return;
  if (slowed && went) went.slowed = true;
  wentOn(
    slowed ||
      (near
        ? 'That was slow practice. To learn it, play it at its own speed.'
        : `To learn it, play it with the band, at ${slowest(p)} beats a minute or faster.`),
  );
}
// It was practice for a tune that is not yours yet: with one hand, or slower for one run. It is no try, and the whole tune comes next. Returns what is said about it.
export function eased(p, how) {
  const words =
      how === 'hand'
        ? 'One hand is practice. To make it yours, play both.'
        : `That was slow practice. To make it yours, play it at ${how === 'near' ? 'its own speed' : `${slowest(p)} or faster`}.`,
    part = now?.parts[now.k];
  if (part?.went) {
    part.tried = {...part.tried, again: true, easy: true};
    part.went.then = words;
  }
  return words;
}
// The new thing of lesson l, when it was not heard in this run. The tune is yours all the same.
const unheard = l => (g.p.jam && !g.made.length ? 'You played it without a solo.' : noPedal(l));
const noPedal = l =>
  l.needs === 'pedal' && !g.foot.used
    ? `You played it without the pedal.${footless() ? ' Come back to it when you have one.' : ''}`
    : '';
// What you can do now that tune p of lesson l is yours. touch: what was heard of its new thing (touchSays() in touch.js). A tune that is listened to like that has no other praise.
const canNow = (p, l, touch) =>
  p.hears
    ? touch
    : l
      ? unheard(l) || l.can || `You used it in real music: ${l.nick}.`
      : 'You can play it from start to end.';
// The tune of a lesson, or a whole song you added, that was not yours before this run. Call it after went(), while the run is still there. counts: it was in time, and not too slow. If not, it was no try.
export function tried(run, counts, {good, fix, solo, touch}) {
  const part = now?.parts[now.k];
  if (!part) return;
  const {p, N, bad, onTime, longs, cuts} = run,
    mic = src === 'mic',
    before = part.tried?.what ? part.tried : null,
    passed = mic ? N - bad >= needed(N) : yours(p),
    // the notes come first, and then the time, and last the long notes, where the lesson is about them
    right = !mic && !passed && N - bad >= needed(N),
    brief = right && !!p.held && onTime >= neededInTime(N),
    timing = right && !brief,
    what = mic ? 'heard' : brief ? 'held' : timing ? 'in time' : 'right',
    ok = brief ? Math.max(0, longs - cuts) : timing ? onTime : N - bad,
    l = goalFor(p.id);
  part.tried = counts ? {ok, what, again: !passed && !before} : null;
  if (!counts) return noTry(p, false, g.fits && fix);
  const slow = passed ? [] : fixBars(p, 'b'); // these are played slowly now
  Object.assign(
    part.went,
    verdict({
      name: esc(short(p)),
      ok,
      n: brief ? longs : N,
      need: brief ? neededHeld(longs) : timing ? neededInTime(N) : needed(N),
      what,
      passed,
      second: !!before,
      was: before?.what === what ? before.ok : Infinity,
      ...(slow.length && {from: barName(slow[0]), to: barName(slow.at(-1))}),
      can: canNow(p, l, touch),
      added: !!p.added,
      soon: comesTomorrow(p.id),
      more: !!l && l !== LESSONS.at(-1),
      good: touch || good,
      fix,
      solo,
    }),
  );
  if (mic && passed && touch) alsoThen(touch); // there the page has words of its own
}
// A drill, or a tune that is yours: what went well, and what to work on. Of a drill that went well nothing more is said.
// A tune that came back on its day: is it still yours? held: 'held' or 'again', see keepComing() in progress.js. won: its stars. What fell short is said with its count, and how many would have been enough.
export function cameBack(run, held, {good, fix, touch}, won) {
  const part = now?.parts[now.k];
  if (part && held === 'held') part.held = true;
  if (!part?.went || part.went.well || part.light) return;
  const {p, N, bad} = run,
    ok = N - bad;
  if (held === 'held') part.went.how = `${ok} of ${N}. Still yours.`;
  else if (kind(p) !== 'Drill') part.went.how = fellShort(run, lacks(won, p)) || part.went.how; // a drill has its count from wentBy()
  const none = fix.startsWith('Nothing');
  wentOn(
    [touch || good, !none && fix].filter(Boolean).join(' '),
    none || (held !== 'again' && part.went.good && ok >= needed(N)),
  );
  part.went.mend = !none;
  part.went.fix = none ? '' : fix;
  if (held === 'again') part.went.then = comesAgain(p.id);
}
// The notes come first, then the time, and then the long notes. Nothing when it lacks none of them, or when you led: there is no beat to be in time with.
function fellShort(run, lack) {
  const {N, bad, onTime, longs} = run,
    ok = N - bad;
  if (lack === 'length') return `${tally(run, lack)}. ${neededHeld(longs)} is enough.`;
  if (lack === 'notes') return `${ok} of ${N} notes ${src === 'mic' ? 'heard' : 'right'}. ${needed(N)} is enough.`;
  if (lack !== 'time' || onTime === undefined) return '';
  const notes = bad ? `${ok} of ${N} notes right, and ${onTime}` : `All the notes, and ${onTime} of ${N}`;
  return `${notes} in time. ${neededInTime(N)} is enough.`;
}
// A tune with a solo of your own. tape: you can hear it back. empty: nothing was played in it, so a smaller one comes (rehearsal.js)
export function soloed({tape, empty}) {
  const went = now?.parts[now.k]?.went;
  if (went) Object.assign(went, {tape, empty});
}
// Bars to make up (finishJam() in finish.js). solo: the line about them. Silence in them is no slip, so without a slip on the page it went well. none: nothing was played at all. By microphone there is no line.
export function madeUp({solo, slip, tape, none}) {
  const part = now?.parts[now.k];
  if (part)
    part.went = {
      head: part.name,
      how: '',
      good: !none,
      well: !slip && !none,
      read: [solo, slip].filter(Boolean).join(' '),
      fix: slip,
      fine: !slip,
      tape,
      none,
    };
}
// A tune that came back went better than the first time, and that run can be heard: {id, when}, see firstRun() in finish.js
export function firstTime(x) {
  const went = now?.parts[now.k]?.went;
  if (went && x) went.first = x;
}
// The encore is over, or the left hand you picked, or the last of the three styles: its name, and nothing of how it went. Returns what is said.
export function encored(p) {
  const how = facing() ? ` with ${lower(p.face)}` : band() ? ', with your band' : '',
    words = styling() ? 'That was one loop in three styles.' : `That was ${short(p)}${how}.`;
  now.parts[now.k].went = {head: esc(words), how: '', good: true, well: true};
  return words;
}
// one more line at the end of it, which stays also where the day ends: went.also. delay: the button to check the delay stands beside it
export function alsoThen(words, delay) {
  const went = now?.parts[now.k]?.went;
  if (!went) return;
  went.also = [went.also, words].filter(Boolean).join(' ');
  if (delay) went.delay = true;
}
// The same for a part of a tune: it has a page of its own. One that is only a reminder (quick) does not come once more.
export function told(run, numbers, won) {
  const part = now?.parts[now.k],
    {quick} = run.p;
  if (part?.taught || (part && quick))
    part.story = tale(run, numbers, {
      lack: lacks(won, run.p),
      again: part.seen || quick,
      comesBack: part.bit,
      mic: src === 'mic',
    });
}
// The part was played. True when it was not the step of the lesson: then it is only that piece that gets its stars.
export function counted(won) {
  if (!now) return false;
  const part = now.parts[now.k];
  part.done = true;
  part.learns?.();
  if (part.spot || part.encore) return true;
  if (part.step) {
    part.won = won;
    return false;
  }
  for (const l of LESSONS) {
    const k = stepsOf(l).indexOf(cur); // not the tune you did not pick: the star stays as it is
    if (won && k >= 0 && save.pd[l.id]?.[k]) earn(`${l.id}.${k}`, count(won));
  }
  if (choseIt()) {
    flow.pending = 'chosen'; // Next leads back to where you chose it
    buttons();
  }
  return true;
}
export const onlySpot = () => !!now?.parts[now.k]?.spot;
