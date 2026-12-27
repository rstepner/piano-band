// The result, and the Play, Next and Again buttons.

import {$, cur, flow, g, md, save, setSeq, store} from '../state.js';
import {song} from '../music.js';
import {LESSONS, lesson, nick} from '../content/lessons.js';
import {piece, short} from '../content/pieces.js';
import {groupOf} from '../content/songbook.js';
import {HALL, VENUE, venueOf} from '../content/venues.js';
import {ic, placePic, ringPic, roadPic, roadY, starPic, tableau} from '../draw/art.js';
import {MEMBERS, member, shadow} from '../draw/people.js';
import {band, say} from '../draw/stage.js';
import {begin} from '../play/copy.js';
import {lifted} from '../play/keys.js';
import {how, pm, slipBars, tempo} from '../play/modes.js';
import {play} from '../play/run.js';
import {between, counted, goOn, offRehearsal, partOver} from '../play/rehearsal.js';
import {joins, missedNotes} from '../play/finish.js';
import {PASS, dotsOf, earn, gigPassed, isOpen, near} from '../play/progress.js';
import {finale} from '../play/finale.js';
import {count} from '../play/score.js';
import {gig, putUp} from '../play/sets.js';
import {joined} from '../scenes/scenes.js';
export {met} from '../scenes/scenes.js';
import {performAgain} from '../play/bookings.js';
import {countUp, highKey, openBookings} from './bookings.js';
import {onTurn, win} from './edges.js';
import {FIRST, at, garageNext, homeOn, path, stepsDone, tapStop, setHomeOn, view} from './home.js';
import {choosing, startSet} from './setlist.js';

export const idle = () => say(short(cur));

// a piece that is no longer there
if (groupOf(save.piece) < 0) save.piece = 'L1';

export const buttons = () => {
  const l = ['part', 'lesson', 'first'].includes(flow.pending) && lesson(),
    steps = l && stepsDone(l);
  // the steps of the lesson so far go round Next
  $('play').innerHTML =
    (steps ? ringPic(steps, flow.part) : '') + `<i class="go">${ic(flow.pending ? 'next' : 'play')}</i>`;
  $('play').setAttribute(
    'aria-label',
    (flow.pending ? 'Next' : 'Play') + (steps ? `, ${count(steps)} of ${steps.length} steps done` : ''),
  );
  $('again').hidden = !flow.pending;
};

// what covers the music goes: home, the keys, the result
export function card() {
  $('res').hidden = true;
  setHomeOn(false);
  delete $('card').dataset.home;
  $('card').hidden = true;
}

// the result: your stars over the band, Again and Next
document.body.insertAdjacentHTML('beforeend', '<section id="res" hidden aria-label="Result"></section>');
// Each star has the sign of what it is for, so one that is missing says what to work on.
export const STARS = [
  ['aim', 'Right first time'],
  ['even', 'Steady'],
  ['long', 'Long notes held'],
];

// Who comes next: a shadow that takes on its colours from the feet up, with a dot for each thing that brings them: the sign of the skill, gold once it is done. What this run did pops in.
// Nobody is shown when all are in, or when the next one cannot be found yet.
let had = MEMBERS.map((_, i) => dotsOf(i)); // the dots at the last result
function nextMember() {
  const was = had,
    i = band();
  had = MEMBERS.map((_, k) => dotsOf(k));
  if (i === MEMBERS.length || !near(i)) return '';
  const {name, icon, dots} = MEMBERS[i],
    [left, top, w, h] = [-60, -166, 120, 170],
    lit = (h * had[i]) / dots, // so much of them has its colours
    dot = (_, k) => `<i class="${k < had[i] ? 'ok' : ''}${k >= was[i] && k < had[i] ? ' pop' : ''}">${ic(icon)}</i>`;
  return (
    `<div class="nm" role="img" aria-label="Next: ${name.toLowerCase()}, ${had[i]} of ${dots}"><svg viewBox="${left} ${top} ${w} ${h}">${shadow(i)}` +
    (lit
      ? `<svg x="${left}" y="${top + h - lit}" width="${w}" height="${lit}" viewBox="${left} ${top + h - lit} ${w} ${lit}">${member(i)}</svg>`
      : '') +
    `</svg>` +
    `<div>${Array.from({length: dots}, dot).join('')}</div></div>`
  );
}

