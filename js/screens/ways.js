// The ways from the first screen into the three parts of the game. Each one begins on the stage that stands there,
// and lies over the page it leads to, which is already there under it. A tap ends it at once.

import {$, calm, save, to} from '../state.js';
import {ctx} from '../sound.js';
import {NIGHT, beam, standing} from '../draw/places.js';
import {onTurn} from './edges.js';
import {lastOpen} from '../play/progress.js';
import {ROOM} from '../content/venues.js';
import {FADE_IN, FADE_OUT, together} from '../scenes/set.js';
import {chord, note, sweep, switchOn, wheels} from '../scenes/sounds.js';
import {band} from '../draw/people.js';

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
    !save.quiet && timers.push(setTimeout(() => ctx?.state === 'running' && sound(ctx.currentTime + 0.02), at * pace));
  // the signs drop out of sight
  move('.ways', 0, 260, [{transform: 'none'}, {transform: 'translateY(60vh)'}], {easing: 'ease-in'});
  act(move, cue);
  timers.push(setTimeout(over, length * pace));
}
// Everything in the picture stage moves by the matrix m, as if the camera did.
function camera(move, stage, m, at, ms) {
  const all = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  all.append(...stage.childNodes);
  stage.append(all);
  move(all, at, ms, [{transform: 'none'}, {transform: `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f]})`}]);
}
const POP = [
  {transform: 'scale(0.2)', opacity: 0},
  {transform: 'scale(1.15)', opacity: 1, offset: 0.6},
  {transform: 'none', opacity: 1},
];

// Career: the stage moves up to where it stands over the road, and the road comes up under it. It begins at the first place,
// goes on through all you have played in, and the band plays a chord where you are now. Then the places to come show up.
const STEP = 260, // ms from place to place, while all of them together take no longer than
  TRIP = 1500;
export const toRoad = () => {
  const n = lastOpen(),
    trip = Math.min(TRIP, n * STEP),
    there = 760 + trip;
  way('road', to.bigRoad, there + 850, (move, cue) => {
    const page = $('ckeys').querySelector('.hs'),
      row = $('ckeys').querySelector('.row'),
      road = row.querySelector('.road'),
      been = road.querySelector('.been'),
      stage = box.querySelector('.scn'),
      members = [...Array(band()).keys()];
    camera(move, stage, stage.getScreenCTM().inverse().multiply(page.querySelector('svg').getScreenCTM()), 180, 620);
    move('.front', 180, 620, [
      {clipPath: 'inset(0)'},
      {clipPath: `inset(0 0 ${innerHeight - page.getBoundingClientRect().bottom}px)`},
    ]);
    move(road, 180, 620, [{transform: 'translateY(60vh)'}, {transform: 'none'}]);
    cue(sweep, 180);
    // the page is scrolled to the newest place already, so the road is pushed back to its start
    move(road, 760, trip, [{translate: `${row.scrollLeft}px`}, {translate: '0px'}], {easing: 'linear'});
    been?.setAttribute('pathLength', 1);
    move(
      been,
      760,
      trip,
      [
        {strokeDasharray: '1 1', strokeDashoffset: 1},
        {strokeDasharray: '1 1', strokeDashoffset: 0},
      ],
      {easing: 'linear'},
    );
    road.querySelectorAll('.stop').forEach((stop, i) => {
      const at = i > n ? there + 80 * Math.min(i - n, 6) : n ? 760 + (trip * i) / n : there;
      move(stop, i < n ? at - 180 : at, 320, POP); // a place is there just before the road gets to it
      if (i < n) cue(note([60, 62, 64, 67, 69, 72, 74, 76][i]), at);
    });
    move(road.querySelector('.tag'), there, 320, FADE_IN);
    together(move, members, there);
    cue(chord('C', members), there);
    move('.front', there + 450, 250, FADE_OUT);
  });
};

