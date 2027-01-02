// The picture is painted in layers, from the far ones to the near ones. To add one, make a file with draw(s, dt) and put it where it belongs in the list.
// s: the run, or anything with the few fields that the layers look at: p (the beat you are at) is all that the road and the houses need. d: the road under you, where it is not the same as p (rush() in js/chase/moves.js). A layer draws nothing when its field is missing.
// dt: seconds since the picture before.

import {calm} from '../../state.js';
import {bits} from './bits.js';
import {boost} from './boost.js';
import {board} from './far.js';
import {houses} from './houses.js';
import {pulse} from './pulse.js';
import {rider} from './rider.js';
import {road} from './road.js';
import {rush} from './rush.js';
import {fetchAll, missing} from './sprites.js';
import {ahead, dark, gone} from './things.js';
import {van} from './van.js';
import {c} from './view.js';

export const LAYERS = [
  road,
  pulse,
  houses,
  board,
  rush,
  ahead,
  // beside the rider
  rider,
  // nearer than the rider
  gone,
  van,
  bits,
  boost,
  // over all of it
  dark, // in a tunnel
];
// another game gives its own list
export function paint(s, dt = 0, layers = LAYERS) {
  // a page that is painted once is painted again when all its pictures are there
  if (missing()) fetchAll(() => paint(s, 0, layers));
  c.save();
  if (s.shake && !calm) c.translate((Math.random() - 0.5) * 22 * s.shake, (Math.random() - 0.5) * 22 * s.shake);
  for (const draw of layers) draw(s, dt);
  c.restore();
}
