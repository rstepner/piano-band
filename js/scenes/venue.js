// Arriving at a new venue, 7 seconds. The view pulls back until the whole road is in sight, with the hall at its end.
// The van drives one stop on, that place grows over everything, and its stage lights up.

import {HALL, VENUE} from '../content/venues.js';
import {byId} from '../content/pieces.js';
import {LEFT_TO_RIGHT, MEMBERS, SINGER, drawn} from '../draw/people.js';
import {RAYS, SAND, SUN, amps, placePic, who} from '../draw/art.js';
import {hall, hallLine, soloist, stand} from '../draw/hall.js';
import {van} from '../draw/signs.js';
import {
  FADE_IN,
  FADE_OUT,
  beam,
  colours,
  floor,
  lamp,
  picture,
  room,
  sing,
  stagePicture,
  strike,
  wash,
  you,
} from './set.js';
import {chord, note, sweep, switchOn, wheels} from './sounds.js';

const IVORY = '#fff6ea',
  SIZE = 1.25; // of the pictures on the road

// The whole road as a map. s counts the stops: 0 is the garage, and the last one is the hall.
// Spread in width it runs along like the road on home. On a screen that is not wide it winds up to the hall.
function map(up) {
  const n = HALL,
    f = up
      ? s => [130 * Math.cos(Math.PI * s), -92 * s] // from bend to bend
      : s => [s * 170, 26 * Math.sin(s * 1.93 - 0.6)];
  return {
    f,
    // what has to be in sight: x, y, width, height
    view: up ? [-215, -92 * n - 210, 430, 92 * n + 275] : [-110, -165, n * 170 + 235, 270],
    line(a, b) {
      let d = '';
      for (let s = a; s <= b + 1e-6; s += 0.05)
        d += `${d ? 'L' : 'M'}${f(s)
          .map(x => x.toFixed(1))
          .join(' ')}`;
      return d;
    },
  };
}

// far past both ends of the road: waves h high round y
const hills = (y, h, colour) =>
  `<path d="M-6000 ${y}${'q300-' + h + ' 600 0t600 0'}${'t600 0t600 0'.repeat(9)}V6000H-6000z" fill="${colour}"/>`;

// the band in the windows of the van: a head for everybody who is in
const crew = band =>
  drawn(band, LEFT_TO_RIGHT)
    .map((i, k, all) => {
      const [x, y] = MEMBERS[i].head,
        apart = 126 / all.length, // from window to window
        w = apart - 5;
      return `<g transform="translate(${-76 + k * apart} -76)"><rect width="${w}" height="36" rx="7" fill="${IVORY}"/>${band.includes(i) ? `<clipPath id="vw${i}"><rect width="${w}" height="36" rx="7"/></clipPath><g clip-path="url(#vw${i})"><g transform="translate(${(w - 37) / 2}) scale(.660) translate(${-x} ${-y})">${MEMBERS[i].art}</g></g>` : ''}</g>`;
    })
    .join('');

// everybody as a shadow, and in the light
const shadowed = (i, band) =>
  `<g class="v-unlit${i}" opacity="0" style="--sil:var(--fl)">${who(i, false)}</g><g class="v-lit${i}">${who(i, band.includes(i))}</g>`;
// The concert hall: the seats of the orchestra are still empty of light, and your keyboard is its grand piano.
function hallStage(tall, band, lights) {
  const {band: at, you: seat} = hallLine(!tall);
  return picture(
    tall ? '88 -210 632 600' : '-36 -72 880 386',
    `<g ${colours(HALL)}>${hall([], seat)}<g class="v-night" opacity="0">${wash('var(--ps)')}</g>` +
      lights.map((i, k) => `<g class="v-light${k}">${beam(at[i][0], at[i][1], 48, 0.2)}</g>`).join('') +
      drawn(band)
        .map(i => stand(at[i], MEMBERS[i].x, shadowed(i, band)))
        .join('') +
      `${soloist(seat, you(0, 254, 'v-you'))}</g>`,
    tall ? 'xMidYMid' : 'xMidYMax',
  );
}

