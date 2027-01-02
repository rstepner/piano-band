// The opening of a gig, 5 to 7 seconds, one for each place: what happens there before the first tune. All end on the band ready to play, and a card with the name of the gig.
// Each function below makes one, from {place, band, view, take}: band is who is in, view the part of the picture that is seen (x, y, width, height), take which take of a recording it is.
// It gives how: what is drawn, as whole() takes it (set.js). at: where the card stands, in % from the left.
// length, last, act: as in player.js. The card comes in the last beat.
// A layer that is there only while it moves has opacity 0 here, as it must be gone at the end.

import {confetti} from '../draw/art.js';
import {MEMBERS, SOLOIST} from '../content/members.js';
import {gigNameOf} from '../content/venues.js';
import {frame, spotOf} from '../draw/places.js';
import {image, shadow} from '../draw/people.js';
import {win} from '../screens/edges.js';
import {box, disc, line, shape, words} from './pen.js';
import {CARD_IN, FADE_IN, FADE_OUT, HOP, nod, playing, strike, tag, together, turns, whole} from './set.js';
import * as sound from './sounds.js';

const STAY = [{opacity: 1}, {opacity: 1}],
  POP = [{transform: 'scale(0)'}, {transform: 'scale(1.15)', offset: 0.7}, {transform: 'none'}];
const layer = (cls, art, more = '') => `<g class="${cls}" ${more}>${art}</g>`;
const hidden = 'opacity="0"';
// somebody of a crowd, seen from behind: cut out of the guests of a place (art), and put so far from where they stand there
const guest = (art, [x, y, w, h], cls, dx = 0, dy = 0) =>
  `<g transform="translate(${dx} ${dy})"><g class="${cls}"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><image href="art/${art}-guests.webp" width="844" height="450"/></svg></g></g>`;
const FRIENDS = [
  [86, 292, 66, 104],
  [186, 295, 56, 88],
  [386, 292, 66, 110],
  [492, 291, 56, 96],
  [656, 288, 68, 112],
];
export const friends = () => FRIENDS.map(f => guest('openmic', f, 'friend')).join('');
// the lights are low, over everything
const dark = (cls, more = '') => `<path class="${cls}" d="M-4000-4000h9000v9000h-9000z" fill="#2b0c22" ${more}/>`;
// Four beats before the first note, gap ms apart: the drummer with the sticks, or your nodding head while there is no drummer yet. how(k): the sound of each
function countIn({move, cue}, band, at, gap, how = k => sound.count(!k)) {
  for (let k = 0; k < 4; k++) {
    const t = at + k * gap;
    cue(how(k), t);
    if (band.includes(0)) move('.m0 .b-foreR, .m0 .b-low .b-foreL', t - 110, 220, turns(0, 16, 0), {fill: 'none'});
    else nod(move, '.me', t - 100);
  }
}
const ready = (move, band, at) => [...band.map(i => '.m' + i), '.me'].forEach((who, k) => nod(move, who, at + k * 90));

// ---------- the nine evenings ----------
// The garage: you stand outside in the evening with your friends, and the door rolls up.
function garage({band, view: [x, y, w, h]}) {
  const slat = 58,
    rows = Math.ceil(h / slat) + 1,
    top = y + h - rows * slat,
    panes = Math.floor(w / 130),
    step = w / panes;
  const door =
    Array.from({length: rows}, (_, r) => box(r % 2 ? '#26877d' : '#2b9186', x - 12, top + r * slat, w + 24, slat)).join(
      '',
    ) +
    Array.from({length: panes}, (_, k) =>
      box('#ffd05a', x + step * (k + 0.5) - 40, top + (rows - 4) * slat + 14, 80, 30),
    ).join('') +
    box('#5a2a50', x - 12, y + h - 10, w + 24, 14) +
    box('#e3b777', x + w / 2 - 34, y + h - 44, 68, 13);
  return {
    how: {
      extra: layer('friends', friends()) + layer('o-door', door, hidden),
    },
    length: 6200,
    last: 4400,
    act(tools) {
      const {all, move, cue} = tools;
      const up = -(rows * slat + 40);
      // it sticks a little, and then goes
      move('.o-door', 0, 2300, STAY);
      move('.o-door', 0, 2250, [
        {transform: 'none'},
        {transform: 'none', offset: 0.14},
        {transform: `translateY(${up * 0.07}px)`, offset: 0.26},
        {transform: `translateY(${up * 0.07}px)`, offset: 0.36},
        {transform: `translateY(${up}px)`},
      ]);
      for (let k = 0; k < 9; k++) cue(sound.rattle, 330 + (k > 1 ? 400 : 0) + k * 150);
      cue(sound.thud, 2150);
      nod(move, '.me', 2300);
      // the friends walk in, from both sides
      all('.friend').forEach((el, k) => {
        const from = k % 2 ? 1 : -1,
          steps = 6;
        move(
          el,
          2000 + k * 170,
          1500,
          Array.from({length: steps + 1}, (_, i) => ({
            transform: `translate(${from * (1 - i / steps) * w}px,${i % 2 ? -6 : 0}px)`,
          })),
          {easing: 'linear'},
        );
        cue(sound.tap, 2300 + k * 260);
      });
      nod(move, '.m0', 3900);
      countIn(tools, band, 4600, 420);
    },
  };
}

