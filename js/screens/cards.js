// The result, and the Play, Next and Again buttons.

import {$, cur, flow, g, md, save, setSeq, src, store} from '../state.js';
import {song} from '../music.js';
import {lesson} from '../content/lessons.js';
import {piece, short} from '../content/pieces.js';
import {isAdded} from '../content/added.js';
import {groupOf} from '../content/songbook.js';
import {HALL, ROOM, VENUE} from '../content/venues.js';
import {brings} from '../content/why.js';
import {ic, placePic, ringPic, roadPic, roadY, starPic, tableau} from '../draw/art.js';
import {MEMBERS, member, shadow} from '../draw/people.js';
import {page, veil} from '../draw/sheet.js';
import {band, say} from '../draw/stage.js';
import {sharps} from '../draw/wheel.js';
import {begin} from '../play/copy.js';
import {LEVELS, grewToday, lifted} from '../play/keys.js';
import {fixBars, how, pm, slipBars, slowed, tempo} from '../play/modes.js';
import {soloTune} from '../play/gig-solo.js';
import {play} from '../play/run.js';
import {between, counted, fixSong, goOn, offRehearsal, partOver, toChoice, warmup} from '../play/rehearsal.js';
import {grown, joins, missedNotes} from '../play/finish.js';
import {PASS, dotsOf, earn, gigPassed, near, stepsDone} from '../play/progress.js';
import {finale} from '../play/finale.js';
import {apart, count} from '../play/score.js';
import {openWriting} from '../play/write.js';
import {gig, putUp, takesLeft} from '../play/sets.js';
import {joined} from '../scenes/scenes.js';
export {met} from '../scenes/scenes.js';
import {playTape, taped} from '../play/tape.js';
import {performAgain} from '../play/bookings.js';
import {countUp, highKey, openBookings} from './bookings.js';
import {onTurn, win} from './edges.js';
import {enter, front} from './front.js';
import {at, homeOn, path, setHomeOn, tapStop, view} from './home.js';
import {asking, goFirst} from './needs.js';
import {choosing, startSet} from './setlist.js';

export const idle = () => say(short(cur));

// a piece that is no longer there
if (groupOf(save.piece) < 0 && !isAdded(save.piece)) save.piece = 'L1';

export const buttons = () => {
  const l = ['part', 'over'].includes(flow.pending) && lesson(),
    steps = l && stepsDone(l);
  // the steps of the lesson so far go round Next
  $('play').innerHTML =
    (steps ? ringPic(steps, flow.part) : '') + `<i class="go">${ic(flow.pending ? 'next' : 'play')}</i>`;
  $('play').setAttribute(
    'aria-label',
    (flow.pending ? 'Next' : 'Play') + (steps ? `, ${count(steps)} of ${steps.length} steps done` : ''),
  );
  $('again').hidden = !flow.pending || (flow.pending === 'gig' && !takesLeft());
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
// Each star has the sign and the word of what it is for, so one that is missing says what to work on.
export const STARS = [
  ['aim', 'Notes right first time', 'Notes'],
  ['even', 'Steady timing', 'Timing'],
  ['long', 'Long notes held', 'Held'],
];
const WORD = {shade: 'Shades', over: 'Tune', ped: 'Pedal'};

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

// The bit to fix, on its lines of the page, as you will see it when you play it: its bars are clear, the wrong notes pink, and the rest is faint. Over it, how much of the tune went well.
function missed() {
  const {hand, slip} = how(cur),
    bars = fixBars(cur, hand),
    all = $('score').querySelectorAll('.bar').length;
  if (!bars.length || bars.at(-1) >= all || slip) return '';
  const wrong = slipBars(cur, hand),
    wide = +$('score').getAttribute('width'),
    lines = [];
  let first = 0;
  $('score')
    .querySelectorAll('.sys')
    .forEach((s, L) => {
      const from = first;
      first += s.querySelectorAll('.bar').length;
      if (bars.some(b => wrong.includes(b) && b >= from && b < first)) lines.push([s, page.rows[L].high, from]);
    });
  // the lines with something wrong, as many as can still be read in the room there is for them in style.css
  const most = Math.max(1, Math.floor((wide * (win.up ? 0.68 : 0.53)) / lines[0][1]));
  let high = 0,
    music = '';
  for (const [s, h, from] of lines.slice(0, most)) {
    const line = s.cloneNode(true);
    line.style.display = '';
    line.setAttribute('transform', `translate(0 ${high})`);
    line.querySelectorAll('.fence, .name').forEach(e => e.remove());
    line.querySelectorAll('.ev').forEach(e => e.classList.toggle('slip', missedNotes.has(+e.dataset.i)));
    veil(line, h, from, b => bars.includes(b));
    line.querySelectorAll('.bar').forEach(e => e.remove());
    music += line.outerHTML;
    high += h;
  }
  const well = all - wrong.length;
  return `<div class="missed"><h2>${well ? `${well} of ${all} bars ${src === 'mic' ? 'heard' : 'right'}` : 'A tricky one'}</h2><svg viewBox="0 0 ${wide} ${high}" preserveAspectRatio="${win.up ? 'xMidYMin' : 'xMinYMin'}" role="img" aria-label="To fix: bars ${bars[0] + 1} to ${bars.at(-1) + 1}">${music}</svg></div>`;
}

// A piece of the road under the picture, at the end of a gig: what you just finished, large and with its stars under it, and what comes next, under the Next button.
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
    put(at[3], 'small', sign(to)) +
    `<h2 style="left:calc(${at[1]} * var(--u))">${name}</h2><h3 style="left:calc(${at[2]} * var(--u))">${next}</h3></div>`
  );
}
// a gig that went well: what is over, and the venue that comes next
function over(v, won) {
  const {gigName = `${VENUE[v].name} gig`} = VENUE[v];
  return (
    count(won) >= PASS &&
    v + 1 < VENUE.length && {done: starPic('tune', '', true), name: gigName, next: VENUE[v + 1].name, to: v + 1}
  );
}

