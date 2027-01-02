// The rules of a run: it goes from obstacle to obstacle until the van behind you has caught you, or until its time is up. No page and no piano here: chase.js brings both.
// What an obstacle asks and does is in kinds/, what the signs say in deck.js, and all that only wants to know what happens listens (bus.js).

import {save} from '../state.js';
import {crash, ctx, snare} from '../sound.js';
import {beat} from './beat.js';
import {fire} from './bus.js';
import {kindFor} from './kinds/list.js';
import {even, far, per, pos, ride} from './moves.js';
import {CREAM, PLUM} from './picture/view.js';
import {burst} from './picture/bits.js';
import {follow, gap, seeded} from './road.js';
import {beats} from './route.js';

const LATE = 0.18, // seconds: a key this much too late still counts
  AHEAD = 0.25, // seconds that the band is given out before it sounds
  CAUGHT = 1.6, // seconds you see that it has you before the page comes
  ALONE = 2, // obstacles without the van, in the very first run
  BOARD = 10, // seconds before the end in which the board at the end of the street comes nearer
  TOP = 110, // beats a minute: no run starts faster by itself
  MOST = 12; // beats: no sign gets more time to be read

// n: the obstacles that have come. passed: those you got through. it: the one ahead, gone: the one behind you. lane: 0 to 2, x: where the rider is on the way there, from -1 to 1.
// p: the beat of this picture. rnd(): all chance of the route. signs: what is on them, look: goes up when they have to be drawn anew. last: the letter you played last.
// hat: the helmet is on. fell: seconds since the van caught you. jump, hurt, shake, boost go from 1 to 0, bits are the pieces in the air: only for the picture.
// level: how far it has got faster, row: clean obstacles in a row that count for the next step (follow() in road.js). calm: the very first run, and the van is not there yet.
// gap: how far ahead of the van you are, 0 when it has you (van.js). streak, players: clean passes in a row, and who of the band plays (band.js). key: key.js.
// focus: what it is for (route.js). known: what you need not read any more (known.js). rung, sets: how many ramps and changes of the key are done (kinds/). from: the rung it began at (practice.js). tune: the last one on the walls (walltune.js).
// beat, at: the beat to give out next and when it sounds. seg: the beats given out, as each has its own speed. t0: when the run began.
// secs: how long it lasts, if it has an end. goal: that end is the next town, and to get there is to win. near: from 0 to 1, how near the end is (picture/far.js). facts: put here what the page after the run should know.
export let run = null;
let pace = 80; // beats a minute at the start: a short run makes the next one slower

// seed: a whole number, and the route is the same each time. Each obstacle begins the chance anew, so more or fewer swerves before it change nothing. rnd: or a chance of your own.
// focus: 'scales', 'chords', 'reading', or 'mix'. key: the name of its key, as 'Am', or the one you left longest.
// secs: the run is over after so many. goal: not before you are past the obstacle ahead, and then you have won. start: its speed at the start, or faster: so many beats a minute more than usual.
// over(facts): it has come to its end.
export function begin(options = {}) {
  const {seed, rnd = Math.random, secs = 0, goal = false, start, faster = 0, over, focus = 'mix', key} = options,
    first = start ?? Math.min(TOP, pace + faster),
    t = ctx.currentTime + 0.15;
  run = {
    ...{seed, rnd, secs, goal, near: 0, over, start: first, ownStart: start === undefined},
    ...{focus, key, rung: 0, from: 0, sets: 0},
    ...{level: 0, row: 0, calm: !save.chase.route && !save.chase.runs},
    ...{n: 0, passed: 0, it: null, gone: null, facts: {}},
    ...{lane: 1, x: 0, p: -4, hat: true, fell: undefined, jump: 0, hurt: 0, shake: 0, boost: 0, bits: []},
    ...{signs: null, look: 0, asked: 0, last: ''},
    ...{beat: -4, at: t, t0: t, seg: [{b: -4, t, per: 60 / first}]},
  };
  fire('begin', {run});
  place(4);
  give();
}
// the next obstacle, so many beats after the last one
function place(from) {
  if (run.seed !== undefined) run.rnd = seeded(run.seed + run.n * 7919);
  const kind = kindFor(run),
    it = {slips: 0, off: null, ...kind.make(run), kind};
  it.beat = from + (run.n ? gap(run.level) : 4) + (it.room ?? (run.n ? Math.max(0, beats(run) - gap(run.level)) : 0));
  if (it.bar) it.beat = Math.ceil(it.beat / 4) * 4;
  run.it = it;
  kind.ask(it, run);
  // the signs are up, so now it is known what there is to read. The first one has time enough
  const read = (run.n && kind.reads?.(it, run)) || 0;
  it.beat = Math.max(it.beat, from + Math.min(MOST, Math.ceil(read / per(run))));
}
// the band is written a little ahead, one beat at a time, and each beat has one speed
function give() {
  while (run.at < ctx.currentTime + AHEAD) {
    const now = {run, beat: run.beat, t: run.at, per: per(run)},
      {it} = run;
    run.seg.push({b: now.beat, t: now.t, per: now.per});
    if (run.seg.length > 8) run.seg.shift();
    beat(now);
    it.kind.sound?.(it, it.beat - now.beat, now);
    fire('beat', now);
    run.beat++;
    run.at += now.per;
  }
}

