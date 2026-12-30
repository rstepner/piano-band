// A wall over all three lanes. Its chord breaks it, when it is played near the beat you get there on. Too early, it only cracks.

import {crash, ctx, kick} from '../../sound.js';
import {chord} from '../deck.js';
import {mark, per, pos, right, show, wrong} from '../moves.js';
import {burst} from '../picture/bits.js';
import {c, CREAM, box, stand, view} from '../picture/view.js';
import {holds, same} from '../road.js';

const EARLY = 2, // beats before the wall in which its chord breaks it
  TOGETHER = 0.35, // seconds in which the keys of a chord come down
  SHARP = 0.12; // seconds from the beat: it breaks into more pieces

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
  // sign: its chord. down: the keys of the last moment, and the beat of each
  make: run => ({free: [], sign: chord(run), down: []}),
  ask: (it, run) => show(run, [it.sign], true),
  tick(it, left, run) {
    if (!it.broken && left <= EARLY && run.signs.state !== 'now') mark(run, 'now');
  },
  key(it, key, run) {
    if (it.broken) return;
    const {m, t} = key,
      p = pos(run, t),
      {notes} = it.sign,
      note = notes.find(n => same(m, n.m));
    note ? right(run, {...key, note, sign: it.sign}) : wrong(run, key);
    it.down = [...it.down.filter(k => p - k.p < TOGETHER / per(run) && k.m !== m), {m, p}];
    if (!holds(it.down.map(k => k.m), notes)) return; // prettier-ignore
    if (it.beat - p > EARLY) return (it.crack = true);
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
