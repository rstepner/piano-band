// Keeping progress in Supabase (js/sync.js): what happens to two saves that both went on, and the way from signing in to a wiped browser that gets all back.
// Supabase itself is made up here: a code that is always 123456, and one row for each email.
import test, {after, before, beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {chromium} from 'playwright';
import {serve} from './serve.js';

globalThis.localStorage ??= {getItem: () => null, setItem() {}};
globalThis.matchMedia ??= () => ({matches: false});
const {carry, merge, sumOf} = await import('../js/sync.js');
const {LIST, renumber} = await import('../js/renumber.js');
globalThis.Image ??= class {
  decode = async () => {};
};
globalThis.document ??= {body: {classList: {add() {}, remove() {}}}};
const {LESSONS} = await import('../js/content/lessons.js');
await import('../js/content/pieces.js'); // puts the pieces that lessons only name in their place
const {VENUE, venueOf} = await import('../js/content/venues.js');
const {LAYERS} = await import('../js/content/layers.js');
const {behind, canPick, learned, lessonNow, locked, markOf, ready, tuneOf, whyNow} =
  await import('../js/play/progress.js');
const {save: state} = await import('../js/state.js');
const both = (mine, cloud) => merge({save: mine, songs: []}, {save: cloud, songs: []}).save;

test('the route of the day and its coins: the later day counts, and on the same day the larger number', () => {
  const chase = (route, paid, dayBest) => ({chase: {route, paid, dayBest}}),
    old = chase(['2026-01-14', 900], ['2026-01-15', 4], 900),
    late = chase(['2026-01-15', 300], ['2026-01-15', 9], 700),
    want = chase(['2026-01-15', 300], ['2026-01-15', 9], 900);
  assert.deepEqual(both(old, late), want);
  assert.deepEqual(both(late, old), want);
});
test('the way up that waits in the chase: the later day counts, and one that is used up does not come back', () => {
  const half = (...x) => ({chase: {half: x}}),
    old = half('2026-01-14', 'C', 'r'),
    late = half('2026-01-15', 'G', 'l'),
    used = half('2026-01-15');
  for (const [a, b, want] of [
    [old, late, late],
    [late, used, used],
    [old, used, used],
    [{chase: {}}, late, late],
  ]) {
    assert.deepEqual(both(a, b), want);
    assert.deepEqual(both(b, a), want);
  }
});
test('how long you take to find a note in the chase: the larger number counts, and an old save has none', () => {
  const look = x => ({chase: {look: x}});
  assert.equal(both(look(2.4), look(1.7)).chase.look, 2.4);
  assert.equal(both(look(1.7), look(2.4)).chase.look, 2.4);
  assert.equal(both({chase: {best: 5}}, look(1.7)).chase.look, 1.7);
});
test('the best free run of the chase: the larger number counts, and an old save has none', () => {
  assert.deepEqual(both({chase: {ride: 900}}, {chase: {ride: 1200}}).chase, {ride: 1200});
  assert.deepEqual(both({chase: {best: 5000}}, {chase: {ride: 900}}).chase, {best: 5000, ride: 900});
});
test('how many things after the finale were done: the larger number counts, and an old save has none', () => {
  assert.equal(both({beyond: 3}, {beyond: 5}).beyond, 5);
  assert.equal(both({beyond: 2}, {}).beyond, 2);
});
test('how often a tune came back and held: the larger number counts, and an old save has none', () => {
  assert.deepEqual(both({held: {mary: 2, star: 1}}, {held: {mary: 1}}).held, {mary: 2, star: 1});
  assert.deepEqual(both({}, {held: {mary: 3}}).held, {mary: 3});
});
test('the name of the band: one that was skipped never takes a name away, and of two names the one in the cloud counts', () => {
  const named = bandName => ({bandName});
  for (const [mine, cloud, want] of [
    ['Loose Strings', undefined, 'Loose Strings'],
    [undefined, 'Loose Strings', 'Loose Strings'],
    ['Loose Strings', '', 'Loose Strings'],
    ['', 'Loose Strings', 'Loose Strings'],
    ['Loose Strings', 'Three Chords', 'Three Chords'],
    ['', undefined, ''],
  ])
    assert.equal(both(named(mine), named(cloud)).bandName, want);
  assert.equal(carry({}, named('Loose Strings'), named('')).bandName, 'Loose Strings', 'two tabs');
});
test('the sitting of today: the later day counts, and on the same day the one that is further on', () => {
  const day = (on, k) => ({day: [on, [['step', 'L1', 0]], [+!!k], k]});
  assert.deepEqual(both(day('2026-01-14', 1), day('2026-01-15', 0)), day('2026-01-15', 0));
  assert.deepEqual(both(day('2026-01-15', 1), day('2026-01-15', 0)), day('2026-01-15', 1));
  const long = {day: [...day('2026-01-15', 1).day, 400]};
  assert.deepEqual(both(long, day('2026-01-15', 0)), long, 'with the seconds it has gone on');
});
test('two saves that both went on: nothing earned gets lost', () => {
  const mine = {
    star: {gig0: 3, 'L1.0': 1},
    open: 1,
    fin: {L1b: 1},
    mine: {L1b: 1},
    coins: 40,
    own: ['hat'],
    last: {L1b: '2026-01-12'},
    back: {L1b: ['2026-01-12', 0]},
    parts: {my1: ['a', 'b']},
    unseen: {ids: ['u1']},
    hist: {
      read: [
        ['2026-01-10', 3],
        ['2026-01-12', 2],
      ],
    },
  };
  const cloud = {
    star: {gig0: 2, 'L2.0': 2},
    open: 2,
    fin: {L2b: 1},
    mine: {L2b: 1},
    coins: 90,
    own: ['lamp'],
    last: {L1b: '2026-01-11'},
    back: {L1b: ['2026-01-11', 1]},
    parts: {my1: ['b', 'c']},
    unseen: {ids: ['u2']},
    hist: {
      read: [
        ['2026-01-10', 4],
        ['2026-01-11', 5],
      ],
    },
  };
  assert.deepEqual(both(mine, cloud), {
    star: {gig0: 3, 'L1.0': 1, 'L2.0': 2},
    open: 2,
    fin: {L1b: 1, L2b: 1},
    mine: {L1b: 1, L2b: 1},
    coins: 90,
    own: ['lamp', 'hat'],
    last: {L1b: '2026-01-12'},
    back: {L1b: ['2026-01-11', 1]},
    parts: {my1: ['b', 'c', 'a']},
    unseen: {ids: ['u2', 'u1']},
    hist: {
      read: [
        ['2026-01-10', 4],
        ['2026-01-11', 5],
        ['2026-01-12', 2],
      ],
    },
  });
});
test('an almost empty browser takes the place and the song of the cloud', () => {
  const song = {h: ['C'], tune: [[0, 2, 64]]};
  assert.deepEqual(both({piece: 'L1', open: 0, song: {h: ['G'], tune: [], x: 1}}, {piece: 'L9', open: 3, song}), {
    piece: 'L9',
    open: 3,
    song,
  });
});
test('a riff is taken whole, its chords with its tune', () => {
  const mine = {h: ['C', 'F'], tune: [[0, 4, 64]]},
    now = {h: ['C', 'G'], tune: [[0, 2, 67]]};
  assert.deepEqual(both({riff: mine}, {riff: now, riffed: 1}), {riff: now, riffed: 1});
  assert.deepEqual(both({riff: mine}, {}).riff, mine);
  assert.deepEqual(carry({}, {riff: mine}, {riff: now}).riff, now);
  const grown = {h: ['C', 'F', 'G', 'C'], tune: [[0, 4, 64]]};
  const longer = {riff: grown, riffed: 2};
  assert.deepEqual(both(longer, {riff: now, riffed: 1}), longer, 'the one that has grown');
  assert.deepEqual(both({riff: mine}, {riff: grown}).riff, grown);
});
test('the song you are writing is taken whole, its chords with its tune', () => {
  const was = {h: ['C', 'Am'], tune: [[0, 4, 64]], n: 1},
    mine = {h: ['C', 'G'], tune: [[0, 2, 67]], n: 1},
    now = {h: ['Am', 'F', 'C', 'G'], tune: [[0, 1, 69]], n: 2};
  assert.deepEqual(both({draft: mine}, {draft: now}).draft, now);
  assert.deepEqual(both({draft: mine}, {}).draft, mine);
  assert.deepEqual(carry({draft: was}, {draft: mine}, {draft: now}).draft, now);
  assert.deepEqual(carry({draft: was}, {draft: mine}, {draft: was, coins: 1}).draft, mine);
  // kept, so the draft is gone, and it does not come back from the other tab
  assert.equal(carry({draft: was}, {song: was}, {draft: was, coins: 1}).draft, undefined);
});
test('the reading and the ear level keep the higher step, with the run that belongs to it', () => {
  assert.deepEqual(both({rs: [5, 0], ear: [1, 2]}, {rs: [2, 1], ear: [3, -1]}), {rs: [5, 0], ear: [3, -1]});
  assert.deepEqual(both({top: {line: 6, ear: 1}}, {top: {line: 4, ear: 3}}).top, {line: 6, ear: 3});
});
test('of two sprints in one key the shorter one stays, with all its notes, and the best run is the longer one', () => {
  const mine = {chase: {best: 300, ghost: {C: {r: [0, 5, 9], l: [0, 8, 20]}, G: {r: [0, 4, 8]}}}},
    cloud = {chase: {best: 420, ghost: {C: {r: [0, 3, 12], l: [0, 9, 14]}, Am: {b: [0, 6, 11]}}}},
    all = {best: 420, ghost: {C: {r: [0, 5, 9], l: [0, 9, 14]}, G: {r: [0, 4, 8]}, Am: {b: [0, 6, 11]}}};
  assert.deepEqual(both(mine, cloud).chase, all);
  assert.deepEqual(both(cloud, mine).chase, all);
  assert.deepEqual(both({}, cloud).chase, cloud.chase);
  // two tabs that both beat the ghost they knew
  const was = {chase: {best: 1, ghost: {C: {r: [0, 9, 30]}}}};
  assert.deepEqual(carry(was, mine, cloud).chase, all);
});
test('two tabs: only what this one changed goes on top of what the other stored', () => {
  const was = {coins: 90, own: ['hat'], star: {gig0: 1}, back: {L1b: ['2026-01-11', 0]}, best: {C1: 60}, piece: 'L1'},
    mine = {...was, coins: 100, star: {gig0: 3}, piece: 'L2'},
    now = {...was, coins: 40, own: ['hat', 'lamp'], star: {gig0: 2, gig1: 1}, back: {}};
  assert.deepEqual(carry(was, mine, now), {
    coins: 50,
    own: ['hat', 'lamp'],
    star: {gig0: 3, gig1: 1},
    back: {},
    best: {C1: 60},
    piece: 'L2',
  });
  // begun anew on another device: only what was earned since is added
  assert.deepEqual(JSON.parse(JSON.stringify(carry(was, mine, {star: {}}))), {coins: 10, star: {gig0: 3}, piece: 'L2'});
});
// ---------- the list of lessons changed ----------
// The studio went from five lessons to seven: the steps of an old lesson, and where each went.
const OLD = {
  L15: ['L16.0', 'L16.1', null],
  L16: ['L17.0', 'L20.1', 'L20.2', 'L20.3'],
  L17: ['L18.0', 'L18.1', 'L18.2'],
  L18: ['L19.0', 'L19.1', 'L19.2', 'L19.3'],
  L19: ['L21.0', 'L21.1', 'L21.2'],
};
for (let i = 1; i <= 40; i++) OLD['L' + i] ||= [0, 1, 2, 3].map(k => `L${i < 15 ? i : i + 2}.${k}`);
// Then most lessons moved: the steps each had before that, by what was in them. rl and er: a reading line, a tune by ear
const WAS =
  `cde mary | L1a rl odeEven | beats rl bellsEven | eighths rl buns | dots rl L1b | L3a rl maryLeft | hold L3b |
  L6a susannaChords | chordHold L6b | C1 L4b | L5a er joyLeft | G1 rl L7b | F1 rl L8c | D1 rl nowell |
  chordsRight susannaRight | L10a er susannaBroken aura | L14a odeRock bellsRock preChords | L18a er L18b preTune | L16a L16c rl L16b preRolled |
  sixteenths rests rl L14b preBar preTurn12 preTurn23 preTurn34 | L19a rl L19b prePage preChords5 preBars5 |
  L9a chorale | Am1 chAm er elise | L12a Bm1 chBm er king | L20a rl L20b | C L15a L15b | er L15c |
  offBeat er rag | L22a L22d er L22b | L23a er L23b L23c | L24a rl L24b | L25a rl L25b |
  L26a rl L26b L26c | L28a rl L28b | L29a rl L29b | L21a L21d rl L21b | L27a rl L27b |
  L30a rl L30b | L32a er L32b | L31a er L31b | L17a rl L17b | L33a L33b`
    .split('|')
    .map(l => l.trim().split(/\s+/));
// what an old save has as yours: the last tune of a lesson, never another tune in it, nor a layer of the big piece
const GOAL = WAS.map(steps => steps.findLast(id => !/^(pre|er$|rl$)/.test(id)));
const learnt = list => ({
  pd: Object.fromEntries(list.map(i => [`L${i + 1}`, {...WAS[i].map(() => 1)}])),
  mine: Object.fromEntries(list.map(i => [GOAL[i], 1])),
});
const stepAt = place => {
  const [id, k] = place.split('.'),
    p = LESSONS.find(l => l.id === id)?.parts[k];
  return p?.id || {Read: 'rl', Ear: 'er'}[p?.kind];
};
test('an old save: each step goes where its music is now, with its stars', () => {
  WAS.forEach((steps, i) =>
    steps.forEach((what, k) => {
      const at = `L${i + 1}.${k}`,
        {pd, star} = renumber({list: 1, pd: {[`L${i + 1}`]: {[k]: 1}}, star: {[at]: 2, gig3: 3}});
      // lesson 3 has it as the other tune of a choice now, and no step of its own
      if (what === 'bellsEven') return assert.deepEqual([pd, star], [{}, {gig3: 3}], at);
      // the chords of A minor, and the second scale and the chords of B minor, are in no lesson any more
      if (['chAm', 'Bm1', 'chBm'].includes(what)) return assert.deepEqual([pd, star], [{}, {gig3: 3}], at);
      const [to] = Object.keys(star).filter(x => x !== 'gig3'),
        [l, n] = to.split('.');
      // the left-hand scale ends with another tune now, in the same place
      const now = what === 'joyLeft' ? 'walkC' : what;
      assert.deepEqual([stepAt(to), star[to], star.gig3], [now, 2, 3], at);
      assert.equal(pd[l][n], 1, at);
    }),
  );
});
test('an old save from lesson 3, when it had two tunes to play: with both it is learned, and between the two you pick one', () => {
  const was = structuredClone(state),
    five = LESSONS.find(l => tuneOf(l).id === 'odeEven'),
    day = ['2026-01-15', [], [], 0],
    carried = save => {
      Object.keys(state).forEach(k => delete state[k]);
      Object.assign(state, structuredClone(was), {picked: undefined}, renumber({list: 2, day, ...save}));
      return [state.pd.L3, learned(five), canPick(five), state.day];
    },
    both = {pd: {L3: {0: 1, 1: 1, 2: 1, 3: 1}}, mine: {odeEven: 1}, star: {'L3.2': 2, 'L3.3': 3}};
  assert.deepEqual(carried({...both, fin: {bellsEven: 1}}), [{0: 1, 1: 1, 2: 1, 3: 1}, true, false, undefined]);
  assert.deepEqual([state.star, state.fin], [{'L3.3': 3}, {bellsEven: 1}]);
  assert.deepEqual(carried({pd: {L3: {0: 1, 1: 1, 2: 1}}, fin: {bellsEven: 1}}), [
    {0: 1, 1: 1},
    false,
    true,
    undefined,
  ]);
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, was);
});
test('an old save from the lessons of the C scale and F major: who played the tune need not play the new drill, and who had only the scale does', () => {
  const was = structuredClone(state),
    [c, f] = ['L4b', 'L8c'].map(id => LESSONS.find(l => tuneOf(l).id === id)),
    carried = save => {
      Object.keys(state).forEach(k => delete state[k]);
      Object.assign(state, structuredClone(was), renumber({list: 3, ...save}));
      // of each lesson: the steps that were played, and if it is learned
      return [c, f].map(l => [l.parts.filter((_, k) => state.pd[l.id]?.[k]).map(p => p.id || p.kind), learned(l)]);
    };
  assert.deepEqual(
    carried({
      pd: {[c.id]: {0: 1, 1: 1}, [f.id]: {0: 1, 1: 1, 2: 1, 3: 1, 4: 1}},
      mine: {L4b: 1, L8c: 1},
      star: {[`${c.id}.1`]: 2, [`${f.id}.2`]: 1, [`${f.id}.4`]: 3},
    }),
    [
      [['C1', 'over', 'jamFive', 'L4b'], true],
      [['F1', 'Read', 'L8c'], true],
    ],
  );
  // the stars stay with the tunes, and those of the line that is gone go with it
  assert.deepEqual(state.star, {[`${c.id}.3`]: 2, [`${f.id}.2`]: 3});
  assert.deepEqual(carried({pd: {[c.id]: {0: 1}, [f.id]: {0: 1, 1: 1}}}), [
    [['C1'], false],
    [['F1'], false],
  ]);
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, was);
});
test('an old save from the lessons of the left hand and the dot: the new step where you answer the band is asked of nobody who went past its place', () => {
  const at = id => LESSONS.find(l => l.parts.some(p => p.id === id)),
    [left, dot] = [at('maryLeft'), at('L1b')],
    carried = (l, steps, star = {}) => {
      const save = renumber({list: 4, pd: {[l.id]: steps}, star});
      return [l.parts.filter((_, k) => save.pd[l.id][k]).map(p => p.id || p.kind), save.star];
    };
  assert.deepEqual(carried(left, {0: 1, 1: 1}), [['L3a', 'Read'], {}]);
  assert.deepEqual(carried(left, {0: 1, 1: 1, 2: 1}, {[`${left.id}.2`]: 3}), [
    ['L3a', 'Read', 'maryEcho', 'maryLeft'],
    {[`${left.id}.3`]: 3},
  ]);
  assert.deepEqual(carried(dot, {0: 1}), [['dots'], {}]);
  assert.deepEqual(carried(dot, {0: 1, 1: 1, 2: 1}, {[`${dot.id}.2`]: 2}), [
    ['dots', 'dotEcho', 'Read', 'L1b'],
    {[`${dot.id}.3`]: 2},
  ]);
});
test('an old save from the lesson on three chords: who played the tune need not find its chords by ear, and who had only the drill does', () => {
  const l = LESSONS.find(l => l.parts.some(p => p.id === 'susannaChords')),
    carried = (steps, star) => {
      const save = renumber({list: 5, pd: {[l.id]: steps}, star});
      return [l.parts.filter((_, k) => save.pd[l.id][k]).map(p => p.id), save.star];
    };
  assert.deepEqual(carried({0: 1}, {[`${l.id}.0`]: 1}), [['L6a'], {[`${l.id}.0`]: 1}]);
  assert.deepEqual(carried({0: 1, 1: 1}, {[`${l.id}.1`]: 3}), [
    ['L6a', 'susannaFits', 'susannaChords'],
    {[`${l.id}.2`]: 3},
  ]);
});
test('an old save from the lessons on A minor, E minor and B minor: what is gone is dropped, who played the carol need not play its first half, and none that was learned opens again', () => {
  const was = structuredClone(state),
    all = ['nunSich', 'restYe', 'king'].map(id => LESSONS.find(l => tuneOf(l).id === id)),
    carried = (steps, mine, star = {}) => {
      Object.keys(state).forEach(k => delete state[k]);
      const pd = Object.fromEntries(all.map((l, i) => [l.id, Object.fromEntries(steps[i].map(k => [k, 1]))]));
      Object.assign(state, structuredClone(was), renumber({list: 6, pd, mine, star}));
      return all.map(l => [l.parts.filter((_, k) => state.pd[l.id]?.[k]).map(p => p.id || p.kind), learned(l)]);
    },
    [a, e, b] = all.map(l => l.id),
    whole = [
      [0, 1, 2, 3],
      [0, 1, 2, 3],
      [0, 1, 2, 3, 4],
    ];
  assert.deepEqual(
    carried(whole, {nunSich: 1, restYe: 1, king: 1}, {[a + '.1']: 3, [a + '.3']: 2, [e + '.3']: 3, [b + '.4']: 1}),
    [
      [['Am1', 'Ear', 'nunSich'], true],
      [['emNat', 'fifths', 'Read', 'restHalf', 'restYe'], true],
      [['L12a', 'Ear', 'king'], true],
    ],
  );
  assert.deepEqual(state.star, {[a + '.2']: 2, [e + '.4']: 3, [b + '.2']: 1});
  const some = [
    [0, 1],
    [0, 1, 2],
    [0, 1, 2],
  ];
  assert.deepEqual(carried(some, {}), [
    [['Am1'], false],
    [['emNat', 'fifths', 'Read'], false],
    [['L12a'], false],
  ]);
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, was);
});
test('an old save from the lesson on the four-chord loop: who played the jam in C need not play from chord names', () => {
  const l = LESSONS.find(l => l.parts.some(p => p.id === 'susannaNames')),
    carried = (steps, star) => {
      const save = renumber({list: 7, pd: {[l.id]: steps}, star});
      return [l.parts.filter((_, k) => save.pd[l.id][k]).map(p => p.id || p.kind), save.star];
    };
  assert.deepEqual(carried({0: 1, 1: 1}, {[`${l.id}.0`]: 1}), [['L26a', 'Read'], {[`${l.id}.0`]: 1}]);
  assert.deepEqual(carried({0: 1, 1: 1, 2: 1, 3: 1}, {[`${l.id}.2`]: 2, [`${l.id}.3`]: 3}), [
    ['L26a', 'Read', 'susannaNames', 'L26b', 'L26c'],
    {[`${l.id}.3`]: 2, [`${l.id}.4`]: 3},
  ]);
});
test('an old save from lesson 3: who played its tune need not make up bars before it, and who had only the line does', () => {
  const l = LESSONS.find(l => l.parts.some(p => p.id === 'jamFirst')),
    carried = (steps, star) => {
      const save = renumber({list: 8, pd: {[l.id]: steps}, star});
      return [l.parts.filter((_, k) => save.pd[l.id][k]).map(p => p.id || p.kind), save.star];
    };
  assert.deepEqual(carried({0: 1, 1: 1}, {[`${l.id}.0`]: 1}), [['L1a', 'Read'], {[`${l.id}.0`]: 1}]);
  assert.deepEqual(carried({0: 1, 1: 1, 2: 1}, {[`${l.id}.2`]: 3}), [
    ['L1a', 'Read', 'jamFirst', 'odeEven'],
    {[`${l.id}.3`]: 3},
  ]);
});
test('an old save from the lessons on rests and on the C scale: who played the tune need not answer the band before it, and who had only the drills does', () => {
  const at = id => LESSONS.find(l => l.parts.some(p => p.id === id)),
    [rests, scale] = [at('jamRest'), at('jamFive')],
    carried = (l, steps, star = {}) => {
      const save = renumber({list: 9, pd: {[l.id]: steps}, star});
      return [l.parts.filter((_, k) => save.pd[l.id][k]).map(p => p.id), save.star];
    };
  assert.deepEqual(carried(rests, {0: 1}, {[`${rests.id}.0`]: 2}), [['rests'], {[`${rests.id}.0`]: 2}]);
  assert.deepEqual(carried(rests, {0: 1, 1: 1}, {[`${rests.id}.1`]: 3}), [
    ['rests', 'jamRest', 'bunsRest'],
    {[`${rests.id}.2`]: 3},
  ]);
  assert.deepEqual(carried(scale, {0: 1, 1: 1}, {[`${scale.id}.1`]: 1}), [['C1', 'over'], {[`${scale.id}.1`]: 1}]);
  assert.deepEqual(carried(scale, {0: 1, 1: 1, 2: 1}, {[`${scale.id}.2`]: 2}), [
    ['C1', 'over', 'jamFive', 'L4b'],
    {[`${scale.id}.3`]: 2},
  ]);
});
test('an old save from the lesson on the blues scale: who played the solo need not build it up, and the lesson stays learned', () => {
  const was = structuredClone(state),
    l = LESSONS.find(l => tuneOf(l).id === 'L23c'),
    carried = save => {
      Object.keys(state).forEach(k => delete state[k]);
      Object.assign(state, structuredClone(was), renumber({list: 10, ...save}));
      return [l.parts.filter((_, k) => state.pd[l.id][k]).map(p => p.id || p.kind), learned(l)];
    };
  assert.deepEqual(
    carried({
      pd: {[l.id]: {0: 1, 1: 1, 2: 1, 3: 1}},
      mine: {L23c: 1},
      star: {[`${l.id}.2`]: 1, [`${l.id}.3`]: 3},
    }),
    [['L23a', 'Ear', 'L23b', 'bluesOne', 'bluesThree', 'L23c'], true],
  );
  assert.deepEqual(state.star, {[`${l.id}.2`]: 1, [`${l.id}.5`]: 3});
  assert.deepEqual(carried({pd: {[l.id]: {0: 1, 1: 1, 2: 1}}}), [['L23a', 'Ear', 'L23b'], false]);
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, was);
});
test('an old save from the lessons that had Joy to the World: who had its tune is past the lesson, and who had not plays the new one', () => {
  const was = structuredClone(state),
    all = ['L4b', 'walkC', 'shenandoah'].map(id => LESSONS.find(l => tuneOf(l).id === id)),
    carried = save => {
      Object.keys(state).forEach(k => delete state[k]);
      Object.assign(state, structuredClone(was), {open: 3}, renumber({list: 11, ...save}));
      return all.map(ready);
    },
    pd = Object.fromEntries(all.map(l => [l.id, {...l.parts.map(() => 1)}])),
    star = Object.fromEntries(all.map(l => [`${l.id}.${l.parts.length - 1}`, 3])),
    back = {joyD: ['2026-01-11', 1]};
  assert.deepEqual(carried({pd, star, back, mine: {L4b: 1, joyLeft: 1, joyD: 1}}), [true, true, true]);
  assert.deepEqual([state.pd, state.star, state.back], [pd, star, back], 'every step keeps its place');
  assert.deepEqual(state.mine, {L4b: 1, joyLeft: 1, joyD: 1}, 'the old tunes stay yours');
  assert.deepEqual(state.passed, {walkC: 2, shenandoah: 2});
  assert.ok(!all.includes(behind()), 'and no sitting brings the new ones');
  // right, and not in time yet
  assert.deepEqual(carried({pd, mine: {L4b: 1}, through: {joyLeft: 2, joyD: 1}}), [true, true, true]);
  // an older save may have had the lesson on D major only behind it
  assert.deepEqual(carried({pd: {}, mine: {}, passed: {joyD: 2}}), [false, false, true]);
  assert.deepEqual(state.passed, {joyD: 2, shenandoah: 2});
  // who had not played the old tune well has the new one before them
  assert.deepEqual(carried({pd, mine: {L4b: 1}}), [true, false, false]);
  assert.equal(state.passed, undefined);
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, was);
});
test('a save from before the first two changes goes through both of them', () => {
  for (const [id, steps] of Object.entries(OLD))
    steps.forEach((to, k) => {
      const save = renumber({pd: {[id]: {[k]: 1}}, star: {[`${id}.${k}`]: 2, gig3: 3}});
      if (!to) return assert.deepEqual([save.pd, save.star], [{}, {gig3: 3}], `${id}.${k}`);
      const [l, n] = to.split('.');
      if (WAS[l.slice(1) - 1][n])
        assert.deepEqual(save, renumber({list: 1, pd: {[l]: {[n]: 1}}, star: {[to]: 2, gig3: 3}}), `${id}.${k}`);
    });
});
test('an old lesson that was learned: what was made of it is learned, passed or behind you, and no gig that was open is locked', () => {
  const was = structuredClone(state),
    all = WAS.map((_, i) => i),
    carried = (list, more = {}) => {
      Object.keys(state).forEach(k => delete state[k]);
      Object.assign(state, structuredClone(was), {open: 0}, renumber({list: 1, ...learnt(list), ...more}));
    },
    // the old lessons that each lesson of today has its steps from
    from = Object.fromEntries(
      LESSONS.map(l => [l.id, all.filter(i => l.id in renumber({list: 1, ...learnt([i])}).pd)]),
    );
  const closed = [];
  for (const i of all)
    for (const l of LESSONS.filter(l => from[l.id].includes(i))) {
      carried(from[l.id]); // that lesson alone, or with the others that share this one
      if (!ready(l)) closed.push(`old ${i + 1}: ${l.id} ${l.nick}`);
    }
  assert.deepEqual(closed, []);
  // each place with its old lessons learned, its big piece played and your song rehearsed, as its gig asked
  const ENDS = [5, 9, 14, 21, 27, 32, 37, 42];
  ENDS.forEach((n, v) => {
    const {own, big} = VENUE[v],
      layers = big && Object.fromEntries(LAYERS[big].last.map(p => [p.id, 1]));
    carried(all.slice(0, n), {open: v, song: {}, layers, fin: {[own]: 1}});
    const waits = LESSONS.filter(l => venueOf(l.id) <= v && !ready(l)).map(l => l.nick);
    assert.deepEqual([waits, locked(v)], [[], false], VENUE[v].name);
  });
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, was);
});
test('a lesson from behind you: the half done one first, and after three of them only every other day', () => {
  const was = structuredClone(state),
    day = n => new Date(Date.now() + n * 864e5).toLocaleDateString('en-CA'),
    odd = (Date.parse(day(0)) / 864e5) % 2 === 1,
    waltz = LESSONS.find(l => tuneOf(l).id === 'L31b'),
    done = l => (state.pd[l.id] = {...l.parts.map(() => 1)});
  Object.assign(state, renumber({list: 1, ...learnt(WAS.slice(0, 39).map((_, i) => i))}), {open: 7});
  state.pd[waltz.id] = {0: 1};
  assert.equal(whyNow(behind()), `Not finished yet: ${waltz.nick}`);
  done(waltz);
  assert.equal(whyNow(behind()), 'New since you were here: Rests');
  state.last = {L1b: day(-1)};
  done(behind());
  assert.ok(behind(), 'the third comes the day after');
  done(behind());
  assert.equal(!behind(), odd);
  state.last = {L1b: day(-2)};
  assert.ok(behind(), 'after a day without the piano there is one');
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, was);
});
test('an old save from the middle of the road: you go on with the next thing you do not know', () => {
  // all that was learned up to old lesson n, and the lesson of today that is the first one not learned in the place you are at
  const upTo = n => {
    const mine = {},
      pd = {};
    for (let i = 0; i < n; i++) {
      pd[`L${i + 1}`] = Object.fromEntries(WAS[i].map((_, k) => [k, 1]));
      mine[GOAL[i]] = 1;
    }
    return renumber({list: 1, piece: `L${n + 1}`, pd, mine});
  };
  // the game with that save: what is next on the road, and what comes before it, as it is behind you
  const next = (n, open) => {
    Object.assign(state, upTo(n), {open});
    return [lessonNow()?.nick, whyNow(behind())];
  };
  const fresh = structuredClone(state),
    R = 'New since you were here: Rests';
  assert.deepEqual(
    [
      [3, 0], // the garage: only an easier Mary is new there, so the gig is next
      [7, 1], // both hands together: the rests are new
      [11, 2], // both scales of C
      [12, 2],
      [16, 3], // the studio
      [18, 3],
      [19, 3],
      [22, 4], // the send-off
      [27, 4],
      [30, 5], // the cities
      [35, 6],
      [40, 7],
    ].map(([n, v]) => next(n, v)),
    [
      ['Eighth notes', ''],
      ['Rests', ''],
      ['Three beats', R],
      ['F major', R],
      ['Slow rocking', R],
      ['Minor chords', R],
      ['Sixteenth notes', R],
      ['G sharp', R],
      [undefined, R], // every lesson of the old send-off: its gig is next, as before
      ['Swing', R],
      ['The pedal', R],
      ['Six eight', R],
    ],
  );
  // a new drill counts as played only with the tune it leads to
  const drills = steps => {
    const {pd} = renumber({list: 1, pd: {L12: steps}});
    return ['G1', 'G1l', 'gHigh'].map(id => LESSONS.some(l => pd[l.id]?.[l.parts.findIndex(p => p.id === id)]));
  };
  assert.deepEqual(drills({0: 1, 1: 1}), [true, false, false]);
  assert.deepEqual(drills({0: 1, 1: 1, 2: 1}), [true, true, true]);
  // whoever had learned every lesson: the road waits for no new tune, and none of them counts as learned
  Object.assign(state, upTo(42), {open: 7});
  assert.deepEqual(
    LESSONS.filter(l => !ready(l)).map(l => l.nick),
    [],
  );
  assert.deepEqual(
    LESSONS.filter(l => !learned(l)).map(l => l.nick),
    [
      'Find your keys',
      'Hands together',
      'Rests',
      'Two chords',
      'Chords and tune',
      'Ties',
      'Left-hand scale', // played, with the tune it had then
      'Three beats',
      'G major',
      'D major',
      'Touch',
      'Slow rocking',
      'Sixteenth notes',
      'Loud and soft',
      'G sharp',
      'E minor',
      'Dotted eighth',
      'The pedal',
      'Triplets',
      'Four sharps',
    ],
  );
  // those that ask for less than a tune they have are behind them, on the road too
  assert.deepEqual(
    LESSONS.filter(l => markOf(l) === 'behind you').map(l => l.nick),
    [
      'Find your keys',
      'Hands together',
      'Two chords',
      'Chords and tune',
      'G major',
      'D major',
      'Slow rocking',
      'Four sharps',
    ],
  );
  // today brings the others one by one, each until it is played
  const brought = [];
  for (let l; (l = behind()); state.fin[tuneOf(l).id] = 1) {
    brought.push(whyNow(l));
    state.pd[l.id] = Object.fromEntries(l.parts.map((_, k) => [k, 1]));
  }
  assert.deepEqual(
    brought,
    [
      'Rests',
      'Ties',
      'Three beats',
      'Touch',
      'Sixteenth notes',
      'Loud and soft',
      'G sharp',
      'E minor',
      'Dotted eighth',
      'The pedal',
      'Triplets',
    ].map(x => `New since you were here: ${x}`),
  );
  // a lesson left half done, and then passed by
  Object.assign(state, upTo(39), {open: 7});
  const waltz = LESSONS.find(l => tuneOf(l).id === 'L31b');
  state.pd[waltz.id] = {0: 1};
  assert.ok(ready(waltz) && !learned(waltz));
  assert.equal(whyNow(waltz), `Not finished yet: ${waltz.nick}`);
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, fresh);
});
test('an old save: the lesson you were at and the one the dream found, and nothing else moves', () => {
  const at = id => [renumber({piece: id}).piece, renumber({from: id}).from];
  assert.deepEqual(['L14', 'L15', 'L16', 'L17', 'L18', 'L19', 'L20', 'L40'].map(at), [
    ['L19', 'L19'],
    ['L23', 'L22'],
    ['L25', 'L25'],
    ['L26', 'L26'],
    ['L27', 'L27'], // the Canon went on to Seoul, and you did not
    ['L28', 'L28'],
    ['L29', 'L29'],
    ['L58', 'L58'],
  ]);
  // the lesson you chose to go on from moves as the one you were at
  assert.deepEqual(
    ['L14', 'L15', 'L40'].map(low => renumber({low}).low),
    ['L19', 'L23', 'L58'],
  );
  assert.equal(renumber({low: ''}).low, '');
  // these are pieces, not lessons
  const pieces = {
    piece: 'L20b',
    mine: {prelude: 1, L16b: 1},
    fin: {prelude: 1},
    best: {L15a: 60},
    back: {L18b: ['2026-01-11', 0]},
  };
  assert.deepEqual(renumber(pieces), {...pieces, list: LIST});
});
test('a save is carried over only once, and one of today not at all', () => {
  const old = {piece: 'L16', from: 'L15', pd: {L15: {0: 1, 2: 1}, L16: {0: 1}}, star: {'L15.2': 3, 'L20.1': 2}},
    kept = structuredClone(old),
    now = renumber(old);
  assert.deepEqual(old, kept);
  assert.deepEqual(now, {
    piece: 'L25',
    from: 'L22',
    pd: {L23: {0: 1}, L25: {0: 1}},
    star: {'L29.2': 2},
    list: LIST,
  });
  assert.equal(renumber(now), now);
  assert.deepEqual(renumber({}), {list: LIST});
});
test('an old save: the sitting of today begins again, as its parts name lessons by their old numbers, and a new tune behind you is marked as passed, not as played', () => {
  const day = ['2026-01-15', [['step', 'L4', 1, false]], [0], 0],
    old = {list: 1, day, through: {mary: 1, L7b: 1}};
  assert.deepEqual(renumber(old), {
    list: LIST,
    through: {mary: 1, L7b: 1},
    passed: {lavender: 1, maryEven: 2, goodKing: 2},
  });
  assert.deepEqual(renumber({...old, list: LIST}).day, day);
});
test('how late the piano sounds belongs to this device', () => {
  assert.deepEqual(both({lag: {midi: 0.02}}, {lag: {midi: 0.15}}).lag, {midi: 0.02});
  assert.deepEqual(both({}, {lag: {midi: 0.15}}).lag, {midi: 0.15});
  assert.deepEqual(both({tapped: {midi: 0.02}}, {tapped: {midi: 0.15, ble: 0.2}}).tapped, {midi: 0.02});
});
test('of two first runs of one tune the earlier one counts, whole', () => {
  const old = {d: '2026-01-02', r: 62, per: 0.706, n: 1, t: [60, 0, 50, 80, 62, 71, 50, 84]},
    late = {d: '2026-01-05', r: 90, per: 0.5, n: 3, t: [60, 0, 50, 90]},
    other = {...late, d: '2026-01-09'};
  assert.deepEqual(both({firsts: {mary: old}}, {firsts: {mary: late, star: other}}).firsts, {mary: old, star: other});
  assert.deepEqual(both({firsts: {mary: late}}, {firsts: {mary: old}}).firsts, {mary: old});
  assert.deepEqual(both({}, {firsts: {mary: old}}).firsts, {mary: old}, 'an old save has none');
  // two tabs
  assert.deepEqual(carry({}, {firsts: {mary: late}}, {firsts: {mary: old}}).firsts, {mary: old});
  assert.deepEqual(carry({}, {firsts: {mary: old}}, {firsts: {mary: late}}).firsts, {mary: old});
});
test('of the real tunes by ear the later day counts', () =>
  assert.deepEqual(
    both({real: {a: '2026-01-02', b: '2026-01-05'}}, {real: {a: '2026-01-03', b: '2026-01-04', c: '2026-01-01'}}).real,
    {a: '2026-01-03', b: '2026-01-05', c: '2026-01-01'},
  ));
