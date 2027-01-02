// Laps and the end of a run: the numbers, and what they prove.

import {$, cur, dreaming, flow, g, md, save, seq, src, store, to, today} from '../state.js';
import {barName, barNo, span, swung} from '../music.js';
import {chime, crash, ctx} from '../sound.js';
import {EARS} from '../content/ear.js';
import {POS, STEPS, climbed, readLine, topStep} from '../content/reading.js';
import {kind, short} from '../content/pieces.js';
import {SC1} from '../content/scales.js';
import {MEMBERS, SOLOIST} from '../content/members.js';
import {band, comeIn} from '../draw/people.js';
import {posture, showBar} from '../draw/hands.js';
import {clearPage, mark, onPage, pg} from '../draw/sheet.js';
import {ASKS, WHO, crew, say, show, spot as light} from '../draw/stage.js';
import {aim} from '../piano/mic.js';
import {
  PASS,
  canPick,
  comesAgain,
  dotsOf,
  duesBack,
  earn,
  enough,
  keepComing,
  lacks,
  learn,
  markOf,
  near,
  playThrough,
  playedToday,
  readAt,
  readOn,
  readWell,
  tomorrow,
  tunesOf,
  yours,
} from './progress.js';
import {grow, levelFor} from './keys.js';
import {
  farKeys,
  inTime as counts,
  keepPace,
  keepSlow,
  partPace,
  pickUp,
  pm,
  practising,
  slowest,
  well,
} from './modes.js';
import {change, learnt} from './change.js';
import {climb, faster, length, players, tuneComes, tuneOver} from './ladder.js';
import {
  LOOPS,
  TURN,
  breath,
  countIn,
  drill,
  drumIn,
  easeOff,
  fromTop,
  inTime,
  larger,
  secGo,
  settle,
  smaller,
  stepAgain,
  stepOver,
  stepUp,
  tellLag,
  turn,
  yours as own,
} from './lead.js';
import {
  STEADY,
  count,
  even,
  gigScore,
  hard,
  inTime as onBeat,
  lapNumbers,
  neededInTime,
  numbers,
  stars,
  tellApart,
  usual,
} from './score.js';
import {jobDone} from './jobs.js';
import {nextTune} from './after.js';
import {putUp, seqNext} from './sets.js';
import {closeRound, gotAhead, newRound, review, someGone, tellHow, weakHand} from './tale.js';
import {ago, keepFirst, taped} from './recorder.js';
import {keepTouch, touchSays, touched} from './touch.js';
import {
  alsoThen,
  cameBack,
  counted,
  eased,
  encored,
  encoring,
  facing,
  firstTime,
  isLight,
  keepLap,
  keepRung,
  lapsOver,
  leftIt,
  madeUp,
  mostLaps,
  now,
  onlySpot,
  soloed,
  steadyLaps,
  styling,
  told,
  tried,
  went,
  wentBy,
  wentOn,
} from './part.js';
import {end, keepSlips} from './clock.js';
import {buttons} from '../screens/page.js';
import {stopTeaching} from './teach.js';
import {bigEnd, upTo} from './band.js';
import {soundsIn} from './bought.js';
import {LESSONS, allOf, lesson, stepsOf} from '../content/lessons.js';
import {joined, whenOver} from '../scenes/scenes.js';
import {askName} from '../screens/bandname.js';
import {STYLES} from '../content/pop.js';
import {ROOM} from '../content/venues.js';
import {many, upper} from '../util.js';

// a new member gets a moment of their own, once the tune or the set is over
const joins = [];

// the microphone can't hear wrong keys, only that a note did not come
const slipped = n => (src === 'mic' ? `${many(n, 'note')} not heard` : many(n, 'slip'));

// Note what a finished run proved, and say so when it brings a new member. One at a time: whoever has a reason to come too waits for your next sitting.
let greeted = null; // the rehearsal or the set that brought somebody
function proved(what) {
  const was = band(),
    sitting = now || seq;
  save.band = was; // what is proved now brings nobody by itself
  if (what) save.flag[what] = 1;
  MEMBERS.forEach(({flag, dots}, i) => {
    if (dotsOf(i) === dots && near(i)) save.flag[flag] = 1;
  });
  if (!sitting || sitting !== greeted) comeIn();
  store();
  crew();
  if (band() === was) return '';
  greeted = sitting;
  joins.push(was);
  show(band());
  const {called, name, why} = MEMBERS[was];
  return ` ${called} the ${name.toLowerCase()} joins your band for good: ${why}.`;
}

