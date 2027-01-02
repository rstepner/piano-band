// The result, and the Play, Next and Again buttons.

import {$, cur, flow, g, md, save, src, store, to} from '../state.js';
import {barName, duo, song} from '../music.js';
import {isPiece, short} from '../content/pieces.js';
import {HALL, ROOM, VENUE} from '../content/venues.js';
import {nextWon} from '../content/soloist.js';
import {brings, levelledUp} from '../play/why.js';
import {esc, ic, placePic, ringPic, roadPic, roadY, starPic, tableau} from '../draw/art.js';
import {MEMBERS} from '../content/members.js';
import {band, shadow, you} from '../draw/people.js';
import {onPage, page, redden, veil} from '../draw/sheet.js';
import {sharps} from '../draw/wheel.js';
import {begin} from '../play/copy.js';
import {LEVELS, grewToday, lifted} from '../play/keys.js';
import {easier, fixBars, how, pm, slipBars, slowed, tempo, well as fewSlips} from '../play/modes.js';
import {play} from '../play/run.js';
import {between, fixGig, fixSong, goOn, partOver, playAgain, toChoice, warmup} from '../play/rehearsal.js';
import {grown, halfMissed, heardSaid, meet, missedNotes, tellHeard} from '../play/finish.js';
import {PASS, dotsOf, gigPassed, enough, gigStars, near} from '../play/progress.js';
import {finale, finaleLeft} from '../play/finale.js';
import {STARS, UNHEARD, apart, count} from '../play/score.js';
import {TAKES, gig, pick} from '../play/sets.js';
import {said, tellHow} from '../play/tale.js';
import {opening} from '../scenes/scenes.js';
import {taped} from '../play/recorder.js';
import {hush, playFirst, playTape} from '../play/tape.js';
import {checkDelay} from '../piano/delay.js';
import {useScreen} from '../piano/input.js';
import {performAgain} from '../play/bookings.js';
import {countUp, highKey, openBookings} from './bookings.js';
import {onTurn, win} from './edges.js';
import {enter, front} from './front.js';
import {at, path, tapStop} from './home.js';
import {asking, goFirst} from './needs.js';
import {nextCard} from './nextmember.js';
import {choosing, startSet} from './setlist.js';
import {card, ui, view} from './page.js';
import {wayOut} from '../play/part.js';
import {many} from '../util.js';

// a piece that is no longer there
if (!isPiece(save.piece)) save.piece = 'L1';

// the result: your stars over the band, Again and Next
document.body.insertAdjacentHTML('beforeend', '<section id="res" hidden aria-label="Result"></section>');
const twoLines = (a, b) => `${a}<tspan x="0" dy="24">${b}</tspan>`, // as the stars stand close together
  WORD = {
    shade: twoLines('Loud and', 'soft'),
    over: twoLines('Tune', 'on top'),
    ped: 'Pedal',
    chart: twoLines('Chord', 'names'),
  };

// Who comes next (nextmember.js). What this run did pops in.
// Nobody is shown when all are in, or when the next one cannot be found yet.
let had = MEMBERS.map((_, i) => dotsOf(i)); // the dots at the last result
function nextMember(crowd) {
  const was = had,
    i = band();
  had = MEMBERS.map((_, k) => dotsOf(k));
  if (i === MEMBERS.length) return crowd ? nextInstrument() : '';
  if (!near(i)) return '';
  return nextCard(i, was[i], had[i]);
}

// the last concert went well: you at the piano of the dream, in its coat
const prize = () =>
  `<div class="nm" role="img" aria-label="The dream piano and the tail coat are yours"><svg viewBox="-74 -174 148 178">${you('gala')}</svg><b>Yours</b></div>`;