// The bars to work on, cut out of the page you just played: from the first one that went wrong as far as they stand together on its line.
function missed() {
  const bars = slipBars(cur, how(cur).hand),
    all = [...$('score').querySelectorAll('.bar')],
    line = b => all[b]?.closest('.sys');
  if (!all[bars[0]] || how(cur).slip) return '';
  let last = bars[0];
  while (bars.includes(last + 1) && line(last + 1) === line(last)) last++;
  const num = (b, k) => +all[b].getAttribute(k),
    sys = line(last).cloneNode(true),
    x = num(bars[0], 'x'),
    w = num(last, 'x') + num(last, 'width') - x,
    y = num(last, 'y') - 14,
    h = num(last, 'height') + 28;
  sys.removeAttribute('transform');
  sys.style.display = '';
  sys.querySelectorAll('.bar, .fence').forEach(e => e.remove());
  sys.querySelectorAll('.ev').forEach(e => e.classList.toggle('slip', missedNotes.has(+e.dataset.i)));
  return `<svg class="missed" viewBox="${x - 22} ${y} ${w + 44} ${h}" role="img" aria-label="Bars to work on: ${bars.map(b => b + 1).join(', ')}"><svg x="${x - 1}" y="${y}" width="${w + 2}" height="${h}" viewBox="${x - 1} ${y} ${w + 2} ${h}">${sys.outerHTML}</svg><path d="M${x - 4} ${y + 5}h-12v${h - 10}h12M${x + w + 4} ${y + 5}h12v${h - 10}h-12"/></svg>`;
}

// A piece of the road under the picture, at the end of a level or a gig: what you just finished, large and with its stars under it, and what comes next, under the Next button.
// before and after: what stands beside the two, [a picture of it]. The numbers are those of the page as it is drawn: 932 wide on its side, 430 upright.
const TICK = '<i class="tick">' + ic('ok') + '</i>';
function little({done, name, next, to}, near) {
  const at = win.up ? [-20, 120, 300, 400] : [84, 320, 590, near ? 690 : 760],
    put = (x, cls, html) =>
      `<div class="${cls}" style="left:calc(${x} * var(--u));top:calc(${roadY(x, 1).toFixed(1)} * var(--u))">${html}</div>`,
    sign = v => `<svg viewBox="-46 -40 92 80" aria-hidden="true">${placePic(v)}</svg>`;
  return (
    `<div class="little"><svg class="line" viewBox="0 0 932 1" aria-hidden="true">${roadPic(-900, 1900, at[2], 1)}</svg>` +
    (win.up ? '' : put(at[0], 'small', TICK)) +
    put(at[1], 'large', done) +
    put(at[3], 'small', to === null ? '' : typeof to === 'number' ? sign(to) : '<i class="open"></i>') +
    `<h2 style="left:calc(${at[1]} * var(--u))">${name}</h2><h3 style="left:calc(${at[2]} * var(--u))">${next}</h3></div>`
  );
}
// what is over and what comes next, when Next goes to the road from here
function over(v, crowd, won) {
  if (crowd) {
    const {gigName = `${VENUE[v].name} gig`} = VENUE[v];
    return (
      count(won) >= PASS &&
      v + 1 < VENUE.length && {done: starPic('tune', '', true), name: gigName, next: VENUE[v + 1].name, to: v + 1}
    );
  }
  const l = lesson(),
    after = LESSONS[LESSONS.indexOf(l) + 1];
  if (!l || flow.pending !== 'lesson' || !after || !isOpen(venueOf(after.id))) return;
  const v2 = venueOf(after.id);
  return {done: TICK, name: nick(l), next: nick(after), to: LESSONS[LESSONS.indexOf(after) + 1] ? '' : v2};
}

// won: which of the three stars. crowd: a gig, [stayed, room]
// signs: how the tune was touched, see touched() in touch.js
let last = null; // what is up, to draw it again when the phone is turned
// pay: a booking, the coins it brought
export function result(won, crowd, v, signs, pay) {
  if (partOver()) return;
  const bars = song(cur) && !crowd && pay === undefined && count(won) < PASS ? missed() : '';
  last = {won, crowd, v: v ?? venueOf(save.piece), signs, bars, pay, next: pay === undefined ? nextMember() : ''};
  put();
  if (pay) countUp($('res').querySelector('.pay b'), pay);
  $('res').hidden = false;
  if (how(cur).slip) md.slip = false; // Again is the whole tune
  ui();
  meet();
}
function put() {
  const {won, crowd, v, signs, bars, pay, next} = last,
    res = $('res'),
    n = count(won),
    well = n >= PASS,
    job = pay !== undefined,
    end = !bars && !job && over(v, crowd, won),
    more = !job && song(cur) && !crowd && well && how(cur).lead && lifted(cur) > tempo(cur);
  // the buttons lie among them, where style.css puts them for this kind of result
  document.body.dataset.kind = job ? 'paid' : end ? 'end' : bars ? 'weak' : more ? 'faster' : well ? 'step' : 'again';
  res.innerHTML =
    `<div class="rp">${tableau(v, [win.w, win.h * 0.51], band(), {up: well, dim: !well && !job, crowd: job})}</div>` +
    `<div class="under">${end ? little(end, !!next) : ''}${bars}<div class="won">${STARS.map(([icon, what], i) => starPic(icon, `${what}: ${won[i] ? 'star' : 'no star'}`, won[i])).join('')}${(
      signs || []
    )
      .map(
        ([icon, what, ok]) => `<span class="touch">${starPic(icon, `${what}: ${ok ? 'yes' : 'not yet'}`, ok)}</span>`,
      )
      .join('')}</div>${pay ? `<div class="pay">${ic('coin')}<b>+${pay}</b></div>` : ''}${next}</div>`;
  $('faster').hidden = !more || !!end;
  if (more) {
    $('faster').innerHTML = `${ic('bpm')}${tempo(cur)} to ${lifted(cur)}`;
    $('faster').setAttribute('aria-label', `Again, faster: ${lifted(cur)} beats a minute`);
  }
  $('missed').hidden = !bars;
  if (!flow.pending) $('play').innerHTML = `<i class="go">${ic('again')}</i>`; // nothing comes next: the one button plays it again
}
onTurn(() => !$('res').hidden && put());