// A scale or drill with a repeat sign goes round in laps. The band stays, and one more player joins after each clean lap.
// In a scale a lap also has to be steady, and the band goes up and down its ladder.
// A drill with drum (content/tune.js) has the drummer from its second lap on, and then a clean lap is one in time.
export function lap() {
  const slips = g.wrong + g.skips - g.lapMiss,
    bpm = Math.round(60 / ((g.lead ? g.per : usual(g.r.slice(g.lapR))) * g.p.q)),
    led = !!g.p.drum && g.lead,
    timed = led ? onBeat(g, g.laps.length) >= neededInTime(g.ev.length) : !g.o.scale || even(g),
    clean = well(slips, g.ev) && timed,
    spot = weakSpot(clean);
  if (clean) learnt();
  g.laps.push({clean, bpm, ...(led && {st: g.st})});
  g.lapR = g.r.length;
  g.lapMiss = g.wrong + g.skips;
  const left = mostLaps() - g.laps.length,
    over = left < 1 || lapsOver(g.laps),
    then = g.o.scale ? climb(clean, over ? -1 : spot) : '';
  if (over) {
    keepRung(g.rung);
    keepLap(g.p.of, {steady: clean, hard: g.hard, r: g.plain, ...hardest()});
    return tuneComes() ? finishLaps(true) : finish();
  }
  $('stage').classList.toggle('over', tuneOver());
  light(tuneOver() ? SOLOIST - 1 : -1);
  const fresh = g.o.scale && change(then === 'change' || (clean && left === 1)); // the last round has one too
  if (spot >= 0) return drill(spot);
  if (g.p.drum && !g.lead && src !== 'mic') return drumIn();
  // the short line first: it is all there is time to read between two rounds
  const how = clean
    ? `${g.o.scale ? 'steady' : 'clean'}, at ${bpm} beats a minute`
    : slips
      ? slipped(slips)
      : `not ${led ? 'in time' : 'steady'} yet`;
  let news = '';
  if (then === 'slower') news += 'The band slows down a little.';
  news += clean ? lapJoin() : lapLeave();
  if (g.p.change) news += ` Next: ${ASKS[g.p.change].toLowerCase()}.`;
  if (tuneOver()) news += ' The guitarist plays a tune over your chords.';
  fromTop(fresh ? g.p.bar : 0);
  if (!g.lead) mark();
  if (src === 'mic') aim(0, true);
  const stop = farKeys() && src !== 'mic' ? 'A top key ends it, or pause and leave.' : 'To end it, pause and leave.';
  say(`Round ${g.laps.length}: ${how}.`, `${news} Keep going. ${stop}`.trim());
}
// The note of a scale that was hard in this lap and in the one before. Each has its practice once in a run, and a run at most LOOPS of them. A steady lap needs none.
// Not with the microphone: it can't tell late from not heard.
function weakSpot(steady) {
  const old = g.hard;
  g.hard = g.p.change ? [] : hard(g);
  g.slipped = g.bad.has(g.hard[0]); // the hardest one went wrong, and did not only come late
  if (g.o.scale && !steady && g.stops < LOOPS && src !== 'mic')
    return g.hard.find(i => old.includes(i) && !g.drilled.has(i));
}

function lapJoin() {
  if (g.n >= players()) return '';
  const who = WHO.slice(g.n, players()).join(' and ');
  g.n = players();
  show(g.n);
  if (g.n > 1) crash(g.lead ? g.t0 + length() * g.per : ctx.currentTime); // on the first beat of the next lap
  return ` ${who} joined.`;
}

function lapLeave() {
  if (!g.o.scale || g.n <= players()) return '';
  g.n = players();
  show(g.n);
  return ` ${WHO[g.n]} stopped.`;
}

// the key of the laps that are just over: its level before and now, how many were steady, and in read how the tune after them went
// late: what was hard in the last round, as 'F' or 'chord in bar 2'. slip: it went wrong, and did not only come late. led: the band led
export let grown = null;
// How a reading line, a note drill or a round by ear went, for the result: {head, lines}. It is read out as well, as the result itself is not.
export let heardSaid = null;
export function tellHeard(x) {
  heardSaid = x;
  if (x) say(x.head, x.lines.join(' '));
}
export let missedNotes = new Set(); // the notes on the page that went wrong in the last run, for the result
export let halfMissed = new Map(); // and of a chord of which only some notes were missing, their keys
function keepMissed() {
  missedNotes = new Set([...g.bad].map(pg));
  halfMissed = someGone(g.ev, g.bad, g.gone);
}
// The run is over: a last soft chord. After a whole tune, with the big ending from the shop, the band has it too. The run ends as the last note is struck, so the band waits for its end, but not long.
const WAIT = 1.5; // seconds
function lastChord() {
  const {p, n} = g,
    now = ctx.currentTime;
  chime(p);
  if (!n || p.part || kind(p) !== 'Tune' || g.bars || g.hear || g.i < g.ev.length) return;
  if (!soundsIn(p).includes('ending')) return;
  const e = p.ev.at(-1),
    left = g.lead ? g.t0 + swung(p, e.p + e.d) * g.per - now : e.d * g.per;
  bigEnd(p, now + Math.max(0, Math.min(WAIT, left)), n);
}
// the run is over: a last soft chord, and the band stays on the stage as it was
function curtain() {
  keepMissed();
  const n = g.n;
  lastChord();
  end();
  show(n);
}

// this run finished nothing, so Next does what it did before Again
export function notDone() {
  flow.pending = flow.redo;
  flow.redo = '';
  buttons();
}

const NONE = [false, false, false];

// The song of the stop Hear it was heard, or you had enough of it.
export function heard() {
  curtain();
  counted(NONE);
  to.result(NONE);
}

