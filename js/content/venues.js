// The places on the road, each with its lessons and its gig. Crowds are saved by place, so add at the end.

// a set: pieces played one after another without a button press. A gig is two tunes; the dream is a longer set.
// a venue: its name, a line about it, its lessons, how many people fit in, the tunes of its gig, and what that gig is called when it is a special one
export const VENUE = [
  ['Garage', 'You alone, then a drummer', ['L1', 'L2', 'L3'], 12, ['L1b', 'L2b']],
  ['Open mic', 'Your first real crowd', ['L4', 'L5', 'L6'], 60, ['L4b', 'L6b']],
  ['Local bar tour', 'One bar for each key', ['L7', 'L8', 'L9', 'L10', 'L11', 'L12', 'L13'], 200, ['L7b', 'L8c']],
  // a recording: only a few people, behind the glass
  ['Studio', 'Get ready to record', ['L14', 'L15', 'L16', 'L17', 'L18', 'L19'], 8, ['L15c', 'L16b'], 'Record deal'],
  ['Rehearsals', 'Get ready for the world', ['L20', 'L21', 'L22'], 1000, ['L20b', 'L22b'], 'World tour send-off'],
];

// each venue has its colour, here and on the road, and the stage its look: the number of a palette in style.css (data-place).
// 4, the burgundy hall, is kept for the dream and the classical cities.
export const HUE = ['#f0613f', '#1f8f86', '#27409a', '#4a5063', '#4aa3df'];
export const LOOK = [0, 1, 2, 3, 5];
export const venueOf = id =>
  Math.max(
    0,
    VENUE.findIndex(v => v[2].includes(id)),
  );
