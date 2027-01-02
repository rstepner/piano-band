// The stage: the band, the lights, the crowd and the messages.

import {$, calm, dreaming, g, seq} from '../state.js';
import {barNo, inHand, left} from '../music.js';
import {ctx, warmUp} from '../sound.js';
import {solo, takeUp} from '../content/soloist.js';
import {HALL, ROOM, VENUE} from '../content/venues.js';
import {esc, ic, keysSvg, pianoPic} from './art.js';
import {fingering} from './fingering.js';
import {MEMBERS, SOLOIST} from '../content/members.js';
import {band, dress, image, member, parts, pianist, put, turnBy, you} from './people.js';
import {DREAM, NIGHT, beam, frame, matOf, matYou, room, spotOf, standing, things} from './places.js';
import {bare, dots, draw, evs, fence, here, mark, onPage, page, peekBox, pg, redraw, uncut} from './sheet.js';
import {asked, heard, soloLeads} from '../play/touch.js';
import {edge, win} from '../screens/edges.js';
import {tuneComes} from '../play/ladder.js';
import {lapsLeft} from '../play/part.js';

export function showKeys(want, lab) {
  $('keys').innerHTML = keysSvg(want, lab);
  $('keys').hidden = false;
  placeKeys();
  placed = '';
}
// where the music leaves no room on the stage, the keyboard looks for its place. Again when your solo goes on to the next line
export const placeKeys = () => (page?.full || page?.slim) && beside();
// the drawn hand, or both, plays these notes over and over, until the keyboard goes
let drawn = [];
export function showHand(ev) {
  showKeys([], {});
  $('keys').innerHTML = '';
  drawn = [true, false]
    .map(lh => ev.map(e => inHand(e, lh)))
    .map(own => own.filter(Boolean))
    .filter(own => own[0])
    .map(own => {
      const keys = Object.fromEntries(own.flatMap(e => e.n.map(n => [n.m, n.f ?? e.f]))),
        host = $('keys').appendChild(document.createElement('div'));
      return fingering(host, {
        keys,
        hand: own[0].lh ? 'left' : 'right',
        steps: own.map(e => e.n.map(n => n.m)),
        loop: true,
      });
    });
  drawn.forEach(h => h.play());
}
// The music has the whole screen, or all but a slim strip: the keyboard lies where no music is, right under your line if there is room, else between other lines or under the last one.
// Where the lines are too close for that, on a line you have played, else at the far end of the last line, as you read ahead on yours and at the start of the next. With one line only, at the end of it away from your note.
// Your solo has a place of its own, see overSolo().
function beside() {
  for (const k of ['--w', '--h']) $('keys').style.removeProperty(k);
  const {places, shown, top, lineOf} = page,
    i = pg(g.i),
    {offsetWidth: w, offsetHeight: h, style} = $('keys'),
    words = document.body.classList.contains('words') && $('say').getBoundingClientRect(),
    up = $('say').classList.contains('up'),
    from = $('lane').getBoundingClientRect().top + top,
    notes = evs(),
    peek = peekBox(); // the first bar of the next line, which you read now
  // from where to where the notes of each line reach, with what stands under them
  const lines = places
    .map((place, k) => {
      const own = notes
        .filter((_, j) => lineOf[j] === shown[k] && uncut(j))
        .flatMap(e => e.els)
        .map(e => e.getBoundingClientRect());
      if (peek) own.push(peek);
      return {
        L: shown[k],
        low: Math.max(...own.map(r => r.bottom)),
        high: Math.min(from + place.y + place.high / 2 - 30, ...own.map(r => r.top)),
        end: from + place.y + place.high,
      };
    })
    .filter(l => l.L >= 0);
  const mine = lines.findIndex(l => l.L === lineOf[i]),
    foot = (words && !up ? words.top : win.h - edge.b) - 4,
    gap = k => (lines[k + 1]?.high ?? foot) - lines[k].low,
    free = [mine, ...lines.keys()].find(k => k >= 0 && gap(k) >= h + 8),
    played = lines.findLast(l => l.L < lineOf[i]);
  let left = (win.w - w) / 2,
    over;
  $('say').classList.remove('far');
  const empty = overSolo(w, h);
  if (empty) return Object.entries(empty).forEach(([k, v]) => style.setProperty('--' + k, v + 'px'));
  if (free !== undefined) over = lines[free].low + Math.min(gap(free) - h - 4, (gap(free) - h) / 2);
  else if (played) over = Math.max(played.end - h, words && up ? words.bottom + 4 : 0);
  else if (lines.length > 1 && lines.at(-1).L > lineOf[i]) {
    $('say').classList.add('far'); // the words lie under it, so both cover the same notes
    left = win.w - edge.r - w - 8;
    over = foot - h;
  } else {
    const note = notes[i].els[0].getBoundingClientRect(),
      between = peek && note.left - w - 8 >= peek.right + 8; // the bars that are out of sight leave room
    left =
      !between && note.right < win.w - edge.r - w - 16
        ? win.w - edge.r - w - 8
        : Math.max(edge.l + 4, Math.min(peek ? peek.right + 8 : edge.l + 84, note.left - w - 8)); // clear of the pause button, if it can be
    over = Math.max(edge.t + 4, lines[mine].low - h);
  }
  style.setProperty('--x', left + 'px');
  style.setProperty('--y', over + 'px');
}
// The keyboard for your solo, or for the one that is about to start: over the upper staff of its bars, which is empty, as you read on in the lower one.
// It is less high where a line you have not played yet is close above, and keeps off the names of the chords if it can. w, h: its size. Nothing when there is no solo, or its line is not on the page.
const LEAST = {w: 240, h: 64};
function overSolo(w, h) {
  const {jam} = g.p,
    {grand, shown, places, rows, lineOf, K, n} = page;
  if (!jam || !g.lit || !grand) return null;
  const i = pg(g.i),
    at = g.turn === '' ? barNo(g.p, g.p.ev[i]?.p ?? 0) : g.turn,
    next = [at, at + 1].find(b => jam.bars.includes(b));
  if (next === undefined) return null;
  const score = $('score').getBoundingClientRect(),
    bars = [...$('score').querySelectorAll('.bar')],
    barOn = b => bars[onPage(g.p, [b])[0]],
    sys = barOn(next).parentNode,
    L = [...$('score').querySelectorAll('.sys')].indexOf(sys),
    k = shown.indexOf(L);
  if (k < 0) return null;
  // All is measured in the line itself, as it may still be sliding in. x0, y0: where it will be
  const x0 = score.left,
    y0 = score.top + places[k].y,
    ends = b => [+b.getAttribute('x'), +b.getAttribute('x') + +b.getAttribute('width')],
    peek = peekBox(),
    seen = bars.filter((b, q) => b.parentNode === sys && (!peek || q === page.peek.b)), // of this line
    across = seen.filter(b => jam.bars.some(j => barOn(j) === b)).flatMap(ends),
    [from, to] = [Math.min(...across), Math.max(...across)],
    notes = [...sys.querySelectorAll('.ev')]
      .map(e => ({i: +e.dataset.i, box: e.getBBox()}))
      .filter(e => uncut(e.i)),
    due = notes.filter(e => e.i >= i || jam.bars.includes(barNo(g.p, g.p.ev[e.i].p))), // what you played before the solo may be covered
    wide = Math.min(w, Math.max(LEAST.w, to - from)),
    inside = (x, wide) => Math.max(edge.l + 4, Math.min(x0 + x, win.w - edge.r - wide - 4));
  // the line above is one you still have to read, or it will be as soon as you are in the second bar of yours
  const above = k ? [shown[k - 1], L + K - 1].filter(q => q !== L && q < n && q >= Math.min(L, lineOf[i])) : [],
    roof = Math.max(edge.t + 4, ...above.map(q => score.top + places[k - 1].y + rows[q].foot + 4)),
    names = [...sys.querySelectorAll(':scope > text:not([class])')].map(t => t.getBBox()),
    clear = Math.max(roof, ...names.map(b => y0 + b.y + b.height + 2));
  // in the middle of the solo, else from its first bar on, or up to its last
  for (const start of across.length ? [(from + to - wide) / 2, from, to - wide] : []) {
    const x = inside(start, wide);
    if (peek && x < peek.right + 4) continue;
    const under = due.filter(({box}) => x0 + box.x < x + wide + 4 && x0 + box.x + box.width > x - 4),
      foot = y0 + Math.min(rows[L].staves[1], ...under.map(e => e.box.y)) - 6,
      high = Math.min(h, foot - (foot - clear >= LEAST.h ? clear : roof));
    if (high >= LEAST.h) return {x, y: foot - high, w: wide, h: high};
  }
  // No room over the lower staff: at the end of the line, past the notes of your bar. In its last bars at the start, which you have played
  const mine = notes.filter(e => barNo(g.p, g.p.ev[e.i].p) === at).map(({box}) => x0 + box.x + box.width),
    own = seen.flatMap(ends),
    far = inside(Math.max(...own) - LEAST.w, LEAST.w);
  return {x: far > Math.max(0, ...mine) + 4 ? far : inside(Math.min(...own), LEAST.w), y: roof, ...LEAST};
}
export const hideKeys = () => {
  drawn.splice(0).forEach(h => h.stop());
  if (!$('stage').classList.contains('jam')) $('keys').hidden = true; // the keys for your solo stay
};

