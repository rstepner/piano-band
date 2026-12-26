// The dream that opens the game and sets your level, and waking up from it.

import {$, dreaming, flow, g, save, setSeq, src, store} from '../state.js';
import {ctx} from '../sound.js';
import {POS, line} from '../content/reading.js';
import {LESSONS, nick} from '../content/lessons.js';
import {byId} from '../content/pieces.js';
import {venueOf} from '../content/venues.js';
import {wakeUp} from '../scenes/scenes.js';
import {say} from '../draw/stage.js';
import {hold, play} from './run.js';
import {openTo} from './progress.js';
import {seqShow} from './sets.js';
import {path} from '../screens/home.js';
import {pick} from '../screens/cards.js';
import {ob, obEnd} from '../screens/first-run.js';

// the dream: you are the soloist, and each group of the orchestra comes in when you play its part well
// The parts, in the order of the groups: a tune, chords, a scale, a reading line, each with one harder follow-up. It sets where you start on the road and in reading, nothing else.
export async function dream() {
  obEnd();
  setSeq({
    aud: true,
    k: 0,
    res: [],
    in: [],
    items: [
      {sec: 0, p: byId('L1b')},
      {sec: 0, p: byId('L3b')},
      {sec: 1, p: byId('chC')},
      {sec: 1, p: byId('chG')},
      {sec: 2, p: byId('C1')},
      {sec: 2, p: byId('D1')},
      {sec: 3, gen: () => line(POS[0])},
      {sec: 3, gen: () => line(POS[1])},
    ],
  });
  hold(true);
  seqShow();
  await play();
  if (!g && dreaming() && src && ctx.state !== 'running') {
    setSeq(null);
    ob(2); // the phone keeps the sound asleep until a tap: back to the opening, where a tap is what comes next
  }
}

// was a part played well? tune: 2 slips or fewer and 75% steady. chords, scale: 1 slip or none and 60% steady. reading: 80% right first time.
export function well(sec, r) {
  if (sec === 3) return r.bad <= r.N * 0.2;
  if (sec === 0) return r.miss <= 2 && r.steady >= 75;
  return r.miss <= 1 && r.steady >= 60;
}

// the lesson to start at, from how many parts of each kind were played well (won)
function startAt(won) {
  if (!won(2)) return 'L1';
  if (!won(1)) return 'L4';
  return won(2) > 1 && won(0) > 1 ? 'L11' : 'L7';
}

// Waking up: the start level and the reading position are set, the scene of waking up plays, and the road opens underneath.
export function woke(s) {
  const won = sec => s.res.filter(r => r.sec === sec && well(sec, r)).length,
    lvl = startAt(won),
    i = LESSONS.findIndex(l => l.id === lvl),
    l = LESSONS[i];
  save.rp = won(3);
  openTo(venueOf(lvl));
  save.aud = {play: lvl, rp: save.rp};
  save.piece = $('piece').value = lvl;
  store();
  flow.part = 0;
  pick();
  say(`Level ${i + 1}`, nick(l));
  wakeUp(s.in, `You start at level ${i + 1}: ${nick(l)}`);
  path();
}