// The bit to fix, on its lines of the page, as you will see it when you play it: its bars are clear, the wrong notes pink, and the rest is faint. Over it, how much of the tune went well.
// talk: what is said about it, from review() in tale.js
function missed(talk) {
  const {hand, slip} = how(cur),
    fix = fixBars(cur, hand),
    bars = onPage(cur, fix),
    all = $('score').querySelectorAll('.bar').length;
  if (!bars.length || bars.at(-1) >= all || slip) return '';
  const wrong = onPage(cur, slipBars(cur, hand)),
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
  const most = Math.max(1, Math.floor((wide * (win.up ? 0.47 : 0.35)) / lines[0][1]));
  let high = 0,
    music = '';
  for (const [s, h, from] of lines.slice(0, most)) {
    const line = s.cloneNode(true);
    line.style.display = '';
    line.setAttribute('transform', `translate(0 ${high})`);
    line.querySelectorAll('.fence, .name').forEach(e => e.remove());
    redden(line, missedNotes, halfMissed);
    veil(line, h, from, b => bars.includes(b));
    line.querySelectorAll('.bar').forEach(e => e.remove());
    music += line.outerHTML;
    high += h;
  }
  const well = all - wrong.length;
  return `<div class="missed"><h2>${talk?.head || (well ? `${well} of ${all} bars ${!missedNotes.size ? 'good' : src === 'mic' ? 'heard' : 'right'}` : 'A tricky one')}</h2>${talk ? block([talk.note || talk.good, !talk.delay && talk.fix], 'review') : ''}<svg viewBox="0 0 ${wide} ${high}" preserveAspectRatio="${win.up ? 'xMidYMin' : 'xMinYMin'}" role="img" aria-label="To fix: bars ${barName(fix[0])} to ${barName(fix.at(-1))}">${music}</svg></div>`;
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
// all are in: what the soloist takes up next, as a shadow, and the place whose gig brings it
function nextInstrument() {
  const x = nextWon();
  if (!x) return '';
  const {name} = VENUE[x.from];
  return `<div class="nm" role="img" aria-label="Next: the ${x.name.toLowerCase()}, with the gig of ${name}"><svg viewBox="-60 -166 120 170">${shadow(band() - 1, x.plays)}</svg><div>${name}</div></div>`;
}
// a gig that went well: what is over, and the venue that comes next
function over(v, won) {
  const {gigName = `${VENUE[v].name} gig`} = VENUE[v];
  return (
    gigStars(won) >= PASS &&
    v + 1 < VENUE.length && {done: starPic('tune', '', true), name: gigName, next: VENUE[v + 1].name, to: v + 1}
  );
}

// won: which of the three stars. crowd: a gig, [stayed, room, the most who stayed before]. It is empty for a gig without a crowd
// signs: how the tune was touched, see touched() in touch.js
let last = null; // what is up, to draw it again when the phone is turned
// pay: a booking, or a gig that was passed, {more: the coins it brought, words: what coins are for, the first time, did: what a guest says when the job of the booking was done}
// takes: the stars of each take of a recording so far
// silent: a booking in which no note was heard
to.result = function (won, crowd, v, signs, pay, takes, silent) {
  const heard = heardSaid;
  tellHeard(null); // also when the page between two parts comes in place of this one
  if (partOver()) return;
  const job = !!pay && !crowd; // a booking. A gig that was passed pays too, and is no job
  // what was said of this run (tale.js). A scale and a drill have their own words
  const talk = !silent && (job || crowd || song(cur)) ? said : null;
  tellHow(null);
  const short = !enough(won, !job && !crowd && cur) || (job && count(won) < PASS), // of what makes a tune yours, or a booking good
    fix = crowd ? talk?.id : '',
    bars = fix ? gigTalk(talk) : song(cur) && !crowd && !silent && short ? missed(talk) : '',
    open = !crowd && !!talk?.open;
  const key = cur.of && cur.loop && !crowd && !pay && grown;
  last = {
    key,
    mic: src === 'mic',
    won,
    crowd,
    v: v ?? ROOM,
    signs,
    bars,
    fix,
    talk,
    heard,
    hand: open && duo(cur) && (talk.hand || 'r'),
    open,
    pay,
    takes,
    silent,
    next: crowd && v === HALL && finaleLeft() ? prize() : crowd || !pay ? nextMember(crowd) : '',
  };
  put();
  if (pay?.more) countUp($('res').querySelector('.pay b'), pay.more);
  $('res').hidden = false;
  if (how(cur).slip) md.slip = false; // Again is the whole tune
  if (md.once) Object.assign(md, {hand: 'b', bpm: undefined, once: false}); // and with both hands, at its speed
  ui();
  meet();
};
// On the picture: a button to hear the solo you made up in a tune, one to hear the first time you played a tune that came back and went better, and one to check the delay when your notes came late. Or how each part of the bar tour's set went, or the takes of a recording, the best one marked, and a button to hear the last one.
// After a gig that has not passed yet, also what it takes.
// talk: when it went well, what to work on all the same.
function chips({crowd, signs, takes, v, talk}, best) {
  const said = takes
    ? takes
        .map(
          (t, k) =>
            `<span class="${t === best ? 'ok' : ''}" aria-label="Take ${k + 1}: ${gigStars(t)} of 3 stars${t === best ? ', the best' : ''}">Take ${k + 1}<b>${'★'.repeat(gigStars(t)) || '–'}</b></span>`,
        )
        .join('') + (taped() ? `<button data-tape aria-label="Hear this take">${ic('hear')}Hear it</button>` : '')
    : crowd && signs?.length
      ? `<div class="marks">${signs
          .map(
            ([, what, ok]) =>
              `<span class="${ok ? 'ok' : 'no'}" aria-label="${what}: ${ok ? 'good' : 'not yet'}">${ic(ok ? 'ok' : 'close')}${what}</span>`,
          )
          .join('')}</div>`
      : talk?.tape
        ? `<button data-tape>${ic('hear')}Hear your solo</button>`
        : '';
  const all =
    said +
    (!crowd && talk?.first
      ? `<button class="first" data-first="${talk.first.id}">${ic('hear')}<span>You, the first time<small>${talk.first.when}</small></span></button>`
      : '') +
    (!crowd && talk?.delay ? `<button data-delay>${ic('drum')}Check the delay</button>` : '') +
    (crowd && !gigPassed(v)
      ? `<span>To pass: the Notes star${src === 'mic' ? '' : ' and the Timing star'}</span>`
      : '') +
    (crowd && talk && !talk.need ? block([talk.good, talk.fix], 'talk') : '');
  return all && `<div class="chips">${all}</div>`;
}
// how many stayed to the end of a gig
const stayed = ([n, cap, old]) =>
  cap
    ? `<p class="stayed"><span>${n} of ${cap} stayed to the end.</span>${old && n > old ? ' <span>Your best crowd here.</span>' : ''}</p>`
    : '';
// with what was heard of touch or of loud and soft (touchSays() in touch.js) the words over the stars may take four lines or five: then the stars make room
const LINES = 100; // letters
// What to do about a delay stands in place of what to work on
const reviewed = ({good, fix, note, touch, delay}) => {
  const then = [!delay && fix, note].filter(Boolean).join(' ');
  const cls = cur.kind === 'Jam' ? 'review own' : (touch || delay) && good.length + then.length > LINES ? 'review long' : 'review';
  return block([good, then], cls);
};
// one thing under the other, in a box
const block = (all, cls) =>
  `<div class="${cls}">${all
    .filter(Boolean)
    .map(x => `<p>${esc(x)}</p>`)
    .join('')}</div>`;
// a gig that was not enough: what it takes, what went well, and what cost the most. It stands where the bars to fix of one tune would be
const gigTalk = ({need: [how, need], good, fix}) =>
  `<div class="missed"><h2>${how}</h2>${block([need, good, fix], 'review')}</div>`;
$('res').addEventListener('click', e => {
  const button = e.target.closest('[data-tape]');
  if (button) playTape(button, $('res'));
  const first = e.target.closest('[data-first]');
  if (first) playFirst(first.dataset.first, first, $('res'));
  if (!e.target.closest('[data-delay]')) return;
  hush();
  checkDelay();
});
// after the laps of a key: its ring, what it won or needs, and how the tune after it went
function keyWords({p, was, level, steady, n, read, late, slip, led}) {
  const name = short(p)
      .replace(' harmonic', '')
      .replace(/^Chords in (.*)/, '$1 chords'),
    grew = level > was,
    more = level < LEVELS,
    ragged = !grew && steady < n,
    count = `${steady} of ${many(n, 'round')} steady.`,
    words = grew
      ? more || steady
        ? `Next time: ${brings(p, level)}.`
        : ''
      : !more
        ? 'All five pieces are yours.'
        : grewToday(p)
          ? `On another day: ${brings(p, level + 1)}.`
          : `${ragged ? '' : count + ' '}${level ? 'Three take it up a level.' : 'One makes it yours.'}`,
    // one thing to do about the rounds that were not steady
    fix = late
      ? `The ${late} ${slip ? 'went wrong' : 'came late'}. Play the notes around it a few times.`
      : led
        ? 'Play each note with the drums.'
        : 'Count along, one beat like the other.';
  return `<div class="grown${ragged ? ' much' : ''}"><span role="img" aria-label="${level} of ${LEVELS}">${ringPic(
    Array.from({length: LEVELS}, (_, i) => i < level),
    grew ? level - 1 : -1,
  )}<b>${sharps(p.of.replace(/^ch/, ''))}</b></span><div><h2>${grew ? levelledUp([p]) : name}</h2>${ragged ? `<p>${count} ${fix}</p>` : ''}<p>${words}</p>${read ? `<p>${read}</p>` : ''}</div></div>`;
}
function put() {
  const {key, won, crowd, v, bars, pay, next, takes, silent, talk, heard, open, hand} = last,
    signs = crowd ? [] : last.signs,
    res = $('res'),
    n = crowd ? gigStars(won) : count(won),
    // no star, though nothing was far off the beat: it was uneven
    under = [
      last.mic ? apart.notes.map(t => t + ' heard') : apart.notes,
      apart.timing.length || won[1] || !apart.notes.length ? apart.timing : ['uneven'],
      [],
    ],
    job = !!pay && !crowd,
    // a tune, as a gig, has gone well with the notes star and the timing star, and one about long notes with that star too. A star that was earned is full, also when the other one is missing: the words say what it takes
    well = !job && !crowd && song(cur) ? enough(won, cur) : n >= PASS,
    best = takes?.reduce((a, b) => (gigStars(b) > gigStars(a) ? b : a)),
    end = !!crowd && over(v, best || won),
    // faster only after at most one slip in ten notes (ADR 0007), which is fewer than the notes star lets through
    more =
      !job &&
      song(cur) &&
      !crowd &&
      well &&
      fewSlips(missedNotes.size, cur.ev) &&
      how(cur).lead &&
      !slowed(cur) &&
      lifted(cur) > tempo(cur);
  // what stands by the coins. Beside bars to fix there is room for one of the two
  const notes = [pay?.did, pay?.words].filter(Boolean).slice(0, bars ? 1 : 2);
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
    `<div class="under">${end ? little(end, !!next) : ''}${bars}${crowd ? stayed(crowd) : ''}${
      key
        ? keyWords(key)
        : silent
          ? `<div class="unheard"><h2>${UNHEARD[0]}</h2><p>${UNHEARD[1]}</p></div>`
          : `${heard && !crowd ? block([heard.head, ...heard.lines], 'review heard') : ''}${talk && !crowd && !bars ? reviewed(talk) : ''}${crowd && talk?.need && !bars ? block([talk.need.join('. '), talk.good, talk.fix], 'review') : ''}<div class="won">${(cur.kind === 'Jam' ? [] : STARS).map(([icon, what, word], i) => starPic(icon, `${[what, ...under[i]].join(', ')}: ${won[i] ? 'star' : 'no star'}`, won[i], word, under[i])).join('')}${(
              signs || []
            )
              .map(
                ([icon, what, ok]) =>
                  `<span class="touch">${starPic(icon, `${what}: ${ok ? 'yes' : 'not yet'}`, ok, WORD[icon])}</span>`,
              )
              .join('')}</div>`
    }${pay && !silent ? `<div class="pay">${ic('coin')}<b>+${pay.more}</b>${notes.length ? `<small>${notes.join('<br>')}</small>` : ''}</div>` : ''}${next}</div>`;
  $('faster').hidden = !more || !!end;
  if (more) {
    $('faster').innerHTML = `${ic('bpm')}${tempo(cur)} to ${lifted(cur)}`;
    $('faster').setAttribute('aria-label', `Again, faster: ${lifted(cur)} beats a minute`);
  }
  $('missed').hidden = !bars;
  // slower, or one hand: for a tune that is not yours yet
  $('slower').hidden = !open || well || last.mic; // by microphone you go at your own speed anyway
  $('onehand').hidden = !open || well || !hand;
  document.body.toggleAttribute('data-ease', !$('slower').hidden || !$('onehand').hidden);
  document.body.toggleAttribute('data-takes', !!takes);
  if (!flow.pending) $('play').innerHTML = `<i class="go">${ic('again')}</i>`; // nothing comes next: the one button plays it again
}
onTurn(() => !$('res').hidden && put());

new MutationObserver(ui).observe($('res'), {attributeFilter: ['hidden']});

// At home the keys only sound: there you may try things out, and no key starts anything.
export const resting = () => !g && !!view() && !choosing() && !asking() && !between();

// The Play button, or a key at the top of the keyboard.
export function next() {
  if (g || flow.busy || $('keep')) return;
  if (between()) return goOn();
  if (choosing()) return startSet();
  if (asking()) return goFirst();
  if (view() === 'front') return enter('career');
  if (flow.pending === 'gig' && flow.lastGig === HALL && gigPassed(HALL)) {
    finale(); // the last concert went well
    return play();
  }
  if (flow.pending === 'booking') return openBookings();
  if (flow.pending === 'gig') return path(); // see the road move on
  if (flow.pending === 'over') return front();
  if (flow.pending === 'chosen') return toChoice();
  if (view()) {
    if (['path', 'place'].includes(view())) return tapStop(at);
    if (view() === 'pick') return warmup();
    if (view() === 'did') return to.openPlace(HALL);
    if (view() === 'list' || highKey()) return;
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
  if (between()) return playAgain();
  if (
    g ||
    flow.busy ||
    $('keep') ||
    choosing() ||
    asking() ||
    ['front', 'path', 'place', 'pick', 'list', 'did'].includes(view())
  )
    return;
  if (flow.pending === 'gig') {
    if (!flow.takes) return;
    const take = TAKES - flow.takes + 1;
    return opening(
      flow.lastGig,
      () => {
        gig(flow.lastGig, true);
        play();
      },
      take,
    );
  }
  if (flow.pending === 'booking') return performAgain();
  flow.redo = flow.pending;
  play();
}
// the bit that went wrong
$('missed').onclick = () => {
  if (g || flow.busy) return;
  if (flow.pending === 'booking') return fixSong(flow.booking);
  if (flow.pending === 'gig') return last.fix && fixGig(flow.lastGig, last.fix);
  md.slip = true;
  again();
};
for (const [id, hand] of [
  ['slower', () => ''],
  ['onehand', () => last.hand],
])
  $(id).onclick = () => {
    if (g || flow.busy) return;
    easier(cur, hand());
    again();
  };
// You know the scale of this key well, so the band can take the tune faster. It stays that way until you change it on the pause panel.
$('faster').onclick = () => {
  if (g || flow.busy) return;
  pm(cur).bpm = lifted(cur);
  store();
  again();
};
$('play').onclick = next;
$('again').onclick = again;
$('note').onclick = e => {
  const what = e.target.closest('[data-n]')?.dataset.n;
  if (!what && $('note').dataset.kind !== 'sound') return;
  $('note').hidden = true;
  // the page of the piano tries again, and the hall begins the dream again
  if (flow.ob >= 0)
    return (
      what !== 'home' &&
      $('ob')
        .querySelector(what === 'screen' ? '[data-ob=screen]' : flow.ob ? '[data-ob=aud]' : '.main')
        ?.click()
    );
  if (what === 'screen') useScreen();
  what === 'home' ? wayOut()() : next();
};
