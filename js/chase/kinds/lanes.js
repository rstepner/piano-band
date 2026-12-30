// Things on the road: something stands in your lane, so you always have to play. The signs of the other lanes say how to get there.

import {crash, ctx} from '../../sound.js';
import {signs} from '../deck.js';
import {mark, right, rush, show, swerve, wrong} from '../moves.js';
import {c, CREAM, PINK, PLUM, YELLOW, box, disc, poly, stand} from '../picture/view.js';
import {pick, same} from '../road.js';

const THINGS = [
  // amps in a heap
  () => {
    box(-42, -46, 84, 46, '#4a2440');
    disc(-20, -22, 14, '#e3d2c6');
    disc(20, -22, 14, '#e3d2c6');
    box(-32, -88, 64, 42, '#5b6885');
    disc(0, -67, 14, '#e3d2c6');
  },
  // the back of a parked car
  () => {
    box(-38, -12, 18, 12, PLUM);
    box(20, -12, 18, 12, PLUM);
    box(-46, -46, 92, 36, '#2f5fc8');
    poly([[-34, -46], [-26, -76], [26, -76], [34, -46]], '#bfe3dc', 4); // prettier-ignore
    disc(-34, -30, 6, '#d9482b');
    disc(34, -30, 6, '#d9482b');
  },
  // a bass drum
  () => {
    disc(0, -42, 42, '#d9482b');
    disc(0, -42, 32, CREAM);
    disc(0, -42, 9, '#d9482b');
  },
];
const ramp = () => poly([[-50, 0], [50, 0], [38, -24], [-38, -24]], YELLOW, 4); // prettier-ignore
function helmet() {
  c.fillStyle = PINK;
  c.beginPath();
  c.arc(0, -30, 32, Math.PI, 0);
  c.closePath();
  c.fill();
  c.stroke();
}

// the signs you did not play, once you are through
const SHUT = {notes: [], low: false, label: 'closed', html: '<div class="shut"></div>'};

const lanes = {
  id: 'lanes',
  comes: () => true,
  // free: the lanes you can pass in. ramp, helmet: the free lane that has one. look: which things stand there. typed: the sign you are playing, and how many of its notes you have
  make({n, lane, hat, rnd}) {
    const others = [0, 1, 2].filter(l => l !== lane),
      free = n % 2 ? [pick(rnd, others)] : others,
      treat = pick(rnd, free);
    return {
      free,
      typed: null,
      look: Math.floor(rnd() * 3),
      ...(!hat && n > 4 ? {helmet: treat} : n % 3 === 2 ? {ramp: treat} : {}),
    };
  },
  ask(it, run) {
    it.typed = null;
    show(
      run,
      signs(run, it).map((s, l) => (l === run.lane ? null : s)),
    );
  },
  key(it, key, run) {
    if (it.solved) return; // you are on your way past it, and the hand may still be busy
    const {list} = run.signs,
      {typed} = it,
      want = typed && list[typed.lane].notes[typed.k];
    if (want && same(key.m, want.m)) typed.k++;
    else {
      const lane = list.findIndex(s => s && same(key.m, s.notes[0].m)); // another sign, or this one from its start
      it.typed = lane < 0 ? null : {lane, k: 1};
    }
    const {lane, k} = it.typed || {};
    list.forEach((s, l) => s && (s.done = l === lane ? k : 0));
    if (!it.typed) {
      mark(run, 'slip');
      return wrong(run, key);
    }
    const sign = list[lane];
    mark(run, '');
    right(run, {...key, sign, note: sign.notes[k - 1]});
    if (k < sign.notes.length) return;
    run.last = sign.notes.at(-1).s[0];
    swerve(run, lane, key.t);
    if (!it.free.includes(lane)) return lanes.ask(it, run); // still in the way of something
    run.signs.list = list.map(s => (s === sign ? s : SHUT));
    mark(run, 'hit');
    rush(run, it);
  },
  reach(it, run) {
    if (!it.free.includes(run.lane)) return false;
    if (it.ramp === run.lane) {
      run.jump = 1;
      crash(ctx.currentTime);
    }
    if (it.helmet === run.lane) run.hat = true;
    return true;
  },
  draw(it, z) {
    for (const l of [0, 1, 2]) {
      if (!it.free.includes(l)) stand(l - 1, z, 0.72, THINGS[(it.look + l) % 3]);
      if (it.ramp === l) stand(l - 1, z, 0.8, ramp);
      if (it.helmet === l) stand(l - 1, z, 0.6, helmet);
    }
  },
};
export default lanes;
