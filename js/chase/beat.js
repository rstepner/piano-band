// What the band plays on one beat of a run: four bars in its key, a chord each. An obstacle adds its own sound with sound() of its kind (kinds/list.js).
// run.players: how many of the band are in (band.js). While there is nobody yet, a click keeps the beat.

import {bass, click, crash, guitar, hat, kick, root, snare} from '../sound.js';
import {up} from './key.js';
import {away} from './moves.js';

// The four chords: 1, 6, 4 and 5, in a major key as C, Am, F and G, in a minor one as Am, F, Dm and E, which has the raised note of the scale.
export function bars(key) {
  const [one, , , four, five, six] = up(key).map(n => n.s),
    minor = key.of.endsWith('m');
  return minor ? [one + 'm', six, four + 'm', five] : [one, six + 'm', four, five];
}
// The chord of the bar. A wall stands on the first beat of one, and the band plays its chord under it and on to the next wall.
export function chordAt({it, gone, key}, beat) {
  const wall = [it, gone].find(w => w?.chord && beat >= w.beat && beat < w.beat + 4);
  return wall ? wall.chord.name : bars(key)[Math.floor(beat / 4) % 4];
}
// beat: which one, below 0 in the count-in. t: when it sounds, per: seconds a beat, run: how it goes
export function beat({run, beat, t, per}) {
  if (run.it.kind.quiet) return hat(t, 0.1); // there is something to listen to
  if (beat < 0) return click(t, beat === -4, 0.5);
  if (away(run, beat)) return;
  const {players} = run,
    chord = chordAt(run, beat),
    q = beat % 4,
    halves = [0, 0.5].filter(k => !away(run, beat + k)); // the band may stop in the middle of a beat
  if (!players) return click(t, !q, 0.3);
  q % 2 ? snare(t) : kick(t);
  for (const k of halves) hat(t + k * per, k ? 0.12 : 0.2);
  if (q === 2 && halves[1]) kick(t + per / 2);
  if (run.fill && halves[1]) {
    // somebody new
    crash(t);
    for (const k of [0.5, 0.75]) snare(t + k * per);
    run.fill = false;
  }
  if (players > 1) for (const k of halves) bass(root(chord) + (q === 3 && k ? 7 : 0), t + k * per, per / 2);
  if (players > 2 && q % 2) guitar(chord, t, 0.18);
}