// The open mic: it is dark, a light looks for the soloist and finds them at the microphone. The second light is yours.
function duet({place, band, view: [x, , w]}) {
  const wide = win.w / win.h,
    them = '.m' + SOLOIST,
    mic =
      line('M646 236V132M632 237q14-7 28 0', 3) +
      line('M646 134l-9-9', 3) +
      `<g transform="translate(634 121) rotate(-45)">${box('#5a2a50', -4, -2, 8, 14)}${disc('#e3d2c6', 0, -6, 6.5)}</g>`;
  return {
    how: {
      who: [...new Set([...band, SOLOIST])],
      only: [-1, SOLOIST],
      crowd: true,
      back: `<g transform="${spotOf(place, wide, -1)}">${image('you-piano')}</g>`,
      extra: mic + `<g transform="${spotOf(place, wide, SOLOIST)}">${layer('o-ghost', shadow(SOLOIST), hidden)}</g>`,
    },
    at: ((420 - x) / w) * 100,
    length: 6400,
    last: 4700,
    act({move, cue}) {
      const light = '.beam' + SOLOIST;
      move(light, 400, 200, FADE_IN);
      move(`${light} > path`, 400, 1500, turns(26, 14, -9, 4, 0));
      cue(sound.switchOn, 400);
      cue(sound.swish(0.9), 500);
      move('.o-ghost', 0, 1900, STAY);
      move('.o-ghost', 1900, 500, FADE_OUT);
      move(them, 1800, 500, FADE_IN);
      // they play a line, and then there is light on your piano too: you sit down
      [67, 69, 72, 76].forEach((m, k) => cue(sound.lead(m, k === 3 ? 0.7 : 0.26), 2400 + k * 270));
      playing(move, SOLOIST, 2400, 700, 2);
      cue(sound.switchOn, 3700);
      move('.beam-1', 3700, 150, FADE_IN);
      move('.me', 3700, 150, FADE_IN);
      move('.me .b-body, .me [data-part$=legs]', 3700, 650, [
        {transform: 'translate(-46px,-20px)', opacity: 0},
        {transform: 'translate(-14px,-24px)', opacity: 1, offset: 0.5},
        {transform: 'none', opacity: 1},
      ]);
      cue(sound.tap, 4330);
      // you look at each other
      nod(move, them, 4800);
      nod(move, '.me', 5150);
      cue(sound.chord('C', []), 5600);
      strike(move, 5580);
    },
  };
}

