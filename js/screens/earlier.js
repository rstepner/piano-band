// After the first dream: the earlier places to begin at, for who finds the one it found too hard. The button on the card of the road leads here (scenes/placed.js).

import {to} from '../state.js';
import {LESSONS, nick} from '../content/lessons.js';
import {lessonAt, startAt} from '../play/dream.js';
import {placesTo} from '../play/placing.js';
import {listOf} from './needs.js';

// found: the one of PLACES that the dream found. It is the last row, and the yellow one.
to.earlier = function (found) {
  const places = placesTo(found);
  listOf(
    'Where do you want to start?',
    places.map(place => {
      const l = lessonAt(place);
      return {
        text: `Lesson ${LESSONS.indexOf(l) + 1}: ${nick(l)}`,
        far: place === found ? 'from your test' : '',
        go: () => startAt(place),
      };
    }),
    places.length - 1,
    'places',
  );
};
