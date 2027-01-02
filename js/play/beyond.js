// What the sitting of a day has once the road is behind you, in place of the next lesson (ADR 0013): a tune from the songbook, music of your own, a solo or a key, one a day and in turn. A piece that the road cut short goes on in the place of a tune, until all of it is there.
// save.beyond: how many of them you have done. nextUp() in progress.js says when they begin, and rehearsal.js makes the parts (MAKE.beyond).

import {save, today} from '../state.js';
import {taughtAt} from '../content/asks.js';
import {LESSONS} from '../content/lessons.js';
import {MORE} from '../content/more.js';
import {CIRCLE, KEYTUNE, REL, SONGBOOK, byId, short} from '../content/pieces.js';
import {VENUE} from '../content/venues.js';
import {levelOf} from './keys.js';
import {duesBack, inBook, lastDay, lastOpen, levelNow, longestAgo, mayComeBack, ready} from './progress.js';
import {keyName} from './why.js';

// Add a new kind at the end: number n of a save goes by its place here.
const KINDS = ['tune', 'own', 'solo', 'key'],
  SOLOS = ['L23c', 'L25b', 'L26b', 'L26c']; // the tunes with a solo of your own
const MINE = ['own', 'riff']; // what you wrote yourself
export const kindAt = n => KINDS[n % KINDS.length];

// The new songs of the songbook, in the order of the lessons (screens/rehearse.js has them as a list). The tune of the lesson you are at comes with that lesson, and those of the next gig have a list of their own.
export function newSongs() {
  const {gig, own} = VENUE[lastOpen()],
    l = levelNow(),
    here = LESSONS.indexOf(l) + ready(l);
  return SONGBOOK.filter(
    p =>
      !save.fin[p.id] &&
      inBook(p.id) &&
      taughtAt(p.id) < here &&
      !gig.includes(p.id) &&
      !(save.song && p.id === own) &&
      (p.id !== 'riff' || lastOpen() > 0), // it comes after the garage gig
  ).sort((a, b) => taughtAt(a.id) - taughtAt(b.id));
}

// The next layers of a piece that the road cut short, once you have played its start (content/more.js): those of the same bars come together, and the whole piece alone. None when all are done.
export function nextLayers() {
  for (const {of, layers} of MORE) {
    const left = layers.filter(p => !save.layers?.[p.id]);
    if (left.length && (save.mine[of] || save.fin[of])) return left.filter(p => p.bars === left[0].bars);
  }
  return [];
}

// the tunes that today has or had already, by name: no tune twice in a day, and no other version of one
const taken = () =>
  new Set(
    [...duesBack().map(x => x.id), ...Object.keys(save.last || {}).filter(id => lastDay(id) === today())]
      .map(byId)
      .filter(Boolean)
      .map(short),
  );
const from = (list, k) => list.map((_, i) => list[(i + k) % list.length]);

// Number n: its kind, and the id of its tune or its scale. Your own music has no id.
export function beyondAt(n) {
  const kind = kindAt(n),
    round = Math.floor(n / KINDS.length),
    met = taken(),
    free = id => !met.has(short(byId(id))),
    first = ids => ids.find(free) || ids[0];
  if (kind === 'own') return {kind};
  if (kind === 'solo') return {kind, id: first(from(SOLOS, round % SOLOS.length))};
  if (kind === 'key') {
    const key = [...CIRCLE, ...REL].find(k => !levelOf(k)); // never played steadily
    if (key) return {kind, id: key + '1'};
    const keys = Object.values(KEYTUNE);
    return {kind, id: first(from(keys, round % keys.length).flat())};
  }
  const [next] = nextLayers(); // what you have begun comes before a new tune
  if (next && free(next.id)) return {kind, id: next.id};
  const songs = SONGBOOK.map(p => p.id).filter(id => !MINE.includes(id)), // your song is in the gigs
    fresh = newSongs().find(p => !MINE.includes(p.id) && free(p.id)),
    known = songs.filter(id => (save.mine[id] || save.fin[id]) && mayComeBack(id)),
    old = longestAgo(known.filter(free).map(byId)) || longestAgo(known.map(byId));
  return {kind, id: (fresh || old)?.id || songs[0]};
}

// what the first screen calls it. id: the tune or the scale that the day has kept, as another one may be next meanwhile
export function beyondSays(n, id = beyondAt(n).id) {
  const kind = kindAt(n),
    p = id && byId(id);
  if (kind === 'own') return 'Your own music';
  if (kind === 'solo') return 'A new solo';
  if (p.bars) return `More of the ${short(byId(p.whole))}: bars ${p.bars}`;
  if (!inBook(id)) return `The whole ${short(p)}`;
  return p.of ? `A new key: ${keyName(p)}` : `A ${save.fin[id] ? 'tune again' : 'new tune'}: ${short(p)}`;
}
