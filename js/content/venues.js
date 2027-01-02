// The places on the road, each with its gig, and the lessons you rehearse for it. Crowds are saved by place, so add at the end.
// The last one is the concert hall of the dream. It has no lessons, only the last concert and the finale after it (play/finale.js).

import {lower} from '../util.js';

// a venue: its name, how many lessons are its set (lessons), taken in their order, how many people fit in (cap), and the tunes of its gig.
// topics: the one or two things its lessons are about, for its road. Keep a new lesson to them.
// gig: three tunes that suit the place and what you can play by then. From the open mic on each is for both hands, and each asks for what the place is about, so no choice goes round it. You choose one or two of them (screens/setlist.js), and the first ones are chosen until you do. In the hall you play the first two, then your own song.
// big: its big piece, by id, which grows beside the lessons in layers (layers.js). The gig waits for it.
// kind: what kind of evening it is, as in the life of a pianist: EVENT says what you play then. own: your own song is part of it, in this style (own.js).
// Its picture and where everybody stands are in draw/places.js. gigName: what its gig is called when that is not "(name) gig". proper: that is a proper name, so it keeps its capital inside a sentence.
export const VENUE = [
  {
    name: 'Garage',
    topics: 'Right hand on five keys; counting',
    lessons: 4,
    cap: 12,
    gig: ['odeEven', 'buns', 'bellsEven'],
  },
  {
    name: 'Open mic',
    topics: 'Both hands; three chords',
    lessons: 8,
    cap: 60,
    kind: 'duet',
    gig: ['sg1', 'sg2', 'sg3'],
    gigName: 'Night with a soloist',
  },
  {
    name: 'Local bar tour',
    topics: 'Scales; sharps and flats',
    lessons: 8,
    cap: 200,
    kind: 'audition',
    gig: ['L7b', 'L8c', 'nowell'],
    gigName: 'Bar tour finale',
  },
  {
    name: 'Studio',
    topics: 'Chord patterns; touch',
    lessons: 8,
    big: 'prelude',
    cap: 8, // a recording: only a few people, behind the glass
    kind: 'takes',
    gig: ['L18b', 'surprise', 'tell'],
    gigName: 'Record deal',
  },
  {
    name: 'Send-off',
    topics: 'Minor keys; the left hand moves',
    lessons: 8,
    cap: 1000,
    kind: 'own',
    own: 'own',
    gig: ['L31b', 'restYe', 'L30b'],
    gigName: 'World tour send-off',
  },
  // the world tour: one city for each style
  {
    name: 'New Orleans',
    topics: 'Off-beat rhythm; blues',
    lessons: 4,
    cap: 1500,
    kind: 'own',
    own: 'own-jazz',
    gig: ['rag', 'L25b', 'L24b'],
    gigName: 'Street parade',
  },
  {
    name: 'Seoul',
    topics: 'Songs over chords; the pedal',
    lessons: 8,
    cap: 8000,
    kind: 'own',
    own: 'own-pop',
    gig: ['L27b', 'L29b', 'L26b'],
    gigName: 'Debut stage',
  },
  {
    name: 'Vienna',
    topics: 'Fast runs; threes',
    lessons: 10,
    cap: 2500,
    kind: 'own',
    own: 'own-classical',
    gig: ['L20b', 'L33b', 'L15c'],
    gigName: 'Schubertiade',
    proper: true,
  },
  {
    name: 'Concert hall',
    cap: 3000,
    kind: 'last',
    own: 'own-hall',
    gig: ['L22b', 'L32b', 'L16b'],
    gigName: 'Last concert',
  },
];
let n = 0;
for (const v of VENUE) v.ids = Array.from({length: v.lessons || 0}, () => `L${++n}`);
// The kinds of evening. set: how many of the three tunes you choose. what: the line that says what happens.
const EVENT = {
  gig: {set: 2, what: 'Your first gig, for friends. Pick two tunes.'},
  duet: {set: 2, what: 'The soloist begins, and you play the chords. Then the tune is yours too. Pick two.'},
  audition: {
    set: 2,
    what: 'A full set. The scale opens it, and a guest brings a part for you to read. Pick two tunes.',
  },
  takes: {set: 1, what: 'You get three takes. The best one goes on the record.'},
  own: {set: 1, what: 'Pick a tune for this place. Your own song comes last.'},
  last: {set: 2, what: 'Two tunes you know, and then your own song. The orchestra is here.'},
};
export const eventOf = v => EVENT[VENUE[v].kind || 'gig'];
export const ROOM = 0; // you rehearse in the garage, wherever the road has come to
export const HALL = VENUE.findIndex(v => !v.ids.length);
// what its gig is called
export const gigNameOf = v => VENUE[v].gigName || `${VENUE[v].name} gig`;
// the same inside a sentence
export const gigInText = v => (VENUE[v].proper ? gigNameOf(v) : lower(gigNameOf(v)));
// the name of a place inside a sentence: 'the studio', and a city as it is
const TOUR = VENUE.findIndex(v => v.own === 'own-jazz'); // the first city
export const nameInText = v => (v >= TOUR && v !== HALL ? VENUE[v].name : `the ${lower(VENUE[v].name)}`);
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
// What they ask of your playing (play/jobs.js). sign: its picture. asks: said before the tune. did: what a guest says when it was done.
export const JOBS = {
  lobby: {
    id: 'soft',
    sign: 'shade',
    asks: 'People are talking. Keep it soft.',
    did: 'They could still hear each other. Lovely.',
  },
  books: {
    id: 'alone',
    sign: 'you',
    asks: 'Just you and the piano today.',
    did: 'Somebody closed their book to listen.',
  },
  mall: {
    id: 'gap',
    sign: 'drum',
    asks: 'The band drops out for two bars. Keep going!',
    did: 'Nobody noticed they were gone.',
  },
  wedding: {
    id: 'wait',
    sign: 'long',
    asks: 'Hold the long note until the couple is there.',
    did: 'They walked in right on your note.',
  },
  party: {
    id: 'again',
    sign: 'again',
    asks: 'If it goes well, they want it again, faster!',
    did: 'They danced to that.',
  },
};
