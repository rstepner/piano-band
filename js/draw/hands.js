// Which finger, which key: hand positions before a run and hints during it.

import {g} from '../state.js';
import {plays} from '../content/fingers.js';
import {inHand, left, pass, top} from '../music.js';
import {bare, page} from './sheet.js';
import {say, showHand, showKeys} from './stage.js';
import {upper} from '../util.js';

// say where a note sits without giving its name away, as a whole phrase: "on line 2 of ...", "just below ..."
export function where(st) {
  const one = page && !page.grand && !page.bass; // the right hand alone: its staff needs no name, and the first lessons have not said it yet
  if (st === 28)
    return one
      ? 'on one short line below the staff'
      : 'on one short line, just under the treble staff or just over the bass staff';
  if (st < 28 && one)
    return st === 27
      ? 'hanging under one short line below the staff'
      : st === 26
        ? 'on the second short line below the staff'
        : 'hanging under the second short line below the staff';
  const tr = st > 28,
    b = tr ? 30 : 18,
    k = st - b,
    staff = one ? 'staff' : tr ? 'treble staff' : 'bass staff';
  if (k < 0) return `${k === -1 ? 'just' : 'on a short line'} below the ${staff}`;
  if (k > 8) return `${k === 9 ? 'just' : 'on a short line'} above the ${staff}`;
  return `${k % 2 ? 'in space' : 'on line'} ${(k >> 1) + 1} of the ${staff}, counting up`;
}

// fingering
const FING = ['', 'thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'];

// Before a scale starts: where the hand sits, on the keyboard picture and in words.
function handStart(p) {
  const ev = p.ev;
  if (ev[0].lf) {
    const [l, r] = ev[0].n;
    showKeys([l.m, r.m], {[l.m]: ev[0].lf, [r.m]: ev[0].f});
    return say(p.t.split(',')[0], `Both hands. Left ${FING[ev[0].lf]} and right ${FING[ev[0].f]} on ${r.s}.`);
  }
  let j = 1;
  while (j < ev.length && !pass(ev, j) && top(ev[j]).m > top(ev[j - 1]).m) j++;
  const first = ev.slice(0, j),
    lab = {};
  first.forEach(e => (lab[e.n[0].m] = e.f));
  showKeys([ev[0].n[0].m], lab);
  const cap = upper(FING[ev[0].f]);
  say(
    p.t.split(',')[0],
    `${ev[0].lh ? 'Left' : 'Right'} hand. ${cap} on ${ev[0].n[0].s}${
      first.length > 1
        ? ', then fingers ' +
          first
            .slice(1)
            .map(e => e.f)
            .join(' ')
        : ''
    }.${pass(ev, j) ? ' A circled number means the hand moves.' : ''}`,
  );
}

// What to show when a run starts: the hand position a lesson piece names, or the start of a scale.
export function startHand(p) {
  if (bare(p)) return say(p.t.split(',')[0], p.hand?.text); // only the music: the finger number under the first note is enough
  if (p.hand) {
    showKeys(
      g.ev[0].n.map(n => n.m), // of your own notes, as the flute may start
      p.hand.keys,
    );
    say(p.t.split(',')[0], p.hand.text);
  } else if (p.allF && p.ev[0].f) handStart(p);
}

// The hand that plays these events of the run, or both hands. Where a finger is not known, or the tune shows none, only the keys.
export function showBar(ev) {
  const hands = [false, true].map(lh => new Map(plays(g.p, lh).map(x => [x.i, x]))),
    own = ev.map(e => ({
      ...e,
      n: e.n.map(n => {
        const lh = left(g.p, n),
          x = hands[+lh].get(e.k);
        return {...n, lh, f: x?.f?.[x.n.findIndex(a => a.m === n.m)]};
      }),
    }));
  if (!g.p.dark && own.every(e => e.n.every(n => n.f))) showHand(own);
  else showKeys([...new Set(ev.flatMap(e => e.n.map(n => n.m)))], {});
}

// A word about how you sit, after a long pause or a stretch that would not go: that is when a player gets tense. One of these at most in a run, and the next one the time after.
const BODY = [
  'Drop your shoulders.',
  'Keep your wrist soft.',
  'Curve your fingers.',
  'Sit so that your elbows are level with the keys.',
];
let next = 0;
export function posture() {
  if (g.body) return '';
  g.body = true;
  return BODY[next++ % BODY.length];
}

// While playing: say what the hand does next when it has to move.
export function coach(i) {
  const both = g.ev[0].lf,
    lh = !pass(g.ev, i),
    ev = both ? g.ev.map(e => inHand(e, lh)) : g.ev, // the hand that moves, the right one first
    how = pass(ev, i);
  if (!how) {
    if (g.coached) say(g.sec ? '' : g.p.t.split(',')[0], '');
    g.coached = false;
    return;
  } // the move is done: take its tip down
  const e = ev[i],
    nm = e.n[0].s;
  g.coached = true;
  if (both) return say(`${lh ? 'Left' : 'Right'} hand: ${how === 'under' ? 'thumb under' : `finger ${e.f} over`}`);
  if (g.sec) say(how === 'under' ? 'Thumb under' : `Finger ${e.f} over`);
  else if (how === 'under') say('Thumb under', `Pass your thumb under to ${nm}.`);
  else say(`Finger ${e.f} over`, `Cross your ${FING[e.f]} over the thumb to ${nm}.`);
}
