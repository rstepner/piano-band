// The right pedal, on a piano that sends it. A note it holds goes on sounding, so it counts as held.
// In a tune with pedal marks (pedal, content/tune.js) a mark lights up when your foot was in time. Without a pedal nothing is asked and nothing is missing.

import {$, g, paused, save, seq, src, store} from '../state.js';
import {isLong, lasts, pedals, song} from '../music.js';
import {ctx, struckAt} from '../sound.js';
import {el, feet, holdBar} from '../draw/sheet.js';
import {footTo} from '../piano/own.js';
import {say} from '../draw/stage.js';
import {lifted} from './recorder.js';
import {many} from '../util.js';

let down = false;
let cameUp = -99; // when it last came up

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
    const t = ctx ? struckAt(ts) : 0;
    g?.copy?.foot?.(true, t); // an intro that waits for it
    return inStep(t);
  }
  cameUp = ctx ? struckAt(ts) : 0;
  g?.copy?.foot?.(false, cameUp);
  if (!paused && g?.foot && g.p.pedal) g.foot.stuck.delete(atMark(cameUp)?.k); // it came up with the new note after all
  if (!paused && g?.hold?.up) released();
}
export const footDown = () => down;
// another piano, or none: whatever was down is not any more
export function letGo() {
  down = false;
  $('score').classList.remove('foot');
}

// the last key you struck at a mark, if that was no more than a beat before time t. k: which mark
function atMark(t) {
  const marks = pedals(g.p),
    markOf = a => marks.findIndex(x => Math.abs(x - a.at) < 0.01),
    key = g.keys.findLast(a => markOf(a) >= 0);
  return key && t - key.t <= g.per ? {key, k: markOf(key)} : null;
}
// Was the foot in time at a mark? A key or the pedal just went down, at time t. The pedal comes up around the first note of the mark, and is down again within a beat.
// At the first mark you play it only has to be down. Where it stayed down the mark is stuck, until the foot comes up: fix() in tale.js tells of these.
export function inStep(t) {
  if (!down || paused || !g?.foot || !g.p.pedal) return;
  g.foot.used = true;
  const {key, k} = atMark(t) || {};
  if (!key) return;
  if (cameUp < key.t - 0.5 && g.keys.some(a => a.at < key.at)) {
    if (!g.foot.ok.has(k)) g.foot.stuck.add(k);
    return;
  }
  g.foot.ok.add(k);
  g.foot.stuck.delete(k);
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

// ---------- long notes ----------
// a long note let go, or left, too early
export function cut(i) {
  const key = g.laps.length + ':' + i;
  if (g.cut.has(key)) return;
  g.cut.add(key);
  el(i)?.classList.add('cut');
  holdBar(i);
  const e = g.ev[i],
    nm =
      {1.5: 'dotted quarter note', 2: 'half note', 3: 'dotted half note', 4: 'whole note'}[lasts(e) / g.p.q] ||
      'long note';
  say(
    'Hold the long notes',
    g.lead || g.sec ? '' : `That ${nm} lasts ${many(lasts(e), 'beat')}. Count them out before you move on.`,
  );
}
export function onOff(m) {
  if (ctx) lifted(m, ctx.currentTime);
  if (paused || !g || !g.hold || g.hold.m !== m) return;
  if (down) g.hold.up = true;
  else released();
}
// the held note stops: its key came up, or the pedal that still held it did
function released() {
  const h = g.hold;
  g.hold = null;
  g.held = ctx.currentTime - h.t;
  if ((!g.lead && h.k !== g.i - 1) || h.lap !== g.laps.length) return;
  if (g.r.length < 3 && !(g.lead && g.p.held)) return; // your speed is not known yet. A piece about long notes counts them from the first one on, once the band leads
  if (tooShort(h)) cut(h.k);
}
// is h, the note you hold, a long one, and would it be let go too soon if its key came up now?
const tooShort = h => isLong(g.p, g.ev[h.k]) && ctx.currentTime - h.t < lasts(g.ev[h.k]) * g.per * 0.55;
// The last note of a piece about long notes, with the band, while its key is down: the run waits until it is let go, or was held for long enough. Else it could not be measured, as a run ends when its last note is struck.
export function lastHeld() {
  const h = g.hold;
  if (!h || !g.p.held || g.p.loop || g.step || seq || src === 'mic') return false;
  return h.k === g.ev.length - 1 && h.lap === g.laps.length && tooShort(h);
}