// The audition: three judges at a table. You get your number, a pen taps, and everybody waits for you.
const JUDGES = [
  [[300, 300, 62, 104], 74],
  [[416, 295, 62, 102], 72],
  [[526, 286, 66, 118], 74],
];
function audition({band}) {
  const table =
    shape('#fff6ea', [372, 283], [672, 283], [688, 303], [356, 303]) +
    shape('#d13d66', [356, 303], [688, 303], [684, 352], [360, 352]) +
    [412, 512, 622]
      .map((x, k) => shape('#fffdf9', [x, 287], [x + 24, 286], [x + 28, 297 + (k % 2)], [x - 2, 298]))
      .join('') +
    shape('#bfe3dc', [464, 270], [476, 270], [474, 291], [466, 291]) +
    disc('#ffd05a', 578, 286, 9, 5) +
    disc('#d9482b', 578, 282, 3.5, 3);
  const number = `<g transform="translate(200 168) rotate(-5)">${layer(
    'o-number',
    box('#fffdf9', -15, -12, 30, 24) + words('12', 0, 6.5, 18) + disc('#d9482b', 0, -11, 2.4),
  )}</g>`;
  const pen = `<g transform="translate(558 292)">${layer(
    'o-pen',
    shape('#ffd05a', [-1.8, -28], [2.4, -28], [2.4, -4], [0.3, 1], [-1.8, -4]) + disc('#35102e', 5, -13, 7, 6),
  )}</g>`;
  return {
    how: {
      extra:
        number +
        layer('o-table', table + pen + JUDGES.map(([cut, dx]) => guest('bar', cut, 'judge', dx, -10)).join('')),
    },
    at: 19,
    length: 6400,
    last: 4500,
    act({all, move, cue}) {
      // the number flies to your back and is pinned on
      move('.o-number', 0, 1000, [{opacity: 0}, {opacity: 0}]);
      move(
        '.o-number',
        1000,
        650,
        [{transform: 'translate(150px,60px) rotate(40deg) scale(2.6)'}, {transform: 'none'}],
        {easing: 'ease-in'},
      );
      cue(sound.stamp(1), 1640);
      move('.me .b-body', 1650, 300, HOP, {fill: 'none'});
      // the judges put their heads together
      const [a, b, c] = all('.judge');
      move(a, 400, 1200, [{transform: 'none'}, {transform: 'translate(12px,3px)'}, {transform: 'none'}]);
      move(b, 400, 1200, [{transform: 'none'}, {transform: 'translate(-12px,2px)'}, {transform: 'none'}]);
      [500, 800, 1100].forEach(t => cue(sound.murmur, t));
      move(c, 2100, 500, HOP);
      // tap, tap, tap
      const taps = [2500, 2800, 3100, 3400, 3700, 4000, 4650, 4950, 5250];
      for (const t of taps) {
        move(
          '.o-pen',
          t - 130,
          180,
          [{transform: 'none'}, {transform: 'translateY(-9px) rotate(9deg)'}, {transform: 'none'}],
          {
            easing: 'ease-in',
            fill: 'none',
          },
        );
        cue(sound.tap, t + 45);
      }
      // the whole band looks at you, and you look over your shoulder
      const look = {fill: 'none'},
        turn = [
          {transform: 'none'},
          {transform: 'scaleX(-1)', offset: 0.1},
          {transform: 'scaleX(-1)', offset: 0.9},
          {transform: 'none'},
        ];
      move('.me .b-head', 2900, 1300, turn, look);
      band.forEach((i, k) => move(`.m${i} .b-head`, 2700 + k * 180, 2500 - k * 180, turns(0, -9, -9, -9, 0), look));
      nod(move, '.me', 5500);
    },
  };
}

// The studio: the slate says which take it is, the red light comes on, and somebody counts.
function studio({band, view: [x, y], take}) {
  // over the window, where the lamp of the picture is, or in it when that is out of sight
  const at = y < 10 ? 'translate(424 18)' : 'translate(536 62)';
  const lamp = on =>
    box('#35102e', -44, -14, 88, 28) +
    box(on ? '#e0202b' : '#5a2a50', -39, -10, 78, 20) +
    words('RECORDING', 0, 4.4, 12, on ? '#fff6ea' : '#8a5a78');
  const stripes = [0, 1, 2, 3]
    .map(k =>
      shape(k % 2 ? '#35102e' : '#fff6ea', [k * 30, 0], [k * 30 + 30, 0], [k * 30 + 22, 13], [k * 30 - 8 * !!k, 13]),
    )
    .join('');
  const slate =
    box('#35102e', 0, 14, 120, 62) +
    words('Take ' + take, 60, 56, 30, '#fff6ea') +
    line('M8 24H112', 1.4, '#fff6ea') +
    layer('o-stick', stripes);
  return {
    how: {
      back:
        layer('o-off', dark('', 'opacity=".3"'), hidden) +
        `<g transform="${at}">${lamp(false)}${layer('o-on', '<ellipse rx="86" ry="44" fill="#e0202b" opacity=".28"/>' + lamp(true))}</g>`,
      extra:
        '<path class="o-red" d="M-4000-4000h9000v9000h-9000z" fill="#e0202b" opacity=".1"/>' +
        `<g transform="translate(${Math.max(84, x + 22)} 262) rotate(-4)">${layer('o-slate', slate)}</g>`,
    },
    length: 5800,
    last: 3900,
    act(tools) {
      const {move, cue} = tools;
      ready(move, band, 300);
      move('.o-slate', 700, 600, [{transform: 'translateY(190px) rotate(14deg)'}, {transform: 'none'}], {
        easing: 'cubic-bezier(.2,.8,.3,1)',
      });
      // the light says that nobody may make a noise now
      cue(sound.switchOn, 1700);
      move('.o-on, .o-red', 1700, 80, FADE_IN);
      move('.o-stick', 1300, 1500, turns(0, -24, -24, -24));
      move('.o-stick', 2800, 140, turns(-24, 0), {easing: 'ease-in'});
      cue(sound.clack, 2930);
      move('.o-slate', 2930, 240, [{transform: 'none'}, {transform: 'translateY(4px)'}, {transform: 'none'}], {
        fill: 'none',
      });
      countIn(tools, band, 4000, 430);
    },
  };
}

