// Why something is still locked: a short list of what opens it, each line with how far you are, and a way there.
// The next line to do is the yellow one. What is done has a tick.

import {$, flow, g} from '../state.js';
import {gigNameOf} from '../content/venues.js';
import {ic, ringPic, thingPic} from '../draw/art.js';
import {learnt, needs, setFor} from '../play/progress.js';
import {rehearse} from '../play/rehearsal.js';
import {money} from '../play/shop.js';
import {openBookings, openShop} from './bookings.js';
import {path} from './home.js';

const some = (n, what) => `${n} ${what}${n === 1 ? '' : 's'}`;
// 'an amplifier', 'headphones'
const a = ({name}) => (name.endsWith('s') ? '' : /^[aeiou]/i.test(name) ? 'an ' : 'a ') + name.toLowerCase();
const lower = s => s[0].toLowerCase() + s.slice(1);

// Of each need: its picture, what it says, how far you are, and where a tap leads. brief: the same for the road.
const LINE = {
  learn({v, left}) {
    const set = setFor(v),
      more = left < set.length ? 'more ' : '';
    return {
      pic: `<i class="day-ring">${ringPic(set.map(learnt))}${ic('sun')}</i>`,
      text: left ? `Learn ${some(left, more + 'lesson')}` : some(set.length, 'lesson') + ' learnt',
      far: left ? `${set.length - left} of ${set.length}` : '',
      brief: some(left, 'lesson'),
      go: rehearse,
    };
  },
  buy: ({thing, done}) => ({
    pic: thingPic(thing.id),
    text: done ? thing.name : `${money() < thing.price ? 'Earn coins for' : 'Buy'} ${a(thing)}`,
    far: done ? '' : `${ic('coin')}${Math.min(money(), thing.price)} of ${thing.price}`,
    brief: lower(thing.name),
    go: () => (money() < thing.price ? openBookings() : openShop(thing.id)),
  }),
  play: ({v}) => ({
    pic: ic('play'),
    text: `Play your ${lower(gigNameOf(v))}`,
    far: '',
    brief: lower(gigNameOf(v)),
    go: path,
  }),
};
const line = n => LINE[n.id](n);

// what is missing for the gig of venue v, in a few words: '2 lessons + amplifier'
export const missing = v =>
  needs(v)
    .filter(n => !n.done)
    .map(n => line(n).brief)
    .join(' + ');

let go = null; // the way of the first line that is not done, while the list is up
export const asking = () => !!go;
export const goFirst = () => go();

function open(head, list) {
  if (g || flow.busy || go) return;
  const lines = list.map(line),
    first = list.findIndex(n => !n.done);
  document.body.insertAdjacentHTML(
    'beforeend',
    `<dialog id="needs" aria-label="${head}"><button class="round" data-need="-1" aria-label="Close">${ic('close')}</button><h2>${head}</h2>${lines
      .map(
        ({pic, text, far}, i) =>
          `<button data-need="${i}" class="${list[i].done ? 'done' : i === first ? 'first' : ''}"${list[i].done ? ' disabled' : ''}><em>${pic}</em><b>${text}</b><span>${far}</span>${ic(list[i].done ? 'ok' : 'next')}</button>`,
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

// the locked gig of venue v
export const askGig = v => open(`Before the ${lower(gigNameOf(v))}`, needs(v));
// the bookings, while they are closed
export const askBookings = () => open('Before your first booking', [...needs(0), {id: 'play', v: 0}]);
