// The piano: Web MIDI, Bluetooth MIDI, or the microphone.

import {$, flow, g, setSrc, sleep, src} from '../state.js';
import {audio, ctx, setCtx} from '../sound.js';
import {say, tell} from '../draw/stage.js';
import {amp} from './mic.js';
import {gapT, onMidi, onOff} from '../play/run.js';
import {card} from '../screens/cards.js';
import {stop} from '../screens/pause.js';

export let midi;
export let stream;
export let an;
export let td;
export let wantMic = false;
export let bleDev = null;
export let bleNo = false;
export const canKeys = !!(navigator.requestMIDIAccess || navigator.bluetooth);

// The chip lives in the menu behind the gear. The gear itself says so when the game is on the mic.
export const chip = t => {
  $('eart').textContent = t || 'Find my piano';
  $('ear').dataset.src = src === 'mic' || (wantMic && !src) ? 'mic' : '';
  $('gear').textContent = src === 'mic' ? '⚙ Mic' : '⚙';
};
export const micLabel = () => 'Mic on' + (canKeys ? ' · tap for keyboard' : '');
export const bleLabel = () => 'Bluetooth: ' + (bleDev.name || 'keyboard') + ' · tap for mic';

// iPhone: 'playback' keeps the band audible with the ring switch on silent
export const session = t => {
  try {
    if (navigator.audioSession) navigator.audioSession.type = t;
  } catch (e) {}
};

// iPhones list a "Network Session" port that is never a piano
export const midiIn = () =>
  midi
    ? [...midi.inputs.values()].filter(i => i.state !== 'disconnected' && !/network session/i.test(i.name || ''))
    : [];
export const noteOnMsg = e => {
  const [a, m, v] = e.data,
    k = a & 240;
  if (k === 144 && v > 0) onMidi(m, e.timeStamp, v);
  else if (k === 128 || k === 144) onOff(m);
};
export function lost(what) {
  setSrc('');
  chip('');
  if (g || gapT) stop();
  card(null);
  say(what + ' lost', 'Connect it again, then press Play.');
}
export function hook() {
  const list = midiIn();
  list.forEach(i => (i.onmidimessage = noteOnMsg));
  if (src === 'ble' || wantMic) return;
  if (list.length) {
    if (src === 'mic') closeMic();
    setSrc('midi');
    session('playback');
    {
      const n = (list.find(i => !/midiweb/i.test(i.name || '')) || {}).name;
      chip((n ? 'MIDI: ' + n : 'Keyboard on') + ' · tap for mic');
    }
  } else if (src === 'midi') lost('MIDI keyboard');
}

