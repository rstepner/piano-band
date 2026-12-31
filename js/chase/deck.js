// The deck: what the signs of the chase can ask for. The obstacles take their notes here and nowhere else.
// To ask for something else, change what signs() gives back. It gets the run, and the obstacle with its open lanes (free). What a ramp and a wall ask for is in inkey.js.
// What the signs practise goes by the route (route.js): pieces of the scale, chords note by note, or notes to read.
// A sign is {notes, low, k}: notes as note() in js/music.js makes them, low: it is written in the bass clef, k: its key signature. signs.js draws it, and tells what else it can have.
// All chance is run.rnd(), or a route could not come out the same twice.

import {SC1} from '../content/scales.js';
import {levelOf} from '../play/keys.js';
import {broken, pieces} from './inkey.js';
import {held} from './known.js';
import {inScale, long, plain, slow, steps} from './reads.js';
import {pick, same} from './road.js';
import {long as piece, task} from './route.js';
import {inParts, known, missedBars, near} from './tunes.js';

const PLAIN = 4, // so many obstacles have the white keys, then the scale of the run comes
  BASS = 9, // from here on a sign may be in the bass clef
  MISSED = 4, // obstacles with the bars you missed
  TUNE = 6, // obstacles that spell a tune you know
  TUNES = [8, 24]; // where they begin

// The notes of the three signs, one for each lane. No two signs begin with the same key, so your first key already tells which one you mean.
// The one you played last (run.last) does not come again at once. All three have as many notes. An open lane may have a tune on it (song()).
export function signs(run, it = {}) {
  const deck = (run.deck ||= {list: [], told: []}),
    played = deck.list.find(s => s.done === s.notes.length),
    end = played?.notes.at(-1),
    // may a sign not begin with n? The letter is all that the run keeps, and E sharp is the key of F too.
    last = n => n.s[0] === run.last || (end?.s[0] === run.last && same(n.m, end.m)),
    own = OF[task(run).of];
  if (own) return (deck.list = own(run, last).map(s => ({...s, blank: held(run, s.ids)})));
  const part = song(run, it, played, last),
    list = usual(run, last, part);
  if (part) {
    const lane = pick(run.rnd, open(run, it));
    list.splice(lane, 0, part);
  }
  return (deck.list = list);
}
// The signs that practise something of the key. The notes you know already are held back (known.js).
const OF = {
  // three pieces of the scale for the hand whose turn it is. Those where the hand moves come twice as often.
  scales(run, last) {
    const all = pieces(run.key || SC1[0], piece(run.n)).filter(s => !last(s.notes[0])),
      three = [];
    while (three.length < 3) {
      const hat = all.filter(s => !three.some(t => same(t.notes[0].m, s.notes[0].m)));
      three.push(pick(run.rnd, [...hat, ...hat.filter(s => s.moves)]));
    }
    return three;
  },
  // chords 1, 4 and 5, each with its name
  chords(run, last) {
    const key = run.key || SC1[0];
    return broken(key, levelOf('ch' + key.of), run.rnd, last);
  },
};
const open = (run, it) => (it.free || []).filter(l => l !== run.lane);

// Signs with notes that you read: three, or two beside a part of a tune, with as many notes as that and none that begins with its first key.
function usual(run, last, part) {
  const {n, rnd} = run,
    key = run.key || SC1[0],
    bass = n >= BASS && !part && rnd() < 0.4 ? steps(true) : [],
    low = bass.length > 0,
    k = n < PLAIN ? 0 : key.k,
    row = (low ? bass : steps(false)).map(s => (n < PLAIN ? plain(s) : inScale(s, key))),
    many = part?.notes.length || long(n),
    first = part?.notes[0],
    starts = [];
  while (starts.length < (part ? 2 : 3)) {
    // a note you are slow on is in the hat three times, and so begins about twice as many signs: three of the seven letters begin one each time
    const hat = row.flatMap((x, i) =>
      last(x) || (first && near(x, first)) || starts.some(s => same(row[s].m, x.m))
        ? []
        : slow(x, low)
          ? [i, i, i]
          : [i],
    );
    starts.push(pick(rnd, hat));
  }
  return starts.map(i => {
    // up or down, where there is room. Beside a tune it does not end on the key that the tune goes on with, if it can.
    const ways = [1, -1].filter(d => row[i + d * (many - 1)]),
      free = ways.filter(d => !first || !near(row[i + d * (many - 1)], first)),
      d = pick(rnd, free.length ? free : ways);
    return {low, k, notes: Array.from({length: many}, (_, j) => row[i + d * j])};
  });
}

// ---------- a tune on the signs ----------
// The next part of a tune, for the sign of an open lane, or undefined. First the bars you missed last time, later the beginning of a tune you know.
// It goes on when its sign was played. Another way out is no harm: the same part comes again.
function song(run, it, played, last) {
  const {deck, n} = run,
    facts = (run.facts ||= {});
  if (!deck.begun) {
    deck.begun = true;
    const bars = missedBars(MISSED);
    if (bars) deck.song = {...bars, at: 0, most: MISSED};
  }
  let now = deck.song;
  if (now && played && played === now.sign) {
    now.at++;
    if (now.mark) facts.tune = now.name;
  }
  if (now && now.n !== n) {
    now.n = n;
    now.most--;
  }
  if (now && (now.most < 0 || now.at >= now.parts.length)) now = deck.song = null;
  if (!now && n >= TUNES[deck.told.length]) now = deck.song = begins(run);
  const notes = now?.parts[now.at];
  if (!notes || last(notes[0]) || !open(run, it).length) return;
  if (now.shown && !facts.missed) {
    facts.missed = now.name;
    now.shown();
  }
  return (now.sign = {low: false, k: now.k(notes), notes, ...(now.mark && {mark: now.mark})});
}
function begins(run) {
  const {deck, n, rnd} = run,
    key = run.key || SC1[0],
    tunes = known(key, deck.told),
    first = pick(rnd, Object.keys(tunes));
  deck.told.push(first); // also when there is none, so that it is looked for once
  if (!first) return null;
  const {name, notes} = tunes[first];
  return {name, parts: inParts(notes, long(n)), k: () => key.k, at: 0, n, most: TUNE - 1, mark: 'tune'};
}
