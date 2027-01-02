// What is said of a solo you made up: one true thing, and never a score (ADR 0003, ADR 0006).

import {barFrom, barLen, barName, barNo, pc} from '../music.js';
import {list} from '../util.js';

// the name of a note as it is said: E flat
export const inWords = s => s.replace(/b$/, ' flat').replace('#', ' sharp');

// the bar of your own that a key at beat x is in. The solo may begin half a beat early, and a key a hair before the line, by HAIR beats, is the first one of the next bar
const EARLY = 0.5,
  HAIR = 0.2;
const ownBar = (p, x) => [HAIR, 0, EARLY].map(d => barNo(p, x + d)).find(b => p.jam.bars.includes(b));

let last = -1; // the rule that spoke the last time, in this visit
// made: the keys of the solo in their order, {m, x}: the key and its beat. The first rule that fits speaks, but not the one of the last time when another one fits too.
export function aboutSolo(p, made) {
  const {bars, notes} = p.jam,
    names = notes.split(' '),
    had = made.map(({x}) => ownBar(p, x)),
    n = bars.filter(b => had.includes(b)).length,
    rules = [empty, riff, space, home, count],
    fits = rules.map(f => f()),
    k = fits.findIndex((words, i) => words && i !== last);
  last = k < 0 ? last : k;
  return fits[last];

  function empty() {
    const few = list(names.slice(0, 2).map(inWords));
    return !made.length && `The band kept your place. Try ${names[1] ? 'two notes' : 'one note'}: ${few}.`;
  }
  // three keys in a row that come back later. One key all the time is no riff
  function riff() {
    const three = i => made.slice(i, i + 3).map(a => a.m),
      same = (a, b) => b.length === 3 && a.every((m, i) => m === b[i]),
      again = i => made.some((_, j) => j >= i + 3 && same(three(i), three(j)));
    return (
      made.some((_, i) => new Set(three(i)).size > 1 && again(i)) &&
      'You came back to the same three notes: that is a riff.'
    );
  }
  function space() {
    const b = bars.find(b => !had.includes(b) && had.some(a => a < b) && had.some(a => a > b));
    return b !== undefined && `You left space in bar ${barName(b)}. Good players do.`;
  }
  // the chord of the first bar after the solo that the last key was in. With one note to play it says nothing, as there is no other to end on
  function home() {
    if (!made.length || !names[1]) return false;
    let b = had.at(-1);
    while (bars.includes(b)) b++;
    const [root] = p.h[Math.floor(barFrom(p, b) / (p.hb || p.bar) + 1e-6)].match(/^[A-G][#b]?/);
    return (made.at(-1).m - pc(root)) % 12 === 0 && `You ended on ${inWords(root)}: home.`;
  }
  function count() {
    const next = n * 2 < bars.length ? 'try one bar more' : 'leave one bar empty';
    return n > 0 && `You played in ${n} of the ${bars.length} bars. Next time, ${next}.`;
  }
}

// In how many of your bars did you leave a gap, where the step asks for one (gaps of jam)? That is a beat or more without a new key. A bar in which you played nothing does not count, and without a gap nothing is said.
const GAP = 1.4, // beats from one key to the next. A key on each beat leaves no gap, also when they are a little uneven. A number to tune
  COUNT = ['', 'One', 'Two', 'Three', 'Four'];
export function aboutGaps(p, made) {
  const had = made.map(({x}) => ownBar(p, x)),
    n = p.jam.bars.filter(b => {
      const from = barFrom(p, b) - EARLY,
        to = barFrom(p, b) + barLen(p, b),
        at = [from, ...made.map(a => a.x).filter(x => x >= from && x < to), to];
      return had.includes(b) && at.some((x, i) => x - at[i - 1] >= GAP);
    }).length;
  return n ? `${COUNT[n] || n} of your bars had a gap. That is how a tune breathes.` : '';
}
