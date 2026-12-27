// The band and you: one drawing of each person, where everybody stands, and what your hands do. Every picture of the band comes from here.
// Units are those of the stage: feet at y 254, the floor from 252, the sun round x 195.
// Class names: a is a line and face goes away in the dark, so the CSS can turn a person into a shadow. b- names the parts that can move, and b-board your keyboard.

// Everybody in the band, in the order they join. This is the one place that says who they are.
// name, and plays: what the messages call them while you play. flag: its name in save.flag once they are in. why: what brought them. icon: the sign of that skill.
// x: where the drawing stands. head: the top left corner of the head, 56 by 56. neck: where the head turns, in the member's own drawing.
// dots: how much it takes to bring them, as play/progress.js counts it. from: the place in VENUE of the first venue where they can join, when they do not from the start.
// Nobody knows of such a member before: no shadow stands for them.
// strum: the arm that plays: its shoulder, in the member's own drawing, and how far it turns.
export const MEMBERS = [
  {
    name: 'Drummer',
    plays: 'Drums',
    flag: 'beat',
    dots: 1,
    why: 'you held the beat through a whole tune',
    icon: 'bpm',
    x: 195,
    head: [167, 86],
    neck: [195, 134],
    art: `<g class="b-body"><path d="M168 196q-2-52 27-52t27 52z" fill="#1f8f86"/><path d="M195 144q29 0 27 52h-20z" fill="#17736c"/>
      <rect x="188" y="130" width="14" height="18" fill="#9a5a3c"/>
      <g class="b-head"><circle cx="195" cy="116" r="20" fill="#b56d49"/><path d="M174 118q-6-28 21-28t21 28q-6-14-21-14t-21 14z" fill="#35102e"/><path d="M174 110h42v5h-42z" fill="#f2577f"/>
        <g class="face"><circle cx="188" cy="119" r="2.4" fill="#35102e"/><circle cx="202" cy="119" r="2.4" fill="#35102e"/><path d="M187 126q8 8 16 0z" fill="#fff6ea"/></g></g>
      <g class="b-armL"><path class="a" d="M172 156L150 172L146 160" fill="none" stroke="#b56d49" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path class="a" d="M146 160L132 138" stroke="#fff6ea" stroke-width="4" stroke-linecap="round"/></g>
      <g class="b-armR"><path class="a" d="M218 156L240 172L244 160" fill="none" stroke="#b56d49" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path class="a" d="M244 160L258 138" stroke="#fff6ea" stroke-width="4" stroke-linecap="round"/></g></g>
      <path class="a" d="M128 164V254M262 164V254" stroke="#7a2c5e" stroke-width="3"/>
      <ellipse cx="128" cy="163" rx="25" ry="5" fill="#ffe9a8"/><ellipse cx="262" cy="163" rx="25" ry="5" fill="#ffe9a8"/>
      <rect x="160" y="172" width="32" height="24" rx="5" fill="#f2577f"/><rect x="198" y="172" width="32" height="24" rx="5" fill="#f2577f"/>
      <rect x="158" y="170" width="36" height="6" rx="3" fill="#fff6ea"/><rect x="196" y="170" width="36" height="6" rx="3" fill="#fff6ea"/>
      <rect x="134" y="200" width="34" height="18" rx="4" fill="#f2577f"/><rect x="132" y="197" width="38" height="6" rx="3" fill="#fff6ea"/>
      <rect x="224" y="196" width="36" height="46" rx="5" fill="#d13d66"/><rect x="222" y="193" width="40" height="6" rx="3" fill="#fff6ea"/>
      <circle cx="195" cy="220" r="35" fill="#d13d66"/><circle cx="195" cy="220" r="29" fill="#fff6ea"/><path d="M195 191a29 29 0 0 1 0 58q14-29 0-58z" fill="#ecd9c6"/><circle cx="195" cy="220" r="9" fill="#f2577f"/>`,
  },
  {
    name: 'Bass player',
    plays: 'Bass',
    flag: 'chords',
    dots: 1,
    why: 'you changed chords cleanly in the left hand',
    icon: 'chords',
    x: 74,
    head: [46, 72],
    neck: [0, 116],
    strum: [18, 138, 16],
    art: `<g transform="translate(74 0)"><g class="b-body"><path d="M-15 180L-22 250h16L0 198L8 250h16L15 180z" fill="#35102e"/><path d="M-26 248h22v8h-26zM6 248h22l4 8H6z" fill="#fff6ea"/>
      <g class="b-head"><circle cx="0" cy="96" r="29" fill="#5a2348"/></g>
      <rect x="-6" y="112" width="12" height="18" fill="#6e3b27"/>
      <path d="M-21 186v-46q0-16 21-16t21 16v46z" fill="#ffb84a"/><path d="M6 125q15 2 15 15v46H9z" fill="#ec9a2c"/>
      <g class="b-head"><circle cx="0" cy="101" r="17" fill="#8a4c33"/>
        <g class="face"><path d="M-15 95h30v4q-2 7-8 7t-7-6q-1 6-7 6t-8-7z" fill="#1d0719"/><path class="a" d="M-6 111q6 5 12 0" fill="none" stroke="#35102e" stroke-width="2.4" stroke-linecap="round"/></g></g>
      <g transform="rotate(-24 0 172)"><rect x="-86" y="167" width="80" height="8" rx="3" fill="#6b2a1a"/><path d="M-100 162h18v16h-14q-8-6-4-16z" fill="#35102e"/><path d="M-16 158q10-12 22-2q14-10 24 4q10 22-10 30q-14 4-20-4q-12 8-18-6z" fill="#2ba99c"/><path d="M4 162h18v5H4zM4 174h18v5H4z" fill="#fff6ea"/></g>
      <path class="a" d="M-18 138L-40 164L-50 184" fill="none" stroke="#8a4c33" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="b-strum"><path class="a" d="M18 138L32 160L14 168" fill="none" stroke="#8a4c33" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>`,
  },
  {
    name: 'Guitarist',
    plays: 'Guitar',
    flag: 'scales',
    dots: 3,
    why: 'you played scales cleanly in several keys',
    icon: 'scales',
    x: 316,
    head: [288, 74],
    neck: [0, 118],
    strum: [-18, 140, -16],
    art: `<g transform="translate(316 0)"><g class="b-body"><path d="M-15 184L-26 250h16L0 204L12 250h16L15 184z" fill="#2c6fa8"/><path d="M-32 248h24v8h-24zM10 248h22l4 8H10z" fill="#d13d66"/>
      <g class="b-head"><path d="M-23 104q-4-32 23-32t23 32l5 34q-14 8-28 2q-14 6-28-2z" fill="#a82a2a"/></g>
      <rect x="-6" y="114" width="12" height="18" fill="#d99a7a"/>
      <path d="M-20 190v-48q0-16 20-16t20 16v48z" fill="#fff6ea"/><path d="M6 127q14 2 14 15v48H9z" fill="#ecd9c6"/><path d="M-20 148h40v7h-40zM-20 164h40v7h-40z" fill="#d13d66"/>
      <g class="b-head"><circle cx="0" cy="104" r="17" fill="#f3bd9c"/><path d="M-18 100q2-18 20-18t17 18q-12-2-18-9q-6 8-19 9z" fill="#a82a2a"/>
        <g class="face"><circle cx="-6" cy="106" r="2.3" fill="#35102e"/><circle cx="6" cy="106" r="2.3" fill="#35102e"/><ellipse cx="0" cy="114" rx="4" ry="3" fill="#35102e"/></g></g>
      <g transform="rotate(22 0 174)"><rect x="6" y="169" width="66" height="7" rx="3" fill="#6b2a1a"/><path d="M68 164h16q4 10-2 15H68z" fill="#35102e"/><path d="M14 158q-8-12-20-3q-16-9-25 6q-8 20 9 28q12 4 19-4q12 6 17-6z" fill="#ffd05a"/><circle cx="-6" cy="172" r="8" fill="#35102e"/></g>
      <path class="a" d="M18 140L38 164L46 184" fill="none" stroke="#f3bd9c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="b-strum"><path class="a" d="M-18 140L-34 162L-12 170" fill="none" stroke="#f3bd9c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>`,
  },
  {
    name: 'Singer',
    plays: 'Singer',
    flag: 'lines',
    dots: 3,
    from: 3,
    why: 'you read fresh lines well in three hand positions',
    icon: 'read',
    x: 446,
    head: [418, 64],
    neck: [0, 116],
    strum: [-18, 139, 12],
    art: `<g transform="translate(446 0)"><g class="b-body">
  <path d="M-15 182L-28 250h23L0 206L5 250h23L15 182z" fill="#f2577f"/><path d="M-29 248h23v8h-27zM6 248h23l4 8H6z" fill="#ffd05a"/>
  <g class="b-head"><circle cx="0" cy="74" r="11" fill="#35102e"/><path d="M-21 104q-2-25 21-25t21 25l1 12q-22 8-44 0z" fill="#35102e"/></g>
  <rect x="-6" y="112" width="12" height="18" fill="#c08a5c"/>
  <path d="M-20 190v-50q0-16 20-16t20 16v50z" fill="#f2577f"/><path d="M6 125q14 2 14 15v50H9z" fill="#d13d66"/><rect x="-20" y="177" width="40" height="7" fill="#35102e"/>
  <g class="b-head"><circle cx="0" cy="102" r="17" fill="#e3b083"/><path d="M-18 100q1-18 18-18t18 18q-9-2-13-9q-7 9-23 9z" fill="#35102e"/><g class="face">
    <g class="b-shut"><circle cx="-6" cy="105" r="2.300" fill="#35102e"/><circle cx="6" cy="105" r="2.300" fill="#35102e"/><path class="a" d="M-5 111q5 5 10 0" fill="none" stroke="#35102e" stroke-width="2.400" stroke-linecap="round"/></g>
    <g class="b-open" visibility="hidden"><path class="a" d="M-9.500 105q3-3.500 6 0M3.500 105q3-3.500 6 0" fill="none" stroke="#35102e" stroke-width="2.400" stroke-linecap="round"/><ellipse cx="0" cy="112" rx="5" ry="4.500" fill="#35102e"/><path d="M-3.500 114.500q3.500-3 7 0q-3.500 3.500-7 0z" fill="#f2577f"/></g>
  </g></g>
  <g class="b-strum"><path class="a" d="M-18 139L-42 134L-50 108" fill="none" stroke="#e3b083" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>
  <path class="a" d="M36 253L18 126" stroke="#fff6ea" stroke-width="4" stroke-linecap="round"/><path d="M22 256q14-8 28 0z" fill="#fff6ea"/>
  <path class="a" d="M18.500 130L16 122" stroke="#7a2c5e" stroke-width="8" stroke-linecap="round"/><circle cx="14" cy="118" r="6.500" fill="#fff6ea"/>
  <path class="a" d="M18 140L42 154L25 172" fill="none" stroke="#e3b083" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  </g></g>`,
  },
];
export const SINGER = 3;
export const BACK_TO_FRONT = [1, 2, 3, 0]; // the drum kit stands before its neighbours
export const LEFT_TO_RIGHT = [1, 0, 2, 3];
// who is drawn when these are in: they, and the shadows of those still to be found
export const drawn = (band, order = BACK_TO_FRONT) => order.filter(i => band.includes(i) || !MEMBERS[i].from);