export function venue(tall, {to, band}) {
  const from = to - 1,
    {f, view, line} = map(tall),
    yours = tall ? [38, 395] : [-146, 254],
    lights = drawn(band, LEFT_TO_RIGHT), // who stands in each
    five = band.includes(SINGER),
    way = `<path d="${line(from, to)}" pathLength="1" stroke-dasharray="1 2" stroke="${VENUE[from].hue}" class="v-new"/>`;
  const stop = (s, art, cls = '', size = SIZE) => {
    const [x, y] = f(s);
    return `<g transform="translate(${x.toFixed(1)} ${(y - 46 * size).toFixed(1)})"><g class="${cls}"><g transform="scale(${size})">${art}</g></g></g>`;
  };
  // what is behind you is done, what is ahead is not
  const place = v =>
    placePic(
      v,
      VENUE[v].ids.map(() => v < to),
      v < to,
    );
  const put = (v, cls) => (v < HALL ? stop(v, place(v), cls) : stop(v + 0.12, place(v), cls, 1.7)); // the hall is the large one
  const html =
    `<div class="v-sky">${picture(
      view.join(' '),
      `<g class="v-map">${hills(-50, 60, '#ffe7a8')}${hills(75, 45, '#ffdf94')}` +
        `<g fill="none" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="${line(0, HALL + 0.12)}" stroke="${SAND}"/>` +
        VENUE.slice(0, from)
          .map((p, v) => `<path d="${line(v, v + 1)}" stroke="${p.hue}"/>`)
          .reverse()
          .join('') +
        `${way}</g>` +
        [...VENUE.keys()]
          .reverse()
          .map(v => put(v, v === HALL ? 'v-hall' : ''))
          .join('') +
        `<g class="v-van"><g transform="scale(${tall ? 0.6 : 0.62})">${van(crew(band))}</g></g></g>`,
    )}</div>` +
    `<div class="v-stage">${
      to === HALL
        ? hallStage(tall, band, lights)
        : stagePicture(
            tall,
            `<g ${colours(to)}>${wash()}<g class="rays v-rays">${RAYS}</g>${SUN}${floor()}${tall ? '' : amps(five ? [-67, 490] : [-67.2, 405.2])}<g class="v-night" opacity="0">${wash('var(--ps)')}</g>` +
              lights.map((i, k) => `<g class="v-light${k}">${beam(MEMBERS[i].x, 255, 66, 0.2)}</g>`).join('') +
              (tall ? `<g class="v-lamp">${lamp(...yours)}</g>` : '') +
              drawn(band)
                .map(i => shadowed(i, band))
                .join('') +
              `${you(...yours, 'v-you')}</g>`,
            {more: room(band)},
          )
    }</div>` +
    // the picture of the place once more, over the stage it turns into
    `<div class="v-front">${picture(view.join(' '), put(to, 'v-grow'))}<div class="v-fill" style="background:${VENUE[to].hue}"></div></div>`;

  return {
    html,
    length: 7000,
    last: 5000,
    act({all, move, cue}) {
      // near the old place first, then the whole way
      const near = f(from + 0.4),
        k = 2.3,
        [cx, cy] = [view[0] + view[2] / 2, view[1] + view[3] / 2];
      move('.v-map', 0, 1100, [
        {transform: `translate(${cx - k * near[0]}px,${cy - k * (near[1] - 45)}px) scale(${k})`},
        {transform: 'none'},
      ]);
      cue(note(72, 0.16), 1050);
      cue(note(79, 0.16), 1200);
      move('.v-hall', 1000, 500, [{transform: 'none'}, {transform: 'scale(1.25)'}, {transform: 'none'}]);

      // the van leans with the road, and the road behind it takes the colour of the place it leaves
      const steps = 40,
        drive = Array.from({length: steps + 1}, (_, i) => {
          const s = from + i / steps,
            [x, y] = f(s),
            [x1, y1] = f(s + 0.01),
            left = x1 < x - 0.01 || (tall && from % 2 === 0),
            lean = (Math.atan2(y1 - y, Math.abs(x1 - x)) * 180) / Math.PI,
            tilt = Math.max(-14, Math.min(14, lean)) * (left ? -1 : 1);
          return {
            transform: `translate(${x.toFixed(1)}px,${(y + 5).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg) scaleX(${left ? -1 : 1})`,
          };
        });
      move('.v-van', 1400, 1500, drive, {fill: 'both'});
      move('.wheel', 1400, 1500, [{transform: 'none'}, {transform: 'rotate(720deg)'}]);
      move('.v-new', 1400, 1500, [{strokeDashoffset: 1}, {strokeDashoffset: 0}]);
      for (let i = 0; i < 6; i++) cue(wheels, 1400 + i * 250);

      // the picture grows until its colour is all there is, and that colour clears to the new stage, still dark
      cue(sweep, 3000);
      const pic = all('.v-grow')[0].getBoundingClientRect(),
        far = Math.max(innerWidth, innerHeight) / Math.min(pic.width, pic.height);
      move('.v-stage', 0, 3850, [{visibility: 'hidden'}, {visibility: 'hidden'}]);
      move(
        '.v-front',
        3000,
        1500,
        [{opacity: 1}, {opacity: 1, offset: 0.6}, {opacity: 0}].map(f => ({...f, visibility: 'visible'})),
        {
          easing: 'linear',
          fill: 'none',
        },
      );
      move('.v-grow', 3000, 850, [{transform: 'none'}, {transform: `scale(${(far * 1.6).toFixed(1)})`}], {
        easing: 'cubic-bezier(.6,0,.9,.5)',
        fill: 'both',
      });
      move('.v-fill', 3660, 180, FADE_IN, {fill: 'both'});

      // the lights come on from left to right, and it gets lighter each time
      const on = lights.map((_, k) => 5100 + (800 * k) / (lights.length - 1));
      on.forEach((t, i) => {
        cue(switchOn, t);
        move('.v-light' + i, t, 120, FADE_IN);
        const who = lights[i];
        move('.v-unlit' + who, 0, t, [{opacity: 1}, {opacity: 1}]);
        move('.v-lit' + who, 0, t, [{opacity: 0}, {opacity: 0}]);
      });
      move(
        '.v-night',
        0,
        6000,
        [[0.75, 0]]
          .concat(
            on.flatMap((t, k) => [
              [0.75 * (1 - k / on.length), t],
              [0.75 * (1 - (k + 1) / on.length), t + 60],
            ]),
            [[0, 6000]],
          )
          .map(([opacity, t]) => ({opacity, offset: t / 6000})),
        {easing: 'linear'},
      );
      move('.v-lamp', 6050, 200, FADE_IN);
      move(
        '.v-you',
        6050,
        450,
        [
          {opacity: 0, transform: 'translateY(-70px)'},
          {opacity: 1, transform: 'none', offset: 0.6},
          {opacity: 1, transform: 'translateY(-7px)', offset: 0.8},
          {opacity: 1, transform: 'none'},
        ],
        {easing: 'ease-in'},
      );
      cue(chord(byId(VENUE[to].gig[0]).h[0], band), 6500);
      strike(move, 6480);
      if (five) sing(move, '.v-lit' + SINGER, 6500, 480);
      move('.v-rays', 6450, 350, FADE_IN);
      band.forEach(i =>
        move(
          `.v-lit${i} .b-body`,
          6500,
          300,
          [{transform: 'none'}, {transform: 'translateY(-6px)'}, {transform: 'none'}],
          {fill: 'none'},
        ),
      );
    },
  };
}