export const UNHEARD = ['No notes heard.', 'Check your piano.'];
// won: which of the three stars. crowd: a gig, [stayed, room]
// signs: how the tune was touched, see touched() in touch.js
let last = null; // what is up, to draw it again when the phone is turned
// pay: a booking, the coins it brought
// takes: the stars of each take of a recording so far
// silent: a booking in which no note was heard
export function result(won, crowd, v, signs, pay, takes, silent) {
  if (partOver()) return;
  const bars = song(cur) && !crowd && !silent && count(won) < PASS ? missed() : '';
  const key = cur.of && cur.loop && !crowd && pay === undefined && grown;
  last = {
    key,
    mic: src === 'mic',
    won,
    crowd,
    v: v ?? ROOM,
    signs,
    bars,
    pay,
    takes,
    silent,
    next: pay === undefined ? nextMember() : '',
  };
  put();
  if (pay) countUp($('res').querySelector('.pay b'), pay);
  $('res').hidden = false;
  if (how(cur).slip) md.slip = false; // Again is the whole tune
  ui();
  meet();
}
// On the picture: what they thought of each part of an audition, or the takes of a recording, the best one marked, and a button to hear the last one.
const chips = ({crowd, signs, takes}, best) =>
  takes
    ? `<div class="chips">${takes
        .map(
          (t, k) =>
            `<span class="${t === best ? 'ok' : ''}" aria-label="Take ${k + 1}: ${count(t)} of 3 stars${t === best ? ', the best' : ''}">Take ${k + 1}<b>${'★'.repeat(count(t)) || '–'}</b></span>`,
        )
        .join('')}${taped() ? `<button data-tape aria-label="Hear this take">${ic('hear')}Hear it</button>` : ''}</div>`
    : crowd && signs?.length
      ? `<div class="chips">${signs.map(([, what, ok]) => `<span class="${ok ? 'ok' : 'no'}" aria-label="${what}: ${ok ? 'good' : 'not yet'}">${ic(ok ? 'ok' : 'close')}${what}</span>`).join('')}</div>`
      : '';
$('res').addEventListener('click', e => e.target.closest('[data-tape]') && playTape());
// after the laps of a key: its ring, what it won or needs, and your solo to hear again
function keyWords({p, was, level, steady, n, solo}) {
  const name = short(p)
      .replace(' harmonic', '')
      .replace(/^Chords in (.*)/, '$1 chords'),
    grew = level > was,
    more = level < LEVELS,
    tune = soloTune(p, was, level),
    words = tune
      ? `At a gig, ${short(tune)} now ends in your own solo.`
      : grew
        ? more || steady
          ? `Next time: ${brings(p, level)}.`
          : ''
        : !more
          ? 'All five pieces are yours.'
          : grewToday(p)
            ? `On another day: ${brings(p, level + 1)}.`
            : `${steady} of ${n} round${n > 1 ? 's' : ''} steady. ${level ? 'Three make it grow.' : 'One makes it yours.'}`;
  return `<div class="grown"><span role="img" aria-label="${level} of ${LEVELS}">${ringPic(
    Array.from({length: LEVELS}, (_, i) => i < level),
    grew ? level - 1 : -1,
  )}<b>${sharps(p.of.replace(/^ch/, ''))}</b></span><div><h2>${name}${grew ? ' grew' : ''}</h2><p>${words}</p></div>${solo ? `<button class="round" data-tape aria-label="Hear your solo">${ic('hear')}</button>` : ''}</div>`;
}
function put() {
  const {key, won, crowd, v, bars, pay, next, takes, silent} = last,
    signs = crowd ? [] : last.signs,
    res = $('res'),
    n = count(won),
    // no star, though nothing was far off the beat: it was uneven
    under = [
      last.mic ? apart.notes.map(t => t + ' heard') : apart.notes,
      apart.timing.length || won[1] || !apart.notes.length ? apart.timing : ['uneven'],
      [],
    ],
    well = n >= PASS,
    job = pay !== undefined,
    best = takes?.reduce((a, b) => (count(b) > count(a) ? b : a)),
    end = !!crowd && over(v, best || won),
    more = !job && song(cur) && !crowd && well && how(cur).lead && !slowed(cur) && lifted(cur) > tempo(cur);
  // the buttons lie among them, where style.css puts them for this kind of result
  document.body.dataset.kind = key
    ? 'key'
    : silent
      ? 'again'
      : bars
        ? 'weak'
        : job
          ? 'paid'
          : end
            ? 'end'
            : more
              ? 'faster'
              : well
                ? 'step'
                : 'again';
  res.innerHTML =
    `<div class="rp">${tableau(v, [win.w, win.h * 0.51], band(), {up: well, dim: !well && !job, crowd: job})}${chips(last, best)}</div>` +
    `<div class="under">${end ? little(end, !!next) : ''}${bars}${
      key
        ? keyWords(key)
        : silent
          ? `<div class="unheard"><h2>${UNHEARD[0]}</h2><p>${UNHEARD[1]}</p></div>`
          : `<div class="won">${STARS.map(([icon, what, word], i) => starPic(icon, `${[what, ...under[i]].join(', ')}: ${won[i] ? 'star' : 'no star'}`, won[i], word, under[i])).join('')}${(
              signs || []
            )
              .map(
                ([icon, what, ok]) =>
                  `<span class="touch">${starPic(icon, `${what}: ${ok ? 'yes' : 'not yet'}`, ok, WORD[icon])}</span>`,
              )
              .join('')}</div>`
    }${job && !silent ? `<div class="pay">${ic('coin')}<b>+${pay}</b></div>` : ''}${next}</div>`;
  $('faster').hidden = !more || !!end;
  if (more) {
    $('faster').innerHTML = `${ic('bpm')}${tempo(cur)} to ${lifted(cur)}`;
    $('faster').setAttribute('aria-label', `Again, faster: ${lifted(cur)} beats a minute`);
  }
  $('missed').hidden = !bars;
  if (!flow.pending) $('play').innerHTML = `<i class="go">${ic('again')}</i>`; // nothing comes next: the one button plays it again
}
onTurn(() => !$('res').hidden && put());

