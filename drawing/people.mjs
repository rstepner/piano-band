// One person by itself, floor at y 184 and their place at x 150. node people.mjs <who> <pose> [look] <file.svg>
// who: you, drums, bass, guitar, the soloist with one of four instruments (flute, violin, cello, sax), or a thing that stands where nobody is yet: amp, amp2, stand, chair. pose: up, hall (you at the grand piano), gala (you in the dream), or -
// look: a set of clothes (sun, night, show), or for you a piano (blue, white, gold)
import fs from 'node:fs';
import {picture} from './lib.mjs';
import {C, kit} from './kit.mjs';
import {hallKit} from './hall.mjs';
import {band} from './band.mjs';

const [who, pose, ...more] = process.argv.slice(2),
  out = more.pop(),
  piano = ['blue', 'white', 'gold'].includes(more[0]) ? more[0] : '',
  wear = piano ? '' : more[0];
const pic = picture(300, 220),
  K = hallKit(pic, kit(pic)),
  B = band(pic, K),
  size = {bass: 1.05, guitar: 0.97}[who] || 1,
  grand = pose === 'hall' || pose === 'gala';
const draw = {
  you: () => B.you('you', {face: 1, hall: grand, grand, gala: pose === 'gala', wear, piano}),
  drums: () => B.drummer('drums', {pose, look: [-1, 0], wear}),
  bass: () => B.bassist('bass', {look: [1, 0], wear}),
  guitar: () => B.guitarist('guitar', {look: [1, 0], wear}),
  ...Object.fromEntries(
    ['flute', 'violin', 'cello', 'sax'].map(plays => [
      plays,
      () => B.soloist(plays, {plays, look: [plays === 'flute' || plays === 'sax' ? -1 : 1, 0], wear}),
    ]),
  ),
};
const thing = {
  amp: () => K.amp(150, 184, 34, 36, C.DARK),
  amp2: () => K.amp(150, 184, 30, 30, C.DARK),
  stand: () => K.musicStand(150, 184, 56),
  chair: () => K.chair(150, 184, C.DARK, 0.95),
};
if (draw[who]) pic.at(150, 20 + 164 * (1 - size), draw[who], size);
else pic.G(`id="${who}"`, thing[who]);
fs.writeFileSync(out, pic.svg());
