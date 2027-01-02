// The keys you practise. The scale of a key grows by a level on each new day that you play it steadily, and the band plays it richer from then on.
// The hand changes with the level: right, left, right, left, and then both together.
// The chords of a key grow the same way, apart from its scale. There each level brings a new thing to do with them (CHS in js/content/scales.js).
// Nothing is lost on a day off. A level is shown as a ring of the key on your profile, and locks nothing.

import {save, store, today} from '../state.js';
import {CH, CHS, SC1, SCB, SCL} from '../content/scales.js';
import {chordMost, leftScales} from './known.js';

export const LEVELS = 5;

// save.keys: the level of each scale (as 'Am') and of the chords of each key (as 'chAm'), and the last day it was played steadily. A key from before there were levels is at the first one.
export const levelOf = key => save.keys?.[key]?.level || (save.best[key + '1'] || save.best[key] ? 1 : 0);
export const levelFor = p => (p.of ? levelOf(p.of) : 0); // p.of: the scale or the chords it belongs to

// the same scale for another hand
export const forHand = (p, side) => ({r: SC1, l: SCL, b: SCB})[side].find(s => s.of === p.of);
// What is next in a key: its scale of one octave for the hand whose turn it is, or its chords as its level asks. Any other piece stays as it is.
// It goes as far as your lessons have come: the right hand alone before the lesson with the left one, and no chords that no lesson had yet. Everything that asks for a key asks here: the rehearsal, the chase and the sprint.
export function turn(p) {
  if (SC1.includes(p)) return leftScales() ? forHand(p, 'rlrlb'[Math.min(4, levelFor(p))]) : p;
  return CH.includes(p) ? CHS[Math.min(levelFor(p), chordMost())][CH.indexOf(p)] : p;
}

// A scale or chords are over, with so many steady laps. One brings a new key to its first level, three on a new day bring any other key further.
// Call it before the best speed is saved. Returns true when the band has more to play in this key from now on.
// need: fewer laps are enough when other keys came between them.
const NEED = 3;
// how far p can bring its key: the last level of a scale is for both hands
const mostOf = p => (p.step === undefined ? LEVELS - (p.side !== 'b') : Math.min(LEVELS, p.step + 1));
export function grow(p, steady, need = NEED) {
  const key = p.of,
    level = levelFor(p),
    all = steady && steady + rodeToday(key), // what the chase has done today counts with it
    most = mostOf(p);
  if (!key || all < (level ? need : 1) || !all || grewToday(p)) return false;
  save.keys = save.keys || {};
  save.keys[key] = {...save.keys[key], level: Math.max(level, Math.min(most, level + 1)), day: today()};
  store();
  return level > 0 && level < most;
}

// Rounds you played in the chase today (js/chase/practice.js), of each key: a second way to do the same work. They add up with the rounds of the rehearsal, until the page is closed.
let rode = {};
const rodeToday = key => (rode.day === today() && rode[key]) || 0;
// So many steady rounds of p in a run of the chase, at bpm: they count as in the rehearsal, three for a level and one for a new key.
// The walls ask for the chords as you know them, not for the new thing of this level. So there the last round has to be one of the rehearsal: short.
// Returns {p, was, level, rounds: of today, need, short, before: had it grown today already?}.
export function ride(p, rounds, bpm) {
  const key = p.of,
    was = levelOf(key),
    before = grewToday(p),
    short = was > 0 && p.kind === 'Chords';
  if (!short) grow(p, rounds);
  if (rode.day !== today()) rode = {day: today()};
  rode[key] = Math.min(rodeToday(key) + rounds, short ? NEED - 1 : NEED);
  if (rounds && !was) save.best[p.id] ||= bpm; // the scales you have a speed for bring the guitarist (progress.js)
  store();
  return {p, was, level: levelOf(key), rounds: rode[key], need: NEED, short, before};
}

// it has grown today, and does so once a day
export const grewToday = p => save.keys?.[p.of]?.day === today();
// can steady rounds of p still bring its key a level further today?
export const canGrow = p => levelFor(p) > 0 && levelFor(p) < mostOf(p) && !grewToday(p);

// From the second time that a hand has its turn, its scale has finger numbers only at the first note and where the hand moves.
// all: you asked for every number of this key, on the pause panel.
const FADE = 2;
export const canFade = p => p.kind === 'Scale' && levelFor(p) >= FADE;
export const faded = p => canFade(p) && !save.keys?.[p.of]?.all;
export function allNumbers(p, on) {
  save.keys[p.of].all = +on;
}

// The scale or the chords to play today: those you know that were left longest. The weakest of those come first.
export const due = list => dues(list)[0];
export function dues(list) {
  const last = p => save.keys?.[p.of]?.day || '';
  return list.filter(levelFor).sort((a, b) => last(a).localeCompare(last(b)) || levelFor(a) - levelFor(b));
}

// The speed you are offered for a tune in a key you know: over the printed one, 4 beats a minute for each level of the key after the first.
export const lifted = p => p.bpm / p.q + 4 * Math.max(0, levelFor(keyOf(p)) - 1);
// the scale of the key that a tune is in
export function keyOf(p) {
  const minor = /m(?!aj)/.test(p.h[0]);
  return SC1.find(s => s.k === (p.k || 0) && s.of.endsWith('m') === minor);
}
