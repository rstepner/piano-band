// A new member joins, 7 seconds. The lights go down, a spotlight finds the empty place, and the shadow there turns into a person.

import {MEMBERS, SINGER, drawn} from '../draw/people.js';
import {RAYS, SUN, who} from '../draw/art.js';
import {
  ARMS,
  FADE_OUT,
  HOP,
  beam,
  colours,
  floor,
  lamp,
  nod,
  room,
  sign,
  sing,
  stagePicture,
  strike,
  turn,
  wash,
  you,
} from './set.js';
import {FILL, RISE, SUNG, chord} from './sounds.js';

const PLUM = '#35102e',
  BUTTER = '#ffd05a',
  DIM = 0.5, // how much of the others is seen in the end, and while the new one plays
  DARK = 0.12;
const SPARKS = [
  [20, 50, 12],
  [128, 30, 9],
  [262, 34, 12],
  [392, 78, 9],
  [-24, 140, 8],
  [414, 160, 11],
];
const spark = ([x, y, r]) =>
  `<g transform="translate(${x} ${y})"><path class="j-spark" d="M0-${r}q0 ${r} ${r} ${r}q-${r} 0-${r} ${r}q0-${r}-${r}-${r}q${r} 0 ${r}-${r}z" fill="${BUTTER}"/></g>`;

// joins: the new member. Those before are in already, those after are still to be found. place: the stage the lights go down on.
export function join(tall, {joins, place}) {
  const {name, x, neck, strum} = MEMBERS[joins],
    yours = tall ? [38, 395] : [-95, 254],
    wide = name.length * 16.5,
    crew = [...Array(joins + 1).keys()];
  const figure = i =>
    i === joins
      ? // The colour rises from the feet: a window goes up while the person in it stays in place.
        `<g class="j-ghost" opacity="0">${who(i, false)}</g><g class="j-window"><g clip-path="url(#jcut)"><g class="j-new">${who(i, true, true)}</g></g></g>`
      : who(i, false) + (i < joins ? `<g class="j-lit j-m${i}" opacity="${DIM}">${who(i, true)}</g>` : '');

  const html = stagePicture(
    tall,
    `<clipPath id="jcut"><path d="M${x - 170} 20h340v242h-340z"/></clipPath>${wash('#4d1b43')}<g class="j-spot">${beam(x, 254, 92, 0.3)}</g>${floor(PLUM)}${lamp(...yours)}` +
      `<ellipse class="j-pool" cx="${x}" cy="256" rx="92" ry="9" fill="${BUTTER}" opacity=".3"/>` +
      `<g class="j-day" opacity="0"><g ${colours(place)}>${wash()}<g class="rays">${RAYS}</g>${SUN}${floor()}</g></g>` +
      `<g style="--sil:${PLUM}">${drawn(crew).map(figure).join('')}</g>${you(...yours)}${SPARKS.map(([x, y, r]) => spark([x > 350 && joins === SINGER ? x + 84 : x, y, r])).join('')}` +
      `<g transform="translate(${Math.min(x - wide / 2 + 8, 378)} 287)"><g class="j-name">${sign(joins, 17)}<text x="27" y="8" font-size="23" fill="#fff6ea">${name}</text></g></g>`,
    {low: true, more: room(crew)},
  );

  return {
    html,
    length: 7000,
    last: 5500,
    act({all, move, cue}) {
      const cues = (list, at) => list.forEach(([ms, sound]) => cue(sound, at + ms));
      move('.j-day', 200, 1200, FADE_OUT);

      // the light looks for the empty place, then colours it in from the feet up
      cues(RISE[joins], 1500);
      move(
        '.j-spot',
        1500,
        1200,
        [-34, 20, -7, 0].map(d => turn(d, x, -900)),
      );
      move('.j-spot', 0, 1500, [{opacity: 0}, {opacity: 0}]);
      move('.j-pool', 2500, 200, [{opacity: 0}, {opacity: 0.3}]);
      move('.j-ghost', 0, 3500, [{opacity: 1}, {opacity: 1}]);
      move('.j-window', 2700, 800, [{transform: 'translateY(246px)'}, {transform: 'none'}], {easing: 'linear'});
      move('.j-new', 2700, 800, [{transform: 'translateY(-246px)'}, {transform: 'none'}], {easing: 'linear'});

      // two bars alone, with the whole body, then a nod to you
      cues(FILL[joins], 3500);
      if (strum)
        move(
          '.j-new .b-strum',
          3500,
          joins === SINGER ? 848 : 212,
          [0, strum[2], 0].map(d => turn(d, strum[0], strum[1])),
          {iterations: joins === SINGER ? 2 : 8},
        );
      else
        ARMS.forEach(([side, way, sx, sy], k) =>
          move(
            '.j-new .b-arm' + side,
            3500,
            1700,
            [...(k ? [0, 0, 45, 0, 45, 0, 45, 0] : [0, 45, 0, 45, 0, 45, 0, 45]), 72].map(d => turn(d * way, sx, sy)),
          ),
        );
      if (joins === SINGER) {
        const lean = d => ({transform: `translate(0,254px) skewX(${d}deg) translate(0,-254px)`});
        move('.j-new .b-body', 3500, 848, [0, 4, 0, -4, 0].map(lean), {iterations: 2});
        for (const [, at, ms] of SUNG) sing(move, '.j-new', 3500 + at, ms * 0.85);
        sing(move, '.j-new', 5500, 800);
      } else move('.j-new .b-body', 3500, 424, HOP, {iterations: 4});
      const pops = all('.j-spark');
      pops.forEach((el, i) =>
        move(el, 3600 + i * 212, 350, [{transform: 'scale(0)'}, {transform: 'scale(1.6)'}, {transform: 'none'}]),
      );
      nod(move, '.j-new', neck, 5000);

      // everybody on one chord. The others come half way out of the dark.
      cue(chord('C', crew), 5500);
      strike(move, 5480);
      move('.j-new .b-body', 5500, 300, HOP, {fill: 'none'});
      move(
        '.j-lit',
        0,
        6000,
        [
          [1, 0],
          [1, 200],
          [DARK, 1400],
          [DARK, 5500],
          [DIM, 6000],
        ].map(([opacity, t]) => ({opacity, offset: t / 6000})),
        {easing: 'linear'},
      );
      for (let i = 0; i < joins; i++) nod(move, '.j-m' + i, MEMBERS[i].neck, 5900);
      nod(move, '.s-you', [0, 134], 5900);
      move('.j-name', 6300, 500, [
        {opacity: 0, transform: 'translateY(22px)'},
        {opacity: 1, transform: 'translateY(-4px)', offset: 0.7},
        {opacity: 1, transform: 'none'},
      ]);
    },
  };
}