export const meet = () => joins.splice(0).forEach(i => joined(i, venueOf(save.piece)));

// which of these screens is up
export function ui() {
  const c = $('card'),
    h = c.dataset.home;
  const at = !c.hidden
    ? {front: 'front', path: 'home', book: 'book', gigs: 'gigs', shop: 'shop'}[h] || 'keys'
    : $('res').hidden
      ? ''
      : 'res';
  document.body.dataset.at = at;
  document.body.classList.toggle('full', !!at);
  const up = ['home', 'gigs'].includes(at); // the house leads to the first screen, the arrow back to where you were
  if ($('hm').dataset.ic !== (up ? 'home' : 'back')) {
    $('hm').dataset.ic = up ? 'home' : 'back';
    $('hm').innerHTML = ic($('hm').dataset.ic);
    $('hm').setAttribute('aria-label', up ? 'Home' : 'Back');
  }
}
new MutationObserver(ui).observe($('card'), {
  attributes: true,
  attributeFilter: ['hidden', 'data-home'],
  childList: true,
  subtree: true,
});
export const pick = () => {
  setSeq(null);
  flow.played = false;
  putUp(piece());
  card();
};
export const intro = () => {
  const l = lesson();
  say(l.t.replace(/^\d+\. /, ''));
};

// After a finished run in a lesson: offer the next part, or tick the lesson off and offer the next one.
export function done(won) {
  flow.redo = '';
  if (counted(won)) return;
  const l = lesson();
  if (!l) {
    if (at === FIRST) flow.pending = 'road';
    return buttons();
  }
  (save.pd[l.id] = save.pd[l.id] || {})[flow.part] = 1;
  earn(`${l.id}.${flow.part}`, count(won));
  const nx = LESSONS[LESSONS.indexOf(l) + 1];
  if (flow.part < l.parts.length - 1) {
    flow.pending = 'part';
    $('small').textContent += ` Next: ${l.parts[flow.part + 1].t.split(',')[0]}.`;
  } else {
    save.done[l.id] = 1;
    store();
    flow.pending = nx ? 'lesson' : 'first';
    $('small').textContent += !nx
      ? ' Lesson done. That is the whole path so far.'
      : ` Lesson done. Next: ${isOpen(venueOf(nx.id)) ? nx.t.replace(/^\d+\. /, '') : 'the gig'}.`;
  }
  // a new member came, and another one can come soon: that first, and then the lesson goes on
  if (joins.length && garageNext()) flow.pending = 'road';
  buttons();
}

// The Play button, or a key at the top of the keyboard.
export function next() {
  if (g || flow.busy) return;
  if (between()) return goOn();
  if (choosing()) return startSet();
  if (homeOn && view === 'front') return path();
  if (flow.pending === 'gig' && flow.lastGig === HALL && gigPassed(HALL)) {
    finale(); // the last concert went well
    return play();
  }
  if (flow.pending === 'booking') return openBookings();
  if (['gig', 'road', 'lesson', 'first'].includes(flow.pending)) return path(); // a lesson is over: see the road move on
  if (homeOn) {
    if (view === 'path') return tapStop(at);
    if (highKey(view)) return;
    card();
  }
  if (flow.pending === 'part') {
    flow.part++;
    pick();
    return play();
  }
  begin();
}

// The Again button, or a key at the bottom of the keyboard.
export function again() {
  if (g || flow.busy || choosing()) return;
  if (flow.pending === 'gig') {
    gig(flow.lastGig);
    return play();
  }
  if (flow.pending === 'booking') return performAgain();
  flow.redo = flow.pending;
  play();
}
// only the bars that went wrong
$('missed').onclick = () => {
  if (g || flow.busy) return;
  md.slip = true;
  again();
};
// You know the scale of this key well, so the band can take the tune faster. It stays that way until you change it on the pause panel.
$('faster').onclick = () => {
  if (g || flow.busy) return;
  pm(cur).bpm = lifted(cur);
  store();
  again();
};
export function choose(id) {
  offRehearsal();
  save.piece = id;
  store();
  flow.part = 0;
  pick();
  if (lesson()) return intro();
  const b = save.piece !== '?' && save.best[cur.id];
  say(save.piece === '?' ? 'A surprise scale' : short(cur), b ? `♩ ${b}` : '');
}
$('play').onclick = next;
$('again').onclick = again;
