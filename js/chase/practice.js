// What a run was good for: how many runs of the scale and how many chords of the changes there were, and how many of them were clean. The page after the run says it in one line (end.js).
// Clean is without a wrong key and with every note, and in a scale for both hands with both of them.
// save.chase.half: [day, key, hand]: a run ended after the way up of this scale, clean and steady, and before the way down. The next free run of that day begins with the way down.
// Once the two have made a round it is [day] alone, so that the save of another device does not bring it back (join() in js/sync.js).

import {on} from './bus.js';
import {save, store, today} from '../state.js';
import {CH} from '../content/scales.js';
import {LEVELS, ride, turn} from '../play/keys.js';
import {even} from '../play/score.js';
import {levelledUp} from '../play/why.js';
import {nameOf, sideOf, HANDS} from './inkey.js';
import {per} from './moves.js';

const DOWN = 2; // the ramp with the way down (ramp() in inkey.js)
const kindOf = it => (it.kind.id === 'leap' && it.scale ? 'scales' : it.kind.id === 'wall' ? 'chords' : '');
let done;
// up: the way up was clean and steady, in this run or in the one before. half: it was the one before
on('begin', ({run}) => {
  const [day, key, hand] = save.chase.half || [],
    half = !!run.goal && run.focus === 'scales' && day === today() && key === run.key.of && hand === sideOf(run.key);
  done = {scales: [0, 0], chords: [0, 0], octaves: +half, up: half, half, changes: 0, row: 0, speed: 0};
  if (half) run.rung = run.from = DOWN;
});
const count = (it, clean) => {
  const n = done[kindOf(it)];
  if (!n) return;
  n[0] += +clean;
  n[1]++;
};
on('pass', ({run, it, clean}) => {
  count(it, clean && !it.thin);
  rounds(run, it, clean && !it.thin);
});
on('hit', ({run, it}) => {
  count(it, false);
  rounds(run, it, false);
});

// ---------- what it counts for ----------
// The same rounds that the rehearsal asks for: the scale up one octave and down again, clean and steady, or chord 1, 4, 5 and 1 in a row, clean. The first ramp has five notes only, so it is none.
function rounds(run, it, clean) {
  const kind = kindOf(it);
  if (kind === 'chords') {
    // the walls of a tune ask for its own chords, which is no round
    if (it.tune) return;
    // the four walls of the changes, from the first one on. In a key without a tune they come twice more, one after the other
    const k = (it.k || 0) % 4;
    done.row = clean && (!k || done.row) ? k + 1 : 0;
    if (done.row < 4) return;
    done.changes++;
    done.row = 0;
  } else if (kind === 'scales' && clean && steady(run, it)) {
    done.octaves += Math.floor(it.notes.length / 7);
    done.up ||= it.notes.length === 8 && !it.ids[0];
  } else return;
  done.speed ||= Math.round(60 / per(run));
}
// the notes of a ramp as score.js wants them: the seconds of a beat from one to the next, and between the hands
function steady(run, {offs, gaps, every}) {
  const beat = per(run),
    r = offs.slice(1).map((off, i) => ({q: beat + (off - offs[i]) / every, per: beat, gap: gaps[i + 1] || 0}));
  return even({r, lapR: 0, ev: [{sp: every}]});
}
// What so many rounds of a key are worth, for the chase and the sprint: they are written down as rounds of the rehearsal are (js/play/keys.js), and here is what the page says of it.
// key: a scale of SC1. bpm: how fast. grew: the pieces that went up a level.
export function counts(key, {scale = 0, chords = 0, bpm}) {
  const all = [
      scale && ride(turn(key), scale, Math.round(bpm.scale)),
      chords && ride(turn(CH.find(p => p.of === 'ch' + key.of)), chords, Math.round(bpm.chords)),
    ].filter(Boolean),
    up = all.filter(x => x.level > x.was).map(x => x.p),
    words = [
      ...(up.length ? [`${levelledUp(up)}.`] : []),
      ...all
        .filter(x => !up.includes(x.p))
        .map(({p, rounds, need, short, before, level}) => {
          const what = `${nameOf(key)} ${p.kind === 'Chords' ? 'chords' : 'scale'}`;
          if (before) return `Your ${what} already went up today.`;
          if (level === LEVELS) return `Your ${what} stays fresh.`;
          return `${rounds} of ${need} rounds for your ${what}${short && rounds === need - 1 ? '. The last one is in the rehearsal' : ' today'}.`;
        }),
    ];
  return {words: words.join(' '), grew: up};
}

// in the words of the page
export function practised({key}, {scales, chords}) {
  const name = nameOf(key),
    runs = `${scales[0]} of ${scales[1]} scale ${scales[1] === 1 ? 'run' : 'runs'} clean`,
    changes = `${chords[0]} of ${chords[1]} ${chords[1] === 1 ? 'chord' : 'chords'} clean`;
  if (!scales[1]) return chords[1] ? `Chords in ${name}: ${changes}.` : '';
  return `${name}, ${HANDS[sideOf(key)]}: ${runs}${chords[1] ? `, ${changes}` : ''}.`;
}
// Is a way up left without its way down? It is kept for the hand that played it, as a round may bring the turn of the other one. A way down alone is no half.
function keepHalf({key}) {
  const left = done.up && done.octaves % 2 > 0;
  if (!left && !done.half) return false;
  save.chase.half = left ? [today(), key.of, sideOf(key)] : [today()];
  store();
  return left;
}
on('over', ({run, facts}) => {
  facts.practised = practised(run, done);
  const half = keepHalf(run); // before the round counts
  const scale = done.octaves >> 1,
    chords = done.changes;
  if (scale || chords)
    // a ramp has a note on each beat, where the scale of the rehearsal has two
    facts.counted = counts(run.key, {scale, chords, bpm: {scale: done.speed / 2, chords: done.speed}});
  else if (half) facts.counted = {words: 'The way up is done. The way down makes it a round.', grew: []};
  else if (done.scales[1])
    facts.counted = {words: 'The scale up and down, clean and even, counts as a round of practice.', grew: []};
  else if (done.chords[1] > 1)
    facts.counted = {words: 'Chord 1, 4, 5 and 1 in a row, all clean, count as a round of practice.', grew: []};
});
