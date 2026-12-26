// The places on the road, each with its lessons and its gig. Crowds are saved by place, so add at the end.

// a set: pieces played one after another without a button press. A gig is two tunes; the dream is a longer set.
export const VENUE = [
  ['Garage', 'You alone, then a drummer', ['L1', 'L2', 'L3'], 12, ['L1b', 'L2b']],
  ['Open mic', 'Your first real crowd', ['L4', 'L5', 'L6'], 60, ['L4b', 'L6b']],
  ['Local bar tour', 'One bar for each key', ['L7', 'L8', 'L9', 'L10', 'L11', 'L12', 'L13'], 200, ['L7b', 'L8c']],
];

// each venue has its colour, here and on the road
export const HUE = ['#f0613f', '#1f8f86', '#27409a', '#4a5063', '#4aa3df'];
export const venueOf = id =>
  Math.max(
    0,
    VENUE.findIndex(v => v[2].includes(id)),
  );
