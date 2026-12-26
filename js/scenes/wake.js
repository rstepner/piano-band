// Waking from the dream, 8 seconds. The hall shrinks into a thought bubble over your keyboard in the garage, and the bubble settles on the wall as a poster.

import {LEFT_TO_RIGHT, drawn} from '../draw/people.js';
import {SUN, who} from '../draw/art.js';
import {CROP, hall, poster} from '../draw/hall.js';
import {
  ARMS,
  FADE_IN,
  FADE_OUT,
  beam,
  colours,
  floor,
  lamp,
  picture,
  room,
  stagePicture,
  strike,
  turn,
  wash,
  you,
} from './set.js';
import {claps, hum, lastChord, note, switchOn, tap} from './sounds.js';

const IVORY = '#fff6ea',
  INK = '#1f060b';

// The audience from behind, hands in the air. Two rows, the near one darker.
const listener = (x, y, colour) =>
  `<g transform="translate(${x} ${y})"><path d="M-30 900V30q0-26 30-26t30 26V900z" fill="${colour}"/><circle cy="-10" r="13" fill="${colour}"/>` +
  [-1, 1]
    .map(
      s =>
        `<g transform="translate(${23 * s} 22)"><g class="w-hand${s}"><path d="M0 0L${2 * s}-26L${-15 * s}-54" fill="none" stroke="${colour}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${-17 * s}" cy="-57" r="5.500" fill="#d99a7a"/></g></g>`,
    )
    .join('') +
  '</g>';
const audience = [
  [346, 0, '#6f1a29'],
  [374, 29, INK],
]
  .map(([y, shift, colour]) =>
    Array.from({length: 31}, (_, i) => listener(-466 + i * 58 + shift, y - 30 + (i % 3) * 4, colour)).join(''),
  )
  .join('');

// The grand piano as you see it from your seat. Its keys are where those of your own keyboard are.
const GRAND =
  `<g class="w-lid"><path d="M-88 180L-70 112Q-62 88-30 92Q20 98 50 74Q92 48 92 104V180z" fill="${INK}"/><path d="M-72 172L-58 118Q-52 102-28 105Q22 111 54 88Q78 74 78 108V172z" fill="#4a1a22"/></g>` +
  `<g class="w-case"><path d="M-82 208h14l-3 46h-8zM68 208h14l-3 46h-8z" fill="${INK}"/><rect x="-92" y="176" width="184" height="36" rx="5" fill="${INK}"/><path d="M-71 194h142v11h-142z" fill="${IVORY}"/><path d="M-57 194v11M-43 194v11M-29 194v11M27 194v11M41 194v11M55 194v11" stroke="${INK}" stroke-width="2"/></g>`;

