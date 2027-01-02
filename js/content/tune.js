// tune(): a piece written as text becomes the events the game plays.
//
// kind         what kind of step it is, when it is not a tune: Drill, Chords, Scale, Layer (layers.js), Fits, bars to find the chord of by ear (play/fits.js), or Jam, a few bars to make up: no stars, never yours, and they never come back (finishJam() in play/finish.js)
// x            both hands in one line, as parse() in music.js reads it
// left, right  or each hand alone, when they move at different times. r is a rest.
//              ^ before a left-hand chord: it is printed on the upper staff.
// inner        a second voice in the right hand, below the tune: its stems go down
// def          beats of a note that names none. q: beats in a quarter note. big: beats in one big beat (3 in 6/8).
// f            one finger digit per event, 0 for none. rf: the same, one per note or chord of the right hand.
// pos          the staff step under finger 1 (right hand) or finger 5 (left hand) of a five-finger position
// h            the band's chords, one per bar, or one per hb beats
// swing        eighths are printed even and played long and short
// groove       what the band plays: a name in grooves.js. None: the plain beat
// feel         of the loop in one of its styles: the word said before it (STYLES in pop.js). styles: true on the piece that they follow
// stop         true: the band is silent wherever no note of the page sounds, in either hand. Leave that silence clean, and a cymbal brings everybody back (slot() in play/band.js).
// calls        [bar, ...] the band plays these bars and you listen. Bars count from 0. They are written as any other bar.
// jam          {bars: [bar, ...], notes: 'C Eb F'} bars for your own solo, where these notes are right in any octave. Write the left hand only,
//              with a rest over it, and end on a bar that is no solo, to land on. The first two notes are the ones to start with (play/solo.js). It may be one note alone.
//              For the right hand alone such a bar is a rest and nothing else. low, high: the first and the last key that is lit, 60 and 83 when not given.
//              gaps: true: the end says in how many of your bars you left a gap (aboutGaps() in play/solo.js).
// drum         true, on a drill that goes round: the first round waits for you, and from the second one on the drummer keeps time and does not stop (drumIn() in play/lead.js). Not by microphone.
// half         true: the first half of a tune that the same lesson has whole, as its next step. It is not in the songbook and never comes back.
// held         true, in the lesson about long notes: it is yours, or went well, only when most of them were held too (good() in play/progress.js, ADR 0006). Not by microphone.
// small        the id of a shorter solo, for who played nothing in this one
// solo         solo('C5 D5', up): the soloist's tune, when both hands or the right one are yours. You hear it, and the page does not print it. duets.js has the other way.
// wide         true: the left hand has octaves that a small hand can't reach. The low note alone is enough, and the upper one may come late (lacking() in music.js).
// chart        60: only the right hand is printed, and for the left one the names of the chords stand over it (sym). Every key below this one is the left hand's, and is free (play/chart.js).
// shapes, then  of Fits: the chords to choose from, each with its keys and fingers, and what is said at the end
// hears        'touch' or 'surprise': once it is over, one line says if the dots were short and the arcs smooth, or if the last chord was loud (touchSays() in play/touch.js). It never costs a star.
// What the page prints from sym, dyn, phr, pedal, lclef, swing and keyAt is told in draw/engrave.js.
//
// Kept with the music: src, the printed source: a file of the Mutopia Project (github.com/MutopiaProject/MutopiaProject) and the bars used,
// or the book. It says so when the book was read from a typed copy, and which hand was written for the game.
// Trills, grace notes, staccato dots and accents are left out everywhere.

import {parse, top} from '../music.js';

export function tune(o) {
  o.q = o.q || 1;
  o.pick = o.pick || 0;
  o.ev = o.x ? parse(o.x, o.def || 1) : join(o);
  if (o.rf) {
    const digits = [...o.rf.replace(/\s/g, '')];
    o.f = o.ev.map(e => (e.n.some(n => !n.lh && !n.l) ? digits.shift() : 0)).join('');
  }
  const fs = (o.f || '').replace(/\s/g, '');
  o.ev.forEach((e, i) => {
    const d = top(e).step - o.pos;
    if (o.lh) {
      e.lh = true;
      e.n.forEach(n => (n.lh ??= true));
    }
    e.f = fs ? +fs[i] || undefined : o.pos != null && d >= 0 && d < 5 ? (o.lh ? 5 - d : d + 1) : undefined;
  });
  return o;
}

// One hand: its notes and chords, each with the beat it starts on. Beats are kept to 48 parts, so that thirds and quarters add up exactly.
function hand(txt, def, lh, inner) {
  let p = 0;
  return (txt || '')
    .split(/\s+/)
    .filter(Boolean)
    .map(t => {
      const up = t[0] === '^',
        [e] = parse(up ? t.slice(1) : t, def);
      e.p = p;
      e.end = p = Math.round((p + e.d) * 48) / 48;
      for (const n of e.n) {
        n.len ??= e.d;
        n.lh = lh && !up; // the staff it is printed on
        if (inner) n.inner = true;
        if (up) n.l = true; // and the hand that plays it
      }
      return e;
    });
}

// The soloist's tune as the band plays it: each note m, for d beats from beat p on. It is written as it sounds.
// up: so many beats lead in, here and before each part of the tune (sections.js).
export const solo = (txt, up = 0) => ({
  up,
  ev: hand(txt, 1).flatMap(({n, p, d}) => n.map(({m}) => ({m, p: p - up, d, solo: true}))),
});

// Two hands as one list of events. The left hand comes first in each, so the last note is always the tune.
// A note that is longer or shorter than its event keeps its own length, n.len.
function join(o) {
  const all = [
      ...hand(o.left, o.def || 1, true),
      ...hand(o.inner, o.def || 1, false, true),
      ...hand(o.right, o.def || 1, false),
    ],
    end = Math.max(...all.map(e => e.end)),
    starts = [...new Set(all.filter(e => e.n.length).map(e => e.p))].sort((a, b) => a - b);
  return starts.map((p, i) => {
    const d = (starts[i + 1] ?? end) - p,
      n = all.filter(e => e.p === p).flatMap(e => e.n);
    for (const x of n) if (Math.abs(x.len - d) < 1e-6) delete x.len;
    return {n, d};
  });
}
