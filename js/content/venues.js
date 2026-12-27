// The places on the road, each with its lessons and its gig. Crowds are saved by place, so add at the end.
// The last one is the concert hall of the dream. It has no lessons, only the last concert and the finale after it (play/finale.js).

// a venue: its name, its lessons (ids), how many people fit in (cap), the tunes of its gig, and its colour on the road and on the stage (hue).
// gig: three tunes that suit the place and what you can play by then. You choose two of them (screens/setlist.js), and the first two are chosen until you do. In the hall you play all three.
// Its stage colours are in style.css (data-place), its picture in PLACE (draw/art.js). gigName: what its gig is called when that is not "(name) gig".
export const VENUE = [
  {name: 'Garage', ids: ['L1', 'L2', 'L3'], cap: 12, gig: ['L1b', 'L2b', 'star'], hue: '#f0613f'},
  {name: 'Open mic', ids: ['L4', 'L5', 'L6'], cap: 60, gig: ['L4b', 'L6b', 'L3b'], hue: '#1f8f86'},
  {
    name: 'Local bar tour',
    ids: ['L7', 'L8', 'L9', 'L10', 'L11', 'L12', 'L13'],
    cap: 200,
    gig: ['L7b', 'L8c', 'king'],
    hue: '#27409a',
  },
  {
    name: 'Studio',
    ids: ['L14', 'L15', 'L16', 'L17', 'L18', 'L19'],
    cap: 8, // a recording: only a few people, behind the glass
    gig: ['L15c', 'L16b', 'L19b'],
    hue: '#4a5063',
    gigName: 'Record deal',
  },
  {
    name: 'Rehearsals',
    ids: ['L20', 'L21', 'L22'],
    cap: 1000,
    gig: ['L20b', 'L22b', 'L21b'],
    hue: '#4aa3df',
    gigName: 'World tour send-off',
  },
  // the world tour: one city for each style
  {
    name: 'Jazz city',
    ids: ['L23', 'L24', 'L25'],
    cap: 1500,
    gig: ['L22b', 'L25b', 'L24b'],
    hue: '#2c3e9e',
    gigName: 'Jazz gig',
  },
  {
    name: 'Pop city',
    ids: ['L26', 'L27', 'L28', 'L29'],
    cap: 8000,
    gig: ['L27b', 'L29b', 'L26b'],
    hue: '#3b97dd',
    gigName: 'Pop gig',
  },
  {
    name: 'Classical city',
    ids: ['L30', 'L31', 'L32', 'L33'],
    cap: 2500,
    gig: ['L30b', 'L32b', 'L31b'],
    hue: '#8a2233',
    gigName: 'Classical gig',
  },
  {
    name: 'Concert hall',
    ids: [],
    cap: 3000,
    gig: ['L22b', 'L32b', 'L16b'],
    hue: '#c4861d',
    gigName: 'Concert hall',
  },
];
export const HALL = VENUE.findIndex(v => !v.ids.length);
export const venueOf = id =>
  Math.max(
    0,
    VENUE.findIndex(v => v.ids.includes(id)),
  );
