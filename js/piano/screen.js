// A small keyboard on the screen, for who has no piano at hand and wants to try the game. Its keys go the way of a MIDI keyboard's (input.js): they sound, and they are judged.
// It has two octaves round middle C, and one more where the screen is wide. It is up only while it is what the game listens to (body.keyed), and the page is then that much lower (style.css).

import {$, flow, g, to} from '../state.js';
import {onTurn, win} from '../screens/edges.js';
import {pressed, released} from './input.js';

const LOW = 48, // C under middle C
  BLACK = [1, 3, 6, 8, 10],
  SOUND = 80; // a finger on glass is always as loud

document.documentElement.insertAdjacentHTML(
  'beforeend',
  `<section id="glass" aria-label="Keyboard on the screen"><p>Only to try it: the game is made for a real piano.<button>I have a piano</button></p><div></div></section>`,
);
const box = $('glass'),
  keys = box.querySelector('div');

function draw() {
  const high = win.up ? 72 : 83,
    white = [];
  let html = '';
  for (let m = LOW; m <= high; m++) {
    const black = BLACK.includes(m % 12);
    if (!black) white.push(m);
    html += `<i data-m="${m}"${black ? ` class="black" style="--at:${white.length}"` : ''}>${m === 60 ? 'C' : ''}</i>`;
  }
  if (keys.dataset.high === '' + high) return;
  keys.dataset.high = high;
  keys.style.setProperty('--n', white.length);
  keys.innerHTML = html;
}
draw();
onTurn(draw);

// each finger holds a key of its own
const fingers = new Map();
const lift = e => {
  const key = fingers.get(e.pointerId);
  if (!key) return;
  fingers.delete(e.pointerId);
  key.classList.remove('down');
  released(+key.dataset.m);
};
keys.onpointerdown = e => {
  const key = e.target.closest('[data-m]');
  if (!key) return;
  lift(e);
  fingers.set(e.pointerId, key);
  key.classList.add('down');
  pressed(+key.dataset.m, SOUND);
};
for (const end of ['pointerup', 'pointercancel']) addEventListener(end, lift);
box.oncontextmenu = e => e.preventDefault(); // a long press is a long note

// to the page with the ways to connect one
box.querySelector('button').onclick = () => {
  if (g || flow.busy) to.pause(true);
  else to.ob(0);
};
