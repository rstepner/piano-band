// The scales you know, and which one is due.

import {save} from '../state.js';
import {SC, SC1} from '../content/scales.js';
import {longestAgo} from './progress.js';

// The id of the scale to warm up with today, or undefined when no scale is known yet.
// Known: played clean at least once, in one octave or two. Due: of those, the one played longest ago.
export const dueKey = () => longestAgo([...SC1, ...SC].filter(sc => save.best[sc.id]))?.id;
