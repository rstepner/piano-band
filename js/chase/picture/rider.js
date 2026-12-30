// You on the bicycle, from behind, with an amp on your back.
// drawRider() can put one anywhere, a second one too. x: lanes from the middle, z: beats ahead. p: the beat, for the feet. lane: where it steers to, 0 to 2. hat: with a helmet.
// jump, hurt: from 1 to 0. fell: seconds since the fall.

import {c, CREAM, PINK, PLUM, box, disc, poly, stand} from './view.js';

export function drawRider({x, z = 0, p = 0, lane = x + 1, jump = 0, hurt = 0, hat = true, fell = 0}) {
  const lean = Math.max(-0.5, Math.min(0.5, (lane - 1 - x) * 0.55)),
    air = Math.sin(Math.PI * jump) * 90,
    tumble = Math.min(1, fell / 0.5);
  stand(x, z, 0.44, () => {
    c.fillStyle = 'rgb(53 16 46 / .3)';
    c.beginPath();
    c.ellipse(0, 2, 34, 7, 0, 0, 7);
    c.fill();
    c.translate(0, -air - Math.sin(Math.PI * tumble) * 60);
    c.rotate(lean + tumble * 1.6 + Math.sin(hurt * 12) * 0.15 * hurt);
    const pedal = Math.sin(p * Math.PI) * 7;
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(0, -4);
    c.lineTo(0, -38);
    c.stroke(); // the wheel from behind
    c.lineWidth = 15;
    for (const s of [-1, 1]) {
      c.strokeStyle = '#2f6fb0';
      c.beginPath();
      c.moveTo(s * 9, -62);
      c.lineTo(s * 17, -36 + s * pedal);
      c.lineTo(s * 13, -14 + s * pedal);
      c.stroke();
    }
    c.strokeStyle = PLUM;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-44, -78);
    c.lineTo(44, -78);
    c.stroke();
    c.strokeStyle = '#b9784f';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(-18, -100);
    c.lineTo(-38, -80);
    c.moveTo(18, -100);
    c.lineTo(38, -80);
    c.stroke();
    poly([[-20, -58], [20, -58], [25, -106], [-25, -106]], CREAM, 4); // prettier-ignore
    box(-15, -96, 30, 28, '#4a2440');
    disc(0, -82, 9, '#e3d2c6');
    disc(0, -124, 17, hat ? PINK : '#3b2230');
  });
}
// when the van has caught you, it draws you on its bonnet (van.js)
export const rider = s => s.x !== undefined && s.fell === undefined && drawRider(s);
