// A tune with only the names of its chords for the left hand (chart in content/tune.js). You choose how to play each name, so no key of that hand is a wrong one. The result says how many chords fit their names, and it never costs a star.
// By microphone a chord cannot be told from the tune, so there is only the tune, and nothing is said of the chords.

import {g} from '../state.js';
import {LET, octaveOff, spell, tonesOf} from '../music.js';
import {list} from '../util.js';

// Numbers to tune, in beats: how long before its chord changes a key counts for the new one, and how long after. Two notes may come one after the other, a beat apart.
const EARLY = 0.5,
  LATE = 1.25,
  THUMB = 5; // so many keys from the middle of the keyboard up, the thumb of the left hand may take a note of the chord: F, A and the C over them

const nameAt = (p, x) => p.h[Math.floor(x / (p.hb || p.bar) + 1e-6)];
const fits = (ch, m) => !!ch && tonesOf(ch).includes(m % 12);

// Is key m, struck at beat x, one of the left hand? Then nobody judges it, and it is kept in g.chart. Ask only in a tune with chart.
export function free(m, x) {
  const {p} = g,
    key = m - (g.shift || 0);
  if (key >= p.chart) {
    if (key >= p.chart + THUMB || wanted(key, x)) return false;
    if (![x, x + EARLY].some(at => fits(nameAt(p, at), key))) return false;
  } else if (g.shift === null) {
    // The keyboard may be set an octave low, and then the tune itself comes from below. Two keys running that are its notes tell.
    const off = (g.ev[g.i] && octaveOff(g.ev[g.i], m)) || 0;
    if (off && off === g.off) return false;
    g.off = off;
  }
  g.chart.push({m: key, x});
  return true;
}
// does the tune still wait for this key, now or soon?
function wanted(m, x) {
  const has = e => !!e?.n.some(n => n.m === m);
  if (!g.lead) return has(g.ev[g.i]);
  return g.ev.some((e, i) => Math.abs(e.p - x) < 1.5 && (!g.st[i] || g.st[i] === 2) && has(e));
}

// Of all the places where the chord changes: how many were right. missed: the name that went wrong the most, if one did.
// Right is two different notes or more, and all of them in the chord, in any octave and any order. keys: [{m, x}, ...], the key and its beat.
export function namesPlayed(p, keys) {
  const end = p.ev.at(-1).p,
    wrong = new Map();
  let right = 0,
    all = 0;
  p.h.forEach((ch, i) => {
    const before = p.h[i - 1];
    if (ch === before) return;
    const at = i * (p.hb || p.bar),
      // just before the change a key may still be one of the chord before
      own = keys
        .filter(a => a.x > at - EARLY - 1e-6 && a.x < at + LATE)
        .filter(a => a.x >= at || fits(ch, a.m) || !fits(before, a.m)),
      good = own.every(a => fits(ch, a.m)),
      whole = new Set(own.map(a => a.m % 12)).size > 1;
    if (good && !whole && at > end - 1e-6) return; // the run is over with the last note, maybe before the rest of this chord came
    all++;
    if (good && whole) right++;
    else wrong.set(ch, (wrong.get(ch) || 0) + 1);
  });
  const [missed] = [...wrong].reduce((a, b) => (b[1] > a[1] ? b : a), [undefined, 0]);
  return {right, all, missed};
}
// The share of them, for the sign beside the stars. Nothing when no key of the left hand was struck.
export function namesShare({p, chart = []}) {
  if (!p.chart || !chart.length) return;
  const {right, all} = namesPlayed(p, chart);
  return Math.max(Number.EPSILON, right / all); // none of them is an answer too
}

// What to do about the chords, in one line. '' when each of them fits.
export function namesFix({p, chart = []}) {
  if (!p.chart) return '';
  const notes = ch =>
    tonesOf(ch.split('/')[0]).map(m => {
      const s = spell(m + 48, p, p.k, 0);
      return LET[((s.step % 7) + 7) % 7] + s.acc;
    });
  if (!chart.length) {
    const [root, , fifth] = notes(p.h[0]);
    return `Now add the left hand. ${p.h[0]}: play ${root} and ${fifth}.`;
  }
  const {missed} = namesPlayed(p, chart);
  return missed ? `Look at ${missed} again: ${list(notes(missed))}.` : '';
}
// the same for a part of the tune: how many went well
export function namesSaid({p, chart = []}) {
  if (!p.chart || !chart.length) return namesFix({p, chart});
  const {right, all} = namesPlayed(p, chart);
  if (all === 1) return right ? 'Your chord fits its name.' : 'Your chord does not fit its name.';
  return `${right} of ${all} chords fit their names.`;
}
