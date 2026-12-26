// The dream that opens the game and sets your level, and waking up from it.

import {$, calm, dreaming, flow, g, save, setSeq, src, store} from '../state.js';
import {ctx, tuneUp} from '../sound.js';
import {POS, line} from '../content/reading.js';
import {LESSONS, nick} from '../content/lessons.js';
import {byId} from '../content/pieces.js';
import {venueOf} from '../content/venues.js';
import {wakeUp} from '../scenes/scenes.js';
import {upright} from '../scenes/set.js';
import {claps} from '../scenes/sounds.js';
import {audience} from '../scenes/wake.js';
import {sway, wholeHall} from '../draw/hall.js';
import {say} from '../draw/stage.js';
import {hold, play, wired} from './run.js';
import {PARTS, nextPart, placeOf, won} from './placing.js';
import {openTo} from './progress.js';
import {seqShow} from './sets.js';
import {BARS, playTheme} from './theme.js';
import {offerFirst, path} from '../screens/home.js';
import {pick} from '../screens/cards.js';
import {ob, obEnd, obK} from '../screens/first-run.js';

// The dream: you are the soloist, and each group of the orchestra comes in when you play its part well.
// What you play is decided as you go, in placing.js. It sets where you start on the road and in reading, nothing else.
export async function dream() {
  if (flow.busy) return;
  flow.busy = true;
  let ready = false;
  try {
    ready = await wired(); // first, while your tap still counts as one: a browser asks for the piano only then
    if (obK !== 2) return; // skipped meanwhile
    // The phone keeps the sound asleep until a tap: stay here, where a tap is what comes next
    if (!ready && src) return;
    if (ready) {
      tuneUp();
      await inHall({groups: bar => [0, 1, 2, 3].slice(0, 1 + (bar >> 1))}); // one more group every two bars
    }
  } finally {
    flow.busy = false;
  }
  obEnd();
  setSeq({aud: true, k: 0, res: [], in: [], items: following([])});
  hold(ready);
  seqShow();
  if (!ready) return; // no piano: the first part waits for the Play button
  await play();
  if (!g && dreaming() && src && ctx.state !== 'running') {
    setSeq(null);
    ob(2);
  }
}

// the part that comes after those in res, as the list of what is still to play: one, or none at the end
export function following(res) {
  const next = nextPart(res);
  if (!next) return [];
  const id = PARTS[next.sec][next.rung];
  return [{...next, ...(typeof id === 'number' ? {gen: () => line(POS[id])} : {p: byId(id)})}];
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
    o.innerHTML = `<button class="obh" data-ob="on" aria-label="Go on">${wholeHall(upright(), [], clap ? `<g class="crowd">${audience}</g>` : '')}</button>`;
    o.hidden = false;
    const all = o.querySelectorAll('.gr');
    const applaud = () => {
      o.querySelector('.crowd').classList.add('on');
      const beat = k => {
        if (k > 3) return over();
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
        all.forEach((e, k) => e.classList.toggle('in', ins.includes(k)));
        if (!calm) sway(beats, o, ins);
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
// Then the scene of waking up plays, and the road opens underneath.
export async function woke({res}) {
  const {lesson, first} = placeOf(res),
    i = LESSONS.findIndex(l => l.id === lesson),
    l = LESSONS[i];
  save.rp = won(res, 3);
  openTo(venueOf(lesson));
  save.aud = {play: lesson, rp: save.rp};
  save.piece = $('piece').value = lesson;
  offerFirst(first);
  store();
  flow.part = 0;
  pick();
  say(`Level ${i + 1}`, nick(l));
  flow.busy = true;
  await inHall({from: BARS / 2, groups: () => [0, 1, 2, 3], clap: true});
  flow.busy = false;
  obEnd();
  wakeUp(`You start at level ${i + 1}: ${nick(l)}`);
  path();
}
