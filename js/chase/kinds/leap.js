// The road is out in all three lanes, and a ramp leads over the hole. Each board is a note of the scale, played on its beat: then you fly over.
// It is the scale of the run for the hand whose turn it is: five notes first, then the octave up, down, and both (ramp() in inkey.js). After a run that ended on the way up it begins with the way down (practice.js). One you did not get over comes again.
// On some ramps the band is away: it stops after your first note and is back on the beat where you land, and nothing else gives the beat either.
// The small yellow ramp in a free lane is another thing (lanes.js).

import {crash, ctx, hat} from '../../sound.js';
import {levelOf} from '../../play/keys.js';
import {five, ramp} from '../inkey.js';
import {forget, held} from '../known.js';
import {mark, per, pos, right, show, wrong} from '../moves.js';
import {leap} from '../picture/leap.js';
import {gap, same} from '../road.js';
import {task} from '../route.js';

const NEAR = 0.5, // beats: a note this much too early or too late still counts
  SLIPS = 0.4, // so many wrong keys for each note are forgiven: two for five notes, six for fifteen
  FAST = 5, // from this level of the key on there are two notes a beat. At the one before it both hands are still new
  WARN = 4, // beats to read the sign before the first note
  HIGH = 0.28, // lanes: the upper end of the ramp
  LONG = 1, // beats from its foot to its upper end
  WAY = 0.25, // seconds: without the band your first note may move your place so much later, and
  SOON = 0.05; // so much earlier, as in the tunes (js/play/lead.js)

// beats from the first note to the last
const span = it => (it.notes.length - 1) * it.every;
// the beat of note i. The last one is on the beat where you get there, and without the band all of them go by your own first note
const due = (it, i) => it.beat - span(it) + i * it.every + it.shift;
const over = it => it.at === it.notes.length;
// notes that may be missing: none of five, one of eight, three of fifteen
const spare = it => Math.floor((it.notes.length - 3) / 4);
const isLost = it => it.did.filter(ok => !ok).length > spare(it) || it.bad > SLIPS * it.notes.length;

// The note that lights up as the one to play now, or -1. Without the band only the first one does, until its beat.
function lit(it, p) {
  if (over(it) || p < due(it, it.at) - NEAR) return -1;
  return it.alone && (it.at || p > it.beat - span(it)) ? -1 : it.at;
}
// what the sign says now. done: how many notes are over, did: which of them were played, due: the one to play now
function tell(it, run, p) {
  const [sign] = run.signs.list,
    now = lit(it, p),
    state = isLost(it) ? 'slip' : over(it) ? 'hit' : it.at || p >= due(it, 0) - NEAR ? 'now' : '',
    done = it.at;
  if (sign.done === done && sign.due === now && run.signs.state === state) return;
  Object.assign(sign, {done, due: now, did: it.did});
  mark(run, state);
}
// notes whose time is over. The ones after them can still be played, for practice.
function miss(it, p, run) {
  while (!over(it) && p > due(it, it.at) + NEAR) {
    it.did[it.at++] = false;
    it.slips++;
    if (run) forget(run);
  }
}
// The other hand, for the note that was played last: with both hands each note wants two keys with its name. One of them holds the board, as a small keyboard may not have the other,
// but only with both is the scale clean (thin in practice.js).
function second(it, m, off, late) {
  if (!it.first || m === it.first || !same(m, it.first) || off > NEAR) return false;
  it.pairs++;
  it.gaps[it.at - 1] = late;
  it.first = 0;
  return true;
}
const fresh = it =>
  Object.assign(it, {at: 0, did: [], offs: [], gaps: [], bad: 0, first: 0, pairs: 0, shift: 0, was: it.beat});
// how high the rider is on the ramp, so many beats before its end, as a moment of the jump (picture/rider.js): the way up goes over into the flight
const RIDER = 0.44 * 0.9; // lanes: how high a jump goes
const climb = left => 1 - Math.asin((HIGH / RIDER) * (1 - Math.max(0, left) / LONG)) / Math.PI;

