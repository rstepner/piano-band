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
import {PARTS, nextPart, placeOf, well, won} from './placing.js';
import {lastOpen, lessonNow, levelNow, openTo} from './progress.js';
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

// The dream is over. The start level and the reading position are set. However it went, the whole orchestra plays the end of the theme and the hall claps.
// Then the scene of waking up plays and says your level, the van drives to your place on the road, and the first screen opens underneath.
async function woke({res, mic}) {
  const begun = save.from || Object.keys(save.pd).length,
    was = begun && lessonNow(),
    from = lastOpen(); // the place you were at
  const {lesson, first} = placeOf(res, mic),
    i = LESSONS.findIndex(l => l.parts.some(p => p.id === lesson)),
    l = LESSONS[i];
  save.rp = won(res, 3);
  openTo(venueOf(l.id));
  save.from = save.piece = l.id;
  save.first = first;
  store();
  flow.part = 0;
  pick();
  say(`Lesson ${i + 1}`, nick(l));
  fetchArt(tableau(0, [win.w, win.h], band())); // you wake up there
  flow.busy = true;
  await inHall({from: BARS / 2, groups: () => [0, 1, 2, 3], clap: true});
  flow.busy = false;
  obEnd();
  const place = l => `Lesson ${LESSONS.indexOf(l) + 1} of ${LESSONS.length}`,
    says = begun ? changed(l, was) : 'Your lessons in Career start here.';
  // The road shows the place that Career opens at, and the number of the lesson that comes next there. After a lower level in the dream that is not l.
  wakeUp(
    {name: `${place(l)}: ${nick(l)}`, says: says + (mic ? ' With the microphone this is a rough guess.' : '')},
    {from, to: lastOpen(), level: place(lessonNow() || levelNow()), says},
  );
  to.front();
}
// What the dream changed for who had begun already. l: the lesson it found, was: the one you were at.
// The road never closes behind you, so after a lower level it can go on at a later lesson than l.
function changed(l, was) {
  const now = lessonNow(),
    number = l => 'lesson ' + (LESSONS.indexOf(l) + 1);
  if (!now) return 'Your place in Career stays the same.';
  if (now !== l) return `Your lessons in Career ${now === was ? 'stay' : 'go on'} at ${number(now)}.`;
  if (was === l) return 'The same as before.';
  return `${was ? `You were at ${number(was)}. ` : ''}Your lessons in Career go on here.`;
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