// the stage, from the back to the front: the room, in the dream the same hall in colour (#hue), what stands in it, the dark, a lamp, the strings, you, the band
// The strings of a song you added are four dark shapes where the band stands, and the lamp is on you (.strings on the stage).
const QUARTET = ['violin', 'violin', 'violin', 'cello'], // in the places of MEMBERS
  TURNED = [true, false, false, true]; // and who looks the other way, so no two are alike
const svg = $('stage').querySelector('svg');
svg.innerHTML =
  `<g id="room"></g><g id="hue"></g><g id="things"></g>${NIGHT}<g id="lamp">${beam([0, 0, 1])}</g>` +
  QUARTET.map(
    (plays, i) => `<g class="s"><g${TURNED[i] ? ' transform="scale(-1 1)"' : ''}>${image(plays)}</g></g>`,
  ).join('') +
  `<g id="you"></g>` +
  MEMBERS.map((_, i) => `<g class="p on" id="p${i}">${member(i)}</g>`).join('');
export const WHO = MEMBERS.map(m => m.plays);
const people = MEMBERS.map((_, i) => $('p' + i)),
  bobs = people.map(p => p.querySelector('.b-body')),
  heads = people.map(p => parts(p, 'head')),
  strums = people.map(p => parts(p, 'foreL')),
  sticks = parts(people[0], 'foreR'),
  quartet = [...svg.querySelectorAll('.s')];
