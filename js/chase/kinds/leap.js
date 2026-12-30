// The road is out in all three lanes, and a ramp of five boards leads over the hole. Each board is a note of the scale, played on its beat: then you fly over.
// The small yellow ramp in a free lane is another thing (lanes.js).

import {crash, ctx, hat} from '../../sound.js';
import {levelOf} from '../../play/keys.js';
import {five} from '../inkey.js';
import {mark, per, pos, right, show, wrong} from '../moves.js';
import {c, CREAM, PLUM, at, box, poly, stand, view} from '../picture/view.js';
import {gap, same} from '../road.js';

const NEAR = 0.5, // beats: a note this much too early or too late still counts
  SLIPS = 2, // so many wrong keys on the way up are forgiven
  FAST = 4, // from this level of the key on there are two notes a beat
  WARN = 4, // beats to read the sign before the first note
  HIGH = 0.28, // lanes: the upper end of the ramp
  LONG = 1; // beats from its foot to its upper end

// the beat of note i. The last one is on the beat where you get there
const due = (it, i) => it.beat - (it.notes.length - 1 - i) * it.every;
const over = it => it.at === it.notes.length;
const isLost = it => it.did.includes(false) || it.bad > SLIPS;

// what the sign says now. done: the notes played before the first one that was missed, due: the one to play now
function tell(it, run, p) {
  const [sign] = run.signs.list,
    gone = it.did.indexOf(false),
    now = !over(it) && p >= due(it, it.at) - NEAR ? it.at : -1,
    state = isLost(it) ? 'slip' : over(it) ? 'hit' : it.at || now === 0 ? 'now' : '',
    done = gone < 0 ? it.at : gone;
  if (sign.done === done && sign.due === now && run.signs.state === state) return;
  Object.assign(sign, {done, due: now});
  mark(run, state);
}
// notes whose time is over. The ones after them can still be played, for practice.
function miss(it, p) {
  while (!over(it) && p > due(it, it.at) + NEAR) it.did[it.at++] = false;
}
const fresh = it => Object.assign(it, {at: 0, did: [], offs: [], bad: 0, was: it.beat});
// how high the rider is on the ramp, so many beats before its end, as a moment of the jump (picture/rider.js): the way up goes over into the flight
const RIDER = 0.44 * 0.9; // lanes: how high a jump goes
const climb = left => 1 - Math.asin((HIGH / RIDER) * (1 - Math.max(0, left) / LONG)) / Math.PI;

const TEAL = '#12857b',
  GREEN = '#43931f',
  WOOD = '#c98b52';
// a point over the road, so many lanes high
const over3 = (x, z, high) => {
  const [X, Y, s] = at(x, z);
  return [X, Y - high * view.LANE * s];
};
const barrier = () => {
  box(-38, -30, 7, 30, PLUM);
  box(31, -30, 7, 30, PLUM);
  box(-46, -32, 92, 18, CREAM);
  for (const x of [-38, -8, 22]) poly([[x, -14], [x + 9, -14], [x + 17, -32], [x + 8, -32]], '#d9482b'); // prettier-ignore
};

export default {
  id: 'leap',
  comes: run => run.n % 8 === 5,
  // notes: of the scale. every: beats from one to the next. at: the one that comes next, did: which were played, offs: seconds from the beat of each, bad: wrong keys. was: the beat it had when it began
  make({n, key, lane, rnd}) {
    const every = levelOf(key.of) < FAST ? 1 : 0.5,
      notes = five(key, Math.floor(n / 8), rnd);
    return {free: [], lane, k: key.k, notes, every, room: Math.max(0, WARN + 4 * every - gap(n))};
  },
  ask(it, run) {
    fresh(it);
    show(run, [{notes: it.notes, low: false, k: it.k, row: true, done: 0, due: -1, name: 'Ramp'}], true);
  },
  tick(it, left, run) {
    const p = it.beat - left;
    // after a pause it comes a bar later (breathe() in run.js), and begins anew
    if (it.was !== it.beat) fresh(it);
    miss(it, p);
    tell(it, run, p);
    if (left < LONG && !isLost(it)) run.jump = climb(left);
  },
  // the hats count to the first note
  sound(it, left, {t}) {
    const before = left - 4 * it.every;
    if (before > 0 && before <= WARN) hat(t, 0.5);
  },
  key(it, key, run) {
    const p = pos(run, key.t);
    miss(it, p);
    if (over(it)) return wrong(run, key);
    const note = it.notes[it.at],
      off = p - due(it, it.at);
    if (!same(key.m, note.m)) {
      if (p >= due(it, 0) - NEAR) it.bad++;
      wrong(run, key);
    } else {
      right(run, {...key, note, sign: run.signs.list[0]});
      // tried out before its time: it still has to come
      if (off >= -NEAR) {
        it.did[it.at++] = true;
        it.offs.push(off * per(run));
      }
    }
    tell(it, run, p);
  },
  reach(it, run) {
    miss(it, Infinity);
    if (isLost(it)) return false;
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
    const x = it.lane - 1,
      near = z - 0.7,
      end = z + 0.4;
    poly([at(-1.65, near), at(-0.8, near + 0.08), at(0.3, near - 0.04), at(1.65, near), at(1.65, end), at(0.5, end - 0.06), at(-0.6, end), at(-1.65, end)], PLUM); // prettier-ignore
    for (const l of [-1, 0, 1]) if (l !== x && near > -0.5) stand(l, near, 0.9, barrier);
    it.notes.forEach((_, i) => {
      if (it.did[i] === false) return; // this board is out
      const [a, b] = [i / 5, (i + 1) / 5].map(k => [z - LONG + k * LONG, k * HIGH]),
        now = i === it.at && it.beat - z >= due(it, i) - NEAR;
      poly([over3(x - 0.4, ...a), over3(x + 0.4, ...a), over3(x + 0.4, ...b), over3(x - 0.4, ...b)], it.did[i] ? GREEN : now ? TEAL : WOOD, 2); // prettier-ignore
    });
    c.lineWidth = 4;
  },
};
