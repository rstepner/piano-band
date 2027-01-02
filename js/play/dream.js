// The dream that opens the game and sets your level, and waking up from it.

import {$, dreaming, flow, g, save, seq, setSeq, src, store, to} from '../state.js';
import {ctx, orch, tuneUp} from '../sound.js';
import {POS, line} from '../content/reading.js';
import {LESSONS, nick} from '../content/lessons.js';
import {byId} from '../content/pieces.js';
import {venueOf} from '../content/venues.js';
import {band} from '../draw/people.js';
import {wakeUp} from '../scenes/scenes.js';
import {claps} from '../scenes/sounds.js';
import {hold, say} from '../draw/stage.js';
import {PARTS, heardWords, nextPart, placeOf, well, won} from './placing.js';
import {careerAt, firstLeft, lastOpen, lessonNow, levelNow, openTo} from './progress.js';
import {pick, seqShow} from './sets.js';
import {BARS, playTheme} from './theme.js';
import {canKeys, trouble, wantMic, wired} from '../piano/input.js';
import {fetchArt, tableau} from '../draw/art.js';
import {DREAM} from '../draw/places.js';
import {win} from '../screens/edges.js';

// The dream: you are the soloist, and each group of the orchestra comes in when you play its part well.
// What you play is decided as you go, in placing.js. It sets where you start in the lessons, on the road and in reading, nothing else.
export async function dream() {
  if (flow.busy) return;
  flow.busy = true;
  let ready = false;
  try {
    ready = await wired(); // first, while your tap still counts as one: a browser asks for the piano only then
    if (flow.ob !== DREAMING) return; // skipped meanwhile
    // The phone keeps the sound asleep until a tap: stay here, where a tap is what comes next
    if (!ready && src) return;
    if (ready) {
      tuneUp();
      await inHall({groups: bar => [0, 1, 2, 3].slice(0, 1 + (bar >> 1))}); // one more group every two bars
    }
  } finally {
    flow.busy = false;
  }
  if (!ready) return noPiano();
  obEnd();
  const mic = src === 'mic'; // it stays so to the end, also when a keyboard turns up in the middle
  setSeq({aud: true, mic, k: 0, res: [], in: [], items: following([], mic), next: heard, over: woke});
  hold(true);
  seqShow();
  await to.play();
  if (g || !dreaming()) return;
  setSeq(null);
  src ? to.ob(DREAMING) : noPiano();
}
// There is nothing to play on: the page with the ways to connect one, which says what failed. The hall comes again when one works.
// Who did not choose the microphone was looking for a keyboard, though connect() tries the microphone too.
function noPiano() {
  $('note').hidden = true; // it is said there
  to.ob(0, trouble === 'silent' ? trouble : wantMic || !canKeys ? 'mic' : 'piano');
}

// the part that comes after those in res, as the list of what is still to play: one, or none at the end
function following(res, mic) {
  const next = nextPart(res, mic);
  if (!next) return [];
  const id = PARTS[next.sec][next.rung];
  return [{...next, ...(typeof id === 'number' ? {gen: () => line(POS[id])} : {p: byId(id)})}];
}

// A part was played, with these numbers. Played well, it brings in its group. By microphone no part is for the second group, so it comes in with the first.
function heard(st) {
  const {sec, rung} = seq.items[seq.k],
    ok = well(sec, st);
  seq.res.push({sec, rung, ok});
  if (ok) seq.lost = false; // no longer lost (offer.js)
  if (ok && !seq.in.includes(sec)) {
    const groups = seq.mic && sec === 0 ? [0, 1] : [sec];
    seq.in.push(...groups);
    groups.forEach(k => orch(k, st.p.h.at(-1), ctx.currentTime + 0.05, 0.9, 0));
  }
  seq.items = [...seq.items.slice(0, seq.k + 1), ...following(seq.res, seq.mic)];
}

// ---------- the orchestra plays, and you listen ----------
// The whole hall, and the theme. clap: the hall applauds after it. A tap or a piano key goes on at once.
let leave = null,
  since = 0; // when it began. The key or tap that started it, and the last keys of a tune, do not end it.
function inHall({clap, ...how}) {
  return new Promise(go => {
    const o = $('ob'),
      on = {},
      over = () => {
        on.stop();
        clearTimeout(on.timer);
        leave = null;
        go();
      };
    // the orchestra stands there pale, and takes on its colours group by group
    o.innerHTML = `<button class="hall" data-ob="on" aria-label="Go on">${dreamHall({quiet: true})}<div class="lit">${dreamHall({crowd: clap, clap})}</div></button>`;
    o.hidden = false;
    const lit = o.querySelector('.lit');
    const applaud = () => {
      o.querySelector('.crowd').classList.add('on');
      const beat = k => {
        if (k > 1) return over(); // the scene of waking up claps on
        claps(ctx.currentTime);
        on.timer = setTimeout(beat, 500, k + 1);
      };
      beat(0);
    };
    since = performance.now();
    leave = over;
    on.stop = playTheme({
      ...how,
      tick(beats, bar) {
        const ins = how.groups(bar);
        lit.style.opacity = ins.length / 4;
      },
      done: clap ? applaud : over,
    });
  });
}
// true when there was an orchestra to listen to
export function onward() {
  if (!leave) return false;
  if (performance.now() - since > 800) leave();
  return true;
}

