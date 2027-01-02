// The small road of a song you added (added.js), or of one in the songbook that no lesson teaches (roadSong() in pieces.js), found in its own notes.
//   the band plays it, its parts a few at a time, and the whole song. Beside the road stand two warm-ups: the scale of its key and its main chords
// screens/home.js draws it, and play/rehearsal.js plays what you tap.

import {save} from '../state.js';
import {barFrom, barLen, barNo, chordOf, duo, left, note, pc} from '../music.js';
import {findFingers} from './findfingers.js';
import {SC1} from './scales.js';
import {sections} from './sections.js';
import {list, many} from '../util.js';

const SITTING = 4; // parts of the song, in one go
const add = (o, x, n) => (o[x] = (o[x] || 0) + n);
const most = o => Object.keys(o).sort((a, b) => o[b] - o[a]);
const mod = x => ((x % 12) + 12) % 12;

// ---------- the key ----------
// 'F#m/C#' and 'F#m7' are F#m here: the plain chord, by name
const plain = ch => ch.split('/')[0].match(/^([A-G][#b]?)(m(?!aj))?/)?.[0] || ch;
// how long each plain chord sounds in the song, in beats
function heard(p) {
  const out = {};
  for (const ch of p.h) add(out, plain(ch), p.hb || p.bar);
  return out;
}
// The scale of the key it is in most of the time. The signs leave two, major and minor: its chords say which, and the last one above all.
export function scaleOf(p) {
  const bars = {},
    last = barNo(p, p.ev.at(-1).p);
  for (let b = 0; b <= last; b++) add(bars, (p.keyAt || []).reduce((k, [at, v]) => (at <= b ? v : k), p.k || 0), 1); // prettier-ignore
  const k = +most(bars)[0],
    major = mod(7 * k),
    minor = mod(major + 9),
    time = {};
  for (const [ch, n] of Object.entries(heard(p))) add(time, pc(ch) + (ch.endsWith('m') ? 'm' : ''), n);
  const all = p.h.length * (p.hb || p.bar),
    of = x => time[x] || 0,
    end = plain(p.h.at(-1)),
    ends = (root, m) => (pc(end) === root && end.endsWith('m') === m ? all / 6 : 0),
    asMajor = of(major + '') + of(mod(major + 7) + '') / 2 + ends(major, false),
    asMinor = of(minor + 'm') + of(mod(minor + 7) + '') + of(mod(minor + 7) + 'm') / 2 + ends(minor, true),
    isMinor = asMinor > asMajor,
    root = isMinor ? minor : major;
  return SC1.find(s => s.of.endsWith('m') === isMinor && pc(s.of) === root);
}

// ---------- the chords ----------
const MOST = 4, // chords to learn
  RARE = 0.05; // of the song: less is no main chord
// the ones it uses most, in the order in which they come
export function chordsOf(p) {
  const time = heard(p),
    all = p.h.length * (p.hb || p.bar),
    main = most(time)
      .slice(0, MOST)
      .filter(ch => time[ch] >= RARE * all);
  if (main.length < 2) {
    const {ev, of} = scaleOf(p), // a song on one chord: those of its key
      at = i => ev[i].n[0].s;
    return of.endsWith('m') ? [of, at(3) + 'm', at(4)] : [of, at(3), at(4)];
  }
  const first = p.h.map(plain);
  return main.sort((a, b) => first.indexOf(a) - first.indexOf(b));
}
// The three notes of a chord, spelled by its name, from the root up
const LETTERS = 'CDEFGAB';
function triad(ch) {
  const i = LETTERS.indexOf(ch[0]),
    {mid} = chordOf(ch);
  return [0, mid, 7].map((up, j) => {
    const letter = LETTERS[(i + 2 * j) % 7],
      off = ((pc(ch) + up - pc(letter) + 18) % 12) - 6;
    return letter + ({'-1': 'b', 1: '#', 2: 'x'}[off] || '');
  });
}
const LOW = [41, 54], // the lowest note of the left hand lies between these
  FINGERS = ['531', '531', '521'];
// The three shapes of a chord, low on the piano. The hand takes the one that is nearest to the chord before.
function shapesOf(ch) {
  const names = triad(ch),
    out = [];
  for (let turn = 0; turn < 3; turn++)
    for (let oct = 1; oct < 5; oct++) {
      const notes = [];
      for (const s of [0, 1, 2].map(i => names[(turn + i) % 3])) {
        let o = oct;
        while (notes.length && note(s + o).m <= notes.at(-1).m) o++;
        notes.push({...note(s + o), lh: true});
      }
      if (notes[0].m >= LOW[0] && notes[0].m <= LOW[1])
        out.push(notes.map((n, i) => ({...n, given: +FINGERS[turn][i]})));
    }
  return out;
}
const apart = (a, b) => a.reduce((sum, n, i) => sum + Math.abs(n.m - b[i].m), 0);
// A part to play, like one of the song: each chord in one piece, and then note by note.
export function chordPart(p) {
  const names = chordsOf(p),
    hands = [];
  for (const ch of names) {
    const all = shapesOf(ch),
      was = hands.at(-1);
    hands.push(was ? all.reduce((a, b) => (apart(b, was) < apart(a, was) ? b : a)) : all[0]);
  }
  const each = f => hands.flatMap(n => f(n.map(x => ({...x})))),
    q = {
      id: p.id,
      t: p.t,
      added: true,
      taught: true,
      k: scaleOf(p).k,
      bar: 4,
      hb: 4,
      q: 1,
      sig: [4, 4],
      pick: 0,
      bpm: 80,
      sym: true,
      h: [...names, ...names],
      ev: [
        ...each(n => [{n, d: 4, lh: true}]),
        ...each(n => [0, 1, 2, 1].map(i => ({n: [{...n[i]}], d: 1, lh: true}))),
      ],
    };
  let at = 0;
  for (const e of q.ev) {
    e.p = at;
    at += e.d;
  }
  findFingers(q);
  q.parts = [['Its main chords', 1, 2 * names.length, 0, 'Each chord in one piece, then note by note.']];
  return sections(q)[0];
}

// ---------- the hardest bars ----------
const WIDE = 7, // half steps: more is a jump
  WHY = {
    fast: 'The quickest notes of the song are here.',
    left: 'Your left hand jumps here.',
    right: 'Your right hand jumps here.',
    beat: 'Many notes here fall between the beats.',
  };
// What is hard about each bar: how many notes a beat in one hand, how far each hand jumps and how soon, and notes that come between two beats when none is on the next
function hardness(p) {
  const bars = Array.from({length: barNo(p, p.ev.at(-1).p) + 1}, () => ({fast: 0, left: 0, right: 0, beat: 0})),
    beat = p.big || 1;
  for (const lh of [true, false]) {
    const all = p.ev
        .map(e => ({p: e.p, n: e.n.filter(n => left(p, n) === lh)}))
        .filter(x => x.n.length)
        .map(({p, n}) => ({p, m: n.reduce((a, x) => a + x.m, 0) / n.length})),
      on = new Set(all.map(x => Math.round(x.p * 48))),
      count = {};
    all.forEach((x, i) => {
      const b = Math.max(0, barNo(p, x.p)),
        was = all[i - 1],
        next = (Math.floor(x.p / beat + 1e-6) + 1) * beat;
      add(count, b, 1 / barLen(p, b));
      if (was) bars[b][lh ? 'left' : 'right'] += Math.max(0, Math.abs(x.m - was.m) - WIDE) / Math.max(0.5, x.p - was.p);
      if (Math.abs(x.p / beat - Math.round(x.p / beat)) > 1e-3 && !on.has(Math.round(next * 48))) bars[b].beat++;
    });
    for (const b in count) bars[b].fast = Math.max(bars[b].fast, count[b]);
  }
  return bars;
}
// As an entry of p.parts. Two bars, side by side: the ones where most of it comes together, measured by the most there is of each in this song. A little of a thing is not hard.
const LEAST = {fast: 3, left: 8, right: 8, beat: 3};
function hardest(p) {
  const bars = hardness(p),
    n = bars.length,
    kinds = Object.keys(WHY),
    top = Object.fromEntries(kinds.map(k => [k, Math.max(LEAST[k], ...bars.map(b => b[k]))])),
    score = b => kinds.reduce((a, k) => a + (b[k] / top[k]) ** 2, 0),
    starts = b => p.ev.some(e => Math.abs(e.p - barFrom(p, b)) < 1e-6);
  let best = 0,
    most = -1;
  for (let b = 0; b < Math.max(1, n - 1); b++) {
    const s = score(bars[b]) + (bars[b + 1] ? score(bars[b + 1]) : 0);
    if (s > most + 1e-6 && (starts(b) || most < 0)) [best, most] = [b, s];
  }
  const two = bars.slice(best, best + 2),
    // why: what stands out most against the rest of the song
    out = k => two.reduce((a, b) => a + b[k], 0) / top[k] - (2 * bars.reduce((a, b) => a + b[k], 0)) / n / top[k],
    what = kinds.sort((a, b) => out(b) - out(a))[0],
    to = Math.min(n, best + 2),
    name = to > best + 1 ? `Hardest bars, ${best + 1} and ${to}` : `Hardest bar, ${to}`;
  return out(what) > 1e-6 && [name, best + 1, to, 0, WHY[what]]; // no bar may be harder than the others
}

// ---------- its parts ----------
// The rounds of each part: your right hand, your left, and both. save.parts keeps them by these names.
export function rounds(p) {
  const cut = (one, hand) =>
      sections({...p, parts: p.parts.map(([name, from, to, up]) => [name + hand, from, to, up, undefined, one])}),
    right = cut('r', ', right hand'),
    lefts = cut('l', ', left hand'),
    out = cut(undefined, '').map((x, k) => (duo(x) ? [right[k], lefts[k], x] : [x])),
    hard = hardest(p);
  // the hardest bars, once you have met both of them. In a repeat that was left out, they come at the end
  if (hard)
    out
      .at(p.parts.findIndex(([, from, to]) => hard[2] >= from && hard[2] <= to))
      .push(sections({...p, parts: [hard]})[0]);
  return out;
}

// ---------- the road ----------
export const had = p => save.parts?.[p.id] || [];
// The stops of song p. id, name, icon, parts: the names under which save.parts keeps what is done. from, to: which parts of the song. side: a warm-up, which nothing waits for
export function stopsOf(p) {
  const all = rounds(p),
    key = scaleOf(p)
      .of.replace(/m$/, ' minor')
      .replace(/^([A-G][#b]?)$/, '$1 major')
      .replace('#', '♯')
      .replace(/^([A-G])b/, '$1♭'),
    stops = [{id: 'hear', name: 'Hear it', icon: 'hear', parts: ['hear']}];
  for (let from = 0; from < all.length; from += SITTING) {
    const to = Math.min(all.length, from + SITTING);
    stops.push({
      id: 'part' + from,
      name: `Bars ${p.parts[from][1]} to ${p.parts[to - 1][2]}`,
      icon: 'tune',
      parts: all.slice(from, to).flatMap(x => x.map(r => r.t)),
      from,
      to,
    });
  }
  return [
    ...stops,
    {id: 'whole', name: 'Whole song', icon: 'drum', parts: []},
    {id: 'scale', name: `Warm-up: ${key}`, icon: 'scales', parts: ['scale'], side: true},
    {id: 'chords', name: 'Warm-up: main chords', icon: 'chords', parts: ['chords'], side: true},
  ].map(s => ({
    ...s,
    // the whole song: played, and for one you added also yours. The songbook asks for no more than to play it
    done:
      s.id === 'whole'
        ? [!!save.fin[p.id], ...(p.road ? [] : [!!save.mine[p.id]])]
        : s.parts.map(x => had(p).includes(x)),
  }));
}

// ---------- far ahead ----------
const NUMBER = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
// the most sharps, or flats below 0, that it has at once
const signsOf = p =>
  [p.k || 0, ...(p.keyAt || []).map(x => x[1])].reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a));
// its shortest note, in quarter notes
const quickest = p => Math.min(...p.ev.map(e => e.d)) / p.q;
// An honest line for a song with two new things or more. known: the tunes you can play. A quarter note is never quick.
export function ahead(p, known) {
  const signs = signsOf(p),
    n = Math.abs(signs),
    both = duo(p),
    fresh = [
      both && !known.some(duo) && 'both hands',
      known.every(x => Math.abs(signsOf(x)) < n) &&
        n &&
        many(n, signs > 0 ? 'sharp' : 'flat').replace(/\d/, x => NUMBER[x]),
      quickest(p) < Math.min(1, ...known.map(quickest)) - 1e-3 && 'quick notes',
    ].filter(Boolean);
  if (fresh.length < 2) return '';
  return `This song uses ${list(fresh)}. ${both ? 'You can start with one hand.' : 'Take it one part at a time.'}`;
}