let afterTune = null; // the result of the scale, while the tune after it is played
// tune: one follows. What the laps proved is saved before it, and the result comes when it is over.
function finishLaps(tune) {
  const p = g.p,
    N = g.laps.length,
    clean = g.laps.filter(l => l.clean),
    best = Math.max(0, ...clean.map(l => l.bpm)),
    old = save.best[p.id] || 0,
    won = N ? stars(gigScore([lapNumbers(g)])) : NONE;
  const steadily = g.o.scale ? 'steady' : 'clean';
  let tip = g.o.scale
    ? 'No steady round yet. Play each note with the drums.'
    : g.p.drum && g.lead
      ? 'No clean round yet. Play each note with the drums.'
      : 'No clean round yet. Slow down until every note is right.';
  if (!N) tip = 'No full round yet.';
  else if (best) tip = `Best ${steadily} round: ${best} beats a minute.`;
  const was = levelFor(p);
  if (p.of && grow(p, ...steadyLaps(p, clean.length)))
    tip += p.step
      ? ' Next time these chords ask for something new.'
      : ' The band will play more in this key next time.';
  if (best > old) {
    save.best[p.id] = best;
    tip += old ? ` New best, up from ${old}.` : ' That is your speed to beat.';
  } else if (old) tip += ` Your best: ${old}.`;
  if (g.o.scale && faster()) tip += ' The band starts a little faster next time.';
  if (best && p.side === 'r') tip += skill('scale', best);
  tip += proved(best && kind(p) === 'Chords' ? 'chords' : '');
  grown = p.of && N ? {p, was, level: levelFor(p), steady: clean.length, n: N, read: '', ...hardest()} : null;
  const over = () => {
    went(clean.length, N, `rounds ${steadily}`, grown);
    say(many(N, 'round'), tip);
    if (grown?.read) wentOn(grown.read, true);
    if (N) done(won);
    else notDone();
    to.result(won);
  };
  if (!tune) {
    curtain();
    return over();
  }
  const scale = cur,
    n = g.n,
    next = nextTune(scale, was);
  next.after = `Now a tune in ${short(scale).replace(' harmonic', '')}`;
  afterTune = {scale, over};
  chime(g.p);
  end(true);
  putUp(next);
  show(n);
  to.play();
}
// The note of the last round that was the hardest, for the result. Not with the microphone: it can't tell late from not heard.
function hardest() {
  const i = src === 'mic' ? undefined : g.hard?.[0];
  if (i === undefined) return {led: g.lead};
  const e = g.ev[i],
    names = new Set(e.n.map(n => n.s));
  return {
    led: g.lead,
    late: names.size > 1 ? `chord in bar ${barName(barNo(g.p, e.p))}` : [...names][0],
    slip: g.slipped,
  };
}
// The tune is over, or you left it: then only the scale counts.
function finishAfter() {
  const {N, bad} = numbers(g),
    {p} = g,
    {scale, over} = afterTune;
  if (grown && g.i >= g.ev.length)
    grown.read = `${p.t}: ${N - bad} of ${N} notes ${src === 'mic' ? 'heard' : 'right'}.`;
  curtain();
  putUp(scale);
  over();
}

export function finish() {
  if (g.lead) settle();
  if (g.p.after) return finishAfter();
  if (g.p.part) return finishPart(numbers(g));
  if (facing()) return finishFace();
  if (styling()) return finishStyle();
  if (kind(g.p) === 'Jam') return finishJam();
  if (!g.p.read && !dreaming() && (!g.p.loop || g.laps.length)) playedToday(g.p.id);
  if (encoring()) return finishEncore();
  if (g.p.loop && !seq) return finishLaps();
  const run = numbers(g);
  if (dreaming()) return seqNext(run, g.n); // nothing is won in a dream
  const old = save.best[run.p.id] || 0,
    best = (g.o.hand === 'b' || !!g.p.duet) && g.r.length > 0 && run.miss <= 1 && run.bpm > old;
  if (best) save.best[run.p.id] = run.bpm;
  if (!seq?.booking) keepTouch(); // there the job is measured by it
  const won = stars(gigScore([run]));
  // The bars to fix. Long notes let go too soon, where the lesson is about them: those. Ahead of the band: from where it began, as the rest came of that. Right but not in time: those out of time. A weak booking with every note right and in time: also those with a note let go too soon.
  const untimely = g.o.lead && won[0] && !won[1],
    weak = seq?.booking && !g.bad.size && count(won) < PASS,
    brief = !seq && lacks(won, run.p) === 'length';
  keepSlips(
    true,
    brief
      ? [...g.bad, ...eventsOf(g.cut)]
      : gotAhead(g)
        ? fromRush()
        : weak
          ? [...offBeat(), ...eventsOf(g.cut)]
          : untimely
            ? [...g.bad, ...offBeat()]
            : undefined,
  );
  store();
  tellApart([run]);
  run.said = review(g, run, won, src === 'mic', brief);
  run.said.tape = !seq && !!run.said.solo && taped(g);
  if (seq) finishInSet(run);
  else if (run.p.line) finishLine(run);
  else if (run.p.read) finishDrill(run);
  else finishTune(run, old, best);
}

const eventsOf = at => [...at].map(k => +k.split(':')[1]); // of lap:event
const fromRush = () => {
  const bar = i => barNo(g.p, g.ev[i].p);
  return [g.rush, ...g.bad, ...offBeat()].filter(i => bar(i) >= bar(g.rush) && bar(i) < bar(g.rush) + 4);
};
const offBeat = () => eventsOf(g.timing.keys());

