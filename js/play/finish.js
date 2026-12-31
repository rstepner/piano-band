// Laps and the end of a run: the numbers, and what they prove.

import {$, cur, dreaming, flow, g, md, save, seq, src, store, to, today} from '../state.js';
import {barName, barNo} from '../music.js';
import {chime, crash, ctx} from '../sound.js';
import {POS, climbed, readLine} from '../content/reading.js';
import {kind, short} from '../content/pieces.js';
import {MEMBERS, SOLOIST} from '../content/members.js';
import {band, comeIn} from '../draw/people.js';
import {clearPage, mark, onPage, pg} from '../draw/sheet.js';
import {ASKS, WHO, crew, say, show, spot as light} from '../draw/stage.js';
import {aim} from '../piano/mic.js';
import {
  PASS,
  dotsOf,
  earn,
  keepComing,
  learn,
  learned,
  near,
  playedToday,
  readAt,
  readOn,
  readWell,
  yours,
} from './progress.js';
import {grow, levelFor} from './keys.js';
import {farKeys, inTime as counts, keepPace, partPace, pickUp, pm, well} from './modes.js';
import {change, learnt} from './change.js';
import {climb, faster, length, players, tuneComes, tuneOver} from './ladder.js';
import {STOPS, TURN, breath, countIn, drill, fromTop, inTime, secGo, turn} from './lead.js';
import {count, even, gigScore, hard, lapNumbers, numbers, stars, tellApart, usual} from './score.js';
import {nextTune} from './after.js';
import {putUp, seqNext} from './sets.js';
import {closeRound, newRound} from './tale.js';
import {touched} from './touch.js';
import {counted, keepRung, lapsOver, mostLaps, now, onlySpot, steadyLaps, told, tried, went, wentOn} from './part.js';
import {end, keepSlips} from './clock.js';
import {buttons} from '../screens/page.js';
import {stopTeaching} from './teach.js';
import {upTo} from './band.js';
import {lesson} from '../content/lessons.js';
import {joined} from '../scenes/scenes.js';
import {ROOM} from '../content/venues.js';
import {many} from '../util.js';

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
  return ` The ${MEMBERS[was].name.toLowerCase()} joins your band for good: ${MEMBERS[was].why}.`;
}

