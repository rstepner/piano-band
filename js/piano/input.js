// The piano: Web MIDI, Bluetooth MIDI, or the microphone. To try the game without one, there is a keyboard on the screen (screen.js).

import {$, byKeys, flow, g, seq, setSrc, sleep, src, to} from '../state.js';
import {audio, ctx, rouse, setCtx, tuneUp} from '../sound.js';
import {tell} from '../draw/stage.js';
import {listenTo} from './mic.js';
import {keyDown, keyUp, restKeys, silence} from './own.js';
import {letGo, onOff, onPedal} from '../play/pedal.js';
import {HALL} from '../content/venues.js';

let midi;
let stream;
export let wantMic = false;
let bleDev = null;
let bleNo = false;
// What went wrong in the last try, for the first page: '' nothing of these, 'silent' a keyboard was picked and does not answer, 'mic' the microphone was refused.
export let trouble = '';
let onFirst = false; // this try began on the first page, which says it itself
const tryNow = () => {
  trouble = '';
  onFirst = flow.ob === 0;
};
function failed(what, ...said) {
  trouble = what;
  if (!onFirst) tell(...said);
}
export const canKeys = !!(navigator.requestMIDIAccess || navigator.bluetooth);

// What the piano page of the settings shows: which of the two listens, and its name.
const chip = t => {
  const mic = src === 'mic' || (wantMic && !src);
  $('eart').textContent = t || (mic ? 'Microphone' : src === 'screen' ? 'Keyboard on the screen' : 'Not connected');
  $('bykeys').hidden = !canKeys;
  $('bykeys').setAttribute('aria-pressed', byKeys());
  $('bymic').setAttribute('aria-pressed', mic);
  $('deaf').hidden = !mic;
  $('own').hidden = mic; // the game does not sound a piano that it hears by microphone
  $('delay').hidden = !byKeys();
};
const bleLabel = () => bleDev.name || 'Bluetooth keyboard';

// iPhone: 'playback' keeps the band audible with the ring switch on silent
const session = t => {
  try {
    if (navigator.audioSession) navigator.audioSession.type = t;
  } catch (e) {}
};

// iPhones list a "Network Session" port that is never a piano
const midiIn = () =>
  midi
    ? [...midi.inputs.values()].filter(i => i.state !== 'disconnected' && !/network session/i.test(i.name || ''))
    : [];
const noteOnMsg = ({data: [a, m, v], timeStamp}) => {
  const k = a & 240;
  if (k === 144 && v > 0) {
    if (!to.hearing()) keyDown(m, v);
    to.onKey(m, timeStamp, v);
  } else if (k === 128 || k === 144) {
    keyUp(m);
    onOff(m);
    g?.copy?.up?.(m); // a step of an intro that wants it held
  } else if (k === 176 && m === 64) onPedal(v, timeStamp);
};
// the keyboard on the screen: a key goes down, struck so hard, and comes up again
const now = data => noteOnMsg({data, timeStamp: performance.now()});
export const pressed = (m, v) => now([144, m, v]);
export const released = m => now([128, m, 0]);
// change what is listening. Another piano may be set to another octave.
function listen(to) {
  if (to !== src) {
    flow.readShift = 0;
    letGo();
    silence();
  }
  setSrc(to);
  document.body.classList.toggle('keyed', to === 'screen');
  if (to) $('note').hidden = true; // whatever was missing is here now
}
function lost(what, next = 'Connect it again, then play on.') {
  const keys = byKeys();
  listen('');
  chip('');
  to.pianoLost(what, next, keys);
  closeMic();
}
// the list of MIDI inputs, now and whenever it changes
function hook() {
  const list = midiIn();
  list.forEach(i => (i.onmidimessage = noteOnMsg));
  if (src === 'ble' || wantMic) return;
  if (!list.length) {
    if (src === 'midi') lost('MIDI keyboard lost');
    return;
  }
  if (src === 'mic') closeMic();
  listen('midi');
  session('playback');
  const name = list.find(i => !/midiweb/i.test(i.name || ''))?.name;
  chip(name || 'Keyboard');
  to.pianoBack();
}

// Back from another app: the browser may have new inputs for the same piano, and those are not heard yet. One that is gone for good says so itself.
export const again = () => midi && midiIn().length && hook();

// Bluetooth MIDI packet: a header byte, then [time byte, status byte, data...] groups; the status may be left out when it repeats.
const BLE = '03b80e5a-ede8-4b33-a751-6ce34ec4c700';
const BLE_IO = '7772e5db-3868-4112-a1a9-f2669d106bf3';
function bleNotes(d) {
  const out = [];
  let st = 0,
    i = 1;
  while (i < d.length) {
    if (d[i] & 128) {
      i++;
      // clock and the like may come anywhere, and leave the running status as it is
      if (d[i] >= 248) {
        i++;
        continue;
      }
      if (d[i] & 128) st = d[i++];
    }
    const kind = st & 240;
    if (kind === 240) {
      while (i < d.length && !(d[i] & 128)) i++;
      continue;
    }
    const len = kind === 192 || kind === 208 ? 1 : 2;
    if (i + len > d.length) break;
    out.push([st, d[i], d[i + 1]]);
    i += len;
  }
  return out;
}
// false: a keyboard was picked, but it does not answer
async function bluetooth() {
  let dev;
  try {
    dev = await navigator.bluetooth.requestDevice({filters: [{services: [BLE]}]});
  } catch (e) {
    bleNo = e.name === 'NotFoundError'; // no keyboard picked: use the mic, and do not ask again until the keyboard is chosen in the settings
    return;
  }
  try {
    const io = await (await (await dev.gatt.connect()).getPrimaryService(BLE)).getCharacteristic(BLE_IO);
    await io.startNotifications();
    io.addEventListener('characteristicvaluechanged', e => {
      const v = e.target.value;
      bleNotes(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)).forEach(data =>
        noteOnMsg({data, timeStamp: performance.now()}),
      );
    });
    dev.addEventListener('gattserverdisconnected', () => {
      if (bleDev !== dev) return;
      bleDev = null;
      if (src === 'ble') lost('Bluetooth keyboard lost');
    });
    bleDev = dev;
    listen('ble');
    session('playback');
    chip(bleLabel());
  } catch (e) {
    failed('silent', 'The keyboard does not answer', 'Check that it is on, then try again.');
    return false;
  }
}

