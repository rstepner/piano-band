// The size of the screen, and how far to keep from its edges. Everything that is laid out by hand asks here, never the window.
// Full screen on an iPhone: the page runs under the camera and the round corners, and the browser may not say so.
// style.css keeps everything you read or tap this far from the edges (--e-l and so on). Colours and pictures still reach them.
// With the browser bar showing, iOS keeps the page clear by itself, and the page is smaller than the screen: then these are 0.
// main.js imports this file first, so that the size is right before anything is drawn again after a turn of the phone.

const long = Math.max(screen.width, screen.height),
  camera = navigator.maxTouchPoints > 0 && long < 1000 && long > 2 * Math.min(screen.width, screen.height); // a long phone
export const edge = {l: 0, r: 0, t: 0, b: 0};
// w and h: the page, in pixels. up: it is held upright. low: a phone on its side, where every pixel of height counts.
// u: the unit of the screens that are drawn as one picture, 932 by 430 on its side and 430 by 760 upright. style.css has it as --u.
export const win = {w: 0, h: 0, up: false, low: false, u: 1};

// The page is measured, not the window: in an app like MIDIWeb Browser innerHeight is still the old one when the phone was just turned.
const page = document.createElement('div');
page.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none';
document.body.append(page);

const after = [];
// f is called after the size of the page changed
export const onTurn = f => after.push(f);
const between = (low, x, high) => Math.max(low, Math.min(x, high));
function measure() {
  const {width: w, height: h} = page.getBoundingClientRect(),
    glass = document.getElementById('glass')?.offsetHeight || 0, // the keyboard on the screen: the page ends above it
    all = h + glass;
  if (!w || !h || (w === win.w && h === win.h)) return;
  const up = w < all,
    full = camera && Math.max(w, all) >= long;
  Object.assign(win, {
    w,
    h,
    up,
    low: h <= 480,
    u: up ? between(0.8, Math.min(w / 430, h / 760), 1.6) : between(0.7, Math.min(w / 932, h / 430), 1.7),
  });
  // on its side the camera can be at either end
  Object.assign(
    edge,
    full ? (up ? {l: 0, r: 0, t: 59, b: 34} : {l: 59, r: 59, t: 0, b: 21}) : {l: 0, r: 0, t: 0, b: 0},
  );
  const root = document.documentElement;
  root.style.setProperty('--under', edge.b + 'px'); // for that keyboard, which is then the lowest thing
  if (glass) edge.b = 0;
  for (const k in edge) root.style.setProperty('--e-' + k, edge[k] + 'px');
  root.style.setProperty('--u', win.u.toFixed(3) + 'px');
  root.classList.toggle('upright', up);
  after.forEach(f => f());
}
measure();
new ResizeObserver(measure).observe(page);
addEventListener('resize', measure);
