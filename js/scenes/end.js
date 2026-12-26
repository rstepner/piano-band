// The end of the story, 8.5 seconds, right after the last note of the finale. The orchestra closes the tune with your band,
// the audience gets up and claps, gold falls from above, and the name of the band lights up over the hall: the only words in the picture.

import {BACK_TO_FRONT, MEMBERS, SINGER} from '../draw/people.js';
import {who} from '../draw/art.js';
import {hall, hallLine, soloist, stand} from '../draw/hall.js';
import {FADE_IN, HOP, picture, sing, strike, you} from './set.js';
import {chord, claps, full, violin} from './sounds.js';
import {listener} from './wake.js';

const GOLD = '#ffd05a',
  GROUPS = [0, 1, 2, 3],
  BEAT = 500,
  LAST = 2800; // when the last chord falls

// The audience from behind: rows of [y, size, shift, colour], the far one first. Upright there is room for more rows, nearer and larger.
const ROWS = {
  wide: [
    [306, 1, 0, '#6f1a29'],
    [336, 1, 29, '#1f060b'],
  ],
  tall: [
    [446, 1, 0, '#8a2233'],
    [482, 1.15, 29, '#6f1a29'],
    [540, 1.5, 10, '#4d101c'],
    [625, 2, 0, '#1f060b'],
  ],
};
const audience = rows =>
  rows
    .map(
      ([y, size, shift, colour], row) =>
        `<g class="e-row${row}">${Array.from({length: 41}, (_, i) => `<g transform="translate(${404 + (i - 20) * 58 * size + shift} ${y}) scale(${size})">${listener(0, (i % 3) * 4, colour)}</g>`).join('')}</g>`,
    )
    .join('');

// Gold paper in the air: [x, y, turn], the same every time. It keeps off the name.
const paper = (left, top, width, height) =>
  Array.from({length: 34}, (_, i) => {
    const x = left + ((i * 0.381966) % 1) * width,
      y = top + ((i * 0.7548) % 1) * height;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="e-gold"><rect x="-4" y="-2.500" width="${i % 3 ? 8 : 5}" height="5" transform="rotate(${(i * 47) % 180})" fill="${[GOLD, '#fff6ea', '#f2577f'][i % 3]}"/></g></g>`;
  }).join('');

export function end(tall, {band, name}) {
  const {band: at, you: seat} = hallLine(!tall),
    rows = ROWS[tall ? 'tall' : 'wide'],
    view = tall ? [88, -92, 632, 600] : [-36, -72, 880, 386],
    title = tall ? [-28, 540] : [4, 620]; // of the name: the line it stands on, and how wide it may be

  const html = picture(
    view.join(' '),
    `${hall(GROUPS, seat)}` +
      BACK_TO_FRONT.filter(i => band.includes(i))
        .map(i => stand(at[i], MEMBERS[i].x, `<g class="e-m${i}">${who(i, true, true)}</g>`))
        .join('') +
      soloist(seat, you(0, 254)) +
      paper(tall ? 90 : -36, 20, tall ? 628 : 880, 200) +
      `<g transform="translate(404 ${title[0]})"><g class="e-name"><text text-anchor="middle" font-size="50" fill="${GOLD}"></text></g></g>` +
      `<g class="e-crowd">${audience(rows)}</g>`,
  );

  return {
    html,
    length: 8500,
    last: LAST,
    // the player typed the name: it is set as text, never as markup, and made smaller until it fits
    ready(box) {
      const text = box.querySelector('.e-name text');
      text.textContent = name;
      text.setAttribute('font-size', 50 * Math.min(1, title[1] / (text.getComputedTextLength() || 1)));
    },
    act({all, move, cue}) {
      // Your last note still sounds. The violins take the tune down to its last note, over all four groups.
      cue(chord('D', band), 0);
      cue(full('D', 1), 0);
      [
        ['D', 81],
        ['G', 79],
        ['D', 78],
        ['A', 76],
      ].forEach(([ch, m], k) => {
        const t = LAST + (k - 4) * BEAT;
        cue(full(ch, 0.5), t);
        cue(violin(m, 0.48), t);
        all('.gr').forEach((el, i) => i === k && move(el, t, BEAT, HOP, {fill: 'none'}));
        band.forEach(i => move(`.e-m${i} .b-body`, t, BEAT, HOP, {fill: 'none'}));
      });
      cue(chord('D', band), LAST);
      cue(full('D', 2.4), LAST);
      [74, 78, 81, 86].forEach(m => cue(violin(m, 2.4), LAST));
      strike(move, 0);
      strike(move, LAST, 'LR', 900);
      if (band.includes(SINGER)) sing(move, `.e-m${SINGER}`, LAST, 1000);
      move('.gr', LAST, 600, HOP, {fill: 'none'});
      band.forEach(i => move(`.e-m${i} .b-body`, LAST, 600, HOP, {fill: 'none'}));
      // until then the drummer plays
      move('.b-armL, .b-armR', 0, LAST, [{transform: 'none'}, {transform: 'none'}]);

      all('.e-gold').forEach((el, i) =>
        move(
          el,
          LAST + 200 + (i % 9) * 180,
          2600,
          [{transform: 'translateY(-560px) rotate(300deg)'}, {transform: 'none'}],
          {
            easing: 'cubic-bezier(.2,.6,.4,1)',
          },
        ),
      );
      // the audience gets up, the near row first, and claps to the end
      rows.forEach((_, row) =>
        move(
          '.e-row' + row,
          3700 + (rows.length - 1 - row) * 200,
          500,
          [{transform: `translateY(${tall ? 420 : 110}px)`}, {transform: 'none'}],
          {easing: 'ease-out'},
        ),
      );
      for (let k = 0; k < 9; k++) cue(claps, 3700 + k * 500);
      for (const s of [1, -1])
        move(
          `.w-hand${s}`,
          3900,
          230,
          [16, -4, 16].map(d => ({transform: `rotate(${d * s}deg)`})),
          {iterations: 20, fill: 'none'},
        );
      move('.e-name', 5400, 250, FADE_IN);
      move(
        '.e-name',
        5400,
        700,
        [{transform: 'scale(.6)'}, {transform: 'scale(1.08)', offset: 0.6}, {transform: 'none'}],
        {
          fill: 'none',
        },
      );
    },
  };
}
