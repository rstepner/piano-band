// The ways from the first screen into the three parts of the game. Each one begins on the stage that stands there,
// and lies over the page it leads to, which is already there under it. A tap ends it at once.

import {$, calm} from '../state.js';
import {ctx} from '../sound.js';
import {NIGHT, beam, standing} from '../draw/places.js';
import {band} from '../draw/stage.js';
import {onTurn} from './edges.js';
import {lastOpen} from '../play/progress.js';
import {bigRoad} from './home.js';
import {FADE_IN, FADE_OUT} from '../scenes/set.js';
import {chord, sweep, switchOn, wheels} from '../scenes/sounds.js';

document.body.insertAdjacentHTML('beforeend', '<section id="way" aria-hidden="true" hidden></section>');
const box = $('way');
let moves = [],
  timers = [];

function over() {
  timers.forEach(clearTimeout);
  moves.forEach(m => m.cancel());
  moves = [];
  timers = [];
  box.hidden = true;
  box.innerHTML = '';
}
box.onclick = over;
onTurn(over);

// The first screen is lifted off, go() puts the next page under it, and act moves the two. length: when it is over, in ms.
// Seen once since the game was opened, a way is quicker.
const seen = {};
function way(name, go, length, act) {
  over();
  const pace = seen[name] ? 0.55 : 1;
  const front = $('ckeys').querySelector('.front');
  if (calm || !front) return go();
  seen[name] = true;
  box.append(front);
  box.hidden = false;
  go();
  const all = q => (typeof q === 'string' ? [...box.querySelectorAll(q)] : [q]);
  const move = (what, at, ms, frames, more) =>
    all(what).forEach(
      el =>
        el &&
        moves.push(
          el.animate(frames, {delay: at * pace, duration: ms * pace, easing: 'ease-in-out', fill: 'both', ...more}),
        ),
    );
  const cue = (sound, at) =>
    timers.push(setTimeout(() => ctx?.state === 'running' && sound(ctx.currentTime + 0.02), at * pace));
  // the signs drop out of sight
  move('.ways', 0, 260, [{transform: 'none'}, {transform: 'translateY(60vh)'}], {easing: 'ease-in'});
  act(move, cue);
  timers.push(setTimeout(over, length * pace));
}
// Career: the stage moves up to where it stands over the road, and the road comes up under it.
export const toRoad = () =>
  way('road', bigRoad, 1150, (move, cue) => {
    const page = $('ckeys').querySelector('.hs'),
      stage = box.querySelector('.scn'),
      all = document.createElementNS('http://www.w3.org/2000/svg', 'g'),
      m = stage.getScreenCTM().inverse().multiply(page.querySelector('svg').getScreenCTM());
    all.append(...stage.childNodes);
    stage.append(all);
    move(all, 180, 620, [{transform: 'none'}, {transform: `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f]})`}]);
    move('.front', 180, 620, [
      {clipPath: 'inset(0)'},
      {clipPath: `inset(0 0 ${innerHeight - page.getBoundingClientRect().bottom}px)`},
    ]);
    move('.front', 950, 200, FADE_OUT);
    move($('ckeys').querySelector('.road'), 180, 620, [{transform: 'translateY(60vh)'}, {transform: 'none'}]);
    cue(sweep, 180);
    cue(chord('C', [...Array(band()).keys()]), 780);
  });

// Rehearsal: the lights go out over the band, and one lamp stays on you.
export const toRehearsal = go =>
  way('rehearsal', go, 1500, (move, cue) => {
    const v = lastOpen(),
      me = box.querySelector('.me'),
      {you} = standing(v, 2); // the first screen is never a low strip
    me.parentNode.insertAdjacentHTML(
      'beforeend',
      `<g class="out">${NIGHT.replace('class="night"', '')}</g><g class="lamp">${beam(you)}</g>`,
    );
    me.parentNode.append(me);
    move('.out', 150, 400, FADE_IN);
    move('.lamp', 450, 60, FADE_IN);
    move('.front', 1150, 350, FADE_OUT);
    cue(switchOn, 450);
  });

// Bookings: the van drives by, so close that it hides the stage, and behind it is the list.
export const toBookings = go =>
  way('bookings', go, 1700, (move, cue) => {
    box.insertAdjacentHTML('beforeend', '<img class="bus" src="art/bus.webp" alt="">');
    const bus = box.querySelector('.bus'),
      w = bus.offsetWidth,
      W = box.clientWidth;
    move(bus, 300, 1350, [{transform: `translateX(${-w}px)`}, {transform: `translateX(${W}px)`}], {easing: 'linear'});
    move('.front', 300 + 1350 / 2, 1, FADE_OUT); // now it is in the middle
    cue(wheels, 300);
  });
new Image().src = 'art/bus.webp';