let plays = solo, // the instrument the soloist is drawn with here
  strung = false, // the strings are on the stage, in place of the band
  me, // you, in the drawing that belongs to the place
  at = null, // the place that is drawn: its number in VENUE, or DREAM
  wide = 0; // the stage is so many times wider than high

// Everybody to their places, for the size the stage has now.
function arrange() {
  const box = $('stage').getBoundingClientRect();
  if (!box.height) return;
  if (at === null) return place(ROOM); // nothing was played yet
  const n = at === DREAM ? 0 : there || strung ? MEMBERS.length : band();
  wide = box.width / box.height;
  const [x, ...size] = frame(at, wide, n);
  // held upright, the pause button would lie on the face at the left of the hall
  put(svg, 'viewBox', [x - (at === HALL && win.up ? 62 : 0), ...size].map(v => v.toFixed(1)).join(' '));
  draw1($('room'), room(at, wide, {quiet: true}));
  draw1($('hue'), at === DREAM ? room(at, wide) : '');
  draw1(
    $('things'),
    things(at, n) + matYou(at, wide) + MEMBERS.map((_, i) => (i < n ? matOf(at, wide, i) : '')).join(''),
  );
  put($('you'), 'transform', spotOf(at, wide, -1));
  people.forEach((p, i) => put(p, 'transform', spotOf(at, wide, i)));
  quartet.forEach((s, i) => put(s, 'transform', spotOf(at, wide, i)));
  spot(-1);
}
// something new from the shop is in use
export function dressUp() {
  dress(svg);
  arrange();
}
// draw a part of the stage again only when it is another one
const draw1 = (el, art) => {
  if (el.art !== art) el.innerHTML = el.art = art;
};
new ResizeObserver(arrange).observe($('stage'));
// the light is on member i, or on you
export function spot(i) {
  if (at === null) return;
  const st = standing(at, wide || 2),
    [x, y, size] = i < 0 ? st.you : st.band[i];
  put($('lamp'), 'transform', `translate(${x} ${y}) scale(${size})`);
  if (i >= 0) people[i].classList.add('on', 'solo');
  else people.forEach(p => p.classList.remove('solo'));
}

