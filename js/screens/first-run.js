// First run: your piano, then the dream.

import {$, byKeys, flow, save, src, store, to} from '../state.js';
import {rouse, tuneUp} from '../sound.js';
import {fetchArt, ic, pianoPic} from '../draw/art.js';
import {
  canKeys,
  connect,
  keysApp,
  listenFree,
  micHelp,
  trouble,
  useKeys,
  useMic,
  useScreen,
  wantMic,
  wire,
} from '../piano/input.js';
import {LESSONS} from '../content/lessons.js';
import {DREAMING, decide, dream, dreamHall, obEnd, onward} from '../play/dream.js';
import {rehearse} from '../play/rehearsal.js';
import {onTurn} from './edges.js';
import '../chase/chase.js'; // its page has to be there, see covers
import '../chase/sprint.js'; // and so has this one
import {front} from './front.js';
import {menu} from './menu.js';

// two octaves of a keyboard, with one key to press
const KEYS = Array.from({length: 14}, (_, i) => i);
const PRESS = `<svg class="hit" viewBox="0 0 412 142" aria-hidden="true"><rect width="412" height="142" rx="16" fill="#35102e"/>${KEYS.map(
  i =>
    `<rect class="${i === 7 ? 'hk' : ''}" x="${10 + i * 28}" y="8" width="28" height="126" rx="3" fill="#fff6ea" stroke="#35102e" stroke-width="2"/>`,
).join(
  '',
)}${KEYS.map(i => (i === 13 || [2, 6].includes(i % 7) ? '' : `<rect x="${29 + i * 28}" y="6" width="18" height="78" rx="2" fill="#35102e"/>`)).join('')}</svg>`;

// What to do, and the ways to play, each with a line that says who it is for. Where the browser can't use a keyboard, it says which one can.
// failed: what was tried just now: 'piano' none was found, 'silent' it does not answer, 'mic' the microphone is off. Then it says what to look at, and the other ways are there still.
const CHECK = [
  'Turn the keyboard on. If the browser asks about MIDI, allow it.',
  'By cable: from the square USB port of the keyboard to this device.',
  'By Bluetooth: close other music apps, as only one can use it.',
];
const SILENT = ['Turn it off and on again.', CHECK[2], 'Then tap Try again and pick it once more.'];
const checks = (h, list) => `<h2>${h}</h2><ul role="status">${list.map(t => `<li>${t}</li>`).join('')}</ul>`;
const head = failed =>
  failed === 'piano'
    ? checks('No keyboard found', CHECK)
    : failed === 'silent'
      ? checks('The keyboard does not answer', SILENT)
      : failed === 'mic'
        ? `<h2>The microphone is off</h2><p role="status">${micHelp()}</p>`
        : '<h2>Learn piano with a band</h2><p role="status">Play on your own piano. The game listens, shows you what to play, and a band joins in.<br>How do you want to play?</p>';
