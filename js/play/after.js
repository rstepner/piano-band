// What a scale is for: after its last round you read a few bars of a real tune in the same key, once, with the band.
// It is a run of its own, but it belongs to the scale: the result that follows is the one of the scale (finishLaps() in finish.js), and no slip in the tune counts against it.

import {save, store} from '../state.js';
import {MAJOR, MINOR, inKey} from '../content/aftertune.js';

const EASY = 4, // the first ones of each list
  ALL = 3, // from this level of the key on you get the harder ones too
  FULL = 5, // and from this one on they go at full speed
  PACE = 0.75; // before that, this share of it

// The next tune for scale s, whose key is at that level. Major and minor each go through their own list, so it is another one each time, whatever the key.
export function nextTune(s, level) {
  const minor = s.of.endsWith('m'),
    list = (minor ? MINOR : MAJOR).slice(0, level < ALL ? EASY : undefined),
    had = (save.after ||= {}),
    mode = minor ? 'minor' : 'major',
    n = had[mode] || 0;
  had[mode] = n + 1;
  store();
  return inKey(list[n % list.length], s, level < FULL ? PACE : 1);
}
