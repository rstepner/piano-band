// The start of the game: draws the first screen, and wakes the sound after a call or a locked screen.

import './screens/edges.js';
import {g, save, src, store} from './state.js';
import {lesson} from './content/lessons.js';
import {crew} from './draw/stage.js';
import {again, closeMic} from './piano/input.js';
import {awake} from './play/run.js';
import {hearEnd} from './play/lead.js';
import {front} from './screens/front.js';
import {path} from './screens/home.js';
import {intro, pick} from './screens/cards.js';
import {ob} from './screens/first-run.js';
import {names} from './screens/menu.js';
import {pause, stop, wake} from './screens/pause.js';

addEventListener('pointerdown', wake);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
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
  if (g) {
    awake();
    wake();
  }
});
names();
crew();
pick();
if (lesson()) intro();
path(); // the first screen shows the place the road has come to
if (!save.ob) {
  if (save.aud) {
    save.ob = 1;
    store();
  } else ob(0);
}
if (save.ob) front();
import('./screens/fresh.js');