function pianos(failed) {
  const mic = !canKeys || wantMic,
    way = (id, sign, name, line, main) =>
      `<button${main ? ' class="main"' : ''} data-ob="${id}">${ic(sign)}<span>${name}<small>${line}</small></span></button>`,
    keys = canKeys
      ? way(
          'piano',
          ...(failed && failed !== 'mic' ? ['again', 'Try again'] : ['piano', 'Keyboard']),
          'By USB cable or Bluetooth',
          !mic,
        )
      : '',
    ways = [
      keys,
      way(
        'mic',
        ...(failed === 'mic' ? ['again', 'Try again'] : ['mic', 'Microphone']),
        'For any other piano',
        mic,
      ),
      way('screen', 'right', 'No piano here', 'Try it on the screen'),
    ];
  return `${head(failed)}<div class="pianos">${(mic ? [ways[1], ways[0], ways[2]] : ways).join('')}</div>${canKeys ? '' : `<p>Piano with a USB cable or Bluetooth? This browser can't hear it. Open this page in ${keysApp()}.</p>`}`;
}
// where it goes from the page of the piano: who plays already goes back to the first screen
const beyond = () => (save.ob ? DREAMING + 1 : DREAMING);
let since = 0; // when the page came up: a key that is still coming in, or the one that tries the piano, chooses nothing
const HEARD = 1000; // ms that the page of the piano says that it hears yours
let heard = 0; // the timer of that
export function ob(k, failed) {
  flow.ob = k;
  since = performance.now();
  clearTimeout(heard);
  heard = 0;
  const o = $('ob');
  o.hidden = false;
  menu(false);
  tuneUp(); // the orchestra plays as soon as the dream begins
  if (k === 0) {
    fetchArt(dreamHall()); // the hall comes next
    const off = failed === 'piano' || failed === 'silent',
      back = save.ob // who is new has no way past this page but the three of it
        ? `<button class="round back" data-ob="skip" aria-label="Back">${ic('back')}</button>`
        : '';
    o.innerHTML = `<div class="find${off ? ' none' : ''}">${failed === 'mic' ? '' : pianoPic(off)}${pianos(failed)}</div>${back}`;
    if (!save.ob) listenFree(); // a key of a piano that is there already is an answer too (obKey)
  } else if (k === DREAMING) {
    // The hall. Who is new chooses: the first lesson, which is what any key of the piano does, or the test, which has the lowest one. Who comes back for the test only presses a key.
    o.innerHTML = save.ob
      ? `<button class="hall" data-ob="aud" aria-label="Play the piano">${dreamHall()}${PRESS}</button><div class="quiz"><p>Play what you can, to find your level. Any speed is fine, if you keep it even. A long wait counts as a slip.<small>Press any key to start.</small></p><button data-ob="skip">Skip</button></div>`
      : `<div class="hall">${dreamHall()}</div><div class="quiz new"><div><button class="main" data-ob="skip">I'm new to piano</button><p>Play your first tune in a few minutes. No music reading needed.</p></div><div><button data-ob="aud">Find my level</button><p>For people who can already read notes and play a tune. Any speed is fine, if you keep it even. A long wait counts as a slip.</p></div><p>One day you play here. It starts in your garage.${wantMic || src === 'mic' ? '<small>The microphone cannot hear wrong keys, and in a chord only the top note.</small>' : ''}</p></div>`;
    if (!src && !wantMic) wire();
  } else {
    const fresh = !save.ob;
    obEnd();
    if (!fresh) return front();
    save.ob = 1;
    store();
    rehearse(LESSONS[0]);
  }
}
onTurn(() => flow.ob === DREAMING && $('ob').querySelector('[data-ob=aud]') && ob(flow.ob));

// The setup, the warm-up page, the chase and the sprint cover the game: Tab and a screen reader must not reach what is under them.
// Not what can come over them, as #note. It follows the pages themselves, so every way out of them undoes it.
const covers = [$('ob'), $('warm'), $('chase'), $('sprint')];
const cover = () => {
  const on = covers.some(e => !e.hidden);
  for (const id of ['app', 'card', 'setup', 'hm', 'profile', 'bell', 'menu', 'pz', 'on']) $(id).inert = on;
};
for (const e of covers) new MutationObserver(cover).observe(e, {attributeFilter: ['hidden']});

$('ob').onclick = async e => {
  const b = e.target.closest('[data-ob]');
  if (!b) return;
  const a = b.dataset.ob;
  if (a === 'skip') {
    rouse();
    return ob(flow.ob ? flow.ob + 1 : beyond());
  }
  if (a === 'screen') {
    useScreen();
    rouse();
    return ob(beyond());
  }
  if (a === 'piano' || a === 'mic') {
    rouse();
    const mic = a === 'mic',
      there = () => (mic ? src === 'mic' : byKeys());
    if (!there()) {
      $('note').hidden = true;
      b.classList.add('busy');
      b.querySelector('.ic').outerHTML = ic('seek');
      try {
        if (mic) useMic();
        await (mic ? connect() : useKeys());
      } catch (e) {}
      if (flow.ob !== 0) return;
    }
    return src && (mic || there()) ? ob(beyond()) : ob(0, trouble || a);
  }
  if (a === 'aud') {
    rouse();
    return dream();
  }
  if (a === 'on') return onward();
  if (a === 'low' || a === 'stay') return decide(a === 'low');
};
// A key of the piano before the test (onkey.js). On the page of the piano it says that it is heard, and goes on. In the hall it chooses.
export function obKey(m) {
  if (flow.ob === 0 && byKeys() && !flow.busy && !heard) {
    $('ob').querySelector('h2').textContent = 'We hear your piano!';
    heard = setTimeout(() => ob(beyond()), HEARD);
    return;
  }
  if (flow.ob !== DREAMING || flow.busy || performance.now() - since < 1200) return;
  if (save.ob || m <= 36) return dream();
  rouse();
  ob(DREAMING + 1);
}
to.ob = ob;
