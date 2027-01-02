// Notes, chords and pieces as numbers. Nothing here touches the page.

// pieces
// Token: note[~held beats][+note...][:beats], or r[:beats] for a rest (only where a hand is written alone, content/tune.js). A held note (left-hand whole note under a tune) lasts longer than the event. bar = beats in a bar, q = beats in a quarter note, pick = pickup beats, h = harmony per bar.
export const SEMI = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
export const LET = 'CDEFGAB';
export const NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const note = s => {
  const [, l, a, o] = s.match(/^([A-G])([#bx]*)(-?\d)$/);
  let m = SEMI[l] + 12 * (+o + 1);
  for (const c of a) m += c === '#' ? 1 : c === 'x' ? 2 : -1;
  return {m, step: +o * 7 + LET.indexOf(l), acc: a, s: l + a, id: s};
};
export const parse = (txt, def) =>
  txt
    .trim()
    .split(/\s+/)
    .map(t => {
      const [n, d] = t.split(':');
      return {
        n:
          n === 'r'
            ? []
            : n.split('+').map(x => {
                const [a, l] = x.split('~'),
                  o = note(a);
                if (l) o.len = +l;
                return o;
              }),
        d: d ? +d : def,
      };
    });

// the highest note of a chord: the one that is named and listened for
export const top = e => e.n[e.n.length - 1];
export const keyNote = (st, k) => {
  const l = LET[st % 7],
    i = 'FCGDAEB'.indexOf(l);
  return note(l + (k > 0 && i < k ? '#' : k < 0 && 6 - i < -k ? 'b' : '') + Math.floor(st / 7));
};
// How key m is written near event i of a piece in the key with k sharps (below 0: flats): as the piece writes it itself, or as that key would.
// A piece in C has no k of its own.
export function spell(m, p, k = 0, i) {
  const own = p.ev
    .flatMap((e, j) => e.n.map(n => ({n, far: Math.abs(j - i)})))
    .filter(a => (a.n.m - m) % 12 === 0)
    .sort((a, b) => a.far - b.far)[0]?.n;
  if (own) return {step: own.step + (7 * (m - own.m)) / 12, acc: own.acc};
  // the names in fifths: F is -1, C 0, G 1. A key has seven in a row, and borrows two flats and three sharps on either side.
  const pitch = ((m % 12) + 12) % 12,
    plain = Object.keys(SEMI).find(l => SEMI[l] === pitch);
  let at = k - 3;
  while ((((at * 7) % 12) + 12) % 12 !== pitch) at++;
  const letter = 'FCGDAEB'[(((at + 1) % 7) + 7) % 7],
    sharps = Math.floor((at + 1) / 7),
    inKey = at >= k - 1 && at <= k + 5,
    [l, n] = plain && !inKey ? [plain, 0] : [letter, sharps];
  return {
    step: 7 * ((m - n - SEMI[l]) / 12 - 1) + LET.indexOf(l),
    acc: n > 1 ? 'x' : n > 0 ? '#' : 'b'.repeat(-n),
  };
}
export function layout(s) {
  let p = -s.pick;
  for (const e of s.ev) {
    e.p = p;
    p += e.d;
    // bars with a rule of their own: you make up a solo, or the band plays and you listen (play/feel.js)
    if (s.jam?.bars.includes(barNo(s, e.p))) e.jam = true;
    if (s.calls?.includes(barNo(s, e.p))) e.call = true;
  }
}

// how a tune is played: who leads, how fast, which hands, which bars
// Only real tunes have these choices. Scales, drills, reading and finding chords by ear always wait for you.
export const song = p => !!p.ev && !p.loop && !p.read && !['Drill', 'Fits'].includes(p.kind);
export const left = (p, n) =>
  n.l ?? n.lh ?? ((p.low ?? (p.low = p.ev.some(e => e.n.some(n => n.step < 25)))) && n.step < 28);
export const duo = p =>
  p.duo ?? (p.duo = song(p) && [true, false].every(h => p.ev.some(e => e.n.some(n => left(p, n) === h))));
// The beats where the pedal goes down anew: the list a piece gives, or the start of every bar.
export const pedals = p =>
  p.pedal === true
    ? Array.from({length: barNo(p, p.ev.at(-1).p + p.ev.at(-1).d - 1e-3) + 1}, (_, b) => barFrom(p, b))
    : p.pedal || [];
// Every bar has the same length, but not in a song whose beat changes on the way.
// p.meters: [[bar, the beat it starts on, its length, top, bottom],...]: so it is from that bar on. Before the first of them p.bar and p.sig hold.
const meterOf = (p, b) => p.meters?.findLast(m => m[0] <= b) || [0, 0, p.bar];
export const barLen = (p, b) => meterOf(p, b)[2];
// the beat that bar b starts on
export const barFrom = (p, b) => {
  const [first, from, len] = meterOf(p, b);
  return from + (b - first) * len;
};
// the bar that beat x is in
export const barNo = (p, x) => {
  const [first, from, len] = p.meters?.findLast(m => m[1] < x + 1e-6) || [0, 0, p.bar];
  return first + Math.floor((x - from) / len + 1e-6);
};
// the number of bar b as you read it, from 1. The notes that lead in belong to bar 1
export const barName = b => Math.max(0, b) + 1;
// how far into its bar beat x is
export const inBar = (p, x) => x - barFrom(p, barNo(p, x));
// is beat x the first of its bar?
export const onOne = (p, x) => inBar(p, x) < 1e-6;
// Is note n of event e for you, when you play this hand? '1': both hands, but only on beat 1. p.joins: before that beat you have the other hand too (content/sections.js).
export const mine = (p, n, hand, e) =>
  hand === 'b' || (hand === '1' ? onOne(p, e.p) : left(p, n) === (hand === 'l') || e.p < p.joins - 1e-6);
export const pc = ch => SEMI[ch[0]] + (ch[1] === '#' ? 1 : ch[1] === 'b' ? -1 : 0);
// The chord a name asks for: its middle and top note, in half steps over the root, and the note for the bass, which may be named after a slash.
export const chordOf = ch => {
  const [name, low = name] = ch.split('/');
  return {
    mid: name.endsWith('sus4') ? 5 : /m(?!aj)/.test(name) ? 3 : 4,
    top: name.endsWith('maj7') ? 11 : name.endsWith('7') ? 10 : 12,
    bass: pc(low),
  };
};

// Chords by their notes, in half steps over the root. The plain ones come first. A seventh or ninth chord may leave out its fifth.
// C6 has the same notes as Am7, and Cm6 as Am7b5: it is a 6 when its own root is at the bottom.
// The page writes some of them shorter: pretty() in draw/engrave.js.
const CHORDS = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  sus4: [0, 5, 7],
  6: [0, 4, 7, 9],
  m6: [0, 3, 7, 9],
  7: [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  m7b5: [0, 3, 6, 10],
  dim7: [0, 3, 6, 9],
  9: [0, 4, 7, 10, 2],
};
// The notes of a chord by its name, from 0 for C to 11 for B: the root first, and the bass after a slash last.
export const tonesOf = ch => {
  const [name, low] = ch.split('/'),
    all = (CHORDS[name.replace(/^[A-G][#b]?/, '')] || CHORDS['']).map(i => (pc(name) + i + 12) % 12);
  return low ? [...all, (pc(low) + 12) % 12] : all;
};
// The name of the chord that notes n make in piece p at beat x. It is the chord the piece itself names there, when they belong to it:
// the hand often leaves the root to the bass. If not, it is read from the notes. undefined: no chord with a plain name.
export function chordName(p, n, x) {
  const from = root => n.map(a => (a.m - root + 120) % 12),
    full = p.h?.[Math.floor(x / (p.hb || p.bar) + 1e-6)];
  if (full) {
    const [own, bass] = full.split('/'),
      all = CHORDS[own.replace(/^[A-G][#b]?/, '')] || [],
      rest = from(pc(own)).filter(i => !all.includes(i));
    if (!rest.length) return own;
    if (bass && rest.every(i => i === (pc(bass) - pc(own) + 12) % 12)) return full; // a bass from outside the chord
  }
  for (const [kind, all] of Object.entries(CHORDS))
    for (const r of kind.endsWith('6') ? n.slice(0, 1) : n) {
      const has = new Set(from(r.m));
      if ([...has].every(i => all.includes(i)) && all.every((i, j) => has.has(i) || (all[3] > 9 && j === 2)))
        return r.s + kind;
    }
}
// What is written under notes n, struck together at beat x: the chord, when one hand has three notes or more, and the note on top, unless it is in that hand.
export function namesOf(p, n, x) {
  const high = n[n.length - 1],
    hands = [true, false].map(lh => n.filter(a => left(p, a) === lh)).filter(a => a.length > 2),
    chord = hands.length ? chordName(p, hands[0], x) : undefined;
  return {chord, note: chord && hands.some(a => a.includes(high)) ? undefined : high?.s};
}

// The notes of event e that are still to play, when has(m) says which keys are down. In a tune that is wide (content/tune.js)
// the upper note of an octave in the left hand is not asked for once the low one is there.
export const lacking = (p, e, has) => {
  const spare = n => p.wide && left(p, n) && has(n.m - 12) && e.n.some(low => low.m === n.m - 12 && left(p, low));
  return e.n.filter(n => !has(n.m) && !spare(n));
};

// Hands stay on the piano: when the piece keeps to the middle of the keyboard, a key at the bottom (C2 or lower)
// means "again" and a key at the top (C6 or higher) means "next".
export const reach = p =>
  p.reach ||
  (p.reach = [Math.min(...p.ev.flatMap(e => e.n.map(n => n.m))), Math.max(...p.ev.flatMap(e => e.n.map(n => n.m)))]);

// How many beats all the notes of an event sound together. It is less than the event where a hand has a rest before the next note.
export const lasts = e => Math.min(e.d, ...e.n.map(n => n.len ?? e.d));

// Which octave the keyboard is set to: the key against the nearest note of the event with the same name. undefined: no such note.
export const octaveOff = (e, m) =>
  e.n
    .map(n => m - n.m)
    .filter(d => d % 12 === 0)
    .sort((a, b) => Math.abs(a) - Math.abs(b))[0];

// A long note is a dotted quarter or more. It is cut short when the key comes up, or the next note comes, before about half its length. In a solo it is up to you.
export const isLong = (p, e) => !p.read && !e.jam && lasts(e) / p.q >= 1.5;

// How the hand reaches event i of a scale: the thumb passes 'under' going up, a finger crosses 'over' the thumb going down.
export function pass(ev, i) {
  const a = ev[i - 1],
    b = ev[i];
  if (!a?.f || !b?.f || top(a).m === top(b).m) return '';
  const up = top(b).m > top(a).m,
    fwd = b.lh ? !up : up; // fwd: the direction in which this hand's finger numbers rise
  return fwd && b.f === 1 && a.f > 1 ? 'under' : !fwd && a.f === 1 && b.f > 1 ? 'over' : '';
}
// The part of event e that is for one hand, with its own finger. In a scale for both hands the left hand has the first note and the finger lf.
// In the chords of a key each note has its own finger.
export function inHand(e, lh) {
  if (e.n[0].f) {
    const n = e.n.filter(n => !!n.lh === lh);
    return n.length ? {n, f: e.f, lh} : null;
  }
  if (e.lf) {
    const n = e.n.filter(n => !!(n.l ?? n.lh) === lh);
    return n.length ? {n, f: lh ? e.lf : e.f, lh} : null;
  }
  return !!e.lh === lh ? e : null;
}
export const SHARPS = [3, 0, 4, 1, 5, 2, 6];
export const FLATS = [6, 2, 5, 1, 4, 0, 3];

// where each sharp or flat sits on the treble staff
export const KS_UP = [38, 35, 39, 36, 33, 37, 34];
export const KS_DN = [34, 37, 33, 36, 32, 35, 31];

// Printed as two even eighths, played long and short: the second one falls two thirds into the beat.
// swung: from the beats as printed to the beats as they sound. straight: the way back. span: how long it sounds from beat a to beat b.
const bend = (x, from, to) => {
  const i = Math.floor(x),
    f = x - i;
  return i + (f < from ? (f * to) / from : to + ((f - from) * (1 - to)) / (1 - from));
};
export const swung = (p, x) => held(p, p.swing ? bend(x, 1 / 2, 2 / 3) : x);
export const straight = (p, x) => ((x = freed(p, x)), p.swing ? bend(x, 2 / 3, 1 / 2) : x);
// holds: the soloist stays on a beat, so it sounds longer than it is printed, and all that comes after it is later (content/duets.js). over: the part of a beat it stays on, when that is less than one (play/jobs.js)
const held = (p, x) =>
  (p.holds || []).reduce((y, [b, more, over = 1]) => y + more * Math.max(0, Math.min(1, (x - b) / over)), x);
function freed(p, y) {
  let late = 0;
  for (const [b, more, over = 1] of p.holds || []) {
    const from = b + late;
    if (y <= from) break;
    if (y < from + over + more) return b + ((y - from) * over) / (over + more);
    late += more;
  }
  return y - late;
}
export const span = (p, a, b) => swung(p, b) - swung(p, a);

// How loud beat b of a piece is when the game plays it, from its signs p, f and the ones that grow or fade.
export const LOUD = {pp: 0.14, p: 0.18, mf: 0.32, f: 0.46};
export function loudAt(p, b) {
  const at = p.dyn.filter(([, m]) => m in LOUD),
    a = at.findLast(d => d[0] <= b),
    z = at.find(d => d[0] > b);
  if (!a) return LOUD.mf;
  const moves = z && p.dyn.some(([t, m]) => !(m in LOUD) && t >= a[0] && t <= b);
  return moves ? LOUD[a[1]] + ((LOUD[z[1]] - LOUD[a[1]]) * (b - a[0])) / (z[0] - a[0]) : LOUD[a[1]];
}
