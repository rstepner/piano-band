// What the money from bookings buys. Ids are saved, so they stay. The drawings: drawing/uprights.mjs, drawing/clothes.mjs and the stage items of drawing/bookings.mjs.
// pays: how much more each booking pays while the thing is in use, in percent of its fee.
// many: the things of this shelf can all be there at once. On the others you have one at a time.
// A thing can open a booking: gear in bookings.js. The band brings it to its own gigs too, but none of those ever asks for it.
// The things of the shelf sound have no pays: they change how the band plays (play/bought.js). hear: what you hear, which the shop says under it. who: the member who has to be in for it, by the place in MEMBERS.
// prize: no money buys it. It is yours once the gig of the concert hall is passed: the piano and the coat of the dream.
export const SHELVES = [
  {
    id: 'piano',
    name: 'Piano',
    icon: 'piano',
    items: [
      {id: 'blue', name: 'Painted piano', price: 200, pays: 20},
      {id: 'white', name: 'White piano', price: 450, pays: 40},
      {id: 'gold', name: 'Golden piano', price: 900, pays: 80},
      {id: 'dream', name: 'Dream piano', prize: true, pays: 80},
    ],
  },
  {
    id: 'clothes',
    name: 'Clothes',
    icon: 'shirt',
    items: [
      {id: 'sun', name: 'Summer clothes', price: 150, pays: 20},
      {id: 'night', name: 'Evening clothes', price: 300, pays: 40},
      {id: 'show', name: 'Show costumes', price: 600, pays: 80},
      {id: 'tails', name: 'Tail coat', prize: true, pays: 80},
    ],
  },
  {
    id: 'stage',
    name: 'Stage',
    icon: 'idea',
    many: true,
    items: [
      {id: 'lights', name: 'Coloured lights', price: 100, pays: 10},
      {id: 'spots', name: 'Spotlights', price: 250, pays: 20},
      {id: 'star', name: 'Star sign', price: 500, pays: 40},
    ],
  },
  {
    id: 'sound',
    name: 'Sound',
    icon: 'hear',
    many: true,
    items: [
      {id: 'brushes', name: 'Brushes', price: 200, who: 0, hear: 'The drummer plays softly, with brushes.'},
      {id: 'walk', name: 'Walking bass', price: 350, who: 1, hear: 'The bass walks, with a note on every beat.'},
      {id: 'ending', name: 'Big ending', price: 500, who: 0, hear: 'The band ends a tune with one big chord.'},
      {id: 'horns', name: 'Horn line', price: 800, who: 0, hear: 'Two notes of the horns answer every fourth bar.'},
    ],
  },
];
