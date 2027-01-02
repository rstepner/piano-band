// Sheet music, drawn as SVG. One function: sheet(piece, {width, height, names, hand, full, line}). few: finger numbers only at the start and where the hand moves. It reads nothing but its arguments, so it also runs in the tests.
//
// piece: as tune() makes it, with e.p set on every event (layout()). What decides the page:
//   ev         events {n:[{step,acc,s,len?,lh?,l?}],d,p,f,pf}. A note lasts n.len beats, or the whole event. The rests come from what is left.
//   n.lh       true: on the lower staff. false: on the upper one. Not set: by pitch, as the scales and the first songs do.
//   n.inner    true for the lower of two voices in one hand: its stems go down
//   n.l        true or false where the hand is not the one of the staff (Satie: left-hand chords on the upper staff)
//   bar, q, pick, sig:[top,bottom], big:3 (beats in one big beat, for 6/8), meters (where the beat changes: barNo() in music.js), k, keyAt:[[bar,k],...], lclef:{bar:'treble'|'bass'} and rclef, the same for the upper staff. treble8 and bass8: the clef with an 8 under it
//   loop (repeat sign), swing, short (a dot at every note shorter than a beat: play it short. [[from,to],...]: only between these beats), dark (no finger numbers at all), pedal (true: down anew at every bar. [beat,...]: at these beats), sym with h and hb (chord names), jam:{bars} (the upper staff stays empty there)
//   holds:[[beat,more],...] (a pause sign over that beat: the soloist stays on it)
//   calls:[bar,...] (the band plays them for you, so they are faint)
//   joins      with hand: before this beat the other hand is yours too, and not faint
//   dyn:[[beat,'pp'|'p'|'mf'|'f'|'<'|'>'|''],...], phr:[[beat of the first note, beat of the last note],...]
// names: draw the letter of the top note, or the chord's name, under the staff the notes are on, for each staff. A tune over chords has its letters in a row above theirs. hand: 'l' or 'r' makes the other hand faint, and '1' all that does not begin on beat 1 of its bar.
// full: the music has the page to itself: bigger, over two lines when they fit, and a left hand alone gets only its own staff.
//
// line: all of it on one line, the bars as close as that takes. For a few bars.
// many: as many lines as fit, each only as high as its own notes need, with the notes no smaller than you can read. Two at least, if it can be.
//
// Gives {svg, K, SH, n, rows, grand, bass, events, drawn}. grand: two staves. bass: one staff, for the left hand.
//   In a piece with a repeat sign its dots have the class rep.
//   svg     one <g class="sys"> for each line of music, each drawn from its own 0,0. n of them, none higher than SH. No more than K fit in the height.
//   rows    for each line: y (where it goes), high, foot (the lowest it reaches), page (the lines of one page fit together), staves (y of the top line of each staff)
//   places  the K places for lines on the page: y and high of each. Line L goes into place L % K
//   h       the size of a staff step. bars: the key and the clefs of each bar
//   events  for each event: x, system, bar (counted on the page from 0), top and bottom (y in its line)
//   drawn   every printed note, chord and rest with the length its shape says, for tests/content.test.js
// Inside a line: .bar (tint, one a bar), .ev with data-i (all that belongs to one event).
// In it <ellipse> is a note head, with its key in data-m: .low on the lower staff, .lh of the left hand on the upper one, .tied when it only carries on a note that was struck before. .name is the letter, .name.chord the chord.
// Every sign says what it is in data-g, by its name in glyphs.js.

import {
  FLATS,
  KS_DN,
  KS_UP,
  SHARPS,
  barFrom,
  barLen,
  barNo,
  inHand,
  namesOf,
  onOne,
  pass,
  pedals,
  top,
} from '../music.js';
import {GLYPH} from './glyphs.js';

const INK = '#35102e';
const TICK = 9; // the room over a line for the dots of the beat (here() in sheet.js)
// Places on a staff are counted from its bottom line, 0, to its top line, 8. BOTTOM: the step (C0=0) of the bottom line.
export const BOTTOM = {treble: 30, bass: 18, treble8: 23, bass8: 11};
const isBass = clef => clef.startsWith('bass');
const isShort = ({short}, o) =>
  o.d < 1 && !!short && (short === true || short.some(([a, b]) => o.t >= a - 0.01 && o.t <= b + 0.01));
export const SIGN = {'': 'n', '#': 's', b: 'b', x: 'x'},
  WIDE = {n: 1.34, s: 1.99, b: 1.81, x: 2, p: 2.92, m: 3.5, f: 2.91};
const PLAIN = [4, 3, 2, 1.5, 1, 0.75, 0.5, 0.25], // lengths one sign can say, in quarter notes
  THREES = [2 / 3, 1 / 3, 1 / 6], // and those of three notes in the time of two
  EPS = 1e-4;
const same = (a, b) => Math.abs(a - b) < EPS,
  onto = (a, v) => same(a / v, Math.round(a / v));
// The longest sign for a stretch of L that is no whole number of sixteenths: whole beats first, then a part of three
const ofThree = L => (L >= 1 ? PLAIN.find(v => v <= L + EPS && v % 1 === 0) : THREES.find(v => v <= L + EPS));
// Three in one half of a beat, and sixteenths in the other: what goes from one half into the other is cut in the middle.
const odd = L => L < 1 && !onto(L, 0.25) && !onto(L, 1 / 6);
const sum = list => list.reduce((a, b) => a + b, 0);
const max = (list, f, least = -Infinity) => list.reduce((m, a) => Math.max(m, f(a)), least);

// What the sign for a length looks like: the note it is based on, its dots, and if it is one of three in a beat.
function shape(L) {
  if (THREES.some(v => same(v, L))) return {base: L * 1.5 > 0.9 ? 1 : L * 1.5 > 0.4 ? 0.5 : 0.25, dots: 0, trip: true};
  const base = [4, 2, 1, 0.5, 0.25].find(v => v <= L + EPS);
  return {base, dots: same(L, base * 1.5) ? 1 : 0};
}
const lengthOf = s => s.whole ?? s.base * (s.dots ? 1.5 : 1) * (s.trip ? 2 / 3 : 1);

