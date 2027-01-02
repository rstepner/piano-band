// The parts of the dream and what they say about you. Only rules here: nothing is drawn, played or saved.

// The parts of each kind, easy to hard: tunes, chords, scales, and reading lines by hand position (POS in reading.js).
export const PARTS = [
  ['L1b', 'L3b', 'L14b', 'L19b'],
  ['chC', 'chG', 'L16a'],
  ['C1', 'D1', 'D'],
  [0, 1, 3],
];
const [TUNE, CHORDS, SCALE, READ] = [0, 1, 2, 3],
  MOST = 8; // parts in one dream

// Where you start, hardest first: a piece of the lesson, and how many parts of each kind have to go well for it: tunes, chords, scales.
// touch opens the studio, right after the scales of F, G and D. L18a names the minor chords, which no part of the dream asks for, and L9a opens the send-off, for whoever could play every part.
// From G1 on nothing is left out that you have not shown, or a harder thing in its place.
// Below that, a tune that went well sets the lowest place, however the scales went. The first thing you then meet is one you did not show. No one starts at a gig.
// first: your first play after waking, a steady tune from the lessons before that one. It can bring the drummer, so it has 20 notes or more.
export const PLACES = [
  {lesson: 'L9a', needs: [4, 3, 3], first: 'L18b'},
  {lesson: 'L18a', needs: [3, 2, 2], first: 'bellsRock'},
  {lesson: 'touch', needs: [2, 2, 3], first: 'L7b'},
  {lesson: 'D1', needs: [2, 1, 2], first: 'L8c'},
  {lesson: 'G1', needs: [0, 1, 1], first: 'L3b'},
  {lesson: 'C1', needs: [3, 0, 0], first: 'L3b'}, // the Mozart opening
  {lesson: 'rests', needs: [2, 0, 0], first: 'lightlyRow'}, // Ode to Joy with both hands
  {lesson: 'L3a', needs: [0, 0, 1], first: 'odeEven'},
  {lesson: 'L3a', needs: [1, 0, 0], first: 'odeEven'}, // Ode to Joy with the right hand
  {lesson: 'maryEven', needs: [0, 0, 0], first: 'maryEven'},
];
// After that tune: chords for the bass player, and scales in three keys for the guitarist.
// The first three places have none, because the lessons after them bring both.
export const LAPS = {
  L3b: ['chC', 'C1', 'G1', 'D1'],
  L8c: ['chC', 'C1', 'G1', 'F1'],
  L7b: ['chG', 'G1', 'D1', 'F1'],
  bellsRock: ['chD', 'D1', 'F1', 'G1'],
  L14b: ['chD', 'D1', 'F1', 'G1'], // a save from before may have it
  L16b: ['chD', 'D1', 'F1', 'G1'], // and this one
  L18b: ['chD', 'D1', 'F1', 'G1'],
};

// was a part played well? tune: 2 slips or fewer and 75% steady. chords, scale: 1 slip or none and 60% steady. reading: 80% right first time.
export function well(sec, r) {
  if (sec === READ) return r.bad <= r.N * 0.2;
  if (sec === TUNE) return r.miss <= 2 && r.steady >= 75;
  return r.miss <= 1 && r.steady >= 60;
}

// res: the parts played so far, each with its kind (sec), its place in PARTS (rung) and if it went well (ok).
// How many parts of a kind you can play: up to the hardest one that went well. An easier one that was skipped counts too.
// The tunes speak for the easiest chords and reading: the Mozart opening is made of the chords of C, F and G, and both tunes are read in C position.
export function won(res, sec) {
  const best = Math.max(0, ...res.filter(r => r.sec === sec && r.ok).map(r => r.rung + 1));
  if (sec === CHORDS && won(res, TUNE) > 2) return Math.max(1, best);
  if (sec === READ && won(res, TUNE) > 1) return Math.max(1, best);
  return best;
}

// What went well, in one sentence for the card after waking up: two things at most.
// The Mozart opening speaks for the easiest chords in won(). Here chords count only when a part of them went well.
export function heardWords(res) {
  const tunes = won(res, TUNE),
    good = [
      tunes > 2 ? 'you played Mozart' : tunes > 1 ? 'you played with both hands' : tunes && 'you played a tune',
      res.some(r => r.sec === CHORDS && r.ok) && 'your chords are steady',
      won(res, SCALE) > 0 && 'your scales are even',
    ].filter(Boolean),
    said = good.slice(0, 2).join(', and ');
  return said ? `${said[0].toUpperCase()}${said.slice(1)}.` : 'Everybody starts somewhere.';
}
// The places to begin at, from lesson 1 up to this one of PLACES, each lesson once.
export const placesTo = place =>
  PLACES.slice(PLACES.indexOf(place))
    .filter((p, i, all) => all.findIndex(q => q.lesson === p.lesson) === i)
    .reverse();

// The easiest and the hardest part you get of a kind. Until both easy tunes went well, that is the first two of each.
// After them the easiest are skipped, and the hard ones come where they can still change where you start.
function range(res, sec) {
  const tunes = won(res, TUNE);
  if (sec === TUNE) return [0, 2];
  if (tunes < 2) return [0, 1];
  if (sec === CHORDS) return tunes > 2 ? [2, 2] : [1, 1];
  if (sec === SCALE) return [1, won(res, CHORDS) > 1 ? 2 : 1];
  return [tunes > 2 ? 2 : 1, 2];
}

// The next part, or null when the dream is over. After a good one comes a harder one, after a rough one an easier one if that was skipped.
// mic: by microphone there are no chords, as it hears only the top note of each.
export function nextPart(res, mic) {
  if (!res.length) return {sec: TUNE, rung: 0};
  const {sec, rung, ok} = res.at(-1),
    fresh = rung => !res.some(r => r.sec === sec && r.rung === rung);
  // all the hardest parts went well: one last tune
  const encore = [TUNE, CHORDS, SCALE].every(k => won(res, k) > 2);
  if (sec === READ && encore) return {sec: TUNE, rung: 3};
  if (rung === 3) return null;
  if (sec < READ || res.length < MOST) {
    if (ok && rung < range(res, sec)[1] && fresh(rung + 1)) return {sec, rung: rung + 1};
    if (!ok && rung > won(res, sec) && fresh(rung - 1)) return {sec, rung: rung - 1};
  }
  const kind = mic && sec === TUNE ? SCALE : sec + 1;
  return sec < READ ? {sec: kind, rung: range(res, kind)[0]} : null;
}

// By microphone G1 is the furthest: the places after it ask for chords that nobody heard.
export function placeOf(res, mic) {
  const from = mic ? PLACES.findIndex(p => p.lesson === 'G1') : 0;
  return PLACES.slice(from).find(p => p.needs.every((n, sec) => won(res, sec) >= n));
}
