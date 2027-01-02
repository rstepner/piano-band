// The end of the story: you play the dream's theme in its concert hall, with your band beside you and the orchestra behind.
// It is a celebration: the four groups of the orchestra come in however you play, nobody walks off, and there are no stars.

import {flow, setSeq, store, to} from '../state.js';
import {FINALE} from '../content/finale.js';
import {HALL} from '../content/venues.js';
import {dressUp, hold, place} from '../draw/stage.js';
import {theEnd} from '../scenes/scenes.js';
import {ended, gigPassed} from './progress.js';
import {seqShow} from './sets.js';
import {wearPrizes} from './shop.js';

// the beat each group comes in on: strings with the second line, low strings halfway through it, woodwind where the tune starts again, brass and timpani with the last line
const ENTER = [16, 24, 32, 48];

// what the hall plays: the last concert, or the finale while that is all that is left
export const finaleLeft = () => gigPassed(HALL) && !ended();

export function finale() {
  const seq = {v: HALL, finale: true, over: bow, k: 0, res: [], joined: '', in: [], items: [{p: FINALE}]};
  // half beat x of the tune is about to sound, see slot() in run.js
  seq.beat = x => ENTER.forEach((at, k) => x >= at && !seq.in.includes(k) && seq.in.push(k));
  setSeq(seq);
  hold(true); // the hall is there at once, not only when the sound is ready
  place(HALL);
  if (!ended()) {
    wearPrizes(); // later on you play it in what you like
    dressUp();
  }
  seqShow();
}

// The last note is played: the scene of the end. Under it is the page that says what you can play now, and from there you go home to the hall.
function bow() {
  store();
  flow.pending = 'gig';
  flow.lastGig = HALL;
  theEnd();
  to.path(); // what was played is put away, and the page lies over the road
  to.lastPage();
}
