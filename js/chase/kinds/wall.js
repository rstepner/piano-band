// A wall over all three lanes. Its chord breaks it, when it is played near the beat you get there on. Too early, or in another shape than the one printed, it only cracks.
// Four of them in a row are the changes: chord 1, 4, 5 and 1 of the key of the run, one on the first beat of each bar, and the band plays them along (beat.js).
// They are played the way the player has reached with the chords of that key: changes() in inkey.js. All four are on the sign from the first wall on, so you see what comes. To read there is one alone.

import {crash, ctx, kick} from '../../sound.js';
import {levelOf} from '../../play/keys.js';
import {changes, struck} from '../inkey.js';
import {mark, per, pos, right, show, wrong} from '../moves.js';
import {burst} from '../picture/bits.js';
import {wall as draw} from '../picture/obstacles.js';
import {CREAM, view} from '../picture/view.js';
import {gap, holds, pick, same} from '../road.js';
import {task} from '../route.js';

const EARLY = 2, // beats before the wall in which its chord breaks it
  TOGETHER = 0.35, // seconds in which the keys of a chord come down
  SHARP = 0.12, // seconds from the beat: it breaks into more pieces
  FIRST = 6; // beats to read the sign before the first wall

// The sign of a wall: all its chords, and at: the one that is asked now. The four walls of the changes share the chords, and each of them keeps how it went (state).
function signOf(run) {
  const {key, rnd} = run,
    {of, k = 0} = task(run);
  if (!k || !run.changes) {
    const level = levelOf('ch' + key.of),
      {chords, ...set} = changes(key, level, run.sets || 0);
    run.changes = {
      ...set,
      // what is known is by its name alone (known.js)
      bars: (of === 'reading' ? [pick(rnd, chords.slice(0, 3))] : chords).map(c => ({
        ...c,
        state: '',
        blank: of === 'chords' && !!run.known?.has(c.id),
      })),
    };
    run.sets = (run.sets || 0) + 1;
  }
  const {bars, way, low} = run.changes,
    at = Math.min(k, bars.length - 1);
  return {bars, at, way, low, k: key.k, notes: bars[at].notes, done: 0, name: 'Wall'};
}
// Note by note, a key: is it the one that comes next? One wrong key is a slip, the second one makes you begin anew.
function next(it, m) {
  const {sign} = it;
  if (same(m, sign.notes[sign.done].m)) return !!++sign.done;
  if (it.bad) sign.done = 0;
  it.bad = !it.bad;
  return false;
}

function smash(it, run) {
  const sharp = Math.abs(it.off) < SHARP;
  it.broken = true;
  it.chord.state = 'hit';
  mark(run, 'hit');
  burst(run, ['#d9482b', '#e8784f', CREAM], sharp ? 60 : 34, {x: 0, wide: view.W * 0.7});
  run.shake = sharp ? 1 : 0.6;
  crash(ctx.currentTime);
  kick(ctx.currentTime);
}
export default {
  id: 'wall',
  comes: run => task(run).kind === 'wall',
  // sign: its chord, and the way it is played. down: the keys of the last moment, and the beat of each. bad: note by note, there was a slip
  // chord: the one it asks for, with its name. ids: of it (known.js). k: which wall of the changes it is
  make(run) {
    const sign = signOf(run),
      chord = sign.bars[sign.at],
      {k = 0} = task(run),
      room = k ? 4 - gap(run.n) : Math.max(0, FIRST - gap(run.n));
    return {free: [], sign, chord, ids: chord.ids, k, room, bar: true, down: [], bad: false};
  },
  ask: (it, run) => show(run, [it.sign], true),
  tick(it, left, run) {
    if (!it.broken && left <= EARLY && run.signs.state !== 'now') mark(run, 'now');
  },
  key(it, key, run) {
    if (it.broken) return;
    const {m, t} = key,
      p = pos(run, t),
      {sign} = it,
      {notes} = sign,
      row = sign.way === 'row',
      // both hands may have the same letter: the one in this octave, if there is one
      note = row ? notes[sign.done] : notes.find(n => m === n.m) || notes.find(n => same(m, n.m));
    (row ? next(it, m) : note) ? right(run, {...key, note, sign}) : wrong(run, key);
    it.down = [...it.down.filter(k => p - k.p < TOGETHER / per(run) && k.m !== m), {m, p}];
    const keys = it.down.map(k => k.m),
      all = row ? sign.done === notes.length : holds(keys, notes),
      good = all && it.beat - p <= EARLY && (row || struck(keys, sign));
    if (all && !good) {
      it.crack = true;
      if (row) sign.done = 0;
    }
    if (row) mark(run, run.signs.state);
    if (!good) return;
    it.off = (p - it.beat) * per(run);
    smash(it, run);
  },
  reach(it) {
    if (!it.broken) it.chord.state = 'miss';
    return !!it.broken;
  },
  draw,
};
