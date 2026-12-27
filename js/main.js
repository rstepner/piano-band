// The start of the game: draws the first screen, and wakes the sound after a call or a locked screen.

import './screens/edges.js';
import {g, save, src, store} from './state.js';
import {lesson} from './content/lessons.js';
import {crew} from './draw/stage.js';
import {closeMic} from './piano/input.js';
import {awake} from './play/run.js';
import {hearEnd} from './play/lead.js';
import {homeOn, path, view} from './screens/home.js';
import {intro, pick, ticks} from './screens/cards.js';
import {NIGHT, ob} from './screens/first-run.js';
import {names} from './screens/menu.js';
import {pause, stop, wake} from './screens/pause.js';

addEventListener('pointerdown', wake);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (src === 'mic') {
      if (g) stop();
      else closeMic();
    } else if (g && g.lead) g.hear ? hearEnd() : pause(true);
    return;
  }
  if (g) {
    awake();
    wake();
  }
});
ticks();
names();
crew();
pick();
if (lesson()) intro();
path();
if (save.ob && !save.band) {
  save.band = NIGHT;
  store();
  if (view === 'path' && homeOn) path();
}
if (!save.ob) {
  if (save.band && save.aud) {
    save.ob = 1;
    store();
  } else ob(0);
}
import('./screens/fresh.js');
