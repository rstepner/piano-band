// What you have earned for good: stars, and how far the road is open.

import {save, store, today} from '../state.js';
import {LESSONS} from '../content/lessons.js';
import {VENUE, venueOf} from '../content/venues.js';

// The most stars of one run. id: a step of a lesson, as 'L1.2', or the gig of a venue, as 'gig0'.
export const starsOf = id => save.star[id] || 0;
export function earn(id, n) {
  if (n > starsOf(id)) save.star[id] = n;
  store();
}

// The band moves on to the next venue with two stars at the gig. Lessons hold nobody back.
// save.open: the last venue that is open. It goes past the end after the last gig, so a venue added later is open at once.
export const PASS = 2;
export const gigPassed = v => starsOf('gig' + v) >= PASS;
export const isOpen = v => v <= save.open;
export const lastOpen = () => Math.min(save.open, VENUE.length - 1);
export const openTo = v => {
  save.open = Math.max(save.open, v);
};

// The day each tune and scale was last played to its end. '' when that was before the days were kept.
export const lastDay = id => save.last?.[id] || '';
export const playedToday = id => {
  (save.last ||= {})[id] = today();
};
export const longestAgo = ps => ps.reduce((a, b) => (a && lastDay(a.id) <= lastDay(b.id) ? a : b), null);

// Progress from before there were stars: every venue you had come to stays open, and the gigs you played there are passed.
if (!save.star) {
  save.star = {};
  save.open = 0;
  for (const l of LESSONS)
    if (save.done[l.id] || save.pd[l.id] || save.piece === l.id || save.aud?.play === l.id) openTo(venueOf(l.id));
  for (const v of Object.keys(save.gig)) {
    openTo(+v + 1);
    save.star['gig' + v] = PASS;
  }
}
