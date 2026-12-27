// The ways from the first screen into the three parts of the game. On the first screen you are the player you dream of, at the piano in the hall,
// and each way takes you from there to where you are now: the tail coat goes, and the piano becomes your own.
// Each one lies over the page it leads to, which is already there under it. A tap ends it at once.

import {$, calm} from '../state.js';
import {ctx} from '../sound.js';
import {you} from '../draw/people.js';
import {DREAM, NIGHT, beam, standing} from '../draw/places.js';
import {band} from '../draw/stage.js';
import {onTurn} from './edges.js';
import {lastOpen} from '../play/progress.js';
import {path} from './home.js';
import {FADE_IN, FADE_OUT} from '../scenes/set.js';
import {chord, sweep, switchOn, wheels} from '../scenes/sounds.js';

const [X, Y, SIZE] = standing(DREAM, 2).you, // where you sit in the hall
  SPOT = `translate(${X} ${Y}) scale(${SIZE})`;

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
  move('.dots', 0, 160, FADE_OUT);
  // the thoughts go back into your head
  box.querySelectorAll('.thought').forEach(el => {
    const {left, top, width, height} = el.getBoundingClientRect(),
      to = [innerWidth / 2 - left - width / 2, innerHeight * 0.6 - top - height / 2];
    move(el, 0, 420, [
      {transform: 'none', opacity: 1},
      {opacity: 1, offset: 0.6},
      {transform: `translate(${to[0]}px,${to[1]}px) scale(.05)`, opacity: 0},
    ]);
  });
  act(move, cue);
  timers.push(setTimeout(over, length * pace));
}
// your own clothes and your own piano, in the place of the tail coat and the white one
function change(move, at, seat = '') {
  const me = box.querySelector('.me');
  me.insertAdjacentHTML('beforeend', `<g class="now" transform="${SPOT}">${you(seat)}</g>`);
  move(me.firstElementChild, at, 140, FADE_OUT);
  move('.me .now', at, 140, FADE_IN);
}

// Career: the piano slides to its place on your stage of today, the band comes in, and the road comes up under it.
export const toRoad = () =>
  way('road', path, 1900, (move, cue) => {
    const page = $('ckeys').querySelector('.hs svg'),
      hall = box.querySelector('.hall svg');
    if (!page) return;
    const [a, b] = [hall, page].map(el => el.getScreenCTM()),
      [x, y, size] = standing(lastOpen(), 2).you, // home is never a low strip
      to = new DOMPoint(x, y).matrixTransform(b).matrixTransform(a.inverse()),
      s = (b.a * size) / (a.a * SIZE);
    change(move, 760, page.querySelector('[data-part="you-hall-piano"]') ? 'hall' : '');
    move('.me', 380, 800, [
      {transform: 'none'},
      {transform: `translate(${to.x - s * X}px,${to.y - s * Y}px) scale(${s})`},
    ]);
    move('.room, .hall ellipse', 380, 500, FADE_OUT);
    move('.front', 380, 1, [{background: 'transparent'}, {background: 'transparent'}], {fill: 'forwards'});
    move(page.querySelector('.me'), 0, 1900, [{visibility: 'hidden'}, {visibility: 'hidden'}], {fill: 'none'});
    const far = page.viewBox.baseVal.width;
    [1, 0, 2, 3].forEach((i, k) =>
      move(
        page.querySelector('.m' + i),
        700 + k * 130,
        620,
        [{transform: `translateX(${far}px)`}, {transform: 'none'}],
        {
          easing: 'cubic-bezier(.2,.8,.3,1)',
        },
      ),
    );
    move($('ckeys').querySelector('.road'), 900, 600, [{transform: 'translateY(100vh)'}, {transform: 'none'}], {
      easing: 'cubic-bezier(.2,.8,.3,1)',
    });
    cue(sweep, 380);
    cue(chord('C', [...Array(band()).keys()]), 1250);
  });

// Rehearsal: the lights of the hall go out, one lamp comes on, and you sit at your own piano.
export const toRehearsal = go =>
  way('rehearsal', go, 2100, (move, cue) => {
    box
      .querySelector('.me')
      .insertAdjacentHTML(
        'beforebegin',
        `<g class="out">${NIGHT.replace('class="night"', '')}</g><g class="lamp">${beam([X, Y, SIZE])}</g>`,
      );
    move('.out', 200, 400, FADE_IN);
    move('.lamp', 850, 60, FADE_IN);
    move('.me', 420, 200, FADE_OUT, {fill: 'forwards'});
    change(move, 640);
    move('.me', 850, 60, FADE_IN, {fill: 'forwards'});
    move('.front', 1700, 400, FADE_OUT);
    cue(switchOn, 850);
  });

// Bookings: the van drives by, so close that it hides the hall, and behind it is the list.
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
