// The dream that opens the game and sets your level, and waking up from it.

import {$, dreaming, flow, g, save, setSeq, src, store} from '../state.js';
import {ctx} from '../sound.js';
import {POS, line} from '../content/reading.js';
import {LESSONS, nick} from '../content/lessons.js';
import {byId} from '../content/pieces.js';
import {wakeUp} from '../scenes/scenes.js';
import {place, say} from '../draw/stage.js';
import {hold, play} from './run.js';
import {seqShow} from './sets.js';
import {path} from '../screens/home.js';
import {pick} from '../screens/cards.js';
import {ob, obEnd} from '../screens/first-run.js';

// the dream: you are the soloist, and each group of the orchestra comes in when you play its part well
// The parts, in the order of the groups: a tune, chords, a scale, a reading line, each with one harder follow-up. It sets where you start on the road and in reading, nothing else.
export async function dream() {
  const it = (sec, x) => ({sec, ...x});
  obEnd();
  setSeq({
    aud: true,
    k: 0,
    res: [],
    in: [],
    items: [
      it(0, {p: byId('L1b')}),
      it(0, {p: byId('L3b')}),
      it(1, {p: byId('chC')}),
      it(1, {p: byId('chG')}),
      it(2, {p: byId('C1')}),
      it(2, {p: byId('D1')}),
      it(3, {gen: () => line(POS[0])}),
      it(3, {gen: () => line(POS[1])}),
    ],
  });
  hold(true);
  place(4);
  seqShow();
  await play();
  if (!g && dreaming() && src && ctx.state !== 'running') {
    setSeq(null);
    ob(2);
  } // the phone keeps the sound asleep until a tap: back to the opening, where a tap is what comes next
}

// was a part played well? tune: 2 slips or fewer and 75% steady. chords, scale: 1 slip or none and 60% steady. reading: 80% right first time.
export const well = (sec, r) =>
  sec === 3 ? r.bad <= r.N * 0.2 : sec ? r.miss <= 1 && r.steady >= 60 : r.miss <= 2 && r.steady >= 75;

// Waking up: the start level and the reading position are set, the scene of waking up plays, and the road opens underneath.
export function woke(s) {
  const won = sec => s.res.filter(r => r.sec === sec && well(sec, r)).length,
    lvl = !won(2) ? 'L1' : !won(1) ? 'L4' : won(2) > 1 && won(0) > 1 ? 'L11' : 'L7',
    i = LESSONS.findIndex(l => l.id === lvl),
    l = LESSONS[i];
  save.rp = won(3);
  save.aud = {play: lvl, rp: save.rp};
  save.piece = $('piece').value = lvl;
  store();
  flow.part = 0;
  pick();
  say(`Level ${i + 1}`, nick(l));
  wakeUp(s.in, `You start at level ${i + 1}: ${nick(l)}`);
  path();
}
