// The right pedal, on a piano that sends it. A note it holds goes on sounding, so it counts as held.
// In a tune with pedal marks (pedal, content/tune.js) a mark lights up when your foot was in time. Without a pedal nothing is asked and nothing is missing.

import {$, g, paused, save, seq, store} from '../state.js';
import {pedals, song} from '../music.js';
import {ctx} from '../sound.js';
import {feet} from '../draw/sheet.js';
import {footTo} from '../piano/own.js';
import {released, struckAt} from './run.js';

export let down = false;
let lifted = -99; // when it last came up

// v: how far down, 0 to 127. Most pedals send only the two ends, some all that is between. Up is lower than down, so that a foot at rest near the middle does not flicker.
export function onPedal(v, ts) {
  const now = v >= (down ? 40 : 64);
  if (now === down) return;
  down = now;
  footTo(down);
  $('score').classList.toggle('foot', down);
  if (down) {
    if (!save.foot) {
      save.foot = 1;
      store();
    }
    return inStep(ctx ? struckAt(ts) : 0);
  }
  lifted = ctx ? struckAt(ts) : 0;
  if (!paused && g?.hold?.up) released();
}
// another piano, or none: whatever was down is not any more
export function letGo() {
  down = false;
  $('score').classList.remove('foot');
}

// Was the foot in time at a mark? A key or the pedal just went down, at time t. The pedal comes up around the first note of the mark, and is down again within a beat.
// At the first mark you play it only has to be down.
export function inStep(t) {
  if (!down || paused || !g?.foot || !g.p.pedal) return;
  g.foot.used = true;
  const marks = pedals(g.p),
    markOf = a => marks.findIndex(x => Math.abs(x - a.at) < 0.01),
    key = g.keys.findLast(a => markOf(a) >= 0);
  if (!key || t - key.t > g.per) return;
  if (lifted < key.t - 0.5 && g.keys.some(a => a.at < key.at)) return;
  g.foot.ok.add(markOf(key));
  if (save.foot !== 2) {
    save.foot = 2;
    store();
  }
  feet();
}

// What the marks ask for is told once each visit, until a mark went well, and only to a player whose pedal was heard.
let told = false;
export const tellPedal = p => {
  if (told || seq || !p.pedal || !song(p) || save.foot !== 1) return false;
  return (told = true);
};
