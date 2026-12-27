// The start of the game: draws the first screen, and wakes the sound after a call or a locked screen.

import './screens/edges.js';
import {g, save, src} from './state.js';
import {lesson} from './content/lessons.js';
import {crew} from './draw/stage.js';
import {again, closeMic, greet} from './piano/input.js';
import {ownSign, silence, tuneKeys, wakeKeys} from './piano/own.js';
import {front} from './screens/front.js';
import {ob} from './screens/first-run.js';
import './screens/onkey.js';
import {names} from './screens/menu.js';
import {hearEnd, pause, stop, wake} from './screens/pause.js';
import {awake} from './play/clock.js';
import {pick} from './play/sets.js';
import {intro} from './screens/home.js';
import './sync.js'; // store() needs it when two tabs are open

addEventListener('pointerdown', wake);
// a phone takes the end of a tap for a yes to sound, not its start
for (const e of ['pointerup', 'click']) addEventListener(e, tuneKeys, true);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    silence();
    if (src === 'mic') {
      if (g) stop();
      else closeMic();
    } else if (g && !g.copy) {
      if (g.hear) hearEnd();
      pause(true, true);
    }
    return;
  }
  again();
  wakeKeys();
  if (g) {
    awake();
    wake();
  }
});
names();
ownSign();
tuneKeys();
if (save.ob) greet(); // the first time, the first screen asks for the piano
crew();
pick();
if (lesson()) intro();
front();
if (!save.ob) ob(0);
import('./screens/account.js'); // and fresh.js with it
