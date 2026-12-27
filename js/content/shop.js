// What the money from bookings buys. Ids are saved, so they stay. The drawings: drawing/uprights.mjs, drawing/clothes.mjs and the stage items of drawing/bookings.mjs.
// many: the things of this shelf can all be there at once. On the others you have one at a time.
export const SHELVES = [
  {
    id: 'piano',
    name: 'Piano',
    icon: 'piano',
    items: [
      {id: 'blue', name: 'Painted piano', price: 200},
      {id: 'white', name: 'White piano', price: 450},
      {id: 'gold', name: 'Golden piano', price: 900},
    ],
  },
  {
    id: 'clothes',
    name: 'Clothes',
    icon: 'shirt',
    items: [
      {id: 'sun', name: 'Summer clothes', price: 150},
      {id: 'night', name: 'Evening clothes', price: 300},
      {id: 'show', name: 'Show costumes', price: 600},
    ],
  },
  {
    id: 'stage',
    name: 'Stage',
    icon: 'idea',
    many: true,
    items: [
      {id: 'lights', name: 'Coloured lights', price: 100},
      {id: 'spots', name: 'Spotlights', price: 250},
      {id: 'star', name: 'Star sign', price: 500},
    ],
  },
];
