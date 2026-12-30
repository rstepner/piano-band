// What the band plays on one beat of a run: C, A minor, F and G, a bar each. An obstacle adds its own sound with sound() of its kind (kinds/list.js).

import {bass, guitar, hat, kick, root, snare} from '../sound.js';

const BARS = ['C', 'Am', 'F', 'G'];
// beat: which one, below 0 in the count-in. t: when it sounds, per: seconds a beat, run: how it goes
export function beat({beat, t, per}) {
  if (beat < 0) return hat(t, 0.5);
  const chord = BARS[Math.floor(beat / 4) % 4],
    q = beat % 4;
  q % 2 ? snare(t) : kick(t);
  for (const k of [0, 0.5]) hat(t + k * per, k ? 0.12 : 0.2);
  if (q === 2) kick(t + per / 2);
  for (const k of [0, 0.5]) bass(root(chord) + (q === 3 && k ? 7 : 0), t + k * per, per / 2);
  if (q % 2) guitar(chord, t, 0.18);
}