// the play screen
// say() is read out by a screen reader. While the music waits for you it is written on the stage too, until you play the note it was said at,
// and its first line between two rounds. Never while a tune goes by in time, nor in a gig, the dream or a reading line: there all is said by a picture.
// A gig is at its venue, what you practise is in the garage, and the dream in its concert hall, whatever the place.
export function place(i) {
  if (i === at) return arrange();
  at = i;
  const own = i === DREAM ? 'gala' : i === HALL ? 'hall' : '';
  if (!me || $('you').dataset.at !== own) {
    $('you').dataset.at = own;
    $('you').innerHTML = you(own);
    me = pianist($('you'));
    me.rest();
  }
  arrange();
}
export function setStage(p) {
  takeUp(p);
  if (plays !== solo) {
    plays = solo;
    people[SOLOIST].innerHTML = member(SOLOIST);
    bobs[SOLOIST] = people[SOLOIST].querySelector('.b-body');
    heads[SOLOIST] = parts(people[SOLOIST], 'head');
    warmUp();
  }
  strung = !!p.strings && !dreaming();
  $('stage').classList.toggle('strings', strung);
  place(dreaming() ? DREAM : (seq?.v ?? ROOM));
  document.body.classList.toggle('bare', bare(p));
  draw(p);
  mark();
  scene();
}
// The parts of the dream, a sign for each: played well, the one you are at, still to come. By microphone it has no chords (1).
// The orchestra takes on more of its colour with each group that is in, but never all: the music in front stays the clearest.
const PART = ['tune', 'chords', 'scales', 'read'],
  MOST = 0.6;
export const seats = () => {
  const now = seq.items[seq.k].sec;
  $('stage').classList.add('dream');
  place(DREAM);
  $('hue').style.setProperty('--in', Math.min(MOST, seq.in.length / 4));
  const kinds = seq.mic ? [0, 2, 3] : [0, 1, 2, 3];
  row(
    kinds
      .map(k => `<i${seq.in.includes(k) ? ' class="ok"' : k === now ? ' class="now"' : ''}>${ic(PART[k])}</i>`)
      .join(''),
  );
};

// the run is over: put away what belongs to playing, and give the page its size between runs. on: a set goes on, so the place stays
export function strike(on) {
  $('stage').classList.remove('lit', 'count', 'nap', 'call', 'jam', 'over');
  $('lane').classList.remove('yours', 'back');
  $('score').classList.remove('onlyl', 'onlyr', 'beat');
  delete $('stage').dataset.sky;
  $('sky').innerHTML = '';
  $('turn').hidden = true;
  document.body.classList.remove('hush', 'why', 'fix', 'words');
  bobs.forEach(b => put(b, 'transform', ''));
  sway(0);
  [...heads, ...strums, sticks].forEach(l => turnBy(l, 0));
  me?.rest();
  spot(-1);
  dots(0);
  counted(0);
  listens(null);
  here(-1);
  fence();
  if (on) return;
  guest();
  $('laps').hidden = true;
  $('stage').classList.remove('dream');
  document.body.classList.remove('bare', 'slim');
  redraw();
}

// the number of the count-in. say() reads it out too
let shownCount = 0;
function counted(n) {
  if (n === shownCount) return;
  shownCount = n;
  $('count').hidden = !n;
  $('count').textContent = n || '';
}

