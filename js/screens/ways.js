// The ways from the first screen into the three parts of the game, and into the sitting of today. Each one begins on the stage that stands there,
// and lies over the page it leads to, which is already there under it. A tap ends it at once.

import {$, calm, save, to} from '../state.js';
import {ctx} from '../sound.js';
import {NIGHT, beam, standing} from '../draw/places.js';
import {bandName, wide} from './bandname.js';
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
// The move of the camera from you on the stage to you in the picture svg, which shows the garage. The first screen is never a low strip.
const on = (svg, [x, y, size]) => DOMMatrix.fromMatrix(svg.getScreenCTM()).translate(x, y).scale(size);
function toYou(stage, svg) {
  const {you} = standing(lastOpen(), 2);
  return DOMMatrix.fromMatrix(stage.getScreenCTM())
    .inverse()
    .multiply(on(svg, standing(ROOM, 2).you))
    .multiply(new DOMMatrix().translate(you[0], you[1]).scale(you[2]).inverse());
}

// Today: the camera goes to the garage, where you practise, and the stage becomes the picture over the sitting. The day comes up under it:
// its signs one after another, up a scale, and then the yellow button, on a chord of the whole band. A page that begins with your hands on the keys has no picture: there the camera comes near your hands.
// It begins when the piano is found (begin() in play/rehearsal.js), and go() puts the page there. When the page goes, so does the way.
const SCALE = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84],
  RUN = 560, // ms: all the signs of a day take no longer than this,
  APART = 90, // and so many from one to the next when they are few
  NEAR = 2.4; // how much larger your hands get
let leaves;
export const toToday = go =>
  way('today', go, 1900, (move, cue) => {
    const page = $('warm'),
      pic = page.querySelector('.rp'),
      scn = pic.querySelector('.scn'),
      stage = box.querySelector('.scn'),
      signs = [...page.querySelectorAll('.today:not(.none) > span > i')],
      members = [...Array(band()).keys()],
      {left, top, width, bottom} = pic.getBoundingClientRect(),
      inPic = (q, ...how) => pic.querySelectorAll(q).forEach(el => move(el, ...how));
    leaves ||= new MutationObserver(() => page.hidden && over());
    leaves.observe(page, {attributeFilter: ['hidden']});
    if (scn) camera(move, stage, toYou(stage, scn), 180, 620);
    else {
      // from your hands, a little over the place where you sit, to the middle of the keys that are shown
      const [x, y, size] = standing(lastOpen(), 2).you,
        ctm = DOMMatrix.fromMatrix(stage.getScreenCTM()),
        hands = ctm.transformPoint({x: x + 45 * size, y: y - 100 * size}),
        near = new DOMMatrix()
          .translate(left + width / 2, (top + bottom) / 2)
          .scale(NEAR)
          .translate(-hands.x, -hands.y);
      camera(move, stage, ctm.inverse().multiply(near).multiply(ctm), 180, 620);
    }
    move('.front', 180, 620, [{clipPath: 'inset(0)'}, {clipPath: `inset(0 0 ${innerHeight - bottom}px)`}]);
    for (const el of page.querySelectorAll('.today, .tell'))
      move(el, 180, 620, [{transform: 'translateY(60vh)'}, {transform: 'none'}]);
    cue(sweep, 180);
    // the garage takes the place of the stage, or your hands on the keys do, as the camera gets there
    move('.front', scn ? 800 : 520, 280, FADE_OUT);
    const from = 760,
      gap = Math.min(APART, RUN / Math.max(1, signs.length)),
      there = from + gap * signs.length + 140;
    signs.forEach((sign, i) => {
      move(sign, from + gap * i, 320, POP);
      cue(note(SCALE[i % SCALE.length], 0.16), from + gap * i);
    });
    move(page.querySelector('.go'), there, 360, POP);
    // everybody in the picture plays it, as set.js has it for a scene
    together(inPic, members, there);
    cue(chord('C', members), there);
  });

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
      {you} = standing(lastOpen(), 2),
      m = toYou(stage, card.querySelector('svg')); // from you on the stage to you on the card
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

// Bookings: the van drives by, so close that it hides the stage, and behind it is the list. The name of your band is on its side, between the wheels.
export const toBookings = go =>
  way('bookings', go, 2000, (move, cue) => {
    box.insertAdjacentHTML('beforeend', '<img class="bus" src="art/bus.webp" alt="">');
    const bus = box.querySelector('.bus'),
      w = bus.offsetWidth,
      W = box.clientWidth;
    const by = [{transform: `translateX(${-w}px)`}, {transform: `translateX(${W}px)`}],
      name = bandName();
    move(bus, 300, 1650, by, {easing: 'linear'});
    if (name) {
      const side = document.createElement('b');
      side.className = 'busname';
      side.textContent = name;
      side.style.cssText = `left:${0.25 * w}px;width:${0.485 * w}px;font-size:${Math.min(0.07 * w, (0.46 * w) / wide(name))}px`;
      box.append(side);
      move(side, 300, 1650, by, {easing: 'linear'});
    }
    move('.front', 300 + 1650 / 2, 1, FADE_OUT); // now it is in the middle
    cue(wheels, 300);
  });
new Image().src = 'art/bus.webp';
