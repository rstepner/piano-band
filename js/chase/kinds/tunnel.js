// A tunnel, for the ear: it is dark, and the signs show no notes. The band plays the few notes that lead into the open lane, once a bar, and you play them back.
// What is asked and what the signs tell is in ../ear.js, the tunnel itself in ../picture/tunnel.js.

import {ic} from '../../draw/art.js';
import {sharps} from '../../draw/wheel.js';
import {lastOpen} from '../../play/progress.js';
import {guitar, pno} from '../../sound.js';
import {HEAR, INSIDE, room, tune} from '../ear.js';
import {mark, pos, right, show, swerve, wrong} from '../moves.js';
import {walls} from '../picture/tunnel.js';
import {CREAM, box, poly, stand} from '../picture/view.js';
import {pick, same} from '../road.js';

const LOUD = 0.42;
const spoken = s => s.replace('#', ' sharp').replace(/(?<=^[A-G])b/, ' flat');

// a sign: an ear, and a place for each note. A name stands in it when the note is played, or when it is told.
function board(it, open) {
  const {notes, shown, from, to} = it,
    done = open ? it.k : 0,
    places = notes.map((n, i) => {
      const name = i < done || shown[i];
      return `<i class="${i < done ? 'ok' : ''}">${name ? sharps(n.s) : '?'}</i>`;
    }),
    one = notes.length === 1 && !shown[0];
  return {
    notes,
    low: false,
    done,
    label: it.out
      ? 'you are here'
      : `Listen, then play it back. ${one ? `One note, from ${spoken(from.s)} to ${spoken(to.s)}` : `${notes.length > 1 ? 'It starts on' : 'It is'} ${spoken(notes[0].s)}`}`,
    html: `<div class="ears">${ic('ear')}<span>${places.join('')}</span>${one ? `<small>${sharps(from.s)} to ${sharps(to.s)}</small>` : ''}</div>`,
  };
}
// The signs of the other two lanes look the same, as the open one is for your ear to find. Once it is found, the two others go dark.
const boards = (it, run) =>
  [0, 1, 2].map(l => {
    const open = it.free[0] === l;
    if (it.out)
      return open ? board(it, true) : {notes: [], low: false, label: 'closed', html: '<div class="shut"></div>'};
    return l === run.lane ? null : board(it, open);
  });
function redraw(it, run, state) {
  run.signs.list = boards(it, run);
  mark(run, state);
}

const barrier = () => {
  box(-34, -30, 8, 30, '#5b6885');
  box(26, -30, 8, 30, '#5b6885');
  box(-46, -58, 92, 30, CREAM);
  for (const x of [-46, -10, 26]) poly([[x, -28], [x + 10, -28], [x + 20, -58], [x + 10, -58]], '#d9482b', 2); // prettier-ignore
};

export default {
  id: 'tunnel',
  quiet: true,
  comes: ({n, focus = 'mix'}) => n % 8 === 1 && n > 8 && lastOpen() > 0 && ['reading', 'mix'].includes(focus),
  // k: how many of its notes you have. missed: how often each one went wrong. struck: the beat of your last key. heard: this bar is played, as you are not in the middle of them. out: you found the lane.
  // mouth: the beat it begins on
  make: run => ({
    ...tune(run),
    free: [pick(run.rnd, [0, 1, 2].filter(l => l !== run.lane))], // prettier-ignore
    room: room(run.n, run.it?.beat ?? 0),
    ...{k: 0, missed: [], struck: -9, heard: false, begun: false, out: false},
  }),
  ask(it, run) {
    it.mouth = it.beat - INSIDE;
    show(run, boards(it, run));
  },
  sound(it, left, {beat, t, per, run}) {
    if (it.out) return;
    // the chord of the key first, as in the rounds by ear
    if (!it.begun && left > HEAR) guitar(run.key.of, t, 1.2);
    it.begun = true;
    const i = (HEAR - left) % 4,
      busy = it.k > 0 && beat - it.struck < 4; // nothing plays over your answer
    if (i === 0) it.heard = true;
    if (busy) it.heard = false;
    if (i >= 0 && left > 0 && it.heard && it.notes[i]) pno(it.notes[i].m, t, per * 0.9, LOUD);
  },
  key(it, key, run) {
    if (it.out) return;
    const {k, notes} = it,
      note = notes[k];
    it.struck = pos(run, key.t);
    if (!same(key.m, note.m)) {
      it.missed[k] = (it.missed[k] || 0) + 1;
      it.shown[k] ||= it.missed[k] > 1;
      it.k = +(k > 0 && same(key.m, notes[0].m)); // it may be the first one again
      redraw(it, run, 'slip');
      return wrong(run, key);
    }
    it.k++;
    it.out = it.k === notes.length;
    redraw(it, run, '');
    right(run, {...key, note, sign: run.signs.list[it.free[0]]});
    if (!it.out) return;
    run.last = note.s[0];
    swerve(run, it.free[0], key.t);
    // the rest of the way is short, in whole bars, but you do ride into it
    while (it.beat - 4 >= Math.max(it.struck, it.mouth) + 4) it.beat -= 4;
  },
  reach: (it, run) => it.free.includes(run.lane),
  draw(it, z, s) {
    for (const l of [0, 1, 2]) if (!it.free.includes(l)) stand(l - 1, z, 0.8, barrier);
    if (s.it === it) walls(it, s); // not when it is behind you
  },
};