// The send-off: the banner goes up, the town comes, and the van says that it is time.
function sendOff({band, view: [x, y, w, h]}) {
  const banner =
    line('M58 62Q150 60 246 48M602 48Q690 58 754 62', 1.6) +
    shape('#d9482b', [246, 42], [424, 39], [602, 42], [604, 70], [424, 67], [244, 70]) +
    words('WORLD TOUR', 424, 61, 22, '#fff6ea');
  const more = [
    guest('openmic', FRIENDS[0], 'town', 196, 6),
    guest('openmic', FRIENDS[2], 'town', -54, 14),
    guest('openmic', FRIENDS[3], 'town', -70, 16),
    guest('openmic', FRIENDS[4], 'town', -138, 12),
    guest('openmic', FRIENDS[1], 'town', 470, 12),
  ].join('');
  return {
    how: {
      crowd: true,
      back:
        layer('o-banner', banner) +
        layer(
          'o-lamp',
          '<circle cx="662" cy="170" r="34" fill="#ffd05a" opacity=".55"/><circle cx="662" cy="170" r="13" fill="#fff6ea" opacity=".9"/>',
          hidden,
        ),
      extra: layer('', more) + confetti(26, [x, y, w, h * 0.5], 0.8),
    },
    length: 6600,
    last: 4600,
    act({all, move, cue}) {
      move('.o-banner', 300, 900, [
        {transform: 'translateY(-90px)'},
        {transform: 'translateY(7px)', offset: 0.7},
        {transform: 'none'},
      ]);
      cue(sound.swish(0.6), 300);
      // the town comes in waves
      const rise = [{transform: `translateY(${h / 2}px)`}, {transform: 'none'}],
        out = {easing: 'ease-out'};
      move('.crowd', 900, 600, rise, out);
      all('.town').forEach((el, k) => {
        move(el, 1200 + k * 230, 500, rise, out);
        move(el, 2500 + k * 60, 420, HOP, {iterations: 4, fill: 'none'});
      });
      [0.2, 0.3, 0.4, 0.5, 0.5, 0.3].forEach((v, k) => cue(t => sound.claps(t, v), 1100 + k * 450));
      // the van is ready
      [3500, 3750].forEach(t => {
        cue(sound.horn, t);
        move('.o-lamp', t, 170, STAY, {fill: 'none'});
      });
      band.forEach((i, k) => nod(move, '.m' + i, 3900 + k * 100));
      cue(sound.chord('G', band), 4750);
      together(move, band, 4750);
      cue(t => sound.claps(t, 0.5), 4900);
      cue(t => sound.claps(t, 0.3), 5400);
      all('.bit').forEach((el, i) =>
        move(
          el,
          4750 + (i % 7) * 90,
          1100,
          [{transform: `translateY(${-h}px) rotate(280deg)`}, {transform: 'none'}],
          out,
        ),
      );
    },
  };
}

