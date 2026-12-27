// Saved progress, and what is going on now. Imports nothing, so every file can use it.
// Other files may read g, cur, seq, src, md and paused, and change them with the set functions.

// Where you are between runs. part: the step of the lesson on the page. pending: what Next does after a run ('part', 'lesson', 'first', 'gig', 'booking', or 'road': back to it).
// redo: what Next goes back to doing after Again. lastGig, booking: the gig or the booking Again plays. played: this piece was played before. busy: a run is starting.
export const flow = {part: 0, pending: '', redo: '', lastGig: 0, booking: null, played: false, busy: false};

export const $ = i => document.getElementById(i);
export const sleep = ms => new Promise(z => setTimeout(z, ms));

// chosen in the pause panel, for this piece only; who leads and the speed are kept in save.mode
export let md = {hand: 'b', slip: false};
export const setMd = x => {
  md = x;
};
export let save = {piece: 'r-treble', names: 'after', best: {}, read: {}};
try {
  Object.assign(save, JSON.parse(localStorage.getItem('band-game-2') || '{}'));
} catch (e) {}
if (!['on', 'after', 'off'].includes(save.names)) save.names = 'after';
save.done = save.done || {};
save.fin = save.fin || {};
save.pd = save.pd || {};
save.flag = save.flag || {};
save.gig = save.gig || {};
save.mode = save.mode || {};
save.hist = save.hist || {};

// first visit to the version with lessons: open on lesson 1
if (!save.v2) {
  save.v2 = 1;
  save.piece = 'L1';
}
export const store = () => {
  try {
    localStorage.setItem('band-game-2', JSON.stringify(save));
  } catch (e) {}
};
// the day it is where you are, as 2026-01-15
export const today = () => new Date().toLocaleDateString('en-CA');
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// input: a keyboard first (Web MIDI, or Bluetooth MIDI where the browser has Web Bluetooth), then the microphone
// src says what is listening: '' nothing, 'midi', 'ble' or 'mic'. Only the mic hears the room, so only 'mic' quiets the band.
export let src = '';
export const setSrc = x => {
  src = x;
};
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
