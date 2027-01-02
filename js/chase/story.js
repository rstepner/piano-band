// The story of the chase, in a few words: you ride to the gig of the place your career has come to, and the van behind you is another band after the same booking.
// The sign at the end of the street has the name of that place (picture/far.js).

import {VENUE, gigNameOf} from '../content/venues.js';
import {lastOpen} from '../play/progress.js';

export const placeName = () => VENUE[lastOpen()].name;
export const story = () =>
  `The route of the day, to your next gig: ${gigNameOf(lastOpen())}. The van is another band after the same booking. You have one try.`;
// how it ended. why: 'time', 'caught' or 'left'. won: a free run has come to the next town
export const ending = ({why, won}) =>
  ({
    time: () => (won ? 'You were there first.' : `${placeName()}: you were there first.`),
    left: () => 'You turned off the road.',
  })[why]?.() ?? 'The other band got you.';
