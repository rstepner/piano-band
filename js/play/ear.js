// The band plays, you play it back: four new short tunes in one key. The guitarist strums the chord of the key, and then plays the tune twice.
// The screen and the keys are those of copy.js. How long the tunes are is in content/ear.js.

import {save, src, store} from '../state.js';
import {LESSONS} from '../content/lessons.js';
import {earTune, heardWell} from '../content/ear.js';
import {VENUE, venueOf} from '../content/venues.js';
import {say} from '../draw/stage.js';
import {done, result} from '../screens/cards.js';
import {bring, leave, open} from './copy.js';
import {gigScore, numbers, stars} from './score.js';

const TUNES = 4;

// A lesson done before it had this step stays done.
for (const l of LESSONS)
  l.parts.forEach((p, k) => {
    if (p.kind === 'Ear' && !save.earSteps && save.done[l.id] && save.pd[l.id]) save.pd[l.id][k] = 1;
  });
save.earSteps = 1;

export function ear(piece) {
  // the whole round, as one run for score.js. played: notes of the tunes you got to the end of
  const run = {p: piece, ev: [], r: [], i: 0, o: {}, bad: new Set(), wrong: 0, skips: 0, cut: new Set()},
    got = []; // of each tune: 'ok' right at the first try, 'late' after more, 'no' left out
  let up = 0;
  const next = () => {
    if (got.length === TUNES) return finish();
    bring(earTune(piece.ear), {plays: 2, dots: [...Array(TUNES)].map((_, i) => got[i] || '')});
  };
  // a tune is over. at: when each of its notes was played, or nothing when it was left out. tries: how often it went wrong
  const over = (p, tries, at) => {
    const from = run.ev.length,
      slips = at ? Math.min(tries, p.ev.length) : p.ev.length;
    run.ev.push(...p.ev);
    for (let i = 0; i < slips; i++) run.bad.add(from + i);
    if (at) {
      run.i += p.ev.length;
      p.ev.slice(1).forEach((e, i) => {
        const q = Math.max(0.03, at[i + 1] - at[i]) / p.ev[i].d;
        if (q) run.r.push({q, p: e.p}); // the microphone may have missed one
      });
    }
    got.push(!at ? 'no' : tries ? 'late' : 'ok');
    // the microphone hears no wrong key, so it moves nothing
    if (src !== 'mic') up += heardWell(at && !tries, !at || tries > 2);
    store();
    next();
  };
  const finish = () => {
    const won = stars(gigScore([numbers(run)])),
      first = got.filter(x => x === 'ok').length;
    won[1] &&= run.i >= run.ev.length / 2; // steady says nothing when most was left out
    leave();
    say(
      `${first} of ${TUNES} right first time`,
      up > 0 ? 'The tunes get longer.' : up < 0 ? 'The tunes get a little shorter.' : '',
    );
    done(won);
    result(won);
  };
  open({hue: VENUE[venueOf(save.piece)].hue, label: piece.t, copied: over, skip: over, guitar: true});
  next();
}