// The jazz club: the neon sign is not sure yet, the bass walks, and the room snaps on two and four.
function jazz({band}) {
  const tube = (d, colour) => line(d, 7, '#35102e') + line(d, 4, colour) + line(d, 1.3, '#fff6ea');
  const sign = on =>
    box('#35102e', 362, 42, 124, 48) +
    ['M392 53v18q0 9-9 9q-7 0-8-7', 'M401 80l9-27l9 27M404.500 71h11', 'M426 53h16l-16 27h16', 'M451 53h16l-16 27h16']
      .map((d, k) => tube(d, on ? ['#f2577f', '#ffd05a', '#3fb0a2', '#f2577f'][k] : '#5a2a50'))
      .join('');
  // two sparks of sound over a head
  const spark = (x, y) =>
    `<g transform="translate(${x} ${y})">${layer('o-snap', line('M-9-3l-7-6M0-7v-10M9-3l7-6', 3, '#ffd05a'), hidden)}</g>`;
  const beat = 380,
    walk = [36, 40, 43, 45, 46, 45, 43, 40];
  return {
    how: {
      crowd: true,
      extra:
        dark('o-dim', 'opacity=".28"') +
        sign(false) +
        layer('o-neon', '<ellipse cx="424" cy="66" rx="112" ry="58" fill="#f2577f" opacity=".22"/>' + sign(true)) +
        [
          [98, 278],
          [340, 300],
          [470, 290],
          [716, 290],
        ]
          .map(p => spark(...p))
          .join(''),
    },
    length: 6400,
    last: 4500,
    act({move, cue}) {
      move('.o-dim', 0, 1500, [{opacity: 0.72}, {opacity: 0.72, offset: 0.7}, {opacity: 0.28}]);
      // on, off, on, off, on
      const on = [
        [300, 90],
        [560, 60],
        [760, 200],
      ];
      move('.o-neon', 0, 1200, [{opacity: 0}, {opacity: 0}]);
      for (const [t, ms] of on) {
        move('.o-neon', t, ms, STAY, {fill: 'none'});
        cue(sound.buzz, t);
      }
      cue(sound.switchOn, 1200);
      const two = t => {
        cue(sound.snap, t);
        move('.o-snap', t, 200, STAY, {fill: 'none'});
        move('.crowd', t - 60, 260, HOP, {fill: 'none'});
      };
      walk.forEach((m, k) => {
        const t = 1500 + k * beat;
        cue(sound.low(m, 0.32), t);
        if (band.includes(1)) playing(move, 1, t, beat - 20, 1);
        else strike(move, t, 'L', beat - 20);
        if (k % 2) two(t);
      });
      // and the last bar
      for (let k = 0; k < 4; k++) {
        const t = 4600 + k * beat;
        cue(k % 2 ? sound.hiss : sound.low([36, 0, 43][k], 0.32), t);
        if (k % 2) two(t);
        else nod(move, '.me', t - 80);
      }
    },
  };
}