// groups: the parts of the orchestra that played with you. band: who is in already, when the dream is dreamt again. The others are shadows.
export function wake(tall, {groups, band}) {
  const yours = tall ? [38, 395] : [-95, 254],
    // the thought bubble: its middle and half its width, and the two puffs that lead up to it
    [bx, by, rx, puffs] = tall
      ? [
          195,
          -140,
          200,
          [
            [2, 84, 9],
            [20, 24, 15],
          ],
        ]
      : [
          46,
          -6,
          108,
          [
            [-72, 72, 6.5],
            [-50, 55, 11],
          ],
        ],
    ry = (rx * CROP[1]) / CROP[0],
    // where the poster hangs, and how large
    [px, py, size] = tall ? [195, -110, 2.7] : [46, -8, 1.4];

  const html =
    stagePicture(
      tall,
      `<g ${colours(0)}>${wash()}${SUN}${floor(undefined, '#7a2c5e')}<g class="w-lamp">${lamp(...yours)}</g><g class="w-glow" opacity="0">${beam(...yours, 124, 0.28, IVORY)}</g>` +
        `<g transform="translate(${px} ${py}) scale(${size})"><g class="w-poster">${poster(groups)}</g></g>` +
        `<g style="--sil:#000;--so:.22">${drawn(band)
          .map(i => `<g class="w-m${i}">${who(i, band.includes(i))}</g>`)
          .join('')}</g>` +
        you(...yours).replace('<g class="b-board">', `<g class="w-grand" opacity="0">${GRAND}</g>$&`) +
        `<g class="w-dusk" opacity="0">${wash('#8a2233')}</g>` +
        `<g class="w-cloud" opacity="0" fill="${IVORY}">${puffs.map(([x, y, r]) => `<g transform="translate(${x} ${y})"><circle class="w-puff" r="${r}"/></g>`).join('')}<ellipse class="w-rim" cx="${bx}" cy="${by}" rx="${rx + 12}" ry="${ry + 11}"/><ellipse class="w-oval" cx="${bx}" cy="${by}" rx="${rx}" ry="${ry}"/></g></g>`,
      {more: room(band)},
    ) +
    `<div class="w-dream">${picture(tall ? '174 0 460 336' : '104 0 600 336', hall(groups) + `<g class="w-crowd">${audience}</g>`)}</div>`;

  return {
    html,
    length: 8000,
    last: 6000,
    act({all, move, cue}) {
      const [dream] = all('.w-dream'),
        W = dream.clientWidth,
        H = dream.clientHeight,
        full = tall ? Math.min(W / 460, H / 336) : Math.min(W / 600, H / 336); // the size of the hall when it fills the screen
      cue(lastChord, 0);
      for (let k = 0; k < 4; k++) cue(claps, 100 + k * 500);
      for (const s of [1, -1])
        move(
          `.w-hand${s}`,
          0,
          230,
          [16, -4, 16].map(d => ({transform: `rotate(${d * s}deg)`})),
          {iterations: 10},
        );
      move(dream.querySelector('.spot'), 300, 1500, [{transform: 'translateX(242px) scaleX(.4)'}, {transform: 'none'}]);

      // The hall is a layer of its own, on top. It shrinks onto the bubble, cut to an oval, and later goes on to the poster, cut to its shape.
      const spot = (el, lift, corner) => {
        const b = el.getBoundingClientRect(),
          z = b.width / CROP[0] / full,
          w = b.width / 2 / z,
          h = b.height / 2 / z,
          x = W / 2 - w,
          y = H / 2 - h;
        return {
          transform: `translate(${b.left + b.width / 2 - W / 2}px,${b.top + b.height / 2 - H / 2 - lift}px) scale(${z})`,
          clipPath: `inset(${y}px ${x}px ${y}px ${x}px round ${corner * w}px / ${corner * h}px)`,
        };
      };
      const [oval] = all('.w-oval'),
        lift = (9 * oval.getBoundingClientRect().width) / 2 / rx,
        bubble = {...spot(oval, 0, 1)},
        T = 7750,
        frame = (at, f, easing = 'linear') => ({...f, offset: at / T, easing});
      const whole = {transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 0px / 0px)'};
      cue(hum, 2100);
      cue(hum, 3200);
      move(
        dream,
        0,
        T,
        [
          frame(0, whole),
          frame(2000, whole, 'ease-in-out'),
          frame(4300, bubble),
          frame(6750, bubble, 'ease-in-out'),
          frame(6970, spot(oval, lift, 1), 'ease-in-out'),
          frame(7180, bubble, 'ease-in-out'),
          frame(T, spot(all('.w-poster .pic')[0], 0, 0.02)),
        ],
        {easing: 'linear'},
      );
      move(dream, 0, T, [{visibility: 'visible'}, {visibility: 'visible'}]);
      move('.w-crowd', 1900, 450, FADE_OUT, {fill: 'both'});
      move('.w-dusk', 0, 4000, [{opacity: 1}, {opacity: 1, offset: 0.55}, {opacity: 0}]);
      move('.w-glow', 0, 5000, [{opacity: 1}, {opacity: 1, offset: 0.92}, {opacity: 0}], {easing: 'linear'});
      move(
        '.w-cloud',
        4150,
        3250,
        [{opacity: 0}, {opacity: 1, offset: 0.06}, {opacity: 1, offset: 0.92}, {opacity: 0}],
        {easing: 'linear'},
      );
      move('.w-puff', 4300, 300, [{transform: 'scale(0)'}, {transform: 'scale(1.3)'}, {transform: 'none'}]);

      // The lid of the grand piano folds down and its case shrinks into your keyboard. Then the lamp comes on over it.
      move('.w-grand', 0, 5050, [{opacity: 1}, {opacity: 1}]);
      move('.w-lid', 4450, 420, [{transform: 'none'}, {transform: 'translateY(178px) scaleY(0) translateY(-178px)'}], {
        easing: 'ease-in',
        fill: 'both',
      });
      move('.w-case', 4850, 200, [
        {opacity: 1, transform: 'none'},
        {opacity: 1, transform: 'translateY(195px) scale(.84,.72) translateY(-195px)'},
      ]);
      move('.b-board', 0, 4980, [{opacity: 0}, {opacity: 0}]);
      move(
        '.b-board',
        4980,
        260,
        [{transform: 'translateY(195px) scale(1.06,1.18) translateY(-195px)'}, {transform: 'none'}],
        {fill: 'none'},
      );
      cue(switchOn, 5450);
      move(
        '.w-lamp',
        5450,
        300,
        [0, 1, 0.2, 1].map(opacity => ({opacity})),
        {easing: 'steps(1,end)'},
      );
      cue(note(64), 5700);
      strike(move, 5680, 'R', 460);

      drawn(band, LEFT_TO_RIGHT).forEach((i, k) => move('.w-m' + i, 6000 + k * 200, 380, FADE_IN));
      cue(tap, 6760);
      ARMS.forEach(([side, way, x, y]) =>
        move(
          `.w-m0 .b-arm${side}`,
          6600,
          320,
          [0, 40, 0].map(d => turn(d * way, x, y)),
        ),
      );
      const bob = [{transform: 'none'}, {transform: 'translateY(-9px)'}, {transform: 'none'}];
      move('.w-cloud ellipse', 6750, 430, bob);
      // it hangs: a small swing from its tape
      move('.w-poster', 0, T, [{opacity: 0}, {opacity: 0}]);
      cue(note(79, 0.12), T);
      move('.w-poster', T, 250, [turn(-3, 0, -36), turn(1.5, 0, -36), turn(0, 0, -36)]);
    },
  };
}
