// Saved progress, and what is going on now. Imports only renumber.js, which imports nothing, so every file can use it.
// Other files may read g, cur, seq, src, md and paused, and change them with the set functions.

import {LIST, renumber} from './renumber.js';

// A file never imports one that imports it back, however long the way round (tests/content.test.js looks). Where one that others build on has to call up,
// as when a run is over and the result comes, it calls to.name() here. The file that has the function puts it in.
export const to = {};

// Where you are between runs. part: the step of the lesson on the page. pending: what Next does after a run ('part': the next step of the lesson, 'over': the first screen, 'gig' or 'booking', 'chosen': the list of the rehearsal).
// redo: what Next goes back to doing after Again. lastGig, booking: the gig or the booking Again plays. played: this piece was played before. busy: a run is starting.
// takes: how many more takes a recording has. ob: the screen of the first run that is up, or -1. raf: the next frame of the run. gapT: the timer to the next tune of a set, or 0.
// readShift: how far the keyboard was set from the music in reading practice, for as long as this piano is connected. beat: the next run is a part that comes once more as its beat was shaky (tale.js).
export const flow = {
  part: 0,
  pending: '',
  redo: '',
  lastGig: 0,
  booking: null,
  played: false,
  busy: false,
  takes: 3,
  ob: -1,
  raf: 0,
  gapT: 0,
  readShift: 0,
  beat: false,
};

export const $ = i => document.getElementById(i);
export const sleep = ms => new Promise(z => setTimeout(z, ms));

