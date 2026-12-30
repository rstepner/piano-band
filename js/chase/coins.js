// A run pays a few coins for its metres. The bookings stay the way to earn: a good run is worth about a quarter of the smallest one (FEE in js/play/bookings.js), and a day has an end.
// save.chase.paid: [day, coins]: what the runs of that day paid.

import {save, today} from '../state.js';
import {earnCoins} from '../play/shop.js';
import {on} from './bus.js';

const METRES = 250, // for one coin
  DAY = 15; // coins a day, and no more

on('over', ({facts}) => {
  const [day, had] = save.chase.paid || [],
    before = day === today() ? had : 0,
    coins = Math.min(Math.floor(facts.metres / METRES), DAY - before);
  if (coins < 1) return;
  save.chase.paid = [today(), before + coins];
  earnCoins(coins); // this stores both
  facts.coins = coins;
});
