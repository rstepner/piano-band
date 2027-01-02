// The band plays, you play it back: four short tunes in one key, all different. Three are made up, and the last is the start of a real one. With keys of its own (FLAVOURS) all four are made up, as no real one fits them. The guitarist strums the chord of the key, and then plays the tune twice.
// The screen and the keys are those of copy.js. How long the tunes are, and the real ones, is in content/ear.js.

import {save, src, store, to} from '../state.js';
import {FLAVOURS, heardWell, newTune, realCame, realNow, realStart} from '../content/ear.js';
import {bring, leave, open} from './copy.js';
import {gigScore, numbers, stars, tellApart} from './score.js';
import {done, tellHeard} from './finish.js';
import {alsoThen, heardBy} from './part.js';

const TUNES = 4;

export function ear(piece) {
  // the whole round, as one run for score.js. played: notes of the tunes you got to the end of
  const run = {p: piece, ev: [], r: [], i: 0, o: {}, bad: new Set(), wrong: 0, skips: 0, cut: new Set()},
    got = [], // of each tune: 'ok' right at the first try, 'late' after more, 'no' left out
    had = [], // the made-up tunes of this round
    step = () => Math.min(save.ear[0], piece.most),
    was = step(),
    made = !!FLAVOURS[piece.flavour]?.keys; // all of them made up
  let real; // the last tune
  const next = () => {
    if (got.length === TUNES) return finish();
    if (got.length === TUNES - 1 && !made) realCame((real = realNow(step())));
    bring(real ? realStart(real, piece.ear) : newTune(piece.ear, had, step(), piece.flavour), {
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
    if (src !== 'mic') heardWell(at && !tries, !at || tries > 2, piece.most);
    store();
    next();
  };
  const finish = () => {
    const won = stars(gigScore([numbers(run)])),
      first = got.filter(x => x === 'ok').length,
      up = step() - was,
      then = up > 0 ? 'The next ones are longer.' : up < 0 ? 'The next ones are a little shorter.' : '',
      named = real && `The last one was ${got.at(-1) === 'no' ? 'the start of ' : ''}${real.t}.`,
      none = !first && 'Sing it in your head before you play.';
    won[1] &&= run.i >= run.ev.length / 2; // steady says nothing when most was left out
    leave();
    heardBy(
      first,
      TUNES,
      got.every(x => x === 'no'),
    );
    if (named) alsoThen(named);
    if (then) alsoThen(then);
    tellHeard({
      head: `${first} of ${TUNES} tunes ${src === 'mic' ? 'heard' : 'right'} first time.`,
      lines: [named, then, none].filter(Boolean),
    });
    done(won);
    tellApart();
    to.result(won);
  };
  open({label: piece.t, copied: over, skip: over, guitar: true});
  next();
}
