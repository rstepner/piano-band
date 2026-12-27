// What the money from bookings buys. Ids are saved, so they stay. The drawings: drawing/uprights.mjs, drawing/clothes.mjs and the stage items of drawing/bookings.mjs.
// many: the things of this shelf can all be there at once. On the others you have one at a time.
// gear: what a gig asks for and the band does not wear. Only what you have and what you need next are on that shelf.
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
      {id: 'night', name: 'Evening clothes', price: 180},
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
      {id: 'spots', name: 'Spotlights', price: 180},
      {id: 'star', name: 'Star sign', price: 500},
    ],
  },
  {
    id: 'gear',
    name: 'Gear',
    icon: 'gear',
    gear: true,
    items: [
      {id: 'stand', name: 'Music stand', price: 50},
      {id: 'amp', name: 'Amplifier', price: 120},
      {id: 'phones', name: 'Headphones', price: 180},
      {id: 'cases', name: 'Flight cases', price: 180},
      {id: 'stool', name: 'Concert stool', price: 180},
    ],
  },
];

// What the band must own before it can play the gig of each venue, by its place in VENUE (venues.js): one or two evenings of bookings each.
// Something to put your set on, sound for a bar, headphones to record with, cases for the van, the dress code of the jazz club, lights for a stadium, and a stool for a grand piano.
const NEED = [, 'stand', 'amp', 'phones', 'cases', 'night', 'spots', 'stool'];
export const gearOf = v => SHELVES.flatMap(s => s.items).find(x => x.id === NEED[v]);
