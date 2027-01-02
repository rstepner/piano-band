// The check behind "Sound and piano": you tap one key along with the sticks, and the game knows how late your piano sounds.
// save.lag then has it for the next run, as if you had played before, and save.tapped keeps that it was measured and not guessed.

import {$, byKeys, flow, g, save, src, store} from '../state.js';
import {click, ctx, rouse, struckAt, vol} from '../sound.js';
import {forget, goOn, stopped, ticking} from '../play/clock.js';
import {WAY, heardLate, midHalf, middle} from '../play/lead.js';

const LISTEN = 4, // clicks that you only listen to
  TAPS = 8, // and so many to tap with
  STEP = 0.75, // seconds from one to the next. A number to tune
  NEAR = 0.35, // a tap further from its click says nothing
  LEAST = 5, // so many taps are needed
  CLOSE = 0.06, // seconds that the middle half of them may lie apart. A number to tune
  HEARD = 0.03, // less than this is on time
  SOON = 0.2; // seconds that a click is given out before it sounds

const dots = [...$('late').querySelectorAll('.dots i')],
  by = new Map(); // how late each tap came, by its click
let raf = 0,
  next = 0; // the click that is given out next
export let first = 0; // when the first click sounds, on the clock of the sound engine. 0: not known yet

export const checking = () => !$('late').hidden;
const words = text => ($('late').querySelector('p').textContent = text);
// from the first click on. Also when the sound stood still meanwhile
function begin() {
  first = next = 0;
  by.clear();
  dots.forEach(d => d.classList.remove('on'));
}
function start() {
  rouse();
  vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
  begin();
  words('Tap one key with every click.');
  $('lateagain').hidden = true;
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
}
function halt() {
  cancelAnimationFrame(raf);
  raf = 0;
  forget();
}
export function checkDelay() {
  if (!byKeys() || g || flow.busy || flow.gapT) return;
  $('late').hidden = false;
  start();
}
function close() {
  halt();
  $('late').hidden = true;
}
function frame() {
  raf = requestAnimationFrame(frame);
  if (!byKeys()) return close(); // the keyboard is gone
  if (!ticking(begin, begin)) return;
  const t = ctx.currentTime;
  first ||= t + 0.6;
  for (; next < LISTEN + TAPS && first + next * STEP < t + SOON; next++)
    click(first + next * STEP, next % 4 === 0, 0.5);
  if (t > first + (LISTEN + TAPS - 1) * STEP + NEAR + 0.4) result(); // the last tap had its time, with a slow speaker too
}
// A key goes down while the check is open. The first one near a click is the tap for it.
export function tapKey(ts) {
  if (!raf) return;
  if (stopped()) return goOn();
  if (!first) return;
  const at = struckAt(ts) - heardLate() - first,
    k = Math.round(at / STEP),
    late = at - k * STEP;
  if (k < LISTEN || k >= LISTEN + TAPS || Math.abs(late) > NEAR || by.has(k)) return;
  by.set(k, late);
  dots[k - LISTEN].classList.add('on');
}
function result() {
  halt();
  const all = [...by.values()],
    mid = midHalf(all);
  if (all.length < LEAST || mid.at(-1) - mid[0] > CLOSE) {
    words('That was uneven. Listen first, then tap along.');
    $('lateagain').hidden = false;
    return;
  }
  const late = middle(all),
    kept = +Math.max(0, Math.min(WAY, late)).toFixed(3);
  (save.lag ||= {})[src] = kept;
  (save.tapped ||= {})[src] = kept;
  store();
  words(
    late < HEARD
      ? 'Your piano is on time.'
      : `Your piano is about ${Math.round(100 * late) * 10} ms late. The band waits for that.`,
  );
}
$('lateagain').onclick = start;
$('lateoff').onclick = close;
document.addEventListener('visibilitychange', () => {
  if (document.hidden && checking()) close();
});