// chosen in the pause panel, for this piece only; who leads and the speed are kept in save.mode. bpm: slower for the next run only, with once, from the buttons after a tune that is not yours yet (easier() in modes.js) and from Slower in the pause
export let md = {hand: 'b', slip: false};
export const setMd = x => {
  md = x;
};
export const SAVED = 'band-game-3'; // 3: the lessons moved to the rehearsal, and everybody starts anew
// star: the most stars by step or gig. open: the last venue that is open. pd: the steps played of each lesson. mine: the tunes and scales that are yours, by id (progress.js).
// missed: for each tune that is not yours yet, the last day it was missed and on how many days so far (countMissed() in progress.js).
// lacks: for each gig that was not enough yet, 'notes' or 'time'. again: how close it was the last time, {id, ok, n, need}: ok of n were right or in time, and it takes need. id: the tune that cost the most, or ''. Without the numbers only id (gigEnd() in js/play/sets.js).
// held: for each tune, how many of its returns held, 0 to 3. Its arrangement is so much richer, and it never goes down (keepComing() in progress.js).
// picked: in a lesson with a choice of tune, the one you picked, by the first of the two (content/lessons.js).
// face: the left hand you picked last for Ode to Joy, by the id of that tune (FACES in content/studio.js). None: not picked yet.
// lag: how late your piano sounds, in seconds, for each kind of piano as src has it (js/play/lead.js). tapped: the same, as the check of the delay measured it (js/piano/delay.js). None: not measured.
// low: the lesson you chose to go on from, when the test found a lower one than you were at (woke() in js/play/dream.js). Empty or none: Career goes on at the newest place.
// touch: how hard you usually strike the keys (keepTouch() in touch.js). None: not known yet.
// slower: how much longer a part of a sitting takes you than planned, 0.8 to 3 (clocked() in js/play/rehearsal.js). None: 1.
// beyond: how many of the things after the finale you have done, one a day (js/play/beyond.js). None: 0.
// when: when you said you will play next: 'morning', 'work', 'bed' or 'none' (WHEN in js/play/day.js). None: not asked yet, or no answer.
// asked: [the last day you were asked that, on how many days so far].
// turn: which of the two the last sitting had, 'read' or 'ear' (turnNow() in js/play/rehearsal.js). None: the next one is by ear.
// firsts: for each lesson tune, its first whole run, to be heard when it comes back and goes better (keepFirst() in js/play/recorder.js). None for a tune you knew before they were kept.
// song: your own song, {h, tune}. riff: your riff, in the same shape but two bars long, or four (content/own.js). riffed: 1 once the sitting has offered the riff, 2 once it has offered two more bars, as each comes only once.
// bandName: what your band is called (js/screens/bandname.js). None: not asked yet. '': asked, and skipped.
// list: which list of lessons its numbers go by (renumber.js).
export let save = {piece: 'L1', best: {}, read: {}, star: {}, open: 0, list: LIST};
let known = null; // the save as this page last read or stored it
export let before = null; // the save by the old numbers, when it was carried over just now
const parsed = text => renumber(JSON.parse(text || '{}'));
try {
  known = localStorage.getItem(SAVED);
  const now = parsed(known);
  Object.assign(save, now);
  // stored at once, as js/sync.js and other tabs read what is in the browser
  if (known && JSON.parse(known).list !== now.list) {
    const text = JSON.stringify(now);
    localStorage.setItem(SAVED, text);
    [before, known] = [known, text];
  }
} catch (e) {}
save.fin = save.fin || {};
save.pd = save.pd || {};
save.mine = save.mine || {};
save.flag = save.flag || {};
save.gig = save.gig || {};
save.mode = save.mode || {};
save.hist = save.hist || {};
save.chase = save.chase || {}; // ride: the metres of your best free run (js/chase/). focus: what your free runs are for: 'scales', 'chords' or 'reading'. half: the way up of a scale that waits for its way down (js/chase/practice.js)
// Once: scales and chords not played steadily yet lose the speed kept for them. It came from the days when they started fast, and now they start slowly.
if (!save.slow) {
  for (const id in save.mode) if (/^(ch)?[A-G][#b]?m?\d?[lb]?$/.test(id) && !save.best[id]) delete save.mode[id].bpm;
  save.slow = 1;
}
// The real tunes read were once kept in save.lines, where they counted as hand positions. A save put together with an old one has both.
if (save.lines && ('ids' in save.lines || 'real' in save.lines)) {
  const {ids = [], real, ...positions} = save.lines;
  save.unseen = {real, ...save.unseen, ids: [...new Set([...(save.unseen?.ids || []), ...ids])]};
  save.lines = positions;
}

let stored = () => {},
  closed = false;
// f is called each time something was stored
export const onStore = f => {
  stored = f;
};
// The save in the browser was replaced or removed, and the page will load anew: what it remembers must not be stored over it.
export const closeStore = () => {
  closed = true;
};
export const store = () => {
  if (closed) return;
  try {
    const now = localStorage.getItem(SAVED);
    if (now === null && known !== null) return closeStore(); // signed out in another tab
    // Another tab stored too: only what changed here goes on top. This page keeps its own save until it loads anew, so a run never sees it change.
    const all = () => (now === known ? save : to.carry(parsed(known), save, parsed(now)));
    try {
      localStorage.setItem(SAVED, JSON.stringify(all()));
    } catch (e) {
      // the browser is full: the first runs are the largest thing in the save, and the only one that can be spared
      delete save.firsts;
      localStorage.setItem(SAVED, JSON.stringify({...all(), firsts: undefined}));
    }
    known = JSON.stringify(save);
  } catch (e) {}
  stored();
};
// Is there something in the browser that this page does not know?
export const isOld = () => {
  try {
    return localStorage.getItem(SAVED) !== known;
  } catch (e) {
    return false;
  }
};
// the day it is where you are, as 2026-01-15
const dayIn = n => {
  const at = new Date();
  at.setDate(at.getDate() + n);
  return at.toLocaleDateString('en-CA');
};
export const today = () => dayIn(0);
export const tomorrow = () => dayIn(1);
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Who tapped "I have no pedal" in the lesson on it has footless in the save. A pedal that was heard, then or later, puts that right.
export const footless = () => !!save.footless && !save.foot;

// input: a keyboard first (Web MIDI, or Bluetooth MIDI where the browser has Web Bluetooth), then the microphone
// src says what is listening: '' nothing, 'midi', 'ble', 'mic', or 'screen', the keyboard on the screen. Only the mic hears the room, so only 'mic' quiets the band.
export let src = '';
export const setSrc = x => {
  src = x;
};
export const byKeys = () => src === 'midi' || src === 'ble'; // a real keyboard
export let paused = false;
export const setPaused = x => {
  paused = x;
};

// game
export let g = null;
export const setG = x => {
  g = x;
};
export let cur = null;
export const setCur = x => {
  cur = x;
};
export let seq = null;
export const setSeq = x => {
  seq = x;
};
export const dreaming = () => !!seq && !!seq.aud;