// steady time through a whole tune is what brings the drummer
const provedBeat = ({p, steady, miss}) =>
  proved(p.ev.length >= 20 && steady >= 100 * STEADY && miss <= 2 ? 'beat' : '');

function finishInSet(run) {
  const was = yours(run.p);
  makeYours(run);
  keepComing(run.p, wentWell(run), !was && yours(run.p));
  pickUp(run.p, g.o.bpm, false); // a set makes no tune faster: its share is kept, as a tune without one counts as fast once it was played
  save.fin[run.p.id] = 1;
  keepMissed();
  seq.joined += provedBeat(run);
  seq.did = jobDone(seq.job, g, run);
  if (seq.booking) tellHow(run.said); // a booking says what a tune says
  lastChord();
  seqNext(run, g.n);
}

// A part of a song: its stars stand over its sign. Only the speed it got to is kept.
function finishPart(run) {
  const won = stars(gigScore([run])),
    share = (g.rate * g.o.bpm) / (g.p.bpm / g.p.q),
    isStep = kind(g.p) === 'Layer', // of its lesson, or one of the last, which counted() keeps
    good = well(g.wrong + g.skips, g.ev);
  if (g.lead && !g.p.quick && !g.p.taught && !md.bpm)
    keepPace(g.p, good || g.rate < 1 ? share : Math.max(0.6, share - 0.2)); // where its next lesson starts
  store();
  closeRound(g);
  told(g, run, won);
  curtain();
  isStep ? done(won) : counted(won);
  to.result(won);
}

// The bars that went wrong, played once more after something else (rehearsal.js). The tune keeps the stars it has.
function finishSpot(left) {
  const run = numbers(g),
    won = stars(gigScore([run])),
    played = g.laps.length > 0,
    once = !!g.laps.at(-1)?.clean,
    ok = won[0] && !left && played; // it would not go, or not a note of it was played: that is no tick
  md.slip = false;
  if (ok && well(run.bad, g.ev)) pm(g.p).slips = [];
  store();
  curtain();
  if (left || played) wentBy(run, [ok, true, true]); // its rounds go at your own speed, so only the notes count
  if (left) leftIt(once, !!pm(run.p).hard);
  counted(won);
  to.result(won);
}

function finishLine(run) {
  const {p, N, bad} = run,
    won = stars(gigScore([run])),
    ok = N - bad,
    score = Math.round((100 * ok) / N);
  curtain();
  wentBy(run, won, p.real);
  let then = '', // what comes of it
    tip = '';
  readLine(p);
  if (src !== 'mic') {
    // good: right and in time. poor: lost for much of it
    const by = climbed(won[0] && won[1], score < 60, p.most);
    if (by > 0) then = `New in your reading lines: ${STEPS[save.rs[0]].name}.`;
    else if (by < 0 && save.rs[0] < (p.most ?? STEPS.length)) then = 'The next line is a little easier.'; // where it has a limit, a step down above that changes nothing
    const next = won[0] && !p.tap && p.pi === readAt() && readOn();
    if (next) then += `${then ? ' They' : 'Your reading lines'} move on to ${POS[next][0]}.`;
    if (won[0] && !p.tap) readWell(p.pi);
    if (score < 60 && !then) tip = 'Keep going when a note is wrong.';
    skill('line', score);
    proved();
  } else tip = 'Over the microphone this does not change your lines.';
  if (then) alsoThen(then);
  const notes = `${ok} of ${N} notes ${src === 'mic' ? 'heard' : 'right first time'}.`,
    lines = [then, tip].filter(Boolean);
  tellHeard(p.real ? {head: `That was ${p.real.t}.`, lines: [notes, ...lines]} : {head: notes, lines});
  done(won);
  to.result(won);
}

function finishDrill(run) {
  const {p, miss, beat} = run,
    won = stars(gigScore([run])),
    pace = beat.toFixed(1),
    slowest = [...new Set(p.ev.map(e => e.n[0].id))]
      .filter(i => save.read[i])
      .sort((a, b) => save.read[b] - save.read[a])
      .slice(0, 3);
  curtain();
  wentBy(run, won);
  if (miss <= 2 && src !== 'mic') skill('read', +pace);
  const hard = slowest.length ? `Slowest to read: ${slowest.join(', ')}. They come up more next time.` : '';
  if (hard) alsoThen(hard);
  tellHeard({head: `${pace} seconds a note.`, lines: [`${slipped(miss)}. ${hard}`.trim()]});
  done(won);
  to.result(won);
}

// Did the tune go as it has to for being yours? Right and in time, with the band at its speed, and its long notes held where its lesson is about them. The microphone hears no more than the notes. No answer when the run could not tell.
function wentWell(run) {
  const won = stars(gigScore([run]));
  return !counts(g.p, g.o) || practising(g.p, g.o) ? undefined : enough(won, run.p);
}
// Then it is yours, and its lesson learned. With the notes right, and not in time or the long ones not held, it is played through, and by microphone that is all there is.
// A run that began fast enough and that the band slowed down below the lowest speed that counts can not make it yours, but right notes still open the road (ADR 0006).
function makeYours(run) {
  if (practising(g.p, g.o) || (!counts(g.p, g.o) && !(g.eased >= slowest(g.p)))) return;
  if (src !== 'mic' && wentWell(run)) learn(run.p);
  else if (stars(gigScore([run]))[0]) playThrough(run.p);
}

