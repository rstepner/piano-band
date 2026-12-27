// Who is in the band. Their drawings are put together in draw/people.js.

// Everybody in the band, in the order they join. This is the one place that says who they are.
// name, and plays: what the messages call them while you play. flag: its name in save.flag once they are in. why: what brought them. icon: the sign of that skill. art: the name of their drawings.
// dots: how much it takes to bring them, as play/progress.js counts it. from: the place in VENUE of the first venue where they can join, when they do not from the start.
export const MEMBERS = [
  {
    name: 'Drummer',
    plays: 'Drums',
    flag: 'beat',
    dots: 1,
    why: 'you held the beat through a whole tune',
    icon: 'bpm',
    art: 'drums',
  },
  {
    name: 'Bass player',
    plays: 'Bass',
    flag: 'chords',
    dots: 1,
    why: 'you changed chords cleanly in the left hand',
    icon: 'chords',
    art: 'bass',
  },
  {
    name: 'Guitarist',
    plays: 'Guitar',
    flag: 'scales',
    dots: 3,
    why: 'you played scales cleanly in several keys',
    icon: 'scales',
    art: 'guitar',
  },
  {
    name: 'Soloist',
    plays: 'Soloist',
    flag: 'lines',
    dots: 3,
    from: 3,
    why: 'you read fresh lines well in three hand positions',
    icon: 'read',
    art: 'soloist', // with one of four instruments (content/soloist.js)
  },
];
export const SOLOIST = 3;
