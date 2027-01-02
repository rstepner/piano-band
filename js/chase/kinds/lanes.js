// Things on the road: something stands in your lane, so you always have to play. The signs of the other lanes say how to get there.

import {save} from '../../state.js';
import {crash, ctx} from '../../sound.js';
import {signs} from '../deck.js';
import {mark, right, rush, show, swerve, wrong} from '../moves.js';
import {helmet, ramp, thing} from '../picture/obstacles.js';
import {pick, reading, same} from '../road.js';

// is there nothing to read on it but its first note? (known.js)
const byHeart = ({blank}) => !!blank?.slice(1).every(Boolean);
// the signs you did not play, once you are through
const SHUT = {notes: [], low: false, label: 'not played', html: '<div class="past"></div>'};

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
  // the signs that lead past it
  reads(it, run) {
    const long = it.free.map(l => run.signs.list[l]).filter(s => s && !byHeart(s));
    return long.length && reading(Math.max(...long.map(s => s.notes.length)), save.chase.look);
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
      if (!it.free.includes(l)) thing(it.look + l, l, z);
      if (it.ramp === l) ramp(l, z);
      if (it.helmet === l) helmet(l, z);
    }
  },
};
export default lanes;
