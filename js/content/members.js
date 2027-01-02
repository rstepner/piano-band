// Who is in the band. Their drawings are put together in draw/people.js.

// Everybody in the band, in the order they join. This is the one place that says who they are.
// called: their first name, for when they join and when they say something. No text calls any of them he or she. It is not saved, so it can be changed here.
// name: what they do, for as long as you do not know them yet. plays: what the messages call them while you play. flag: its name in save.flag once they are in. why: what brought them. icon: the sign of that skill. art: the name of their drawings.
// asks: what brings them, for the last page of a sitting, in under 60 letters. last: the same when only one dot is left, for who has more than one. how: what brings them, for your profile.
// dots: how much it takes to bring them, as play/progress.js counts it. from: the place in VENUE of the first venue where they can join, when they do not from the start.
export const MEMBERS = [
  {
    called: 'Remy',
    name: 'Drummer',
    plays: 'Drums',
    flag: 'beat',
    dots: 1,
    why: 'you held the beat through a whole tune',
    asks: 'Hold the beat through a whole tune, and the drummer joins.',
    how: 'Hold the beat through a whole tune.',
    icon: 'bpm',
    art: 'drums',
  },
  {
    called: 'Dot',
    name: 'Bass player',
    plays: 'Bass',
    flag: 'chords',
    dots: 1,
    why: 'you changed chords cleanly in the left hand',
    asks: 'Clean chord changes bring the bass player.',
    how: 'Change chords cleanly in the left hand.',
    icon: 'chords',
    art: 'bass',
  },
  {
    called: 'Cass',
    name: 'Guitarist',
    plays: 'Guitar',
    flag: 'scales',
    dots: 3,
    why: 'you played scales cleanly in several keys',
    asks: 'Clean scales in three keys bring the guitarist.',
    how: 'Play scales cleanly in three keys.',
    last: 'One more key brings the guitarist.',
    icon: 'scales',
    art: 'guitar',
  },
  {
    called: 'Juno',
    name: 'Soloist',
    plays: 'Soloist',
    flag: 'lines',
    dots: 3,
    from: 3,
    why: 'you read fresh lines well in three hand positions',
    asks: 'Fresh lines in three hand positions bring the soloist.',
    how: 'Read fresh lines well in three hand positions.',
    last: 'One more hand position brings the soloist.',
    icon: 'read',
    art: 'soloist', // with one of four instruments (content/soloist.js)
  },
];
export const SOLOIST = 3;
