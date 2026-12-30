// The obstacle ahead, and the one you just passed: each kind draws itself (kinds/). In a rush they come at you faster than the beat, so where they are is far() in ../moves.js.

import {far} from '../moves.js';
import {tunnel} from './tunnel.js';

// The run as an obstacle sees it: the beat at which it would be so far ahead
const seen = (it, s) => ({...s, p: it.beat - far(s, it)});
const draw = (it, s) => it?.kind.draw(it, far(s, it), seen(it, s));
export const ahead = s => draw(s.it, s);
export const gone = s => s.gone && far(s, s.gone) > -0.6 && draw(s.gone, s);
// the dark of a tunnel lies over all, and moves with it
export const dark = (s, dt) => s.it && tunnel(seen(s.it, s), dt);
