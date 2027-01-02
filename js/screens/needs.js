// Why something is still locked: a short list of what opens it, each line with how far you are, and a way there.
// The next line to do is the yellow one. What is done has a tick.

import {$, flow, g, to} from '../state.js';
import {STYLE} from '../content/own.js';
import {short} from '../content/pieces.js';
import {gigInText} from '../content/venues.js';
import {ic, starPic} from '../draw/art.js';
import {lastOpen, needs, played, tuneOf} from '../play/progress.js';
import {needed} from '../play/score.js';
import {rehearse, rehearseBig, rehearseSong} from '../play/rehearsal.js';
import {openWriting} from '../play/write.js';
import {many} from '../util.js';

// Of each need: its picture, what it says, how far you are, and where a tap leads.
const LINE = {
  // the star it has on the road, and what one that was played still takes: right notes are enough to go on
  learn({l}) {
    const tune = tuneOf(l),
      n = tune.ev.length,
      had = played(l);
    return {
      pic: starPic('', ''),
      hollow: had,
      text: l.nick,
      far: had ? `needs ${needed(n)} of ${n} notes` : '',
      go: () => rehearse(l, true),
    };
  },
  // some may be played through
  lessons: ({n, all}) => ({
    pic: starPic('ok', '', true),
    text: `${many(n, 'lesson')} ${all ? 'learned' : 'done'}`,
    far: '',
  }),
  big: ({p, n, of, done}) => ({
    pic: starPic(done ? 'ok' : 'tune', '', done),
    text: done ? `${short(p)} learned` : `Learn ${short(p)}`,
    far: done ? '' : `${n} of ${of} steps`,
    go: () => rehearseBig(lastOpen(), true),
  }),
  song({own, written, done}) {
    const {name} = STYLE[own],
      text = !written ? 'Write your own song' : (done ? 'Your song' : 'Rehearse your song') + (name && `, ${name}`);
    return {
      pic: ic(written ? 'tune' : 'pen'),
      text,
      far: '',
      go: written ? () => rehearseSong(lastOpen(), true) : () => openWriting(to.path),
    };
  },
  play: ({v}) => ({
    pic: ic('play'),
    text: `Play your ${gigInText(v)}`,
    far: '',
    go: to.path,
  }),
};
const line = n => LINE[n.id](n);

let go = null; // the way of the first line that is not done, while the list is up
export const asking = () => !!go;
export const goFirst = () => go();

// A list over the page. lines: as LINE makes them, with done for what has a tick. first: the place of the yellow one. cls: for style.css
export function listOf(head, lines, first, cls = '') {
  if (g || flow.busy || go) return;
  document.body.insertAdjacentHTML(
    'beforeend',
    `<dialog id="needs" class="${cls}" aria-label="${head}"><button class="round" data-need="-1" aria-label="Close">${ic('close')}</button><h2>${head}</h2>${lines
      .map(
        ({pic, text, far, hollow, done}, i) =>
          `<button data-need="${i}" class="${done ? 'done' : i === first ? 'first' : ''}"${done ? ' disabled' : ''}>${pic ? `<em${hollow ? ' class="hollow"' : ''}>${pic}</em>` : ''}<b>${text}</b><span>${far}</span>${ic(done ? 'ok' : 'next')}</button>`,
      )
      .join('')}</dialog>`,
  );
  const box = $('needs');
  const leave = () => {
    go = null;
    box.remove();
  };
  const take = i => {
    leave();
    lines[i].go();
  };
  go = () => take(first);
  box.onclose = leave;
  box.onclick = e => {
    const i = e.target === box ? -1 : +(e.target.closest('[data-need]')?.dataset.need ?? -2);
    if (i === -1) leave();
    else if (i >= 0) take(i);
  };
  box.showModal();
  box.querySelector('.first').focus();
}

const open = (head, list) =>
  listOf(
    head,
    list.map(n => ({...line(n), done: n.done})),
    list.findIndex(n => !n.done),
  );

// the locked gig of venue v
export const askGig = v => open(`Before the ${gigInText(v)}`, needs(v));
// the bookings, while they are closed
export const askBookings = () => open('Before your first booking', [...needs(0), {id: 'play', v: 0}]);