// ---------- you ----------
const EDGES = [-71, -57, -43, -29, -15, -1, 13, 27, 41, 55, 71]; // where each white key of your keyboard starts
const REACH = {L: [-63, -37], R: [37, 63]}; // how far each hand goes, lowest first: outside the body, so it is always in sight
const middle = side => (REACH[side][0] + REACH[side][1]) / 2;
// an arm from the shoulder over the elbow to the hand, which is up above the keys or down on them
const arm = (side, x, up) => {
  const way = side === 'L' ? -1 : 1;
  return `M${20 * way} 154L${(x * 0.55 + 24 * way).toFixed(1)} ${(181 - up * 0.4).toFixed(1)}L${x.toFixed(1)} ${(197 - up).toFixed(1)}`;
};
const UP = 9;

// Seen from behind, looking over at the band, round x 0
export const YOU = `<g class="b-board"><path class="a" d="M-45 206L45 254M45 206L-45 254" stroke="#7a2c5e" stroke-width="7" stroke-linecap="round"/>
  <rect x="-77" y="182" width="154" height="26" rx="5" fill="#5a2348"/><path d="M-72 184h144v4h-144z" fill="#7a2c5e"/><path d="M-71 194h142v11h-142z" fill="#fff6ea"/>
  ${['L', 'R'].map(side => `<rect class="b-key${side}" x="-71" y="194" width="14" height="11" fill="#f2577f" visibility="hidden"/>`).join('')}
  <path class="a" d="${EDGES.slice(1, -1)
    .map(x => `M${x} 194v11`)
    .join('')}" stroke="#35102e" stroke-width="2"/></g>
  <path d="M-23 214L-31 248h15L-6 214zM23 214L31 248h-15L6 214z" fill="#2c6fa8"/><path d="M-36 246h22v8h-26zM14 246h22l4 8H14z" fill="#fff6ea"/>
  <path class="a" d="M0 218V250M-13 252h26" stroke="#7a2c5e" stroke-width="5" stroke-linecap="round"/>
  <g class="b-body"><path d="M-23 188h46l4 28h-54z" fill="#2c6fa8"/><rect x="-27" y="212" width="54" height="9" rx="4.500" fill="#d13d66"/>
    <rect x="-7" y="128" width="14" height="18" fill="#a86d4b"/>
    <path d="M-25 194q-3-52 25-52t25 52z" fill="#fff6ea"/><path d="M8 143q19 5 17 51H13z" fill="#ecd9c6"/>
    <path class="a" d="M-13 146L0 170L13 146M0 170V190" fill="none" stroke="#d13d66" stroke-width="5" stroke-linejoin="round"/>
    <g class="b-head"><circle cx="0" cy="116" r="19" fill="#c98a63"/>
      <path d="M-19 112h19v8q-2 14-11 14q-9-8-8-22z" fill="#5a2348"/><circle cx="0" cy="119" r="4.500" fill="#a86d4b"/>
      <path d="M-20 111q-2-27 21-27t20 25z" fill="#d13d66"/><rect x="-22" y="105" width="44" height="9" rx="4" fill="#f2577f"/>
      <circle cx="12" cy="118" r="2.300" fill="#35102e"/><path class="a" d="M7 126q4 2 7-1" fill="none" stroke="#35102e" stroke-width="2.400" stroke-linecap="round"/></g></g>
  ${['L', 'R'].map(side => `<path class="a b-hand${side}" d="${arm(side, middle(side), UP)}" fill="none" stroke="#c98a63" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`;

// change an attribute only when it is another one, so a frame in which nothing moves costs nothing
export const put = (el, k, v) => el.getAttribute(k) === v || el.setAttribute(k, v);

// Brings the drawing of you inside el to life. Call move() once a frame.
export function pianist(el) {
  const body = el.querySelector('.b-body'),
    head = el.querySelector('.b-head'),
    hands = {};
  for (const side of ['L', 'R'])
    hands[side] = {x: middle(side), line: el.querySelector('.b-hand' + side), key: el.querySelector('.b-key' + side)};
  return {
    // a hand goes down on a key, which lights up. spot: 0 for the lowest note this hand has in the piece, 1 for the highest
    strike(side, spot) {
      const h = hands[side],
        [low, high] = REACH[side],
        k = EDGES.findLastIndex(x => x <= low + (high - low) * spot);
      Object.assign(h, {from: h.x, to: low + (high - low) * spot, at: performance.now()});
      put(h.key, 'x', String(EDGES[k]));
      put(h.key, 'width', String(EDGES[k + 1] - EDGES[k]));
      put(h.key, 'visibility', 'inherit');
    },
    // 40 ms to get there, 160 ms down, 120 ms up again, to wait above the keys
    move() {
      for (const side in hands) {
        const h = hands[side];
        if (!h.at) continue;
        const t = performance.now() - h.at,
          up = Math.min(1, Math.max(0, (t - 200) / 120));
        h.x = h.from + (h.to - h.from) * Math.min(1, t / 40);
        put(h.line, 'd', arm(side, h.x, UP * up));
        if (up) put(h.key, 'visibility', 'hidden');
        if (up === 1) h.at = 0;
      }
    },
    // the beat, 0 to 1, as the band gets it. The hands stay on the keys.
    dance(s) {
      put(body, 'transform', `translate(0 ${(-2.5 * s).toFixed(1)})`);
      put(head, 'transform', `rotate(${(3 * s).toFixed(1)} 0 134)`);
    },
    rest() {
      for (const side in hands) {
        const h = hands[side];
        h.at = 0;
        put(h.line, 'd', arm(side, h.x, UP));
        put(h.key, 'visibility', 'hidden');
      }
      this.dance(0);
    },
  };
}

// Brings the singer inside el to life. lean: -1 to 1, to the left or the right over the feet, with the free arm. open: the mouth.
export function singer(el) {
  const [body, arm, open, shut] = ['.b-body', '.b-strum', '.b-open', '.b-shut'].map(c => el.querySelector(c)),
    [x, y, far] = MEMBERS[SINGER].strum;
  return {
    move(lean, sings) {
      put(body, 'transform', `translate(0 254) skewX(${(-3 * lean).toFixed(1)}) translate(0 -254)`);
      put(arm, 'transform', `rotate(${(far * lean).toFixed(1)} ${x} ${y})`);
      put(open, 'visibility', sings ? 'inherit' : 'hidden');
      put(shut, 'visibility', sings ? 'hidden' : 'inherit');
    },
  };
}

// ---------- where everybody stands ----------
// n: how many of the band there are. You are at the front left: beside the band on a low wide stage, before it on any other. Alone in a picture you have the sun.
// box: what has to be in sight, x y width height. you: your place. aside: how far each member steps aside from where the drawing stands, in the order of MEMBERS.
// amps: where the two stand. poster: where it hangs in the garage, so that nobody stands before it: x, y and size.
// The keyboard picture covers the right end of a wide stage, so with five on it everybody stands closer, and more to the left.
export function lineUp(n, wide) {
  const alone = {aside: [0, 0, 0, 0], amps: [0, 338]};
  if (wide && n > 3)
    return {
      box: [-250, 57, 970, 197],
      you: [-127, 0],
      aside: [0, -17, 16, 30],
      amps: [-262, 528],
      poster: [-38, 98, 0.65],
    };
  if (wide)
    return {
      box: [-290, 60, 970, 194],
      you: [n < 2 ? 14 : -190, 0],
      aside: [0, -70, 70, 0],
      amps: [-98, 436],
      poster: [-92, 98, 0.65],
    };
  if (!n) return {...alone, box: [0, 62, 390, 192], you: [195, 0]};
  if (n < 2) return {...alone, box: [-42, 60, 432, 290], you: [50, 90], poster: [345, 92, 0.6]};
  if (n < 4) return {...alone, box: [-65, 60, 505, 326], you: [16, 125], poster: [397, 92, 0.6]};
  return {...alone, box: [-60, 52, 560, 334], you: [20, 125], poster: [-14, 142, 0.6]};
}
