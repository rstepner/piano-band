// The best free run is kept in the save, as save.chase.ride. Of two devices the larger one counts (merge() in js/sync.js), as for every number.
// (save.chase.best in older saves is from before a free run had an end.)

import {save, store} from '../state.js';
import {on} from './bus.js';

on('over', ({facts}) => {
  if (!facts.goal || facts.metres <= facts.best) return;
  save.chase.ride = facts.metres;
  store();
});
