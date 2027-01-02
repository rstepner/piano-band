// For who gets lost in the test: a way to the first lesson, over the stage. The lowest key of the piano takes it too (onkey.js), and pause.js goes there.
// It comes when nothing has gone well yet and notes went wrong, or when no key is right for a long time. It stays until a part goes well (dream.js).

import {$, byKeys, dreaming, g, save, seq, store} from '../state.js';
import {ctx} from '../sound.js';

const MISSES = 4, // so many notes of a part went wrong
  TRIES = 3, // or one note so often
  SILENT = 12; // seconds without a right key

document.body.insertAdjacentHTML('beforeend', '<button id="offer" hidden></button>');
const box = $('offer');
export const offered = () => !!g && dreaming() && !box.hidden;

let run, i, at;
// once a frame
export function offer() {
  if (dreaming()) {
    // You have played in it: the first run is over, and the next visit opens at home. Until then the test is offered again.
    if (g.i > 0 && !save.ob) {
      save.ob = 1;
      store();
    }
    if (run !== g || i !== g.i) [run, i, at] = [g, g.i, ctx.currentTime];
    if (!seq.in.length && (g.bad.size >= MISSES || g.miss >= TRIES)) seq.lost = true;
    if (ctx.currentTime - at > SILENT) seq.lost = true;
  }
  const on = dreaming() && !!seq.lost;
  if (box.hidden !== on) return;
  if (on) box.innerHTML = `Start from lesson 1${byKeys() ? '<small>Or press the lowest key</small>' : ''}`;
  box.hidden = !on;
}