// Rehearsal: the lights go out over the band, and one lamp stays on you. You warm up with five notes,
// and the camera comes near, until the stage is the picture on the card of the warm-up.
const FIVE = [60, 62, 64, 65, 67];
export const toRehearsal = go =>
  way('rehearsal', go, 2550, (move, cue) => {
    const page = $('ckeys').querySelector('.pick'),
      card = page.querySelector('em'),
      stage = box.querySelector('.scn'),
      me = box.querySelector('.me'),
      {you} = standing(lastOpen(), 2), // the first screen is never a low strip
      on = (svg, [x, y, size]) => DOMMatrix.fromMatrix(svg.getScreenCTM()).translate(x, y).scale(size),
      // from you on the stage to you on the card
      m = DOMMatrix.fromMatrix(stage.getScreenCTM())
        .inverse()
        .multiply(on(card.querySelector('svg'), standing(ROOM, 2).you))
        .multiply(new DOMMatrix().translate(you[0], you[1]).scale(you[2]).inverse());
    me.parentNode.insertAdjacentHTML(
      'beforeend',
      `<g class="out">${NIGHT.replace('class="night"', '')}</g><g class="lamp">${beam(you)}</g>`,
    );
    me.parentNode.append(me);
    move('.out', 150, 400, FADE_IN);
    move('.lamp', 480, 60, FADE_IN);
    cue(switchOn, 480);

    // the right hand on the last five white keys of the drawing: each lights up, and its note flies off
    const x = k => 27.5 + 5.5 * k,
      when = k => 700 + 130 * k,
      seat = me.firstElementChild,
      key = me.querySelector('.b-keyR');
    FIVE.forEach((m, k) => {
      const lit = key.cloneNode();
      lit.setAttribute('x', x(k));
      key.after(lit);
      move(lit, when(k), 130, [{visibility: 'visible'}, {visibility: 'visible'}], {fill: 'none'});
      seat.insertAdjacentHTML(
        'beforeend',
        `<g transform="translate(${x(k)} -102)"><g class="flown"><ellipse rx="7" ry="5.200" transform="rotate(-20)"/><path d="M6-2V-26"/></g></g>`,
      );
      move(
        seat.lastElementChild.firstChild,
        when(k),
        850,
        [
          {transform: 'scale(0.3)', opacity: 0},
          {transform: `translate(${k * 5}px, -20px)`, opacity: 1, offset: 0.25},
          {opacity: 1, offset: 0.65},
          {transform: `translate(${k * 14}px, -85px) rotate(14deg)`, opacity: 0},
        ],
        {easing: 'ease-out'},
      );
      cue(note(m), when(k));
    });
    const hand = (k, y) => ({transform: `translate(${x(k) - 45}px, ${y}px)`});
    move('.me .b-handR', 570, 910, [
      {transform: 'none'},
      ...FIVE.flatMap((_, k) => [
        {...hand(k, 3), offset: (when(k) - 570) / 910},
        {...hand(k, -3), offset: (when(k) + 100 - 570) / 910},
      ]),
      {transform: 'none'},
    ]);

    const {left, top, right, bottom} = card.getBoundingClientRect();
    camera(move, stage, m, 1400, 650);
    move('.front', 1400, 650, [
      {clipPath: 'inset(0)'},
      {
        clipPath: `inset(${top}px ${innerWidth - right}px ${innerHeight - bottom}px ${left}px round ${getComputedStyle(card.parentNode).borderRadius})`,
      },
    ]);
    cue(chord('C', []), 2000);
    move('.front', 2050, 250, FADE_OUT);
    page.querySelectorAll('.kinds button').forEach((b, k) => move(b, 1900 + 70 * k, 320, POP));
  });

// Bookings: the van drives by, so close that it hides the stage, and behind it is the list.
export const toBookings = go =>
  way('bookings', go, 2000, (move, cue) => {
    box.insertAdjacentHTML('beforeend', '<img class="bus" src="art/bus.webp" alt="">');
    const bus = box.querySelector('.bus'),
      w = bus.offsetWidth,
      W = box.clientWidth;
    move(bus, 300, 1650, [{transform: `translateX(${-w}px)`}, {transform: `translateX(${W}px)`}], {easing: 'linear'});
    move('.front', 300 + 1650 / 2, 1, FADE_OUT); // now it is in the middle
    cue(wheels, 300);
  });
new Image().src = 'art/bus.webp';
