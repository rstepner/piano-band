// The best run is kept in the save. Of two devices the larger one counts (merge() in js/sync.js), as for every number.

import {save, store} from '../state.js';
import {on} from './bus.js';

on('over', ({facts}) => {
  if (facts.metres <= facts.best) return;
  save.chase.best = facts.metres;
  store();
});