// The piece as print sees it: bars, and in each bar the notes and rests of each staff. Times are in beats.
function read(p, full) {
  const q = p.q || 1,
    barOf = t => barNo(p, t + EPS / 2),
    start = p.pick < 0 ? barFrom(p, barOf(-p.pick)) : -(p.pick || 0), // below 0: its first bar begins with a rest
    end = max(p.ev, e => e.p + max(e.n, n => n.len ?? e.d, e.d)); // in a part of a song a chord may sound on after the last note
  const all = p.ev.flatMap(e => e.n),
    two = all.some(n => n.lh ?? n.step < 25),
    lower = n => two && (n.lh ?? (n.step < 28 || (n.step === 28 && !!p.lowC)));
  const bass = (!!full || p.side === 'l' || p.bass || p.step > 0) && all.every(lower), // the left hand alone: one staff, with the bass clef
    grand = two && !bass,
    low = n => grand && lower(n);
  const keyAt = b => (p.keyAt || []).reduce((k, [at, v]) => (at <= b ? v : k), p.k || 0);
  const clefAt = (b, list, first) =>
    Object.entries(list || {}).reduce((c, [at, v]) => (+at <= Math.max(b, 0) ? v : c), first);
  const bars = [],
    staves = grand ? [0, 1] : [0];
  for (let b = barOf(start); barFrom(p, b) < end - EPS; b++)
    bars.push({
      b,
      at: barFrom(p, b),
      from: Math.max(barFrom(p, b), start),
      to: Math.min(barFrom(p, b + 1), end),
      sig: p.meters?.find(m => m[0] === b)?.slice(3), // the beat changes here
      key: keyAt(b),
      clefs: [...(bass ? [] : [clefAt(b, p.rclef, 'treble')]), clefAt(b, p.lclef, 'bass')],
      segs: [],
    });
  // Notes of one staff that start and stop together are one chord. A chord that runs over a bar line, or has a length
  // that no single sign can say, is printed in pieces joined by ties. Such a piece is a seg.
  p.ev.forEach((e, i) => {
    const chords = {};
    for (const n of e.n) {
      const staff = +low(n),
        left = n.l ?? (bass || !!staff),
        len = n.len ?? e.d;
      (chords[[1 - staff, len, left, !n.inner]] ??= {staff, left, inner: !!n.inner, len, n: []}).n.push(n);
    }
    for (const k of Object.keys(chords).sort()) {
      const c = chords[k];
      let t = e.p,
        rest = Math.min(c.len, end - t),
        pv = null;
      while (rest > EPS) {
        const bar = bars[barOf(t) - bars[0].b],
          L = Math.min(rest, bar.to - t) / q,
          toBeat = 1 - ((((t / q + EPS) % 1) + 1) % 1) + EPS,
          one = v => THREES.some(a => same(a, v)) || PLAIN.some(a => same(a, v));
        const d = one(L)
          ? L
          : toBeat < L - EPS && one(toBeat) && toBeat < 1 - EPS
            ? toBeat
            : onto(L, 0.25)
              ? PLAIN.find(v => v <= L + EPS)
              : odd(L)
                ? toBeat - 0.5
                : ofThree(L);
        const s = {
          i,
          staff: c.staff,
          left: c.left,
          inner: c.inner,
          t,
          d: d * q,
          ...shape(d),
          from: pv,
          heads: c.n.map(n => ({n, pos: n.step - BOTTOM[bar.clefs[c.staff]]})).sort((a, b) => a.pos - b.pos),
        };
        if (pv) pv.to = s;
        pv = s;
        bar.segs.push(s);
        t += s.d;
        rest -= s.d;
      }
    }
  });
  for (const bar of bars) {
    for (const staff of staves) {
      const own = bar.segs.filter(s => s.staff === staff).sort((a, b) => a.t - b.t);
      if (!own.length && grand && !staff && p.jam?.bars.includes(bar.b)) continue; // a solo over your left hand needs no rest
      // Two voices only where notes overlap: the hand of the staff has its stems up, the visitor down.
      const two = own.some((s, j) => own.some((o, k) => k > j && o.t < s.t + s.d - EPS));
      const rests = (two ? [0, 1] : [0]).map(voice => {
        const line = two ? own.filter(s => (s.inner || s.left !== !!staff) === !!voice) : own,
          out = [];
        let t = bar.from;
        line.forEach(s => {
          s.voice = voice;
          s.two = two;
        });
        group(line, p, bar, two && (voice ? -1 : 1));
        for (const s of [...line, {t: bar.to, d: 0}]) {
          out.push(...restsOf(t, s.t, bar, p, q).map(r => ({...r, staff, voice, left: s.left ?? !!staff})));
          t = s.t + s.d;
        }
        return out;
      });
      if (!two) {
        bar.segs.push(...rests[0]);
        continue;
      }
      // a rest that both voices have is printed once, in the middle; any other one moves out of the way of the other voice
      const [a, b] = rests,
        twin = (r, list) => list.some(o => same(o.t, r.t) && same(o.d, r.d)),
        lows = own.filter(s => !s.voice).map(s => s.heads[0].pos);
      a.forEach(r => {
        if (!twin(r, b)) r.shift = 6;
      });
      b.forEach(r => {
        if (twin(r, a)) r.hidden = true;
        else r.shift = Math.min(-5, Math.min(...lows) - 9);
      });
      bar.segs.push(...a, ...b);
    }
    accidentals(bar);
  }
  return {q, bars, grand, bass, staves, end};
}
// The rests that fill from a to b, each on a place where its length is easy to count.
function restsOf(a, b, bar, p, q) {
  if (same(a, bar.from) && same(b, bar.to) && bar.b >= 0)
    return [{rest: true, t: a, d: b - a, base: 4, dots: 0, whole: (b - a) / q}];
  const out = [],
    beat = (p.big || 1) / q;
  while (a < b - EPS) {
    const at = (a - bar.at) / q,
      room = (b - a) / q,
      toBeat = 1 - ((((a / q + EPS) % 1) + 1) % 1) + EPS,
      cell = Math.min(room, toBeat);
    const three = !onto(cell, 0.25) && (odd(cell) ? toBeat - 0.5 : ofThree(cell)),
      L =
        three ||
        (p.big ? [beat, 1, 0.5, 0.25] : [2, 1, 0.5, 0.25]).find(
          v =>
            v <= room + EPS &&
            (p.big
              ? onto(v === 1 ? at / beat : at, v === 1 ? 1 : v)
              : v === 2
                ? q === 1 && onto(barLen(p, bar.b), 2) && onto(at, 2)
                : v <= Math.max(beat, 0.25) && onto(at, v)),
        );
    if (!L) throw Error(`${p.id}: no rest fits at beat ${a}`);
    out.push({rest: true, t: a, d: L * q, ...shape(L)});
    a += L * q;
  }
  return out;
}
// Beam groups: eighths in 4/4 go in fours, unless that half bar has shorter notes. 6/8 goes in threes, a 3/8 bar is one group,
// the rest goes by the beat. The note furthest from the middle line turns the stems of its whole group.
function group(line, p, {at, b}, up) {
  const half = s => Math.floor((s.t - at) / 2 + EPS),
    small = s => s.trip && s.base < 0.5, // six of them in a beat go in threes
    busy = new Set(line.filter(s => s.base < 0.5 || s.trip).map(half));
  const beat = s =>
    small(s)
      ? 's' + Math.floor(((s.t - at) / (p.q || 1)) * 2 + EPS)
      : p.big
        ? Math.floor((s.t - at) / p.big + EPS)
        : p.q === 2
          ? 0
          : barLen(p, b) === 4 && !busy.has(half(s))
            ? 'h' + half(s)
            : Math.floor(s.t - at + EPS);
  line.forEach((s, j) => {
    const pv = line[j - 1];
    s.run = pv && s.base < 1 && pv.base < 1 && same(pv.t + pv.d, s.t) && beat(pv) === beat(s) ? pv.run : [];
    s.run.push(s);
  });
  for (const s of line) {
    const pos = s.run.flatMap(o => o.heads.map(h => h.pos)),
      lo = Math.min(...pos),
      hi = Math.max(...pos);
    s.up = up || (lo + hi < 8 ? 1 : -1);
    // how far the group reaches, about: the stems are 3.5 spaces long
    const head = p.short ? 3.5 : 1.5, // with the dot of a short note
      stem = 7 + (s.trip ? 3.5 : s.run.some(o => o.base < 0.5) ? 1 : 0);
    s.reach =
      s.base === 4
        ? [lo - 1.5, hi + 1.5]
        : s.up > 0
          ? [lo - head, Math.max(hi + stem, 4)]
          : [Math.min(lo - stem, 4), hi + head];
  }
}
// A sharp, flat or natural is printed only where the note differs from the key signature and from earlier in the bar, on the same staff.
function accidentals(bar) {
  const said = {},
    ks = bar.key,
    inKey = l =>
      ks > 0 && SHARPS.slice(0, ks).includes(l) ? '#' : ks < 0 && FLATS.slice(0, -ks).includes(l) ? 'b' : '';
  for (const s of bar.segs.filter(s => !s.rest && !s.from).sort((a, b) => a.t - b.t)) {
    const cols = []; // in a chord, signs that would touch step to the left
    for (const h of [...s.heads].reverse()) {
      const k = s.staff + '/' + h.n.step,
        was = said[k] ?? inKey(h.n.step % 7);
      said[k] = h.n.acc;
      if (h.n.acc === was) continue;
      let c = 0;
      while (cols[c]?.some(p => Math.abs(p - h.pos) < 6)) c++;
      (cols[c] ??= []).push(h.pos);
      h.sign = SIGN[h.n.acc];
      h.col = c;
      s.cols = cols.length;
      s.reach = [Math.min(s.reach[0], h.pos - 3), Math.max(s.reach[1], h.pos + 3)];
    }
  }
}
// Heads a second apart sit on both sides of the stem. The one at the stem's own end keeps its place.
function sides(s) {
  const list = s.up > 0 ? s.heads : [...s.heads].reverse();
  list.forEach((h, j) => {
    const pv = list[j - 1];
    h.off = pv && !pv.off && Math.abs(pv.pos - h.pos) === 1 ? s.up * 2.3 : 0;
  });
  return [Math.min(...s.heads.map(h => h.off)), Math.max(...s.heads.map(h => h.off))];
}