// The big stage: the lights sweep over the crowd, which waves its own, and the hi-hat counts in.
function pop({band, view: [x, y, w, h]}) {
  const COLOURS = ['#ffd05a', '#f2577f', '#3fb0a2', '#ffd05a'],
    from = Math.max(y - 20, 0), // the bar with the lamps, or the edge of the picture
    long = Math.min(430, h * 1.5);
  const lights = COLOURS.map((c, k) => {
    const at = x + (w * (k + 0.5)) / 4;
    return `<g transform="translate(${at} ${from})"><g class="o-sweep" transform="rotate(${[-24, -9, 9, 24][k]})"><path d="M-7 0H7L70 ${long}H-70z" fill="url(#o-light${k})"/></g></g>`;
  }).join('');
  const sticks = Array.from({length: 11}, (_, k) => {
    const at = 62 + k * 72;
    return `<g transform="translate(${at} ${330 + (k % 3) * 9})"><g class="o-wave" transform="rotate(${k % 2 ? 12 : -12})">${shape('#2a0d22', [-4, 26], [5, 26], [4, -14], [-3, -14])}${box(COLOURS[k % 3], -3.2, -42, 6.4, 28)}</g></g>`;
  }).join('');
  return {
    how: {
      extra:
        dark('o-dim', hidden) +
        lights +
        layer('o-flash', '<path d="M-4000-4000h9000v9000h-9000z" fill="#fff6ea"/>', hidden) +
        layer('o-sticks', sticks) +
        COLOURS.map(
          (c, k) =>
            `<linearGradient id="o-light${k}" x2="0" y2="1"><stop offset=".5" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`,
        ).join(''),
      crowd: true,
    },
    length: 6000,
    last: 4000,
    act(tools) {
      const {all, move, cue} = tools;
      move('.o-dim', 0, 3900, [
        {opacity: 0.7},
        {opacity: 0.7, offset: 0.25},
        {opacity: 0.3, offset: 0.8},
        {opacity: 0},
      ]);
      all('.o-sweep').forEach((el, k) => {
        const rest = [-24, -9, 9, 24][k],
          s = k % 2 ? 1 : -1;
        move(el, 0, 400 + k * 300, [{opacity: 0}, {opacity: 0}]);
        cue(sound.switchOn, 400 + k * 300);
        move(el, 400 + k * 300, 3500 - k * 300, turns(s * 38, -s * 34, s * 30, rest), {fill: 'none'});
      });
      cue(sound.swish(1.1), 700);
      cue(sound.swish(1.1), 2200);
      const crowd = {iterations: 9, fill: 'none'};
      move('.crowd', 300, 430, HOP, crowd);
      all('.o-wave').forEach((el, k) => {
        move(el, 0, 500 + k * 90, [{transform: 'translateY(110px)'}, {transform: 'none'}]);
        move(el, 600 + k * 90, 860, turns(k % 2 ? 12 : -12, k % 2 ? -14 : 14, k % 2 ? 12 : -12), {
          iterations: 5,
          fill: 'none',
        });
      });
      [0.2, 0.3, 0.45, 0.5, 0.5, 0.45, 0.3].forEach((v, k) => cue(t => sound.claps(t, v), 300 + k * 480));
      countIn(tools, band, 4200, 420, () => sound.hiss);
      for (let k = 0; k < 4; k++)
        move('.o-flash', 4200 + k * 420, 220, [{opacity: 0.16}, {opacity: 0}], {fill: 'none'});
    },
  };
}

