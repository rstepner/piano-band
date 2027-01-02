// The music of the first screen: a slow tune of smooth jazz, played softly by the whole band, also before all of them are in.
// It plays from the recordings only, at a volume of its own, and fades when you leave. Its switch is in the menu of sounds.

import {$, save, src, store} from '../state.js';
import {ctx, nudge, rouse} from '../sound.js';
import * as rec from '../samples.js';
import {view} from './page.js';

const SOFT = 0.25, // how loud all of it is
  STEP = 60 / 84 / 4, // seconds a sixteenth, at 84 beats a minute
  AHEAD = 0.3, // seconds that are given out before they sound
  SETS = ['band', 'piano', 'sax'];
// Each bar: the bass, the chord of the piano, and the tune, each note as beat/note/beats.
const BARS = [
  [43, '53 57 58 62', '0.5/65/0.5 1/67/0.5 1.5/70/1 2.5/69/0.5 3/67/1'], // Gm9
  [36, '52 57 58 62', '0/69/1.5 1.5/64/0.5 2/67/1.5'], // C13
  [41, '52 55 57 60', '0.5/64/0.5 1/65/0.5 1.5/67/0.5 2/72/1.5'], // Fmaj9
  [38, '53 57 60 64', '0/69/2'], // Dm9
  [43, '53 57 58 62', '0.5/65/0.5 1/67/0.5 1.5/70/1 2.5/69/0.5 3/67/1'],
  [36, '52 57 58 62', '0/69/1 1/70/0.5 1.5/72/1 2.5/74/1.5'],
  [45, '55 57 60 64', '0/72/1.5 1.5/67/0.5 2/64/1.5'], // Am7
  [38, '54 57 60 63', '0/66/1 1/69/0.5 1.5/72/0.5 2/75/1 3/74/0.5 3.5/72/0.5'], // D7, flat nine
  [34, '57 60 62 65', '0/74/2 2.5/72/0.5 3/70/0.5 3.5/69/0.5'], // Bbmaj9
  [39, '55 58 61 65', '0/70/1.5 1.5/67/0.5 2/65/1.5'], // Eb9
  [45, '55 57 60 64', '0.5/64/0.5 1/67/0.5 1.5/69/0.5 2/72/1.5'],
  [38, '54 57 60 63', '0/69/1.5'],
  [43, '53 57 58 62', '0.5/70/0.5 1/69/0.5 1.5/67/0.5 2/65/1 3/67/0.5 3.5/69/0.5'],
  [36, '53 55 58 62', '0/70/1.5 1.5/67/0.5 2/62/1.5'], // C9sus
  [41, '52 55 57 60', '0/64/1 1/67/0.5 1.5/69/2'],
  [38, '54 57 60 63', ''],
].map(([low, chord, tune]) => ({
  low,
  chord: chord.split(' ').map(Number),
  tune: tune ? tune.split(' ').map(n => n.split('/').map(Number)) : [],
}));

let bus, // its volume
  x = 0, // the sixteenth that comes next. It is kept, so the tune goes on where it was when you come home again
  at = 0, // when that one sounds, or 0 while all is quiet
  going = false;

// what the band plays on sixteenth x, at time t
function slot(x, t) {
  const s = x % 16,
    n = Math.floor(x / 16),
    {low, chord, tune} = BARS[n % BARS.length],
    next = BARS[(n + 1) % BARS.length].low,
    bass = (m, len) => rec.bass(bus, m, t, len * STEP, 1);
  if (s === 0 || s === 10) rec.kick(bus, t, s ? 0.25 : 0.4);
  if (s === 4 || s === 12) rec.snare(bus, t, 0.09);
  if (s % 2 === 0 || s === 7 || s === 15) rec.hat(bus, t, s % 2 ? 0.03 : s % 4 ? 0.05 : 0.08);
  if (s === 0) bass(low, 5);
  if (s === 6) bass(low > 38 ? low - 5 : low + 7, 2); // its fifth
  if (s === 8) bass(low, 5);
  if (s === 14) bass(next > low ? next - 1 : next + 1, 2); // a half step before the next one
  if (s === 0 || s === 10) chord.forEach((m, k) => rec.piano(bus, m, t + k * 0.012, s ? 0.2 : 0.3, (s ? 3 : 9) * STEP));
  if (s === 4 || s === 12) chord.slice(2).forEach((m, k) => rec.guitar(bus, m + 12, t + k * 0.015, 0.25, 2 * STEP));
  // the sax has the tune, and every other time the piano
  for (const [b, m, len] of tune)
    if (b * 4 === s)
      n % (2 * BARS.length) < BARS.length
        ? rec.soloist(bus, 'sax', m, t, len * 4 * STEP, 0.85)
        : rec.piano(bus, m + 12, t, 0.4, len * 4 * STEP);
}

const open = () => view() === 'front' && !save.still && src !== 'mic';
// Once a frame while the first screen is up. A page out of sight has no frames, so it is quiet there.
function frame() {
  going = view() === 'front';
  if (going) requestAnimationFrame(frame);
  const over = ['ob', 'scene', 'late'].some(id => !$(id).hidden); // something lies over the first screen
  if (!open() || over || ctx?.state !== 'running' || !SETS.every(rec.ready)) {
    if (at) bus.gain.setTargetAtTime(0, bus.context.currentTime, 0.12);
    if (at) x = Math.ceil(x / 16) * 16; // it goes on with a whole bar
    at = 0;
    return;
  }
  const now = ctx.currentTime;
  if (!at || bus.context !== ctx) {
    if (bus?.context !== ctx) {
      bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(ctx.destination);
    }
    bus.gain.setTargetAtTime(SOFT, now, 0.3);
    at = now + 0.1;
  }
  for (; at < now + AHEAD; at += STEP, x++) if (at > now - 0.1) slot(x, Math.max(now, at + (x % 2 ? STEP / 5 : 0)));
}

// Most browsers let sound start only from a tap. Where it may start by itself, it does.
function begin() {
  if (!open()) return;
  rouse();
  SETS.forEach(set => rec.load(ctx, set));
}
for (const e of ['pointerup', 'click']) addEventListener(e, begin);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && ctx && open()) nudge();
});
export function lounge() {
  begin();
  if (!going) frame();
}

const sign = () => $('lull').setAttribute('aria-pressed', !save.still);
$('lull').onclick = () => {
  save.still = save.still ? 0 : 1;
  store();
  sign();
};
sign();
