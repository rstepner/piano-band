// The dream that opens the game and sets your level, and waking up from it.

import {$, calm, dreaming, flow, g, save, setSeq, src, store} from '../state.js';
import {ctx} from '../sound.js';
import {POS, line} from '../content/reading.js';
import {LESSONS, nick} from '../content/lessons.js';
import {byId} from '../content/pieces.js';
import {venueOf} from '../content/venues.js';
import {SUN, YOU, ic, who} from '../draw/art.js';
import {hall, hallPic} from '../draw/hall.js';
import {band, say} from '../draw/stage.js';
import {hold, play} from './run.js';
import {openTo} from './progress.js';
import {seqShow} from './sets.js';
import {path} from '../screens/home.js';
import {pick} from '../screens/cards.js';
import {ob, obEnd} from '../screens/first-run.js';

// the dream: you are the soloist, and each group of the orchestra comes in when you play its part well
// The parts, in the order of the groups: a tune, chords, a scale, a reading line, each with one harder follow-up. It sets where you start on the road and in reading, nothing else.
export async function dream() {
  obEnd();
  setSeq({
    aud: true,
    k: 0,
    res: [],
    in: [],
    items: [
      {sec: 0, p: byId('L1b')},
      {sec: 0, p: byId('L3b')},
      {sec: 1, p: byId('chC')},
      {sec: 1, p: byId('chG')},
      {sec: 2, p: byId('C1')},
      {sec: 2, p: byId('D1')},
      {sec: 3, gen: () => line(POS[0])},
      {sec: 3, gen: () => line(POS[1])},
    ],
  });
  hold(true);
  seqShow();
  await play();
  if (!g && dreaming() && src && ctx.state !== 'running') {
    setSeq(null);
    ob(2); // the phone keeps the sound asleep until a tap: back to the opening, where a tap is what comes next
  }
}

// was a part played well? tune: 2 slips or fewer and 75% steady. chords, scale: 1 slip or none and 60% steady. reading: 80% right first time.
export function well(sec, r) {
  if (sec === 3) return r.bad <= r.N * 0.2;
  if (sec === 0) return r.miss <= 2 && r.steady >= 75;
  return r.miss <= 1 && r.steady >= 60;
}

// the lesson to start at, from how many parts of each kind were played well (won)
function startAt(won) {
  if (!won(2)) return 'L1';
  if (!won(1)) return 'L4';
  return won(2) > 1 && won(0) > 1 ? 'L11' : 'L7';
}

// Waking up: the start level and the reading position are set, the road opens underneath, and the hall shrinks into a thought bubble over your keyboard.
export let wokeAt = 0;
export function woke(s) {
  const won = sec => s.res.filter(r => r.sec === sec && well(sec, r)).length,
    lvl = startAt(won),
    i = LESSONS.findIndex(l => l.id === lvl),
    l = LESSONS[i];
  save.rp = won(3);
  openTo(venueOf(lvl));
  save.aud = {play: lvl, rp: save.rp};
  save.piece = $('piece').value = lvl;
  store();
  flow.part = 0;
  pick();
  say(`Level ${i + 1}`, nick(l));
  path();
  const w = $('wk');
  w.setAttribute('aria-label', `You start at level ${i + 1}: ${nick(l)}`);
  w.innerHTML =
    `<svg class="scn gar" viewBox="-175 -74 578.600 360" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${SUN}<path d="M-3000 252h6400v900h-6400z" fill="#35102e"/><path d="M-3000 252h6400v6h-6400z" fill="#7a2c5e"/><path d="M-117-600H-73L-3 254H-187z" fill="#ffd05a" opacity=".28"/>${[1, 0, 2].map(k => who(k, k < band())).join('')}<g transform="translate(-290 0)">${YOU}</g>` +
    `<g fill="#fff6ea"><circle cx="-83" cy="89" r="7.500"/><circle cx="-68" cy="63" r="12"/><ellipse cx="-14" cy="-1" rx="120" ry="62"/></g><clipPath id="bub"><ellipse cx="-14" cy="-1" rx="108" ry="51"/></clipPath><g clip-path="url(#bub)"><g transform="translate(-161.056 -62.152) scale(.364)">${hall(s.in)}</g></g><ellipse class="bub" cx="-14" cy="-1" rx="108" ry="51" fill="#fff6ea" opacity=".15"/></svg>` +
    `<button class="wkn" aria-label="Next">${ic('next')}</button>`; // the garage fills the screen; the level shows on the road, which is next
  w.hidden = false;
  wokeAt = performance.now();
  if (!calm) shrink(w, s.in);
}

// the hall over the whole screen w, shrinking into the bubble of the picture under it
function shrink(w, groups) {
  const d = document.createElement('div');
  d.className = 'wkd';
  d.innerHTML = hallPic(groups);
  w.append(d);
  const b = w.querySelector('.bub').getBoundingClientRect(),
    W = innerWidth,
    H = innerHeight,
    z = (0.364 * (b.width / 216)) / Math.min(W / 600, H / 336);
  d.animate(
    [
      {transform: 'none', clipPath: 'ellipse(75% 75%)'},
      {transform: 'none', clipPath: 'ellipse(75% 75%)', offset: 0.3, easing: 'ease-in-out'},
      {
        transform: `translate(${b.left + b.width / 2 - W / 2}px,${b.top + b.height / 2 - H / 2}px) scale(${z})`,
        clipPath: `ellipse(${b.width / 2 / z}px ${b.height / 2 / z}px)`,
      },
    ],
    {duration: 1700, fill: 'forwards'},
  );
  setTimeout(() => d.remove(), 1700);
}