// once a frame: the lights, the count and the laps follow the state of the run
export function scene() {
  const st = $('stage'),
    now = ctx.currentTime,
    pos = g.lead ? (now - g.t0) / g.per : 0,
    count = !!g.lead && !g.hear && pos < g.from,
    ln = $('lane').classList;
  if (+st.dataset.n !== heard()) show(heard());
  const hush = now < g.hush;
  if ($('turn').hidden === hush) {
    $('turn').hidden = !hush;
    document.body.classList.toggle('hush', hush);
    document.body.classList.toggle('why', hush && !!$('score').querySelector('.ev.slip')); // pink notes to see behind the words
  }
  document.body.classList.toggle('fix', !!g.sec || !!g.step || !!g.bars);
  for (const h of 'lr') $('score').classList.toggle('only' + h, g.sec?.one === h); // the other hand is faint
  $('score').classList.toggle('beat', g.beat); // larger dots over the bar
  const waits = !g.lead || (g.round && pos < 0),
    words = waits && !hush && !seq && !g.teach && !g.hear && !g.p.read && said === g.i && !!$('big').textContent;
  document.body.classList.toggle('words', words);
  if (words) wordsClear();
  if (g.teach && said !== g.i) hint('');
  st.classList.toggle('lit', !g.sec && g.n >= band());
  st.classList.toggle('count', count);
  // your turn: the note that waits for you pulses until you play it
  ln.toggle('yours', !g.lead && (g.stall || (!g.laps.length && g.i === (g.sec ? g.sec.a : 0))));
  if (count) {
    st.style.setProperty('--up', (calm ? 0 : 26 * Math.abs(Math.sin(Math.PI * pos))) + 'deg');
    dots(Math.ceil(g.from - g.c0 - 1e-6), Math.max(0, Math.floor(pos - g.c0) + 1));
  } else dots(0);
  counted((g.lead && !g.hear && !hush && g.count) || 0); // it may go on after the sticks, see countAloud() in lead.js
  if (!dreaming()) row(g.p.loop && !seq && !g.hear ? rounds() : whose());
  if (!calm) hands();
  weather(pos);
}

// Where the music needs the room, or on a phone held upright, the words lie at the foot of the screen, over a line you are not on.
// On the last line they lie at the top of the music, below the pause button.
// If they would cover notes there, and there is room for them between two lines or under the keyboard, they go there.
let placed = '', // the words the keyboard has made room for
  settled = ''; // the words that have found their own place, and what was on the page then
function wordsClear() {
  const {shown, lineOf} = page,
    {classList, style} = $('say');
  classList.toggle('up', !(shown[shown.indexOf(lineOf[pg(g.i)]) + 1] >= 0));
  style.setProperty('--y', Math.max($('lane').getBoundingClientRect().top, win.up ? edge.t + 64 : 0) + 6 + 'px');
  if (!(page.full || page.slim)) return;
  const now = $('big').textContent + $('small').textContent + $('eart').textContent,
    all = [now, $('ear').hidden, $('keys').hidden, lineOf[pg(g.i)], shown, !!page.peek, win.w, win.h].join();
  if (settled === all && ($('keys').hidden || placed === now))
    return classList.toggle('free', !!style.getPropertyValue('--fy'));
  classList.remove('free');
  if (!$('keys').hidden && placed !== now) {
    placed = now;
    beside();
  }
  settled = all;
  const spot = clearSpot();
  style.setProperty('--fx', spot ? spot[0] + 'px' : '');
  style.setProperty('--fy', spot ? spot[1] + 'px' : '');
  classList.toggle('free', !!spot);
}
// Where the words cover nothing, when they do where they are now: from there upwards, in the middle or on the right. Nothing when they are clear, or when no place is.
function clearSpot() {
  const box = $('say').getBoundingClientRect(),
    GAP = 2,
    taken = [
      ...evs()
        .filter((_, i) => uncut(i))
        .flatMap(e => e.els),
      ...document.querySelectorAll('#pz, #ear'),
      ...($('keys').hidden ? [] : [$('keys')]),
    ]
      .map(e => e.getBoundingClientRect())
      .concat(peekBox() ?? [])
      .filter(r => r.width && r.bottom > 0 && r.top < win.h),
    free = (x, y) =>
      taken.every(
        r => r.right + GAP < x || r.left - GAP > x + box.width || r.bottom + GAP < y || r.top - GAP > y + box.height,
      );
  if (free(box.left, box.top)) return null;
  const xs = [box.left, win.w - Math.max(8, edge.r) - box.width]; // on the left is the clef
  for (let y = win.h - edge.b - 6 - box.height; y > edge.t + 4; y--) for (const x of xs) if (free(x, y)) return [x, y];
  return null;
}

