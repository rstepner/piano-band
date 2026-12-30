// A wall over all three lanes. Its chord breaks it, when it is played near the beat you get there on. Too early, or in another shape than the one printed, it only cracks.
// The chord is one of the key of the run, played the way the player has reached with the chords of that key: wall() in inkey.js.

import {crash, ctx, kick} from '../../sound.js';
import {levelOf} from '../../play/keys.js';
import {struck, wall} from '../inkey.js';
import {mark, per, pos, right, show, wrong} from '../moves.js';
import {burst} from '../picture/bits.js';
import {c, CREAM, box, stand, view} from '../picture/view.js';
import {holds, same} from '../road.js';
import {staff} from '../signs.js';

const EARLY = 2, // beats before the wall in which its chord breaks it
  TOGETHER = 0.35, // seconds in which the keys of a chord come down
  SHARP = 0.12; // seconds from the beat: it breaks into more pieces

// Two staves side by side, the left hand on the left.
const twoHands = ([low, ...notes], k) =>
  `<div class="hands" style="display: grid; grid-template: 100% / 7fr 10fr; height: 100%">${staff({notes: [low], low: true, k})}${staff({notes, low: false, k}, true)}</div>`;
function signOf({key, rnd}) {
  const {way, notes} = wall(key, levelOf('ch' + key.of), rnd),
    sign = {way, notes, low: false, k: key.k};
  if (way === 'row') return {...sign, row: true, done: 0, name: 'Wall'};
  return way === 'both' ? {...sign, html: twoHands(notes, key.k)} : sign;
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
  mark(run, 'hit');
  burst(run, ['#d9482b', '#e8784f', CREAM], sharp ? 60 : 34, {x: 0, wide: view.W * 0.7});
  run.shake = sharp ? 1 : 0.6;
  crash(ctx.currentTime);
  kick(ctx.currentTime);
}
export default {
  id: 'wall',
  comes: run => run.n % 4 === 3,
  // sign: its chord, and the way it is played. down: the keys of the last moment, and the beat of each. bad: note by note, there was a slip
  make: run => ({free: [], sign: signOf(run), down: [], bad: false}),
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
  reach: it => !!it.broken,
  draw(it, z) {
    if (it.broken) return;
    stand(0, z, 3.3, () => {
      c.lineWidth = 1.6;
      box(-50, -26, 100, 26, '#d9482b');
      c.beginPath();
      for (const y of [-6.5, -13, -19.5]) (c.moveTo(-50, y), c.lineTo(50, y));
      for (let r = 0; r < 4; r++)
        for (let x = -40 + (r % 2) * 7; x < 50; x += 14) (c.moveTo(x, -6.5 * r), c.lineTo(x, -6.5 * (r + 1)));
      c.stroke();
      if (!it.crack) return;
      c.strokeStyle = CREAM;
      c.lineWidth = 2;
      c.beginPath();
      [[-8, -26], [-3, -17], [-9, -11], [1, 0]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); // prettier-ignore
      c.stroke();
    });
  },
};
