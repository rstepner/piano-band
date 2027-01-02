// The name of your band, and the page that asks for it: once, when the first member has joined (meet() in play/finish.js), and for a save from before there were names at the end of its next day (signs() in play/rehearsal.js).
// It is asked anew only by a tap on the name on your profile (home.js). It stands on the van, on the card of each gig and on the hall of the map.
// What you type is yours: it goes into the save and nowhere else, and on the page only through esc().

import {$, save, store} from '../state.js';
import {ROOM} from '../content/venues.js';
import {esc, tableau} from '../draw/art.js';
import {band} from '../draw/people.js';
import {onTurn} from './edges.js';

// three of them are drawn by chance. None has more letters than MOST
const NAMES = [
    'The Garage Keys',
    'Loose Strings',
    'Second Verse',
    'Left Hand Club',
    'The Late Pickup',
    'Three Chords',
  ],
  SHOWN = 3,
  MOST = 20; // letters

const tidy = s => [...String(s ?? '').trim()].slice(0, MOST).join('').trim();
// '' for none. It is as it was typed, so give it to esc() before it goes into the page as HTML.
export const bandName = () => tidy(save.bandName);
// about how wide a name is in the bold type of the game, for a letter as high as 1
export const wide = name =>
  [...name].reduce(
    (w, c) =>
      w +
      (/[ijlI .,'!|]/.test(c) ? 0.33 : /[MWmw@]/.test(c) || c > '\u2e80' ? 1 : c === c.toLowerCase() ? 0.6 : 0.72),
    0,
  );

const draw3 = () => {
  const left = [...NAMES];
  return Array.from({length: SHOWN}, () => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
};

export const naming = () => !!$('bandname');
// never asked before, and there is a band
export const askName = () => save.bandName === undefined && band() > 0 && nameBand();
// The page itself. then(): what comes after it. Later, which is Back when there is a name already, and an empty field change nothing, and it does not come by itself again.
export function nameBand(then) {
  if (naming()) return;
  const had = bandName();
  document.body.insertAdjacentHTML(
    'beforeend',
    `<dialog id="bandname" aria-labelledby="bandnameh"><div class="stand"></div><form><h2 id="bandnameh" tabindex="-1" autofocus>What is your band called?</h2><div class="ideas">${draw3()
      .map(x => `<button type="button" aria-pressed="false">${x}</button>`)
      .join('')}</div><input aria-label="The name of your band" maxlength="${MOST}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Or type your own" value="${esc(had)}"><button class="main">Take this name</button><button type="button" class="later">${had ? 'Back' : 'Later'}</button></form></dialog>`,
  );
  const box = $('bandname'),
    form = box.querySelector('form'),
    field = box.querySelector('input'),
    ideas = [...box.querySelectorAll('.ideas button')];
  const mark = () => ideas.forEach(b => b.setAttribute('aria-pressed', b.textContent === field.value));
  const leave = text => {
    const name = tidy(text);
    save.bandName = name || had;
    store();
    box.remove();
    then?.();
  };
  ideas.forEach(
    b =>
      (b.onclick = () => {
        field.value = b.textContent;
        mark();
      }),
  );
  field.oninput = mark;
  // The keyboard of the phone is up: style.css leaves only what you need then. It stays so, as a button that moved away under your finger would not be pressed.
  field.onfocus = () => box.classList.add('typing');
  form.onsubmit = e => {
    e.preventDefault();
    leave(field.value);
  };
  box.querySelector('.later').onclick = () => leave('');
  box.onclose = () => leave(''); // the Escape key
  box.showModal();
  stand();
}
// you and your band, as large as there is room
function stand() {
  const el = $('bandname')?.querySelector('.stand');
  if (el?.clientHeight) el.innerHTML = tableau(ROOM, [el.clientWidth, el.clientHeight], band());
}
onTurn(stand);