// The classical evening: the talking stops, the lights go down, you bow and sit down.
function classical({band}) {
  // what the audience says: a balloon with a scribble
  const talk = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s} 1)">${layer(
      'o-talk',
      shape('#fffdf9', [-19, -13], [19, -13], [21, 6], [-3, 7], [-11, 15], [-11, 7], [-20, 6]) +
        line('M-12-5q4-5 7 0t7 0t7 0M-10 1h13', 1.6),
      hidden,
    )}</g>`;
  const candle = (x, y) =>
    box('#fffdf9', x - 2.6, y, 5.2, 13) +
    `<g transform="translate(${x} ${y})">${layer('o-flame', '<circle cy="-5" r="15" fill="#ffd05a" opacity=".35"/>' + shape('#ffd05a', [0, -13], [3.4, -5], [0, -0.5], [-3.4, -5]))}</g>`;
  return {
    how: {
      only: [-1],
      crowd: true,
      extra:
        candle(170, 84) +
        candle(182, 80) +
        candle(194, 84) +
        box('#c08a2d', 165, 97, 34, 4) +
        talk(243, 283, 1) +
        talk(316, 281, -1) +
        talk(492, 284, 1) +
        talk(572, 280, -1),
    },
    length: 6900,
    last: 5000,
    act({all, move, cue}) {
      // one after another they stop, and somebody coughs
      all('.o-talk').forEach((el, k) => {
        const until = 700 + k * 380;
        move(el, 0, until, STAY);
        move(el, until, 220, FADE_OUT);
        move(el, 0, 420, HOP, {iterations: 2 + k, fill: 'none'});
      });
      [100, 500, 900, 1300, 1650].forEach(t => cue(sound.murmur, t));
      cue(sound.cough, 2350);
      move('.o-flame', 0, 2700, [{opacity: 0}, {opacity: 0}]);
      move('.o-flame', 2700, 300, POP);
      cue(sound.switchOn, 2700);
      move('.night', 2700, 1100, FADE_IN);
      move('.beam-1', 2900, 800, FADE_IN);
      // you get up and bow, a little applause, and down again
      const up = 'translate(-3px,-9px)';
      move('.me .b-body', 3400, 1900, [
        {transform: 'none'},
        {transform: up, offset: 0.16},
        {transform: up + ' rotate(9deg)', offset: 0.36},
        {transform: up + ' rotate(9deg)', offset: 0.52},
        {transform: up, offset: 0.72},
        {transform: 'none'},
      ]);
      move('.me .b-head', 3650, 1100, turns(0, 24, 24, 0));
      [0.2, 0.3, 0.2].forEach((v, k) => cue(t => sound.claps(t, v), 3700 + k * 420));
      cue(sound.tap, 5280);
      strike(move, 5900);
    },
  };
}

// The hall of the dream: its theme begins behind the curtain, breaks off, and it is quiet.
function hall({band, view: [x, y, w, h]}) {
  const half = w / 2 + 14,
    fold = half / 7;
  const side = s =>
    `<g transform="translate(${x + w / 2} 0) scale(${s} 1)">${layer(
      'o-curtain',
      Array.from({length: 7}, (_, k) =>
        shape(
          k % 2 ? '#8a2435' : '#a8324a',
          [k * fold - 2, y - 12],
          [(k + 1) * fold, y - 12],
          [(k + 1) * fold + 2, y + h - 34],
          [k * fold - 3, y + h - 30],
        ),
      ).join('') +
        box('#ffd05a', -3, y + h - 34, half + 8, 16) +
        Array.from({length: Math.ceil(half / 11)}, (_, k) =>
          line(`M${k * 11 + 3} ${y + h - 18}v11`, 4, '#f2b83c'),
        ).join(''),
      hidden,
    )}</g>`;
  const beat = 330;
  return {
    how: {
      crowd: true,
      extra:
        side(1) +
        side(-1) +
        layer(
          'o-spot',
          `<circle cx="${x + w / 2}" cy="${y + h * 0.48}" r="${Math.min(w, h) * 0.34}" fill="#ffd05a" opacity=".3"/>`,
          hidden,
        ),
    },
    length: 6200,
    last: 4400,
    act({all, move, cue}) {
      move('.o-curtain', 0, 3450, STAY);
      move('.o-spot', 0, 1650, STAY);
      move('.o-spot', 1650, 500, FADE_OUT);
      // two bars of the theme (play/theme.js), and no more
      [76, 76, 77, 79, 79, 77, 76, 74].forEach((m, k) => cue(sound.violin(m, beat / 1000), 250 + k * beat));
      ['C', 'C', 'G', 'G'].forEach((ch, k) => cue(sound.strings(ch, (2 * beat) / 1000), 250 + 2 * k * beat));
      all('.o-curtain').forEach(el =>
        move(el, 1650, 1750, [{transform: 'none'}, {transform: `translateX(${half + 20}px) scaleX(.5)`}], {
          easing: 'cubic-bezier(.5,0,.4,1)',
          fill: 'both',
        }),
      );
      cue(sound.swish(1.1), 1700);
      // you all look at each other. Then nothing: the whole hall waits
      ready(move, band, 3500);
      move('.me .b-handL, .me .b-handR', 4700, 1300, [
        {transform: 'none'},
        {transform: 'translateY(-7px)', offset: 0.4},
        {transform: 'none'},
      ]);
    },
  };
}

// a place that has none of its own: the light comes on, and somebody counts
const plain = ({band}) => ({
  how: {crowd: true, extra: dark('o-dim', hidden)},
  length: 5000,
  last: 3200,
  act(tools) {
    tools.move('.o-dim', 0, 1300, [{opacity: 0.75}, {opacity: 0.75, offset: 0.6}, {opacity: 0}]);
    tools.cue(sound.switchOn, 800);
    ready(tools.move, band, 1700);
    countIn(tools, band, 3400, 420);
  },
});
const OPENINGS = [garage, duet, audition, studio, sendOff, jazz, pop, classical, hall]; // by their number in VENUE

export function opens({place, band, take}) {
  // the whole stage, however few of you there are yet: what happens needs the room
  const view = frame(place, win.w / win.h, MEMBERS.length),
    {how, at = 50, length, last, act} = (OPENINGS[place] || plain)({place, band, take, view});
  return {
    html:
      whole(place, how.who ? MEMBERS.length : band.length, {...how, view}) +
      tag(gigNameOf(place), 'mic', `style="--at:${at.toFixed(1)}%"`),
    length,
    last,
    act(tools) {
      act(tools);
      tools.move('.tag', last + 600, 500, CARD_IN);
    },
  };
}
