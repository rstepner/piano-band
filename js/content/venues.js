// The places on the road, each with its lessons and its gig. Crowds are saved by place, so add at the end.

// a venue: its name, its lessons (ids), how many people fit in (cap), the tunes of its gig, and its colour on the road and on the stage (hue).
// Its stage colours are in style.css (data-place), its picture in PLACE (draw/art.js). gigName: what its gig is called when that is not "(name) gig".
export const VENUE = [
  {name: 'Garage', ids: ['L1', 'L2', 'L3'], cap: 12, gig: ['L1b', 'L2b'], hue: '#f0613f'},
  {name: 'Open mic', ids: ['L4', 'L5', 'L6'], cap: 60, gig: ['L4b', 'L6b'], hue: '#1f8f86'},
  {
    name: 'Local bar tour',
    ids: ['L7', 'L8', 'L9', 'L10', 'L11', 'L12', 'L13'],
    cap: 200,
    gig: ['L7b', 'L8c'],
    hue: '#27409a',
  },
  {
    name: 'Studio',
    ids: ['L14', 'L15', 'L16', 'L17', 'L18', 'L19'],
    cap: 8, // a recording: only a few people, behind the glass
    gig: ['L15c', 'L16b'],
    hue: '#4a5063',
    gigName: 'Record deal',
  },
  {
    name: 'Rehearsals',
    ids: ['L20', 'L21', 'L22'],
    cap: 1000,
    gig: ['L20b', 'L22b'],
    hue: '#4aa3df',
    gigName: 'World tour send-off',
  },
];
export const venueOf = id =>
  Math.max(
    0,
    VENUE.findIndex(v => v.ids.includes(id)),
  );
