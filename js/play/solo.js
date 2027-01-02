// What is said of a solo you made up: one true thing, and never a score (ADR 0003, ADR 0006).

import {barFrom, barName, barNo, pc} from '../music.js';
import {list} from '../util.js';

// the name of a note as it is said: E flat
export const inWords = s => s.replace(/b$/, ' flat').replace('#', ' sharp');

let last = -1; // the rule that spoke the last time, in this visit
// made: the keys of the solo in their order, {m, x}: the key and its beat. The first rule that fits speaks, but not the one of the last time when another one fits too.
export function aboutSolo(p, made) {
  const {bars, notes} = p.jam,
    // it may begin half a beat early
    barOf = x => [barNo(p, x), barNo(p, x + 0.5)].find(b => bars.includes(b)),
    had = made.map(({x}) => barOf(x)),
    n = bars.filter(b => had.includes(b)).length,
    rules = [empty, riff, space, home, count],
    fits = rules.map(f => f()),
    k = fits.findIndex((words, i) => words && i !== last);
  last = k < 0 ? last : k;
  return fits[last];

  function empty() {
    const two = list(notes.split(' ').slice(0, 2).map(inWords));
    return !made.length && `The band kept your place. Try two notes: ${two}.`;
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
  // the chord of the first bar after the solo that the last key was in
  function home() {
    if (!made.length) return false;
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