test('songs of both, each once', () => {
  const list = (...ids) => ids.map(id => ({id}));
  assert.deepEqual(
    merge({save: {}, songs: list('a', 'b')}, {save: {}, songs: list('b', 'c')}).songs.map(s => s.id),
    ['b', 'c', 'a'],
  );
});
test('the order of names does not make a save another one', () => {
  assert.equal(sumOf({a: 1, b: {c: 2, d: [1, 2]}}), sumOf({b: {d: [1, 2], c: 2}, a: 1}));
  assert.notEqual(sumOf({a: [1, 2]}), sumOf({a: [2, 1]}));
});

// ---------- in the browser ----------
const rows = {};
let refuse = false, // refresh tokens
  late = 0, // how long the answer to a save takes
  expired = false, // the next look at the save is refused
  meanwhile = null, // what another device does just before the next save comes in
  cloud,
  game,
  browser;
// jsonb gives names back in its own order: here the other way round
const turned = x =>
  Array.isArray(x)
    ? x.map(turned)
    : x && typeof x === 'object'
      ? Object.fromEntries(
          Object.entries(x)
            .reverse()
            .map(([k, v]) => [k, turned(v)]),
        )
      : x;
function answer(req, body) {
  const url = new URL(req.url, 'http://x'),
    at = url.pathname + (url.searchParams.get('grant_type') || ''),
    who = (req.headers.authorization || '').replace('Bearer ', ''),
    pass = email => ({access_token: email, refresh_token: email, expires_in: 3600, user: {id: email, email}});
  assert.equal(req.headers.apikey, 'key');
  if (at === '/auth/v1/otp') return [200, {}];
  if (at === '/auth/v1/verify') return body.token === '123456' ? [200, pass(body.email)] : [403, {}];
  if (at === '/auth/v1/tokenrefresh_token') return refuse ? [400, {}] : [200, pass(body.refresh_token)];
  if (at === '/auth/v1/logout') return [204];
  assert.equal(at, '/rest/v1/progress');
  if (!who) return [401, {}];
  if (expired) {
    expired = false;
    return [401, {}];
  }
  if (req.method !== 'GET') {
    meanwhile?.();
    meanwhile = null;
  }
  const row = rows[who];
  if (req.method === 'POST') {
    if (row) return [409, {}];
    rows[who] = body;
    return [201];
  }
  assert.equal(url.searchParams.get('user_id'), 'eq.' + who);
  if (req.method === 'GET') return [200, row ? [turned(row)] : []];
  if (!row || url.searchParams.get('rev') !== 'eq.' + row.rev) return [200, []];
  Object.assign(row, body);
  return [200, [{rev: row.rev}]];
}
before(async () => {
  cloud = http.createServer(async (req, res) => {
    let text = '';
    for await (const part of req) text += part;
    const [status, out] = req.method === 'OPTIONS' ? [204] : answer(req, text && JSON.parse(text));
    if (late && req.method === 'PATCH') await new Promise(z => setTimeout(z, late));
    res.writeHead(status, {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*, authorization',
      'access-control-allow-methods': '*',
    });
    res.end(out && JSON.stringify(out));
  });
  await new Promise(ok => cloud.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${cloud.address().port}`;
  game = await serve(undefined, 0, `export const PROJECT = '${url}', KEY = 'key';`);
  browser = await chromium.launch();
});
// what a test that broke left behind
beforeEach(() => {
  refuse = expired = false;
  late = 0;
  meanwhile = null;
});
after(async () => {
  await browser?.close();
  game?.close();
  cloud?.closeAllConnections();
  cloud?.close();
});

const LEARNT = {ob: 1, piece: 'L1', from: 'L1', pd: {L1: Object.fromEntries([...Array(9).keys()].map(k => [k, 1]))}};
async function device(save, context) {
  context ||= await browser.newContext();
  const page = await context.newPage(),
    errors = [];
  let loads = 0;
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('load', () => loads++);
  await page.goto(game.url);
  if (save) {
    await page.evaluate(s => localStorage.setItem('band-game-3', s), JSON.stringify(save));
    await page.reload();
  }
  const get = key => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  return {
    page,
    context,
    errors,
    save: () => get('band-game-3'),
    me: () => get('band-game-sync'),
    // as the game does it: the save in memory changes and is stored
    earn: (id, n) => page.evaluate(async ([id, n]) => (await import('/js/play/progress.js')).earn(id, n), [id, n]),
    loads: () => loads,
    // account.js is there, it comes last
    ready: () => page.waitForFunction(async () => !!(await import('/js/state.js')).to.account),
    // a run is on, or over
    playing: is => page.evaluate(async is => (await import('/js/state.js')).setG(is ? {} : null), is),
    // back from another app: it syncs at once
    look: () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))),
    addSong: t =>
      page.evaluate(async t => (await import('/js/content/added.js')).addSong({t, h: ['C'], ev: [[4, 'C4~4']]}), t),
    songs: async () => ((await get('band-game-songs')) || []).map(s => s.t).sort(),
    async signIn(email) {
      await page.fill('#keep [name=email]', email);
      await page.click('#keep .main');
      await page.fill('#keep [name=code]', '123456');
      await page.click('#keep .main');
    },
    async profile() {
      await page.click('#profile');
      await page.click('#keepb');
    },
    // nothing newer is taken in while the profile is up
    async home() {
      await page.click('#keep .round');
      await page.click('#hm');
    },
  };
}
async function until(what, f) {
  for (const end = Date.now() + 9000; Date.now() < end; await new Promise(z => setTimeout(z, 100)))
    if (await f().catch(() => false)) return;
  assert.fail('never: ' + what);
}

test('signed in from the profile, kept, wiped, and back again', async () => {
  const a = await device(LEARNT);
  await a.ready();
  await a.profile();
  await a.signIn('a@x.test');
  await until('the first save is there', async () => rows['a@x.test']?.data.save.pd.L1[0] === 1);
  await a.page.click('#keep .round');
  late = 400;
  await a.earn('gig0', 2);
  await until('it saves by itself', async () => rows['a@x.test'].data.save.star.gig0 === 2);

  await a.page.evaluate(() => localStorage.clear());
  await a.page.evaluate(() => localStorage.setItem('band-game-3', '{"ob":1}'));
  await until('the answer comes after the wipe', async () => (await a.me())?.rev === 2);
  late = 0;
  await a.page.reload();
  await a.profile();
  await a.signIn('a@x.test');
  await a.page.click('text=Load saved progress');
  await until('all is back', async () => (await a.save()).star.gig0 === 2 && (await a.save()).pd.L1[0] === 1);
  assert.equal(rows['a@x.test'].data.save.star.gig0, 2);
  assert.deepEqual(a.errors, []);
  await a.context.close();
});

test('it never asks by itself, and the profile says what it is for, before the first gig and after it', async () => {
  const a = await device(LEARNT);
  await a.page.clock.install();
  await a.page.reload();
  await a.ready();
  await a.page.clock.runFor(5000);
  assert.equal(await a.page.locator('#keep').count(), 0);
  await a.page.click('#profile');
  assert.equal(await a.page.textContent('#keepb'), 'Keep your progress: sign in');
  await a.earn('gig0', 2);
  await a.page.reload();
  await a.ready();
  await a.page.clock.runFor(5000);
  assert.equal(await a.page.locator('#keep').count(), 0);
  await a.page.click('#profile');
  assert.equal(await a.page.textContent('#keepb'), 'Keep your progress: sign in');
  await a.context.close();
});

test('two devices that both went on, one without a network, end up with everything', async () => {
  const [a, b] = await Promise.all([device({ob: 1, star: {one: 1}}), device({ob: 1, star: {two: 1}})]);
  await a.profile();
  await a.signIn('b@x.test');
  await until('a is saved', async () => rows['b@x.test']);
  await b.profile();
  await b.signIn('b@x.test');
  await b.page.click('text=Load saved progress');
  await until('b joins them', async () => rows['b@x.test'].data.save.star.two === 1);
  assert.equal(rows['b@x.test'].data.save.star.one, 1);
  await a.home();
  await a.context.setOffline(true);
  const failed = a.page.waitForEvent('requestfailed');
  await a.earn('three', 3);
  await failed; // it was tried, and that must not lose it
  await a.context.setOffline(false);
  await until('a has all', async () => (await a.save()).star.two === 1);
  await until('the cloud has all', async () => rows['b@x.test'].data.save.star.three === 3);
  assert.deepEqual([...a.errors, ...b.errors], []);
  await Promise.all([a.context.close(), b.context.close()]);
});

test('an email that was used before: nothing changes until you choose, and starting new replaces what was saved', async () => {
  rows['d@x.test'] = {user_id: 'd@x.test', data: {save: {ob: 1, star: {old: 3}}, songs: []}, rev: 4};
  const a = await device({ob: 1, star: {mine: 1}});
  await a.profile();
  await a.page.route('**/rest/v1/**', r => r.abort()); // signed in, but the save cannot be looked at yet
  await a.signIn('d@x.test');
  await a.page.getByText('is not saved yet').waitFor();
  await a.page.unroute('**/rest/v1/**');
  await a.page.getByText('You have saved progress').waitFor();
  await a.page.reload();
  await a.page.getByText('You have saved progress').waitFor(); // it asks again by itself
  await a.page.click('#keep .other');
  await a.page.click('text=Go back');
  assert.equal(rows['d@x.test'].rev, 4);
  assert.deepEqual((await a.save()).star, {mine: 1});

  await a.page.click('#keep .other');
  rows['d@x.test'].rev = 5; // another device saves meanwhile: its progress goes too
  await a.page.click('text=Delete it and start new');
  await a.page.getByText('Your progress is kept').waitFor();
  assert.deepEqual(rows['d@x.test'].data.save.star, {mine: 1});
  assert.equal(rows['d@x.test'].rev, 6);
  await a.earn('gig0', 2);
  await until('it goes on saving', async () => rows['d@x.test'].data.save.star.gig0 === 2);
  assert.deepEqual((await a.save()).star, {mine: 1, gig0: 2});
  assert.deepEqual(a.errors, []);
  await a.context.close();
});

test('a refused way in keeps the game, and signing out clears it', async () => {
  const a = await device({ob: 1, star: {one: 1}});
  await a.profile();
  await a.page.fill('#keep [name=email]', 'c@x.test');
  await a.page.click('#keep .main');
  await a.page.fill('#keep [name=code]', '999999');
  await a.page.click('#keep .main');
  await a.page.getByText('That code is wrong or too old.').waitFor();
  await a.page.fill('#keep [name=code]', '123456');
  await a.page.click('#keep .main');
  await a.page.getByText('Your progress is kept').waitFor();

  refuse = true;
  await a.page.evaluate(() => {
    const me = JSON.parse(localStorage['band-game-sync']);
    localStorage['band-game-sync'] = JSON.stringify({...me, until: 0});
  });
  await a.page.reload();
  await a.page.click('#profile');
  await until('it says so', async () => (await a.page.textContent('#keepb')).includes('Sign in again'));
  assert.equal((await a.save()).star.one, 1);
  refuse = false;
  await a.page.click('#keepb');
  assert.equal(await a.page.inputValue('#keep [name=email]'), 'c@x.test');
  await a.page.click('#keep .main');
  await a.page.fill('#keep [name=code]', '123456');
  await a.page.click('#keep .main');
  await a.page.getByText('Sign out').click();
  await until('nothing is left here', async () => !(await a.save()) && !(await a.me())?.user);
  assert.equal(rows['c@x.test'].data.save.star.one, 1);
  assert.deepEqual(a.errors, []);
  await a.context.close();
});

test('two tabs: what one stores reaches the other, and a run is never cut off', async () => {
  const a = await device({ob: 1, coins: 50, star: {one: 1}}),
    b = await device(null, a.context);
  await Promise.all([a, b].map(x => x.ready()));
  await Promise.all([a.playing(true), b.playing(true)]);
  await a.earn('gig0', 2);
  await a.addSong('From a');
  await b.addSong('From b');
  await b.earn('gig1', 3);
  assert.deepEqual((await b.save()).star, {one: 1, gig0: 2, gig1: 3});
  assert.deepEqual(await b.songs(), ['From a', 'From b']);
  assert.deepEqual([a.loads(), b.loads()], [2, 1]); // device() loads a twice

  await Promise.all([a.playing(false), b.playing(false)]);
  await Promise.all([a.look(), b.look()]);
  await until('both loaded anew', async () => a.loads() === 3 && b.loads() === 2);
  await b.ready();
  await a.ready();
  await a.earn('gig2', 1);
  await until('the other one follows by itself', async () => b.loads() === 3);
  await a.look();
  await b.page.waitForTimeout(2500); // and that is all: they do not go on loading each other
  assert.deepEqual([a.loads(), b.loads()], [3, 3]);
  assert.deepEqual((await a.save()).star, {one: 1, gig0: 2, gig1: 3, gig2: 1});
  assert.deepEqual([...a.errors, ...b.errors], []);
  await a.context.close();
});

test('two tabs with an account: newer progress stays, and signing out in one ends the other', async () => {
  const a = await device({ob: 1, star: {one: 1, old: 3}});
  await a.profile();
  await a.signIn('e@x.test');
  await a.page.getByText('Your progress is kept').waitFor();
  await a.home();
  const b = await device(null, a.context);
  await b.ready();
  await b.playing(true);

  // account.js comes late, so b stores something before a listens
  await a.page.route('**/screens/account.js', async r => {
    await new Promise(z => setTimeout(z, 700));
    await r.continue();
  });
  // another device began anew
  rows['e@x.test'] = {...rows['e@x.test'], data: {save: {ob: 1, star: {two: 2}}, songs: []}, rev: 7};
  await a.look();
  await until('a takes it in', async () => (await a.save()).star.two === 2 && a.loads() === 3);
  await b.earn('three', 3);
  assert.deepEqual((await b.save()).star, {two: 2, three: 3});
  await until('the cloud has it', async () => rows['e@x.test'].data.save.star.three === 3);
  assert.deepEqual(rows['e@x.test'].data.save.star, {two: 2, three: 3});

  await until('a has it', async () => a.loads() === 4);
  await a.profile();
  await a.page.getByText('Sign out').click();
  await until('signed out', async () => !(await a.save()) && a.loads() === 5);
  await a.ready();
  await a.earn('new', 1); // somebody else plays on
  await b.earn('four', 1);
  assert.deepEqual((await a.save()).star, {new: 1});
  assert.equal(b.loads(), 1);
  // the save is gone, and this tab was not told yet
  await a.page.evaluate(() => localStorage.removeItem('band-game-3'));
  await a.earn('more', 1);
  assert.equal(await a.save(), null);
  assert.deepEqual([...a.errors, ...b.errors], []);
  await a.context.close();
});

test('signing out needs everything in the cloud, and takes one press when that has something newer', async () => {
  const a = await device({ob: 1, star: {one: 1}});
  await a.profile();
  await a.signIn('f@x.test');
  await a.page.getByText('Your progress is kept').waitFor();
  await a.context.setOffline(true);
  await a.earn('two', 2);
  await a.page.getByText('Sign out').click();
  await a.page.getByText('No connection').waitFor();
  assert.deepEqual((await a.save()).star, {one: 1, two: 2});
  assert.equal((await a.me()).user, 'f@x.test');

  rows['f@x.test'].data.save.star.far = 3;
  rows['f@x.test'].rev = 5;
  await a.context.setOffline(false);
  await a.page.getByText('Sign out').click();
  await until('nothing is left here', async () => !(await a.save()) && !(await a.me())?.user);
  assert.deepEqual(rows['f@x.test'].data.save.star, {one: 1, two: 2, far: 3});
  assert.deepEqual(a.errors, []);
  await a.context.close();
});

test('newer progress waits for the end of the song', async () => {
  const a = await device({ob: 1, star: {one: 1}});
  await a.profile();
  await a.signIn('g@x.test');
  await a.page.getByText('Your progress is kept').waitFor();
  await a.home();
  await a.playing(true);
  rows['g@x.test'].data.save.star.far = 3;
  rows['g@x.test'].rev = 5;
  const seen = a.page.waitForResponse(r => r.url().includes('select=rev,data'));
  await a.look();
  await seen;
  await a.earn('two', 2);
  assert.deepEqual((await a.save()).star, {one: 1, two: 2});
  assert.equal(a.loads(), 2);
  await a.playing(false);
  await a.look();
  await until('it is taken in', async () => (await a.save()).star.far === 3);
  await until('and what was played meanwhile is sent', async () => rows['g@x.test'].data.save.star.two === 2);
  assert.deepEqual(rows['g@x.test'].data.save.star, {one: 1, two: 2, far: 3});
  assert.deepEqual(a.errors, []);
  await a.context.close();
});

test('two devices that save at the same moment, and a way in that ran out: nothing gets lost', async () => {
  const other = star => ({user_id: 'h@x.test', data: {save: {ob: 1, star}, songs: []}, rev: 1}),
    a = await device({ob: 1, star: {one: 1}});
  await a.profile();
  meanwhile = () => (rows['h@x.test'] = other({first: 1})); // both send their first save
  await a.signIn('h@x.test');
  await a.page.click('text=Load saved progress', {timeout: 4000}); // at once, not with the next try after 5 s
  await until('both are there', async () => rows['h@x.test'].data.save.star.one === 1);
  await until('a has both', async () => (await a.save()).star.first === 1);
  await a.ready();

  let {rev} = rows['h@x.test'];
  meanwhile = () =>
    (rows['h@x.test'] = {...other({...rows['h@x.test'].data.save.star, second: 1}), rev: rows['h@x.test'].rev + 1});
  await a.earn('two', 2);
  await until('both went on', async () => rows['h@x.test'].data.save.star.two === 2);
  assert.deepEqual(rows['h@x.test'].data.save.star, {one: 1, first: 1, second: 1, two: 2});
  assert.equal(rows['h@x.test'].rev, rev + 2);

  await until('a has all', async () => (await a.save()).star.second === 1);
  await a.ready();
  expired = true;
  await a.earn('three', 3);
  await until('it comes in with a new pass', async () => rows['h@x.test'].data.save.star.three === 3);
  assert.equal(expired, false);
  assert.deepEqual(a.errors, []);
  await a.context.close();
});

test('songs you added come along to another device', async () => {
  const a = await device({ob: 1}),
    b = await device({ob: 1});
  await a.addSong('From a');
  await b.addSong('From b');
  await a.profile();
  await a.signIn('i@x.test');
  await a.page.getByText('Your progress is kept').waitFor();
  await b.profile();
  await b.signIn('i@x.test');
  await b.page.click('text=Load saved progress');
  await until('b has both', async () => (await b.songs()).join() === 'From a,From b');
  await until('so has the cloud', async () => rows['i@x.test'].data.songs.length === 2);
  await a.home();
  await a.look();
  await until('and a', async () => (await a.songs()).join() === 'From a,From b');
  assert.deepEqual([...a.errors, ...b.errors], []);
  await Promise.all([a.context.close(), b.context.close()]);
});

test('an old save here and one of today in the cloud, or the other way round: each step counts once, in its new place', async () => {
  const old = {ob: 1, piece: 'L17', pd: {L16: {0: 1, 1: 1}, L20: {0: 1}}, star: {'L16.1': 2}},
    now = {ob: 1, list: LIST, piece: 'L16', pd: {L8: {0: 1}, L26: {1: 1}}, star: {'L8.0': 1}},
    pd = {L8: {0: 1}, L25: {0: 1}, L26: {1: 1}, L29: {0: 1}};
  for (const [email, here, cloud] of [
    ['j@x.test', old, now],
    ['k@x.test', now, old],
  ]) {
    rows[email] = {user_id: email, data: {save: cloud, songs: []}, rev: 4};
    const a = await device(here);
    assert.equal((await a.save()).list, LIST); // stored at once
    await a.profile();
    await a.signIn(email);
    await a.page.click('text=Load saved progress');
    await until('they are together', async () => rows[email].rev > 4);
    for (const save of [await a.save(), rows[email].data.save]) {
      assert.deepEqual(save.pd, pd);
      assert.deepEqual([save.star, save.list], [{'L8.0': 2}, LIST]);
    }
    assert.deepEqual(a.errors, []);
    await a.context.close();
  }
});

test('the first visit after the lessons moved: what another device did since is taken in as it is', async () => {
  const save = {ob: 1, coins: 90, pd: {L16: {0: 1}}},
    a = await device(save);
  await a.profile();
  await a.signIn('l@x.test');
  await a.page.getByText('Your progress is kept').waitFor();
  // as the last version left it: the old save here, and its sum
  const all = {...(await a.save()), pd: {L16: {0: 1}}};
  delete all.list;
  rows['l@x.test'].data.save = {...all, coins: 40, own: ['hat'], pd: {L16: {0: 1, 1: 1}}};
  rows['l@x.test'].rev = 9;
  await a.page.route('**/js/main.js', r => r.fulfill({contentType: 'text/javascript', body: ''})); // the old game is gone, and the new one is not there yet
  await a.page.reload();
  await a.page.evaluate(
    ([save, sum]) => {
      localStorage['band-game-3'] = JSON.stringify(save);
      localStorage['band-game-sync'] = JSON.stringify({...JSON.parse(localStorage['band-game-sync']), sum});
    },
    [all, sumOf({save: all, songs: []})],
  );
  await a.page.unroute('**/js/main.js');
  await a.page.reload();
  await until('it is taken in', async () => (await a.save()).own?.[0] === 'hat');
  const {coins, pd} = await a.save();
  assert.deepEqual([coins, pd], [40, {L8: {0: 1}, L25: {0: 1}}]); // the coins spent there are gone here too
  assert.deepEqual(a.errors, []);
  await a.context.close();
});

test('two tabs: an old save that another one stored is carried over before the two are put together', async () => {
  const a = await device({ob: 1, pd: {L16: {0: 1}}});
  await a.ready();
  await a.playing(true);
  await a.page.evaluate(() => (localStorage['band-game-3'] = '{"ob":1,"pd":{"L16":{"0":1,"3":1}}}'));
  await a.earn('gig0', 2);
  const {pd, star} = await a.save();
  assert.deepEqual([pd, star], [{L25: {0: 1}, L52: {0: 1, 1: 1}}, {gig0: 2}]);
  assert.deepEqual(a.errors, []);
  await a.context.close();
});