// Your hands on the stage go down with each right key. The run says how far it is: every step on is a note you played or one that was skipped.
let was = {};
// A lap with a change says what it asks, and has its weather over the stage. Hail bounces, wind rises and falls as you do, snow sways one way for long and back for short.
export const ASKS = {
  short: 'Short notes',
  swell: 'Soft, loud, soft',
  swing: 'Long, short',
  rain: 'Soft notes',
  night: 'No numbers',
};
const SIGNS = {short: 'hail', swell: 'wind', swing: 'snow', rain: 'rain', night: 'moon'};
const BITS = 36; // drops, stones or flakes
// What falls has its place from left to right, its moment and its size, spread without a pattern. For a player who wants no motion there is a sign.
function weather(pos) {
  const st = $('stage'),
    now = g.p.change || '';
  if (st.dataset.sky !== now) {
    st.dataset.sky = now;
    $('sky').innerHTML = !now
      ? ''
      : calm
        ? ic(SIGNS[now])
        : Array.from(
            {length: BITS},
            (_, i) =>
              `<i style="--x:${(((i * 0.618) % 1) * 100).toFixed(1)};--at:${((i * 0.755) % 1).toFixed(2)};--big:${0.7 + 0.3 * (i % 3)}"></i>`,
          ).join('');
  }
  if (now !== 'swell' || calm) return;
  const gust = ((asked(g.p.dyn, Math.max(0, g.lead ? pos : (g.ev[g.i]?.p ?? 0))) - 1) / 3).toFixed(2); // 0 where the page says soft, 1 where it says loud
  if ($('sky').style.getPropertyValue('--gust') !== gust) $('sky').style.setProperty('--gust', gust);
}
// a tune in which the band has bars of its own, or you make some up
function whose() {
  if (!g.p.calls && !g.p.jam) return '';
  const st = $('stage').classList;
  return `<b>${st.contains('call') ? 'Listen' : st.contains('jam') ? 'Make it up' : 'Read and play'}</b>`;
}
// The rounds of a scale: a bead for each, those behind you and those to come. In the last bar of a round it says what follows, and the dots of the repeat sign light up.
function rounds() {
  const left = lapsLeft(g.laps.length),
    near =
      !g.sec && g.i > 0 && g.ev[g.ev.length - 1].p - (g.ev[g.i]?.p ?? Infinity) < g.p.bar && g.i >= g.ev.length / 2,
    word = left < 2 ? (g.laps.length ? 'Last time' : '') : near ? 'Again' : ASKS[g.p.change] || '';
  $('lane').classList.toggle('back', near && left > 1);
  return (
    (word && `<b>${word}</b>`) +
    g.laps.map(l => `<i${l.clean ? ' class="ok"' : ''}></i>`).join('') +
    '<i class="now"></i>' +
    '<i class="to"></i>'.repeat(Math.max(0, left - 1)) +
    (tuneComes() ? `<s>${ic('tune')}</s>` : '')
  );
}
function hands() {
  const now = {g, i: g.i, lead: g.lead, hits: g.hits};
  if (was.g === g) {
    if (now.i > was.i) evs()[pg(now.i - 1)].classList.contains('hit') && press(now.i - 1);
    else if (now.i < was.i && !was.lead)
      press(was.i); // the last note of a lap or of a stretch to practise: it goes round again
    else if (now.hits > was.hits) me.strike('R', ((now.hits * 3) % 8) / 7); // a solo: any of its notes
  }
  was = now;
  me.move();
}
function press(i) {
  for (const side of ['L', 'R']) {
    const own = e => e.n.filter(n => left(g.p, n) === (side === 'L')).map(n => n.m),
      note = own(g.ev[i]).at(-1),
      all = g.ev.flatMap(own),
      low = Math.min(...all);
    if (note) me.strike(side, (note - low) / (Math.max(...all) - low || 1));
  }
}
export const row = L => {
  const l = $('laps');
  if (l.hidden === !!L) l.hidden = !L;
  if (l.dataset.l !== L) l.innerHTML = l.dataset.l = L;
};

// the phone stopped the sound: a play sign over the band, any tap carries on
export const nap = on => document.body.classList.toggle('nap', on);