// one attempt at a time: whoever asks meanwhile waits for the same answer
const single = f => {
  let going;
  return () => (going ??= f().finally(() => (going = null)));
};
export const wire = single(async () => {
  if (!midi && navigator.requestMIDIAccess) {
    try {
      midi = await Promise.race([navigator.requestMIDIAccess(), sleep(20000).then(() => null)]);
      if (midi) midi.onstatechange = hook;
    } catch (e) {
      midi = null;
    }
  }
  if (midi) hook();
});
const ask = () => !src && !wantMic && wire();
// Listen from the start, so that your keys sound at home too. Where the browser would ask you first, it waits for your first tap.
export function greet() {
  addEventListener('click', ask, {once: true, capture: true}); // some apps bring MIDI a little late
  listenFree();
}
// Listen now, but only where the browser does not ask you about it. The first page does this too (first-run.js).
export async function listenFree() {
  let may = '';
  try {
    may = (await navigator.permissions.query({name: 'midi'})).state;
  } catch (e) {} // it does not know the word: then it does not ask either
  if (may !== 'prompt' && may !== 'denied') ask();
}
export const connect = single(async () => {
  tryNow();
  if (src === 'screen') return true; // it asks for nothing
  if (!wantMic) {
    await wire();
    if (!src && !bleNo && navigator.bluetooth?.requestDevice && (await bluetooth()) === false) return false;
  }
  if (src === 'mic' && stream?.getAudioTracks()[0]?.readyState !== 'live') closeMic();
  return src ? true : openMic();
});
async function openMic() {
  let s;
  restKeys();
  try {
    session('play-and-record');
    s = await navigator.mediaDevices.getUserMedia({
      audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false},
    });
  } catch (e) {
    session('playback');
    failed('mic', 'No piano found', noPianoHelp(), 'none');
    return false;
  }
  // a keyboard turned up while the mic prompt was open
  if (src) {
    s.getTracks().forEach(t => t.stop());
    session('playback');
    return true;
  }
  stream = s;
  stream.getAudioTracks()[0].onended = () => {
    if (src === 'mic') lost('The microphone stopped', 'Turn it on again, then play on.');
  };
  // iPhones can change the sample rate when the mic opens, so start a new sound engine after it.
  if (ctx) {
    ctx.close().catch(() => {});
    setCtx(null);
  }
  audio();
  listenTo(stream);
  listen('mic');
  chip('');
  return true;
}
// where a keyboard works, when this browser has no MIDI
export const keysApp = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 ? 'the MIDIWeb Browser app' : 'Chrome';
const framed = () => window.top !== window.self; // a page inside another page may not get the microphone
export const micHelp = () =>
  framed()
    ? 'Open this page in Safari or Chrome and allow the microphone.'
    : "Allow the microphone in your browser's site settings.";
function noPianoHelp() {
  const mic = micHelp();
  if (framed()) return mic;
  return canKeys
    ? `Is your keyboard on, and its cable or Bluetooth connected? Without either: ${mic[0].toLowerCase()}${mic.slice(1)}`
    : `${mic} With a cable or Bluetooth, open this page in ${keysApp()}.`;
}
export function closeMic() {
  if (!stream) return;
  stream.getTracks().forEach(t => t.stop());
  stream = null;
  session('playback');
  if (src === 'mic') {
    listen('');
    chip('');
  }
}

// Play by microphone, or by keyboard: the two buttons in the settings, and on the first screen. The microphone opens when you press Play.
export function useMic() {
  wantMic = true;
  listen('');
  chip('');
}
// Play on the screen, for now. A keyboard that turns up meanwhile takes over (hook).
export function useScreen() {
  wantMic = false;
  closeMic();
  listen('screen');
  chip('');
}
$('bymic').onclick = () => {
  if (!g && !flow.busy && !wantMic && src !== 'mic') useMic();
};
// Only a keyboard, without going on to the microphone. The one on the screen stays until there is one.
export async function useKeys() {
  tryNow();
  wantMic = bleNo = false;
  closeMic();
  if (bleDev?.gatt.connected) {
    listen('ble');
    return chip(bleLabel());
  }
  flow.busy = true;
  chip('Looking…');
  try {
    await wire();
    if (!byKeys() && navigator.bluetooth?.requestDevice) await bluetooth();
  } catch (e) {}
  flow.busy = false;
  if (!byKeys()) chip('No keyboard found');
}
$('bykeys').onclick = () => {
  if (!g && !flow.busy && !byKeys()) useKeys();
};
chip('');

// the sound and the piano. false: one is missing, and the player knows which
export async function wired() {
  rouse();
  if (!(await connect())) return false;
  audio();
  if (seq?.v === HALL) tuneUp(); // the orchestra is wanted after the concert
  await Promise.race([ctx.resume().catch(() => {}), sleep(900)]);
  if (ctx.state === 'running') return true; // if its clock stands still all the same, ticking() sees it
  tell('Sound is asleep', 'Tap for sound', 'sound');
  return false;
}
