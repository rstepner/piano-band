// Your account, where your progress is kept: the page behind the button on your profile, and when it is saved. It never opens by itself, but for a sign-in that was under way.
// A code and no link: a link in an email opens in another browser than the one you play in.

import {$, SAVED, closeStore, flow, g, isOld, onStore, to} from '../state.js';
import {newSongs} from '../content/added.js';
import {VENUE} from '../content/venues.js';
import {esc, ic} from '../draw/art.js';
import {starsOf} from '../play/progress.js';
import {me, note, on, pick, sendCode, signIn, signOut, sync, waiting} from '../sync.js';
import {idle} from './fresh.js';
import {menu} from './menu.js';

const HOUR = 36e5; // as long as a code is good
const step = () =>
  me().refresh ? (me().pick === 'ask' ? 'ask' : 'in') : Date.now() - me().sent < HOUR ? 'code' : 'email';

const field = (name, label, more) => `<label>${label}<input name="${name}" required ${more}></label>`;
const PAGE = {
  email: ({email, user}) => ({
    head: user ? 'Sign in again' : 'Account',
    text: 'Sign in with a code by email, and your progress is kept on all your devices.',
    form: field(
      'email',
      'Your email',
      `type="email" autocomplete="email" value="${esc(email || '')}"${user ? ' readonly' : ''}`,
    ),
    go: 'Send the code',
  }),
  code: ({email}) => ({
    head: 'Type the code',
    text: `It is on its way to ${esc(email)}. That can take a minute.`,
    form: field(
      'code',
      'The code',
      // Apple's keyboard offers a code from Mail for a field that says it is one
      'id="one-time-code" inputmode="numeric" autocomplete="one-time-code" pattern="\\s*[0-9]{6,10}\\s*"',
    ),
    go: 'Sign in',
    other: 'Send a new code',
  }),
  ask: ({email}) => ({
    head: 'You have saved progress',
    text: `${esc(email)} was used here before. Load that progress, and what you played in this browser is added to it. Or start new, without it.`,
    form: '',
    go: 'Load saved progress',
    other: 'Start new',
    to: 'sure',
  }),
  sure: () => ({
    head: 'Start new?',
    text: 'The saved progress is deleted for good. Only what you played in this browser is kept.',
    form: '',
    go: 'Delete it and start new',
    other: 'Go back',
    to: 'ask',
  }),
  in: ({email, rev}) => ({
    head: 'Account',
    text: rev
      ? `Your progress is kept for ${esc(email)}. Sign in with the same email on another device.`
      : `You are signed in as ${esc(email)}. Your progress is not saved yet, it goes along as soon as it can.`,
    form: '',
    go: 'Sign out',
  }),
};
function wrong({status}, at) {
  if (!status) return 'No connection. Try again.';
  if (status === 429) return 'Too many tries. Wait a few minutes.';
  if (status >= 500) return 'That did not work. Try again later.';
  return at === 'code' ? 'That code is wrong or too old.' : 'We cannot send a code to this email.';
}

function open() {
  if (g || flow.busy || $('keep')) return;
  menu(false);
  document.body.insertAdjacentHTML('beforeend', '<dialog id="keep" aria-labelledby="keeph"></dialog>');
  const box = $('keep');
  box.onclose = () => {
    if (me().sent) note({sent: 0});
    box.remove();
  };
  draw(box);
  box.showModal();
}
function draw(box, at = step()) {
  const {head, text, form, go, other, to} = PAGE[at](me());
  box.innerHTML = `<button class="round" aria-label="Close">${ic('close')}</button><h2 id="keeph">${head}</h2><p>${text}</p><form>${form}<p role="alert"></p><button class="${['in', 'sure'].includes(at) ? '' : 'main'}">${go}</button>${other ? `<button type="button" class="other">${other}</button>` : ''}</form>`;
  const f = box.querySelector('form'),
    say = t => (box.querySelector('[role=alert]').textContent = t);
  box.querySelector('.round').onclick = () => box.close();
  if (other)
    box.querySelector('.other').onclick = () => {
      if (at === 'code') note({sent: 0});
      draw(box, to);
    };
  f.querySelector('input')?.focus();
  f.onsubmit = async e => {
    e.preventDefault();
    const b = f.querySelector('button');
    if (b.disabled) return;
    b.disabled = true;
    say('');
    try {
      if (at === 'email') await sendCode(f.email.value.trim());
      else if (at !== 'in') {
        if (at === 'code') await signIn(f.code.value.trim());
        else pick(at === 'sure');
        label();
        // It may load the page anew, with what you had. Not when you went on to play meanwhile.
        if (!(await sync(() => !g && !flow.busy))) later(5000);
      } else if (!(await signOut())) throw {};
      if (box.isConnected) draw(box);
    } catch (e) {
      say(wrong(e, at));
      b.disabled = false;
    }
  };
}

// The button on your profile (home.js): who is signed in, with a tick when the progress is saved. After your first gig it says what it is for.
const gigged = () => VENUE.some((_, v) => starsOf('gig' + v));
function label() {
  const b = $('keepb'),
    {email, refresh, user, rev} = me();
  if (!b) return;
  b.innerHTML = `${ic('you')}<span>${refresh ? esc(email) : user ? 'Sign in again' : gigged() ? 'Keep your progress: sign in' : 'Sign in'}</span>${refresh && rev ? ic('ok') : ''}`;
  b.onclick = open;
  b.hidden = false;
}

let timer;
function later(ms) {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const before = me().pick;
    await sync(idle);
    label();
    // there was no network when you signed in, so the saved progress is only found now
    if (me().pick === 'ask' && before !== 'ask') $('keep') ? draw($('keep')) : home();
  }, ms);
}
function home() {
  if (waiting) later(0);
  const {user, sent, pick} = me();
  if (!idle()) return;
  if (pick === 'ask') return open(); // nothing is saved until you choose
  if (user) return;
  if (Date.now() - sent < HOUR) open(); // the phone dropped the page while you were reading the email
}

// Another tab stored something or signed out, so what is remembered here is old. Never while you play.
const renew = () => (isOld() || newSongs()) && idle() && !flow.busy && location.reload();
addEventListener('storage', e => {
  if ((e.key === SAVED || e.key === null) && e.newValue === null) closeStore(); // whoever plays next begins without it
  renew();
});
document.addEventListener('visibilitychange', renew);
new MutationObserver(() => setTimeout(renew, 1500)).observe(document.body, {attributeFilter: ['data-at']});
renew(); // another tab may have stored something while this page was still loading, before it listened

if (on) {
  to.account = label;
  label();
  onStore(() => later(3000)); // a few things are stored at the end of a piece: once is enough
  addEventListener('online', () => later(0));
  document.addEventListener('visibilitychange', () => later(0)); // before you leave, and when you come from another device
  // every time you come home, once the road has moved on
  new MutationObserver(() => setTimeout(home, 1500)).observe(document.body, {attributeFilter: ['data-at']});
  later(0);
  setTimeout(home, 1500);
}