export const crew = () => {
  MEMBERS.forEach((_, i) => $('p' + i).classList.toggle('no', i >= band() && !(there && i === SOLOIST)));
  arrange();
};
// The one you play for at the open mic is there before the soloist joins your band for good.
let there = false;
export function guest(v = -1) {
  const now = VENUE[v]?.kind === 'duet' && band() <= SOLOIST;
  if (now === there) return;
  there = now;
  crew();
}
export function show(n) {
  const stays = there || (!!g?.rests && soloLeads()); // the soloist, who has the tune
  $('stage').dataset.n = n;
  MEMBERS.forEach((_, i) => $('p' + i).classList.toggle('on', i < n || (stays && i === SOLOIST)));
}
// Something is wrong, and you can put it right: it is said over everything, with one button to try again.
// kind: 'none' no piano, with a picture of one, and the way to play without it. 'lost' it was there. 'sound' the phone keeps the sound asleep.
export function tell(a, b = '', kind = 'lost') {
  say(a, b);
  const n = $('note'),
    // the button has words: a sign alone did not say what it does
    go = kind === 'sound' ? ` aria-label="${esc(b)}">${ic('hear')}` : `>${ic('again')}Try again`,
    other = kind === 'none' ? `<button data-n="screen">${ic('piano')}Try it on the screen</button>` : '';
  n.dataset.kind = kind;
  n.innerHTML = `<button class="round" data-n="home" aria-label="Back">${ic('back')}</button><div>${kind === 'none' ? pianoPic(true) : ''}${kind === 'sound' ? '' : `<h2>${esc(a)}</h2><p>${esc(b)}</p>`}<button class="main" data-n="go"${go}</button>${other}${kind === 'sound' ? `<h2 class="tag">${esc(b)}</h2>` : ''}</div>`;
  n.hidden = false;
}
let said = null; // the note it was said at
export function say(a, b = '') {
  // Anything new to say belongs on the stage, so it takes the result down. Only when it is up: page.js watches it.
  if (!$('res').hidden) $('res').hidden = true;
  $('big').textContent = a;
  $('small').textContent = b;
  said = g && g.i;
  hint([a, b].filter(Boolean).join('. ').replace('.. ', '. '));
}
// the same on the strip, at your own pace (play/teach.js). There is room for one thing: that the piano is not heard goes first
let told = '';
function hint(text) {
  told = text;
  const el = $('teach')?.querySelector('.hint'),
    ear = $('eart').textContent;
  if (!el) return;
  if (el.textContent !== (ear || text)) el.textContent = ear || text;
  el.classList.toggle('long', !!ear);
}
// By microphone, while no note is heard: how loud it is, from 0 to 1, as a bar under the sign of the microphone, or null to take it away.
// The words have their own line under those of say(), so neither takes the place of the other, and a screen reader says them once.
export function listens(loud, words = '') {
  const off = loud === null,
    line = off ? '' : words;
  if ($('ear').hidden !== off) $('ear').hidden = off;
  if (!off) $('ear').style.setProperty('--loud', loud.toFixed(2));
  if ($('eart').textContent === line) return;
  $('eart').textContent = line;
  hint(told);
}
// the strings lean into the bow, each the other way than the one beside
const sway = lean =>
  quartet.forEach((s, i) =>
    put(
      s.firstChild,
      'transform',
      (TURNED[i] ? 'scale(-1 1)' : '') + (lean ? ` skewX(${((i % 2 ? 2.5 : -2.5) * lean).toFixed(1)})` : ''),
    ),
  );
export function dance(pos, n) {
  if (calm) return;
  const s = Math.sin(Math.PI * (((pos % 1) + 1) % 1)); // up and down once a beat
  me.dance(s);
  if (dreaming()) return;
  if (strung) return sway(n ? Math.sin(Math.PI * pos) : 0); // over two beats, as the soloist
  // the soloist sways instead, over two beats, with the head still at the instrument
  const lean = n > SOLOIST || g?.p?.duet || g?.p?.solo ? Math.sin(Math.PI * pos) : 0;
  put(bobs[SOLOIST], 'transform', lean ? `skewX(${(-2.5 * lean).toFixed(1)})` : '');
  bobs.forEach((b, i) => {
    if (i === SOLOIST) return;
    const on = i < n ? s : 0;
    put(b, 'transform', on ? `translate(0 ${(-3 * on * (i ? 1 : 0.6)).toFixed(2)})` : '');
    turnBy(heads[i], [-5, 4, 5][i] * on);
    turnBy(strums[i], [22, 9, 14][i] * on);
  });
  turnBy(sticks, n ? 24 * s : 0);
}
export const hold = on => {
  document.body.classList.toggle('run', on);
  $('setup').hidden = on;
};
