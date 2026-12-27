// Full screen on an iPhone: the page then runs under the camera and the round corners, and the browser may not say so.
// style.css keeps everything you read or tap this far from the edges (--e-l and so on). Colours and pictures still reach them.
// With the browser bar showing, iOS keeps the page clear by itself, and the page is smaller than the screen: then these are 0.
// main.js imports this file first, so that the edges are right before anything is drawn again after a turn of the phone.

const long = Math.max(screen.width, screen.height),
  camera = navigator.maxTouchPoints > 0 && long < 1000 && long > 2 * Math.min(screen.width, screen.height); // a long phone
export const edge = {l: 0, r: 0, t: 0, b: 0};
function measure() {
  const side = innerWidth > innerHeight,
    full = camera && (side ? innerWidth : innerHeight) >= long;
  // on its side the camera can be at either end
  Object.assign(
    edge,
    full ? (side ? {l: 59, r: 59, t: 0, b: 21} : {l: 0, r: 0, t: 59, b: 34}) : {l: 0, r: 0, t: 0, b: 0},
  );
  for (const k in edge) document.documentElement.style.setProperty('--e-' + k, edge[k] + 'px');
}
measure();
addEventListener('resize', measure);
