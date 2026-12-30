// You on the bicycle, from behind, with an amp on your back. It is put together from parts, so that the legs can turn the pedals.
// drawRider() can put one anywhere, a second one too. x: lanes from the middle, z: beats ahead. p: the beat, for the feet. lane: where it steers to, 0 to 2. hat: with a helmet.
// jump, hurt: from 1 to 0. fell: seconds since the fall.

import {airAt, shadow, stamp} from './sprites.js';
import {c, stand} from './view.js';

const WIDE = 0.44, // lanes: 100 units of its drawing (drawing/chase.mjs)
  LANE = 100 / WIDE,
  HIGHEST = 8; // leg0 has its foot down, leg8 up
const foot = turn => Math.round((HIGHEST / 2) * (1 - Math.cos(turn)));

export function drawRider({x, z = 0, p = 0, lane = x + 1, jump = 0, hurt = 0, hat = true, fell = 0}) {
  const steer = Math.max(-0.5, Math.min(0.5, (lane - 1 - x) * 0.55)),
    air = Math.sin(Math.PI * jump) * 90,
    tumble = Math.min(1, fell / 0.5),
    turn = air > 4 ? Math.PI / 2 : p * Math.PI, // in the air the feet stand still
    sway = air > 4 ? 0 : Math.sin(turn),
    pale = airAt(z);
  shadow(x, z, 0.24 * (1 + air / 200));
  stand(x, z, WIDE, () => {
    const draw = name => stamp(name, 0, 0, LANE, pale);
    c.translate(0, -air - Math.sin(Math.PI * tumble) * 60);
    c.rotate(steer + tumble * 1.6 + Math.sin(hurt * 12) * 0.15 * hurt);
    draw(`leg${foot(turn)}`);
    c.save();
    c.scale(-1, 1);
    draw(`leg${foot(turn + Math.PI)}`);
    c.restore();
    draw('bike');
    // the weight goes from one foot to the other, and the back leans less than the bicycle
    c.translate(sway * 1.1, 0);
    about(0, -88, sway * 0.02 - steer * 0.22);
    draw('body');
    about(0, -134, -sway * 0.02 - steer * 0.3);
    draw(hat ? 'hat' : 'head');
  });
}
function about(x, y, turn) {
  c.translate(x, y);
  c.rotate(turn);
  c.translate(-x, -y);
}
// when the van has caught you, it draws you on its bonnet (van.js)
export const rider = s => s.x !== undefined && s.fell === undefined && drawRider(s);
