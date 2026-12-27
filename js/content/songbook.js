// What the songbook holds, in its groups. Every id can stand in save.piece.

import {BOOKINGS} from './bookings.js';
import {EARLINES} from './ear.js';
import {LESSONS} from './lessons.js';
import {TUNES} from './pieces.js';
import {LINES, READ} from './reading.js';
import {CH, SC, SC1} from './scales.js';
import {SONGS} from './songs.js';
import {DUETS} from './duets.js';

// all: the pieces, with their id and title t. head: a word over those that follow it.
const row = p => ({id: p.id, t: p.t});
// their names without what they are for, where no other one has the same name
export const named = list =>
  list.map(({id, t}) => ({
    id,
    t: list.filter(p => p.t.split(',')[0] === t.split(',')[0]).length > 1 ? t : t.split(',')[0],
  }));
const part = (head, list) => [{head}, ...list.map(row)];
export const GROUPS = [
  {
    name: 'Tunes',
    icon: 'tune',
    all: named([
      {id: 'own', t: 'Your song'},
      ...SONGS,
      ...TUNES.filter(t => !t.loop && /[bc]$/.test(t.id)),
      ...BOOKINGS,
      ...DUETS,
    ]),
  },
  {name: 'Lessons', icon: 'page', all: LESSONS.map(row)},
  {
    name: 'Scales',
    icon: 'scales',
    all: [
      {id: '?', t: 'Surprise scale'},
      ...part('Major, one octave', SC1.slice(0, 12)),
      ...part('Harmonic minor, one octave', SC1.slice(12)),
      ...part('Major, two octaves', SC.slice(0, 12)),
      ...part('Harmonic minor, two octaves', SC.slice(12)),
    ].map(p => ({
      ...p,
      t: p.t?.split(',')[0].replace(' harmonic minor scale', ' minor').replace(' major scale', ' major'),
    })),
  },
  {name: 'Chords', icon: 'chords', all: CH.map(row)},
  {name: 'Read', icon: 'read', all: [...part('Notes', READ), ...part('Lines, fresh each time', LINES)]},
  {name: 'Ear', icon: 'ear', all: EARLINES.map(row)},
];
export const groupOf = id => GROUPS.findIndex(({all}) => all.some(p => p.id === id));