// The dream found a lower lesson than the one you are at: you choose, over the hall. True: go on from the lower one. found: that lesson, l: where you would go on, was: the one you are at.
let answer = null;
const number = l => 'lesson ' + (LESSONS.indexOf(l) + 1);
const ask = (found, l, was) =>
  new Promise(go => {
    answer = go;
    $('ob').innerHTML =
      `<div class="hall">${dreamHall()}</div><div class="quiz new"><p><span>This test says ${number(found)}.</span> <span>You are at ${number(was)}.</span></p><div><button class="main" data-ob="low">Go on from ${number(l)}</button><p>Every place and star stays yours.</p></div><div><button data-ob="stay">Stay at ${number(was)}</button></div></div>`;
  });
export function decide(low) {
  answer?.(low);
  answer = null;
}

// where your lessons begin from now on. first: your first play, from before that lesson
function beginAt(l, first) {
  save.from = save.piece = l.id;
  save.first = first;
}
// lesson l on the page
function put(l) {
  flow.part = 0;
  pick();
  say(`Lesson ${LESSONS.indexOf(l) + 1}`, nick(l));
}
// the lesson of one of the PLACES
export const lessonAt = place => LESSONS.find(l => l.parts.some(p => p.id === place.lesson));
// You begin at another place than the one the first dream found (screens/earlier.js). Nothing was played since, so save.open may go down too. The reading stays as it was found.
export function startAt(place) {
  const l = lessonAt(place);
  beginAt(l, place.first);
  save.open = venueOf(l.id);
  delete save.day;
  store();
  put(l);
  to.front();
}

// The dream is over. The start level and the reading position are set. However it went, the whole orchestra plays the end of the theme and the hall claps.
// Then the scene of waking up plays and says your level, the van drives to your place on the road, and the first screen opens underneath.
// With a lower level than before nothing is set until you chose (ask()), and the van does not drive.
async function woke({res, mic}) {
  const begun = save.from || Object.keys(save.pd).length,
    was = begun && levelNow(),
    from = careerAt(), // the place you were at
    climbs = from < lastOpen(); // you went back once, and are on the way up again
  const place = placeOf(res, mic),
    found = lessonAt(place),
    down = !!was && LESSONS.indexOf(found) < LESSONS.indexOf(was),
    l = down ? firstLeft(found, was) : found, // Career asks for no lesson again that you are through with
    lower = down && l !== was;
  const take = () => {
    save.rp = won(res, 3);
    openTo(venueOf(l.id));
    beginAt(l, place.first);
    save.from = found.id;
    // on the way up it goes on from the new lesson, and not at the newest place at once
    save.low = lower || (climbs && venueOf(l.id) < lastOpen()) ? l.id : '';
    if (lower) delete save.day; // it was made for the other lesson
    store();
  };
  if (!lower) take();
  put(lower ? was : l);
  fetchArt(tableau(0, [win.w, win.h], band())); // you wake up there
  flow.busy = true;
  await inHall({from: BARS / 2, groups: () => [0, 1, 2, 3], clap: true});
  const back = lower && (await ask(found, l, was));
  flow.busy = false;
  obEnd();
  if (back) {
    take();
    put(l);
  }
  const count = l => `Lesson ${LESSONS.indexOf(l) + 1} of ${LESSONS.length}`,
    card = (l, says) => ({name: `${count(l)}: ${nick(l)}`, says}),
    rough = mic ? ' With the microphone this is a rough guess.' : '';
  if (back) wakeUp(card(l, 'Your lessons in Career go on here.' + rough));
  else if (lower) wakeUp(card(was, 'You go on where you were.'));
  else {
    const [says, onRoad] = begun ? Array(2).fill(changed(l, was)) : started(l, res),
      also = !begun && l !== LESSONS[0] && {name: 'Start earlier', go: () => to.earlier(place)};
    // the road shows the place that Career opens at, and the number of the lesson that comes next there
    wakeUp(card(l, says + rough), {from, to: careerAt(), level: count(lessonNow() || levelNow()), says: onRoad, also});
  }
  to.front();
}
// After the first dream: what the card after waking up says, and the one on the road
const started = (l, res) =>
  l === LESSONS[0]
    ? ['We start at the beginning. The first tune is Mary Had a Little Lamb.', 'Your first lesson is waiting.']
    : [`${heardWords(res)} Next: ${nick(l)}.`, 'Too hard or too easy? Every lesson is open.'];
// What the dream changed for who had begun already, when it found no lower lesson. l: the lesson it found, was: the one you were at.
function changed(l, was) {
  if (!lessonNow()) return 'Your place in Career stays the same.';
  return was === l ? 'The same as before.' : `You were at ${number(was)}. Your lessons in Career go on here.`;
}

// ---------- the screen of the dream (screens/first-run.js) ----------
export const DREAMING = 1; // the number of its screen
// the whole concert hall of the dream. more: as scene() in draw/places.js takes it
export const dreamHall = more => tableau(DREAM, [win.w, win.h], 0, more);
// It only closes the page. The first run is over (save.ob) with the first right key of the dream (offer.js), or when a lesson begins.
export const obEnd = () => {
  flow.ob = -1;
  $('ob').hidden = true;
  $('ob').innerHTML = '';
};