// The first whole run of a lesson tune is kept, if half of it was right. Call it before save.fin knows: one that was played before has no first run any more.
// When the tune is yours, comes back after a week or a month, and goes better than that, you can hear it: {id, when: how long ago}. If not, nothing is said (ADR 0003). By microphone the percent is another one, so there they are not compared.
function firstRun({p, N, bad}) {
  const r = Math.round((100 * (N - bad)) / N),
    first = save.firsts?.[p.id];
  if (!first) {
    if (!save.fin[p.id] && 2 * bad <= N) keepFirst(p.id, r);
    return undefined;
  }
  const back = duesBack().find(x => x.id === p.id);
  if (src === 'mic' || !back || back.missed || !['week', 'month'].includes(back.how) || r <= first.r) return undefined;
  return {id: p.id, when: ago(first.d)};
}

// The encore of a sitting (ADR 0013). Nothing is counted and nothing is said of slips. The day it was played is kept, so that another tune comes the next time, and a steady beat still brings the drummer.
function finishEncore() {
  const run = numbers(g),
    words = encored(g.p);
  store();
  curtain();
  say(words, provedBeat(run).trim());
  counted(NONE);
  to.result(NONE);
}

// The left hand you picked for a tune (facesPart() in rehearsal.js): only its name is said, and nothing of it is kept but the pick.
function finishFace() {
  const words = encored(g.p);
  curtain();
  say(words, '');
  counted(NONE);
  to.result(NONE);
}

// The four-chord loop in one of its styles (stylesPart() in rehearsal.js): the next one follows at once, with the same players. After the last one it is said what that was, and nothing of it is kept.
function finishStyle() {
  const next = STYLES[STYLES.indexOf(g.p) + 1],
    n = g.n;
  if (!next) return finishFace();
  end(true);
  flow.played = false;
  putUp(next);
  show(n);
  to.play();
}

// Bars to make up (kind Jam in content/tune.js): what was heard in them, and the printed notes that went wrong. No stars and no number, and nothing of it is kept but that the step was played.
function finishJam() {
  g.fits = 0; // the speed of a band that slowed down is not kept either
  const run = numbers(g),
    said = review(g, run, stars(gigScore([run])), src === 'mic'),
    slip = run.bad && !run.silent ? said.fix : '',
    how = {solo: said.solo || said.empty, slip, tape: !!said.solo && taped(g), none: run.silent};
  tellApart(); // the next result has nothing of the run before
  madeUp(how);
  curtain();
  say('Your solo', [how.solo, slip].filter(Boolean).join(' '));
  tellHow({...said, good: how.solo, fix: slip, tape: how.tape});
  done(null);
  to.result(NONE);
}

// old: the best speed before this run. best: this run beat it.
function finishTune(run, old, best) {
  const {p, miss, beat, bpm, steady, longs, cuts} = run,
    {r, o} = g,
    whole = o.hand === 'b' || !!p.duet, // one hand alone does not finish a lesson
    open = !yours(p),
    easy = open && practising(p, o),
    slow = r.reduce((a, b) => (b.q > a.q ? b : a), {q: 0, p: 0}),
    held = Math.max(0, longs - cuts),
    won = stars(gigScore([run])),
    signs = touched(g),
    light = isLight();
  let tip = longs ? ` Long notes held: ${held} of ${longs}. ` : ' ';
  if (slow.q > beat * 1.5 && !o.lead) tip += `Slowest spot: bar ${barName(barNo(p, slow.p))}. `;
  if (best) tip += old ? `New best speed, up from ${old}.` : 'That is your speed to beat.';
  else if (old) tip += `Best clean speed: ${old}.`;
  let back = '',
    note = '';
  // of the lessons on touch and on loud and soft: what was heard, when the notes were right
  const heard = won[0] && !easy && touchSays(g);
  if (heard) {
    run.said.touch = heard.words;
    if (heard.ok === false && run.said.fix.startsWith('Nothing')) run.said.fix = '';
  }
  if (whole) {
    if (g.fits) keepSlow(p, g.fits);
    else if (g.lead && pickUp(p, o.bpm, well(g.wrong + g.skips, g.ev) && won[1]))
      tip += ' Next time it goes a little faster.';
    if (!light) run.said.first = firstRun(run); // before keepComing(), which moves its day
    makeYours(run);
    if (!light || wentWell(run)) back = keepComing(p, wentWell(run), open && yours(p)); // the tune of a reunion is not missed, and does not come back for it
    save.fin[p.id] = 1;
  }
  store();
  kind(p) === 'Drill' ? wentBy(run, won) : went(run.N - run.bad, run.N);
  if (light) return finishLight(run, won, whole);
  if (easy) note = eased(p, easy);
  else if (whole && open) tried(run, counts(p, o), run.said);
  else {
    cameBack(run, back, run.said, won);
    note = {held: 'Still yours.', again: comesAgain(p.id)}[back] || '';
  }
  if (heard) run.said.good = heard.words; // on the result too it stands in place of what went well
  if (p.jam) soloed(run.said);
  firstTime(run.said.first);
  const late = tellLag();
  if (late) {
    note = [note, late.words].filter(Boolean).join(' ');
    alsoThen(late.words, late.check);
  }
  curtain();
  if (whole) tip += provedBeat(run);
  const {good, fix} = run.said;
  say(
    `${bpm} beats a minute`,
    `${[good, fix, note].filter(Boolean).join(' ')} ${steady}% ${o.lead ? 'in time' : 'steady'}, ${slipped(miss)}.${tip}`,
  );
  tellHow({...run.said, note, delay: late?.check, open: !yours(p)});
  if (whole) done(won);
  else notDone();
  to.result(won, null, undefined, signs);
}

