// The theme of the dream: the first eight bars of the Ode to Joy, the same for everyone. It opens the dream and ends it.

import {src} from '../state.js';
import {ctx, orch, pno, violins} from '../sound.js';
import {byId} from '../content/pieces.js';

export const BARS = 8;
const CHORDS = 'C C G G C C C G C C G G C C G C'.split(' '); // two beats each
const ALL = () => [0, 1, 2, 3];

// Play it from bar `from` up to bar `to`, counted from 0.
// groups(bar): the groups of the orchestra that play in that bar. tune: the violins carry the tune. beat: seconds a beat.
// tick(beats, bar): called once a frame while it plays. done(): called when it has ended by itself.
// Returns a function that stops it. Sound is asked for only a moment ahead, so it is quiet at once.
export function playTheme({from = 0, to = BARS, groups = ALL, tune = true, beat = 0.36, tick, done} = {}) {
  const t0 = ctx.currentTime + 0.1 - from * 4 * beat, // when bar 0 would have begun
    end = to * 4,
    notes = tune ? byId('L1b').ev.filter(e => e.p >= from * 4 && e.p < end) : [];
  let x = from * 4, // the next beat to sound
    raf = 0;

  // the last chord lands like a first beat, and rings through the last beat
  const LAST = BARS * 4 - 2;
  const chord = (x, t) => {
    if (x > LAST) return;
    const ring = x === LAST;
    for (const k of groups(x >> 2)) orch(k, CHORDS[x >> 1], t, ring ? beat * 2 : beat, ring ? 0 : x % 4);
  };
  const note = (e, t) => {
    const len = e.d * beat * (e.p === LAST ? 2 : 1);
    // the mic is not listening for you now, but it still wants the phone to play pure tones
    if (src === 'mic') pno(e.n[0].m, t, len, 0.25);
    else violins(e.n[0].m + 12, t, len);
  };
  const frame = () => {
    const now = ctx.currentTime,
      at = p => t0 + p * beat,
      soon = p => at(p) < now + 0.15,
      late = p => at(p) < now - 0.12; // the page was asleep
    for (; x < end && soon(x); x++) if (!late(x)) chord(x, Math.max(now, at(x)));
    for (; notes.length && soon(notes[0].p); notes.shift())
      if (!late(notes[0].p)) note(notes[0], Math.max(now, at(notes[0].p)));
    if (now >= at(end)) return done?.();
    const pos = Math.max(from * 4, (now - t0) / beat);
    tick?.(pos, pos >> 2);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