export default {
  id: 'leap',
  comes: run => task(run).kind === 'leap',
  // sign: what it asks for, of the scale or to read. ids: of its notes (known.js), scale: it is a run of the scale, both: for both hands. first: the key of the last note, while the other hand may still come, pairs: notes with both.
  // notes: of the scale. every: beats from one to the next. at: the one that comes next, did: which were played, offs: seconds from the beat of each, gaps: seconds from one hand to the other, bad: wrong keys. was: the beat it had when it began
  // alone: the band is away from the first note to the landing. shift: so many beats later all notes are expected, as your first one was late
  make(run) {
    const {n, key, lane, rnd} = run,
      scale = task(run).of === 'scales',
      sign = scale
        ? ramp(key, run.rung || 0, run.rung === run.from)
        : {notes: five(key, Math.floor(n / 8), rnd), low: false, k: key.k, row: true},
      {notes, ids} = sign,
      every = levelOf(key.of) < FAST ? 1 : 0.5,
      // the beat of the obstacle before is given out already, so the hats begin after it
      room = Math.max(0, Math.floor(WARN + (notes.length - 1) * every) + 1 - gap(run.level));
    return {free: [], lane, sign, scale, alone: !!sign.alone, both: sign.side === 'b', notes, ids, every, room};
  },
  ask(it, run) {
    fresh(it);
    show(run, [{...it.sign, blank: it.ids && !it.alone && held(run, it.ids), done: 0, due: -1, name: 'Ramp'}], true);
  },
  tick(it, left, run) {
    const p = it.beat - left;
    // after a pause it comes a bar later (breathe() in run.js), and begins anew
    if (it.was !== it.beat) fresh(it);
    miss(it, p, run);
    tell(it, run, p);
    if (left < LONG && !isLost(it)) run.jump = climb(left);
  },
  // the hats count to the first note
  sound(it, left, {t}) {
    const before = left - span(it);
    if (before > 0 && before <= WARN) hat(t, 0.5);
  },
  away: (it, left) => it.alone && left > 0 && left < span(it),
  key(it, key, run) {
    const p = pos(run, key.t);
    miss(it, p, run);
    if (it.both && second(it, key.m, p - due(it, it.at - 1), (p - due(it, it.at - 1)) * per(run) - it.offs.at(-1)))
      return right(run, {...key, note: it.notes[it.at - 1], sign: run.signs.list[0]});
    if (over(it)) return wrong(run, key);
    const note = it.notes[it.at];
    let off = p - due(it, it.at);
    if (!same(key.m, note.m)) {
      if (p >= due(it, 0) - NEAR) it.bad++;
      wrong(run, key);
    } else {
      right(run, {...key, note, sign: run.signs.list[0]});
      // tried out before its time: it still has to come
      if (off >= -NEAR) {
        // your first note says where your place is
        if (it.alone && !it.offs.length) {
          it.shift = Math.max(-SOON, Math.min(WAY, off * per(run))) / per(run);
          off -= it.shift;
        }
        it.did[it.at++] = true;
        it.first = key.m;
        it.offs.push(off * per(run));
      }
    }
    tell(it, run, p);
  },
  reach(it, run) {
    miss(it, Infinity);
    it.thin = it.both && it.pairs < it.notes.length;
    if (isLost(it)) return false;
    if (it.scale) run.rung++;
    // how far from the beat on the whole, below 0 when mostly early
    const sum = it.offs.reduce((a, b) => a + b, 0),
      far = it.offs.reduce((a, b) => a + Math.abs(b), 0);
    it.off = (Math.sign(sum) * far) / it.offs.length;
    run.last = it.notes.at(-1).s[0];
    run.jump = climb(0);
    crash(ctx.currentTime);
    return true;
  },
  draw(it, z) {
    leap(it, z, {long: LONG, high: HIGH, now: lit(it, it.beat - z)});
  },
};
