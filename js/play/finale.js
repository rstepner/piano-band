// The end of the story: you play the dream's theme in its concert hall, with your band beside you and the orchestra behind.
// It is a celebration: the four groups of the orchestra come in however you play, nobody walks off, and there are no stars.

import {$, flow, save, setSeq, store} from '../state.js';
import {FINALE} from '../content/finale.js';
import {HALL} from '../content/venues.js';
import {place} from '../draw/stage.js';
import {theEnd} from '../scenes/scenes.js';
import {path} from '../screens/home.js';
import {hold} from './run.js';
import {gigPassed} from './progress.js';
import {gig, seqShow} from './sets.js';

// the beat each group comes in on: strings with the second line, low strings halfway through it, woodwind where the tune starts again, brass and timpani with the last line
const ENTER = [16, 24, 32, 48];

// Has the finale been played to the end?
export const ended = () => !!save.fin.finale;
// what the hall plays: the last concert, or the finale while that is all that is left
export const hallGig = () => (gigPassed(HALL) && !ended() ? finale() : gig(HALL));

export function finale() {
  const seq = {v: HALL, finale: true, k: 0, res: [], joined: '', in: [], items: [{p: FINALE}]};
  // half beat x of the tune is about to sound, see slot() in run.js
  seq.beat = x =>
    ENTER.forEach((at, k) => {
      if (x < at || seq.in.includes(k)) return;
      seq.in.push(k);
      $('grandhall').querySelectorAll('.gr')[k]?.classList.add('in');
    });
  setSeq(seq);
  hold(true); // the hall is there at once, not only when the sound is ready
  place(HALL);
  seqShow();
}

// The last note is played: the scene of the end, and home at the hall underneath.
export function bow() {
  store();
  flow.pending = 'gig';
  flow.lastGig = HALL;
  theEnd();
  path();
}
