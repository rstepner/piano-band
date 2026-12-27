// The stop in the garage after the dream: what brings the next member of the band soon, wherever the dream starts you.
// First a steady tune for the drummer, then chords for the bass player, then scales in three keys for the guitarist.

import {save} from '../state.js';
import {LESSONS, lesson} from '../content/lessons.js';
import {byId, kind} from '../content/pieces.js';
import {band} from '../draw/stage.js';
import {MEMBERS} from '../draw/people.js';
import {FIRST, at, stepDone} from '../screens/home.js';
import {LAPS} from './placing.js';
import {dotsOf} from './progress.js';
import {mostLaps} from './rehearsal.js';

const [DRUMS, BASS, GUITAR] = [0, 1, 2],
  SOON = 3; // plays. What the lessons bring by then is not offered here.

// The piece to play for the next member, if there is one. save.first: the tune the dream picked.
export function offer() {
  const next = band();
  if (next === DRUMS) return byId(save.first);
  const [chords, ...scales] = LAPS[save.first] || [];
  if (!chords || next > GUITAR || soon(next)) return;
  return byId(next === BASS ? chords : scales.find(id => isNew(byId(id).of)));
}
const isNew = key => !save.best[key] && !save.best[key + '1']; // no steady lap in this key yet

// do the next steps of your lessons bring this member?
function soon(member) {
  const l = lesson() || LESSONS.find(l => l.id === save.aud?.play),
    ahead = LESSONS.slice(LESSONS.indexOf(l))
      .flatMap(l => l.parts.filter((_, k) => !stepDone(l, k)))
      .slice(0, SOON);
  if (member === BASS) return ahead.some(p => kind(p) === 'Chords');
  const keys = new Set(ahead.map(p => p.of).filter(key => key && isNew(key)));
  return dotsOf(GUITAR) + keys.size >= MEMBERS[GUITAR].dots;
}

// Laps for a new member are over after the first good one, or after three.
const forMember = () => at === FIRST && save.piece === offer()?.id;
export const lapsOver = laps => forMember() && (laps.at(-1).clean || laps.length > 2);
// how many there are at the most
export const lapsLeft = done => (forMember() ? 3 : mostLaps()) - done;
