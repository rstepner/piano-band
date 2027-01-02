// The band plays, you play it back: four new short tunes in one key. The guitarist strums the chord of the key, and then plays the tune twice.
// The screen and the keys are those of copy.js. How long the tunes are is in content/ear.js.

import {save, src, store, to} from '../state.js';
import {earTune, heardWell} from '../content/ear.js';
import {bring, leave, open} from './copy.js';
import {gigScore, numbers, stars, tellApart} from './score.js';
import {done, tellHeard} from './finish.js';
import {alsoThen, heardBy} from './part.js';

const TUNES = 4;

export function ear(piece) {
  // the whole round, as one run for score.js. played: notes of the tunes you got to the end of
  const run = {p: piece, ev: [], r: [], i: 0, o: {}, bad: new Set(), wrong: 0, skips: 0, cut: new Set()},
    got = [], // of each tune: 'ok' right at the first try, 'late' after more, 'no' left out
    step = () => Math.min(save.ear[0], piece.most),
    was = step();
  const next = () => {
    if (got.length === TUNES) return finish();
    bring(earTune(piece.ear, step()), {
      plays: 2,
      dots: [...Array(TUNES)].map((_, i) => got[i] || ''),
    });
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
    if (src !== 'mic') heardWell(at && !tries, !at || tries > 2);
    store();
    next();
  };
  const finish = () => {
    const won = stars(gigScore([numbers(run)])),
      first = got.filter(x => x === 'ok').length,
      up = step() - was,
      then = up > 0 ? 'The next ones are longer.' : up < 0 ? 'The next ones are a little shorter.' : '',
      none = !first && 'Sing it in your head before you play.';
    won[1] &&= run.i >= run.ev.length / 2; // steady says nothing when most was left out
    leave();
    heardBy(
      first,
      TUNES,
      got.every(x => x === 'no'),
    );
    if (then) alsoThen(then);
    tellHeard({
      head: `${first} of ${TUNES} tunes ${src === 'mic' ? 'heard' : 'right'} first time.`,
      lines: [then, none].filter(Boolean),
    });
    done(won);
    tellApart();
    to.result(won);
  };
  open({label: piece.t, copied: over, skip: over, guitar: true});
  next();
}