// Bluetooth MIDI packet: a header byte, then [time byte, status byte, data...] groups; the status may be left out when it repeats.
export const BLE = '03b80e5a-ede8-4b33-a751-6ce34ec4c700';
export const BLE_IO = '7772e5db-3868-4112-a1a9-f2669d106bf3';
export function bleNotes(d) {
  const on = [];
  let st = 0,
    i = 1;
  while (i < d.length) {
    if (d[i] & 128) {
      i++;
      if (i < d.length && d[i] & 128) st = d[i++];
    }
    const kind = st & 240;
    if (kind === 240) {
      while (i < d.length && !(d[i] & 128)) i++;
      continue;
    }
    const len = kind === 192 || kind === 208 ? 1 : 2;
    if (i + len > d.length) break;
    if (kind === 144 && d[i + 1] > 0) on.push(d[i]);
    i += len;
  }
  return on;
}
export async function bluetooth() {
  try {
    const dev = await navigator.bluetooth.requestDevice({filters: [{services: [BLE]}]});
    const io = await (await (await dev.gatt.connect()).getPrimaryService(BLE)).getCharacteristic(BLE_IO);
    io.addEventListener('characteristicvaluechanged', e => {
      const v = e.target.value;
      bleNotes(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)).forEach(m => onMidi(m, performance.now()));
    });
    await io.startNotifications();
    dev.addEventListener('gattserverdisconnected', () => {
      if (bleDev !== dev) return;
      bleDev = null;
      if (src === 'ble') lost('Bluetooth keyboard');
    });
    bleDev = dev;
    setSrc('ble');
    session('playback');
    chip(bleLabel());
  } catch (e) {
    bleNo = true;
  } // no keyboard picked: use the mic, and do not ask again until the chip is tapped
}
export async function wire() {
  if (!midi && navigator.requestMIDIAccess) {
    try {
      midi = await Promise.race([navigator.requestMIDIAccess(), sleep(20000).then(() => null)]);
      if (midi) midi.onstatechange = hook;
    } catch (e) {
      midi = null;
    }
  }
  if (midi) hook();
}
export async function connect() {
  if (!wantMic) {
    await wire();
    if (!src && !bleNo && navigator.bluetooth?.requestDevice) await bluetooth();
  }
  if (src === 'mic' && stream?.getAudioTracks()[0]?.readyState !== 'live') closeMic();
  if (src) return true;
  try {
    session('play-and-record');
    const s = await navigator.mediaDevices.getUserMedia({
      audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false},
    });
    if (src) {
      s.getTracks().forEach(t => t.stop());
      session('playback');
      return true;
    } // a keyboard turned up while the mic prompt was open
    stream = s;
  } catch (e) {
    session('playback');
    tell(
      'No piano found',
      window.top !== window.self
        ? 'Open this page in Safari or Chrome and allow the microphone.'
        : canKeys
          ? 'Turn on your keyboard, or allow the microphone, then press Play.'
          : 'Allow the microphone, then press Play. For a Bluetooth keyboard, open this page in ' +
            (/iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1
              ? 'the MIDIWeb Browser app.'
              : 'Chrome.'),
    );
    return false;
  }
  stream.getAudioTracks()[0].onended = () => {
    if (src !== 'mic') return;
    if (g) stop();
    else closeMic();
    card(null);
    say('The microphone stopped', 'Press Play to turn it on again.');
  };
  // iPhones can change the sample rate when the mic opens, so start a new sound engine after it.
  if (ctx) {
    ctx.close().catch(() => {});
    setCtx(null);
  }
  audio();
  an = ctx.createAnalyser();
  an.fftSize = 16384;
  an.smoothingTimeConstant = 0;
  td = new Float32Array(16384);
  ctx.createMediaStreamSource(stream).connect(an);
  setSrc('mic');
  chip(micLabel());
  return true;
}
export function closeMic() {
  if (!stream) return;
  stream.getTracks().forEach(t => t.stop());
  stream = null;
  an = null;
  session('playback');
  if (src === 'mic') {
    setSrc('');
    chip('');
  }
}

// The chip on the stage swaps between keyboard and microphone.
$('ear').onclick = async () => {
  if (g || flow.busy) return;
  if ((!src && !wantMic) || !canKeys) {
    if (src) return;
    flow.busy = true;
    chip('Looking…');
    try {
      await connect();
    } catch (e) {}
    flow.busy = false;
    if (!src) chip();
    return;
  }
  if (!wantMic && src !== 'mic') {
    wantMic = true;
    setSrc('');
    return chip('Mic next · tap for keyboard');
  }
  wantMic = bleNo = false;
  closeMic();
  if (bleDev?.gatt.connected) {
    setSrc('ble');
    chip(bleLabel());
  } else if (midi) hook();
  if (!src) chip('Keyboard next · tap for mic');
};
export async function roomNoise() {
  let f = 0;
  for (let i = 0; i < 6 && an; i++) {
    an.getFloatTimeDomainData(td);
    for (let m = 57; m < 82; m += 5) f = Math.max(f, amp(m));
    await sleep(50);
  }
  return Math.max(4e-5, Math.min(f, 0.003));
}