export function sheet(
  p,
  {width: W, height: H, names = true, hand = 'b', full = false, many = false, few = false, line = false},
) {
  const {q, bars, grand, bass, staves, end} = read(p, full),
    sig = p.sig || [p.bar, 4 * q],
    wideSig = sig.some(d => d > 9),
    sounds = s => !s.rest;
  for (const b of bars) for (const s of b.segs) s.bar = b.b;
  // what the band plays for you is faint: the hand you leave out, and the bars you only listen to
  const call = s => p.calls?.includes(s.bar),
    begins = s => (s.rest ? s.t : p.ev[s.i].p), // a note that is held over a bar line began before it
    away = s =>
      call(s) ||
      (hand === '1' ? !onOne(p, begins(s)) : hand !== 'b' && s.left !== (hand === 'l') && !(begins(s) < p.joins - EPS)),
    faint = (s, g) => (g && away(s) ? `<g opacity="${call(s) ? 0.45 : 0.25}">${g}</g>` : g);
  // your notes of each event, and what is written under them, for each staff
  const yours = p.ev.map(() => staves.map(() => []));
  for (const s of bars.flatMap(b => b.segs))
    if (sounds(s) && !s.from && !away(s)) yours[s.i][s.staff].push(...s.heads.map(a => a.n));
  const letters = new Map(
    p.ev.map((e, i) => [
      e,
      yours[i].map(own => {
        const n = e.n.filter(a => own.includes(a));
        return {n, ...namesOf(p, n, e.p)};
      }),
    ]),
  );
  // ---------- up and down, in staff steps ----------
  // On two staves there is a gap between them, as in printed music, wide enough for what hangs into it.
  const reach = (list, staff, k) =>
      max(
        list.filter(s => s.staff === staff),
        s => (s.reach ? (k ? s.reach[1] - 8 : -s.reach[0]) : s.shift ? (k ? s.shift - 1 : -s.shift - 1) : 0),
        0,
      ),
    dyn = p.dyn || [];
  // the room these bars need: over the staff, between the two, under them, in all, and how far down the loud and soft signs are.
  // low: how far the notes hang under the upper staff. free: what the gap has left for the letters there
  const room = some => {
    const segs = some.flatMap(b => b.segs),
      loud = dyn.length
        ? some.filter(b => b.to > dyn[0][0] + EPS && b.at <= dyn[dyn.length - 1][0] + EPS).flatMap(b => b.segs)
        : [],
      low = reach(segs, 0, 0),
      dynRow = (grand && names ? low : reach(loud, 0, 0)) + 3, // under the letters
      over = Math.max(3, reach(segs, 0, 1) + (p.phr || p.holds ? 4 : 0)), // the treble sign itself needs 3
      gap = grand
        ? Math.max(
            9,
            max(some, b => reach(b.segs, 0, 0) + reach(b.segs, 1, 1)) + 1.5,
            dyn.length ? dynRow + 3 + reach(loud, 1, 1) : 0,
          )
        : 0,
      under =
        Math.max(
          some.some(b => grand && b.clefs[1] === 'bass') && !p.lclef
            ? 1
            : some.some(b => b.clefs.at(-1) === 'treble8')
              ? 6
              : 3.4,
          grand ? reach(segs, 1, 0) : Math.max(reach(segs, 0, 0), dyn.length ? dynRow + 2.5 : 0),
        ) + (p.pedal ? 5 : 0);
    return {
      over,
      gap,
      span: over + (grand ? 16 + gap : 8) + under,
      dynRow,
      low,
      free: grand && !dyn.length ? gap - low - reach(segs, 1, 1) : 0,
    };
  };
  const all = room(bars),
    {span, free} = all;
  const lefts = p.ev.some(e => e.lf && e.pl !== false) && p.ev.map(e => inHand(e, true)), // the fingers of the left hand
    over = grand && p.ev.some(e => e.pf && !e.lh && !e.n[0].f), // on two staves the right hand has its fingers over the music, and the left hand under it
    under = e => (e.pf && (!over || e.lh)) || (e.lf && e.pl !== false),
    signsUp = p.swing ? 24 : p.sym ? 18 : 0,
    big = full ? Math.min(1.5, Math.max(1, H / 440)) : 1; // letters and finger numbers grow with a big page
  // Fingers that were worked out (content/findfingers.js) are on every note, also those of a chord. As a stack like in print, or side by side ('row') where the lines are low, or not at all.
  // worked[1]: the notes of the left hand for each event, or nothing where no finger is printed. worked[0]: the right hand's
  const worked =
      p.ev.some(e => e.n.some(n => n.finger)) &&
      [false, true].map(lh => {
        let was = '';
        const notes = p.ev.map(e => {
          const n = e.n.filter(n => !!(n.l ?? n.lh) === lh).sort((a, b) => a.m - b.m);
          if (!n.length) return null;
          const name = barNo(p, e.p) + ':' + n.map(x => x.m + '.' + x.finger),
            again = n.length > 1 && name === was; // the same chord again in the bar
          was = name;
          return n[0].finger && !again && (lh ? e.pl : e.pf) ? n : null;
        });
        return new Map(p.ev.map((e, i) => [e, notes[i]]));
      }),
    rightUp = !!worked && grand;
  let style = 'stack',
    head = signsUp + (over ? 18 : 0);
  const stackOf = list => (style === 'none' ? 0 : max(list, n => (n ? (style === 'row' ? 1 : n.length) : 0), 0));
  const print = how => {
    style = how;
    const rightHigh = rightUp && stackOf([...worked[0].values()]);
    if (rightUp) head = signsUp + (rightHigh && 5 + 13 * big * rightHigh);
  };
  if (worked) print('stack');
  // What stands under the notes of these events, the letters z times as large: nameRow is how far the chords' names are under the letters, for each staff, foot how high it all is, and upper how high the letters under the upper of two staves are.
  const below = (ev, z) => {
    const nameRow = staves.map(st => (ev.some(e => letters.get(e)[st].chord && letters.get(e)[st].note) ? 15 * z : 0)),
      high = st => (names && ev.some(e => letters.get(e)[st].n.length) ? 20 * z + nameRow[st] : 0),
      stack = worked
        ? stackOf(ev.flatMap(e => (rightUp ? [1] : [0, 1]).map(k => worked[k].get(e))))
        : Math.max(0, ...ev.filter(under).map(e => (e.pf && e.n[0].f ? e.n.length : 1))); // the fingers of a chord stand over each other
    // the upper letters stand close over what follows, as every bit of this row makes the notes smaller
    return {
      nameRow,
      upper: grand && high(0) ? high(0) - 3 * z : 0,
      foot: (high(+grand) || 4) + (stack && (3 + 13 * stack) * z),
    };
  };
  const belowAll = below(p.ev, big),
    apart = ({upper, free}, h) => Math.max(0, upper - free * h); // how much further apart the letters push the two staves
  // ---------- sizes ----------
  // One line or two on the page, and the size of a staff step (h). Two lines only when they stay readable.
  const wide = L => 16 + 26 * L ** 0.6,
    most = K => (full ? (W < 500 ? 7.6 : 12) : W < 500 ? 6.5 : K === 2 ? 7 : 8.5),
    size = K => {
      const left = H / K - 8 - (full ? TICK : 0) - head - belowAll.foot;
      return Math.min(most(K), left / span, (left - belowAll.upper) / (span - free));
    };
  const signs = k => Math.abs(k) * (k > 0 ? 2.05 : 1.85);
  bars.forEach((b, j) => {
    const nx = bars[j + 1];
    b.cancel =
      nx && nx.key !== b.key
        ? Array.from({length: Math.abs(b.key)}, (_, i) => i).filter(i => b.key * nx.key <= 0 || i >= Math.abs(nx.key))
        : null; // the old signs the new key takes away
    b.newClefs = nx ? staves.filter(st => nx.clefs[st] !== b.clefs[st]).map(st => [nx.clefs[st], st]) : [];
    b.tail = b.newClefs.length ? 6 : 0;
    b.after = (b.cancel ? b.cancel.length * 1.6 + signs(nx.key) + 2 : 0) + (nx?.sig ? 5.2 : 0);
    // Every moment where a note or a rest starts is one place in the bar, the same for both hands.
    b.slots = [b.from, ...b.segs.filter(s => !s.whole && !s.hidden).map(s => s.t)]
      .sort((a, c) => a - c)
      .filter((t, i, l) => !i || !same(t, l[i - 1]))
      .map((t, i, l) => {
        const here = b.segs.filter(s => same(s.t, t) && !s.whole && !s.hidden),
          slot = {t, L: ((l[i + 1] ?? b.to) - t) / q, before: 1.3, behind: 1.3, i: here.find(s => !s.rest)?.i};
        for (const s of here) {
          s.slot = slot;
          if (s.rest) {
            slot.behind = Math.max(slot.behind, 1.3 + (s.dots ? 1.3 : 0));
            continue;
          }
          const [l0, r0] = sides(s),
            flag = s.base < 1 && s.run.length === 1 && s.up > 0 ? 2.7 : 0,
            whole = s.base === 4 ? 0.45 : 0;
          s.edge = 1.25 + r0 + whole;
          s.left0 = 1.25 - l0 + whole;
          slot.before = Math.max(slot.before, s.left0 + (s.cols ? 0.3 + s.cols * 2.15 : 0), s.from ? 1.8 : 0);
          slot.behind = Math.max(slot.behind, s.edge + Math.max(flag, s.dots ? 1.6 : 0));
          if (s.heads.some(h => h.pos < -1 || h.pos > 9)) {
            slot.before = Math.max(slot.before, 1.7);
            slot.behind = Math.max(slot.behind, 1.7);
          }
        }
        return slot;
      });
  });
  // Side by side the fingers of a chord are wide. How much room two chords next to each other need for them
  const rowW = (slot, k) => 11 * (worked[k].get(p.ev[slot?.i])?.length ?? 0);
  const fingersW = (b, i) =>
    style !== 'row'
      ? 0
      : max([0, 1], k => {
          const [a, c] = [rowW(b.slots[i], k), rowW(b.slots[i + 1], k)];
          return a && c ? (a + c) / 2 + 3 : 0;
        });
  const least = (b, i, h) => Math.max((b.slots[i].behind + (b.slots[i + 1]?.before ?? 0.6) + 0.7) * h, fingersW(b, i));
  const lead = (b, h, k) => Math.max(10 * Math.max(1, k), b.slots[0].before * h + 6);
  const barW = (b, h, k) =>
    lead(b, h, k) +
    b.slots.reduce((a, s, i) => a + Math.max(least(b, i, h), wide(s.L) * k), 0) +
    4 * k +
    (b.tail + b.after) * h;
  const X0 = grand ? 13 : 6,
    pre = (row, h, first) => X0 + (7.4 + signs(row.key) + (first ? (wideSig ? 8.8 : 5.4) : row.sig ? 5.4 : 1.4)) * h;
  const fit = h => {
    while (h > 3 && bars.some((b, j) => pre(b, h, !j) + barW(b, h, 0) > W - 8)) h *= 0.97;
    return h;
  }; // the fullest bar has to fit on one line
  const starts = !full && bars.length > 1 && bars[0].b < 0; // an opening half bar shares its line with the first full one
  const share = (h, close, inRow) => {
    const lines = [[]];
    let sum = 0;
    for (const b of bars) {
      const row = lines[lines.length - 1],
        w = barW(b, h, close);
      if (
        row.length &&
        !(starts && b === bars[1]) &&
        (sum + w > W - pre(row[0], h, lines.length === 1) - 8 || row.length >= inRow + (starts && lines.length === 1))
      ) {
        lines.push([b]);
        sum = w;
      } else {
        row.push(b);
        sum += w;
      }
    }
    const [lastRow, prevRow] = [lines[lines.length - 1], lines[lines.length - 2]];
    if (
      lastRow.length === 1 &&
      prevRow?.length > 2 &&
      barW(prevRow[prevRow.length - 1], h, 0.8) + barW(lastRow[0], h, 0.8) < W - pre(lastRow[0], h) - 8
    )
      lastRow.unshift(prevRow.pop()); // no bar alone at the end
    return lines;
  };
  const plan = many ? (worked ? withFingers() : pages()) : line ? single() : two();
  const {h, lines, K} = plan;

  // The fingers must not cost the second line, or make the notes too small. In a part, where you learn them, they are always there.
  function withFingers() {
    print('none');
    const bare = pages(),
      good = a => a?.K >= Math.min(2, bare.K) && a.h >= Math.min(4.4, bare.h * 0.9);
    print('stack');
    const stack = pages();
    if (good(stack)) return stack;
    print('row');
    const row = pages();
    if (row && (p.part || good(row))) return row;
    print('none');
    return bare;
  }
  // One line, with large notes.
  function single() {
    let h = fit(size(1));
    while (h > 2 && pre(bars[0], h, true) + bars.reduce((a, b) => a + barW(b, h, 0), 0) > W - 8) h *= 0.97;
    h *= 0.85; // some air between the notes
    return {
      h,
      lines: [bars],
      K: 1,
      places: [{high: H, y: 0}],
      set: [{...all, ...belowAll, z: big, high: H, y: 0, page: 0}],
    };
  }
  // One size for every line, and one or two lines on the page.
  function two() {
    const h1 = fit(size(1)),
      h2 = fit(size(2)),
      long = full ? bars.length > 1 : bars.reduce((a, b) => a + barW(b, h2, 1), 0) > W - 110,
      K = (size(2) >= 5.2 || h2 > h1 * 0.9) && long ? 2 : 1,
      // a full page shares the bars out over both lines, and sets them a little closer when that saves turning the page
      inRow = full && K === 2 ? Math.min(4, Math.ceil(bars.length / 2)) : 4,
      close = !full ? 1 : W < 500 ? 0.1 : 0.6;
    let h = K === 2 ? h2 : h1,
      lines = share(h, close, inRow);
    // four bars on a full page stay on its two lines: smaller notes, so that no page has to turn
    while (full && K === 2 && bars.length <= 4 && lines.length > 2 && h > 5) {
      h *= 0.97;
      lines = share(h, close, inRow);
    }
    return {
      h,
      lines,
      K,
      places: Array.from({length: K}, (_, k) => ({high: H / K, y: (k * H) / K})),
      set: lines.map((_, L) => ({
        ...all,
        ...belowAll,
        z: big,
        high: H / K,
        y: ((L % K) * H) / K,
        page: Math.floor(L / K),
      })),
    };
  }
  // As many lines as the page holds. Line L has the place L % K, so the next lines come into the places of those that are played (move() in sheet.js).
  // First of all few pages, then more lines to read ahead, then large notes. Two lines may have smaller notes than one: you always see the next one.
  function pages() {
    const most = W < 500 ? 6.5 : H > 400 ? 12 : 8,
      LARGE = 8, // larger only in a tall window, for music that is all on the page, and it leaves the band a good part
      least = grand ? 4.4 : 5.2, // smaller only when two lines do not fit otherwise
      SMALL = 4.4,
      LEAST = grand && names ? 3.2 : 3.4, // and never smaller than this for them. With letters under both staves a bit smaller, or a phone on its side would have to leave the letters out
      joined = h => (starts ? pre(bars[0], h, true) + barW(bars[0], h, 0) + barW(bars[1], h, 0) : 0),
      tight = bars.map((b, j) => h => pre(b, h, !j) + barW(b, h, 0)),
      fits = h => tight.every(w => w(h) <= W - 8) && joined(h) <= W - 8;
    let best = null;
    for (let h = most; h > 2; h -= 0.15) {
      const alone = best && best.K < 2 && (p.loop || best.lines.length > 1) && h > LEAST - EPS;
      if (best && !alone && h < Math.min(least, best.first * 0.9) - EPS) break;
      if (!fits(h)) continue;
      for (const close of [1, 0.5, 0]) {
        const lines = share(h, close, 4),
          z = h < SMALL ? 0.87 : Math.max(1, h / LARGE), // small notes have small letters
          set = lines.map(row => ({
            ...room(row),
            ...below(
              [...new Set(row.flatMap(b => b.segs.map(s => s.i)))].flatMap(i => p.ev[i] ?? []),
              z,
            ),
            z,
          })),
          highs = set.map(r => Math.ceil(head + r.span * h + apart(r, h) + r.foot + (z < 1 ? 0 : 5) + TICK));
        // the lines of a piece that goes round come in every place, and the one after its last is its first again
        const places = K =>
          Array.from({length: K}, (_, k) => Math.max(...highs.filter((_, L) => p.loop || L % K === k)));
        let K = Math.min(p.loop ? Math.max(2, lines.length) : lines.length, Math.floor(H / Math.min(...highs)));
        while (K && sum(places(K)) > H) K--;
        if (!K) continue;
        const last = Math.ceil(lines.length / K) - 1;
        if (h > LARGE && (last || sum(places(K)) > H * 0.8)) continue;
        if (!best || last < best.last || (last === best.last && K > best.K))
          best = {h, lines, set, highs, places: places(K), K, last, first: best?.first ?? h};
      }
    }
    if (!best) return null; // no room for a single line
    // what is left over goes between the lines
    const {h, lines, set, highs, places, K} = best,
      gap = Math.min(24, (H - sum(places)) / (K + 1));
    const at = places.map((high, k) => ({high, y: sum(places.slice(0, k)) + gap * (k + 1)}));
    set.forEach((r, L) => Object.assign(r, {high: highs[L], y: at[L % K].y, page: Math.floor(L / K)}));
    return {h, lines, K, set, places: at};
  }

  // ---------- pens ----------
  // where the line that is being drawn has its parts. line0: the top line of the upper staff. foot0: under the lowest note
  let SH, y0, line0, foot0, gap, mid, low, dynRow, foot, nameRow, z;
  const ruled = r => {
    ({high: SH, gap, low, dynRow, foot, nameRow, z} = r);
    mid = apart(r, h);
    const top = many || full ? TICK : 0;
    y0 = Math.max(z < 1 ? 0 : 4, (SH - top - head - r.span * h - mid - foot) / 2) + top;
    line0 = y0 + head + r.over * h;
    foot0 = y0 + head + r.span * h + mid;
    r.foot = foot0 + foot; // the lowest it reaches
    r.staves = [line0, line0 + (8 + gap) * h + mid];
  };
  const y = (pos, staff) => line0 + (8 - pos + (staff ? 8 + gap : 0)) * h + (staff ? mid : 0),
    f = v => +v.toFixed(1);
  const glyph = (g, x, y, s = h, ink = ' fill="currentColor"') =>
      `<path data-g="${g}" transform="translate(${f(x)} ${f(y)}) scale(${+s.toFixed(3)})" d="${GLYPH[g]}"${ink}/>`,
    black = ` fill="${INK}"`;
  const text = (x, y, t, size, more = 'text-anchor="middle"') =>
    `<text x="${f(x)}" y="${f(y)}" ${more} font-size="${size}">${t}</text>`;
  // as in a printed chord chart: C+, C°, Cma7
  const pretty = s =>
    s.replace(/#/g, '♯').replace(/b/g, '♭').replace('maj', 'ma').replace('dim', '°').replace('aug', '+');
  const stroke = (d, w = 1.6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${f(w)}"/>`,
    rule = (d, w = 1, o = 1) =>
      `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(w)}"${o < 1 ? ` stroke-opacity="${o}"` : ''}/>`;
  // a tie or a phrase: thin at the ends, thick in the middle. lift < 0 bends up.
  const arc = (
    x1,
    y1,
    x2,
    y2,
    lift,
    ink = 'currentColor',
    a = x1 + (x2 - x1) * 0.25,
    b = x2 - (x2 - x1) * 0.25,
    t = Math.sign(lift) * h * 0.45,
  ) =>
    `<path d="M${f(x1)} ${f(y1)}C${f(a)} ${f(y1 + lift)} ${f(b)} ${f(y2 + lift)} ${f(x2)} ${f(y2)}C${f(b)} ${f(y2 + lift - t)} ${f(a)} ${f(y1 + lift - t)} ${f(x1)} ${f(y1)}z" fill="${ink}" stroke="${ink}" stroke-width=".8"/>`;
  const keySigns = (k, x, b, skip) =>
    staves
      .map(st => {
        let at = x;
        return Array.from({length: Math.abs(k)}, (_, j) => {
          if (skip && !skip.includes(j)) return '';
          const g = skip ? 'n' : k > 0 ? 's' : 'b',
            o = glyph(
              g,
              at,
              y((k > 0 ? KS_UP : KS_DN)[j] - BOTTOM.treble - (isBass(b.clefs[st]) ? 2 : 0), st),
              h,
              black,
            );
          at += (skip ? 1.6 : k > 0 ? 2.05 : 1.85) * h;
          return o;
        }).join('');
      })
      .join('');
  const clef = (name, st, x, s = h) =>
    glyph(isBass(name) ? 'bass' : 'treble', x, y(isBass(name) ? 6 : 2, st), s, black) +
    (name.endsWith('8')
      ? glyph('d8', x + (isBass(name) ? 1.2 : 1.7) * s, y(isBass(name) ? -1.5 : -4.6, st), s * 0.55, black)
      : '');
  const stemX = s => s.x + s.up * 1.15 * h;

  // One note or chord with all that belongs to it. Beamed stems reach to s.tip, set by beam().
  function chord(s) {
    const x = s.x,
      st = s.staff,
      lo = s.heads[0].pos,
      hi = s.heads[s.heads.length - 1].pos,
      dots = new Set(),
      alone = s.base < 1 && s.run.length === 1;
    const cls = [st ? 'low' : grand && s.left && 'lh', s.from && 'tied'].filter(Boolean).join(' '),
      kind = cls && ` class="${cls}"`;
    let g = '';
    const ledger = pos => {
      const near = s.heads.filter(a => (pos < 0 ? a.pos <= pos + 1 : a.pos >= pos - 1)).map(a => a.off);
      return stroke(
        `M${f(x + (Math.min(...near) - 2) * h)} ${f(y(pos, st))}H${f(x + (Math.max(...near) + 2) * h)}`,
        1.6,
      );
    };
    for (let v = -2; v >= lo; v -= 2) g += ledger(v);
    for (let v = 10; v <= hi; v += 2) g += ledger(v);
    s.heads.forEach((a, j) => {
      const X = x + a.off * h,
        Y = y(a.pos, st),
        open = s.base >= 2;
      g += `<ellipse${kind} data-m="${a.n.m}" cx="${f(X)}" cy="${f(Y)}" rx="${f(h * 1.25)}" ry="${f(h * 0.92)}" transform="rotate(-18 ${f(X)} ${f(Y)})" fill="${open ? 'none' : 'currentColor'}"/>`;
      if (open) g += s.base === 4 ? glyph('whole', X - 1.69 * h, Y) : glyph('open', X - 1.24 * h, Y, h * 1.05);
      if (a.sign)
        g += glyph(
          a.sign,
          x - (s.left0 + 0.35 + a.col * 2.15 + WIDE[a.sign]) * h,
          Y,
          h,
          ` fill="currentColor"${st ? ' class="low"' : ''}`,
        );
      if (s.dots) {
        let d = a.pos % 2 ? a.pos : a.pos + 1;
        if (dots.has(d)) d -= 2;
        dots.add(d);
        g += `<circle cx="${f(x + (s.edge + 1 + (alone && s.up > 0 ? 0.9 : 0)) * h)}" cy="${f(y(d, st))}" r="${f(h * 0.4)}" fill="currentColor"/>`;
      }
      // ties: in a chord the upper ones bend up and the lower ones down, on one note away from the stem
      const tie = (o, x1, x2) => {
        const dir = o.two ? -o.up : o.heads.length === 1 ? o.up : j < o.heads.length / 2 ? 1 : -1,
          Yt = Y + dir * h * 1.25;
        return arc(x1, Yt, x2, Yt, dir * Math.min(h * 2.6, h + (x2 - x1) * 0.05));
      };
      if (s.from) g += tie(s.from, s.from.L === s.L ? s.from.x + (s.from.edge + 0.1) * h : x - 3.6 * h, x - 1.1 * h);
      if (s.to && s.to.L !== s.L) g += tie(s, x + (s.edge + 0.1) * h, s.end - 3);
    });
    if (s.base < 4) {
      const sx = stemX(s),
        tip = s.tip ?? y(s.up > 0 ? Math.max(hi + 7, 4) : Math.min(lo - 7, 4), st);
      s.tip = tip;
      g += stroke(`M${f(sx)} ${f(y(s.up > 0 ? lo : hi, st) - s.up * 0.3 * h)}V${f(tip)}`);
      if (alone) g += glyph((s.up > 0 ? 'up' : 'dn') + (s.base < 0.5 ? 16 : 8), sx - 0.8, tip);
    }
    s.top = Math.min(y(hi + 1, st), s.tip ?? 1e9);
    s.bottom = Math.max(y(lo - 1, st), s.tip ?? 0);
    return g;
  }
  // The dot of a short note: at the head, away from the stem, and never on a line.
  function shortDot(s) {
    const near = s.up > 0 ? s.heads[0].pos : s.heads.at(-1).pos,
      at = near - 2 * s.up,
      pos = at % 2 || at < 0 || at > 8 ? at : at - s.up;
    return `<circle class="short" cx="${f(s.x)}" cy="${f(y(pos, s.staff))}" r="${f(h * 0.42)}" fill="currentColor"/>`;
  }
  // The beams of a group, over the stems or under them. Sixteenths get a second one, short where it has no neighbour.
  function beam(run) {
    const u = run[0].up,
      A = run[0],
      Z = run[run.length - 1],
      far = s => y(u > 0 ? s.heads[s.heads.length - 1].pos : s.heads[0].pos, s.staff),
      two = run.some(s => s.base < 0.5);
    const tip = s => far(s) - u * (two ? 7.4 : 6.8) * h,
      dx = stemX(Z) - stemX(A),
      inner = run.slice(1, -1).some(s => u * tip(s) < Math.min(u * tip(A), u * tip(Z)));
    const m = inner ? 0 : (Math.max(-2 * h, Math.min(2 * h, tip(Z) - tip(A))) * 0.75) / dx;
    let c = tip(A) - m * stemX(A);
    for (const s of run) {
      const need = far(s) - u * (two ? 6.4 : 5.6) * h - (m * stemX(s) + c);
      if (u * need < 0) c += need;
    } // no stem gets short
    const need = y(4, A.staff) - ((m * (stemX(A) + stemX(Z))) / 2 + c);
    if (u * need < 0) c += need; // far off the staff, the stems reach the middle line
    const at = x => m * x + c,
      T = u * h * 0.95,
      bar = (x1, x2, lvl) =>
        `<path d="M${f(x1)} ${f(at(x1) + T * lvl * 1.55)}L${f(x2)} ${f(at(x2) + T * lvl * 1.55)}v${f(T)}L${f(x1)} ${f(at(x1) + T * (lvl * 1.55 + 1))}z" fill="${INK}"/>`;
    run.forEach(s => (s.tip = at(stemX(s))));
    let g = bar(stemX(A) - 0.8, stemX(Z) + 0.8, 0);
    run.forEach((s, j) => {
      const pv = run[j - 1],
        nx = run[j + 1];
      if (s.base >= 0.5) return;
      if (nx?.base < 0.5) g += bar(stemX(s) - 0.8, stemX(nx) + 0.8, 1);
      else if (!(pv?.base < 0.5)) g += bar(stemX(s), stemX(s) + (pv ? -2.4 : 2.4) * h, 1);
    });
    if (A.trip && run.every(s => s.trip) && same(sum(run.map(s => s.d)) / q, 3 * (A.d / q))) {
      run.forEach(s => (s.three = true));
      const x = (stemX(A) + stemX(Z)) / 2;
      g += glyph('t3', x - 1.25 * h, at(x) - u * h * 0.9 + (u > 0 ? 0 : 3 * h), h, black);
    }
    return g;
  }

  // The 3 over notes that are three in the time of two, where no beam has it: a longer and a shorter one, or with a rest.
  function threes(b) {
    let g = '';
    for (const staff of staves)
      for (const voice of [0, 1]) {
        const list = b.segs
          .filter(s => s.trip && !s.three && !s.hidden && s.staff === staff && (s.voice || 0) === voice)
          .sort((a, c) => a.t - c.t);
        while (list.length) {
          const from = list[0].t,
            set = [];
          let all = 0;
          // together they fill half a beat, a beat or two
          while (list.length && same(list[0].t, from + all * q)) {
            set.push(list.shift());
            all += set.at(-1).d / q;
            if (set.length > 1 && [0.5, 1, 2].some(v => same(v, all))) break;
          }
          const down = voice === 1,
            notes = set.filter(sounds),
            x = (set[0].x + set.at(-1).x) / 2,
            edge = down
              ? Math.max(y(0, staff), ...notes.map(s => s.bottom)) + 3.4 * h
              : Math.min(y(8, staff), ...notes.map(s => s.top)) - 0.9 * h;
          if (notes.length) g += glyph('t3', x - 1.25 * h, edge, h, black);
        }
      }
    return g;
  }

  // ---------- the page ----------
  const events = p.ev.map(() => null),
    ink = [];
  let html = '',
    bar0 = 0;
  lines.forEach((row, L) => {
    ruled(plan.set[L]);
    const x0 = pre(row[0], h, !L),
      last = L === lines.length - 1,
      total = k => x0 + row.reduce((a, b) => a + barW(b, h, k), 0);
    let k = last && !(full && L) ? 1.7 : 3;
    if (total(k) > W - 8) {
      let lo = 0;
      for (let j = 0; j < 22; j++) {
        const mid = (lo + k) / 2;
        if (total(mid) > W - 8) k = mid;
        else lo = mid;
      }
      k = lo;
    }
    const xEnd = total(k),
      foot2 = y(0, +grand),
      marks = [];
    let s = '',
      tint = '',
      x = x0;
    for (const st of staves) for (let v = 0; v <= 8; v += 2) s += rule(`M${X0} ${f(y(v, st))}H${f(xEnd)}`, 1, 0.55);
    if (grand)
      s +=
        rule(`M${X0} ${f(line0)}V${f(foot2)}`) +
        `<path transform="translate(${X0 - 9} ${f(foot2)}) scale(13 ${f((foot2 - line0) / 8)})" d="${GLYPH.brace}" fill="${INK}"/>`;
    staves.forEach(st => (s += clef(row[0].clefs[st], st, X0 + h)));
    s += keySigns(row[0].key, X0 + 7.4 * h, row[0]);
    const timeSign = (sig, X, wide) =>
      staves.forEach(st =>
        sig.forEach((d, j) =>
          [...String(d)].forEach((c, i, all) => {
            const from = 4.7 + (wide ? 1.7 : 0) + 1.7 * (all.length - 1); // one digit stands in the middle under two
            s += glyph('d' + c, X - (from - 3.4 * i) * h, y(6 - 4 * j, st), h, black);
          }),
        ),
      );
    if (!L) timeSign(sig, x0, wideSig);
    else if (row[0].sig) timeSign(row[0].sig, x0);
    const times = []; // [beat, x] all along the line, for the signs that are tied to a beat and not to a note
    const barLine = (X, w = 1, o = 1) => (s += rule(`M${f(X)} ${f(line0)}V${f(foot2)}`, w, o));
    for (const b of row) {
      const bx = x;
      x += lead(b, h, k);
      b.slots.forEach((o, i) => {
        o.x = x;
        times.push([o.t, x]);
        x += Math.max(least(b, i, h), wide(o.L) * k);
      });
      for (const [name, st] of b.newClefs) s += clef(name, st, x, h * 0.75);
      x += 4 * k + b.tail * h;
      const end = last && b === row[row.length - 1];
      times.push([b.to - 2 * EPS, x]); // just before the bar line, so a sign on the next beat 1 goes to its note
      if (end) {
        barLine(x - 6);
        barLine(x - 1.5, 4);
        if (p.loop)
          for (const st of staves)
            for (const v of [3, 5])
              s += `<circle class="rep" cx="${f(x - 12)}" cy="${f(y(v, st))}" r="${f(h * 0.4)}" fill="${INK}"/>`;
      } // repeat sign
      else barLine(x, 1, b.after ? 1 : 0.55);
      tint += `<rect class="bar" x="${f(bx + 2)}" y="2" width="${f(x - bx - 4)}" height="${f(SH - 4)}" rx="8"/>`;
      b.xEnd = x;
      if (b.after) {
        barLine(x - 3);
        const nx = bars[bars.indexOf(b) + 1];
        if (b.cancel)
          s += keySigns(b.key, x + h, b, b.cancel) + keySigns(nx.key, x + (1.4 + b.cancel.length * 1.6) * h, nx);
        x += b.after * h;
        if (nx.sig) timeSign(nx.sig, x + 0.4 * h);
      }
      for (const o of b.segs) {
        o.L = L;
        o.x = o.slot?.x;
        o.end = xEnd;
        ink.push(o);
        if (!o.rest || o.hidden) continue;
        const v = {4: 6, 2: 4, 1: 4, 0.5: 4, 0.25: 4}[o.base] + (o.shift || 0),
          X = o.whole ? (bx + b.xEnd) / 2 : o.x;
        o.x = X;
        s += faint(
          o,
          `<g color="${INK}">${glyph({4: 'r4', 2: 'r2', 1: 'r1', 0.5: 'r05', 0.25: 'r025'}[o.base], X - 1.1 * h, y(v, o.staff))}${o.dots ? `<circle cx="${f(X + 2 * h)}" cy="${f(y(5 + (o.shift || 0), o.staff))}" r="${f(h * 0.4)}" fill="${INK}"/>` : ''}</g>`,
        );
      }
    }
    // the same chord struck again in the same bar: its name stands under the first one
    const again = (i, st) => {
      const [a, b] = [p.ev[i - 1], p.ev[i]],
        first = e =>
          letters
            .get(e)
            [st].n.slice(0, 3)
            .map(n => n.m)
            .join();
      return !!a && barNo(p, a.p) === barNo(p, b.p) && first(a) === first(b);
    };
    const xAt = t => {
      const j = times.findIndex(([a]) => a >= t - EPS);
      if (j < 1) return times[j < 0 ? times.length - 1 : 0][1];
      const [a, b] = [times[j - 1], times[j]];
      return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
    };
    row.forEach((b, j) => {
      let beams = '';
      const groups = {},
        notes = b.segs.filter(sounds);
      for (const o of notes) if (o.run[0] === o && o.run.length > 1) beams += faint(o, beam(o.run));
      for (const o of notes)
        groups[o.i] = (groups[o.i] || '') + faint(o, chord(o) + (isShort(p, o) ? shortDot(o) : ''));
      for (const i in groups) {
        const e = p.ev[i],
          own = notes.filter(o => o.i == i),
          mineHere = e.n.filter(n => own.some(o => !away(o) && o.heads.some(a => a.n === n))),
          nm = mineHere[mineHere.length - 1];
        let g = groups[i];
        const t = Math.min(...own.map(o => o.top)),
          u = Math.max(...own.map(o => o.bottom));
        if (!events[i]) {
          events[i] = {x: own[0].x, system: L, bar: bar0 + j, top: t, bottom: u};
          for (const st of names ? staves : []) {
            const {chord, note} = letters.get(e)[st],
              under = grand && !st ? y(-low, 0) : foot0,
              name = (s, v, of = '') =>
                `<text class="name${of}" x="${f(own[0].x)}" y="${f(under + v)}" text-anchor="middle" font-size="${f((s.length > 2 ? 12 : 14) * z)}">${s}</text>`;
            if (note) g += name(pretty(note), 15 * z);
            if (chord && !again(+i, st)) g += name(pretty(chord), 15 * z + nameRow[st], ' chord');
          }
          if (worked && style !== 'none')
            for (const [k, list] of worked.entries()) {
              const n = list.get(e),
                v = rightUp && !k ? y0 + head - 5 : foot0 + foot - 4 * z;
              if (!n) continue;
              g +=
                style === 'row'
                  ? text(own[0].x, v, n.map(x => x.finger).join(n.length > 1 ? '\u2009' : ''), f(13 * z))
                  : n.map((x, j) => text(own[0].x, v - 13 * z * j, x.finger, f(13 * z))).join('');
            }
          const finger = (ev, v) =>
            (ev[i].n[0].f
              ? ev[i].n.map((n, j) => text(own[0].x, v - 13 * z * j, n.f, f(13 * z))).join('')
              : text(own[0].x, v, ev[i].f, f(13 * z))) +
            (pass(ev, +i)
              ? `<circle cx="${f(own[0].x)}" cy="${f(v - 4.5 * z)}" r="${f(8.5 * z)}" fill="none" stroke="#d61f5c" stroke-width="1.8"/>`
              : ''); // circled: the hand moves here
          const told = ev => !p.dark && (!few || !+i || pass(ev, +i));
          if (!worked && e.pf && nm === top(e) && told(p.ev))
            g += finger(p.ev, over && !e.lh ? y0 + head - 5 : foot0 + foot - 4 * z);
          if (!worked && lefts?.[i]?.f && e.pl !== false && told(lefts)) g += finger(lefts, foot0 + foot - 4 * z);
        }
        marks.push(`<g class="ev" data-i="${i}">${g}</g>`);
      }
      beams += threes(b);
      marks.push(beams);
    });
    bar0 += row.length;
    const from = row[0].from,
      to = row[row.length - 1].to,
      on = t => t >= from - EPS && t < to - EPS;
    // chord names over the staff, where the chord changes
    if (p.sym)
      p.h.forEach((c, j) => {
        const t = j * (p.hb || p.bar);
        if (on(t) && t < end && c !== p.h[j - 1])
          s += text(xAt(t) - 1.25 * h, y0 + 13, pretty(c), 15, 'text-anchor="start"');
      });
    if (p.swing && !L) s += swing(p.sym ? Math.max(3, x0 - 74) : x0, y0 + 20); // beside the first chord name, and not over the edge
    // the pause sign: over the staff, clear of the notes
    for (const [t] of p.holds || []) {
      if (!on(t)) continue;
      const X = xAt(t),
        Y =
          Math.min(
            line0,
            ...ink.filter(o => o.L === L && !o.rest && !o.staff && o.t <= t && t < o.t + o.d).map(o => o.top),
          ) -
          1.2 * h;
      s += `<g class="pause">${stroke(`M${f(X - 2.6 * h)} ${f(Y)}A${f(2.6 * h)} ${f(2.6 * h)} 0 0 1 ${f(X + 2.6 * h)} ${f(Y)}`, 0.5 * h)}<circle cx="${f(X)}" cy="${f(Y - 0.5 * h)}" r="${f(0.5 * h)}" fill="currentColor"/></g>`;
    }
    // loud and soft: letters, and hairpins up to the next entry. An empty one ends a hairpin without a letter.
    const row0 = y(-dynRow, 0) + mid,
      wideOf = m => [...m].reduce((a, c) => a + (WIDE[c] ?? 0), 0);
    dyn.forEach(([t, m], j) => {
      if (m !== '<' && m !== '>') {
        if (on(t)) {
          let X = xAt(t) - (wideOf(m) * h) / 2;
          for (const c of m) {
            s += glyph(c, X, row0 + h, h, black);
            X += WIDE[c] * h;
          }
        }
        return;
      }
      const nx = dyn[j + 1],
        a = Math.max(t, from),
        b = Math.min(nx[0], to);
      if (a >= b - EPS) return;
      const x1 = xAt(a) - (a === t ? 0 : h),
        x2 = b === nx[0] && on(b) ? xAt(b) - (wideOf(nx[1]) / 2 + 1) * h : xEnd - 4,
        open = v => (1.5 * h * (m === '<' ? v - t : nx[0] - v)) / (nx[0] - t);
      s += [-1, 1].map(d => rule(`M${f(x1)} ${f(row0 + d * open(a))}L${f(x2)} ${f(row0 + d * open(b))}`, 1.4)).join('');
    });
    // phrases: an arc over the right hand, high enough to clear every stem under it
    (p.phr || []).forEach(([a, b]) => {
      const list = row
        .flatMap(b => b.segs)
        .filter(o => sounds(o) && !o.staff && !o.inner && o.t >= a - EPS && o.t <= b + EPS);
      if (!list.length) return;
      const A = list[0],
        Z = list[list.length - 1],
        peak = o => o.top - (o.trip ? 3 : 0) * h - 0.8 * h,
        x1 = on(a) ? A.x : A.x - 3.6 * h,
        x2 = on(b) ? Z.x : xEnd - 3,
        w = v => (v - x1) / (x2 - x1);
      const y1 = peak(A),
        y2 = peak(Z),
        lift = o => (y1 + (y2 - y1) * w(o.x) - peak(o)) / Math.max(0.3, 3 * w(o.x) * (1 - w(o.x)));
      const up = Math.min(5 * h, Math.max(1.8 * h + (x2 - x1) * 0.02, max(list, lift) + 0.5 * h)),
        more = Math.max(0, max(list, o => lift(o) - up) * 0.8);
      s += arc(x1, y1 - more, x2, y2 - more, -up, INK);
    });
    // the pedal: a line for each mark, down at its first note, with a notch where it comes up and goes down again
    if (p.pedal) {
      const Y = foot0 - 1.5,
        marks = pedals(p);
      if (!L) s += glyph('ped', xAt(marks[0]) - 1.3 * h, Y, h * 0.8, black);
      marks.forEach((t, k) => {
        const till = marks[k + 1] ?? end;
        if (till <= from + EPS || t >= to - EPS) return;
        const x1 = on(t) ? xAt(t) + (k ? 0 : 6 * h) : xAt(from) - h,
          up = k && on(t) ? `M${f(x1)} ${f(Y - 2 * h)}l${f(h)} ${f(2 * h)}` : `M${f(x1 - (k ? h : 0))} ${f(Y)}`,
          x2 = on(till) ? xAt(till) : xEnd;
        s +=
          `<g class="ped" data-k="${k}">` +
          rule(`${up}H${f(x2 - h)}${on(till) ? `l${f(h)} ${f(-2 * h)}` : ''}`, 1.2) +
          `</g>`;
      });
    }
    html += `<g class="sys">${tint}${s}${marks.join('')}</g>`;
  });
  return {
    svg: html,
    K,
    places: plan.places,
    SH: Math.max(...plan.set.map(r => r.high)),
    rows: plan.set.map(({y, high, foot, page, staves}) => ({y, high, foot, page, staves})),
    h,
    bars: bars.map(({key, clefs}) => ({key, clefs})),
    n: lines.length,
    grand,
    bass,
    events,
    drawn: ink.map(s => ({
      bar: s.bar,
      staff: s.staff,
      voice: s.voice,
      t: s.t,
      len: lengthOf(s) * q,
      i: s.i,
      heads: s.heads?.length || 0,
      rest: !!s.rest,
    })),
  };
}
// Two eighths = long and short, small, over the first bar
function swing(x, y) {
  const head = x => `<ellipse cx="${x}" cy="${y}" rx="3.1" ry="2.3" transform="rotate(-18 ${x} ${y})" fill="${INK}"/>`,
    line = (d, w = 1.2) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"/>`;
  return `<g class="swing">${
    [x + 4, x + 15, x + 38, x + 52].map(a => head(a) + line(`M${a + 2.8} ${y}V${y - 11}`)).join('') +
    line(`M${x + 6.2} ${y - 10}H${x + 18.4}`, 2.4) +
    line(`M${x + 24} ${y - 6}h7M${x + 24} ${y - 3}h7`) +
    `<path transform="translate(${x + 54.6} ${y - 11}) scale(1.7)" d="${GLYPH.up8}" fill="${INK}"/>` +
    line(`M${x + 36} ${y - 13}v-3h7M${x + 51} ${y - 16}h7v3`, 1) +
    `<path transform="translate(${x + 44.8} ${y - 13.5}) scale(1.7)" d="${GLYPH.t3}" fill="${INK}"/>`
  }</g>`;
}

// How p begins, as a picture for a card: as many bars as stand in the box. wide: of the page it is taken from. fit: 'meet' shows all of that, 'slice' fills the box. high: of that page, past: how much wider it is than what is shown.
export function firstBars(p, wide, fit, {high = 200, past = 20} = {}) {
  const {svg, rows} = sheet(p, {width: wide + past, height: high, names: false});
  return `<svg viewBox="0 ${rows[0].y} ${wide} ${rows[0].high}" preserveAspectRatio="xMinYMid ${fit}" aria-hidden="true">${svg}</svg>`;
}