// A scale or drill with a repeat sign goes round in laps. The band stays, and one more player joins after each clean lap.
// In a scale a lap also has to be steady, and the band goes up and down its ladder.
export function lap() {
  const slips = g.wrong + g.skips - g.lapMiss,
    bpm = Math.round(60 / ((g.lead ? g.per : usual(g.r.slice(g.lapR))) * g.p.q)),
    clean = well(slips, g.ev) && (!g.o.scale || even(g)),
    spot = weakSpot(clean);
  if (clean) learnt();
  g.laps.push({clean, bpm});
  g.lapR = g.r.length;
  g.lapMiss = g.wrong + g.skips;
  const left = mostLaps() - g.laps.length,
    over = left < 1 || lapsOver(g.laps),
    then = g.o.scale ? climb(clean, over ? -1 : spot) : '';
  if (over) {
    keepRung(g.rung);
    return tuneComes() ? finishLaps(true) : finish();
  }
  $('stage').classList.toggle('over', tuneOver());
  light(tuneOver() ? SOLOIST - 1 : -1);
  const fresh = g.o.scale && change(then === 'change' || (clean && left === 1)); // the last round has one too
  if (spot >= 0) return drill(spot);
  // the short line first: it is all there is time to read between two rounds
  const how = clean ? `${g.o.scale ? 'steady' : 'clean'} lap at ${bpm}` : slips ? slipped(slips) : 'not steady yet';
  let news = '';
  if (then === 'slower') news += 'The band slows down a little.';
  news += clean ? lapJoin() : lapLeave();
  if (g.p.change) news += ` Next: ${ASKS[g.p.change].toLowerCase()}.`;
  if (tuneOver()) news += ' The guitarist plays a tune over your chords.';
  fromTop(fresh ? g.p.bar : 0);
  if (!g.lead) mark();
  if (src === 'mic') aim(0, true);
  const stop = farKeys() && src !== 'mic' ? 'A top key ends it, or pause and leave.' : 'To end it, pause and leave.';
  say(`Lap ${g.laps.length}: ${how}.`, `${news} Keep going. ${stop}`.trim());
}
// The note of a scale that was hard in this lap and in the one before. Each has its practice once in a run, and a run at most STOPS of them. A steady lap needs none.
// Not with the microphone: it can't tell late from not heard.
function weakSpot(steady) {
  const old = g.hard;
  g.hard = g.p.change ? [] : hard(g);
  if (g.o.scale && !steady && g.stops < STOPS && src !== 'mic')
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
export let grown = null;
export let missedNotes = new Set(); // the notes on the page that went wrong in the last run, for the result
// the run is over: a last soft chord, and the band stays on the stage as it was
function curtain() {
  missedNotes = new Set([...g.bad].map(pg));
  const n = g.n;
  chime(g.p);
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
  const good = g.o.scale ? 'steady' : 'clean';
  let tip = g.o.scale
    ? 'No steady lap yet. Play each note with the drums.'
    : 'No clean lap yet. Slow down until every note is right.';
  if (!N) tip = 'No full lap yet.';
  else if (best) tip = `Best ${good} lap: ${best} beats a minute.`;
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
  grown = p.of && N ? {p, was, level: levelFor(p), steady: clean.length, n: N, read: ''} : null;
  const over = () => {
    went(clean.length, N, `laps ${good}`, grown);
    say(many(N, 'lap'), tip);
    if (grown?.read) wentOn(grown.read);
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
  if (g.p.after) return finishAfter();
  if (g.p.part) return finishPart(numbers(g));
  if (!g.p.read && !dreaming() && (!g.p.loop || g.laps.length)) playedToday(g.p.id);
  if (g.p.loop && !seq) return finishLaps();
  const run = numbers(g);
  if (dreaming()) return seqNext(run, g.n); // nothing is won in a dream
  const old = save.best[run.p.id] || 0,
    best = (g.o.hand === 'b' || !!g.p.duet) && g.r.length > 0 && run.miss <= 1 && run.bpm > old;
  if (best) save.best[run.p.id] = run.bpm;
  keepSlips(true);
  store();
  tellApart([run]);
  if (seq) finishInSet(run);
  else if (run.p.line) finishLine(run);
  else if (run.p.read) finishDrill(run);
  else finishTune(run, old, best);
}

// steady time through a whole tune is what brings the drummer
const provedBeat = ({p, steady, miss}) => proved(p.ev.length >= 20 && steady >= 75 && miss <= 2 ? 'beat' : '');

function finishInSet(run) {
  makeYours(run);
  keepComing(run.p);
  save.fin[run.p.id] = 1;
  missedNotes = new Set([...g.bad].map(pg));
  seq.joined += provedBeat(run);
  // a weak booking with every note right still needs a bit to fix: the notes out of time or let go too soon
  if (seq.booking && !g.bad.size && count(stars(gigScore([run]))) < PASS)
    keepSlips(
      true,
      [...g.timing.keys(), ...g.cut].map(k => +k.split(':')[1]),
    );
  chime(g.p);
  seqNext(run, g.n);
}

// A part of a song: its stars stand over its sign. Only the speed it got to is kept.
function finishPart(run) {
  const won = stars(gigScore([run])),
    share = (g.rate * g.o.bpm) / (g.p.bpm / g.p.q),
    isStep = kind(g.p) === 'Layer', // of its lesson, or one of the last, which counted() keeps
    good = well(g.wrong + g.skips, g.ev);
  if (g.lead && !g.p.quick && !g.p.taught) keepPace(g.p, good || g.rate < 1 ? share : Math.max(0.6, share - 0.2)); // where its next lesson starts
  store();
  closeRound(g);
  told(g, run);
  curtain();
  isStep ? done(won) : counted(won);
  to.result(won);
}

// The bars that went wrong, played once more after something else (rehearsal.js). The tune keeps the stars it has.
function finishSpot() {
  const run = numbers(g),
    won = stars(gigScore([run]));
  md.slip = false;
  if (well(run.bad, g.ev)) pm(g.p).slips = [];
  store();
  curtain();
  went(run.N - run.bad, run.N);
  counted(won);
  to.result(won);
}

function finishLine(run) {
  const {p, N, bad} = run,
    won = stars(gigScore([run])),
    ok = N - bad,
    score = Math.round((100 * ok) / N);
  curtain();
  went(ok, N, p.real && `notes right in ${p.real.t}`);
  let up = '';
  readLine(p);
  if (src !== 'mic') {
    // good: right and in time. poor: lost for much of it
    const by = climbed(won[0] && won[1], score < 60);
    if (by) up = by > 0 ? ' Your reading lines get a step harder.' : ' Your reading lines get a step easier.';
    const next = won[0] && !p.tap && p.pi === readAt() && readOn();
    if (next) up += ` They move on to ${POS[next][0]}.`;
    if (won[0] && !p.tap) readWell(p.pi);
    up += proved();
  }
  const kept = src === 'mic' ? ' Not kept: the mic cannot hear wrong keys.' : skill('line', score);
  say(
    `${score}% right first time`,
    `${p.real ? `That was ${p.real.t}. ` : ''}${ok} of ${N} notes, ${run.steady}% steady.${kept}${up}`,
  );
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
  went(run.N - run.bad, run.N);
  const last = miss <= 2 && src !== 'mic' ? skill('read', +pace) : '',
    hard = slowest.length ? ` Slowest to read: ${slowest.join(', ')}. They will come up more next time.` : '';
  say(`${pace} seconds a note`, `${slipped(miss)}.${last}${hard}`);
  done(won);
  to.result(won);
}

// The notes star in time makes a tune yours, and its lesson learned.
const makeYours = run => stars(gigScore([run]))[0] && counts(g.p, g.o) && learn(run.p);

// old: the best speed before this run. best: this run beat it.
function finishTune(run, old, best) {
  const {p, miss, beat, bpm, steady, longs, cuts} = run,
    {r, o} = g,
    whole = o.hand === 'b' || !!p.duet, // one hand alone does not finish a lesson
    open = whole && !yours(p),
    slow = r.reduce((a, b) => (b.q > a.q ? b : a), {q: 0, p: 0}),
    held = Math.max(0, longs - cuts),
    won = stars(gigScore([run])),
    signs = touched(g);
  let tip = longs ? ` Long notes held: ${held} of ${longs}. ` : ' ';
  if (slow.q > beat * 1.5 && !o.lead) tip += `Slowest spot: bar ${barName(barNo(p, slow.p))}. `;
  if (best) tip += old ? `New best speed, up from ${old}.` : 'That is your speed to beat.';
  else if (old) tip += `Best clean speed: ${old}.`;
  if (whole) {
    if (g.lead && pickUp(p, o.bpm, well(g.wrong + g.skips, g.ev))) tip += ' Next time it goes a little faster.';
    makeYours(run);
    keepComing(p);
    save.fin[p.id] = 1;
  }
  store();
  went(run.N - run.bad, run.N);
  if (open) tried(run, counts(p, o));
  curtain();
  if (whole) tip += provedBeat(run);
  say(`${bpm} beats a minute`, `${steady}% steady, ${slipped(miss)}.${tip}`);
  if (whole) done(won);
  else notDone();
  to.result(won, null, undefined, signs);
}

// three skill numbers, one entry a day each: reading speed on random notes, fastest steady scale, first-try reading
const SKILL = {
  read: ['Reading speed', 'seconds a note', -1, 'Play a Read the notes drill with 2 slips or fewer.'],
  scale: ['Scale speed', 'beats a minute', 1, 'Play a steady lap of any scale.'],
  line: ['Right first time', 'of 100 notes read', 1, 'Play a reading line.'],
};

// keep the day's best, and say what the entry before today was
function skill(k, v) {
  const h = (save.hist[k] = save.hist[k] || []),
    day = today(),
    last = h[h.length - 1];
  if (last && last[0] === day) {
    if ((v - last[1]) * SKILL[k][2] > 0) last[1] = v;
  } else {
    h.push([day, v]);
    if (h.length > 90) h.shift();
  }
  store();
  const pv = h[h.length - 2];
  return pv ? ` Last time: ${pv[1]}.` : '';
}

export const nums = () =>
  Object.keys(SKILL)
    .map(k => {
      const [title, unit, , how] = SKILL[k],
        v = (save.hist[k] || []).map(x => x[1]);
      const words = v.length ? unit + trend(v) : how;
      return `<div class="sk"><b>${v.length ? v.at(-1) : '–'}</b><span>${title}<small>${words}</small></span><svg viewBox="0 0 100 30">${curve(v)}</svg></div>`;
    })
    .join('');
const trend = v => (v.length < 2 || v[0] === v.at(-1) ? '' : `, was ${v[0]}`);
function curve(v) {
  if (!v.length) return '';
  if (v.length < 2) return '<circle cx="50" cy="15" r="6" fill="currentColor"/>';
  const lo = Math.min(...v),
    hi = Math.max(...v),
    x = i => 4 + (i * 92) / (v.length - 1),
    y = n => (hi > lo ? 26 - ((n - lo) * 22) / (hi - lo) : 15);
  return `<polyline points="${v.map((n, i) => `${x(i)},${y(n)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// ---------- a stretch to practise is over ----------
// A scale or chords went round twice with note k late or wrong. The band stops, and you play the four notes around it, up to two even times.
const EVEN = 2,
  ENOUGH = 4; // even or not, after so many times the scale comes back
// one time through the four notes is over
function drillEnd(ok) {
  const {drill: d} = g.sec;
  d.times++;
  if (ok) d.even++;
  if (d.even < EVEN && d.times < ENOUGH) return secGo('Once more');
  secOver();
}
// A part of a song (content/sections.js): all of it is a stretch at your own speed first. Then it goes by in time, without a stop: slowly, and up to the real speed.
// When the slow round went well the real speed comes next. When it did not, that is enough for today: nothing goes round again, and the next time starts at that speed.
// Only the last round counts for its stars. A part of a lesson has no slow round: there one speed goes from watching to the whole tune.
// The speed of the slow round is a share of the printed speed (partPace() in modes.js), and never faster than yours.
function speedUp() {
  const last = g.ev.at(-1),
    full = g.o.bpm / (g.p.bpm / g.p.q), // your speed, as a share of the printed one
    first = !g.rate,
    wait = Math.max(TURN, breath(last));
  if (!first && !well(g.wrong + g.skips, g.ev)) return finish();
  closeRound(g);
  g.rate = first && !g.p.quick && !g.p.taught ? Math.min(1, partPace(g.p) / full) : 1; // quick: a reminder has one round in time
  const words = g.rate < 1 ? 'Slowly, in time' : full >= 1 ? 'Full speed' : first ? 'In time' : 'A little faster';
  g.rounds.push(newRound(g.rate < 1));
  g.tp = 60 / (g.o.bpm * g.p.q) / g.rate;
  g.wrong = g.skips = 0;
  g.bad.clear();
  g.cut.clear();
  g.timing.clear();
  countIn(0, words, wait);
  turn(first ? 'drum' : 'bpm', words, wait);
}
// The practice is over, or you had enough of it: back to the tune or the scale.
function secOver() {
  const {a, b, drill} = g.sec;
  stopTeaching();
  g.sec = null;
  g.tint = g.bars && new Set(onPage(g.p, g.bars));
  if (g.o.lead && g.p.part) return speedUp();
  if (g.o.lead) return inTime(drill ? 0 : a, g.ev[b]);
  secGo('Now from the top');
  if (src === 'mic') aim(0, true);
}
// the button beside the pause: enough of these bars, on with the tune
export function onward() {
  if (!g.sec) return whole();
  g.wrong = g.sec.w;
  g.skips = g.sec.s;
  secOver();
}
// Slips in the practice stretch do not count in the result, they only decide whether it goes round again.
// It need not be perfect: four notes in five right is good enough, and after the second time you go on anyway.
const TIMES = 2;
export function secEnd() {
  const s = g.sec,
    slips = g.wrong - s.w + g.skips - s.s,
    steady = even({r: s.r, lapR: 0, ev: g.ev});
  g.wrong = s.w;
  g.skips = s.s;
  s.r = [];
  if (s.drill) return drillEnd(!slips && steady);
  if (++s.times < TIMES && slips > (s.b - s.a + 1) / 5) {
    secGo('Once more');
    if (src === 'mic') aim(s.a, true);
    return;
  }
  secOver();
}
// The bit to fix is over: as good as a practice stretch has to be, or twice, and the whole tune follows.
export function round() {
  const slips = g.wrong + g.skips - g.lapMiss;
  g.laps.push({clean: !slips});
  if (g.laps.length >= TIMES || slips <= g.ev.length / 5) return whole();
  g.lapMiss = g.wrong + g.skips;
  g.bad.clear(); // a slip in the second round counts again
  secGo('Once more');
  if (src === 'mic') aim(0, true);
}
async function whole() {
  if (onlySpot()) return finishSpot();
  md.slip = false;
  end();
  clearPage();
  await to.play();
  if (!g) return; // no piano, and the player knows
  if (g.lead) countIn(0, '', TURN);
  else upTo(0, TURN);
  turn('whole', 'Now the whole tune', TURN);
}

// After a finished run in a lesson: offer the next part. In the rehearsal its own signs say what is next.
export function done(won) {
  flow.redo = '';
  if (counted(won)) return;
  const l = lesson();
  if (!l) return buttons();
  (save.pd[l.id] = save.pd[l.id] || {})[flow.part] = 1;
  earn(`${l.id}.${flow.part}`, count(won));
  if (flow.part < l.parts.length - 1) {
    flow.pending = 'part';
    $('small').textContent += ` Next: ${l.parts[flow.part + 1].t.split(',')[0]}.`;
  } else {
    flow.pending = 'over';
    $('small').textContent += ` Lesson ${learned(l) ? 'learned' : 'played'}.`;
  }
  buttons();
}
export function meet() {
  joins.splice(0).forEach(i => joined(i, flow.pending === 'gig' ? flow.lastGig : ROOM));
  if (flow.taken) joined(SOLOIST, flow.lastGig, flow.taken);
  flow.taken = undefined;
}
// The band leads, and its last note is over.
export function over() {
  if (g.hear) g.hear();
  else if (g.p.loop && !seq) lap();
  else if (g.p.part && g.rate < 1) speedUp();
  else finish();
}