// The tune of a reunion (ADR 0013): only what its page says, and no number. A steady beat still brings the drummer.
function finishLight(run, won, whole) {
  const {head, how} = now.parts[now.k].went;
  curtain();
  say([head, how].filter(Boolean).join(': '), whole ? provedBeat(run).trim() : '');
  if (whole) done(won);
  else notDone();
  to.result(won);
}

// Numbers with one entry a day each: reading speed on random notes, fastest steady scale, first-try reading. 1: more is better, -1: less is.
// The profile shows only the first. The best speed of a scale is on the page of its key.
const BETTER = {read: -1, scale: 1, line: 1};

// keep the day's best, and return in words what the entry before today was
function skill(k, v) {
  const h = (save.hist[k] = save.hist[k] || []),
    day = today(),
    last = h[h.length - 1];
  if (last && last[0] === day) {
    if ((v - last[1]) * BETTER[k] > 0) last[1] = v;
  } else {
    h.push([day, v]);
    if (h.length > 90) h.shift();
  }
  store();
  const pv = h[h.length - 2];
  return pv ? ` Last time: ${pv[1]}.` : '';
}

// The numbers on your profile, each once there is something to show. The steps are the furthest ones you came to, so they never go down.
const CABLE = 'Needs a keyboard with a cable or Bluetooth.'; // the microphone can't move this number
const row = (title, n, words, line = '') =>
  `<div class="sk"><b>${n || '–'}</b><span>${title}${words.map(w => (w ? `<small>${w}</small>` : '')).join('')}</span><svg viewBox="0 0 100 30">${line}</svg></div>`;
const stepRow = (title, k, steps, ...more) => {
  const at = `step ${k + 1} of ${steps.length}`;
  return row(title, k + 1, [src === 'mic' ? `${at}. ${CABLE}` : `${at}: ${steps[k].name}`, ...more]);
};
// was a line read with a keyboard, and a tune played back by ear? Before that a step is only a guess, and is not shown
const readOnce = () => !!save.rs || save.top?.line !== undefined || !!save.hist.line?.length;
const earOnce = () =>
  save.top?.ear !== undefined ||
  !!save.real ||
  !!save.ear[1] ||
  LESSONS.some(l => stepsOf(l).some((p, k) => kind(p) === 'Ear' && save.pd[l.id]?.[k]));