// a key: m which, v how hard, t when, on the clock of the sound engine
export function key(m, v, t) {
  if (run && run.fell === undefined) run.it.kind.key(run.it, {m, v, t}, run);
}

function hit(it) {
  const saved = run.hat;
  burst(run, ['#c4823c', CREAM, PLUM], 26);
  run.shake = 1;
  snare(ctx.currentTime);
  run.hurt = 1;
  run.hat = false;
  if (!saved) crash(ctx.currentTime);
  fire('hit', {run, it, saved});
}
function reached(it) {
  const through = it.kind.reach(it, run);
  if (through) {
    run.passed++;
    fire('pass', {run, it, clean: !it.slips, off: it.off});
  } else hit(it);
  it.stands ??= run.d + far(run, it); // from here on it is a place on the road that lies behind you
  run.gone = it;
  run.n++;
  if (run.n >= ALONE) run.calm = false;
  Object.assign(run, follow(run, {clean: !it.slips, hit: !through}, even(run)));
  if (through && run.goal && left(run) <= 0) return finish('time');
  place(it.beat);
}
// seconds until its time is up
const left = r => r.secs - (ctx.currentTime - r.t0);
// what happens between two pictures. dt: seconds
export function step(dt) {
  const r = run;
  r.x += (r.lane - 1 - r.x) * Math.min(1, dt * 14);
  for (const k of ['shake', 'hurt', 'boost']) r[k] = Math.max(0, r[k] - dt * 2);
  r.jump = Math.max(0, r.jump - dt * 1.6);
  if (r.fell !== undefined) {
    r.fell += dt;
    if (r.fell > CAUGHT) finish('caught');
    return;
  }
  if (r.gap <= 0) {
    r.fell = 0;
    return fire('caught', {run: r});
  }
  give();
  r.p = pos(r);
  ride(r);
  if (r.secs) {
    r.near = Math.max(0, Math.min(1, 1 - left(r) / BOARD));
    if (!r.goal && left(r) <= 0) return finish('time');
  }
  const ahead = r.it.beat - r.p;
  r.it.kind.tick?.(r.it, ahead, r);
  // for a solved one no key can come too late
  if (ahead < (r.it.solved ? 0 : -LATE / per(r) - Math.max(0, r.it.shift || 0))) reached(r.it);
}
// the road you covered, ten metres a beat
export const metres = r => Math.max(0, Math.round((r.d ?? r.p) * 10));
// why: 'caught', 'time' or 'left'
function finish(why) {
  const r = run,
    facts = {
      metres: metres(r),
      ...{n: r.n, passed: r.passed, why, seed: r.seed, goal: r.goal, won: why === 'time' && r.goal},
      best: save.chase.ride || 0, // of the free runs before this one
      ...r.facts,
    };
  if (r.ownStart && why === 'caught' && r.n < 6) pace = Math.max(60, pace - 8);
  r.fast = 0; // its last picture stands still
  run = null;
  fire('over', {run: r, facts});
  r.over?.(facts);
}
// you turn off the road: the run is over here, and what you rode counts
export const endRun = () => run && finish('left');
// Gone without an end, so nobody hears of it: a run with nothing passed yet, the route of the day (daily.js keeps its metres), the one of the warm-up, and when the sound stays asleep.
export const drop = () => {
  run = null;
};

// ---------- when the clock was not ours ----------
// the run stood still for so many seconds, or a new sound engine counts from 0 again
export function shift(by) {
  run.at += by;
  run.t0 += by;
  for (const s of run.seg) s.t += by;
}
// Your hands were away: what comes next is a bar further off, at least. So a kind counts all its times from it.beat. What is solved needs no hands.
export function breathe() {
  if (run.it.solved) return;
  while (run.it.beat - run.p < 4) run.it.beat += 4;
}