export const meet = () => joins.splice(0).forEach(i => joined(i, flow.pending === 'gig' ? flow.lastGig : ROOM));

// which of these screens is up
export function ui() {
  const c = $('card'),
    h = c.dataset.home;
  const at = !c.hidden
    ? {front: 'front', path: 'home', place: 'home', gigs: 'gigs', shop: 'shop', pick: 'pick', list: 'list'}[h] || 'keys'
    : $('res').hidden
      ? ''
      : 'res';
  document.body.dataset.at = at;
  document.body.classList.toggle('full', !!at);
  const up = ['home', 'gigs', 'pick'].includes(at) && h !== 'place'; // the house leads to the first screen, the arrow back to where you were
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

// After a finished run in a lesson: offer the next part. In the rehearsal its own signs say what is next.
export function done(won) {
  flow.redo = '';
  if (counted(won)) return;
  const l = lesson();
  if (!l) return buttons();
  (save.pd[l.id] = save.pd[l.id] || {})[flow.part] = 1;
  earn(`${l.id}.${flow.part}`, count(won));
  if (flow.part < l.parts.length - 1) {
    flow.pending = 'part';
    $('small').textContent += ` Next: ${l.parts[flow.part + 1].t.split(',')[0]}.`;
  } else {
    flow.pending = 'over';
    $('small').textContent += ' Lesson done.';
  }
  buttons();
}

// At home the keys only sound: there you may try things out, and no key starts anything.
export const resting = () => !g && homeOn && !choosing() && !asking() && !between();

// The Play button, or a key at the top of the keyboard.
export function next() {
  if (g || flow.busy || $('keep')) return;
  if (between()) return goOn();
  if (choosing()) return startSet();
  if (asking()) return goFirst();
  if (homeOn && view === 'front') return enter('career');
  if (flow.pending === 'gig' && flow.lastGig === HALL && gigPassed(HALL)) {
    finale(); // the last concert went well
    return play();
  }
  if (flow.pending === 'booking') return openBookings();
  if (flow.pending === 'gig') return path(); // see the road move on
  if (flow.pending === 'over') return front();
  if (flow.pending === 'chosen') return toChoice();
  if (homeOn) {
    if (['path', 'place'].includes(view)) return tapStop(at);
    if (view === 'pick') return warmup();
    if (view === 'list' || highKey(view)) return;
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
  if (
    g ||
    flow.busy ||
    $('keep') ||
    choosing() ||
    asking() ||
    (homeOn && ['front', 'path', 'place', 'pick', 'list'].includes(view))
  )
    return;
  if (flow.pending === 'gig') {
    if (!takesLeft()) return;
    gig(flow.lastGig, true);
    return play();
  }
  if (flow.pending === 'booking') return performAgain();
  flow.redo = flow.pending;
  play();
}
// the bit that went wrong
$('missed').onclick = () => {
  if (g || flow.busy) return;
  if (flow.pending === 'booking') return fixSong(flow.booking);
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
  if (id === 'own' && !save.song) return openWriting(front); // nothing to play yet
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
