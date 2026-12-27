// The places on the road, each with its gig, and the lessons you rehearse for it. Crowds are saved by place, so add at the end.
// The last one is the concert hall of the dream. It has no lessons, only the last concert and the finale after it (play/finale.js).

// a venue: its name, the lessons that are its set (ids), how many people fit in (cap), and the tunes of its gig.
// gig: three tunes that suit the place and what you can play by then. You choose one or two of them (screens/setlist.js), and the first ones are chosen until you do. In the hall you play the first two, then your own song.
// kind: what kind of evening it is, as in the life of a pianist: EVENT says what you play then. own: your own song is part of it, in this style (own.js).
// Its picture and where everybody stands are in draw/places.js. gigName: what its gig is called when that is not "(name) gig".
export const VENUE = [
  {name: 'Garage', ids: ['L1', 'L2', 'L3'], cap: 12, gig: ['L1b', 'L2b', 'star']},
  {
    name: 'Open mic',
    ids: ['L4', 'L5', 'L6'],
    cap: 60,
    kind: 'duet',
    gig: ['sg1', 'sg2', 'sg3'],
    gigName: 'Night with a soloist',
  },
  {
    name: 'Local bar tour',
    ids: ['L7', 'L8', 'L9', 'L10', 'L11', 'L12', 'L13'],
    cap: 200,
    kind: 'audition',
    gig: ['L7b', 'L8c', 'king'],
    gigName: 'Bar tour audition',
  },
  {
    name: 'Studio',
    ids: ['L14', 'L15', 'L16', 'L17', 'L18', 'L19'],
    cap: 8, // a recording: only a few people, behind the glass
    kind: 'takes',
    gig: ['L15c', 'L16b', 'L19b'],
    gigName: 'Record deal',
  },
  {
    name: 'Send-off',
    ids: ['L20', 'L21', 'L22'],
    cap: 1000,
    kind: 'own',
    own: 'own',
    gig: ['L20b', 'L22b', 'L21b'],
    gigName: 'World tour send-off',
  },
  // the world tour: one city for each style
  {
    name: 'Jazz city',
    ids: ['L23', 'L24', 'L25'],
    cap: 1500,
    kind: 'own',
    own: 'own-jazz',
    gig: ['L22b', 'L25b', 'L24b'],
    gigName: 'Jazz gig',
  },
  {
    name: 'Pop city',
    ids: ['L26', 'L27', 'L28', 'L29'],
    cap: 8000,
    kind: 'own',
    own: 'own-pop',
    gig: ['L27b', 'L29b', 'L26b'],
    gigName: 'Pop gig',
  },
  {
    name: 'Classical city',
    ids: ['L30', 'L31', 'L32', 'L33'],
    cap: 2500,
    kind: 'own',
    own: 'own-classical',
    gig: ['L30b', 'L32b', 'L31b'],
    gigName: 'Classical gig',
  },
  {
    name: 'Concert hall',
    ids: [],
    cap: 3000,
    kind: 'own',
    own: 'own-hall',
    gig: ['L22b', 'L32b', 'L16b'],
    gigName: 'Concert hall',
  },
];
// The kinds of evening. set: how many of the three tunes you choose. what: the line that says what happens.
export const EVENT = {
  gig: {set: 2, what: 'Your first gig, for friends. Pick two tunes.'},
  duet: {set: 2, what: 'The soloist has the tune, you play the chords. Pick two.'},
  audition: {set: 1, what: 'A scale, your piece, then a line you have never seen.'},
  takes: {set: 1, what: 'You get three takes. The best one goes on the record.'},
  own: {set: 1, what: 'Pick a tune for this place. Your own song comes last.'},
};
export const eventOf = v => EVENT[VENUE[v].kind || 'gig'];
export const ROOM = 0; // you rehearse in the garage, wherever the road has come to
export const HALL = VENUE.findIndex(v => !v.ids.length);
// what its gig is called
export const gigNameOf = v => VENUE[v].gigName || `${VENUE[v].name} gig`;
export const venueOf = id =>
  Math.max(
    0,
    VENUE.findIndex(v => v.ids.includes(id)),
  );
// Where the bookings are (play/bookings.js). A tune names the ones it suits, in places.
export const BOOKED = {
  books: 'Book store',
  party: 'Party',
  wedding: 'Wedding',
  lobby: 'Hotel lobby',
  mall: 'Mall',
};
