// Which chord fits? The flute plays the bars of a tune, one at a time. For each you play one of three chords, and hear the bar again over it.
// The screen is that of copy.js. The bars, their chords (h) and the three shapes to choose from are in the piece, in content/lessons.js.

import {src, to} from '../state.js';
import {NN, barNo, inBar} from '../music.js';
import {warmUp} from '../sound.js';
import {takeUp} from '../content/soloist.js';
import {keysSvg} from '../draw/art.js';
import {askChord, later, leave, line, open, sing} from './copy.js';
import {pitch} from './hint.js';
import {stars, tellApart} from './score.js';
import {done, tellHeard} from './finish.js';
import {alsoThen, heardBy} from './part.js';

const HELP = 3, // chords that did not fit, and then the right one is lit
  ROLL = 1, // seconds: the three keys of a chord go down within so many
  SLOW = 3, // and on the keyboard on the screen, where one finger may have to do
  ON = 1.6, // seconds to read that it fits
  VIEW = [47, 59]; // the keys of the picture, from B to B
const LISTEN = 'Listen to the flute. Which chord goes under it?',
  ALL = 'Play C, F or G, all three keys.',
  ONE = 'Play only the key of its name: C, F or G.'; // the microphone hears three keys at once badly

export function fits(piece) {
  const names = Object.keys(piece.shapes),
    keys = name => Object.keys(piece.shapes[name]).map(Number),
    bars = piece.h.map((_, b) => ({
      ...piece,
      ev: piece.ev.filter(e => barNo(piece, e.p) === b).map(e => ({...e, p: inBar(piece, e.p)})),
    })),
    ev = names.map(name => ({n: [{m: keys(name).find(m => NN[pitch(m)] === name)}], d: 1})),
    got = []; // of each bar: 'ok' right at the first try, 'late' after more, 'no' left out
  let tries, // chords that did not fit under this bar
    chord, // the one it sounds over now, or nothing
    sounding, // that one is not judged yet
    down = []; // the last keys, {x: its place in the octave, t: when}
  const fit = () => chord === piece.h[got.length],
    art = () =>
      `<div class="shapes">${names
        .map(name => {
          const on = tries >= HELP && name === piece.h[got.length];
          return `<div class="keys${on ? ' on' : ''}" role="img" aria-label="${name}: ${keys(name)
            .map(m => NN[pitch(m)])
            .join(
              ', ',
            )}${on ? '. This one fits' : ''}">${keysSvg(on ? keys(name) : [], piece.shapes[name], VIEW)}<b>${name}</b></div>`;
        })
        .join('')}</div>`,
    ask = say => {
      down = [];
      askChord({ev, art: art(), say});
    };
  const next = () => {
    if (got.length === bars.length) return finish();
    tries = 0;
    hear();
  };
  // the bar, alone or over the chord you played
  const hear = name => {
    chord = name;
    sounding = !!name;
    const use = {
      ch: name,
      art: art(),
      dots: bars.map((_, i) => got[i] || ''),
      say: name ? `The same bar, over ${name}.` : LISTEN,
    };
    sing(bars[got.length], use, name ? judged : () => ask(`Your turn. ${src === 'mic' ? ONE : ALL}`));
  };
  const judged = () => {
    sounding = false;
    if (fit()) {
      line('That fits.');
      return later(ON, over);
    }
    tries++;
    ask(tries < HELP ? 'Hear the rub? Try another one.' : 'This one fits. Play it.');
  };
  // on to the next bar. After a tap on the arrow too, and then this one may be left out
  const over = () => {
    got.push(!fit() ? 'no' : tries ? 'late' : 'ok');
    next();
  };
  const finish = () => {
    const n = bars.length,
      first = got.filter(x => x === 'ok').length,
      found = got.filter(x => x !== 'no').length,
      how = `${first} of ${n} at the first try`,
      won = stars({first: first / n, steady: +(found >= n / 2), held: 1}); // there is no time to keep here, so as in a round by ear only bars left out cost the second star
    leave();
    heardBy(first, n, !found, how);
    alsoThen(piece.then);
    tellHeard({head: `${how}.`, lines: [piece.then]});
    done(won);
    tellApart();
    to.result(won);
  };
  takeUp(piece);
  warmUp();
  open({
    label: piece.t,
    skip: over,
    again() {
      if (!chord || fit()) return hear(chord);
      if (sounding) tries++; // you heard enough of it, and it counts all the same
      hear();
    },
    // key m at time t. The last three different ones are the chord, in any octave
    played(m, t) {
      const x = pitch(m);
      if (src === 'mic') return hear(NN[x]);
      down = [...down.filter(k => k.x !== x && t - k.t <= roll()), {x, t}].slice(-3);
      const own = name => down.every(k => keys(name).some(m => pitch(m) === k.x)),
        name = down.length === 3 && names.find(own);
      if (name) hear(name);
    },
    // a while after the last key, and it was none of the three
    idle(now) {
      if (!down.length || now - down.at(-1).t <= roll()) return;
      down = [];
      line(ALL);
    },
  });
  next();
}
const roll = () => (src === 'screen' ? SLOW : ROLL);