export function nums() {
  const mic = src === 'mic',
    tunes = save.unseen?.ids?.length,
    met = tunes ? `${many(tunes, 'real tune')} read` : '',
    keys = SC1.filter(levelFor).length,
    v = (save.hist.read || []).map(x => x[1]);
  return [
    readOnce()
      ? stepRow('Reading lines', topStep(), STEPS, met)
      : met
        ? row('Reading lines', 0, [mic ? CABLE : 'Play a reading line.', met])
        : '',
    earOnce() ? stepRow('By ear', Math.max(save.top?.ear ?? 0, save.ear[0]), EARS) : '',
    keys ? row('Steady keys', keys, [`${keys} of ${SC1.length}`]) : '',
    v.length ? row('Reading speed', v.at(-1), [`seconds a note${mic ? `. ${CABLE}` : trend(v)}`], curve(v)) : '',
  ].join('');
}
const trend = v => (v.length < 2 || v[0] === v.at(-1) ? '' : `, was ${v[0]}`);
function curve(v) {
  if (v.length < 2) return '<circle cx="50" cy="15" r="6" fill="currentColor"/>';
  const lo = Math.min(...v),
    hi = Math.max(...v),
    x = i => 4 + (i * 92) / (v.length - 1),
    y = n => (hi > lo ? 26 - ((n - lo) * 22) / (hi - lo) : 15);
  return `<polyline points="${v.map((n, i) => `${x(i)},${y(n)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// ---------- a stretch to practise is over ----------
// A scale or chords went round twice with note k late or wrong. The band stops, and you play the four notes around it, up to two even times in a row.
const EVEN = 2,
  ENOUGH = 4; // even or not, after so many times the scale comes back
// one time through the four notes is over
function drillEnd(ok) {
  const {drill: d} = g.sec;
  d.times++;
  d.even = ok ? d.even + 1 : 0;
  if (d.even < EVEN && d.times < ENOUGH) return secGo('Once more');
  secOver();
}
// A part of a song (content/sections.js): all of it is a stretch at your own speed first. Then it goes by in time, without a stop: slowly, and up to the real speed.
// When the slow round went well the real speed comes next. When it did not, that is enough for today: nothing goes round again, and the next time starts at that speed.
// Only the last round counts for its stars. A part of a lesson has no slow round: there one speed goes from watching to the whole tune.
// The speed of the slow round is a share of the printed speed (partPace() in modes.js), and never faster than yours.
// The piece so far has its first round with a rest in it. No note wrong, and no more than one in ten out of time: then that was it, and the round counts.
// Else the second one follows, and nothing of the first is held against you. The last one of a tune (last in growing()) always has both, so that the newest part was joined once without a rest.
function speedUp() {
  const last = g.ev.at(-1),
    {rest} = g,
    full = g.o.bpm / (g.p.bpm / g.p.q), // your speed, as a share of the printed one
    first = !g.rate,
    wait = Math.max(TURN, breath(last));
  if (!first && !rest && !well(g.wrong + g.skips, g.ev)) return finish();
  if (g.lead) settle();
  if (rest && !g.p.last && !(g.wrong + g.skips) && well(g.timing.size, g.ev)) {
    g.rest = null;
    return finishPart(numbers(g)); // and not finish(), as the round is settled already
  }
  closeRound(g);
  g.rate = first && !g.p.quick && !g.p.taught ? Math.min(1, partPace(g.p) / full) : 1; // quick: a reminder has one round in time
  const words = rest
    ? 'Now in one go'
    : g.rate < 1
      ? 'Slowly, in time'
      : full >= 1
        ? 'Full speed'
        : first
          ? 'In time'
          : 'A little faster';
  if (rest) g.rounds = [];
  g.rest = null;
  g.rounds.push(newRound(g.rate < 1));
  g.tp = 60 / (g.o.bpm * g.p.q) / g.rate;
  g.wrong = g.skips = 0;
  g.bad.clear();
  g.cut.clear();
  g.timing.clear();
  countIn(0, words, wait);
  turn(rest ? 'whole' : first ? 'drum' : 'bpm', words, wait);
}
// The practice is over, or you had enough of it: back to the tune or the scale.
// left: it was not clean in the end, and this is said about it. Then the band goes on slower, as the same speed would only bring the next stop
// own: your speed in it, when it went well and the band is too fast for you. Then the band takes that speed at once, and there is no slower round before it
function secOver(left, own) {
  const {b, drill, all: [from, to] = []} = g.sec; // b: the last note you played, which may be the end of its hardest bar only
  stopTeaching();
  g.sec = null;
  g.tint = g.bars && new Set(onPage(g.p, g.bars));
  if (g.o.lead && g.p.part) return speedUp();
  if (left) {
    easeOff();
    return inTime(from, g.ev[b], left);
  }
  if (own) {
    easeOff(own);
    return inTime(from, g.ev[b], '', true);
  }
  if (g.o.lead) return drill ? inTime(0, g.ev[b]) : stepUp(from, to, g.ev[b]);
  secGo('Now from the top');
  if (src === 'mic') aim(0, true);
}
// the button beside the pause: enough of these bars, on with the tune
export function onward() {
  if (g.step) return stepEnd(true);
  if (!g.sec) return whole();
  g.wrong = g.sec.w;
  g.skips = g.sec.s;
  secOver();
}
// The stretch went by a little slower with the band. enough: you want to go on
function stepEnd(enough) {
  const {a, b} = g.step;
  if (!enough && stepAgain()) return;
  stepOver();
  if (g.bars) return whole();
  g.tint = null;
  inTime(a, g.ev[b]);
}
// Slips in the practice stretch do not count in the result, they only decide whether it goes round again.
// It goes round until it was clean twice in a row: once can be luck. After the fifth time you go on anyway, and it comes back on a later day, so that nobody is stuck.
// When HARD rounds of it went wrong, only its hardest bar goes round, as the same task once more teaches little. That one clean twice, and all of it comes once.
// When that one goes wrong too, in a tune for two hands, one hand is yours and the band plays the other (g.sec.one): until it was clean once, or ALONE rounds of it went wrong. Then both hands again.
// A whole part of a tune is no such stretch: it goes on in time, and comes again in the tune. There four notes in five right, or two times, are enough.
const CLEAN = 2,
  MOST = 5, // of the stretch and its hardest bar together
  HARD = 2, // a number to tune
  ALONE = 2, // the same
  TIMES = 2;
// It would not go today: the tune is due from tomorrow on, and comes with these bars first (backAgain() in rehearsal.js). Another tune may come before it, and then no day is named (comesAgain()). Only the tunes of the lessons have such a day, and not that of a reunion. A scale and the chords of a key have days of their own (dues() in keys.js).
function leaveIt(p) {
  if (!isLight() && kind(p) !== 'Jam' && !p.loop && !p.added && !p.half && LESSONS.some(l => allOf(l).includes(p))) {
    tomorrow(p);
    pm(p).hard = 1;
    store();
    return comesAgain(p.id) + ' ';
  }
  return 'Enough of it for today. ';
}
// A scale has its own way to slow down, see climb() in ladder.js.
const SLOWER = 0.9, // a number to tune: under this share of the band's speed you can not keep up with it
  slower = own => (g.o.lead && !g.o.scale && own < SLOWER * g.o.bpm ? own : 0);
// Your step in these, in seconds a beat. In swing it is all the time over all the beats, as pairs that are played even have no usual step.
function ownStep(steps) {
  if (!g.p.swing) return usual(steps);
  const beats = a => {
      const k = g.ev.findIndex(e => e.p === a.p);
      return span(g.p, g.ev[k - 1].p, a.p);
    },
    sum = f => steps.reduce((all, a) => all + f(a), 0);
  return sum(a => a.q * beats(a)) / sum(beats);
}
export function secEnd() {
  const s = g.sec,
    slips = g.wrong - s.w + g.skips - s.s,
    steady = even({r: s.r, lapR: 0, ev: g.ev}),
    steps = s.r.filter(a => !a.wait); // a pause to think says nothing about your speed
  g.wrong = s.w;
  g.skips = s.s;
  if (!slips && !s.one && !s.small && steps.length > 2) s.own = 60 / (ownStep(steps) * g.p.q);
  s.r = [];
  if (s.drill) return drillEnd(!slips && steady);
  s.times++;
  s.clean = slips || s.one ? 0 : s.clean + 1; // with one hand it is not clean yet
  const clean = s.clean >= CLEAN;
  if (g.p.part ? s.times >= TIMES || slips <= (s.b - s.a + 1) / 5 : clean && !s.small)
    return secOver('', slower(s.own));
  if (s.times >= MOST || s.full) return secOver(leaveIt(g.p));
  if (!g.p.part && slips) {
    s.fails++;
    for (const i of s.bad) {
      const bar = barNo(g.p, g.ev[i].p);
      if (i >= s.a && i <= s.b) s.hard.set(bar, (s.hard.get(bar) || 0) + 1);
    }
  }
  const only = !g.p.part && !s.small && s.fails >= HARD && smaller();
  // more failed rounds than HARD: the smallest stretch there is went wrong too
  const hand = slips && s.fails > HARD && !s.alone && g.o.hand === 'b' && src !== 'mic' && weakHand(g);
  const fresh = (...a) => {
    secGo(...a, true);
    showBar(g.ev.slice(s.a, s.b + 1).flatMap(e => (own(e).length ? {...e, n: own(e)} : [])));
  };
  if (only) fresh(only, 'again', posture());
  else if (s.one && (!slips || s.alone >= ALONE)) {
    s.one = '';
    fresh('Now both hands', 'hands', '');
  } else if (hand) {
    s.one = hand;
    s.alone = 1;
    const [mine, theirs] = hand === 'l' ? ['left', 'right'] : ['right', 'left'];
    fresh(`${upper(mine)} hand only. The band plays the ${theirs}.`, mine, '');
  } else if (clean) {
    larger();
    secGo('Now all of it', 'whole', '', true);
  } else {
    if (s.one) s.alone++;
    secGo(...onceMore(s.clean, s.times));
  }
  if (src === 'mic') aim(s.a, true);
}
// what is said between two rounds, and after a second one that went wrong a word about how you sit
const onceMore = (clean, times) => [
  clean ? 'Clean. Once more' : 'Once more',
  'again',
  !clean && times > 1 ? posture() : '',
];
// The bit to fix went by once more, by the same rules. Then it goes a little slower with the band, and the whole tune follows.
export function round() {
  const slips = g.wrong + g.skips - g.lapMiss;
  g.laps.push({clean: !slips});
  const clean = g.laps.length - 1 - g.laps.findLastIndex(l => !l.clean);
  if (clean >= CLEAN) return src === 'mic' || pm(g.p).me ? whole() : stepUp(0, g.ev.length - 1, g.ev.at(-1));
  if (g.laps.length >= MOST) return whole(leaveIt(g.p));
  g.lapMiss = g.wrong + g.skips;
  g.bad.clear(); // a slip in the next round counts again
  secGo(...onceMore(clean, g.laps.length));
  if (src === 'mic') aim(0, true);
}
// left: the bit would not go today, and this is said about it
async function whole(left = '') {
  if (onlySpot()) return finishSpot(left);
  md.slip = false;
  end();
  clearPage();
  await to.play();
  if (!g) return; // no piano, and the player knows
  const slower = left && g.lead; // where you lead, the speed is yours
  if (slower) easeOff();
  if (g.lead) countIn(0, '', TURN);
  else upTo(0, TURN);
  turn('whole', `${left}Now the whole tune${slower ? ', slower' : ''}`, TURN);
}

// After a finished run in a lesson: offer the next part. In the rehearsal its own signs say what is next.
// won: the stars, or null for a step that has none
export function done(won) {
  flow.redo = '';
  if (counted(won)) return;
  const l = lesson();
  if (!l) return buttons();
  (save.pd[l.id] = save.pd[l.id] || {})[flow.part] = 1;
  if (won) earn(`${l.id}.${flow.part}`, count(won));
  else store();
  if (flow.part < l.parts.length - 1) {
    flow.pending = 'part';
    const next = stepsOf(l)[flow.part + 1];
    if (!canPick(l) || !tunesOf(l).includes(next)) $('small').textContent += ` Next: ${next.t.split(',')[0]}.`;
  } else {
    flow.pending = 'over';
    $('small').textContent += ` Lesson ${markOf(l)}.`;
  }
  buttons();
}
export function meet() {
  const first = joins.includes(0);
  joins.splice(0).forEach(i => joined(i, flow.pending === 'gig' ? flow.lastGig : ROOM));
  if (flow.taken) joined(SOLOIST, flow.lastGig, flow.taken);
  flow.taken = undefined;
  if (first) whenOver(askName); // now it is a band, and wants a name
}
// The band leads, and its last note is over.
export function over() {
  if (g.hear) g.hear();
  else if (g.step) stepEnd();
  else if (g.p.loop && !seq) lap();
  else if (g.p.part && (g.rate < 1 || g.rest)) speedUp();
  else finish();
}
