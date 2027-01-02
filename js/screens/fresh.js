// A page left open on a phone stays on an old version of the game. So it looks for a new one, and loads it while you are at home, never while you play.
// GitHub Pages gives every file the time of the last merge.

import {$, g} from '../state.js';
import {view} from './page.js';

const mine = Date.parse(document.lastModified),
  TRIED = 'band-game-fresh'; // the version loaded last, so that a page the browser keeps handing out again is not loaded for ever
let looked = 0;

export const idle = () =>
  ['front', 'path', 'place'].includes(view()) &&
  !g &&
  !document.hidden &&
  $('ob').hidden &&
  $('menu').hidden &&
  !document.querySelector(
    ':is(#scene, #copy, #warm, #chase, #sprint, #late):not([hidden]), dialog[open], input:focus',
  );

async function look() {
  if (!idle() || Date.now() - looked < 60000) return;
  looked = Date.now();
  try {
    const time = (await fetch(location.pathname, {method: 'HEAD', cache: 'no-store'})).headers.get('last-modified');
    if (!(Date.parse(time) > mine) || sessionStorage.getItem(TRIED) === time) return;
    // the browser may keep files for ten minutes: fetch each one anew first, or old and new ones would be mixed
    const files = performance.getEntriesByType('resource').map(e => e.name);
    await Promise.all(
      [location.href, ...files.filter(f => f.startsWith(location.origin) && /\.(js|css)$/.test(f))].map(f =>
        fetch(f, {cache: 'reload'}),
      ),
    );
    if (!idle()) return;
    sessionStorage.setItem(TRIED, time);
    location.reload();
  } catch (e) {} // no network: play on
}
look();
document.addEventListener('visibilitychange', look);
// every time you come home, once the road has moved on
new MutationObserver(() => setTimeout(look, 3000)).observe(document.body, {attributeFilter: ['data-at']});
