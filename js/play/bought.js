// The sounds from the shop (the shelf sound in content/shop.js): where the band plays with them, and the tune you hear them in before you buy.
// groove() and bigEnd() in band.js play them. No gig, lesson or tune asks for one (ADR 0004).

import {dreaming, seq, src} from '../state.js';
import {brush, snare} from '../sound.js';
import {barFrom, barNo, song} from '../music.js';
import {LESSONS} from '../content/lessons.js';
import {byId} from '../content/pieces.js';
import {canGrow, tunesOf, yours} from './progress.js';
import {look} from './shop.js';

// The ids of the sounds that are heard in piece p, out of own. Only in tunes: what the band plays in a scale is earned by its key (ADR 0003).
// Not where the piece has a groove of its own, strings or a change, nor in the dream and the finale, nor by microphone, which would hear them.
const NONE = [];
export const soundsIn = (p, own = look('sound')) =>
  own.length && song(p) && !p.groove && !p.strings && !p.change && !dreaming() && !seq?.finale && src !== 'mic'
    ? own
    : NONE;
// The snare, or the brush in its place. own: the sounds that are heard. v: a share of the loudness
export const backbeat = (own, T, v = 1) => (own.includes('brushes') ? brush(T, 0.16 * v, 0.12) : snare(T, v));
// Do the horns answer on half beat x of p? On the last two half beats of every fourth bar, or the last two beats where they go in groups. Not in a bar where somebody has a turn.
export function answers(p, x, b, len) {
  const bar = barNo(p, x),
    step = p.big ? 1 : 0.5;
  return (
    bar % 4 === 3 && b % step === 0 && b >= len - 2 * step && !p.calls?.includes(bar) && !p.jam?.bars.includes(bar)
  );
}

// The two bars of a tune of yours in which you hear sound id: {p, from, to}, in beats. No to: up to its end. The horns come in the fourth bar, and the big ending after the last one.
export function toHear(id) {
  // the band plays up to the last note, so a long one in the fourth bar leaves no room for the horns. Nor does the bass walk under a chord with a low note of its own
  const hears = p =>
      id === 'horns' ? p.ev.at(-1).p >= barFrom(p, 4) - 1 : id !== 'walk' || !p.h.some(ch => ch.includes('/')),
    fits = p => canGrow(p) && !p.stop && song(p) && barNo(p, p.ev.at(-1).p) >= 3 && hears(p),
    mine = LESSONS.flatMap(tunesOf).findLast(p => yours(p) && fits(p)),
    p = mine || byId('odeEven'),
    first = id === 'ending' ? barNo(p, p.ev.at(-1).p) - 1 : id === 'horns' ? 2 : 0;
  return {
    p,
    from: first ? barFrom(p, first) : Math.min(0, p.ev[0].p),
    to: id === 'ending' ? undefined : barFrom(p, first + 2),
  };
}
