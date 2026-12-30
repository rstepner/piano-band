// What a run is for, and what comes when. A run has a focus (run.focus): 'scales', 'chords', 'reading', or 'mix', a third of each.
// Each focus has a list that goes round and round: the kind of each obstacle, and what it practises (of). k: which of the four changes a wall is.
// It goes by run.n alone, so a route is the same road for everybody. The ear tunnel comes on top of it (kinds/tunnel.js), in 'reading' and 'mix'.

const lanes = of => ({kind: 'lanes', of}),
  ramp = of => ({kind: 'leap', of}),
  changes = [0, 1, 2, 3].map(k => ({kind: 'wall', of: 'chords', k})),
  one = {kind: 'wall', of: 'reading', k: 0},
  [S, C, R] = ['scales', 'chords', 'reading'].map(lanes);

const ROUTES = {
  scales: [S, S, ramp('scales')],
  chords: [C, C, ...changes],
  reading: [R, R, R, one, R, ramp('reading'), R, one],
  // the tunnel takes the places 1 and 9, the first time at 9
  mix: [R, S, ramp('scales'), R, C, ...changes, R, S, ramp('scales'), S, R, ramp('scales'), R],
};
export const task = ({n, focus = 'mix'}) => ROUTES[focus][n % ROUTES[focus].length];

// How many notes the sign of a lane has that is a piece of the scale: three at first, then four and five.
export const long = n => (n < 4 ? 3 : n < 10 ? 4 : 5);
// The beats you need before a lane whose signs have a few notes each: three to choose, and one for each note.
export const beats = run => ({scales: 3 + long(run.n), chords: 6})[task(run).of] || 0;
