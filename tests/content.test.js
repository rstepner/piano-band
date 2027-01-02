// Checks on the lessons, tunes and places themselves. No browser: what the files need of a browser is made up here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const disk = new Map();
globalThis.localStorage = {getItem: k => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, String(v))};
// the made-up lines and tunes come out the same again with the same seed
const SEED = Number(process.env.SEED ?? Math.floor(Math.random() * 1e9)) >>> 0;
let chance = SEED;
Math.random = () => {
  chance = (chance + 0x6d2b79f5) >>> 0;
  let t = Math.imul(chance ^ (chance >>> 15), 1 | chance);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
process.on(
  'exit',
  code => code && console.log(`The same made-up lines: SEED=${SEED} node --test tests/content.test.js`),
);
globalThis.matchMedia = () => ({matches: false});
globalThis.Image = class {
  decode = async () => {};
};
globalThis.document = {body: {classList: {add() {}, remove() {}}}};
const {ALL, KEYTUNE, byId, fullName, kind} = await import('../js/content/pieces.js');
const {LESSONS, allOf} = await import('../js/content/lessons.js');
const {ALL_LAYERS, LAYERS, layerOf} = await import('../js/content/layers.js');
const {MORE} = await import('../js/content/more.js');
const {LINES, POS, READ, STEPS, climbed, drill, line, readLine, realTune, rl, topStep} =
  await import('../js/content/reading.js');
const {EARS, FLAVOURS, REAL, earTune, heardWell, newTune, realCame, realNow, realStart} =
  await import('../js/content/ear.js');
const run = await import('../js/state.js'); // run.g changes
const {save, setG, setSeq} = run;
const {dotsOf, handFor, keepLayer, layersAt, lettersFor, levelNow, lockOf, locked, needs, readAt, readOn, readWell} =
  await import('../js/play/progress.js');
const {MEMBERS} = await import('../js/content/members.js');
const {BOOKED, HALL, JOBS, VENUE, gigInText} = await import('../js/content/venues.js');
const {SHELVES} = await import('../js/content/shop.js');
const {buy, enough, owns, wearPrizes} = await import('../js/play/shop.js');
const {BOOKINGS} = await import('../js/content/bookings.js');
const {FINGERS, places, plays} = await import('../js/content/fingers.js');
const {MAJOR, MINOR, inKey} = await import('../js/content/aftertune.js');
const {fingered} = await import('../js/content/findfingers.js');
const {growing, sections, sounds} = await import('../js/content/sections.js');
const {goalOf, hardest, refreshers} = await import('../js/content/refresh.js');
const {DREAM, placeFile, scene} = await import('../js/draw/places.js');
const {LAPS, PARTS, heardWords, nextPart, placeOf, placesTo, won} = await import('../js/play/placing.js');
const {barFrom, barLen, barNo, chordName, chordOf, inBar, inHand, lacking, layout, left, namesOf, parse, spell} =
  await import('../js/music.js');
const {tune} = await import('../js/content/tune.js');
const {SETS} = await import('../js/samples.js');
const {sheet} = await import('../js/draw/engrave.js');
const {END, PICKS, STYLE, choices, own, riffs} = await import('../js/content/own.js');
const {readFile} = await import('../js/content/musicxml.js');
const {addSong, addedSong, build, dropSong} = await import('../js/content/added.js');
const {bows} = await import('../js/content/strings.js');
const {GROOVES} = await import('../js/content/grooves.js');
const {ahead, chordPart, chordsOf, rounds, scaleOf, stopsOf} = await import('../js/content/path.js');
const {
  PASS,
  behind,
  careerAt,
  comesTomorrow,
  dueBack,
  duesBack,
  earn,
  firstLeft,
  gigPassed,
  gigStars,
  heldNow,
  heldOf,
  inBook,
  keepComing,
  lessonNow,
  longBreak,
  longerBreak,
  mayComeBack,
  nextUp,
  stuckFor,
  tuneOf,
} = await import('../js/play/progress.js');
const {askWhen, dayNow, daySays, keepWhen, oneMore, turnWhen, whenYouPlay} = await import('../js/play/day.js');
const {beyondAt, beyondSays, newSongs, nextLayers} = await import('../js/play/beyond.js');
const {LEADS} = await import('../js/renumber.js');
const {sumOf} = await import('../js/sync.js');
const {SONG, back, low, n, score} = await import('./song.js');
const {bit} = await import('../js/content/hear.js');
const {MARKS, SHOWS, ready} = await import('../js/content/shows.js');
const {asked, struck, touchSays, touched} = await import('../js/play/touch.js');
const {count, even, gigScore, needed, neededHeld, played, stars} = await import('../js/play/score.js');
const {fixBars, how: playedHow, lineup, tempo, well} = await import('../js/play/modes.js');
const {due, grow, levelOf, lifted, turn} = await import('../js/play/keys.js');
const {levelledUp, ofStep, youCan} = await import('../js/play/why.js');
const {CH, SC1, SCB, SCL} = await import('../js/content/scales.js');
const all = () => (save.from = LESSONS.at(-1).id); // every lesson before the last one is behind you
const dueKey = () => turn(due([...SC1, ...CH]) || SC1[0]).id;

const TIED = [
  'ties',
  'saintsEven',
  'walkC',
  'shenandoah',
  'sg3',
  'rag',
  'L18b',
  'L20b',
  'L21b',
  'L22b',
  'L28b',
  'L31b',
  'L32b',
  'chopinAll',
  'bk5',
  'bk6',
  'bk7',
  'bk11',
  'bk12',
]; // tunes with notes that are meant to run over a bar line

const {UNSEEN} = await import('../js/content/unseen.js');

const round = x => Math.round(x * 1000) / 1000;
const lines = [
  ...LINES.map(l => ({...l.gen(), id: l.id})),
  // every step of the reading lines, a few times over, as they are made up on the spot
  ...STEPS.flatMap((_, k) =>
    POS.flatMap(pos =>
      [false, true].flatMap(lh => [1, 2, 3].map(n => ({...line(pos, lh, k), id: `step ${k} ${lh} ${n}`}))),
    ),
  ),
  ...UNSEEN.map(u => ({...realTune(u), id: u.id})),
];
const every = (what, list, check) =>
  test(what, () => {
    const wrong = list.flatMap(p => (check(p) || []).map(w => `${p.id} (${p.t}): ${w}`));
    assert.deepEqual(wrong, []);
  });

test('a chord is written by its name, with the tune over it', () => {
  const names = id => byId(id).ev.map(e => namesOf(byId(id), e.n, e.p));
  assert.deepEqual(
    names('chG').map(a => a.chord),
    ['G', 'C', 'D', 'G'],
  );
  assert.ok(names('chG').every(a => !a.note));
  assert.deepEqual(names('L6b')[2], {chord: 'C', note: 'E'});
  assert.equal(names('L21d')[1].chord, 'Gmaj7', 'without its root, which is in the bass');
});
test('chords have the names and signs of a printed chord chart', () => {
  const chart = {
    C: 'C4+E4+G4',
    Cm: 'C4+Eb4+G4',
    Caug: 'C4+E4+G#4',
    C6: 'C4+E4+G4+A4',
    Cm6: 'C4+Eb4+G4+A4',
    C7: 'C4+E4+G4+Bb4',
    Cm7: 'C4+Eb4+G4+Bb4',
    Cmaj7: 'C4+E4+G4+B4',
    Cdim: 'C4+Eb4+Gb4',
    C9: 'C4+E4+G4+Bb4+D5',
    Am7: 'A3+C4+E4+G4', // the notes of C6
    Am: 'C4+E4+A4', // no C6 without its fifth
  };
  for (const [name, x] of Object.entries(chart)) assert.equal(chordName({bar: 4}, parse(x, 4)[0].n, 0), name);
  const page = id => sheet(byId(id), {width: 1100, height: 480, full: true}).svg;
  assert.match(page('L32b'), />[A-G]♯?°</);
  assert.match(page('L21b'), />Gma7</);
  for (const id of ['L32b', 'L21b']) assert.doesNotMatch(page(id), />[^<]*(dim|maj)[^<]*</);
});

test('a wrong key that is not in a tune in C has a name', () => {
  const p = byId('L1b');
  assert.equal(p.k, undefined);
  assert.deepEqual(spell(66, p, p.k, 0), {step: 31, acc: '#'}); // F sharp. When this goes wrong it never ends
});
test('a new scale starts slowly, a known one near your best speed', () => {
  const at = best => {
    save.best = best ? {G1: best} : {};
    return tempo(byId('G1'));
  };
  assert.deepEqual([0, 44, 72, 100].map(at), [40, 44, 70, 80]);
  save.fin = {};
  assert.equal(tempo(byId('L7b')), 63, 'the tune of a lesson goes slower the first time');
  save.fin = {L7b: 1};
  assert.equal(tempo(byId('L7b')), 90, 'and then at its own speed');
  save.fin = {};
});
test('at a gig a tune has the speed of its rehearsal, and a booking the printed one', () => {
  const was = {pace: save.pace, fin: save.fin},
    speeds = (seq, ...ids) => {
      setSeq(seq);
      const all = ids.map(id => playedHow(byId(id)).bpm);
      setSeq(null);
      return all;
    };
  save.fin = {};
  save.pace = {};
  assert.deepEqual(speeds({v: 1}, 'sg1', 'sg2', 'sg3'), [59, 64, 67], 'never slower than the first share');
  save.pace = {L6b: 0.85, L31b: 0.7};
  save.fin = {bellsBoth: 1};
  assert.deepEqual(speeds({v: 1}, 'sg1', 'sg2'), [71, 92], 'played before there were shares: full speed');
  assert.deepEqual(speeds({v: 4}, 'L31b'), [84]);
  assert.deepEqual(speeds({v: 0, booking: {}}, 'L31b', 'sg1'), [120, 84]);
  assert.deepEqual(speeds({v: 'books', booking: {}, job: JOBS.books}, 'L31b'), [120], 'also when you play alone');
  const party = {v: 'party', booking: {}, job: JOBS.party, items: [{}, {speed: 1.12}]};
  assert.deepEqual([0, 1].map(k => speeds({...party, k}, 'L31b')[0]), [120, 134], 'the second time is faster'); // prettier-ignore
  for (const id of ['sg1', 'sg2', 'sg3']) assert.ok(byId(byId(id).like).taught, id);
  for (const {p} of refreshers(1, ['sg1', 'sg2'])) assert.equal(tempo(p), 92, 'the refresher goes as the gig');
  Object.assign(save, was);
});
test('the refresher of the open mic shows a pause sign, and says what it is', () => {
  for (const id of ['sg1', 'sg2', 'sg3']) {
    const [part] = sections({...byId(id), parts: [['Your turn', 9, 12]]});
    assert.equal(part.holds.length, 1, id);
  }
  assert.match(refreshers(1, ['sg1', 'sg3'])[1].what, /pause sign/);
});
test('before the send-off comes the part of your tune with the most slips, or the one with the most to play', () => {
  for (const id of VENUE[4].gig) {
    const p = byId(id),
      was = save.mode[id];
    delete save.mode[id];
    assert.ok(
      p.parts.some(([name]) => name === hardest(p).p.part),
      id,
    );
    const last = p.parts.at(-1);
    save.mode[id] = {slips: [last[2] - 1]}; // bars are counted from 0 there
    const [, first, end] = p.parts.find(([name]) => name === hardest(p).p.part);
    assert.ok(first <= last[2] && end >= last[2], id);
    was ? (save.mode[id] = was) : delete save.mode[id];
  }
});

test('a part with not one note right gets no praise', async () => {
  const {newRound, tale} = await import('../js/play/tale.js'),
    p = byId('maryEven'),
    N = p.ev.length,
    told = missed => {
      const slow = newRound(),
        fast = newRound();
      for (let k = 0; k < missed; k++) fast.bad.add(k);
      const g = {p, ev: p.ev, rounds: [slow, fast], lead: true, rate: 1};
      return tale(g, {N, bad: missed, steady: 0}, {lack: missed ? 'notes' : ''});
    };
  assert.equal(told(N).good, '');
  assert.equal(told(N).well, undefined);
  assert.equal(told(1).good, 'You kept going to the end.');
  assert.equal(told(0).well, true, 'a part that went well has a tick and no count');
  assert.equal(told(0).head, p.part);
});

test('a part with less than half of its notes in time comes once more, with one thing to do about the beat', async () => {
  const {newRound, tale} = await import('../js/play/tale.js'),
    p = byId('odeEven'),
    told = (onTime, off, {again, bar = p.bar, ...more} = {}) => {
      const round = Object.assign(newRound(), {drift: 0, off: new Map(off.map((how, k) => [k, how])), ...more}),
        g = {p: {...p, bar}, ev: p.ev.slice(0, 8), lead: true, rate: 1, rounds: [newRound(), round]};
      return tale(g, {N: 8, bad: 0, onTime, steady: 50}, {lack: 'time', again});
    },
    late = n => Array(n).fill('late'),
    early = n => Array(n).fill('early'),
    is = ({weak, shaky}) => [weak, shaky];
  const bad = told(3, late(5));
  assert.deepEqual(is(bad), [true, true]);
  assert.equal(bad.good, 'Every note was right.', 'a right note off the beat is a right note');
  assert.equal(bad.fix, 'Most notes came after the beat. Play with the click, not after it.');
  assert.deepEqual(is(told(4, late(4))), [false, false], 'half of them is enough');
  assert.deepEqual(is(told(5, late(3))), [false, false]);
  assert.deepEqual(is(told(3, late(5), {again: true})), [false, false], 'once only');
  assert.deepEqual(is(told(undefined, [])), [false, false], 'where you lead no time is measured');
  assert.equal(told(3, early(5)).fix, 'Most notes came before the beat. Wait for the click.');
  const both = [...late(3), ...early(2)];
  assert.equal(told(3, both).fix, 'Some notes came early and some late. Say 1 2 3 4 out loud this time.');
  assert.match(told(3, both, {bar: 3}).fix, /Say 1 2 3 out loud/);
  // what is more exact comes first, and it comes once more all the same
  const ahead = told(3, early(5), {rush: 2}),
    slower = told(3, late(5), {drift: 0.2});
  assert.match(ahead.fix, /you got ahead of the band/);
  assert.match(slower.fix, /^You slowed down/);
  assert.ok(ahead.shaky && slower.shaky);
});

test('who has no drummer counts along with the click', async () => {
  const {review} = await import('../js/play/tale.js'),
    p = byId('odeEven'),
    told = (n, more = {}, strings) => {
      const g = {p: {...p, strings}, ev: p.ev, n, o: {hand: 'b'}, lead: true, drift: 0, wobble: false};
      Object.assign(g, {rush: null, rate: 1, r: [], bad: new Set(), cut: new Set()});
      Object.assign(g, {timing: new Map(), apart: new Map()});
      Object.assign(g, {gone: new Map(), stray: new Map(), ...more});
      return review(g, {N: p.ev.length, bad: 0, onTime: 20, steady: 70}, [true, false, true]).fix;
    },
    timing = new Map(Array.from({length: 8}, (_, k) => ['0:' + k, k % 2 ? 'late' : 'early']));
  assert.match(told(0, {timing}), /early and late.* Count along with the click\.$/);
  assert.match(told(1, {timing}), /early and late.* Count along with the drums\.$/);
  assert.match(told(4, {timing}, true), /Count along with the click\.$/, 'the strings have no drummer');
  assert.equal(told(0, {wobble: true}), 'It wobbled around the beat. Count along with the click.');
  assert.equal(told(2, {wobble: true}), 'It wobbled around the beat. Count along with the drums.');
});

test('One hand in the pause takes the hand that slipped more', async () => {
  const {handOf} = await import('../js/play/tale.js'),
    p = byId('goodKing'),
    ev = p.ev.map((e, k) => ({...e, k})),
    both = ev.filter(e => [true, false].every(h => e.n.some(n => left(p, n) === h))).map(e => e.k),
    of = (lefts, rights, lead = true, timing = []) => {
      const gone = new Map([
        ...lefts.map(k => [k, ev[k].n.filter(n => left(p, n))]),
        ...rights.map(k => [k, ev[k].n.filter(n => !left(p, n))]),
      ]);
      return handOf({p, ev, lead, gone, stray: new Map(), bad: new Set(gone.keys()), timing: new Map(timing)});
    },
    [a, b, c] = both;
  assert.equal(of([a, b], [c]), 'l');
  assert.equal(of([a], [b, c]), 'r');
  assert.equal(of([a], [b]), '', 'both are alike');
  assert.equal(of([], []), '', 'nothing went wrong');
});
test('a tune that goes slower for one run is practice, whatever its speed', async () => {
  const {md} = await import('../js/state.js'),
    {practising, slowest} = await import('../js/play/modes.js'),
    p = byId('L3b'),
    was = md.bpm,
    at = bpm => {
      md.bpm = bpm;
      return practising(p, {hand: 'b'});
    };
  assert.equal(at(undefined), '');
  assert.equal(at(slowest(p) - 1), 'slow');
  assert.equal(at(slowest(p) + 1), 'near');
  md.bpm = was;
});
test('a speed that the band took from you is kept for the next run, and never a faster one', async () => {
  const {save} = await import('../js/state.js'),
    {keepSlow, pickUp, slowest} = await import('../js/play/modes.js'),
    was = JSON.stringify([save.pace, save.mode, save.fin]),
    lessonTune = byId('odeEven'),
    other = {id: 'noLesson', bpm: 100, q: 1, ev: []};
  delete save.pace;
  save.mode = {};
  save.fin = {};
  const first = tempo(lessonTune);
  keepSlow(lessonTune, 0.8 * first);
  assert.ok(Math.abs(tempo(lessonTune) - 0.8 * first) <= 1, 'a tune of a lesson keeps its share');
  keepSlow(lessonTune, first);
  assert.ok(tempo(lessonTune) < first, 'it does not go faster by this');
  pickUp(lessonTune, tempo(lessonTune), true);
  assert.equal(tempo(lessonTune), slowest(lessonTune), 'a good run brings it up again');
  save.mode[lessonTune.id] = {bpm: 60};
  keepSlow(lessonTune, 50.4);
  assert.equal(tempo(lessonTune), 50, 'a speed you chose yourself changes');
  keepSlow(other, 72.6);
  assert.equal(save.mode.noLesson.bpm, 73, 'any other tune keeps its speed');
  [save.pace, save.mode, save.fin] = JSON.parse(was).map(x => x ?? undefined);
});
test('a hand that did not play is named, with its note', async () => {
  const {newRound, review, tale} = await import('../js/play/tale.js'),
    p = byId('goodKing'),
    isLeft = n => left(p, n),
    isRight = n => !left(p, n),
    N = p.ev.length,
    ev = p.ev.map((e, k) => ({...e, k})),
    duets = ev.filter(e => e.n.some(isLeft) && e.n.some(isRight)).map(e => e.k),
    run = (ks, which, stray = new Map()) => {
      const gone = new Map(ks.map(k => [k, ev[k].n.filter(which)])),
        g = {p, ev, o: {hand: 'b'}, lead: true, drift: 0, wobble: false, rush: null, rate: 1, stray, gone};
      return Object.assign(g, {bad: new Set(ks), timing: new Map(), cut: new Set(), apart: new Map()});
    },
    told = (...a) => {
      const g = run(...a);
      return review(g, {N, bad: g.bad.size, steady: 90}, [false, true, true]);
    },
    third = ev.findIndex(e => barNo(p, e.p) === 2);
  const one = told([third], isLeft);
  assert.equal(one.fix, 'Bar 3, left hand: the C was missing. It is finger 5.');
  assert.equal(one.hand, 'l', 'the button gives the hand that slipped');
  assert.match(told([third], () => true).fix, /^Bar 3, right hand: .* You missed it\.$/, 'nothing was played');
  const all = told(duets, isLeft);
  assert.equal(all.fix, 'Your left hand was missing. Try it alone first.');
  assert.equal(all.hand, 'l');
  const other = told(duets, isRight);
  assert.equal(other.fix, 'Your right hand was missing. Try it alone first.');
  assert.equal(other.hand, 'r');
  assert.doesNotMatch(told(duets, () => true).fix, /hand was missing/, 'neither hand played');
  const wrong = new Map(duets.map(k => [k, ev[k].n.find(isLeft).m + 1]));
  assert.doesNotMatch(told(duets, isLeft, wrong).fix, /hand was missing/, 'it played, but wrong keys');

  // the page between two parts
  const part = ks => {
    const g = run(ks, isLeft),
      round = Object.assign(newRound(), {bad: g.bad, gone: g.gone});
    return tale({...g, rounds: [newRound(), round]}, {N, bad: ks.length, steady: 90}, {lack: 'notes'});
  };
  assert.match(part(duets).fix, /^Your left hand was missing\./);
  assert.equal(part([third]).fix, 'Bar 3, left hand: the C was missing. It is finger 5.');
  assert.deepEqual([...part([third]).some], [[third, [48]]], 'only its head is pink');
});

test('a stretch for one hand takes the hand with more slips', async () => {
  const {weakHand} = await import('../js/play/tale.js'),
    p = byId('starBroken'), // its second bar: three events for both hands, then one for the left alone
    isLeft = n => left(p, n),
    of = (k, lh) => p.ev[k].n.filter(n => isLeft(n) === lh),
    hand = ({bad = [], keys = [], gone = [], stray = [], a = 4, b = 7}) =>
      weakHand({
        p,
        ev: p.ev,
        gone: new Map(gone),
        stray: new Map(stray),
        sec: {a, b, bad: new Set(bad), keys: new Map(keys)},
      });
  assert.deepEqual(
    [4, 5, 6, 7].map(k => [of(k, true).length, of(k, false).length].join()),
    ['1,1', '1,1', '1,1', '1,0'],
  );
  const right = k => of(k, false)[0].m,
    low = k => of(k, true)[0].m;
  assert.equal(hand({keys: [[4, right(4) + 1]]}), 'r', 'a wrong key near the note of the right hand');
  assert.equal(hand({keys: [[4, low(4) - 1]]}), 'l');
  assert.equal(hand({gone: [[5, of(5, false)]]}), 'r', 'it was missing with the band');
  assert.equal(hand({stray: [[5, right(5) + 1]]}), 'r', 'a wrong key with the band');
  assert.equal(hand({bad: [4]}), 'l', 'both alike: the left one');
  assert.equal(hand({bad: [4, 7], keys: [[4, right(4) + 1]]}), 'l', 'one each');
  assert.equal(hand({keys: [[0, right(0) + 1]], bad: [5]}), 'l', 'only what is in the stretch counts');
  assert.equal(hand({keys: [[7, low(7) + 1]], a: 7}), '', 'notes for one hand only');
});

test('even pairs in a swing tune are told as that, when they cost time', async () => {
  const {EVEN, newRound, review, tale} = await import('../js/play/tale.js'),
    {evenPairs} = await import('../js/play/score.js'),
    p = byId('L24b'),
    {ev} = p,
    N = ev.length,
    // q is 1 for a step that is as long as it sounds in swing
    steps = (long, brief) => ev.slice(1).map(({p}) => ({p, q: p % 1 ? long : brief})),
    even = steps(0.75, 1.5),
    swung = steps(1, 1),
    off = new Map(ev.flatMap((e, k) => (e.p % 1 ? [['0:' + k, 'early']] : []))),
    told = (more, won, mic) => {
      const g = {p, ev, o: {hand: 'b'}, lead: true, drift: 0, wobble: false, rush: null, rate: 1, r: []};
      Object.assign(g, {bad: new Set(), cut: new Set(), timing: new Map(), apart: new Map()});
      Object.assign(g, {gone: new Map(), stray: new Map(), ...more});
      return review(g, {N, bad: g.bad.size, onTime: N - g.timing.size, steady: 50}, won, mic).fix;
    };
  assert.equal(evenPairs(even), true);
  assert.equal(evenPairs(swung), false);
  assert.equal(evenPairs(even.slice(0, 4)), false, 'too few to tell');
  assert.equal(evenPairs(even.map(a => ({...a, wait: true}))), false, 'a pause to think is no pair');

  const late = [true, false, true];
  assert.equal(told({even: true, timing: off}, late), EVEN);
  assert.match(told({even: false, timing: off}, late), /^The notes came early, most of all in bar/);
  assert.equal(told({lead: false, r: even}, late), EVEN);
  assert.match(told({lead: false, r: swung}, late), /^It was uneven/);
  assert.equal(told({even: true}, [true, true, true]), 'Nothing to fix.', 'no time was lost');
  const slip = {even: true, bad: new Set([3]), timing: off};
  assert.notEqual(told(slip, [false, false, true]), EVEN, 'the notes come first');
  assert.notEqual(told({lead: false, r: even}, late, true), EVEN, 'the microphone hears no timing');

  // the page between two parts
  const part = even => {
    const round = Object.assign(newRound(), {even, drift: 0, off: new Map([[1, 'early']])}),
      g = {p, ev, lead: true, rate: 1, rounds: [newRound(), round]};
    return tale(g, {N, bad: 0, onTime: N - 1, steady: 50}, {lack: 'time'}).fix;
  };
  assert.equal(part(true), EVEN);
  assert.match(part(false), /^Bar \d+ came a little early/);
});

test('a solo is answered with one line, and it is never a score', async () => {
  const {aboutSolo} = await import('../js/play/solo.js'),
    {review} = await import('../js/play/tale.js'),
    p = byId('L23c'),
    say = (...keys) =>
      aboutSolo(
        p,
        keys.map(([m, x]) => ({m, x})),
      ),
    riff = [60, 63, 65, 60, 63, 65].map((m, x) => [m, x]),
    nine = [60, 63, 65, 66, 67, 70, 72, 75, 77].map((m, b) => [m, 4 * b]),
    nothing = 'The band kept your place. Try two notes: C and E flat.';
  assert.equal(say(), nothing);
  assert.equal(say(), nothing, 'there is nothing else to say');
  assert.equal(say(...riff), 'You came back to the same three notes: that is a riff.');
  assert.equal(say(...riff), 'You played in 2 of the 12 bars. Next time, try one bar more.', 'not the same line twice');
  assert.equal(say([60, 0], [63, 8]), 'You left space in bar 2. Good players do.');
  assert.equal(say([63, -0.4], [60, 2]), 'You ended on C: home.');
  assert.equal(say(...nine), 'You played in 9 of the 12 bars. Next time, leave one bar empty.');
  assert.doesNotMatch(say(...[60, 60, 60, 60, 60, 60].map((m, x) => [m, x])), /riff/, 'one key is no riff');

  const ev = p.ev.map((e, k) => ({...e, k})),
    told = (made, mic) => {
      const g = {p, ev, o: {hand: 'b'}, lead: !mic, drift: 0, wobble: false, rush: null, rate: 1, r: [], made};
      Object.assign(g, {bad: new Set(), cut: new Set(), timing: new Map(), apart: new Map()});
      Object.assign(g, {gone: new Map(), stray: new Map()});
      const {good, fix} = review(g, {N: ev.length, bad: 0, onTime: ev.length, steady: 95}, [true, true, true], mic);
      return [good, fix];
    };
  assert.deepEqual(told([]), ['Every printed note was right, and in time.', nothing]);
  assert.deepEqual(told([{m: 60, x: 0}]), [
    'Every printed note was right, and in time. You ended on C: home.',
    'Nothing to fix.',
  ]);
  assert.deepEqual(told([], true), ['Every printed note was heard.', 'Nothing to fix.']);

  // only the last chord has a note for the right hand, which played the solo: without that note it was not missing
  const k = ev.length - 1,
    g = {p, ev, o: {hand: 'b'}, lead: true, drift: 0, wobble: false, rush: null, rate: 1, r: [], made: [{m: 60, x: 0}]};
  Object.assign(g, {bad: new Set([k]), cut: new Set(), timing: new Map(), apart: new Map(), stray: new Map()});
  g.gone = new Map([[k, ev[k].n.filter(n => n.m === 60)]]);
  const {fix} = review(g, {N: ev.length, bad: 1, onTime: k, steady: 95}, [true, true, true]);
  assert.match(fix, /^Bar 13/);
});

test('the first solo stands right before the tune of lesson 3: two bars, two of your own, and the rest is printed', async () => {
  const {aboutSolo} = await import('../js/play/solo.js'),
    p = byId('jamFirst'),
    l = LESSONS.find(l => l.parts.includes(p)),
    k = l.parts.indexOf(p),
    {drawn, grand} = sheet(p, {width: 808, height: 216}),
    rests = drawn.filter(s => s.rest).map(s => [s.t, s.len]),
    say = made => aboutSolo(p, made);
  assert.equal(l.parts[k + 1], tuneOf(l), 'the lesson ends with its tune');
  assert.equal(p.ev.length, 15);
  assert.deepEqual(new Set(p.ev.map(e => Math.floor(e.p / p.bar))), new Set([0, 1, 4, 5, 7]), 'no note in your bars');
  assert.ok(!p.jam.bars.includes(p.h.length - 1), 'you land on a printed bar');
  // the note before your bars is a half note, and not one that waits for the next printed one
  for (const i of [6, 13]) assert.equal(p.ev[i].n[0].len, 2, `note ${i + 1}`);
  assert.ok(!grand);
  for (const bar of p.jam.bars)
    assert.ok(
      rests.some(([t, len]) => t === bar * p.bar && len === 4),
      `bar ${bar + 1} has its rest: ${rests.join(' ')}`,
    );
  // the keys that are lit are keys of the lesson, and F is not among them
  const names = p.jam.notes.split(' ');
  assert.deepEqual(names, ['C', 'D', 'E', 'G']);
  assert.deepEqual([p.jam.low, p.jam.high], [60, 67]);
  assert.ok([60, 62, 64, 67].every(m => p.hand.keys[m]));
  assert.equal(say([]), 'The band kept your place. Try two notes: C and D.');
  const two = [
    {m: 62, x: 8},
    {m: 60, x: 24},
  ];
  assert.equal(say(two), 'You left space in bar 4. Good players do.');
  // a step and no tune: it is not in the songbook, and it is not the tune of its lesson
  assert.equal(kind(p), 'Jam');
  assert.match(ofStep(l, p).what, /^Play two bars, then make up two\./);
  assert.equal(ofStep(l, p).why, p.why);
});

test('at the open mic and on the bar tour the band asks and you make up the answer, right before the tune of the lesson', () => {
  for (const [id, tune, page, keys] of [
    ['jamRest', 'bunsRest', [0, 3, 4, 7], [60, 62, 64, 67]],
    ['jamFive', 'L4b', [0, 1, 4, 7], [60, 62, 64, 67, 69, 72]],
  ]) {
    const p = byId(id),
      l = LESSONS.find(l => l.parts.includes(p)),
      {ev, gh} = lineup(p, {hand: 'b'}),
      barsOf = list => new Set(list.map(e => barNo(p, e.p))),
      {bars, notes, low, high} = p.jam,
      pcs = notes.split(' ').map(n => 'C D EF G A B'.indexOf(n));
    assert.equal(l.parts[l.parts.indexOf(p) + 1], tuneOf(l), id);
    assert.equal(tuneOf(l).id, tune);
    assert.equal(kind(p), 'Jam');
    assert.deepEqual(barsOf(p.ev), new Set(page), `${id}: no note in your bars`);
    assert.deepEqual(barsOf(gh), new Set(p.calls), `${id}: the band has the calls`);
    assert.deepEqual(barsOf(ev), new Set(page.filter(b => !p.calls.includes(b))), `${id}: and you the rest`);
    for (const b of p.calls) assert.ok(bars.includes(b + 1) || p.calls.includes(b + 1), `${id}: your answer follows`);
    assert.deepEqual(
      Array.from({length: high - low + 1}, (_, i) => low + i).filter(m => pcs.includes(m % 12)),
      keys,
      `${id}: the lit keys`,
    );
  }
});
test('the blues solo is built up: a rhythm on one key, then three keys, and both hands only in the twelve bars', async () => {
  const {aboutSolo} = await import('../js/play/solo.js'),
    l = LESSONS.find(l => tuneOf(l).id === 'L23c');
  assert.deepEqual(l.parts.slice(-4).map(p => p.id), ['L23b', 'bluesOne', 'bluesThree', 'L23c']); // prettier-ignore
  for (const [id, keys] of [
    ['bluesOne', [72]],
    ['bluesThree', [60, 63, 65]],
  ]) {
    const p = byId(id),
      {ev, gh} = lineup(p, {hand: 'b'}),
      {notes, low, high} = p.jam,
      pcs = notes.split(' ').map(n => ({C: 0, Eb: 3, F: 5})[n]);
    assert.equal(kind(p), 'Jam');
    assert.ok(!p.ev.some(e => e.n.some(n => left(p, n))), `${id}: nothing for the left hand`);
    assert.deepEqual(new Set(p.ev.flatMap(e => e.n.map(n => n.m))), new Set(keys), `${id}: the band has the same keys`);
    assert.deepEqual(new Set(gh.map(e => barNo(p, e.p))), new Set([0, 2, 4, 6]), `${id}: the calls`);
    assert.deepEqual(ev.map(e => barNo(p, e.p)), [8], `${id}: and you the last bar`); // prettier-ignore
    assert.deepEqual(
      Array.from({length: high - low + 1}, (_, i) => low + i).filter(m => pcs.includes(m % 12)),
      keys,
      `${id}: the lit keys`,
    );
  }
  const one = (...beats) =>
    aboutSolo(
      byId('bluesOne'),
      beats.map(x => ({m: 72, x})),
    );
  assert.equal(one(), 'The band kept your place. Try one note: C.');
  assert.equal(one(4, 5, 12, 20, 28), 'You played in 4 of the 4 bars. Next time, leave one bar empty.');
  assert.equal(one(4, 20), 'You left space in bar 4. Good players do.');
});
test('a gap in a solo is a beat or more without a new key, and a silent bar is none', async () => {
  const {aboutGaps} = await import('../js/play/solo.js'),
    p = byId('jamRest'), // your bars start at beats 4, 8, 20 and 24
    say = (...beats) =>
      aboutGaps(
        p,
        beats.map(x => ({m: 60, x})),
      ),
    line = n => `${n} of your bars had a gap. That is how a tune breathes.`;
  assert.equal(say(), '');
  assert.equal(say(4, 5, 6, 7, 8.1, 8.9, 10, 11.1), '', 'a key on each beat');
  assert.equal(say(3.8, 5, 6, 7), '', 'the first one a little early');
  assert.equal(say(4, 5, 6), line('One'), 'the last beat is empty');
  assert.equal(say(5, 6, 7), line('One'), 'or the first');
  assert.equal(say(4, 5, 7, 8, 8.5, 9, 9.5), line('Two'), 'or one between');
  assert.equal(say(4, 8, 20, 24), line('Four'));
  assert.equal(say(4, 5, 6, 7, 7.95), line('One'), 'a key a hair before the line is in the next bar');
  assert.equal(say(4, 5, 6, 7, 7.5), '', 'half a beat before it is still the bar before');
});
test('a pedal that stayed down at a third of its marks is told, when nothing else is to fix', async () => {
  const {review} = await import('../js/play/tale.js'),
    p = byId('auraPedal'),
    {ev} = p,
    told = (stuck, bad = []) => {
      const g = {p, ev, o: {hand: 'b'}, lead: true, drift: 0, wobble: false, rush: null, rate: 1, r: []};
      Object.assign(g, {bad: new Set(bad), cut: new Set(), timing: new Map(), apart: new Map()});
      Object.assign(g, {gone: new Map(), stray: new Map(), foot: {stuck: new Set(stuck)}});
      return review(g, {N: ev.length, bad: bad.length, steady: 90}, [true, true, true]).fix;
    };
  assert.equal(p.pedal.length, 10);
  assert.match(told([1, 2, 3, 4]), /^Your foot stayed down/);
  assert.equal(told([1, 2, 3]), 'Nothing to fix.');
  assert.match(told([1, 2, 3, 4], [5]), /^Bar/, 'a wrong note comes first');
});

test('each step of an intro waits for a key or for the pedal, and only the lesson on the pedal asks for it', () => {
  for (const l of LESSONS) for (const s of l.intro || []) assert.ok(s.foot ? !s.press : s.press, `${l.id}: ${s.say}`);
  const of = l => l.parts.some(p => p?.id === 'auraPedal');
  assert.deepEqual(
    LESSONS.filter(l => l.needs || l.intro?.some(s => s.foot)).map(l => l.id),
    LESSONS.filter(of).map(l => l.id),
  );
  // the ear and the foot alone come before the sign
  assert.deepEqual(
    LESSONS.find(of).intro.map(s => s.foot || (s.page ? 'sign' : 'key')),
    [true, 'key', 'hear', 'beat', 'sign'],
  );
});

test('only the step of lesson 1 that shows where middle C is asks for its octave', () => {
  const steps = LESSONS.flatMap(l => l.intro || []).filter(s => s.spot);
  assert.deepEqual(steps, [LESSONS[0].intro[1]]);
  assert.equal(steps[0].press, 60);
  assert.match(steps[0].say, /This one is middle C\. Press it\.$/);
});

test('a key grows once a day, and the one left longest is due', () => {
  all();
  save.best = {};
  save.keys = {};
  assert.equal(dueKey(), 'C1');
  assert.equal(grow(byId('G1'), 0), false);
  grow(byId('G1'), 1);
  assert.equal(levelOf('G'), 1);
  grow(byId('G1'), 3);
  assert.equal(levelOf('G'), 1, 'the same day');
  save.keys.G.day = '2026-01-02';
  assert.equal(grow(byId('G1'), 2), false, 'three laps from the second day on');
  save.keys.D = {level: 4, day: '2026-01-01'};
  assert.equal(dueKey(), 'D1b', 'both hands');
  assert.equal(grow(byId('D1'), 3), false, 'one hand is full');
  assert.equal(levelOf('D'), 4);
  assert.equal(dueKey(), 'G1l', 'the left hand');
  assert.equal(grow(byId('G1'), 3), true);
  save.best.A1 = 60; // from before there were levels
  assert.equal(levelOf('A'), 1);
  assert.equal(dueKey(), 'A1l');
  save.best = {};
  save.keys = {};
  save.from = undefined;
});

test('a key asks for the left hand, and for more of its chords, only after their lessons', () => {
  const was = save.pd,
    [scale, chords] = [byId('C1'), CH[0]],
    after = id => {
      const i = LESSONS.findIndex(l => l.parts.some(p => p.id === id));
      save.pd = Object.fromEntries(LESSONS.slice(0, i + 1).map(l => [l.id, {...l.parts.map(() => 1)}]));
      return [turn(scale).id, turn(chords).id];
    };
  save.keys = {C: {level: 1}, chC: {level: 4}};
  assert.deepEqual(after('C1'), ['C1', 'chC']);
  assert.deepEqual(after('L5a'), ['C1l', 'chC']);
  assert.deepEqual(after(LESSONS.at(-1).parts[0].id), ['C1l', 'chC5']);
  save.pd = was;
  save.keys = {};
});

test('keys that went up a level are named in plain words', () => {
  const says = (...ids) => levelledUp(ids.map(byId));
  assert.equal(says('F1'), 'F major scale levelled up');
  assert.equal(says('chF2'), 'F major chords levelled up');
  assert.equal(says('F1l', 'chF'), 'F major scale and chords levelled up');
  assert.equal(says('Am1', 'G1', 'D1b'), 'A minor, G major and D major scales levelled up');
  assert.equal(says('chG', 'F1'), 'G major chords and F major scale levelled up');
});

test('chords grow with what they ask for, and take turns with the scales', () => {
  all();
  save.best = {chG: 60}; // from before there were levels
  save.keys = {C: {level: 2, day: '2026-01-03'}, chC: {level: 2, day: '2026-01-02'}};
  assert.equal(dueKey(), 'chG2');
  save.best = {};
  assert.equal(dueKey(), 'chC3');
  assert.equal(grow(byId('chC2'), 3), false, 'an easier step does not count for a harder one');
  save.keys.chC.day = '2026-01-02';
  assert.equal(grow(byId('chC3'), 3), true);
  assert.equal(levelOf('chC'), 3);
  assert.equal(dueKey(), 'C1');
  save.best = {};
  save.keys = {};
  save.from = undefined;
});
every(
  'the chords of a key stay under the hand: a finger for each note, and the next notes of a hand are not far',
  ALL.filter(p => p.step >= 0),
  p =>
    [true, false].flatMap(lh => {
      const own = p.ev.map(e => inHand(e, lh)).filter(Boolean),
        low = own.map(e => e.n[0].m);
      return own.flatMap((e, i) => [
        ...(e.n.some((n, j) => !(n.f >= 1 && n.f <= 5) || (j && lh ? n.f >= e.n[j - 1].f : j && n.f <= e.n[j - 1].f))
          ? [`fingers ${e.n.map(n => n.f)}`]
          : []),
        ...(i && Math.abs(low[i] - low[i - 1]) > 14 ? [`a jump to note ${i + 1}`] : []),
      ]);
    }),
);

every(
  'the fingers of a scale fit the hand: no thumb on a black key, and a new finger for each new note',
  ALL.filter(p => p.side && p.id !== p.of),
  p => {
    const hands = [true, false].map(lh => p.ev.map(e => inHand(e, lh))).filter(ev => ev[0]);
    return hands.flatMap(ev =>
      ev.flatMap((e, i) => [
        ...(!(e.f >= 1 && e.f <= 5) || e.f === ev[i - 1]?.f ? [`finger ${e.f} on note ${i + 1}`] : []),
        ...(e.f === 1 && /[#b]/.test(e.n[0].s) && !/^(Cb|Fb|E#|B#)/.test(e.n[0].s) ? [`thumb on ${e.n[0].s}`] : []),
      ]),
    );
  },
);

test('every recording is in sounds, and nothing else', () =>
  assert.deepEqual(
    fs.readdirSync(new URL('../sounds', import.meta.url)).sort(),
    Object.values(SETS)
      .flat()
      .map(f => `${f}.mp3`)
      .sort(),
  ));
test('ids are unique', () => {
  const ids = [...LESSONS, ...ALL, ...READ, ...LINES].map(x => x.id);
  assert.deepEqual(
    ids.filter((id, i) => ids.indexOf(id) !== i),
    [],
  );
});
test('the tune of a lesson with a new sharp or flat has it', () => {
  for (const [scale, note] of [
    ['G1', 'F#'],
    ['F1', 'Bb'],
    ['D1', 'C#'],
  ]) {
    const l = LESSONS.find(l => l.parts.some(p => p.id === scale));
    assert.ok(
      tuneOf(l).ev.some(e => e.n.some(n => n.s === note)),
      l.t,
    );
  }
});
test('the bar tour has Joy to the World once, a walking bass once and the three chords once before the chords of D', () => {
  const at = id => LESSONS.findIndex(l => l.parts.some(p => p.id === id)),
    tunes = LESSONS.slice(at('L4b'), at('nowell')).map(tuneOf),
    yours = id => byId(id).ev.flatMap(e => [e.n.filter(n => left(byId(id), n)).map(n => n.m)].filter(x => x.length));
  assert.deepEqual(
    tunes.map(p => p.id),
    ['L4b', 'walkC', 'lavender', 'goodKing', 'L7b', 'L8c', 'shenandoah'],
  );
  assert.equal(tunes.filter(p => p.t.startsWith('Joy to the World')).length, 1);
  assert.deepEqual(
    tunes.filter(p => yours(p.id).some(x => x.length > 2)).map(p => p.id),
    ['lavender'],
  );
  // the shapes of the lesson on three chords, one on beat 1 of each bar
  const shapes = new Set(yours('L6a').map(x => x.join()));
  assert.ok(yours('lavender').every(x => shapes.has(x.join())));
  assert.equal(yours('lavender').length, 8);
  assert.ok(yours('cuckoo').every(x => x.length === 1));
  // one note on each beat, and then the last one for the whole bar. A tune without a pickup begins on beat -0 (layout() in music.js), and + 0 makes that 0
  const walk = byId('walkC'),
    own = walk.ev.filter(e => e.n.some(n => left(walk, n)));
  assert.deepEqual(
    own.map(e => e.p + 0),
    Array.from({length: 29}, (_, i) => i),
  );
  // the tune is that of the lesson on ties, from its bar 9 on
  const sung = (p, from) =>
    p.ev.filter(e => e.p >= from).flatMap(e => e.n.filter(n => !left(p, n)).map(n => [n.m, round(e.p - from) + 0]));
  assert.deepEqual(sung(walk, 0), sung(byId('saintsEven'), 32));
  // who had the old tunes finds them in the songbook
  for (const id of ['joyLeft', 'joyD'])
    assert.ok(byId(id).taught && !LESSONS.some(l => l.parts.includes(byId(id))), id);
});
test('every lesson has a short name, a line for its sign and the fingers of its keys', () => {
  for (const l of LESSONS)
    assert.ok(l.nick && l.learn.length < 90 && l.card.big && Object.keys(l.card.keys).length, l.id);
});
test('lessons are numbered in order', () =>
  LESSONS.forEach((l, i) => assert.ok(l.id === `L${i + 1}` && l.t.startsWith(`${i + 1}. `), `${l.id}: ${l.t}`)));
test('every lesson is in exactly one venue, in order', () =>
  assert.deepEqual(
    VENUE.flatMap(v => v.ids),
    LESSONS.map(l => l.id),
  ));
test('every venue has room for a crowd and a gig of real tunes', () =>
  VENUE.forEach(({name, cap, gig}) => {
    assert.ok(cap > 0, name);
    assert.equal(new Set(gig).size, 3, name);
    for (const id of gig) assert.ok(byId(id) && !byId(id).loop, `${name}: no tune ${id}`);
  }));
test('the name of a gig loses its capital inside a sentence, unless it is a proper name', () => {
  const inText = name => gigInText(VENUE.findIndex(v => v.name === name));
  assert.equal(inText('New Orleans'), 'street parade');
  assert.equal(inText('Concert hall'), 'last concert');
  assert.equal(inText('Vienna'), 'Schubertiade');
  assert.equal(inText('Local bar tour'), 'bar tour finale');
});
test('before a gig it says what the evening is about, and nothing of a test', () => {
  VENUE.forEach(({name}, v) => assert.match(goalOf(v), /^Tonight is about [a-z].*\.$/, name));
  const [scale, line] = refreshers(2, VENUE[2].gig.slice(0, 2), 'D1');
  assert.equal(scale.what, 'The scale opens the set: D major. Even notes count more than fast ones.');
  assert.match(line.what, /^A guest will hand you a part\./);
});
test('nothing is sold twice, and the first bookings ask for nothing from the shop', () => {
  const ids = SHELVES.flatMap(s => s.items).map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const {id, opens, gear} of BOOKINGS) {
    assert.ok(opens > 0 && opens < HALL, id);
    if (gear) assert.ok(ids.includes(gear), id);
  }
  assert.ok(BOOKINGS.filter(p => p.opens === 1 && !p.gear).length >= 3);
  // the dearest thing of a shelf opens every booking that asks for that shelf, and none that asks for another
  const was = save.own,
    asked = BOOKINGS.flatMap(p => p.gear || []);
  for (const {id, items} of SHELVES) {
    const sold = items.filter(x => !x.prize).sort((a, b) => a.price - b.price),
      mine = gear => items.some(x => x.id === gear);
    save.own = [sold.at(-1).id];
    for (const gear of asked) assert.equal(enough(gear), mine(gear), `${id}: ${gear}`);
    // the cheapest one opens only what asks for it
    save.own = [sold[0].id];
    for (const gear of asked) assert.equal(enough(gear), gear === sold[0].id, `${sold[0].id}: ${gear}`);
  }
  save.own = was;
});
test('the sounds of the shop pay nothing, and are heard only in tunes with the plain beat', async () => {
  const {answers, soundsIn, toHear} = await import('../js/play/bought.js'),
    {bonus, look} = await import('../js/play/shop.js'),
    {items} = SHELVES.find(s => s.id === 'sound'),
    ids = items.map(x => x.id),
    was = save.look;
  delete save.look;
  assert.deepEqual([look('sound'), soundsIn(byId('L1b')), bonus()], [[], [], 0], 'an old save has none');
  save.look = {sound: ids};
  assert.equal(bonus(), 0);
  for (const {id, price, pays, hear, who} of items) {
    assert.ok(price > 0 && pays === undefined && hear && MEMBERS[who], id);
    const {p, from, to = p.ev.at(-1).p + p.ev.at(-1).d} = toHear(id);
    assert.ok(soundsIn(p).includes(id), `${id}: ${p.id}`);
    assert.ok(to > from && to - from <= 3 * p.bar, `${id}: two bars`);
  }
  // with each tune of a lesson in turn as the last one that is yours
  const mine = save.mine;
  for (const q of LESSONS.flatMap(l => l.parts.filter(p => p.id && !p.kind))) {
    save.mine = {[q.id]: 1};
    const {p, from} = toHear('horns'),
      last = p.ev.at(-1).p,
      beats = Array.from({length: 2 * (last - from) + 1}, (_, i) => from + i / 2);
    assert.ok(
      beats.some(x => answers(p, x, x % p.bar, p.bar)),
      `${q.id}: no horns in ${p.id}`,
    );
    assert.ok(!toHear('walk').p.h.some(ch => ch.includes('/')), `${q.id}: a bar where the bass does not walk`);
  }
  save.mine = mine;
  assert.deepEqual(soundsIn(byId('L1b')), ids);
  for (const id of ['L25b', 'L22b', 'C1']) assert.deepEqual(soundsIn(byId(id)), [], id);
  const p = byId('L1b'),
    at = Array.from({length: 32}, (_, i) => i / 2).filter(x => answers(p, x, x % 4, 4));
  assert.deepEqual(at, [15, 15.5], 'the horns answer at the end of the fourth bar');
  save.look = was;
  if (!was) delete save.look;
});
test('every tune of a lesson is taught in parts, each with what it takes from before', () => {
  const alone = ['L23b', 'L23c', 'maryEcho', 'dotEcho']; // the band plays each bar first, and your own solo
  for (const p of LESSONS.flatMap(l => l.parts).filter(p => p.id && kind(p) === 'Tune'))
    assert.ok(alone.includes(p.id) || p.parts?.every(([name, , , , why]) => name && why && why.length < 110), p.id);
});
// The tunes of lessons with a bar that is first met in the whole tune. Cut a part for it and take the tune out here: the list only gets shorter.
const UNCUT = ['L18b', 'L30b', 'L24b', 'L16b', 'L28b', 'L21b', 'L22b', 'L17b', 'L20b', 'L15c', 'L33b'];
// Tunes with bars that an earlier one taught in its parts, so that they need none here
const KNOWN = {L1b: 'odeEven', restYe: 'restHalf'};
// The tune with only the names of its chords is known since the garage: a test of its own compares the notes
test('no bar of a tune is new in the whole tune: each is in a part, or sounds the same as one that is', () => {
  const fresh = p => {
    const known = [p, byId(KNOWN[p.id])]
        .filter(Boolean)
        .flatMap(q =>
          q.parts.flatMap(([, first, last]) => Array.from({length: last - first + 1}, (_, i) => sounds(q, first + i))),
        ),
      bars = barNo(p, p.ev.at(-1).p) + 1,
      yours = [...(p.jam?.bars || []), ...(p.calls || [])]; // you make these up, or the band plays them
    return Array.from({length: bars}, (_, i) => i + 1).filter(b => {
      // the notes that lead into the next part are learned with that one, and the last bar of a tune leads nowhere
      const lead = p.parts.find(x => x[1] === b + 1)?.[3] || 0,
        own = sounds(p, b, lead),
        begins = (lead || b === bars) && known.some(x => x.startsWith(own.slice(0, -1)));
      return !yours.includes(b - 1) && !known.includes(own) && !begins;
    });
  };
  const list = LESSONS.flatMap(allOf).filter(p => p.parts && kind(p) === 'Tune' && !p.chart);
  assert.deepEqual(
    list.filter(p => fresh(p).length).map(p => p.id),
    UNCUT,
  );
});
test('the bars to find a chord for are bars of the tune after them, with its chords, and each chord has its shape', async () => {
  const {KIC} = await import('../js/draw/art.js'),
    {song} = await import('../js/music.js'),
    l = LESSONS.find(l => l.parts.some(p => kind(p) === 'Fits')),
    k = l.parts.findIndex(p => kind(p) === 'Fits'),
    [p, next] = l.parts.slice(k);
  assert.deepEqual([p.id, next.id], ['susannaFits', 'susannaChords']);
  assert.ok(KIC.Fits && !song(p), 'it has a sign, and is no tune');
  const FROM = 8, // the chorus: so many bars come before it
    notes = (q, b, lh) =>
      q.ev.filter(e => barNo(q, e.p) === b).flatMap(e => e.n.filter(n => !!n.lh === lh).map(n => n.m));
  p.h.forEach((ch, b) => {
    const own = notes(p, b, false);
    // the last bar of the tune also leads into the next line
    assert.deepEqual(own, notes(next, FROM + b, false).slice(0, own.length), `bar ${b + 1}`);
    assert.equal(next.h[((FROM + b) * next.bar) / next.hb], ch);
    assert.deepEqual(Object.keys(p.shapes[ch]).map(Number), notes(next, FROM + b, true), ch);
  });
});
test('the two-note chords of the waltz have fingers, the same on the page and under the hand', () => {
  const p = byId('L31b'),
    [first] = sections(p),
    pairs = plays(first, false).filter(x => x.n.length === 2);
  assert.deepEqual(
    [pairs[0].n.map(n => n.id), pairs[0].f],
    [
      ['E5', 'G5'],
      [3, 5],
    ],
  );
  for (const s of sections(p))
    for (const {i, f} of plays(s, false))
      assert.ok(f?.every(Boolean) && f.at(-1) === s.ev[i].f, `${s.t}: note ${i + 1}`);
});
test('no tune has octaves in a row in the left hand before the lesson on them, and only its tunes do without the upper note', () => {
  const at = LESSONS.findIndex(l => l.parts.some(p => p.id === 'L33b')),
    octave = n => n.length === 2 && Math.abs(n[0].m - n[1].m) === 12;
  for (const p of LESSONS.slice(0, at)
    .flatMap(allOf)
    .filter(p => p.ev)) {
    let row = 0;
    for (const e of p.ev) {
      const own = e.n.filter(n => left(p, n));
      if (own.length) row = octave(own) ? row + 1 : 0;
      assert.ok(row < 3, p.id);
    }
  }
  assert.deepEqual(
    ALL.filter(p => p.wide).map(p => p.id),
    ['L33a', 'L33b', ...MORE.flatMap(x => x.layers.filter(p => p.wide).map(p => p.id))],
  );
  assert.ok(!byId('chop13').wide && byId('chop17').wide, 'of the Prelude only the bars with octaves');
  const p = byId('L33b'),
    lacks = (i, ...down) => lacking(p, p.ev[i], m => down.includes(m)).map(n => n.id);
  assert.deepEqual(lacks(0), ['C#2', 'C#3', 'G#3']);
  assert.deepEqual(lacks(0, 37), ['G#3']);
  assert.deepEqual(lacks(0, 49, 56), ['C#2']);
  const q = {...p, wide: false};
  assert.equal(lacking(q, q.ev[0], m => m !== 49).length, 1, 'any other tune needs them all');
});
const TAUGHT = [...BOOKINGS, ...ALL.filter(p => p.taught && p.parts)];
test('every part can be drawn, and where the fingers are known each note you play has one', () => {
  for (const p of ALL.filter(p => p.parts))
    for (const s of p.taught ? growing(p) : sections(p)) {
      const {svg} = sheet(s, {width: 932, height: 280, full: true});
      assert.ok(svg.length > 100, `${p.id} ${s.t}`);
      for (const {hand, keys, steps} of places(s))
        assert.ok(hand && steps.every(x => x.every(m => keys[m] >= 1 && keys[m] <= 5)), `${p.id} ${s.t}, ${hand} hand`);
    }
  for (const [id, texts] of Object.entries(FINGERS))
    texts.forEach((text, lh) => {
      const p = byId(id),
        times = p.ev.filter(e => e.n.some(n => left(p, n) === !!lh)).length;
      if (text && id !== 'L15c')
        assert.equal(text.replace(/\s/g, '').length, times, `${id}, ${lh ? 'left' : 'right'} hand`);
    });
});
every('every part of a booking shows each hand that plays, with a finger for every note', BOOKINGS, p => {
  const q = fingered(p),
    printed = lh => p.ev.flatMap((e, i) => (inHand(e, lh) && (lh ? e.lf : e.f) ? [i] : []));
  return [
    ...sections(q).flatMap(s =>
      [false, true].flatMap(lh => {
        const own = plays(s, lh),
          hand = lh ? 'left' : 'right';
        if (!own.length) return [];
        return [
          ...(places(s).some(x => x.hand === hand) ? [] : [`${s.t}: no ${hand} hand`]),
          ...(own.every(x => x.f?.every(Boolean)) ? [] : [`${s.t}: a finger is missing, ${hand} hand`]),
        ];
      }),
    ),
    ...[false, true].flatMap(lh =>
      printed(lh)
        .filter(i => (lh ? q.ev[i].lf !== p.ev[i].lf : q.ev[i].f !== p.ev[i].f))
        .map(i => `note ${i + 1}: another finger than printed`),
    ),
  ];
});
test('in a part for beat 1 you play what begins there with both hands, and the band has the rest', () => {
  const list = TAUGHT.flatMap(p => sections(p)).filter(s => s.one === '1');
  assert.deepEqual(list.map(s => s.id).sort(), ['L3b.part', 'bellsBoth.part', 'saintsEven.part']);
  for (const s of list) {
    const o = playedHow(s),
      {ev, gh} = lineup(s, o),
      first = s.ev.filter(e => inBar(s, e.p) < 1e-6),
      rest = s.ev.filter(e => !first.includes(e)),
      names = list => list.flatMap(e => e.n.map(n => `${e.p} ${n.m}`));
    assert.equal(o.hand, '1', s.id);
    assert.deepEqual(names(ev), names(first), s.id);
    assert.deepEqual(
      gh.map(h => `${h.p} ${h.m}`),
      names(rest),
      s.id,
    );
    assert.ok(rest.length && ev.length <= 12, s.id);
    assert.ok(
      ev.every(e => e.sp === s.bar),
      `${s.id}: each bar is played to its end, the last one too`,
    );
    assert.ok(
      rest.every(e => !e.pf && !e.pl),
      `${s.id}: no finger for what the band plays`,
    );
  }
});
every('the parts of a song are short, in order, begin on a note and hold what the song has there', TAUGHT, p =>
  sections(p).flatMap((s, k) => {
    const [name, first, last, up = 0] = p.parts[k],
      from = (first - 1) * p.bar,
      end = s.ev.at(-1).p + s.ev.at(-1).d,
      now = p.parts[k + 1],
      notes = e => e.n.map(n => n.id).join('+');
    return [
      ...(now && !p.taught && now[1] <= last ? [`${name} runs into ${now[0]}`] : []),
      ...(Math.abs(s.pick - up) > 1e-6 ? [`${name} leads in with ${s.pick} beats, not ${up}`] : []),
      ...(end > (last - first + 1) * p.bar + 1e-6 ? [`${name} is too long`] : []),
      ...((end * 60) / p.bpm > 22 ? [`${name} lasts ${(end * 60) / p.bpm} seconds`] : []),
      ...s.ev
        .filter(e => !p.ev.some(x => Math.abs(x.p - e.p - from) < 1e-6 && notes(x) === notes(e)))
        .map(e => `${name}: beat ${e.p} is not in the song`),
    ];
  }),
);
every('a note is as long in a part as in the whole tune, up to the last bar line of the part', TAUGHT, p =>
  sections(p).flatMap((s, k) => {
    const from = barFrom(p, s.from),
      stop = barFrom(p, p.parts[k][2]);
    return s.ev.flatMap(e => {
      const whole = p.ev.find(x => Math.abs(x.p - e.p - from) < 1e-6);
      return e.n.flatMap(n => {
        const same = whole.n.find(x => x.id === n.id && x.lh === n.lh && x.inner === n.inner),
          want = Math.min(same.len ?? whole.d, stop - whole.p),
          len = n.len ?? e.d;
        return Math.abs(len - want) < 1e-6 ? [] : [`${s.t}: ${n.id} at beat ${e.p} lasts ${len}, not ${want}`];
      });
    });
  }),
);
test('no page of the first lesson with chords under a tune has a tie, as the next lesson teaches them', () => {
  const l = LESSONS.find(l => l.parts.some(p => p.id === 'L6b'));
  for (const p of l.parts.filter(p => p.parts))
    for (const s of [p, ...growing(p)]) {
      const {svg} = sheet(s, {width: 932, height: 280, full: true});
      assert.ok(!/class="[^"]*\btied\b/.test(svg), `${p.id} ${s.t}`);
    }
});
test('a sign for loud or soft at the notes that lead into the next part is not on the page of this one', () => {
  const s = sections(byId('L19b')).find(s => s.part === 'The big jump'); // mf stands at the last beat of its last bar
  assert.ok(s.dyn.at(-1)[0] >= 4 * s.bar);
});
test('the parts of a lesson are joined as you learn them, from the first bar you know', () => {
  const names = id => growing(byId(id)).map(s => (s.joined ? [s.from + 1, s.ev.length] : s.part));
  assert.deepEqual(names('prelude'), ['First shapes', 'Higher shapes', [1, 128], 'Low notes']);
  assert.equal(names('L27b').length, 3); // one hand, and then both: nothing to join
  // the last of them always goes by twice
  const lasts = id =>
    growing(byId(id))
      .filter(s => s.joined)
      .map(s => !!s.last);
  assert.deepEqual(lasts('odeEven'), [true]);
  assert.deepEqual(lasts('bellsBoth'), [false, true]);
  assert.deepEqual(lasts('saintsEven'), [false, true]);
});
test('the layers of the big piece are its own notes and hands, bar by bar, and each comes once', () => {
  const p = byId('prelude'),
    has = (e, lh) =>
      e.n
        .filter(n => left(p, n) === lh)
        .map(n => n.id)
        .join('+'),
    both = e => `${has(e, true)}|${has(e, false)}`,
    bars = (q, all = q.ev) => Object.values(Object.groupBy(all, e => barNo(q, e.p))).map(ev => ev.map(both).join(' ')),
    whole = bars(p),
    at = id => bars(layerOf(id)),
    solid = [
      'C4+E4|G4+C5+E5',
      'C4+D4|A4+D5+F5',
      'B3+D4|G4+D5+F5',
      'C4+E4|G4+C5+E5',
      'C4+E4|A4+E5+A5',
      'C4+D4|F#4+A4+D5',
      'B3+D4|G4+D5+G5',
      'B3+C4|E4+G4+C5',
      'A3+C4|E4+G4+C5',
      'D3+A3|D4+F#4+C5',
      'G3+B3|D4+G4+B4',
    ].map(x => `${x} ${x}`);
  assert.deepEqual([...at('preChords'), ...at('preChords5'), ...at('preChords9')], solid);
  assert.deepEqual(at('preTune'), solid);
  assert.equal(at('preRolled')[0], 'C4| E4| |G4 |C5 |E5 |G4 |C5 |E5');
  assert.deepEqual(at('preBar'), [whole[0], whole[0], whole[0]]);
  for (const [a, b] of ['12', '23', '34'])
    assert.deepEqual(
      at(`preTurn${a}${b}`),
      [a, b, a, b].map(k => whole[k - 1]),
    );
  assert.deepEqual([...at('prePage'), ...at('preBars5'), ...at('preBars9')], whole.slice(0, 11));
  assert.deepEqual(at('preWhole'), whole);
  const taught = LESSONS.flatMap(l => l.parts).filter(x => kind(x) === 'Layer');
  assert.deepEqual(
    taught,
    VENUE.filter(v => v.big).flatMap(v => LAYERS[v.big].taught),
  );
  for (const {big} of VENUE.filter(v => v.big))
    assert.equal(LAYERS[big].last.at(-1), byId(big), 'the piece comes last');
  for (const q of ALL_LAYERS.filter(q => q === p || q.whole === p.id))
    assert.equal(tempo(q), tempo(p), `${q.id}: one speed for all`);
  // the tune over the chords is as long as they are
  const {ev} = layerOf('preTune').solo;
  assert.deepEqual([ev[0].p, barNo(p, ev.at(-1).p)], [0, 10]);
});
test('the Prelude in E minor goes on after the finale: its start is that of the lesson, and its layers are its other bars', () => {
  const [{of, layers}] = MORE,
    p = layers.at(-1),
    start = byId(of),
    near = x => Math.round(x * 48),
    // each note of bars a to b: its beat, its length, its key and its hand
    notes = (q, a = 1, b = 99) =>
      q.ev
        .filter(e => barNo(q, e.p) >= a - 1 && barNo(q, e.p) < b)
        .flatMap(e => e.n.map(n => [near(e.p - 4 * (a - 1)), near(n.len ?? e.d), n.id, left(q, n)].join())),
    hand = (list, lh) => list.filter(x => x.endsWith(String(lh)));
  assert.deepEqual(notes(p, 0, 12), notes(start, 0, 12), 'bars 1 to 12, and the note that leads in');
  assert.deepEqual(p.h.slice(0, 24), start.h);
  assert.equal(barNo(p, p.ev.at(-1).p), 24, '25 bars');
  for (const [id, a, b] of [
    ['chop13', 13, 16],
    ['chop17', 17, 20],
    ['chop21', 21, 25],
  ]) {
    const all = notes(p, a, b),
      [alone, long] = ['left', 'long'].map(x => notes(byId(id + x)));
    assert.deepEqual(notes(byId(id)), all, id);
    assert.deepEqual(alone, hand(all, true), `${id}: the left hand alone`);
    assert.deepEqual(hand(long, false), hand(all, false), `${id}: the whole tune`);
    assert.ok(hand(long, true).length < alone.length, `${id}: fewer chords`);
    assert.deepEqual(byId(id).h, p.h.slice(2 * (a - 1), 2 * b), `${id}: the chords of the band`);
  }
  assert.deepEqual(notes(byId('chopEnd')), notes(p, 24, 25));
  for (const q of layers.slice(0, -1)) {
    assert.ok(q.whole === p.id && q.bars, q.id);
    assert.equal(tempo(q), tempo(p), `${q.id}: one speed for all`);
    for (const e of q.ev)
      assert.ok(
        e.n.every(n => n.finger),
        `${q.id}: a finger for every note`,
      );
  }
});
test('after the finale the sitting has the next bars of that piece, and the songbook has all of it after its last layer', () => {
  const was = {...save},
    [{of, layers}] = MORE,
    ids = () => nextLayers().map(p => p.id),
    keep = list => list.forEach(id => (save.layers[id] = 1)),
    whole = layers.at(-1).id;
  Object.assign(save, {layers: {}, mine: {}, fin: {}, last: {}, back: {}, beyond: undefined});
  assert.deepEqual(ids(), [], 'not before you played its start');
  save.mine[of] = 1;
  const all = [];
  for (const bars of ['13 to 16', '17 to 20', '21 to 25']) {
    const next = ids();
    assert.deepEqual(next, layers.filter(p => p.bars === bars).map(p => p.id)); // prettier-ignore
    assert.equal(beyondAt(0).id, next[0]);
    assert.equal(beyondSays(0), `More of the Prelude in E minor: bars ${bars}`);
    keep([next[0]]);
    assert.deepEqual(ids(), next.slice(1), 'what is left of them comes the next day');
    keep(next);
    all.push(...next);
  }
  assert.deepEqual([...all, whole], layers.map(p => p.id)); // prettier-ignore
  assert.deepEqual(ids(), [whole]);
  assert.equal(beyondSays(0), 'The whole Prelude in E minor');
  save.fin[whole] = 1; // played to its end, but too slow
  assert.ok(!inBook(whole) && !mayComeBack(whole) && ids()[0] === whole);
  keep([whole]);
  assert.ok(inBook(whole) && mayComeBack(whole) && !ids().length);
  assert.equal(beyondSays(0, whole), 'A tune again: Prelude in E minor');
  assert.equal(fullName(byId(of)), 'Prelude in E minor', 'the one of the lesson keeps its name');
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('whole is a number of bars that the tune of its lesson has', () => {
  const some = LESSONS.filter(l => l.whole !== undefined);
  assert.ok(some.length);
  for (const l of some) {
    const p = l.parts.find(p => p.parts),
      last = p.ev.at(-1),
      bars = barNo(p, last.p + last.d - 1e-3) + 1;
    assert.ok(Number.isInteger(l.whole) && l.whole > 0 && l.whole <= bars, `${l.id}: ${l.whole} of ${bars}`);
  }
});
test('a step of an intro that you feel is one of three kinds, and a rhythm to play back fills a bar of four beats', () => {
  const steps = LESSONS.flatMap(l => l.intro || []).filter(s => s.pulse || s.hold || s.echo);
  assert.ok(steps.length);
  for (const s of steps) {
    assert.equal([s.pulse, s.hold, s.echo].filter(Boolean).length, 1, s.say);
    assert.ok(s.press && !s.steps && !s.foot, s.say);
    if (!s.echo) assert.ok(!s.swing, s.say);
    for (const bar of s.echo || []) {
      const all = bar.split(' ').reduce((a, d) => a + Number(d), 0);
      assert.equal(all, 4, `${s.say} ${bar}`);
    }
  }
});
test('off-beat rhythm and swing are tapped with the drummer before their sign, and he keeps time in their drills', () => {
  for (const id of ['offBeat', 'L24a']) {
    const l = LESSONS.find(l => l.parts.some(p => p.id === id));
    assert.ok(l.intro[0].echo && l.intro[0].without, id);
    assert.equal(l.intro.findIndex(s => s.page) !== 0, true, id);
    assert.ok(l.parts[0].id === id && l.parts[0].drum && l.parts[0].loop, id);
  }
});
test('the rounds of a drill with the drummer are judged by time, and the first one by how even it was', async () => {
  const {lapNumbers} = await import('../js/play/score.js'),
    ev = [0, 1, 2, 3].map(p => ({p, d: 1, n: [{m: 60}]})),
    own = [1, 2, 3].map(p => ({p, q: 1})),
    // steps with the drummer that were anything but even
    led = [1, 2, 3].map(p => ({p, q: p % 2 ? 0.5 : 2, per: 1})),
    run = (timing, st) => ({
      p: {bar: 4, q: 1, ev},
      o: {},
      ev,
      r: [...own, ...led],
      lapR: 6,
      laps: [{clean: true}, {clean: true, st}],
      lapMiss: 0,
      cut: new Set(),
      timing: new Map(timing),
    });
  assert.equal(lapNumbers(run([], [1, 1, 1, 1])).onTime, 8);
  assert.equal(lapNumbers(run([['1:2', 'late']], [1, 1, 1, 2])).onTime, 6, 'one late, and one that never came');
  assert.equal(lapNumbers({...run([], []), laps: [{}, {}]}).onTime, undefined, 'without the drummer as before');
});
test('no intro names the big piece, and the rest with two hooks is explained in the first lesson that prints it', () => {
  const steps = l => (l.intro || []).map(s => s.say);
  assert.deepEqual(
    LESSONS.flatMap(steps).filter(say => /prelude/i.test(say)),
    [],
  );
  const short = p =>
    !!p.ev && sheet(p, {width: 808, height: 216}).drawn.some(s => s.rest && Math.abs(s.len / (p.q || 1) - 0.25) < 0.01);
  assert.deepEqual(
    LESSONS.filter(l => steps(l).some(say => say.includes('rest with two hooks'))).map(l => l.id),
    [LESSONS.find(l => allOf(l).some(short)).id],
  );
  // and its own page prints it
  const {page} = LESSONS.flatMap(l => l.intro || []).find(s => s.say.includes('rest with two hooks')),
    p = tune({bar: 4, dyn: [], ...page, h: []});
  layout(p);
  assert.ok(short(p), 'the rest is on the page of the step');
});
test('before a minor scale you have read which major key has the same keys', () => {
  const keys = id => [...new Set(byId(id).ev.flatMap(e => e.n.map(n => n.m % 12)))].sort((a, b) => a - b);
  for (const [minor, major, scale] of [
    ['L9a', 'C', 'C1'],
    ['emNat', 'G', 'G1'],
    ['L12a', 'D', 'D1b'],
  ]) {
    const l = LESSONS.find(l => l.parts.some(p => p.id === minor)),
      said = [...(l.intro || []).map(s => s.say), l.learn].join(' ');
    assert.match(said, new RegExp(`those of ${major} major|the keys of ${major} major`), l.t);
    assert.deepEqual(keys(minor), keys(scale), l.t);
  }
});
test('the soloist leads into a part of a tune as in the song, and is not in your notes', () => {
  const p = byId('susannaRight'),
    parts = sections(p);
  assert.deepEqual(
    parts.map(s => s.solo.ev[0].p),
    [-1, -1, 0], // nothing leads into the chorus
  );
  for (const [k, s] of parts.entries()) assert.ok(s.solo.ev.at(-1).p < (k < 2 ? 15 : 16), s.part);
  assert.ok(p.ev.every(e => e.n.every(n => !left(p, n) && n.m < 72)));
});
test('every tune of the circle of fifths exists', () =>
  Object.values(KEYTUNE)
    .flat()
    .forEach(id => assert.ok(byId(id), id)));
test('something known comes only in the middle of a tune with six parts or more, and never in the garage', () => {
  const has = LESSONS.flatMap(l => allOf(l).filter(p => p.between));
  assert.deepEqual(
    has.map(p => p.id),
    ['bellsBoth', 'L3b', 'L6b', 'saintsEven'],
  );
  for (const p of has) {
    assert.ok(p.parts.length >= 6 && p.between > 0 && p.between < p.parts.length, p.id);
    const l = LESSONS.find(l => allOf(l).includes(p));
    assert.ok(!VENUE[0].ids.includes(l.id) && !p.or, p.id); // with a choice of tune the parts change under it (putIn())
  }
});
test('a turn between two parts that were played elsewhere is over with them, and else the day goes on at it', () => {
  const was = {...save},
    {id} = LESSONS[5],
    at = pd => {
      const parts = [
        ['step', id, 0],
        ['bit', id, 1, 0],
        ['bit', id, 1, 1],
        ['turn', 'cde'],
        ['bit', id, 1, 2],
        ['step', id, 1],
      ];
      Object.assign(save, {pd: {[id]: pd}, day: [run.today(), parts, [1, 1, 1, 0, 0, 0], 3, 100]});
      return dayNow();
    };
  assert.equal(at({0: 1}).k, 3);
  assert.ok(!at({0: 1}).over);
  assert.ok(at({0: 1, 1: 1}).over);
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('a tune that waits for the next day is the second one of its lesson, and the lesson goes by it', () => {
  const waits = LESSONS.filter(l => l.parts.some(p => p.next));
  assert.deepEqual(
    waits.map(l => l.parts.filter(p => p.next).map(p => p.id)),
    [['lightlyRow'], ['longAgo']],
  );
  for (const l of waits) {
    assert.ok(tuneOf(l).next, l.id);
    assert.equal(l.parts.filter(p => !p.kind).length, 2, l.id);
  }
});
test('every lesson ends with its tune, or with layers of a big piece after it, and every gig has tunes that were taught by then', () => {
  for (const l of LESSONS) assert.ok(tuneOf(l) && l.parts.findLast(p => kind(p) !== 'Layer') === tuneOf(l), l.id);
  VENUE.forEach(({name, gig}, v) => {
    const last = VENUE.slice(0, v + 1).flatMap(x => x.ids).length;
    // the bells and the tunes with the soloist are in no lesson (songs.js, duets.js)
    for (const id of gig.filter(id => id !== 'L2b' && !id.startsWith('sg'))) {
      const k = LESSONS.findIndex(l => allOf(l).some(p => p.id === id)); // either tune of a choice
      assert.ok(k >= 0 && k < last, `${name}: ${id}`);
    }
  });
});
test('a gig with a tune of a choice: its rehearsal has all the parts of one you never played', () => {
  const {fin} = save,
    taught = (v, ...ids) => refreshers(v, ids, 'C1').map(({of, all}) => [of?.id, all?.length]);
  save.fin = {odeEven: 1, buns: 1};
  assert.deepEqual(taught(0, 'odeEven', 'bellsEven'), [['bellsEven', 4]], 'the one you did not pick');
  assert.equal(taught(0, 'odeEven', 'buns')[0][0], 'odeEven', 'both known: the first one');
  save.fin = {};
  assert.deepEqual(
    taught(0, 'bellsEven', 'odeEven').map(([id]) => id),
    ['bellsEven', 'odeEven'],
    'none played, as after a dream: both',
  );
  const choices = LESSONS.flatMap(l => l.parts.filter(p => p.or).flatMap(p => [p.id, p.or.id]));
  VENUE.forEach(({name, gig}, v) => {
    for (const id of gig.filter(id => choices.includes(id)))
      assert.ok(
        taught(v, id).some(([x, n]) => x === id && n > 1),
        `${name}: ${id}`,
      );
  });
  save.fin = fin;
});
test('a choice is two tunes, the words before the pick name both or none, and either makes the lesson learned', async () => {
  const {learned} = await import('../js/play/progress.js'),
    {short} = await import('../js/content/pieces.js'),
    {pd, mine, picked} = save,
    choices = LESSONS.filter(l => l.parts.some(p => p.or));
  assert.deepEqual(
    choices.flatMap(l => l.parts.filter(p => p.or).map(p => [l.id, p.id, p.or.id].join(' '))).slice(0, 3),
    ['L2 mary clair', 'L3 odeEven bellsEven', 'L9 maryChords canCan'],
  );
  for (const l of choices) {
    const p = l.parts.at(-1),
      said = [l.learn, l.can, ...(l.intro || []).map(s => s.say), ...l.parts.slice(0, -1).map(x => x.why)].join(' '),
      names = [p, p.or].map(x => said.includes(short(x)));
    assert.ok(p.or.src && !p.or.or, l.id);
    assert.equal(names[0], names[1], `${l.id}: ${said}`);
    save.pd = {[l.id]: {...l.parts.map(() => 1)}};
    for (const x of [p, p.or]) {
      save.mine = {};
      save.picked = {[p.id]: x.id};
      assert.equal(learned(l), false, `${l.id}: ${x.id} is not yours yet`);
      save.mine = {[x.id]: 1};
      assert.equal(learned(l), true, `${l.id}: ${x.id}`);
    }
  }
  Object.assign(save, {pd, mine, picked});
});
test('the other tunes of lessons 2 and 9 ask for no more than the first ones', () => {
  const clair = byId('clair'),
    ends = p => p.ev.at(-1).p + p.ev.at(-1).d;
  assert.deepEqual([...new Set(clair.ev.flatMap(e => e.n.map(n => n.m)))].sort(), [60, 62, 64]);
  assert.deepEqual([...new Set(clair.ev.map(e => e.d))].sort(), [1, 2, 4]);
  assert.equal(ends(clair), 8 * 4);
  // your hand has the two chords of the drill, and the flute has the tune
  const chords = p => [
    ...new Set(
      p.ev
        .map(e =>
          e.n
            .filter(n => left(p, n))
            .map(n => n.m)
            .join(),
        )
        .filter(Boolean),
    ),
  ];
  assert.deepEqual(chords(byId('canCan')), chords(byId('twoChords')));
  assert.equal(ends(byId('canCan')), 16 * 4);
});
every('every step of a lesson exists', LESSONS, l =>
  l.parts.flatMap((p, i) => (p && (p.gen || p.ev?.length) ? [] : [`step ${i + 1} is missing`])),
);

// ---------- stars and passing ----------
test('each star has its limit, and notes and timing pass a gig', () => {
  const won = (N, bad, steady, longs, cuts) => stars(gigScore([{N, bad, steady, longs, cuts}]));
  assert.deepEqual(won(20, 3, 80, 4, 1), [true, true, true], '85% right, 80% steady, 75% held');
  assert.deepEqual(won(100, 16, 79, 100, 26), [false, false, false]);
  assert.equal(won(20, 10, 0, 0, 0)[2], true, 'no long notes, half of the notes right');
  assert.equal(won(100, 51, 0, 0, 0)[2], false);
  assert.equal(won(100, 51, 0, 4, 0)[2], false, 'every long note held, but under half right');
  assert.equal(count([true, false, false]), 1);
  save.star = {};
  earn('gig0', 1);
  assert.equal(gigPassed(0), false);
  earn('gig0', 2);
  assert.deepEqual([gigPassed(0), PASS], [true, 2]);
  save.star = {};
  assert.deepEqual(
    [
      [false, true, true],
      [true, false, true],
      [true, true, false],
    ].map(gigStars),
    [1, 1, 2],
    'notes and timing, and the free star for long notes stands in for neither',
  );
  for (let n = 1; n < 300; n++)
    assert.deepEqual([won(n, n - needed(n), 0)[0], won(n, n - needed(n) + 1, 0)[0]], [true, false], `needed of ${n}`);
  const ev = Array(100);
  assert.deepEqual([well(10, ev), well(11, ev)], [true, false], 'one slip in ten is still playing well');
  for (let n = 1; n < 50; n++)
    assert.deepEqual(
      [won(20, 0, 90, n, n - neededHeld(n))[2], won(20, 0, 90, n, n - neededHeld(n) + 1)[2]],
      [true, false],
      `needed of ${n} long notes`,
    );
});

test('only the lesson about long notes asks for them too', async () => {
  const {enough, lacks} = await import('../js/play/progress.js'),
    {newRound, review, tale, tally, verdict} = await import('../js/play/tale.js'),
    asks = LESSONS.flatMap(l => l.parts.flatMap(p => (p.or ? [p, p.or] : [p]))).filter(p => p.held);
  assert.deepEqual(
    asks.map(p => p.id),
    ['beats', 'mary', 'clair'], // either tune of the lesson
  );
  const mary = byId('mary'),
    buns = byId('buns'),
    short = [true, true, false];
  assert.ok(sections(mary).every(s => s.held) && growing(mary).every(s => s.held), 'and its parts');
  assert.deepEqual([enough(short), enough(short, buns), enough(short, mary)].map(Boolean), [true, true, false]);
  assert.deepEqual(
    [[false, true, false], [true, false, false], short, [true, true, true]].map(w => lacks(w, mary)),
    ['notes', 'time', 'length', ''],
    'the notes first, then the time',
  );
  assert.equal(lacks(short, buns), '');
  const {src} = run;
  run.setSrc('mic');
  assert.equal(lacks(short, mary), '', 'the microphone can not hear a key come up');
  run.setSrc(src);

  const long = mary.ev.map((e, k) => [e, k]).filter(([e]) => e.d > 1).map(([, k]) => k), // prettier-ignore
    N = mary.ev.length,
    told = (cut, bad = []) => {
      const g = {p: mary, ev: mary.ev, n: 1, o: {hand: 'b'}, lead: true, drift: 0, wobble: false, rush: null, rate: 1, r: []}; // prettier-ignore
      Object.assign(g, {bad: new Set(bad), cut: new Set(cut.map(k => '0:' + k)), timing: new Map(), apart: new Map()});
      Object.assign(g, {gone: new Map(), stray: new Map(), rounds: [newRound()]});
      const nums = {N, bad: bad.length, onTime: N, steady: 100, longs: long.length, cuts: cut.length};
      return [review(g, nums, short, false, true), tale(g, nums, {lack: 'length'})];
    };
  assert.equal(long.length, 4);
  const [none, part] = told(long);
  assert.deepEqual(
    [none.head, none.good, none.fix],
    ['0 of 4 long notes held', 'Every note was right.', 'The long ones stopped early: hold them while you count 1, 2.'],
  );
  assert.deepEqual([part.good, part.fix, !!part.well, !!part.weak], [none.good, none.fix, false, false]);
  assert.match(part.head, /: 0 of 4 long notes held$/);
  assert.equal(told(long.slice(0, 2))[0].fix, 'Count 1, 2 before you let go.');
  assert.equal(told(long.slice(-1))[0].fix, 'Count 1, 2, 3, 4 before you let go.', 'only the last one, of four beats');
  assert.match(told(long, [0])[0].fix, /^The long notes stopped early/, 'not "ones", when nothing was said of notes');
  assert.equal(tally({longs: 1, cuts: 1}, 'length'), '0 of 1 long note held');

  const said = more => verdict({name: 'Mary', ok: 2, n: 4, need: 3, what: 'held', fix: 'Count.', good: '', ...more});
  assert.equal(said().how, '2 of 4 long notes held. 3 makes it yours.');
  const last = said({second: true, soon: true});
  assert.deepEqual(
    [last.how, last.then],
    ['2 of 4 long notes held. Played through.', 'Mary comes back tomorrow, for the long notes.'],
  );
});

test('the gig of the studio waits for its lessons and its big piece, until it is passed', () => {
  const v = VENUE.findIndex(x => x.big === 'prelude'),
    {pd, mine, open, from} = save,
    big = () => needs(v).find(n => n.id === 'big'),
    set = VENUE[v].ids.map(id => LESSONS.find(l => l.id === id));
  Object.assign(save, {pd: {}, mine: {}, open: v, from: undefined});
  assert.deepEqual([big().n, big().of, lockOf(v).length], [0, 14, set.length + 1]);
  save.from = set.at(-1).id;
  assert.equal(big().n, 7, 'what the dream skipped is done');
  save.from = undefined;
  for (const l of set) {
    save.pd[l.id] = Object.fromEntries(l.parts.map((_, k) => [k, 1]));
    save.mine[tuneOf(l).id] = 1;
  }
  assert.deepEqual(
    [needs(v).map(n => [n.id, n.done]), big().n],
    [
      [
        ['lessons', true],
        ['big', false],
      ],
      10,
    ],
  );
  assert.ok(locked(v), 'all lessons learned, and not the piece');
  save.open = v + 1;
  assert.ok(!locked(v), 'a gig that was passed never locks again');
  save.open = v;
  for (const {p} of layersAt(v).filter(x => !x.done)) keepLayer(p);
  assert.ok(big().done && !locked(v), 'every layer played');
  delete save.layers;
  save.mine.prelude = 1;
  assert.ok(big().done && !locked(v), 'or it was yours already');
  Object.assign(save, {pd, mine, open, from});
});

test('reading lines go up a step after two good ones in a row, and down after two poor ones', () => {
  save.rs = [2, 0];
  const go = [
    [true, false],
    [false, false], // neither: the count starts again
    [true, false],
    [true, false], // up
    [false, true],
    [true, false],
    [false, true],
    [false, true], // down
  ].map(x => climbed(...x));
  assert.deepEqual(go, [0, 0, 0, 1, 0, 0, 0, -1]);
  save.rs = [0, -1];
  assert.equal(climbed(false, true), 0); // there is nothing below the first step
  save.rs = [STEPS.length - 1, 1];
  assert.equal(climbed(true, false), 0);
  delete save.rs;
});
test('the furthest step of reading and by ear is kept, and an old save starts at the step it is on', () => {
  const was = {ear: save.ear, top: save.top};
  delete save.top;
  save.rs = [4, -1];
  save.ear = [3, -1];
  assert.equal(topStep(), 4);
  climbed(false, true); // both go down
  heardWell(false, true);
  assert.deepEqual([save.rs[0], topStep(), save.ear[0], save.top], [3, 4, 2, {line: 4, ear: 3}]);
  save.rs = [4, 1];
  climbed(true, false);
  assert.equal(topStep(), 5);
  delete save.rs;
  Object.assign(save, was);
});
test('tunes by ear start after lesson 3 with three notes, and a good one goes no further than the lessons', async () => {
  const {earMost, kindOpen, readMost} = await import('../js/play/progress.js'),
    was = {pd: save.pd, from: save.from, ear: save.ear, top: save.top};
  Object.assign(save, {pd: {}, from: undefined, ear: [0, 0], top: undefined});
  const play = id => LESSONS.forEach(l => l.parts.forEach((p, k) => p.id === id && ((save.pd[l.id] ||= {})[k] = 1)));
  assert.deepEqual([earMost(), readMost()], [-1, -1], 'nothing in the first two lessons');
  play('L1a');
  assert.deepEqual([earMost(), readMost()], [0, 1]);
  assert.equal(EARS[0].leap, 1);
  assert.ok(
    EARS[0].bars.every(b => b.split(' ').every(x => ['1', '2'].includes(x))),
    'one and two beats',
  );
  assert.ok(!kindOpen('ear'), 'the songbook waits for the lesson with a round');
  for (let i = 0; i < 4; i++) assert.equal(heardWell(true, false, earMost()), 0);
  assert.equal(save.ear[0], 0, 'it stays at that step');
  play('walkC');
  assert.deepEqual([earMost(), kindOpen('ear')], [2, true]);
  for (let i = 0; i < 8; i++) heardWell(true, false, earMost());
  assert.equal(save.ear[0], 2);
  assert.deepEqual([heardWell(false, true, 2), heardWell(false, true, 2)], [0, -1], 'and it can go down');
  play('L18a');
  assert.equal(earMost(), 9);
  Object.assign(save, was);
});
test('a line of the songbook for one hand has notes for that hand only, and is something to read', () => {
  for (const step of STEPS.keys()) {
    save.rs = [step, 0];
    for (const l of LINES) {
      const p = l.gen();
      assert.equal(kind(p), 'Read', l.id);
      if (l.id === 'lnreal') continue;
      const lh = l.id.endsWith('l');
      assert.ok(
        p.ev.every(e => e.n.every(n => !!n.lh === lh)),
        `${l.t}, step ${step}`,
      );
    }
  }
  delete save.rs;
  for (const r of READ) assert.equal(kind(drill(r)), 'Read', r.id);
});
test('the end of a day says in a short line what brings each member, and the last dot of several has its own', () => {
  for (const {name, dots, asks, last, how} of MEMBERS) {
    assert.ok(asks && [asks, last || ''].every(x => x.length < 60), name);
    assert.equal(!!last, dots > 1, name);
    assert.ok(how && how.length < 60, name); // the same on your profile
  }
});
test('everybody in the band has a name of their own', () => {
  const names = MEMBERS.map(m => m.called);
  assert.ok(names.every(Boolean), names.join());
  assert.equal(new Set(names).size, MEMBERS.length, names.join());
});
test('the soloist gets a dot for each hand position read well, not for each line', () => {
  const dots = () => dotsOf(MEMBERS.findIndex(m => m.flag === 'lines'));
  // as at the end of a run: every line is read, and a good one counts for its position
  const read = pos => {
    readLine({});
    if (pos !== undefined) readWell(pos);
    return dots();
  };
  assert.deepEqual([read(), read(0), read(), read(0), read(1), read(2)], [0, 1, 1, 1, 2, 3]);
  delete save.lines;
  delete save.unseen;
});
test('the warm-up reads no sharp or flat before its scale was played in a lesson', () => {
  const was = {pd: save.pd, from: save.from, rp: save.rp, rs: save.rs, unseen: save.unseen};
  Object.assign(save, {pd: {}, from: undefined, rp: 3, rs: [STEPS.length - 1, 0]});
  const play = id => LESSONS.forEach(l => l.parts.forEach((p, k) => p.id === id && ((save.pd[l.id] ||= {})[k] = 1)));
  assert.equal(readAt(), 0, 'whatever the dream said');
  save.unseen = undefined;
  for (let i = 0; i < 2 * UNSEEN.length + 2; i++) {
    const p = rl(readAt()).gen();
    readLine(p);
    assert.ok(!p.ev.some(e => e.n.some(n => /[#b]/.test(n.s))), p.real?.id || 'a made-up line');
  }
  assert.equal(readOn(), 0, 'and a good line has to wait');
  play('F1');
  assert.equal(readAt(), 0, 'G major comes first');
  play('G1');
  assert.equal(readAt(), 2);
  Object.assign(save, {pd: {}, rp: 0, from: LESSONS.find(l => l.parts.some(p => p.id === 'L10a')).id});
  assert.deepEqual([readOn(), readOn(), readOn(), readOn()], [1, 2, 3, 0], 'the dream skipped those lessons');
  Object.assign(save, was);
});
test('the letters go as your level goes up, and never tell you what a reading line asks', () => {
  const {open} = save,
    at = v => {
      save.open = v;
      save.from = VENUE[v].ids[0];
      return [lettersFor(byId('L1b')), lettersFor(READ[0])];
    };
  assert.equal(LESSONS.indexOf(levelNow()), 0, 'you begin at the first level');
  assert.deepEqual([0, 1, 2, 5].map(at), [
    ['on', 'after'],
    ['after', 'after'],
    ['off', 'off'],
    ['off', 'off'],
  ]);
  const hands = [0, 1, 2, 3, 4, 5].map(v => (at(v), handFor()));
  assert.deepEqual(hands, ['all', 'all', 'watch', 'watch', 'none', 'none'], 'and so does the hand');
  save.open = open;
  save.from = undefined;
});
test('who goes on from a lower lesson gets every lesson up to the newest place, and then the road is as before', () => {
  const was = {...save},
    until = LESSONS.findIndex(l => l.id === VENUE[4].ids[0]),
    done = l => {
      save.pd[l.id] = Object.fromEntries(l.parts.map((_, k) => [k, 1]));
      save.mine[tuneOf(l).id] = 1;
    };
  Object.assign(save, {
    ...{open: 4, from: 'L1', low: 'L1', day: undefined, passed: {}, through: {}, last: {}, back: {}, lacks: {}},
    ...{pd: {}, mine: {}, star: {gig0: 3}},
  });
  assert.equal(
    daySays(() => []).line,
    `Lesson 1: ${LESSONS[0].nick}. On your way back to the send-off.`,
    'no count of lessons',
  );
  save.pd.L3 = {0: 1};
  assert.equal(behind(), undefined, 'a lesson half done on the way comes once, as next');
  assert.equal(nextUp(1).l.id, VENUE[1].ids[0], 'the road of a place has its own lesson');
  assert.equal(nextUp(4).l.id, VENUE[4].ids[0]);
  for (const l of LESSONS.slice(0, until)) {
    assert.deepEqual([nextUp().l.id, levelNow().id, careerAt()], [l.id, l.id, nextUp().v]);
    assert.equal(firstLeft(LESSONS[0], LESSONS[until]), l, 'the test names the lesson that Career then opens');
    assert.ok(VENUE[careerAt()].ids.includes(l.id));
    assert.ok(!locked(careerAt()), 'its gig stays open');
    done(l);
  }
  assert.equal(firstLeft(LESSONS[0], LESSONS[until]), LESSONS[until], 'all is learned: nothing to go back to');
  assert.equal(nextUp(0).id, 'gig', 'a place that is done again shows its gig');
  const now = [nextUp(), levelNow(), careerAt()];
  assert.equal(now[0].l.id, VENUE[4].ids[0]);
  save.low = '';
  assert.deepEqual([nextUp(), levelNow(), careerAt()], now);
  assert.deepEqual([save.open, save.star], [4, {gig0: 3}]);
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('each step of reading and by ear has a name of its own, as the result says it', () => {
  for (const list of [STEPS, EARS]) {
    const names = list.map(s => s.name);
    assert.ok(names.every(Boolean));
    assert.equal(new Set(names).size, names.length);
  }
});
test('the real tunes of an old save move out of the hand positions', async () => {
  const old = {lines: {0: 1, real: true, ids: ['a', 'b']}, unseen: {real: false, ids: ['b', 'c']}, flag: {lines: 1}};
  const {getItem} = localStorage;
  localStorage.getItem = () => JSON.stringify(old);
  const moved = (await import('../js/state.js?old')).save; // it reads the save when it is loaded
  localStorage.getItem = getItem;
  assert.deepEqual(moved.lines, {0: 1});
  assert.deepEqual(moved.unseen, {real: false, ids: ['b', 'c', 'a']});
  assert.equal(moved.flag.lines, 1);
});
test('a real tune comes every other time, each of them once, and fits its bars and its step', () => {
  save.rs = [STEPS.length - 1, 0];
  const met = [];
  for (let i = 0; i < 2 * UNSEEN.length + 2; i++) {
    const p = rl(3).gen();
    readLine(p);
    if (p.real) met.push(p.real.id);
    if (i === 1) assert.ok(!p.real);
  }
  assert.deepEqual(met.sort(), UNSEEN.map(u => u.id).sort());
  save.unseen = undefined;
  save.rs = [0, 0];
  assert.ok(!rl(3).gen().real); // a beginner has only made-up lines
  save.rs = undefined;
  for (const u of UNSEEN) {
    const {ev, bar, h, hb} = realTune(u),
      end = ev.at(-1).p + ev.at(-1).d;
    assert.equal(h.length, Math.ceil(end / (hb || bar)), `${u.id}: its chords`);
    assert.ok(Math.abs((end + (u.pick || 0)) % bar) < 1e-6, `${u.id}: its bars`);
  }
});
test('a reading line on one key stays on it, and the others move', () =>
  STEPS.forEach((s, k) => {
    const keys = new Set(line(POS[1], false, k).ev.map(e => e.n[0].m));
    assert.equal(keys.size === 1, !!s.tap, `step ${k}`);
  }));

test('the later steps pass the tune on, move the hand, and use both hands', () =>
  POS.forEach(pos => {
    const at = k =>
        line(pos, false, k).ev.map(e => ({p: e.p, right: e.n.filter(n => !n.lh), left: e.n.filter(n => n.lh)})),
      k = STEPS.findIndex(s => s.pass);
    for (const e of at(k)) assert.ok(e.p < 8 ? e.right.length && !e.left.length : e.left.length && !e.right.length);
    const steps = at(k + 1).map(e => e.right[0].step - pos[1]);
    assert.ok(steps[0] === 0 && steps.at(-1) === 7, 'it starts low and ends an octave up');
    for (const j of [k + 2, k + 3]) {
      const ev = at(j);
      assert.equal(ev.filter(e => e.left.length).length, j === k + 2 ? 4 : 8);
      for (const e of ev) assert.ok(e.right.length === 1 && !e.left.length === e.p % 4 > 0);
    }
  }));

test('a tune to play back stays under one hand, ends on a note of the chord and fits its step', () => {
  for (const [k, {bars, leap}] of EARS.entries())
    for (let q = 0; q < 200; q++) {
      const p = earTune(q % 4, k),
        d = p.ev.map(e => e.n[0].step - POS[q % 4][1]),
        all = p.ev.reduce((a, e) => a + e.d, 0);
      assert.ok(Math.min(...d) >= 0 && Math.max(...d) <= 4 && [0, 2, 4].includes(d.at(-1)), d.join());
      assert.ok(
        d.every((x, i) => !i || (x !== d[i - 1] && Math.abs(x - d[i - 1]) <= leap)),
        d.join(),
      );
      assert.ok(all === p.h.length * 4 && bars.includes(p.ev.map(e => String(e.d).replace('0.', '.')).join(' ')));
    }
});
test('a tune by ear with the sound of its lesson: a long note between two beats, or the blues keys', () => {
  const scale = byId('L23a').ev.map(e => e.n[0].id),
    blues = FLAVOURS.blues.keys.split(' ');
  assert.ok(
    blues.every(s => scale.includes(s)),
    'spelled as in the scale',
  );
  for (const [k, {bars, leap}] of EARS.entries())
    for (const [flavour, own] of Object.entries(FLAVOURS))
      for (let q = 0; q < 200; q++) {
        const p = earTune(0, k, flavour),
          d = p.ev.map(e => (own.keys ? blues.indexOf(e.n[0].id) : e.n[0].step - POS[0][1])),
          beats = p.ev.map(e => String(e.d).replace('0.', '.')).join(' '),
          most = own.bars ? Math.max(2, leap) : leap,
          ends = own.keys ? [0, 4] : [0, 2, 4];
        assert.ok(Math.min(...d) >= 0 && Math.max(...d) <= 4, `${flavour}: ${d}`);
        assert.ok(ends.includes(d[0]) && ends.includes(d.at(-1)), `${flavour}: ${d}`);
        assert.ok(d.every((x, i) => !i || (x !== d[i - 1] && Math.abs(x - d[i - 1]) <= most)), `${flavour}: ${d}`); // prettier-ignore
        assert.ok(
          p.ev.every((e, i) => e.fingers[e.n[0].m] === d[i] + 1),
          flavour,
        );
        assert.equal(p.ev.reduce((a, e) => a + e.d, 0), p.h.length * 4, flavour); // prettier-ignore
        assert.ok((own.bars || bars).includes(beats), beats);
        if (own.bars) assert.ok(p.ev.some(e => e.d >= 1 && e.p % 1 === 0.5) && (k > 1 || d.length === 4), beats);
        if (own.chord)
          assert.ok(
            p.h.every(h => h === own.chord),
            flavour,
          );
      }
});
test('the rounds by ear of the lessons on notes between the beats and on the blues scale have their sound', () => {
  const flavourIn = id => {
    const p = LESSONS.flatMap(l => (l.parts.some(x => (x.id || x) === id) ? l.parts : [])).find(x => x.kind === 'Ear');
    return p.gen().flavour;
  };
  assert.deepEqual(['offBeat', 'L23a', 'L22d'].map(flavourIn), ['offbeat', 'blues', 'offbeat']);
});

test('no tune comes twice in a round by ear, and the last is a real one', () => {
  const tuneOf = p => p.ev.map(e => `${e.n[0].m}:${e.d}`).join(' ');
  for (const step of EARS.keys())
    for (let q = 0; q < 200; q++) {
      const had = [],
        round = [1, 2, 3].map(() => newTune(q % 4, had, step));
      round.push(realStart(realNow(step), q % 4));
      assert.equal(new Set(round.map(tuneOf)).size, 4, `step ${step}: ${round.map(tuneOf).join(', ')}`);
      for (const [flavour, {keys}] of Object.entries(FLAVOURS)) {
        const met = [],
          own = Array.from({length: keys ? 4 : 3}, () => newTune(0, met, step, flavour)); // with its own keys no real one comes
        assert.equal(new Set(own.map(tuneOf)).size, own.length, `${flavour}, step ${step}`);
      }
    }
});
test('the start of a real tune stays under one hand, and is that of its tune in the game', async () => {
  const {keyNote} = await import('../js/music.js');
  assert.equal(new Set(REAL.map(x => x.t)).size, REAL.length);
  for (const x of REAL) {
    const from = byId(x.src),
      right = from.ev.flatMap(e => e.n.filter(n => !left(from, n)).map(n => n.m)),
      tonic = x.src === 'L8c' ? 65 : 60; // in F, the others in C
    assert.ok(EARS[x.step], x.t);
    assert.equal(from.t.split(',')[0], x.t);
    for (const i of POS.keys()) {
      const p = realStart(x, i),
        d = p.ev.map(e => e.n[0].step - POS[i][1]),
        m = p.ev.map(e => e.n[0].m),
        low = keyNote(POS[i][1], p.k).m; // the key under the thumb, which Ode to Joy does not reach
      assert.ok(Math.min(...d) >= 0 && Math.max(...d) <= 4, x.t);
      assert.equal(p.ev.reduce((a, e) => a + e.d, 0), p.h.length * 4, `${x.t}: its bars`); // prettier-ignore
      assert.deepEqual(m.map(k => k - low), right.slice(0, m.length).map(k => k - tonic), x.t); // prettier-ignore
    }
  }
});
test('of the real tunes for your step the one you had longest ago comes', () => {
  const {real} = save;
  save.real = undefined;
  const met = [1, 2, 3].map(() => {
    const x = realNow(1);
    realCame(x);
    return x.t;
  });
  assert.deepEqual(met.sort(), REAL.filter(x => x.step <= 1).map(x => x.t).sort()); // prettier-ignore
  save.real = Object.fromEntries(REAL.map((x, k) => [x.t, `2026-01-0${9 - k}`]));
  assert.equal(realNow(0), REAL[0]);
  assert.equal(realNow(EARS.length - 1), REAL.at(-1));
  save.real = real;
});

test('the band thins out after two weak bars, and a clean bar brings somebody back', async () => {
  const {barOver} = await import('../js/play/react.js'),
    {heard} = await import('../js/play/touch.js'),
    p = byId('bellsEven'),
    bar = (b, share = 1) => {
      const all = p.ev.flatMap((e, i) => (barNo(p, e.p) === b ? [i] : []));
      return all.slice(0, Math.ceil(all.length * share));
    },
    go = (n, slips, bars) => {
      setG({p, ev: p.ev, o: {song: true}, n, rests: 0, clean: 0, weak: 0, err: slips, turn: ''});
      const seen = bars.map(b => (barOver(b), heard()));
      seen.push(run.g.clean);
      setG(null);
      return seen;
    },
    bad = [0, 1, 2, 3].flatMap(b => bar(b));
  assert.deepEqual(go(3, bad, [0, 1, 4]), [3, 2, 3, 1]);
  assert.deepEqual(go(3, bad, [0, 1, 2, 3, 0, 1, 4, 5]), [3, 2, 2, 1, 1, 1, 2, 3, 2], 'the drummer stays');
  assert.deepEqual(go(1, bad, [0, 1, 2, 3]), [1, 1, 1, 1, 0], 'also when nobody else is there');
  assert.deepEqual(go(3, bad, [0, 99, 1, 99]), [3, 3, 2, 2, 0], 'a bar without notes of yours changes nothing');
  assert.deepEqual(
    go(3, [...bar(0), ...bar(2, 0.25), ...bar(4)], [0, 2, 4]),
    [3, 3, 3, 0],
    'one slip in four is not weak',
  );
});

test('the job of a booking: its words, the two bars without the band, and when it is done', async () => {
  const {gapOf, inGap, jobDone, jobOf} = await import('../js/play/jobs.js'),
    {heard} = await import('../js/play/touch.js');
  for (const place of Object.keys(JOBS)) {
    assert.ok(BOOKED[place] && BOOKINGS.some(p => p.places.includes(place)), place);
    assert.ok(JOBS[place].asks && JOBS[place].did, place);
  }
  for (const p of BOOKINGS.filter(p => p.places.includes('mall'))) {
    const a = gapOf(p),
      last = barNo(p, p.ev.at(-1).p);
    assert.ok(a >= Math.floor((last + 1) / 2) && a + 2 <= last, `${p.id}: ${a} of ${last}`);
  }
  const p = byId('bk2'),
    gap = gapOf(p),
    there = p.ev.flatMap((e, i) => (barNo(p, e.p) >= gap && barNo(p, e.p) <= gap + 2 ? [i] : [])),
    run = {p, ev: p.ev, gap, bad: new Set(), timing: new Map()},
    gapDone = (bad, late) =>
      jobDone(JOBS.mall, {...run, bad: new Set(bad), timing: new Map(late.map(i => [`0:${i}`, 'late']))}, {});
  assert.deepEqual([-1, 0, 1, 2].map(k => inGap(run, gap + k)), [false, true, true, false]); // prettier-ignore
  assert.ok(gapDone([0, 1], [2]), 'slips in other bars do not count');
  assert.ok(!gapDone(there.slice(0, Math.floor(there.length / 4) + 1), []), 'more than a quarter wrong');
  assert.ok(!gapDone([], there.slice(0, Math.floor(there.length / 4) + 1)), 'or late');
  assert.ok(!jobDone(JOBS.mall, run, {silent: true}), 'not when nothing was played');
  setG({p, n: 3, rests: 0, out: true, turn: ''});
  assert.equal(heard(), 0);
  setG(null);
  // soft is next to how hard you usually play
  const was = save.touch,
    keys = v => [v - 2, v, v + 2].map(v => ({v})),
    softDone = all => jobDone(JOBS.lobby, {keys: all, r: all}, {});
  delete save.touch;
  assert.equal(jobOf('lobby'), null, 'not known yet how hard you play');
  save.touch = 80;
  assert.equal(jobOf('lobby'), JOBS.lobby);
  assert.equal(jobOf('party'), JOBS.party);
  assert.ok(softDone(keys(60)));
  assert.ok(!softDone(keys(75)));
  assert.ok(!softDone([{v: 60}, {v: 60}]), 'a keyboard that strikes every key alike');
  was === undefined ? delete save.touch : (save.touch = was);
});

test('the wedding: every tune for it has a note to hold, never as long as the time before', async () => {
  const {inStay, jobDone, stayIn, stayOf, staying} = await import('../js/play/jobs.js'),
    {lasts, straight, swung} = await import('../js/music.js'),
    all = BOOKINGS.filter(p => p.places.includes('wedding'));
  assert.ok(all.length);
  for (const p of all) {
    const k = stayOf(p),
      e = p.ev[k];
    assert.ok(e && k < p.ev.length - 1, `${p.id}: ${k}`);
    assert.ok(p.stay === undefined ? lasts(e) >= 2 : e.p === p.stay, `${p.id}: beat ${e.p}`);
    let was = 0;
    for (let i = 0; i < 20; i++) {
      const q = staying(p),
        [[at, more, over]] = q.holds,
        next = p.ev[k + 1].p;
      assert.ok([2, 3, 4].includes(more) && more !== was, `${p.id}: ${was}, then ${more}`);
      was = more;
      assert.equal(at, e.p);
      assert.ok(at + over <= next + 1e-6, `${p.id}: it goes on before your next note, or with it`);
      assert.ok(Math.abs(swung(q, next) - swung(p, next) - more) < 1e-6, 'all after it is later by that');
      for (const x of [at, at + over / 2, at + over, next]) assert.ok(Math.abs(straight(q, swung(q, x)) - x) < 1e-6);
    }
    assert.ok(!p.holds, 'the tune itself stays as it is');
  }
  const p = staying(byId('bk1')),
    stay = stayIn(p),
    run = {p, ev: p.ev, stay: {...stay, held: true}, bad: new Set(), timing: new Map()},
    done = x => !!jobDone(JOBS.wedding, {...run, ...x}, {});
  assert.deepEqual([-0.5, 0, 0.5, 1].map(x => inStay({stay}, stay.at + x)), [false, true, true, false]); // prettier-ignore
  assert.ok(stay.keys.length);
  assert.ok(done({}));
  assert.ok(!done({stay}), 'let go before the band went on');
  assert.ok(!done({bad: new Set([stay.k + 1])}), 'the next note was wrong');
  assert.ok(!done({timing: new Map([[`0:${stay.k + 1}`, 'early']])}), 'or too early');
});

test('the party: the job is done with the notes star of the second time', async () => {
  const {jobDone} = await import('../js/play/jobs.js'),
    numbers = bad => ({N: 20, bad, steady: 0, longs: 0, cuts: 0}),
    done = (k, bad) => {
      setSeq({k});
      const ok = jobDone(JOBS.party, {}, numbers(bad));
      setSeq(null);
      return ok;
    };
  assert.deepEqual([done(0, 0), done(1, 0), done(1, 10)], [false, true, false]);
});

test('a tune is touched well when it is over the left hand, and loud and soft as printed', () => {
  const p = byId('L15b'),
    signs = v => {
      setG({p, keys: [], press: 0, covered: false});
      p.ev.forEach((e, k) =>
        e.n.forEach(n => {
          run.g.press = v(n, asked(p.dyn, e.p));
          struck({...e, k}, n.m);
        }),
      );
      const seen = [touched(run.g).map(s => s[2]), run.g.covered];
      setG(null);
      return seen;
    };
  assert.equal(asked(p.dyn, 0), 1);
  assert.equal(asked(p.dyn, 1.75), 2);
  assert.equal(asked(p.dyn, 25), 4);
  assert.deepEqual(
    signs((n, want) => (left(p, n) ? 40 : 60) + 10 * want),
    [[true, true], false],
  );
  assert.deepEqual(
    signs((n, want) => (left(p, n) ? 90 : 60) - want),
    [[false, false], true],
  );
  assert.deepEqual(
    signs(() => 80),
    [[], false],
  );
});

test('after the tunes on touch and on loud and soft, one line says what was heard', () => {
  const yankee = byId('yankee'),
    haydn = byId('surprise'),
    {save, setSrc} = run,
    source = run.src,
    flag = save.flag.soft,
    // held: for a note with a dot, one under an arc, and one where the left hand plays too
    touch = (dot, arc, both = 1, more = {}) => {
      const {ev} = yankee,
        r = ev.slice(1).map((e, i) => {
          const held = ev[i].n.some(n => left(yankee, n)) ? both : ev[i].p < 16 ? dot : arc;
          return {p: e.p, held, ...more};
        });
      return touchSays({p: yankee, ev, r});
    },
    chord = (rest, last) => {
      const end = haydn.ev.at(-1).p,
        keys = haydn.ev.flatMap((e, k) => e.n.map(() => ({at: e.p, v: (e.p === end ? last : rest) + (rest && k % 3)})));
      return touchSays({p: haydn, ev: haydn.ev, keys});
    };
  delete save.flag.soft;
  setSrc('midi');
  assert.deepEqual(touch(0.4, 0.95), {ok: true, words: 'Your dots were short, your arcs were smooth.'});
  assert.match(touch(0.9, 0.95).words, /^The notes were right\. The dots were as long as the rest\./);
  assert.equal(touch(0.9, 0.95).ok, false);
  assert.match(touch(0.4, 0.5).words, /^Your dots were short\. Under the arc there were gaps/);
  assert.equal(touch(0.4, 0.95, 0.1).ok, true, 'a note with the left hand says nothing');
  assert.equal(touch(0.4, 0.95, 1, {guess: true}), null, 'nothing was measured');
  assert.equal(chord(50, 90).words, 'Your surprise was much louder than the rest. They jumped.');
  assert.match(chord(50, 52).words, /The surprise was as soft as the rest/);
  assert.equal(chord(50, 52).ok, false);
  assert.equal(touchSays({p: byId('L15b'), ev: [], r: [], keys: []}), null, 'another tune');

  // where it can't be told, that is said once
  const flat = () => touchSays({p: haydn, ev: haydn.ev, keys: haydn.ev.map(e => ({at: e.p, v: 80}))});
  assert.deepEqual(flat(), {words: "I can't hear loud and soft from this piano. Listen for it yourself."});
  assert.equal(flat(), null);
  delete save.flag.soft;
  setSrc('screen');
  assert.equal(touch(0.4, 0.95).ok, true, 'the keys on the screen can be held');
  assert.match(chord(50, 90).words, /^I can't hear loud and soft/);
  delete save.flag.soft;
  setSrc('mic');
  assert.deepEqual(touch(0.4, 0.95), {words: "I can't hear touch by microphone. Listen for it yourself."});
  assert.equal(chord(50, 90), null, 'once for both');
  setSrc(source);
  if (flag === undefined) delete save.flag.soft;
  else save.flag.soft = flag;
});

test('the tape of a lesson tune has each note once, also when the band went back, and its first run is kept', async t => {
  const {keepFirst, record, rewound, taped} = await import('../js/play/recorder.js'),
    {firsts} = save,
    p = byId('mary'),
    g = {p, per: 0.5, t0: 10, from: 0, lead: true, n: 1, o: {lead: true, hand: 'b'}},
    play = (...beats) => beats.forEach(x => record(60 + x, g.t0 + x * g.per, 80));
  t.mock.timers.enable({apis: ['Date'], now: Date.parse('2026-01-15T12:00')});
  delete save.firsts;
  setG(g);
  play(0, 1, 2, 3, 4, 5);
  record(64, g.t0 + 3.9 * g.per, 80); // a little early, for the beat that comes again
  // the band counts in again and goes on from beat 4, slower
  Object.assign(g, {t0: 30, from: 4, per: 0.625});
  rewound(4);
  record(70, g.t0 + 2 * g.per, 80); // tried in the count-in
  play(4, 5, 6);
  assert.ok(taped(g));
  assert.ok(!taped(), 'it is no take of the studio');
  keepFirst(p.id, 62);
  const {t: notes, ...rest} = save.firsts.mary;
  assert.deepEqual(rest, {d: '2026-01-15', r: 62, per: 0.625, n: 1});
  assert.deepEqual(
    notes.filter((_, i) => i % 4 === 0),
    [60, 61, 62, 63, 64, 65, 66],
  );
  assert.deepEqual(
    notes.filter((_, i) => i % 4 === 1),
    [0, 63, 125, 188, 250, 313, 375],
    'all of it at the speed it ended with',
  );
  assert.ok(notes.every(Number.isInteger));
  // one hand alone, a part, a gig: none of them goes on it
  for (const other of [
    {o: {lead: true, hand: 'r'}},
    {o: {lead: true, hand: 'b', slip: true}},
    {o: {lead: false, hand: 'b'}},
    {p: {...p, part: 'Part 1'}},
    {p: byId('restHalf')},
    {p: byId('star')}, // in no lesson
  ]) {
    const no = {...g, ...other};
    setG(no);
    record(60, no.t0 + 5, 80);
    assert.ok(!taped(no));
  }
  // the tune on the way to the one the lesson is for
  const way = {...g, p: byId('bellsBoth')};
  setG(way);
  record(60, way.t0 + 5, 80);
  assert.ok(taped(way));
  const gig = {...g};
  setG(gig);
  setSeq({});
  record(60, gig.t0 + 5, 80);
  assert.ok(!taped(gig));
  setSeq(null);
  setG(null);
  save.firsts = firsts;
});
test('how long ago the first time was, in words', async t => {
  const {ago} = await import('../js/play/recorder.js');
  t.mock.timers.enable({apis: ['Date'], now: Date.parse('2026-01-15T12:00')});
  for (const [day, words] of [
    ['2026-01-07', '1 week ago'],
    ['2025-12-25', '3 weeks ago'],
    ['2025-11-10', '2 months ago'],
    ['2024-12-01', '1 year ago'],
  ])
    assert.equal(ago(day), words);
});
test('when the browser is full, the first runs make room for the rest of the save', () => {
  const {setItem} = localStorage,
    {firsts} = save;
  save.firsts = {mary: {d: '2026-01-02', r: 62, per: 0.7, n: 1, t: [60, 0, 50, 80]}};
  localStorage.setItem = (k, v) => {
    if (v.includes('"firsts"')) throw new Error('full');
    setItem(k, v);
  };
  run.store();
  localStorage.setItem = setItem;
  const kept = JSON.parse(localStorage.getItem(run.SAVED));
  assert.ok(kept.list && !kept.firsts);
  assert.equal(save.firsts, undefined);
  if (firsts) save.firsts = firsts;
});

test('a sign that was not won is something to fix', async () => {
  const {review} = await import('../js/play/tale.js'),
    p = byId('L15b'),
    {ev} = p,
    told = v => {
      const g = {p, ev, o: {hand: 'b'}, lead: true, drift: 0, wobble: false, rush: null, rate: 1, r: []};
      Object.assign(g, {bad: new Set(), cut: new Set(), timing: new Map(), apart: new Map()});
      Object.assign(g, {gone: new Map(), stray: new Map(), keys: [], press: 0, covered: false});
      setG(g);
      ev.forEach((e, k) =>
        e.n.forEach(n => {
          g.press = v(n, asked(p.dyn, e.p));
          struck({...e, k}, n.m);
        }),
      );
      setG(null);
      return review(g, {N: ev.length, bad: 0, steady: 95}, [true, true, true]).fix;
    };
  assert.equal(
    told((n, want) => (left(p, n) ? 40 : 60) + 10 * want),
    'Nothing to fix.',
  );
  assert.equal(
    told((n, want) => (left(p, n) ? 90 : 60) + 10 * want),
    'The tune was under the left hand. Left hand softer.',
  );
  assert.equal(
    told((n, want) => (left(p, n) ? 40 : 60) - want),
    'Loud and soft were alike. Make them further apart.',
  );
  assert.equal(
    told(() => 80),
    'Nothing to fix.',
    'a piano that strikes every key alike',
  );
});

every('every bar adds up', [...ALL, ...lines], p => {
  const beats = round(p.ev.reduce((a, e) => a + e.d, 0) - p.pick),
    over = round(beats % p.bar),
    out = [];
  if (p.pick < 0 || p.pick >= p.bar) out.push(`a pickup of ${p.pick} in bars of ${p.bar}`);
  // the last bar is full, or leaves out the beats of the pickup
  if (over && over !== round(p.bar - p.pick)) out.push(`the last bar has ${over} beats of ${p.bar}`);
  p.ev.forEach((e, i) => {
    if (!(e.d > 0)) out.push(`note ${i + 1} lasts ${e.d}`);
    const bar = p.bar * (Math.floor(round(e.p) / p.bar) + 1);
    for (const n of e.n) {
      const stops = round(e.p + (n.len ?? e.d));
      if (stops > beats) out.push(`note ${i + 1} (${n.id}) sounds on after the end`);
      if (stops > bar && !TIED.includes(p.id))
        out.push(`note ${i + 1} (${n.id}) runs over the bar line at beat ${bar}`);
    }
  });
  return out;
});
// A piece written hand by hand: each hand, with its rests, is as long as the whole, and starts something at every bar line it is not tied over.
every(
  'both hands of a piece fill every bar',
  ALL.filter(p => p.left && p.right),
  p => {
    const last = p.ev.at(-1),
      end = round(last.p + last.d);
    return [p.left, p.right].flatMap((txt, k) => {
      let at = -p.pick;
      const starts = new Set();
      for (const t of txt.trim().split(/\s+/)) {
        starts.add(round(at));
        at += +(t.split(':')[1] ?? p.def ?? 1);
      }
      const out = round(at) === end ? [] : [`the ${k ? 'right' : 'left'} hand stops at beat ${round(at)} of ${end}`];
      if (!TIED.includes(p.id))
        for (let b = 0; b < end; b += p.bar)
          if (!starts.has(b)) out.push(`the ${k ? 'right' : 'left'} hand starts nothing at the bar line of beat ${b}`);
      return out;
    });
  },
);
// Draw every piece and count what is on the page: in every bar, the notes and rests of each staff and voice follow each other without a hole.
for (const [width, height] of [
  [808, 216],
  [390, 469],
  [1325, 340],
])
  every(`the page prints every bar in full at ${width} wide`, [...ALL, ...lines, ...READ.map(drill)], p => {
    const {svg, grand, events, drawn, SH} = sheet(p, {width, height}),
      last = p.ev.at(-1),
      end = last.p + last.d,
      out = /NaN|undefined|Infinity/.test(svg) ? ['a number is missing in the drawing'] : [];
    for (let bar = Math.floor(-p.pick / p.bar); bar * p.bar < end - 0.001; bar++)
      for (const staff of grand ? [0, 1] : [0]) {
        const own = drawn.filter(s => s.bar === bar && s.staff === staff);
        if (!own.length && !(grand && p.jam?.bars.includes(bar) && !staff))
          out.push(`bar ${bar + 1}, staff ${staff}: empty`);
        for (const voice of new Set(own.map(s => s.voice))) {
          let at = round(Math.max(-p.pick, bar * p.bar));
          for (const s of own.filter(s => s.voice === voice).sort((a, b) => a.t - b.t)) {
            if (round(s.t) !== at) out.push(`bar ${bar + 1}, staff ${staff}: a hole or an overlap at beat ${at}`);
            at = round(s.t + s.len);
          }
          if (at !== round(Math.min(end, (bar + 1) * p.bar)))
            out.push(`bar ${bar + 1}, staff ${staff}: stops at beat ${at}`);
        }
      }
    p.ev.forEach((e, i) => {
      // the pieces of a tied note add up to its length
      const now = drawn.filter(s => s.i === i).reduce((a, s) => a + s.len * s.heads, 0),
        want = e.n.reduce((a, n) => a + (n.len ?? e.d), 0),
        at = events[i];
      if (round(now) !== round(want)) out.push(`note ${i + 1} is printed ${round(now)} beats long, not ${round(want)}`);
      if (!at || !(at.top >= 0 && at.bottom <= SH && at.x > 0 && at.x < width))
        out.push(`note ${i + 1} is off the page`);
    });
    return out;
  });
test('the letters stand under the staff of their notes', () => {
  const p = byId('L14b'),
    lettersOf = hand => {
      const {svg, rows, events} = sheet(p, {width: 1100, height: 480, many: true, hand}),
        out = [[], []];
      for (const [, i, g] of svg.matchAll(/<g class="ev" data-i="(\d+)">(.*?)(?=<g class="ev"|<g class="sys"|$)/gs))
        for (const [, y, name] of g.matchAll(/<text class="name" x="[^"]+" y="([^"]+)"[^>]*>([^<]+)</g))
          out[+(+y > rows[events[i].system].staves[1])].push(name);
      return out;
    },
    want = [false, true].map(lh => p.ev.flatMap(e => e.n.filter(n => !!n.lh === lh).map(n => n.s)));
  assert.deepEqual(lettersOf('b'), want);
  assert.deepEqual(lettersOf('r'), [want[0], []]);
  assert.deepEqual(lettersOf('l'), [[], want[1]]);
});
// The bit a lesson starts with (hear.js): short, on the piano, and its notes fit on the page it is read from.
every('every lesson has a short bit to hear, copy and read', LESSONS, l => {
  const {p, hand} = bit(l),
    out = [],
    all = p.ev.reduce((a, e) => a + e.d, 0);
  if (p.ev.length > 6 || (p.ev.length === 1 && p.ev[0].n.length < 2)) out.push(`${p.ev.length} notes`);
  if ((all * 60) / p.bpm > 8) out.push('it lasts more than 8 seconds');
  if (p.ev.some(e => e.n.some(n => !(n.m >= 36 && n.m <= 96)))) out.push('a key that a small piano does not have');
  for (const [width, height] of [
    [682, 224],
    [362, 240],
    [580, 296],
  ]) {
    const {svg, events, SH, n} = sheet(p, {width, height, full: true});
    if (/NaN|undefined|Infinity/.test(svg)) out.push(`a number is missing in the drawing at ${width} wide`);
    if (n > 1) out.push(`it takes ${n} lines at ${width} wide`);
    if (events.some(e => !(e.top >= 0 && e.bottom <= SH && e.x > 0 && e.x < width)))
      out.push(`a note is off the page at ${width} wide`);
  }
  for (const f of Object.values(hand?.keys || {})) if (![1, 2, 3, 4, 5].includes(f)) out.push(`finger ${f}`);
  return out;
});
// A sign is no use when it is explained and then not printed: the bit has the dots and arcs of its notes, and no others.
every('the bit of a lesson has the dots and arcs that stand over its notes in the piece', LESSONS, l => {
  const {p} = bit(l),
    own = l.hear?.part === undefined ? l.parts.find(o => o.ev) : l.parts[l.hear.part],
    keys = e => e?.n.map(n => n.m).join(),
    from = l.hear?.from ?? own.ev.findIndex((_, i) => p.ev.every((e, j) => keys(own.ev[i + j]) === keys(e))),
    list = own.ev.slice(from, from + p.ev.length),
    within = (signs, ...ev) => !!signs?.some(([a, b]) => ev.every(e => e.p >= a - 0.01 && e.p <= b + 0.01)),
    dots = (o, ev) => ev.map(e => o.short === true || within(o.short, e)).join(),
    right = (o, ev) => ev.filter(e => e.n.some(n => !left(o, n))),
    // is each note of the right hand under one arc with the next?
    arcs = (o, ev) => right(o, ev).map((e, i, all) => !!all[i + 1] && within(o.phr, e, all[i + 1])).join(); // prettier-ignore
  return [
    dots(p, p.ev) !== dots(own, list) && `dots: ${dots(p, p.ev)}`,
    arcs(p, p.ev) !== arcs(own, list) && `arcs: ${arcs(p, p.ev)}`,
    p.phr?.some(([a, b]) => ![a, b].every(t => p.ev.some(e => Math.abs(e.p - t) < 0.01))) && 'an arc ends at no note',
  ].filter(Boolean);
});
test('the lesson on touch has two notes with dots to read, and two under an arc', () => {
  const {p} = bit(LESSONS.find(l => l.parts.some(o => o.id === 'touch')));
  assert.deepEqual([p.ev.length, p.short, p.phr], [4, [[0, 0.5]], [[1, 1.5]]]); // prettier-ignore
  assert.equal(sheet(p, {width: 362, height: 240, full: true}).svg.match(/class="short"/g)?.length, 2);
});
// A line or a drill has the whole screen: no more than two lines of music when it is 4 bars long, whatever the shape of the screen.
for (const [width, height] of [
  [676, 336],
  [390, 658],
  [1100, 660],
])
  every(`a reading line fills a screen ${width} wide with two lines`, lines, p => {
    const {svg, n, events, SH} = sheet(p, {width, height, full: true}),
      out = /NaN|undefined|Infinity/.test(svg) ? ['a number is missing in the drawing'] : [];
    if (n > 2 && p.h.length < 5) out.push(`${n} lines`); // eight bars may turn the page
    if (events.some(e => !(e.top >= 0 && e.bottom <= SH && e.x > 0 && e.x < width))) out.push('a note is off the page');
    return out;
  });
every('every note is on the piano and under the hand', [...ALL, ...lines], p => {
  const out = [];
  p.ev.forEach((e, i) => {
    const keys = e.n.map(n => n.m);
    if (keys.some(m => !(m >= 21 && m <= 108))) out.push(`note ${i + 1} is not on the piano`);
    if (new Set(keys).size !== keys.length) out.push(`note ${i + 1} has the same key twice`);
    if (keys.at(-1) !== Math.max(...keys)) out.push(`note ${i + 1}: the tune is not the last note`);
    for (const l of [true, false]) {
      const hand = e.n.filter(n => left(p, n) === l).map(n => n.m);
      if (hand.length && Math.max(...hand) - Math.min(...hand) > 16) out.push(`note ${i + 1} is wider than a tenth`);
    }
  });
  return out;
});
every('the chords cover every bar', [...ALL, ...lines], p => {
  const last = p.ev.at(-1),
    need = Math.ceil(round((last.p + last.d) / (p.hb || p.bar)));
  const out = p.h.filter(c => !/^[A-G][#b]?(m|7|maj7|sus4)?(\/[A-G][#b]?)?$/.test(c)).map(c => `no chord ${c}`);
  return p.h.length === need ? out : [...out, `${p.h.length} chords for ${need} places`];
});
every('fingers are 1 to 5, one for each note', [...ALL, ...lines], p => {
  const out =
    p.f && p.f.replace(/\s/g, '').length !== p.ev.length
      ? [`${p.f.replace(/\s/g, '').length} fingers for ${p.ev.length} notes`]
      : [];
  const right = p.ev.filter(e => e.n.some(n => !left(p, n))).length;
  if (p.rf && p.rf.replace(/\s/g, '').length !== right)
    out.push(`fingers for the right hand do not match its ${right} notes`);
  const all = [...p.ev.map(e => e.f), ...Object.values(p.hand?.keys || {})].filter(f => f !== undefined);
  return [...out, ...all.filter(f => ![1, 2, 3, 4, 5].includes(f)).map(f => `finger ${f}`)];
});
every('every chord can be played by the band', [...ALL, ...lines], p =>
  p.h.filter(c => {
    const {mid, top, bass} = chordOf(c);
    return ![mid, top, bass].flat().every(Number.isFinite);
  }),
);
every('call and solo bars are in the tune, and the last bar is yours', ALL, p => {
  const last = barNo(p, p.ev.at(-1).p),
    bars = [...(p.calls || []), ...(p.jam?.bars || [])];
  const out = bars.filter(b => !(b >= 0 && b < last)).map(b => `bar ${b + 1}`);
  if (new Set(bars).size !== bars.length) out.push('a bar is named twice');
  if (p.jam && !/^[A-G][#b]?( [A-G][#b]?)*$/.test(p.jam.notes)) out.push(`solo notes ${p.jam.notes}`);
  return out;
});
// The animation a lesson starts with (shows.js). The header there says what each of these is.
const IN_SHOW =
  'right left inner bpm bar big q def pick k keyAt lclef rclef sym h hb dyn phr short pedal swing rightHand leftHand say marks';
every(
  'the animation of a lesson is short, can be read in time, and its marks point at something',
  Object.entries(SHOWS).map(([id, show]) => ({id, t: 'its animation', show})),
  ({id, show}) => {
    const wrong = [],
      ask = (ok, what) => ok || wrong.push(what),
      of = LESSONS.filter(l => l.parts.some(p => p.id === id));
    ask(of.length === 1, `${of.length} lessons have this piece, and it must be one`);
    ask(!of[0] || of[0].parts.filter(p => SHOWS[p.id]).length === 1, 'its lesson has two animations');
    for (const key in show) ask(IN_SHOW.split(' ').includes(key), `what is ${key}?`);
    ask(show.right || show.left, 'it has no notes');
    if (wrong.length) return wrong;
    const {p, say, marks, notes, hands, when, secs, end} = ready(show),
      on = b => notes.filter(n => Math.abs(n.from - b) < 1e-6);
    ask(secs >= 6 && secs <= 12, `it takes ${secs.toFixed(1)} seconds, and may take 6 to 12`);
    ask(
      notes.every(n => n.m >= 28 && n.m <= 96),
      'a note is far off the middle of the piano',
    );
    for (const {hand, steps, fingers} of hands)
      ask(
        !fingers ||
          (fingers.length === steps.length &&
            fingers.every((f, i) => f.length === steps[i].length && f.every(x => x >= 1 && x <= 5))),
        `the fingers of the ${hand} hand do not fit its ${steps.length} notes and chords`,
      );
    ask(say?.length >= 1 && say.length <= 3 && say[0][0] === 0, 'it needs one to three captions, the first at beat 0');
    say?.forEach(([b, words], i) => {
      const stands = (say[i + 1] ? when(say[i + 1][0]) : secs) - (i ? when(b) : 0),
        needs = 0.5 + words.length / 17;
      ask(stands >= needs, `"${words}" stands ${stands.toFixed(1)} seconds and needs ${needs.toFixed(1)}`);
      ask(words.length <= 60, `"${words}" is too long for one line`);
    });
    ask(marks.length, 'nothing is marked');
    ask(marks.filter(m => m.show === 'beats').length <= 3, 'more than three rows of beats');
    for (const m of marks) {
      const name = `${m.show} at ${m.at}`,
        isKey = x => Number.isInteger(x) && x >= 21 && x <= 108;
      ask(MARKS.includes(m.show), `there is no mark ${m.show}`);
      ask(m.at >= p.ev[0].p && m.at < end && (m.till === undefined || m.till > m.at), `${name}: not in the music`);
      if (m.show === 'arrow') ask(isKey(m.from) && isKey(m.to) && m.from !== m.to, `${name}: from and to are keys`);
      if (m.show === 'keys') ask(m.keys?.length && m.keys.every(isKey), `${name}: which keys?`);
      if (m.show === 'chord')
        ask(on(m.at).filter(n => !m.hand || n.left === (m.hand === 'left')).length > 1, `${name}: no chord there`);
      if (m.show === 'ring') ask(!!on(m.at).length === (m.sign !== 'r1'), `${name}: no note there, or no rest`);
      if (m.show === 'ring' && m.sign)
        ask(['s', 'b', 'n', 'r1', 'bass', 'treble'].includes(m.sign), `${name}: which sign?`);
      if (m.show === 'group' || m.show === 'beats') ask(m.to > m.at && m.to <= end, `${name}: to which beat?`);
      if (m.show === 'group')
        ask(
          notes.some(n => n.from >= m.at && n.from < m.to),
          `${name}: no notes in it`,
        );
    }
    ask(
      !show.sym || !marks.some(m => m.show === 'group' && m.word),
      'the word of a group stands on the names of the chords',
    );
    for (const width of [330, 580]) sheet(p, {width, height: 200}); // it can be drawn
    return wrong;
  },
);
test('every venue has its picture, and every picture the game asks for is there', () => {
  assert.equal(new Set(VENUE.map((_, v) => placeFile(v))).size, VENUE.length);
  const wide = [1, 2, 8];
  for (const v of [DREAM, ...VENUE.keys()])
    for (const w of wide)
      for (const how of [
        {},
        {quiet: true},
        {crowd: true},
        ...(v === DREAM || v === HALL ? [{crowd: true, clap: true}] : []),
      ])
        for (const [, file] of scene(v, w, 4, how).matchAll(/href="([^"]*)"/g))
          assert.ok(fs.existsSync(new URL('../' + file, import.meta.url)), file);
});
test('a piano from the shop is a grand in the hall, and the dream keeps its own', () => {
  const piano = v => scene(v, 2, 0).match(/band\/(you-[^"]*piano[^"]*)\.webp/)[1];
  for (const {id} of SHELVES[0].items.filter(x => !x.prize)) {
    save.look = {piano: id};
    assert.equal(piano(0), `you-piano-${id}`);
    assert.equal(piano(HALL), `you-hall-piano-${id}`);
    assert.equal(piano(DREAM), 'you-gala-piano');
    assert.ok(fs.existsSync(new URL(`../art/band/you-hall-piano-${id}.webp`, import.meta.url)), id);
  }
  delete save.look;
  assert.equal(piano(HALL), 'you-hall-piano');
});
test('the piano and the coat of the dream are won at the concert hall, never bought, and go with you everywhere', () => {
  const [piano, clothes] = SHELVES,
    prizes = [piano, clothes].map(s => s.items.find(x => x.prize)),
    was = save.star;
  save.coins = 9999;
  save.star = {};
  assert.deepEqual(
    prizes.map(x => [owns(x.id), buy(piano, x)]),
    Array(2).fill([false, false]),
  );
  assert.equal(save.coins, 9999);
  save.star = {['gig' + HALL]: 2};
  assert.ok(prizes.every(x => owns(x.id)));
  wearPrizes();
  for (const v of [...VENUE.keys(), 'party']) {
    const files = [...scene(v, 2, 4).matchAll(/data-part="([^"]*)" href="([^"]*)"/g)];
    for (const [, part, file] of files) {
      assert.ok(fs.existsSync(new URL('../' + file, import.meta.url)), file);
      if (part.startsWith('you-')) assert.match(file, /you-gala-/, `${v}: ${part}`);
    }
    assert.ok(
      files.some(x => x[2].includes('bass-body-night')),
      'the band in evening clothes',
    );
  }
  save.star = was;
  save.coins = 0;
  delete save.look;
});
test('no file imports itself, not even by way of others', () => {
  // what lies higher up is called through `to` in js/state.js
  const root = new URL('../js/', import.meta.url),
    seen = new Map(), // false while its own imports are looked at
    walk = (file, way) => {
      assert.notEqual(seen.get(file.href), false, [...way, file.href.slice(root.href.length)].join(' > '));
      if (seen.has(file.href)) return;
      seen.set(file.href, false);
      for (const [, path] of fs
        .readFileSync(file, 'utf8')
        .matchAll(/^(?:import |(?:import|export|\}) ?.*from )'(\.[^']+)';$/gm))
        walk(new URL(path, file), [...way, file.href.slice(root.href.length)]);
      seen.set(file.href, true);
    };
  walk(new URL('main.js', root), []);
  assert.ok(seen.size > 80, `${seen.size} files`);
});
test('the lessons are those that js/renumber.js leads to', () => {
  // Saved progress goes by the place of a lesson and of its steps. When this fails, add a change at the end of CHANGES that says where they went, with this sum.
  // Only if every old lesson and step kept its place, as with a step added at the end of a lesson, is the new sum in the last change enough.
  assert.equal(LEADS, sumOf(LESSONS.map(l => l.parts.map(p => p.id || p.kind))));
});
test('the big piece comes back by itself only when it is yours, and any other tune as always', () => {
  const {back, mine} = save;
  save.back = {prelude: ['2026-01-02', 0], minuet: ['2026-01-01', 0]}; // the newest comes first
  save.mine = {};
  assert.equal(dueBack().id, 'minuet');
  assert.deepEqual(['prelude', 'minuet'].map(mayComeBack), [false, true]);
  save.mine = {prelude: 1};
  assert.equal(dueBack().id, 'prelude');
  assert.equal(mayComeBack('prelude'), true);
  Object.assign(save, {back, mine});
});
test('a scale, or any piece that goes round, never comes back by itself and keeps no tune from it', () => {
  const {back} = save;
  save.back = {C1: ['2026-01-03', 0], gone: ['2026-01-03', 0], minuet: ['2026-01-02', 0]};
  assert.equal(dueBack().id, 'minuet');
  save.back = {C1: ['2025-12-01', 0]};
  assert.equal(dueBack(), undefined);
  const round = LESSONS.flatMap(allOf).filter(p => p.loop);
  assert.ok(round.some(p => p.id === 'C1'));
  assert.deepEqual(
    round.filter(p => mayComeBack(p.id)).map(p => p.id),
    [],
  );
  save.back = back;
});
test('a new tune comes back after a day, a week and a month, and then no more', t => {
  const {back, mine, fin, held} = save,
    p = tuneOf(LESSONS[0]),
    on = day => t.mock.timers.setTime(Date.parse(day + 'T12:00')),
    how = () => dueBack()?.how;
  t.mock.timers.enable({apis: ['Date']});
  Object.assign(save, {back: {}, mine: {[p.id]: 1}, fin: {}, held: undefined}); // as in an old save
  on('2026-01-01');
  keepComing(p, true, true);
  let times = 0;
  assert.equal(how(), undefined);
  for (const [early, day, word] of [
    ['2026-01-01', '2026-01-02', 'new'],
    ['2026-01-08', '2026-01-09', 'week'],
    ['2026-02-07', '2026-02-08', 'month'],
  ]) {
    on(early);
    assert.equal(how(), undefined, `${early}: too early`);
    assert.equal(dueBack(day).how, word);
    on(day);
    assert.equal(how(), word);
    assert.equal(heldOf(p), times);
    assert.equal(heldNow(p), ++times, 'the run of the return has what it is about to earn');
    assert.equal(keepComing(p, true), 'held');
    assert.equal(save.held[p.id], times);
    save.fin[p.id] = 1;
  }
  assert.deepEqual(save.back, {});
  assert.equal(dueBack('2027-01-01'), undefined);
  // when it does not go well after the month, it begins again the day after, and is still yours
  save.back = {[p.id]: ['2026-01-09', 2]};
  assert.equal(keepComing(p, false), 'again');
  assert.deepEqual(save.back[p.id], ['2026-02-08', 0]);
  assert.equal(save.mine[p.id], 1);
  assert.equal(save.held[p.id], 3, 'and its arrangement stays');
  on('2026-02-09');
  assert.equal(heldNow(p), 3);
  keepComing(p, true);
  assert.equal(save.held[p.id], 3, 'a first return does not take any of it away');
  Object.assign(save, {back, mine, fin, held});
});
test('the first half of a tune is a step of its lesson, with the notes of the whole one, and it never comes back', async () => {
  const {SONGBOOK} = await import('../js/content/pieces.js'),
    halves = LESSONS.flatMap(l => l.parts).filter(p => p.half),
    {back, fin, missed} = save;
  assert.deepEqual(
    halves.map(p => p.id),
    ['restHalf'],
  );
  for (const p of halves) {
    const {parts} = LESSONS.find(l => l.parts.includes(p)),
      next = parts[parts.indexOf(p) + 1],
      played = q => q.ev.map(e => [e.p, e.f, e.n.map(n => n.m)]);
    assert.deepEqual(played(p), played(next).slice(0, p.ev.length), p.id);
    assert.ok(!SONGBOOK.some(x => x.id === p.id) && SONGBOOK.some(x => x.id === next.id), p.id);
    Object.assign(save, {back: {}, fin: {}});
    for (const ok of [true, false]) assert.equal(keepComing(p, ok), '');
    assert.deepEqual([save.back, mayComeBack(p.id)], [{}, false]);
    keepComing(next, true);
    assert.ok(save.back[next.id], 'the whole one does');
  }
  Object.assign(save, {back, fin, missed});
});
test('of the tunes that are due a missed one comes first, then the newest, then the week and the month', () => {
  const {back, mine, through, last, day} = save,
    order = () => duesBack('2026-03-01').map(x => `${x.id} ${x.missed ? 'missed' : x.how}`);
  Object.assign(save, {
    mine: {mary: 1, buns: 1, L3b: 1, maryLeft: 1, minuet: 1, elise: 1},
    through: {},
    last: {mary: '2026-02-28'},
    day: undefined,
    back: {
      prelude: ['2026-01-01', 0], // the big piece, which is not yours
      minuet: ['2026-01-02', 2],
      elise: ['2026-01-01', 2],
      L3b: ['2026-02-20', 1],
      maryLeft: ['2026-02-10', 1],
      star: ['2026-02-20', 0],
      buns: ['2026-02-26', 0],
      mary: ['2026-02-28', 0],
      odeEven: ['2026-02-27', 0],
      L4b: ['2026-03-01', 0], // new today
    },
  });
  assert.deepEqual(order(), [
    'odeEven missed',
    'mary new',
    'buns days',
    'star week',
    'maryLeft week',
    'L3b week',
    'elise month',
    'minuet month',
  ]);
  assert.equal(dueBack('2026-03-01').id, 'odeEven');
  Object.assign(save, {back, mine, through, last, day});
});
test('a fuller version of a tune ends the returns of the one before it, and another hand does not', () => {
  const {back, mine, fin} = save,
    day = run.today(),
    left = (was, now) => {
      Object.assign(save, {
        back: {[was]: ['2026-01-01', 1], star: ['2026-01-01', 1]},
        mine: {[was]: 1, [now]: 1},
        fin: {},
      });
      keepComing(byId(now), true, true);
      assert.deepEqual(save.back[now], [day, 0]);
      assert.ok(save.back.star, 'another tune stays');
      assert.equal(save.mine[was], 1, 'it stays yours');
      return was in save.back;
    };
  assert.equal(left('odeEven', 'L3b'), false, 'both hands have the right hand in them');
  assert.equal(left('L3b', 'odeEven'), true, 'the right hand alone does not have the left');
  assert.equal(left('mary', 'maryLeft'), true);
  assert.equal(left('maryLeft', 'mary'), true);
  Object.assign(save, {back: {odeEven: ['2026-01-01', 1]}, mine: {odeEven: 1, L3b: 1}});
  keepComing(byId('L3b'), true);
  assert.ok(save.back.odeEven, 'only the run that makes it yours does it');
  Object.assign(save, {back, mine, fin});
  assert.equal(fullName(byId('maryLeft')), 'Mary Had a Little Lamb, left hand');
  assert.equal(fullName(byId('star')), 'Twinkle Twinkle Little Star');
});
test('the days on which a tune was missed are counted until it is yours', t => {
  const {back, mine, fin, through, missed} = save,
    p = tuneOf(LESSONS[0]),
    miss = day => {
      t.mock.timers.setTime(Date.parse(day + 'T12:00'));
      keepComing(p, false);
      save.fin[p.id] = 1;
      return save.missed[p.id];
    };
  t.mock.timers.enable({apis: ['Date']});
  Object.assign(save, {back: {}, mine: {}, fin: {}, through: {}});
  delete save.missed; // as in an old save
  assert.equal(stuckFor(p.id), 0);
  assert.deepEqual(miss('2026-01-01'), ['2026-01-01', 1]);
  assert.deepEqual(miss('2026-01-01'), ['2026-01-01', 1], 'twice on one day');
  assert.equal(stuckFor(p.id), 0);
  assert.deepEqual(miss('2026-01-02'), ['2026-01-02', 2]);
  assert.equal(stuckFor(p.id), 2);
  assert.deepEqual(miss('2026-01-05'), ['2026-01-05', 3]);
  save.mine[p.id] = 1;
  keepComing(p, true, true);
  assert.deepEqual(save.missed, {});
  Object.assign(save, {back, mine, fin, through, missed});
});
test('after more than one missed tune the day has one of them, and then something else', () => {
  const was = {...save},
    tunes = LESSONS.slice(0, 4).map(l => tuneOf(l).id),
    // lessons 1 to n were played, and the tunes of the lessons in missed are due again
    at = (n, ...missed) =>
      Object.assign(save, {
        ...{open: 0, from: undefined, day: undefined, passed: {}, through: {}, last: {}, lacks: {}},
        pd: Object.fromEntries(LESSONS.slice(0, n).map(l => [l.id, Object.fromEntries(l.parts.map((_, k) => [k, 1]))])),
        mine: Object.fromEntries(tunes.slice(0, n).flatMap((id, i) => (missed.includes(i + 1) ? [] : [[id, 1]]))),
        back: Object.fromEntries(missed.map(i => [tunes[i - 1], ['2026-01-01', 0]])),
      }),
    next = had => LESSONS.indexOf(lessonNow(had)) + 1;
  at(2, 1, 2);
  assert.equal(next(tunes[0]), 3, 'a new lesson');
  assert.equal(next(), 1, 'the road itself has them in order');
  assert.equal(
    daySays(() => [
      ['back', tunes[0], 'missed'],
      ['bit', LESSONS[2].id, 1, 0],
    ]).line,
    'First Mary Had a Little Lamb again, then lesson 3: Five keys. 4 lessons left before your garage gig.',
  );
  assert.equal(oneMore(), 'One more lesson');
  save.back = {[tunes[0]]: ['2026-01-01', 0]};
  assert.equal(next(tunes[0]), 2, 'a missed tune that would not come back by itself');
  at(4, 3, 4);
  assert.equal(next(tunes[2]), 4, 'the other of the last two');
  assert.equal(oneMore(), 'Another try');
  save.last = {[tunes[2]]: run.today()};
  assert.equal(next(tunes[3]), 4, 'not the one that was tried today');
  at(4, 1);
  assert.equal(next(tunes[0]), 1, 'the only one left');
  assert.equal(
    daySays(() => [['back', tunes[0], 'missed']]).line,
    'Mary Had a Little Lamb again. 1 lesson left before your garage gig.',
  );
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('two tunes wait for tomorrow, and only the one it begins with is promised', () => {
  const {back, mine, through} = save,
    [mary, , ode] = LESSONS.map(l => tuneOf(l).id),
    day = run.today(),
    promised = () => [mary, ode].filter(comesTomorrow);
  Object.assign(save, {back: {[mary]: [day, 0], [ode]: [day, 0]}, mine: {[mary]: 1, [ode]: 1}, through: {}});
  assert.deepEqual(promised(), [mary], 'the first in the queue');
  save.mine = {[mary]: 1};
  assert.deepEqual(promised(), [ode], 'a missed tune goes before it');
  save.back = {[mary]: [day, 1]};
  assert.deepEqual(promised(), [], 'a week to go');
  Object.assign(save, {back, mine, through});
});
test('the sign of a day that is over names an open gig first, and else one tune and how far the gig is', () => {
  const was = {...save},
    day = run.today(),
    ode = tuneOf(LESSONS[2]).id,
    // lessons 1 to n are learned, and the day is done
    line = (n, more) => {
      Object.assign(save, {
        ...{open: 0, from: undefined, passed: {}, through: {}, last: {}, lacks: {}, star: {}},
        pd: Object.fromEntries(LESSONS.slice(0, n).map(l => [l.id, Object.fromEntries(l.parts.map((_, k) => [k, 1]))])),
        mine: Object.fromEntries(LESSONS.slice(0, n).map(l => [tuneOf(l).id, 1])),
        back: {[ode]: [day, 0]},
        day: [day, [['back', ode, 'new']], [1], 1],
        ...more,
      });
      const {done, line} = daySays(() => []);
      assert.equal(done, true);
      return line;
    };
  assert.equal(line(3), 'Tomorrow Ode to Joy comes back. 1 lesson left before your garage gig.');
  assert.equal(line(4), 'Tomorrow: your garage gig. You are ready for it. Ode to Joy is the warm-up.');
  assert.equal(line(4, {back: {}}), 'Tomorrow: your garage gig. You are ready for it.');
  assert.equal(line(4, {lacks: {0: 'time'}}), 'Tomorrow: your garage gig, once more. Ode to Joy is the warm-up.');
  assert.equal(
    line(2, {back: {[tuneOf(LESSONS[0]).id]: [day, 0]}}),
    'Tomorrow Mary Had a Little Lamb comes back.',
    'no room for how far the gig is',
  );
  // with what you said of when. An old save has none, and reads as above
  assert.equal(line(3, {when: 'work'}), 'Tomorrow Ode to Joy comes back. After work, as you said.');
  assert.equal(
    line(4, {when: 'bed', back: {}}),
    'Tomorrow: your garage gig. You are ready for it. Before bed, as you said.',
  );
  assert.equal(line(3, {when: 'none'}), 'Tomorrow Ode to Joy comes back. 1 lesson left before your garage gig.');
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('when you will play next: asked from the second day on, twice at most, and anew after a reunion', () => {
  const was = {...save},
    day = run.today(),
    ago = n => new Date(Date.parse(day) - n * 864e5).toISOString().slice(0, 10),
    asks = more => {
      Object.assign(save, {
        day: undefined,
        last: {mary: ago(1), buns: day},
        firsts: undefined,
        hist: {},
        when: undefined,
        asked: undefined,
        ...more,
      });
      return askWhen();
    };
  assert.equal(asks({last: {mary: day}}), false, 'not on the first day');
  assert.equal(
    asks({last: {mary: day}, firsts: {mary: {d: day}}, hist: {C1: [[day, 80]]}}),
    false,
    'nor with its runs',
  );
  assert.equal(asks({last: {mary: day}, firsts: {mary: {d: ago(1)}}}), true, 'all tunes of yesterday once more');
  assert.equal(asks({last: {mary: day}, hist: {C1: [[ago(1), 80]]}}), true, 'the same, with a scale');
  assert.equal(whenYouPlay(), '');
  assert.equal(asks(), true);
  assert.deepEqual(save.asked, [day, 1]);
  assert.equal(askWhen(), true, 'the same page again');
  assert.deepEqual(save.asked, [day, 1], 'counts once a day');
  assert.equal(whenYouPlay(), '', 'still open');
  assert.equal(asks({asked: [ago(1), 1]}), true, 'once more the next day');
  assert.equal(asks({asked: [ago(1), 2]}), false, 'and then no more');
  assert.equal(whenYouPlay(), 'You play at any time');
  assert.equal(asks({when: 'work', asked: [ago(1), 1]}), false, 'an answer ends it');
  assert.equal(whenYouPlay(), 'You play after work');
  turnWhen();
  assert.equal(whenYouPlay(), 'You play before bed');
  turnWhen();
  turnWhen();
  assert.equal(save.when, 'morning', 'round again');
  assert.equal(asks({last: {mary: ago(9), buns: day}, when: 'work', asked: [ago(20), 2]}), true, 'after a reunion');
  assert.equal(save.when, undefined);
  keepWhen('bed');
  assert.equal(askWhen(), false);
  assert.equal(save.when, 'bed', 'the new answer stays on that day');
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('the loop, the blues and the Canon have the names of their chords, and no exercise is called real music', () => {
  for (const id of ['L23c', 'L25a', 'L25b', 'L26a', 'L26b', 'L26c', 'L27a', 'L27b']) assert.ok(byId(id).sym, id);
  const at = id => LESSONS.find(l => l.parts.some(p => p.id === id)),
    loop = at('L26c');
  assert.match(loop.can, /a tune over it/);
  assert.match(at('L25b').can, /twelve-bar blues/);
  loop.parts.filter(p => p.ev).forEach(p => assert.doesNotMatch(ofStep(loop, p).why || '', /real music/, p.id));
  // the page of a tune leaves out its why after a part of it, so a part says it too
  assert.ok(byId('L25b').parts.some(([, , , , cue]) => /twelve bars/.test(cue)));
  assert.ok(byId('L26b').parts.some(([, , , , cue]) => /Am is A minor/.test(cue)));
});
test('after the finale the sign asks for no concert, and the page says only what the save shows', () => {
  const was = {...save},
    hall = {
      ...{
        open: HALL + 1,
        from: undefined,
        low: undefined,
        day: undefined,
        passed: {},
        through: {},
        last: {},
        lacks: {},
      },
      pd: Object.fromEntries(LESSONS.map(l => [l.id, Object.fromEntries(l.parts.map((_, k) => [k, 1]))])),
      mine: Object.fromEntries(LESSONS.map(l => [tuneOf(l).id, 1])),
      ...{back: {}, song: {h: ['C', 'Am', 'F', 'G'], tune: [[0, 4, 64]]}, star: {['gig' + HALL]: 3}},
    },
    sign = fin => {
      Object.assign(save, hall, {fin: {'own-hall': 1, ...fin}});
      return daySays(() => []).line;
    };
  assert.equal(sign({}), 'Your last concert.', 'the finale is still to come');
  assert.equal(sign({finale: 1}), 'More of the Prelude in E minor: bars 13 to 16.');
  save.layers = Object.fromEntries(MORE.flatMap(x => x.layers).map(p => [p.id, 1]));
  assert.match(sign({finale: 1}), /^A new tune: .+\.$/);
  assert.equal(nextUp(0).id, 'gig', 'a place that is done shows its gig');
  save.beyond = 1;
  assert.equal(sign({finale: 1}), 'Your own music.');
  assert.equal(oneMore(), 'One more');
  delete save.beyond;
  Object.assign(save, {lines: {0: 1}});
  assert.equal(youCan(8), 'You play both hands in 8 keys, read new music, play with a band, and wrote a song.');
  Object.assign(save, {lines: undefined, song: undefined});
  assert.equal(youCan(3), 'You play both hands and play with a band.');
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('after the finale a tune, your own music, a solo and a key take turns, also when all of them are done', () => {
  const was = {...save},
    kinds = () => [0, 1, 2, 3, 4, 5, 6, 7].map(beyondAt),
    hall = {
      ...{
        open: HALL + 1,
        from: undefined,
        low: undefined,
        day: undefined,
        passed: {},
        through: {},
        last: {},
        lacks: {},
      },
      ...{back: {}, best: {}, keys: {}, song: undefined, star: {['gig' + HALL]: 3}},
      pd: Object.fromEntries(LESSONS.map(l => [l.id, Object.fromEntries(l.parts.map((_, k) => [k, 1]))])),
      mine: Object.fromEntries(LESSONS.map(l => [tuneOf(l).id, 1])),
      fin: {finale: 1, ...Object.fromEntries(LESSONS.map(l => [tuneOf(l).id, 1]))},
    },
    turns = all =>
      assert.deepEqual(
        all.map(x => x.kind),
        ['tune', 'own', 'solo', 'key', 'tune', 'own', 'solo', 'key'],
      );
  Object.assign(save, hall);
  const layers = save.layers;
  save.layers = undefined;
  assert.deepEqual(beyondAt(0), {kind: 'tune', id: 'chop13left'}, 'a piece that was cut short goes on first');
  save.layers = Object.fromEntries(MORE.flatMap(x => x.layers).map(p => [p.id, 1]));
  const first = kinds();
  turns(first);
  assert.equal(first[0].id, newSongs().find(p => !['own', 'riff'].includes(p.id)).id, 'the first of the new songs');
  assert.deepEqual([first[2].id, first[6].id, first[3].id], ['L23c', 'L25b', 'C1']);
  assert.equal(beyondSays(3), 'A new key: C major');
  save.keys = {C: {level: 1, day: '2026-01-01'}};
  assert.equal(beyondAt(3).id, 'G1', 'the next one on the wheel');
  // C was played steadily somewhere else, but the day has kept it
  const day = [
    ['back', 'L23c', 'week'],
    ['beyond', 3, 'C1'],
  ];
  Object.assign(save, {beyond: 3, day: [run.today(), day, [1, 0], 1, 60]});
  assert.match(daySays(() => []).line, /^A new key: C major\./, 'the sign says what the day has');
  Object.assign(save, {beyond: undefined, day: undefined});
  save.back = {L23c: ['2026-01-01', 0]};
  assert.equal(beyondAt(2).id, 'L25b', 'no tune twice in a day');
  // everything played, and every key steady
  Object.assign(save, {
    back: {},
    fin: Object.fromEntries(ALL.map(p => [p.id, 1])),
    keys: Object.fromEntries(SC1.map(p => [p.of, {level: 5, day: '2026-01-01'}])),
  });
  newSongs().forEach(p => (save.fin[p.id] = 1)); // your own song has an id of its own
  assert.deepEqual(newSongs(), []);
  const again = kinds();
  turns(again);
  again.forEach(({kind, id}) => assert.ok(kind === 'own' ? !id : byId(id).ev.length, kind));
  again.forEach((_, n) => assert.ok(beyondSays(n)));
  assert.match(beyondSays(0), /^A tune again: /);
  save.last = {[again[0].id]: run.today()};
  assert.notEqual(beyondAt(0).id, again[0].id, 'not one that was played today');
  save.layers = layers;
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('the sign says how close a gig was that was not enough, and which bars come first', () => {
  const was = {...save},
    again = {0: {id: 'odeEven', ok: 61, n: 72, need: 62}},
    // the lessons of the garage are learned, and its gig is next
    line = more => {
      Object.assign(save, {
        ...{open: 0, from: undefined, day: undefined, passed: {}, through: {}, last: {}, star: {}, back: {}},
        ...{lacks: {0: 'notes'}, again, mode: {odeEven: {slips: [3, 4]}}},
        pd: Object.fromEntries(LESSONS.slice(0, 4).map(l => [l.id, Object.fromEntries(l.parts.map((_, k) => [k, 1]))])),
        mine: Object.fromEntries(LESSONS.slice(0, 4).map(l => [tuneOf(l).id, 1])),
        ...more,
      });
      return daySays(() => []).line;
    },
    close = 'Your garage gig. 61 of 72 notes right last time, and 62 is enough.';
  assert.equal(line(), `${close} First bars 3 to 5 of Ode to Joy.`);
  assert.equal(line({mode: {}}), close, 'no bars left to fix');
  assert.equal(line({last: {odeEven: run.today()}}), close, 'played today');
  assert.equal(line({back: {odeEven: ['2026-01-01', 0]}}), close, 'it comes back today by itself');
  assert.equal(
    line({lacks: {0: 'time'}, again: {0: {id: '', ok: 57, n: 72, need: 58}}}),
    'Your garage gig. 57 of 72 notes in time last time, and 58 is enough.',
  );
  assert.equal(line({again: undefined}), 'Your garage gig. It still needs more right notes.', 'an old save');
  assert.equal(line({lacks: {0: 'time'}, again: {0: {id: ''}}}), 'Your garage gig. It still needs steadier time.');
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('with only the encore left the sign of the day names it', () => {
  const was = {...save},
    [mary, , ode] = LESSONS.map(l => tuneOf(l).id),
    day = run.today();
  Object.assign(save, {
    ...{open: 0, from: undefined, passed: {}, through: {}, last: {}, lacks: {}, star: {}, back: {}},
    pd: Object.fromEntries(LESSONS.slice(0, 3).map(l => [l.id, Object.fromEntries(l.parts.map((_, k) => [k, 1]))])),
    mine: Object.fromEntries(LESSONS.slice(0, 3).map(l => [tuneOf(l).id, 1])),
    day: [
      day,
      [
        ['back', mary, 'new'],
        ['encore', ode, null],
      ],
      [1, 0],
      1,
    ],
  });
  const now = daySays(
    () => [],
    () => 1,
  );
  assert.equal(now.name, 'Go on with today');
  assert.equal(now.line, 'Ode to Joy, your encore. About a minute to go.');
  save.last = {[ode]: day};
  assert.ok(!daySays(() => []).done, 'the same tune played elsewhere is no encore');
  for (const [what, line] of [
    ['read', 'A line to read.'],
    ['ear', 'A tune by ear.'],
  ]) {
    save.day = [day, [['back', mary, 'new'], [what], ['encore', ode, null]], [1, 0, 0], 1];
    assert.equal(daySays(() => []).line, line);
  }
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('the sign says how many minutes the day takes, and leaves out how far the gig is where there is no room', () => {
  const was = {...save},
    [mary] = LESSONS.map(l => tuneOf(l).id),
    line = (minutes, ahead = [], more) => {
      Object.assign(save, {
        ...{open: 0, from: undefined, day: undefined, passed: {}, through: {}, last: {}, lacks: {}, star: {}, back: {}},
        pd: Object.fromEntries(LESSONS.slice(0, 2).map(l => [l.id, Object.fromEntries(l.parts.map((_, k) => [k, 1]))])),
        mine: Object.fromEntries(LESSONS.slice(0, 2).map(l => [tuneOf(l).id, 1])),
        ...more,
      });
      return daySays(
        () => ahead,
        () => minutes,
      ).line;
    };
  assert.equal(line(10), 'Lesson 3: Five keys. About 10 minutes. 2 lessons left before your garage gig.');
  assert.equal(line(1), 'Lesson 3: Five keys. About a minute. 2 lessons left before your garage gig.');
  assert.equal(
    line(
      10,
      [
        ['back', mary, 'missed'],
        ['bit', LESSONS[2].id, 1, 0],
      ],
      {mine: {[tuneOf(LESSONS[1]).id]: 1}, back: {[mary]: ['2026-01-01', 0]}},
    ),
    'First Mary Had a Little Lamb again, then lesson 3: Five keys. About 10 minutes.',
  );
  const day = [
    run.today(),
    [
      ['back', mary, 'new'],
      ['step', LESSONS[2].id, 0],
    ],
    [1, 0],
    1,
    200,
  ];
  assert.equal(line(6, [], {day}), 'Lesson 3: Five keys. About 6 minutes to go.');
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('a long break is four days without the piano, a longer one two weeks, and what was played today does not count', () => {
  const {last, day} = save,
    ago = n => new Date(Date.parse(run.today()) - n * 864e5).toISOString().slice(0, 10),
    after = (last, day) => {
      Object.assign(save, {last, day});
      return longBreak();
    };
  assert.equal(after(undefined, undefined), false, 'a new player');
  assert.equal(longerBreak(), false, 'a new player has no longer one either');
  assert.equal(after({mary: ago(3)}), false);
  assert.equal(after({mary: ago(4)}), true);
  assert.equal(after({mary: ago(13)}) && !longerBreak(), true, 'long, and not yet longer');
  assert.equal(after({mary: ago(14)}) && longerBreak(), true, 'the longer one');
  assert.equal(after({mary: ago(0)}), false, 'today only');
  assert.equal(after({mary: ago(0), C1: ago(40)}), true, 'today and long ago');
  assert.equal(after({mary: ago(40), C1: ago(3)}), false, 'the last day counts');
  assert.equal(after({mary: ago(40)}, [ago(3), [], [], 0]), false, 'a sitting three days ago');
  assert.equal(after({mary: ago(40)}, [ago(0), [], [], 0]), true, 'the sitting of today');
  Object.assign(save, {last, day});
});
test('your riff has only what the garage taught, whichever card you take, and never comes back by itself', async () => {
  const {asks, taughtAt} = await import('../js/content/asks.js'),
    {isPiece} = await import('../js/content/pieces.js'),
    garage = LESSONS.filter(l => VENUE[0].ids.includes(l.id)),
    had = new Set(garage.flatMap(l => l.parts.filter(p => p.ev).flatMap(p => [...asks(p)]))),
    was = {...save};
  delete save.riff;
  assert.ok(!isPiece('riff') && !byId('riff'), 'none before it is written');
  for (let i = 0; i < 300; i++) {
    const cards = riffs();
    assert.equal(new Set(cards.map(c => JSON.stringify(c))).size, 3, 'three cards');
    assert.deepEqual(cards.map(c => c.h.join(' ')).sort(), ['C F', 'C G', 'C G']);
    for (const {h, tune} of cards) {
      const what = `${h}: ${JSON.stringify(tune)}`;
      let at = 0;
      for (const [p, d, m] of tune) {
        assert.equal(p, at, what);
        at += d;
        assert.ok([60, 62, 64, 65, 67].includes(m), what);
        const {bass, mid} = chordOf(h[Math.floor(p / 4)]);
        if (p % 2 === 0) assert.ok([0, mid, 7].includes((m - bass + 120) % 12), `${what} on beat ${p}`);
      }
      assert.equal(at, 8, what);
      save.riff = {h, tune};
      const p = byId('riff');
      assert.ok(isPiece('riff') && p.t === 'Your riff', what);
      assert.equal(p.ev.at(-1).p + p.ev.at(-1).d, 36, 'four times two bars, and one of C');
      assert.equal(p.ev.length, 4 * tune.length + 1);
      assert.equal(p.h.length, 9);
      assert.deepEqual(
        [...asks(p)].filter(x => !had.has(x)),
        [],
        what,
      );
    }
  }
  // two bars more, after the open mic
  const mic = LESSONS.filter(l => VENUE[1].ids.includes(l.id)),
    hadBoth = new Set([...had, ...mic.flatMap(l => l.parts.filter(p => p.ev).flatMap(p => [...asks(p)]))]),
    sameAs = JSON.stringify;
  for (let i = 0; i < 300; i++) {
    const two = riffs()[i % 3],
      was = sameAs(two),
      cards = riffs(two);
    assert.equal(sameAs(two), was, 'the riff itself is not touched');
    assert.equal(new Set(cards.map(c => c.h.join(' '))).size, 3, 'three ways for the chords to go on');
    for (const {h, tune} of cards) {
      const what = `${h} after ${was}: ${sameAs(tune)}`;
      assert.ok(
        h.every(c => ['C', 'F', 'G'].includes(c)),
        what,
      );
      assert.ok(Math.abs(tune[0][2] - two.tune.at(-1)[2]) <= 5, what);
      let at = 8;
      for (const [p, d, m] of tune) {
        assert.equal(p, at, what);
        at += d;
        assert.ok([60, 62, 64, 65, 67].includes(m), what);
        const {bass, mid} = chordOf(h[Math.floor(p / 4) - 2]);
        if (p % 2 === 0) assert.ok([0, mid, 7].includes((m - bass + 120) % 12), `${what} on beat ${p}`);
      }
      assert.equal(at, 16, what);
      save.riff = {h: [...two.h, ...h], tune: [...two.tune, ...tune]};
      const p = byId('riff');
      assert.equal(p.ev.at(-1).p + p.ev.at(-1).d, 36, 'twice four bars, and one of C');
      assert.equal(p.h.join(), [...save.riff.h, ...save.riff.h, 'C'].join());
      const chords = p.ev.filter(e => e.n.some(n => n.lh));
      assert.equal(chords.map(e => e.p).join(), '0,4,8,12,16,20,24,28,32', 'a chord in each bar');
      assert.ok(
        chords.every(e => e.n.filter(n => n.lh).length === 3),
        what,
      );
      assert.deepEqual(
        [...asks(p)].filter(x => !hadBoth.has(x)),
        [],
        what,
      );
    }
  }
  assert.equal(taughtAt('riff'), LESSONS.indexOf(garage.at(-1)));
  Object.assign(save, {back: {}, fin: {}});
  assert.equal(keepComing(byId('riff'), true, false), '');
  assert.deepEqual(save.back, {});
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('your own song fits together, whichever cards you take', () => {
  const one = list => list[Math.floor(Math.random() * list.length)];
  // the three cards of pick k. top: the highest key they may have
  const cardsOf = (song, k, top = 76) => {
    const cards = choices(song, k),
      last = song.tune.at(-1)?.[2];
    assert.equal(new Set(cards.map(c => JSON.stringify(c))).size, 3, `three cards at pick ${k + 1}`);
    for (const {h, tune} of cards) {
      const what = `pick ${k + 1}, ${h}: ${JSON.stringify(tune)}`;
      let at = 8 * k;
      for (const [p, d, m] of tune) {
        assert.equal(p, at, what);
        at += d;
        assert.ok(m >= 60 && m <= top && [0, 2, 4, 5, 7, 9, 11].includes(m % 12), what);
      }
      assert.equal(at, 8 * k + 8, what);
      const {bass, mid} = chordOf(h[0]),
        first = tune[0][2];
      assert.ok([0, mid, 7].includes((first - bass + 120) % 12), what);
      if (last) assert.ok(Math.abs(first - last) <= 5, `${what} after ${last}`);
    }
    return cards;
  };
  // from nothing, from a riff of two bars and from one of four
  for (let i = 0; i < 900; i++) {
    const song = {h: [], tune: []},
      from = i % 3;
    for (let k = 0; k < from; k++) {
      const {h, tune} = one(riffs(k ? song : undefined));
      Object.assign(song, {h: [...song.h, ...h], tune: [...song.tune, ...tune]});
    }
    const riff = JSON.stringify(song.tune);
    if (!from) assert.ok(!choices(song, 0).some(c => c.h.join(' ') === 'C F'), 'only a riff begins with these');
    for (let k = from; k < PICKS; k++) {
      const {h, tune} = one(cardsOf(song, k));
      if (k < 2) song.h.push(...h);
      else assert.deepEqual(h, song.h.slice(2 * k - 4, 2 * k - 2));
      song.tune.push(...tune);
    }
    assert.equal(song.h.length, 4);
    assert.equal(JSON.stringify(song.tune.filter(([p]) => p < 8 * from)), riff, 'the riff is its beginning');
    assert.equal(song.tune.at(-1)[0] + song.tune.at(-1)[1], END);
    for (const id in STYLE) assert.ok(own(id, song).ev.length);
  }
  // two bars of a finished song are changed, and the other six stay
  const song = {h: [], tune: []};
  for (let k = 0; k < PICKS; k++) {
    const {h, tune} = one(choices(song, k));
    if (k < 2) song.h.push(...h);
    song.tune.push(...tune);
  }
  for (let i = 0; i < 300; i++) {
    const k = i % PICKS,
      before = song.tune.filter(([p]) => p < 8 * k),
      after = song.tune.filter(([p]) => p >= 8 * k + 8),
      was = JSON.stringify(song),
      cards = choices(song, k, {change: true});
    assert.equal(JSON.stringify(song), was, 'the song itself is not touched');
    assert.equal(new Set(cards.map(c => JSON.stringify(c))).size, 3);
    for (const {h, tune} of cards) {
      const what = `change of pick ${k + 1}: ${JSON.stringify(tune)} in ${was}`;
      assert.deepEqual(h, song.h.slice(2 * (k % 2), 2 * (k % 2) + 2), what);
      let at = 8 * k;
      for (const [p, d] of tune) {
        assert.equal(p, at, what);
        at += d;
      }
      assert.equal(at, 8 * k + 8, what);
      if (before.length) assert.ok(Math.abs(tune[0][2] - before.at(-1)[2]) <= 5, what);
      if (after.length) assert.ok(Math.abs(after[0][2] - tune.at(-1)[2]) <= 5, what);
    }
    song.tune = [...before, ...one(cards).tune, ...after];
  }
  // a song from before: chords the table does not know, and a tune you played, on any key print can have
  for (let m = 60; m <= 81; m++)
    for (let k = 1; k < PICKS; k++)
      for (const h of [
        ['F', 'C'],
        ['Dm', 'Em'],
        ['G', 'Am'],
      ])
        cardsOf({h: k > 1 ? [...h, ...h] : h, tune: [[0, 4, m]]}, k, Math.max(76, m));
});
test('a tune with only the names of its chords prints the right hand of one you know, and any shape of a chord fits its name', async () => {
  const {free, namesFix, namesPlayed, namesSaid} = await import('../js/play/chart.js'),
    all = ALL.filter(p => p.chart),
    p = byId('susannaNames'),
    known = byId('susannaChords'),
    tuneOnly = q => q.ev.flatMap(e => e.n.filter(n => !n.lh).map(n => [e.p, n.m]));
  for (const q of all) {
    assert.ok(q.sym && q.h.length, `${q.id} prints the names`);
    assert.ok(
      q.ev.every(e => e.n.every(n => !n.lh && n.m >= q.chart)),
      `${q.id} prints nothing for the left hand`,
    );
  }
  assert.deepEqual(tuneOnly(p), tuneOnly(known));
  assert.deepEqual(p.h, known.h);
  assert.deepEqual(new Set(p.h), new Set(['C', 'F', 'G']));
  // four names in four bars, and a last one that the run has the time for
  const q = {h: ['C', 'C', 'F', 'G', 'C'], bar: 4, chart: 60, ev: parse('C4:16 C4:4 C4:4', 1)};
  layout({...q, pick: 0});
  const keys = (...chords) => chords.flatMap(([x, ...ms]) => ms.map((m, i) => ({m, x: x + i / 100}))),
    went = (...chords) => Object.values(namesPlayed(q, keys(...chords)));
  const C = [0, 48, 52, 55], // the whole chord
    F = [8, 41, 48], // two notes of it
    G = [12, 47, 50, 55], // turned
    END = [16, 48, 55];
  assert.deepEqual(went(C, F, G, END), [4, 4, undefined]);
  assert.deepEqual(went(C, [8, 53, 55], G, END), [3, 4, 'F'], 'a wrong note');
  assert.deepEqual(went(C, [8, 41, 53], G, END), [3, 4, 'F'], 'the same note twice');
  assert.deepEqual(went(C, G, END), [3, 4, 'F'], 'nothing');
  assert.deepEqual(
    went(C, [8, 41], [9, 48], [7.6, 52], G, END),
    [4, 4, undefined],
    'one after the other, and C still rings',
  );
  assert.deepEqual(went([-0.4, 48, 55], F, G, END), [4, 4, undefined], 'a little early');
  const run1 = chart => ({p: q, chart});
  assert.equal(namesFix(run1([])), 'Now add the left hand. C: play C and G.');
  assert.equal(namesFix(run1(keys(C, [8, 53, 55], G, END))), 'Look at F again: F, A and C.');
  assert.equal(namesFix(run1(keys(C, F, G, END))), '');
  assert.equal(namesSaid(run1(keys(C, [8, 53, 55], G, END))), '3 of 4 chords fit their names.');
  assert.equal(namesSaid({p: {...q, h: ['C', 'C']}, chart: keys(C)}), 'Your chord fits its name.');
  // the signs beside the stars
  const sign = chart => touched({p, chart});
  assert.deepEqual(sign([]), []);
  assert.deepEqual(sign(keys([0, 48, 49])), [['chart', 'Chords from the names', false]]);
  // whose key is it? In bar 9 the tune has F, and the name is F
  const at = p.ev.findIndex(e => e.p === 32),
    ask = (m, shift, off = 0) => {
      setG({p, ev: p.ev, i: at, st: [], lead: true, shift, off, chart: []});
      const mine = free(m, 32);
      setG(null);
      return mine;
    };
  assert.deepEqual(
    [53, 24, 60, 62, 65, 69].map(m => ask(m, 0)),
    [true, true, true, false, false, false],
    'every low key, and the C of the chord right over them, but no other one',
  );
  assert.equal(ask(53, -12), false, 'the keyboard is an octave low: this is the F of the page, and not a low key');
  assert.deepEqual(
    [ask(53, null), ask(53, null, -12)],
    [true, false],
    'two notes of the tune from below tell that it is',
  );
});
test('a tune that names its groove has a pattern for its bars, with each beat on a half and inside the bar', () => {
  const named = [...ALL, ...Object.keys(STYLE).map(id => own(id))].filter(p => p.groove);
  for (const p of named) {
    for (const len of p.meters?.map(m => m[2]) || [p.bar])
      assert.ok(GROOVES[p.groove]?.[len], `${p.id}: ${p.groove}, ${len} beats a bar`);
    for (const x of p.parts ? sections(p) : []) assert.equal(x.groove, p.groove, `${p.id}: ${x.part}`);
  }
  for (const [name, ways] of Object.entries(GROOVES)) {
    assert.ok(
      named.some(p => p.groove === name),
      `${name} is in no tune`,
    );
    for (const [len, way] of Object.entries(ways)) {
      const {kick = [], snare = [], hat = [], brush = [], alone = [], bass = [], guitar = [], soft = 1} = way,
        beats = [...kick, ...snare, ...[...hat, ...brush, ...alone, ...bass, ...guitar].map(([b]) => b)];
      assert.ok(soft > 0 && soft <= 1, `${name}: ${soft}`);
      for (const b of beats) assert.ok(b >= 0 && b < len && (b * 2) % 1 === 0, `${name}, ${len} beats: ${b}`);
      for (const [, tone] of bass) assert.ok(['r', '3', '5'].includes(tone), `${name}: ${tone}`);
    }
  }
});
test('the soft classical pieces have no drum beat, nothing between the beats, and a brush for a drummer alone', () => {
  for (const id of ['L21b', 'L32b', 'L33b', 'L16b', 'moonEasy', 'elise']) {
    const p = byId(id),
      way = GROOVES[p.groove]?.[p.bar];
    assert.ok(way, `${id}: ${p.groove}`);
    for (const list of ['kick', 'snare', 'hat', 'brush']) assert.ok(!way[list], `${id}: ${list}`);
    for (const [b] of [...way.bass, ...(way.guitar || []), ...way.alone]) assert.equal(b % 1, 0, `${id}: ${b}`);
    assert.deepEqual(way.alone.map(([b]) => b), [...Array(p.bar).keys()], id); // prettier-ignore
  }
});
test('no two pieces have the same id', () => {
  const ids = [...LESSONS, ...ALL].map(p => p.id);
  assert.equal(new Set(ids).size, ids.length);
});
test('with as many lines as fit, no note leaves its line or the page', () => {
  for (const p of ALL)
    for (const [width, height] of [
      [430, 663],
      [814, 283],
      [1280, 520],
    ]) {
      const {events, rows} = sheet(p, {width, height, many: true}),
        where = `${p.id} on ${width} by ${height}`;
      assert.ok(
        rows.every(r => r.y >= 0 && r.y + r.high <= height + 1),
        where,
      );
      for (const e of events) {
        const {high} = rows[e.system];
        assert.ok(e.top >= 0 && e.bottom <= high && e.x > 0 && e.x < width, where);
      }
    }
});

// ---------- a song from a file ----------
const open = txt => readFile(new TextEncoder().encode(txt).buffer, 'my_song.xml');
const tie = (...types) => types.map(t => `<tie type="${t}"/>`).join('');
// a zip with one file in it, as MuseScore packs a song
async function pack(name, txt) {
  const body = new Uint8Array(
      await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer(),
    ),
    title = Buffer.from(name),
    head = Buffer.alloc(30),
    dir = Buffer.alloc(46),
    end = Buffer.alloc(22);
  head.writeUInt32LE(0x04034b50, 0);
  head.writeUInt16LE(title.length, 26);
  dir.writeUInt32LE(0x02014b50, 0);
  dir.writeUInt16LE(8, 10);
  dir.writeUInt32LE(body.length, 20);
  dir.writeUInt16LE(title.length, 28);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(30 + title.length + body.length, 16);
  const all = Buffer.concat([head, title, body, dir, title, end]);
  return all.buffer.slice(all.byteOffset, all.byteOffset + all.length);
}
test('a song from a file is read with its ties, repeats, triplets, clefs and chords, and printed in full', async () => {
  const left = n('A2+E3', 48, 2),
    end = (k, more = '') => `<barline location="left"><ending number="${k}" type="start"/></barline>${more}`,
    {song, bars, lost} = await open(
      score('Made &lt;i&gt;up, one', [
        n('A4', 8) + n('B4', 4) + n('C#5', 36, 1, tie('start')) + back(48) + left,
        n('C#5', 48, 1, tie('stop')) + back(48) + left,
        end(1) + n('E5', 48) + back(48) + left +
          '<barline location="right"><ending number="1" type="stop"/><repeat direction="backward"/></barline>',
        end(2) + n('F#5', 48) + back(48) + n('D3+A3', 48, 2) +
          '<barline location="right"><ending number="2" type="stop"/></barline>',
        low + n('E3+A3+C#4', 48) + back(48) + n('A1+A2', 48, 2),
      ]), // prettier-ignore
    ),
    p = build(song);
  assert.deepEqual([bars, lost, song.t, song.bpm, song.k], [7, 0, 'Made iup one', 80, 3]);
  assert.deepEqual(
    p.ev.map(e => e.n.at(-1).id).join(' '),
    'A4 B4 C#5 E3 E5 A4 B4 C#5 E3 F#5 C#4',
    'bars 1 2 3, 1 2 4, 5',
  );
  assert.equal(p.ev[2].n.at(-1).len, 7, 'one long note over the bar line');
  assert.deepEqual([song.lclef, song.rclef], [{0: 'bass', 6: 'bass8'}, {0: 'treble', 6: 'treble8'}]); // prettier-ignore
  assert.equal(p.h[5], 'D');
  const {svg, drawn} = sheet(p, {width: 808, height: 216});
  assert.ok(!/NaN|undefined/.test(svg));
  assert.deepEqual(
    drawn.filter(s => !s.bar && !s.staff).map(s => +s.len.toFixed(2)),
    [0.67, 0.33, 3],
  );
  assert.ok(svg.includes('data-g="t3"'), 'a 3 over a longer and a shorter note');
});
test('a packed file, a pickup and a rest are read, and a file that is no music says so', async () => {
  const waltz = score('', [n('E4', 12), n('r', 12) + n('A4+C#5', 24), n('B4', 24)], {
      time: [3, 4],
      first: ' implicit="yes"',
    }),
    {song} = await readFile(await pack('score.xml', waltz), 'old_waltz.mxl');
  assert.deepEqual([song.t, song.bar, song.pick], ['old waltz', 3, 1]);
  assert.deepEqual(song.ev.map(e => e[0]), [2, 2, 3]); // prettier-ignore
  await assert.rejects(open('%PDF-1.7'), /MuseScore/);
  await assert.rejects(readFile(new Uint8Array([0x50, 0x4b, 3, 4]).buffer), /could not be read/);
  await assert.rejects(open(score('Empty', [n('r', 48)])), /no notes/);
});
test('a song you added is kept, cut into parts that can all be drawn, and leaves nothing behind', async () => {
  const {song} = await open(SONG),
    id = addSong(song),
    p = addedSong(id);
  assert.equal(p.parts.length, 6);
  assert.equal(sections(p).reduce((a, s) => a + s.ev.length, 0), p.ev.length); // prettier-ignore
  for (const s of sections(p)) assert.ok(!/NaN|undefined/.test(sheet(s, {width: 390, height: 469}).svg), s.t);
  assert.equal(addSong(song), id, 'the same song takes its own place again');
  const later = await import('../js/content/added.js?later'); // it reads what is kept when it is loaded
  assert.equal(later.addedSong(id).parts.length, 6, 'it is there when the game is opened again');
  save.fin = {[id]: 1};
  save.pace = {[id]: 0.7, [id + '/Bars 1 to 4']: 1};
  dropSong(id);
  assert.deepEqual([save.fin, save.pace, addedSong(id), disk.get('band-game-songs')], [{}, {}, undefined, '[]']);
  save.fin = {};
});

test('a song without finger numbers gets them: chords by their shape, a finger for each key, and the ones of the file stay', async () => {
  const mark = f => `<notations><technical><fingering>${f}</fingering></technical></notations>`,
    // the fingering stands after the staff
    given = n('C5', 12).replace('</note>', mark(4) + '</note>'),
    scale = 'D4 E4 F#4 G4 A4 B4 C#5 D5'.split(' ').map(x => n(x, 6)).join(''), // prettier-ignore
    {song} = await open(
      score('Fingers', [
        n('C4+E4+G4', 24) + n('C4+F4+A4', 24) + back(48) + n('C3+E3+G3', 24, 2) + n('C3+G3', 24, 2),
        scale + back(48) + n('D3+A3', 48, 2),
        given + n('r', 36) + back(48) + n('C2+E4', 48, 2),
      ]),
    ),
    p = build(song),
    of = (e, lh) => e.n.filter(x => x.lh === lh).map(x => x.finger).join(''); // prettier-ignore
  assert.deepEqual([of(p.ev[0], false), of(p.ev[0], true), of(p.ev[1], true)], ['135', '531', '51']);
  const run = p.ev.slice(2, 10).map(e => of(e, false));
  assert.ok(run.every((f, i) => !i || f !== run[i - 1]), run.join('')); // prettier-ignore
  assert.ok(run.some((f, i) => i && f === '1'), 'the thumb passes under: ' + run.join('')); // prettier-ignore
  assert.equal(of(p.ev[10], false), '4');
  assert.equal(of(p.ev[10], true), '', 'no hand reaches two octaves');
  assert.ok(!/NaN|undefined/.test(sheet(p, {width: 390, height: 469, many: true}).svg));
});

test('a song whose beat changes on the way keeps its bars, its rests and its chords', async () => {
  const time = (a, b) => `<attributes><time><beats>${a}</beats><beat-type>${b}</beat-type></time></attributes>`,
    bar = (len, low) => n('A4', 12) + n('C#5', len - 12) + back(len) + n(low, len, 2),
    {song, bars, odd} = await open(
      score('Two dances', [
        bar(48, 'A2+E3'),
        bar(48, 'D3+A3'),
        time(3, 4) + bar(36, 'D3+A3'),
        bar(36, 'A2+E3'),
        time(4, 4) + bar(48, 'E3+B3'),
        n('A4', 48) + back(48) + n('A2+E3', 48, 2),
      ]),
    ),
    p = build(song);
  assert.deepEqual([bars, odd, song.bar, song.sig], [6, 0, 4, [4, 4]]);
  assert.deepEqual(song.meters, [[2, 8, 3, 3, 4], [4, 14, 4, 4, 4]]); // prettier-ignore
  assert.deepEqual(
    [0, 7.5, 8, 10.5, 11, 14, 21.5].map(x => barNo(p, x)),
    [0, 1, 2, 2, 3, 4, 5],
  );
  assert.deepEqual([barFrom(p, 3), inBar(p, 12.5), barLen(p, 3), barLen(p, 4)], [11, 1.5, 3, 4]);
  const {svg, drawn} = sheet(p, {width: 808, height: 216, full: true}),
    beats = [0, 1, 2, 3, 4, 5].map(b => drawn.filter(s => s.bar === b && !s.staff).reduce((a, s) => a + s.len, 0));
  assert.ok(!/NaN|undefined/.test(svg));
  assert.deepEqual(beats, [4, 4, 3, 3, 4, 4]);
  assert.ok(svg.split('data-g="d3"').length > 2, 'the new time is printed on both staves');
  const [part] = sections({...p, parts: [['Middle', 3, 5]]});
  assert.deepEqual([part.bar, part.sig, part.meters], [3, [3, 4], [[2, 6, 4, 4, 4]]]);
});
test('the road of a song: you hear it, each part goes right, left and both, its hardest bars come after their part, and two warm-ups stand beside it', async () => {
  const {song} = await open(SONG),
    p = build({...song, id: 'my1'}),
    chords = chordPart(p),
    parts = rounds(p),
    hard = parts.flat().find(x => x.why);
  assert.equal(scaleOf(p).of, 'A');
  assert.deepEqual([...chordsOf(p)].sort(), ['A', 'D', 'E']);
  assert.ok(chords.ev.every(e => e.n.every(x => x.lh && x.finger)));
  assert.deepEqual(chords.ev.slice(0, 3).map(e => chordName(chords, e.n, e.p)), chordsOf(p)); // prettier-ignore
  assert.deepEqual(stopsOf(p).map(s => s.id), ['hear', 'part0', 'part4', 'whole', 'scale', 'chords']); // prettier-ignore
  assert.deepEqual(stopsOf(p).filter(s => s.side).map(s => s.name), ['Warm-up: A major', 'Warm-up: main chords']); // prettier-ignore
  // these names are the keys of save.parts
  for (const [k, [bars]] of p.parts.entries())
    assert.deepEqual(
      parts[k].slice(0, 3).map(x => x.t),
      [`${bars}, right hand`, `${bars}, left hand`, bars],
    );
  assert.ok(hard.ev.length && /^Hardest bars, \d+ and \d+$/.test(hard.t), hard.t);
  assert.ok(parts.at(-1).at(-1) === hard, 'bars 23 and 24, after the last part');
  // one hand alone has nothing to take apart
  const {song: solo} = await open(score('Solo', Array(8).fill(n('A4', 12) + n('B4', 12) + n('C#5', 24)))),
    one = build({...solo, id: 'my2'});
  assert.deepEqual(
    rounds(one)
      .flat()
      .map(x => x.t),
    one.parts.map(x => x[0]),
  );
  // far ahead: two new things or more
  assert.equal(ahead(p, []), 'This song uses both hands, three sharps and quick notes. You can start with one hand.');
  assert.equal(ahead(one, []), '', 'three sharps are one new thing');
  assert.equal(ahead(p, [p]), '');
  // one sharp less, and the chords of its minor partner: the other scale
  const minor = {...p, k: 2, h: 'Bm Em F# Bm'.split(' ').flatMap(c => [c, c])};
  assert.equal(scaleOf(minor).of, 'Bm');
  for (const {of, k} of SC1) assert.equal(scaleOf({...p, k, h: [of, of]}).of, of);
});
test('a song of the songbook that no lesson teaches has the same road, and starts at 0.7 of its speed there until it was played', async () => {
  const {SONGBOOK, hasRoad, roadSong} = await import('../js/content/pieces.js'),
    {gigPace} = await import('../js/play/modes.js'),
    {fin, pace, mode, back, mine} = save,
    ids = SONGBOOK.map(p => p.id).filter(hasRoad);
  assert.deepEqual([...ids].sort(), ['minuet', 'star', ...BOOKINGS.map(p => p.id)].sort());
  for (const id of ids) {
    Object.assign(save, {fin: {}, pace: {}, mode: {}, back: {}, mine: {}});
    const p = roadSong(id),
      plain = byId(id),
      printed = plain.bpm / plain.q,
      stops = stopsOf(p),
      at = x => stops.find(s => s.id === x);
    assert.equal(roadSong(id), p, 'made once');
    assert.deepEqual([stops[0].id, stops.filter(s => s.side).map(s => s.id)], ['hear', ['scale', 'chords']], id);
    assert.ok(at('part0').parts.length && at('whole'), id);
    assert.ok(p.ev.every(e => e.n.every(n => n.finger)), `${id}: a finger for every note`); // prettier-ignore
    assert.ok(!plain.taught, 'the song itself stays as it is');
    assert.deepEqual([tempo(p), tempo(plain), gigPace(plain)], [Math.round(0.7 * printed), printed, 1], id);
    keepComing(p, true);
    assert.deepEqual(save.back, {}, 'it takes no place of a lesson tune');
    save.fin = {finale: 1};
    keepComing(p, true);
    assert.ok(save.back[id], 'after the finale it comes back like any tune');
    Object.assign(save, {fin: {}, back: {}});
    save.fin[id] = 1;
    assert.equal(tempo(p), printed, 'who knows it is not slowed down');
    assert.deepEqual(stopsOf(p).find(s => s.id === 'whole').done, [true]);
  }
  Object.assign(save, {fin, pace, mode, back, mine});
});
test('a song you added has strings for a band: they hold its chords where it is still, and bow every beat where it moves', async () => {
  // 8 bars of held chords, then 8 where the right hand runs
  const lows = b => back(48) + n(['A2+E3', 'D3+A3'][b % 2], 48, 2),
    still = b => n('A4+C#5', 48) + lows(b),
    runs = b => [0, 1, 2, 3, 4, 5, 6, 7].map(i => n(['A4', 'C#5'][i % 2], 6)).join('') + lows(b),
    {song} = await open(
      score(
        'Still and moving',
        Array.from({length: 16}, (_, b) => (b < 8 ? still(b) : runs(b))),
      ),
    ),
    p = build({...song, id: 'my3'}),
    at = x => bows(p, x).map(([low, m, len]) => [low, m, round(len)]),
    loud = x => bows(p, x)[0][3];
  assert.deepEqual(p.strings.moving, [...Array(8).fill(false), ...Array(8).fill(true)]);
  // still: the cellos on the lowest note of the left hand and the others on its notes, for as long as the chord
  assert.deepEqual(at(0), [[true, 45, 4], [false, 57, 4], [false, 64, 4]]); // prettier-ignore
  assert.deepEqual(at(4), [[true, 50, 4], [false, 62, 4], [false, 57, 4]]); // prettier-ignore
  assert.deepEqual([at(-1), at(0.5), at(1), at(2), at(64)], [[], [], [], [], []]);
  // moving: the cellos on beats 1 and 3, the others on every beat, and nothing between
  assert.deepEqual(at(32), [[true, 45, 2], [false, 57, 0.85], [false, 64, 0.85]]); // prettier-ignore
  assert.deepEqual(at(33), [[false, 57, 0.85], [false, 64, 0.85]]); // prettier-ignore
  assert.deepEqual(at(34), at(32));
  assert.deepEqual(at(32.5), []);
  assert.ok(loud(40) > loud(8) && loud(40) <= 1, 'louder where it moves');
  // a part plays what the song plays there
  const [part] = sections({...p, parts: [['End', 13, 16]]});
  assert.deepEqual([bows(part, 0), bows(part, 5)], [bows(p, 48), bows(p, 53)]);
  // one hand alone has no chords to hold: it keeps the band
  const {song: solo} = await open(score('Solo', Array(8).fill(n('A4', 12) + n('B4', 12) + n('C#5', 24))));
  assert.equal(build({...solo, id: 'my4'}).strings, undefined);
});

// one bar with each of these notes, and what else stands in it
const marked = (...bars) => bars.map(([note, more = '']) => more + n(note, 48));
const sound = attr => `<direction><sound ${attr}="yes"/></direction>`;
const keys = song => build(song).ev.map(e => e.n.map(x => (x.lh ? '<' : '') + x.id).join('+'));
test('da capo and dal segno are played out, up to fine or on to the coda', async () => {
  const capo = await open(score('Capo', marked(['C4'], ['D4', sound('fine')], ['E4', sound('dacapo')])));
  assert.deepEqual(keys(capo.song), ['C4', 'D4', 'E4', 'C4', 'D4']);
  const segno = await open(
    score(
      'Segno',
      marked(['C4'], ['D4', sound('segno')], ['E4', sound('tocoda')], ['F4', sound('dalsegno')], ['G4', sound('coda')]),
    ),
  );
  assert.deepEqual(keys(segno.song), ['C4', 'D4', 'E4', 'F4', 'D4', 'E4', 'G4']);
});
// a piano written as two parts, maybe under a voice: [name, clef, bars...]
const inParts = (...list) =>
  `<score-partwise><part-list>${list
    .map(([name], i) => `<score-part id="P${i}"><part-name>${name}</part-name></score-part>`)
    .join('')}</part-list>${list
    .map(
      ([, clef, ...bars], i) =>
        `<part id="P${i}">${bars
          .map(
            (b, k) =>
              `<measure number="${k + 1}">${k ? '' : `<attributes><divisions>12</divisions><clef><sign>${clef}</sign></clef></attributes>`}${b}</measure>`,
          )
          .join('')}</part>`,
    )
    .join('')}</score-partwise>`;
test('a piano written as two parts has a hand in each, and a voice over it is left out', async () => {
  const low = ['F', n('C3', 48), n('G2', 48)],
    high = ['G', n('E4', 48), n('D4', 48)];
  for (const xml of [
    inParts(['Voice', 'G', n('A5', 48), n('A5', 48)], ['Piano', ...high], ['Piano', ...low]),
    inParts(['Right', ...high], ['Left', ...low]),
  ])
    assert.deepEqual(keys((await open(xml)).song), ['<C3+E4', '<G2+D4']);
});
test('flats stay flats, in the notes, the key and the chords', async () => {
  const bar = (top, low) => n(top, 48) + back(48) + n(low, 48, 2),
    {song} = await open(score('Flats', [bar('Bb4', 'Eb3+G3'), bar('C5', 'Ab2+Eb3')], {key: -3}));
  assert.deepEqual([song.k, song.h], [-3, ['Eb', 'Ab']]);
  assert.deepEqual(keys(song), ['<Eb3+<G3+Bb4', '<Ab2+<Eb3+C5']);
});
// a chord symbol, at its note or some ticks later (offset)
const named = (root, kind = 'major', {bass, offset} = {}) => {
  const step = (tag, x) =>
    `<${tag}><${tag}-step>${x[0]}</${tag}-step>${x[1] ? `<${tag}-alter>${x[1] === '#' ? 1 : -1}</${tag}-alter>` : ''}</${tag}>`;
  return `<harmony>${step('root', root)}<kind>${kind}</kind>${bass ? step('bass', bass) : ''}${offset ? `<offset>${offset}</offset>` : ''}</harmony>`;
};
test('chords named in the file are the ones the band plays', async () => {
  const later = {offset: 24},
    {song} = await open(
      score('Named', [
        named('Bb') + named('F#', 'minor-seventh', later) + n('C4', 48),
        named('G', 'major-seventh') + n('C4', 24) + named('C', 'suspended-fourth') + n('C4', 24),
        named('D', 'dominant', {bass: 'F#'}) + named('C', 'none', later) + n('C4', 48),
        named('A', 'half-diminished') + named('E', 'dominant-ninth', later) + n('C4', 48),
      ]),
    );
  assert.deepEqual([song.hb, song.h], [2, ['Bb', 'F#m7', 'Gmaj7', 'Csus4', 'D7/F#', 'D7/F#', 'Am', 'E7']]);
});
test('a chord named on a pickup or over a rest does not take the place of the first bar', async () => {
  const bars = first => [first, named('C') + n('C4', 48), named('F') + n('F4', 48)];
  for (const xml of [
    score('Pickup', bars(named('G') + n('G4', 12)), {first: ' implicit="yes"'}),
    score('Rest', bars(named('G') + n('r', 48))),
  ])
    assert.deepEqual((await open(xml)).song.h, ['C', 'F']);
});
test('a song in 6/8 is counted in eighths, three to a beat', async () => {
  const bar = n('A4', 6) + n('B4', 6) + n('C#5', 6) + n('E5', 18) + back(36) + n('A2+E3', 36, 2),
    {song} = await open(score('Jig', [bar, bar], {time: [6, 8]}));
  assert.deepEqual([song.bar, song.q, song.big, song.sig, song.bpm, song.hb], [6, 2, 3, [6, 8], 160, 6]);
  assert.deepEqual(song.ev.map(e => e[0]), [1, 1, 1, 3, 1, 1, 1, 3]); // prettier-ignore
  assert.ok(!/NaN|undefined/.test(sheet(build(song), {width: 808, height: 216}).svg));
});
test('a long title or part name is cut between characters, not inside one', async () => {
  const mark =
      '<direction><direction-type><rehearsal>' + 'b'.repeat(19) + '🎹x</rehearsal></direction-type></direction>',
    {song} = await open(score('a'.repeat(59) + '🎹x', [mark + n('C4', 48)]));
  assert.deepEqual([song.t, song.cuts], ['a'.repeat(59) + '🎹', [[0, 'b'.repeat(19) + '🎹']]]);
});

// ---------- the dream ----------
// every way a dream can go. mic: by microphone
const dreams = (mic, res = []) => {
  const next = nextPart(res, mic);
  return next ? [true, false].flatMap(ok => dreams(mic, [...res, {...next, ok}])) : [res];
};
const ids = res => res.map(r => PARTS[r.sec][r.rung]);
test('a dream has 4 to 8 parts, none twice, of all four kinds, and a harder one only after an easier one of the kind', () => {
  for (const res of dreams()) {
    const said = ids(res).join(' ');
    assert.ok(res.length >= 4 && res.length <= 8, said);
    assert.equal(new Set(ids(res)).size, res.length, said);
    assert.equal(new Set(res.map(r => r.sec)).size, 4, said);
  }
});
test('a key you know well offers its tunes a little faster, major and minor apart', () => {
  save.keys = {G: {level: 3}, Bm: {level: 1}, Em: {level: 5}};
  assert.deepEqual(
    ['minuet', 'king', 'L17b', 'elise'].map(id => lifted(byId(id)) - byId(id).bpm / byId(id).q),
    [8, 0, 16, 0],
  );
});
test('a lap knows short notes, a swell, a swing and soft notes from an even one', () => {
  const {ev} = byId('C1'),
    // q is 1 for a step that is as long as the page says. On a swung page two even eighths come out as 0.75 and 1.5.
    straight = p => (p % 1 ? 0.75 : 1.5),
    lap = f => ({
      p: {swing: true},
      ev,
      lapR: 0,
      plain: [{v: 60}],
      r: ev.slice(1).map(({p}) => ({p, q: straight(p), held: 0.95, v: 60, ...f(p)})),
    }),
    is = f => Object.keys(played).filter(k => k !== 'night' && played[k](lap(f))); // the night asks for an even lap, and no more
  assert.deepEqual(
    is(() => ({})),
    [],
  );
  assert.deepEqual(
    is(() => ({held: 0.4})),
    ['short'],
  );
  assert.deepEqual(
    is(p => ({v: 80 - 8 * Math.abs(p - 3.5)})),
    ['swell'],
  );
  assert.deepEqual(
    is(() => ({q: 1})),
    ['swing'],
  );
  assert.deepEqual(
    is(() => ({v: 45})),
    ['rain'],
  );
  assert.ok(even(lap(() => ({}))), 'even eighths are steady too, only not the change');
});
test('without both easy tunes the dream is the one it always was', () => {
  for (const res of dreams().filter(res => won(res, 0) < 2))
    for (const sec of [0, 1, 2, 3]) {
      const own = res.filter(r => r.sec === sec);
      assert.equal(own[0].rung, 0);
      assert.equal(own.length, own[0].ok ? 2 : 1);
    }
});
// the place in the list of the lesson with this piece
const at = id => LESSONS.findIndex(l => l.parts.some(p => p.id === id));
test('the parts everyone got before the hard ones still lead to the same place, or to the one a good tune sets', () => {
  for (const res of dreams()) {
    const [tunes, chords, scales] = [0, 1, 2].map(sec => Math.min(2, won(res, sec))),
      scaled = !scales ? 1 : !chords ? 5 : scales > 1 && tunes > 1 ? 19 : 16,
      before = Math.max(scaled, [1, 5, 8, 13, 13][won(res, 0)]),
      now = at(placeOf(res).lesson) + 1;
    assert.ok(now === before || (before === 19 && now > 19), `${ids(res)}: ${before} is now ${now}`);
  }
});
test('after the dream it says at most two things that went well, and nothing that did not', () => {
  const tune = (rung, ok = true) => ({sec: 0, rung, ok}),
    chords = (rung, ok) => ({sec: 1, rung, ok}),
    scale = (rung, ok) => ({sec: 2, rung, ok});
  for (const [res, said] of [
    [[tune(0, false), chords(0, false), scale(0, false)], 'Everybody starts somewhere.'],
    [[tune(0), tune(1, false)], 'You played a tune.'],
    [[tune(0), tune(1), chords(1, true), scale(1, true)], 'You played with both hands, and your chords are steady.'],
    // the Mozart alone says nothing of the chords
    [[tune(0), tune(1), tune(2), chords(2, false), scale(1, true)], 'You played Mozart, and your scales are even.'],
    [[tune(0, false), chords(0, true), scale(0, true)], 'Your chords are steady, and your scales are even.'],
  ])
    assert.equal(heardWords(res), said);
  for (const mic of [false, true])
    for (const res of dreams(mic)) {
      const place = placeOf(res, mic);
      if (at(place.lesson)) assert.notEqual(heardWords(res), 'Everybody starts somewhere.', `${ids(res)}`);
    }
});
test('the places to begin at go from lesson 1 up to the one the dream found, each lesson once', () => {
  for (const mic of [false, true])
    for (const res of dreams(mic)) {
      const found = placeOf(res, mic),
        places = placesTo(found),
        numbers = places.map(p => at(p.lesson));
      assert.equal(places.at(-1), found);
      assert.equal(numbers[0], 0);
      assert.ok(
        numbers.every((n, i) => !i || n > numbers[i - 1]),
        `${numbers}`,
      );
    }
});
test('every place can be reached, is a lesson, and has a steady tune from before it that can bring the drummer', () => {
  const places = new Set(dreams().map(res => placeOf(res)));
  assert.deepEqual(
    // two of them lead to lesson 5
    [...new Set([...places].map(p => at(p.lesson) + 1))].sort((a, b) => a - b),
    [1, 5, 8, 13, 16, 19, 21, 26, 29],
  );
  for (const {lesson, first} of places) {
    const p = byId(first);
    assert.ok(at(lesson) >= 0, lesson);
    assert.ok(!p.loop && !p.read && p.ev.length >= 20, first);
    assert.ok(at(first) >= 0 && (at(first) < at(lesson) || lesson === 'maryEven'), `${first} before ${lesson}`);
    // and laps for the bass player and the guitarist, from before it too. The first three places have lessons after them that bring both.
    const laps = LAPS[first] || [];
    assert.equal(laps.length, at(lesson) > 9 ? 4 : 0, first);
    laps.forEach((id, k) => {
      assert.equal(kind(byId(id)), k ? 'Scale' : 'Chords', id);
      // shown() in garage.js keeps a scale back until its lesson was begun
      assert.ok(at(id) <= at(lesson) || id === 'D1' || (lesson === 'C1' && id === 'G1'), `${id} before ${lesson}`);
    });
  }
});
test('by microphone the dream has no chords: three kinds, no part twice, and no place past lesson 16', () => {
  const found = new Set();
  for (const res of dreams(true)) {
    const said = ids(res).join(' ');
    assert.deepEqual([...new Set(res.map(r => r.sec))], [0, 2, 3], said);
    assert.equal(new Set(ids(res)).size, res.length, said);
    found.add(at(placeOf(res, true).lesson) + 1);
  }
  // the Mozart opening with one good scale is the best there is
  const places = [...found].sort((a, b) => a - b);
  assert.deepEqual(places, [1, 5, 8, 13, 16]);
});

test('the tunes after a scale fit every key and hand', () => {
  for (const s of [...SC1, ...SCL, ...SCB])
    for (const u of s.of.endsWith('m') ? MINOR : MAJOR) {
      const p = inKey(u, s),
        what = `${s.id}, ${u.t}`,
        end = p.ev.at(-1).p + p.ev.at(-1).d,
        tune = p.ev.map(e => e.n.at(-1)),
        [low, high] = s.side === 'l' ? [38, 66] : [55, 83];
      assert.ok(
        tune.every(n => n.m >= low && n.m <= high),
        `${what}: too low or too high`,
      );
      assert.ok(
        p.ev.every(e => e.n.every(n => n.finger)),
        `${what}: a note without a finger`,
      );
      assert.equal(p.h.length, Math.ceil(end / (p.hb || p.bar)), `${what}: the chords`);
      assert.ok(!p.ev.some(e => e.n.some(n => n.acc === 'bb')), `${what}: a double flat`);
      if (s.side === 'b') assert.ok(p.ev.some(e => e.n[0].lh) && tune.every(n => !n.lh), `${what}: both hands`);
    }
});
test('a slip in the pickup alone is a bit to fix', () => {
  save.mode.nowell = {slips: [-1]};
  assert.deepEqual(fixBars(byId('nowell'), 'b'), [-1]);
  delete save.mode.nowell;
});

const FOCUSES = ['scales', 'chords', 'reading', 'mix'];
const signKeys = notes => notes.map(n => n.m % 12);
// how far the scale (level) and the chords (ch) of every key are
const setKeys = (level, ch = level) => {
  all();
  save.keys = Object.fromEntries(SC1.flatMap(p => [[p.of, {level}], ['ch' + p.of, {level: ch}]])); // prettier-ignore
};
test('the chase: you always have to play, and there is always a way through', async () => {
  const {KINDS, kindFor} = await import('../js/chase/kinds/list.js'),
    {seeded} = await import('../js/chase/road.js');
  assert.equal(new Set(KINDS.map(k => k.id)).size, KINDS.length);
  for (const focus of FOCUSES)
    for (let i = 0; i < 1000; i++) {
      const run = {n: i % 40, focus, key: SC1[i % 24], lane: i % 3, hat: i % 2 > 0, last: 'C', rnd: seeded(i)},
        it = kindFor(run).make(run);
      if (kindFor(run).id === 'lanes') assert.ok(it.free.length && !it.free.includes(run.lane));
      else if (kindFor(run).id !== 'tunnel') assert.ok(it.notes?.length || it.sign.notes.length);
    }
});
// a whole run without a page: the sound engine is made up, and its clock goes when we say so
async function ride(options) {
  const {setCtx} = await import('../js/sound.js'),
    chase = await import('../js/chase/run.js');
  await import('../js/chase/key.js');
  const any = new Proxy(function () {}, {get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any}); // prettier-ignore
  let now = 0;
  setCtx(new Proxy({}, {get: (_, k) => (k === 'currentTime' ? now : any)}));
  chase.begin({start: 80, focus: 'reading', ...options}); // lanes first, with one sign to read each
  const {run} = chase;
  return {
    run,
    metres: () => chase.metres(run),
    // a sixtieth of a second, or more of them
    go(frames = 1) {
      while (frames-- && chase.run === run) {
        now += 1 / 60;
        chase.step(1 / 60);
      }
    },
    play: notes => notes.forEach(n => chase.key(n.m, 80, now)),
    signs: () => run.signs.list,
    breathe: chase.breathe,
    end() {
      chase.drop();
      setCtx(undefined);
    },
  };
}
test('the chase: a right sign into a free lane takes you past at once, and no key takes you back', async () => {
  const {far} = await import('../js/chase/moves.js'),
    {gap} = await import('../js/chase/road.js');
  for (let seed = 1; seed <= 12; seed++) {
    const r = await ride({seed}),
      {run} = r;
    r.go(200 + seed * 7);
    for (let n = 0; n < 3; n++) {
      const {it, p, d, lane} = run,
        before = far(run, it),
        wrongs = it.slips,
        t = [0, 1, 2].find(l => l !== lane && !it.free.includes(l));
      if (t !== undefined) {
        // out of the way of one thing, and in the way of another: there is no rush, and new signs come
        const old = r.signs();
        r.play(old[t].notes);
        assert.ok(run.lane === t && !it.solved && far(run, it) === before && run.it === it);
        assert.ok(r.signs() !== old && !r.signs()[t] && r.signs().filter(s => s?.notes.length).length === 2);
      }
      r.play(r.signs()[it.free[0]].notes);
      assert.ok(it.solved && run.lane === it.free[0] && Number.isInteger(it.beat));
      const left = it.beat - run.p,
        old = r.signs();
      assert.ok(left > 0.4 && left < 2.1, `there in ${left} beats`);
      assert.equal(old.filter(s => s?.notes.length).length, 1, 'only the sign that you played');
      assert.ok(Math.abs(far(run, it) - before) < 0.1, 'it does not jump');
      for (let m = 48; m < 72; m++) r.play([{m}]);
      r.breathe();
      assert.ok(run.lane === it.free[0] && it.slips === wrongs && r.signs() === old, 'no key counts');
      // it comes nearer in every picture, and never by a leap
      let z = far(run, it),
        frames = 0;
      while (run.it === it) {
        r.go();
        const now = far(run, it);
        assert.ok(now < z && z - now < 0.5, `from ${z} to ${now}`);
        z = now;
        frames++;
      }
      assert.ok(frames >= 20 && frames <= 95, `${frames} pictures`);
      assert.ok(run.gone === it && run.passed === n + 1 && z > -0.5);
      const next = it.beat + gap(run.level) + (run.it.room || 0);
      assert.equal(run.it.beat, run.it.bar ? Math.ceil(next / 4) * 4 : next, 'the usual gap'); // a wall waits for its bar
      assert.ok(far(run, run.it) >= run.it.beat - run.p - 1e-9);
      r.go(45); // the road is slow again
      assert.ok(run.fast === 0 && Math.abs(far(run, run.it) - (run.it.beat - run.p)) < 1e-9);
      assert.ok(run.d - d > before && r.metres() === Math.round(run.d * 10), 'the metres count the road');
    }
    r.end();
  }
});
test('the chase: a rush before the band plays ends on its first beat, and two in a row lose no road', async () => {
  const {far, rush} = await import('../js/chase/moves.js'),
    r = await ride({seed: 3}),
    {run} = r;
  r.go(20);
  r.play(r.signs()[run.it.free[0]].notes);
  assert.equal(run.it.beat, 0);
  while (run.p < 0.05) r.go();
  // the next one is solved while the road is still fast
  const {it, d} = run,
    z = far(run, it);
  assert.ok(run.n === 1 && run.fast > 0);
  const cut = rush(run, it);
  assert.ok(cut > 4 && Math.abs(far(run, it) - z) < 0.1);
  while (run.it === it) r.go();
  assert.ok(Math.abs(run.d - d - z - (run.d - it.stands)) < 1e-9 && run.d > run.p + cut);
  r.end();
});

test('the chase: what a run is for says what comes', async () => {
  const {task} = await import('../js/chase/route.js'),
    of = (focus, many) => Array.from({length: many}, (_, n) => task({n, focus})),
    share = (focus, many, f) => of(focus, many).filter(f).length;
  assert.equal(
    share('scales', 12, t => t.kind === 'leap'),
    4,
    'every third one is a ramp',
  );
  assert.equal(
    share('chords', 16, t => t.kind === 'wall'),
    12,
    'the changes and a tune of eight bars in sixteen',
  );
  assert.ok(of('scales', 40).every(t => t.of === 'scales') && of('chords', 40).every(t => t.of === 'chords'));
  // the four changes stand in a row in every run that has them, and so do the walls of a tune
  for (const focus of ['chords', 'mix'])
    of(focus, 48).forEach((t, n, all) => t.k && assert.equal(all[n - 1].k, t.k - 1));
  for (const what of ['scales', 'chords', 'reading']) {
    const n = share('mix', 16, t => t.of === what);
    assert.ok(n >= 5 && n <= 6, `about a third for ${what}: ${n}`);
  }
  assert.ok(
    ['scales', 'chords'].every(what => of('mix', 9).some(t => t.of === what && t.kind !== 'lanes')),
    'a minute has a ramp and the changes',
  );
});
test('the chase: a ramp is the scale of the key for the hand whose turn it is, with its fingers', async () => {
  const {pieces, ramp} = await import('../js/chase/inkey.js'),
    was = save.keys;
  for (let level = 0; level <= 5; level++) {
    setKeys(level);
    for (const key of SC1) {
      const p = turn(key),
        side = 'rlrlbb'[level],
        evs = [[0, 4], [0, 7], [7, 14], [0, 14]].map(([a, b]) => p.ev.slice(a, b + 1)); // prettier-ignore
      assert.equal(p.side, side);
      evs.forEach((ev, rung) => {
        const s = ramp(key, rung);
        assert.deepEqual(signKeys(s.notes), signKeys(ev.map(e => e.n.at(-1))), key.of);
        assert.equal(s.low, side === 'l');
        const [low, high] = s.low ? [16, 30] : [27, 40];
        assert.ok(s.notes.every(n => n.step >= low && n.step <= high), 'where it can be read'); // prettier-ignore
        assert.ok(s.notes.every((n, i) => !i || Math.abs(n.step - s.notes[i - 1].step) === 1));
        const right = side === 'l' ? null : s.over,
          left = side === 'r' ? null : s.under;
        // where a number is printed it is the one of the rehearsal, and there is always one where the hand moves
        for (const [list, lh] of [
          [right, false],
          [left, true],
        ])
          // prettier-ignore
          list?.forEach((f, i) => {
            const e = inHand(ev[i], lh),
              before = i && inHand(ev[i - 1], lh);
            if (f) assert.equal(f, e.f, key.of);
            if (level < 2 || !i || Math.abs(e.f - before.f) !== 1) assert.ok(f, `${key.of}: a number at ${i}`);
          });
        if (level > 1 && rung) assert.ok((right || left).filter(Boolean).length < ev.length / 2, 'only some of them');
      });
      assert.ok(ramp(key, 2).alone && !ramp(key, 2, true).alone, 'the first ramp of a run has the band');
      assert.match(ramp(key, 9).head, /(right|left|both) hands?, up and down$/);
      for (const many of [3, 4, 5]) {
        const all = pieces(key, many);
        assert.equal(new Set(all.map(s => s.ids.join())).size, 2 * (9 - many));
        for (const s of all)
          assert.deepEqual(signKeys(s.notes), signKeys(s.ids.map(i => p.ev[i].n.at(-1)))); // prettier-ignore
      }
    }
  }
  save.keys = was;
  save.from = undefined;
});
test('the chase: the walls are the changes 1, 4, 5 and 1 of the key, close to each other', async () => {
  const {changes, struck} = await import('../js/chase/inkey.js'),
    WAY = ['block', 'block', 'row', 'shape', 'both', 'both'];
  for (const key of SC1) {
    const scale = key.ev.slice(0, 7).map(e => e.n[0].m % 12),
      of = (...places) => places.map(d => scale[d % 7]).sort((a, b) => a - b),
      minor = key.of.endsWith('m');
    for (let i = 0; i < 36; i++) {
      const level = i % 6,
        {way, low, chords} = changes(key, level, Math.floor(i / 6));
      assert.equal(way, WAY[level]);
      assert.equal(low, level < 3);
      assert.deepEqual(chords.map(c => c.num), [1, 4, 5, 1]); // prettier-ignore
      assert.ok(chords.every(c => /m$/.test(c.name) === (minor && c.num < 5)) && chords[0].name === key.of);
      const hand = chords.map(c => (way === 'both' ? c.notes.slice(1) : c.notes)),
        plain = [of(0, 2, 4), of(3, 5, 0), level < 5 ? of(4, 6, 1) : of(6, 1, 3), of(0, 2, 4)];
      hand.forEach((notes, k) => {
        assert.deepEqual(signKeys(notes).sort((a, b) => a - b), plain[k], key.of); // prettier-ignore
        assert.ok(
          notes.every((n, j) => n.f && (!j || (n.f - notes[j - 1].f) * (low ? -1 : 1) > 0)),
          'fingers in order',
        );
        const [a, b] = low ? [16, 30] : [27, 40];
        assert.ok(
          notes.every(n => n.step >= a && n.step <= b),
          'where it can be read',
        );
        if (k)
          assert.ok(
            notes.every((n, j) => Math.abs(n.step - hand[k - 1][j].step) <= 2),
            'the hand stays close',
          );
      });
      for (const {notes} of chords) {
        const sign = {way, notes},
          keys = notes.map(n => n.m);
        if (way === 'both') assert.ok(notes[0].m < 57 && notes[0].m < notes[1].m);
        assert.ok(struck(keys, sign) && !struck(keys.slice(1), sign) && !struck(keys.slice(0, -1), sign));
        // a slip of one key is nothing, two are too many, and any octave counts
        const strange = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(m => !signKeys(notes).includes(m));
        assert.ok(struck([strange[0], ...keys], sign) && !struck([...strange.slice(0, 2), ...keys], sign));
        assert.ok(struck(keys.map(m => m - 12), sign)); // prettier-ignore
        // another shape will not do where the shape is asked
        if (way !== 'both') assert.equal(struck([keys[0] + 12, ...keys.slice(1)], sign), level < 3);
      }
    }
  }
  // the hand the rehearsal begins with, and its fingers
  const c = changes(SC1[0], 0, 0).chords.map(c => c.notes.map(n => n.id + n.f).join(' '));
  assert.deepEqual(c, ['C35 E33 G31', 'C35 F32 A31', 'B25 D33 G31', 'C35 E33 G31']);
});
// a sound engine that takes everything and plays nothing. now(): the time on its clock
function silent(now) {
  const all = new Proxy(function () {}, {
    get: (_, k) => (k === 'currentTime' ? now() : k === Symbol.toPrimitive ? () => 1 : all),
    apply: () => all,
    construct: () => all,
    set: () => true,
  });
  return all;
}
// Rides one obstacle by itself, at 60 beats a minute. plays: [beat, key]
async function rideUp(plays, more = {}, level = 1) {
  const {default: leap} = await import('../js/chase/kinds/leap.js'),
    {seeded} = await import('../js/chase/road.js'),
    {setCtx} = await import('../js/sound.js');
  setCtx(silent(() => 0));
  setKeys(level);
  const run = {n: 2, level: 2, start: 56, focus: 'scales', lane: 1, key: SC1[0], rnd: seeded(1), seg: [{b: 0, t: 0, per: 1}], ...more}, // prettier-ignore
    it = {slips: 0, off: null, ...leap.make(run), beat: 40, kind: leap};
  Object.assign(run, {it, look: 0, asked: 0});
  leap.ask(it, run);
  for (const [i, late, m = it.notes[i].m] of plays) {
    const t = 40 - (it.notes.length - 1 - i) * it.every + late;
    leap.tick(it, 40 - t, run);
    leap.key(it, {m, v: 80, t}, run);
  }
  leap.tick(it, -0.2, run);
  const over = leap.reach(it, run);
  setCtx(undefined);
  delete save.keys;
  save.from = undefined;
  return {it, run, over, sign: run.signs.list[0], state: run.signs.state};
}
test('the chase: a ramp wants its notes in order, each near its beat, and a long one forgives more', async () => {
  const good = n => Array.from({length: n}, (_, i) => [i, i % 2 ? -0.4 : 0.1]);
  for (const [rung, n] of [5, 8, 8, 15].entries()) {
    const {state, over, sign, it, run} = await rideUp(good(n), {rung});
    assert.ok(state === 'hit' && over && sign.done === n && !it.slips && it.every === 1);
    assert.equal(run.rung, rung + 1, 'the next one is longer');
    // so many may be missing, and one more is too many
    const spare = [0, 1, 1, 3][rung],
      without = k => good(n).filter(([i]) => i % 2 === 0 || i > 2 * k);
    if (spare) assert.ok((await rideUp(without(spare), {rung})).over, `${n} notes, ${spare} missing`);
    const lost = await rideUp(without(spare + 1), {rung});
    assert.ok(!lost.over && lost.state === 'slip' && lost.run.rung === rung, 'it comes again');
  }
  assert.equal((await rideUp(good(5), {}, 5)).it.every, 0.5, 'two a beat for who has come far');
  assert.ok((await rideUp([[0, 0.1, 61], ...good(5)])).over, 'a slip is forgiven');
  assert.ok(!(await rideUp([[0, 0, 61], [0, 0, 63], [0, 0, 66], ...good(5)])).over, 'an arm on the keys is not'); // prettier-ignore
  const {it} = await rideUp(good(5).filter(([i]) => i !== 2));
  assert.ok(it.did[2] === false && it.did[3] && it.did[4], 'what comes after a gap can still be played');
  assert.ok(!(await rideUp(good(5).map(([i]) => [i, -0.8]))).over, 'too early does not count');
  // both hands: one of them gets you over, as a keyboard may be small, but only both are clean
  const one = await rideUp(good(5), {}, 4),
    both = await rideUp(good(5).flatMap(([i, late]) => [[i, late], [i, late + 0.05, one.it.notes[i].m - 12]]), {}, 4); // prettier-ignore
  assert.ok(one.over && one.it.thin && both.over && !both.it.thin && !both.it.slips);
});
test('the chase: what you play right loses its notes, and a miss brings them back', async () => {
  const {fire} = await import('../js/chase/bus.js'),
    {signs} = await import('../js/chase/deck.js'),
    {seeded} = await import('../js/chase/road.js'),
    {default: wall} = await import('../js/chase/kinds/wall.js');
  await import('../js/chase/known.js');
  const good = n => Array.from({length: n}, (_, i) => [i, 0]),
    empty = s => (s.blank || []).filter(Boolean).length,
    known = new Set();
  // the ramps: the five you know are empty in the octave but for the first
  const a = await rideUp(good(5), {known});
  assert.equal(empty(a.sign), 0);
  fire('pass', {...a, clean: true});
  const b = await rideUp(good(8), {known, rung: 1});
  assert.deepEqual(b.sign.blank, [false, true, true, true, true, false, false, false]);
  const c = await rideUp([[0, 0, 61], ...good(8)], {known, rung: 1});
  assert.equal(empty(c.sign), 0, 'back at once');
  assert.equal(known.size, 0);
  fire('pass', {...b, clean: true});
  await rideUp(good(8).slice(1), {known, rung: 1});
  assert.equal(known.size, 0, 'a note left out is a miss too');
  // the signs of the lanes ask for the same notes
  const run = {n: 1, focus: 'scales', key: SC1[0], lane: 1, last: '', known: new Set([...Array(15).keys()]), look: 0, rnd: seeded(3)}; // prettier-ignore
  assert.ok(signs(run, {free: [0]}).every(s => !s.blank[0] && s.blank.slice(1).every(Boolean)));
  run.signs = {list: signs(run, {free: [0]})};
  fire('wrong', {run, it: {}});
  assert.ok(run.signs.list.every(s => !empty(s)));
  // chords: a wall holds back those you know, and only the one you missed comes back
  const ch = {n: 2, focus: 'chords', key: SC1[0], lane: 1, last: '', known: new Set(), look: 0, rnd: seeded(3)};
  ch.known = new Set(['I0', 'V1']);
  const it = wall.make(ch);
  assert.deepEqual(it.sign.bars.map(b => b.blank), [true, false, true, true]); // prettier-ignore
  ch.signs = {list: [it.sign]};
  fire('hit', {run: ch, it});
  assert.ok(!it.sign.bars[0].blank && !ch.known.has('I0') && ch.known.has('V1'));
});
// Rides a whole run with a player who misses nothing, or what wrongAt(n) says, without sound. offBeat: right, but never on the beat, so nothing is a boost. Returns how many seconds it took, and what came: {id, placed, beat, keys} for each obstacle. placed: the beat it was put on, beat: the one you got there on.
async function wholeRun(options, many, wrongAt = () => false, offBeat = false, find = 0) {
  const chase = await import('../js/chase/run.js'), // chase.run changes
    {begin, drop, key, step} = chase,
    {per} = await import('../js/chase/moves.js'),
    {setCtx} = await import('../js/sound.js');
  await import('../js/chase/features.js');
  let now = 1;
  const came = [],
    facts = {};
  setCtx(silent(() => now));
  begin({...options, over: f => Object.assign(facts, f)});
  let plan = null,
    seen = null;
  for (let i = 0; i < 60 * 1200 && chase.run && came.length < many; i++) {
    const {run} = chase,
      {it} = run,
      id = it.kind.id;
    if (it === seen)
      came.at(-1).beat = it.beat; // a rush brings it nearer
    else {
      seen = it;
      const sign = id === 'lanes' ? run.signs.list[it.free[0]] : it.sign || it,
        n = sign.notes.length,
        row = id === 'leap' || sign.way === 'row';
      came.push({
        id,
        beat: it.beat,
        placed: it.beat,
        ...{
          keys: sign.notes.map(n => n.id).join(' '),
          rung: run.rung,
          blank: sign.blank,
          k: it.k,
          chord: it.chord?.name,
          tune: it.tune?.name,
          per: per(run), // seconds a beat, when it was put there
          van: run.calm ? 'none' : run.gap,
        },
      });
      // without the band a ramp goes by your first note, which takes up to 0.05 seconds of this away
      const off = offBeat ? 0.4 : 0,
        half = Math.ceil(run.p) + 0.5,
        at = {
          lanes: j =>
            find ? run.p + (find + j * 0.8) / per(run) : offBeat ? (j < n - 1 ? run.p : half) : run.p + 0.3 + j * 0.3,
          leap: j => it.beat - (n - 1 - j) * it.every - off,
          wall: j => it.beat - (row ? (n - 1 - j) * 0.4 : 0) - off,
          tunnel: j => it.beat - 3 + j * 0.5,
        }[id];
      plan = sign.notes.flatMap((x, j) => [{at: at(j), m: x.m}, ...(it.both ? [{at: at(j), m: x.m - 12}] : [])]);
      if (wrongAt(run.n)) plan = [];
    }
    while (chase.run && plan.length && run.p >= plan[0].at) key(plan.shift().m, 80, now);
    step(1 / 60);
    now += 1 / 60;
  }
  drop();
  setCtx(undefined);
  return {came, facts, secs: now - 1};
}
test('the chase: whole runs can be played through, and one with a seed is the same twice', async () => {
  const was = structuredClone(save);
  save.open = 1;
  for (const focus of FOCUSES)
    for (let level = 0; level <= 5; level++) {
      setKeys(level);
      const go = () => wholeRun({seed: 20260115 + level, start: 80, focus, key: SC1[(level * 5) % 24].of}, 42),
        {came} = await go();
      assert.ok(came.length === 42, `${focus} at level ${level} ends at ${came.length}: ${came.at(-1).id}`);
      assert.deepEqual((await go()).came, came, 'the same road');
      came.forEach((c, n) => {
        if (n) assert.ok(c.placed - came[n - 1].beat >= 4, 'a bar between them');
        if (c.id !== 'wall') return;
        assert.equal(c.beat % 4, 0, 'on the first beat of a bar');
        if (c.k) assert.equal(c.beat - came[n - 1].beat, 4);
      });
      if (focus === 'scales') {
        const ramps = came.filter(c => c.id === 'leap').map(c => c.keys.split(' ').length);
        assert.deepEqual(ramps.slice(0, 5), [5, 8, 8, 15, 15]);
      }
    }
  // the route of the day is the same road for everybody, whatever is on its signs
  const roads = [];
  for (const level of [1, 3]) {
    setKeys(level);
    roads.push((await wholeRun({seed: 7, start: 80}, 30)).came.map(c => c.id).join());
  }
  assert.equal(roads[0], roads[1]);
  // it gets faster after every second clean one, and slower after a hit
  setKeys(2);
  const {came: tempo} = await wholeRun({seed: 5, start: 80, focus: 'reading', key: 'C'}, 10, n => n === 8);
  assert.equal(tempo.map(c => Math.round(60 / c.per)).join(' '), '80 80 86 86 92 92 98 98 104 95');
  // who takes three seconds to find a note has the time for it, on the same road
  for (const focus of FOCUSES) {
    const go = async look => {
      save.chase = {look};
      return (await wholeRun({seed: 11, start: 80, focus, key: 'C'}, 30)).came;
    };
    const slow = await go(3),
      road = came => came.map(c => `${c.id} ${c.keys}`);
    assert.deepEqual(road(slow), road(await go(undefined)), 'the same signs');
    slow.forEach((c, n) => {
      if (!n || c.id !== 'lanes' || c.blank?.slice(1).every(Boolean)) return;
      const secs = (c.placed - slow[n - 1].beat) * c.per;
      assert.ok(secs >= 4.5, `${focus} ${n}: ${secs} seconds`);
    });
  }
  // and who takes two seconds for the first note of a sign, and a little for each one after it, rides on and on
  save.chase = {runs: [{}]};
  const {came: steady} = await wholeRun({seed: 5, start: 80, focus: 'scales', key: 'C'}, 40, undefined, false, 2);
  assert.equal(steady.length, 40);
  // three hits in a row: in the very first run the van is not there for the first two
  const vans = async chase => {
    save.chase = chase;
    return (await wholeRun({seed: 5, start: 80, key: 'C'}, 4, () => true)).came.map(c => c.van);
  };
  assert.deepEqual(await vans({}), ['none', 'none', 3, 1]);
  assert.deepEqual((await vans({runs: [{}]})).slice(0, 3), [3, 2, 0]);
  save.chase = {};
  // the page after it says what was practised
  const ends = async (focus, wrongAt) => {
    setKeys(2, 0); // a clean run brings a key further
    const {facts} = await wholeRun({seed: 5, start: 80, focus, key: 'G', secs: 60}, 99, wrongAt);
    return facts.practised;
  };
  assert.match(await ends('scales'), /^G major, right hand: (\d) of \1 scale runs clean\.$/);
  // one ramp lost, one wall missed. How many there are in a minute goes by how fast you read the lanes between them
  const lost = (said, what) => {
    const [, clean, all] = said.match(what);
    assert.ok(+all >= 3 && +clean === all - 1, said);
  };
  lost(await ends('scales', n => n === 2), /^G major, right hand: (\d+) of (\d+) scale runs clean\.$/);
  lost(await ends('chords', n => n === 3), /^Chords in G major: (\d+) of (\d+) chords clean\.$/);
  assert.match(await ends('mix'), /^G major, right hand: (\d+) of \1 scale runs? clean, (\d+) of \2 chords clean\.$/);
  assert.match(await ends('reading'), /^Chords in G major|^$/);
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('the chase: a free run ends in the next town, and the van closes in on the way', async () => {
  const was = structuredClone(save),
    free = {seed: 5, start: 80, focus: 'scales', key: 'C', secs: 90, goal: true};
  save.open = 1;
  setKeys(2, 0);
  save.chase = {best: 9999};
  const {came, facts, secs} = await wholeRun(free, 199, undefined, true);
  assert.ok(facts.won && facts.why === 'time', facts.why);
  assert.ok(secs >= 90 && secs < 110, `${secs} seconds`);
  assert.equal(facts.passed, came.length, 'the last obstacle is passed too');
  assert.equal(facts.boosts, 0);
  // the van as it was once you were past the 5th and the 12th
  assert.ok(came[12].van < came[5].van, `${came[5].van}, then ${came[12].van}`);
  assert.equal(save.chase.ride, facts.metres, 'the first one is the best, whatever came before');
  assert.equal(save.chase.best, 9999);
  // who is caught has not won, and a run with a time but no goal is none of the free ones
  assert.equal((await wholeRun(free, 199, () => true)).facts.won, false);
  const {ride} = save.chase,
    day = await wholeRun({...free, goal: false, secs: 120}, 199);
  assert.ok(day.facts.why === 'time' && !day.facts.won && day.facts.metres > ride);
  assert.equal(save.chase.ride, ride);
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('the chase: a way up of the scale waits for the way down of the next free run, and the two are one round', async () => {
  const {fire} = await import('../js/chase/bus.js'),
    {today} = await import('../js/state.js'),
    was = structuredClone(save),
    // no other test counts rounds in this key, and those of a day add up
    free = {seed: 5, start: 80, focus: 'scales', key: 'A', secs: 90, goal: true},
    // the first ramp of a run that nobody finishes
    first = async more => (await wholeRun({...free, ...more}, 3)).came[2].keys.split(' ').length;
  save.open = 1;
  setKeys(2, 0);
  save.chase = {};
  // five notes, the way up, and then nothing until the van is there
  const one = (await wholeRun(free, 199, n => n > 5)).facts;
  assert.equal(one.counted.words, 'The way up is done. The way down makes it a round.');
  assert.deepEqual(save.chase.half, [today(), 'A', 'r']);
  // not for another key, the route of the day, a run for something else, another hand or another day
  assert.equal(await first({key: 'E'}), 5);
  assert.equal(await first({goal: false}), 5);
  assert.equal(await first({focus: 'mix'}), 5);
  for (const half of [
    ['2020-01-01', 'A', 'r'],
    [today(), 'A', 'l'],
  ]) {
    save.chase.half = half;
    assert.equal(await first(), 5);
  }
  save.chase.half = [today(), 'A', 'r'];
  // missed, it still waits
  await wholeRun(free, 199, () => true);
  assert.deepEqual(save.chase.half, [today(), 'A', 'r']);
  const {came, facts} = await wholeRun(free, 199, n => n > 2);
  assert.match(came[2].keys, /^A\d G#\d F#\d E\d D\d C#\d B\d A\d$/);
  assert.equal(facts.counted.words, '1 of 3 rounds for your A major scale today.');
  assert.deepEqual(save.chase.half, [today()], 'it is used up');
  assert.equal(await first(), 5);
  // a way down alone is no half
  const run = {key: 'E', n: 0, level: 0, start: 80, focus: 'scales', goal: true, facts: {metres: 0, best: 0}}, // prettier-ignore
    zeros = Array(8).fill(0),
    it = {kind: {id: 'leap'}, scale: true, notes: zeros, ids: [7, 8, 9, 10, 11, 12, 13, 14], offs: zeros, gaps: [], every: 1}; // prettier-ignore
  fire('begin', {run});
  fire('pass', {run, it: {...it, slips: 0, off: null}, clean: true});
  fire('over', {run, facts: run.facts});
  assert.match(run.facts.counted.words, /^The scale up and down, clean and even/);
  assert.deepEqual(save.chase.half, [today()]);
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('the sprint: an even race with one wrong key is a ghost that is read back, also a fast one, and a ragged or a wrong one is none', async () => {
  const {ghostOf, key, result, sprint} = await import('../js/chase/sprint-rules.js'),
    {SC1} = await import('../js/content/scales.js'),
    was = structuredClone(save),
    p = {...SC1[0], side: 'r'},
    // step(i): milliseconds after note i. wrong: before these notes comes a wrong key
    race = (step, wrong = []) => {
      const s = sprint(p);
      let t = 1000;
      for (let i = 0; i < s.all; i++) {
        const [{m}] = p.ev[i % p.ev.length].n;
        if (wrong.includes(i)) {
          key(s, m + 1, t);
          t += 600;
        }
        key(s, m, t);
        t += step(i);
      }
      return result(s);
    };
  // its times are rounded to tenths of a second, so some steps of a fast one are 0
  for (const ms of [80, 130, 200, 400]) {
    save.chase = {};
    assert.ok(race(() => ms, [20]).kept, `${ms} milliseconds`);
    assert.equal(ghostOf(p)?.length, 45, `${ms} milliseconds, read back`);
  }
  const before = structuredClone(save.chase.ghost),
    ragged = race(i => (i % 3 === 2 ? 500 : 100)),
    wrong = race(() => 300, [5, 20]);
  assert.ok(ragged.by > 0 && !ragged.kept);
  assert.ok(wrong.by > 0 && !wrong.kept && wrong.slips === 2);
  assert.deepEqual(save.chase.ghost, before);
  assert.ok(race(() => 300).kept);
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('the chase: how long you take to find a note is kept, and one run moves it by a third', async () => {
  const {fire} = await import('../js/chase/bus.js'),
    was = structuredClone(save),
    sign = {low: false, notes: [{s: 'C4'}]};
  await import('../js/chase/features.js');
  save.chase = {};
  const look = (many, took) => {
    const run = {key: SC1[0], n: 0, level: 0, start: 80, focus: 'reading', lane: 1, facts: {metres: 0, best: 0}};
    fire('begin', {run});
    for (let i = 0; i < many; i++) {
      fire('sign', {run, it: {free: [0]}, list: [sign, null, null]});
      fire('right', {run, it: {free: [0]}, sign, note: sign.notes[0], took});
    }
    fire('over', {run, facts: run.facts});
    return save.chase.look;
  };
  assert.equal(look(5, 2.5), undefined, 'too few looks');
  assert.equal(look(6, 2.5), 1.9);
  assert.equal(look(6, 1), 1.6);
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
test('the chase: in a run for chords the walls carry a real tune after the changes, and only the changes are a round', async () => {
  const {notesAt, tuneFor} = await import('../js/chase/walltune.js'),
    {fire} = await import('../js/chase/bus.js'),
    {changes} = await import('../js/chase/inkey.js'),
    {seeded} = await import('../js/chase/road.js'),
    was = structuredClone(save),
    names = new Set();
  for (const key of SC1)
    for (let i = 0; i < 8; i++) {
      const tune = tuneFor({key, rnd: seeded(i)});
      if (key.of.endsWith('m')) {
        assert.equal(tune, undefined, 'none fits a minor key yet');
        continue;
      }
      const own = changes(key, 0, 0).chords.map(c => c.name);
      assert.equal(tune.chords.length, 8);
      assert.ok(
        tune.chords.every(c => own.includes(c)),
        `${tune.name} in ${key.of}`,
      );
      assert.equal(tune.notes.at(-1).m % 12, key.ev[0].n[0].m % 12, 'it ends on the key note');
      assert.notEqual(tuneFor({key, rnd: seeded(i), tune}).name, tune.name, 'the other one comes next');
      names.add(tune.name);
      // each note once, from what leads in to the end of bar 8, wherever the first wall stands
      const at = k => ({tune, k, beat: 40 + 4 * k}),
        heard = [notesAt(at(0), 39), ...Array.from({length: 32}, (_, b) => notesAt(at(b >> 2), 40 + b))].flat();
      assert.deepEqual(heard.map(n => [n.m, n.p]), tune.notes.map(n => [n.m, n.p])); // prettier-ignore
      assert.ok(heard.every(n => n.on >= 0 && n.on < 1));
    }
  assert.equal(names.size, 2);
  const songs = {'Jingle Bells': 'C C C C F C G C', 'Oh! Susanna': 'C C C G C C G C'};
  for (let level = 0; level <= 5; level++) {
    setKeys(level);
    const {came} = await wholeRun({seed: 3 + level, start: 80, focus: 'chords', key: 'C'}, 34),
      walls = came.slice(8, 16);
    assert.ok(walls.every((c, k) => c.id === 'wall' && c.k === k && (!k || c.beat - walls[k - 1].beat === 4)));
    assert.equal(walls.map(c => c.chord.replace('7', '')).join(' '), songs[walls[0].tune]);
    assert.notEqual(came[24].tune, walls[0].tune);
    // both halves in the place of the hand that the changes before them had
    for (const c of walls) assert.ok(came.slice(2, 6).some(d => d.keys === c.keys));
  }
  // clean walls of a tune are no round, whatever came before them. In a key without a tune they are the changes twice
  setKeys(2);
  const counted = (key, walls) => {
    const run = {key: SC1.find(s => s.of === key), n: 0, level: 0, start: 80, focus: 'chords', facts: {}};
    fire('begin', {run});
    for (const [k, tune] of walls)
      fire('pass', {run, it: {kind: {id: 'wall'}, k, tune, slips: 0, off: null}, clean: true});
    fire('over', {run, facts: run.facts});
    return run.facts.counted.words;
  };
  const eight = tune => Array.from({length: 8}, (_, k) => [k, tune]);
  assert.match(counted('C', eight({})), /^Chord 1, 4, 5 and 1 in a row/);
  assert.match(counted('C', [[0], [1], [2], ...eight({})]), /^Chord 1, 4, 5 and 1 in a row/);
  assert.match(counted('D', [...eight().slice(0, 4), ...eight({})]), /^1 of 3 rounds/);
  assert.match(counted('Dm', eight()), /^2 of 3 rounds/);
  Object.keys(save).forEach(k => delete save[k]);
  Object.assign(save, was);
});
// a run through the deck, where you play one of the signs at each obstacle. say(n, signs): looks at them
async function deckRun(seed, key, say, focus = 'reading') {
  const {signs} = await import('../js/chase/deck.js'),
    {seeded} = await import('../js/chase/road.js'),
    {task} = await import('../js/chase/route.js'),
    rnd = seeded(seed),
    run = {rnd, key, focus, last: '', lane: 1, facts: {}},
    tune = [];
  let end;
  for (run.n = 0; run.n < 40; run.n++) {
    if (task(run).kind !== 'lanes') continue;
    const free = [0, 1, 2].filter(l => l !== run.lane).slice(run.n % 2),
      s = signs(run, {free});
    assert.equal(s.length, 3);
    for (const [i, a] of s.entries()) {
      assert.ok(a.notes.every(Boolean) && a.notes.length === s[0].notes.length);
      assert.ok(a.notes[0].s[0] !== run.last && !(end && (a.notes[0].m - end.m) % 12 === 0), 'not the last key again');
      assert.ok(
        s.slice(i + 1).every(b => (a.notes[0].m - b.notes[0].m) % 12),
        'the first key tells which sign you mean',
      );
    }
    say(run.n, s, free);
    run.lane = free.find(l => s[l].mark || s[l].k !== s[(l + 1) % 3].k) ?? free[0];
    const to = s[run.lane];
    if (to.mark) tune.push(...to.notes.map(n => n.id));
    to.done = to.notes.length;
    end = to.notes.at(-1);
    run.last = end.s[0];
  }
  return {run, tune: tune.join(' ')};
}
test('the signs of the chase: what you read, the bars you missed, and tunes you know in the key of the run', async () => {
  const {SC1} = await import('../js/content/scales.js'),
    key = of => SC1.find(s => s.of === of),
    was = structuredClone(save),
    put = x => (Object.keys(save).forEach(k => delete save[k]), Object.assign(save, structuredClone(was), x));
  // a beginner: five notes, one at a time, and no tune
  put({fin: {}, pd: {}, mode: {}, chase: {}, rs: undefined, rp: 0, rpOwn: undefined, mine: {}, last: {}});
  for (let i = 0; i < 40; i++) {
    const {run} = await deckRun(i, key('C'), (n, s) =>
      assert.ok(
        s.every(x => !x.low && !x.k && x.notes.every(a => a.step >= 28 && a.step <= 32) && (n > 12 || !x.notes[1])),
      ),
    );
    assert.deepEqual(run.facts, {});
  }
  // one who has come far, in keys with sharps and with flats
  const lessons = Object.fromEntries(LESSONS.map(l => [l.id, Object.fromEntries(l.parts.map((_, i) => [i, 1]))])),
    far = {pd: lessons, rs: [8, 0], rp: 3, rpOwn: undefined, mine: {}, last: {nowell: '2026-01-02', L1b: '2026-01-01'}};
  const starts = {slow: 0, other: 0};
  for (const [of, ode] of [
    ['E', 'G#4 G#4 A4 B4 B4 A4 G#4 F#4 E4'],
    ['Ab', 'C5 C5 Db5 Eb5 Eb5 Db5 C5 Bb4 Ab4'],
  ]) {
    const names = key(of).ev.map(e => e.n[0].s);
    for (let i = 0; i < 60; i++) {
      put({
        ...far,
        fin: {L1b: 1, L3b: 1},
        mode: {nowell: {slips: [1]}, L1b: {slips: [2]}},
        chase: {slow: ['hD#', 'hEb']},
      });
      const missed = [];
      const {run, tune} = await deckRun(i, key(of), (n, s, free) => {
        const m = s.findIndex(x => n < 4 && x.k === 2);
        if (m >= 0) missed.push(...s[m].notes.map(a => a.id)) && assert.ok(free.includes(m), 'in an open lane');
        if (n < 4) return;
        for (const x of s.filter(x => x.k !== 2)) {
          assert.equal(x.k, key(of).k);
          assert.ok(x.mark || x.notes.every(a => names.includes(a.s)), 'the notes of the scale');
          if (!x.mark && !x.low) starts[['D#', 'Eb'].includes(x.notes[0].s) ? 'slow' : 'other']++;
        }
      });
      assert.ok(tune.startsWith(ode), `${of}: ${tune}`);
      const bar = byId('nowell').ev.filter(e => barNo(byId('nowell'), e.p) === 1).map(e => e.n.at(-1).id); // prettier-ignore
      assert.ok(missed.length && bar.join(' ').startsWith(missed.join(' ')), `the bar as written: ${missed}`);
      assert.deepEqual([run.facts.missed, run.facts.tune], ['The First Noel', 'Ode to Joy']);
      const again = await deckRun(i, key(of), () => {});
      assert.equal(again.run.facts.missed, undefined, 'the same bars come once');
    }
  }
  assert.ok(starts.slow > (1.6 * starts.other) / 6, 'a note you are slow on begins more of them');
  put({});
});
test('the signs of the chase: pieces of the scale, and chords by their names', async () => {
  const was = save.keys;
  for (let i = 0; i < 24 * 6; i++) {
    const key = SC1[i % 24],
      level = Math.floor(i / 24),
      scale = signKeys(key.ev.slice(0, 7).map(e => e.n[0]));
    setKeys(level);
    await deckRun(i, key, (n, s) => {
      for (const {notes, ids, k, over, under, low} of s) {
        const way = notes[1].step - notes[0].step;
        assert.ok(notes.length === (n < 4 ? 3 : n < 10 ? 4 : 5) && Math.abs(way) === 1 && k === key.k);
        assert.ok(notes.every((x, j) => scale.includes(x.m % 12) && (!j || x.step - notes[j - 1].step === way)));
        assert.ok(ids.length === notes.length && (over || under)[0] && low === ['l', 'r'].includes('rlrlbb'[level]) && 'rlrlbb'[level] === 'l' || !low); // prettier-ignore
      }
    }, 'scales'); // prettier-ignore
    await deckRun(i, key, (n, s) => {
      assert.deepEqual(s.map(x => x.num).sort(), [1, 4, 5]); // prettier-ignore
      for (const {num, notes, chord} of s) {
        const root = {1: 0, 4: 3, 5: 4}[num];
        assert.deepEqual(signKeys(notes).sort(), [0, 2, 4].map(d => scale[(root + d) % 7]).sort()); // prettier-ignore
        assert.ok(chord.startsWith(key.ev[root].n[0].s) && notes.every((x, j) => !j || x.m > notes[j - 1].m));
      }
    }, 'chords'); // prettier-ignore
    await deckRun(i, key, () => {}, 'mix');
  }
  save.keys = was;
  save.from = undefined;
});
test('the chase: the band stays in the key of the run', async () => {
  const {bars, chordAt} = await import('../js/chase/beat.js'),
    {SC1} = await import('../js/content/scales.js'),
    {chordOf, pc} = await import('../js/music.js');
  for (const key of SC1) {
    const scale = new Set(key.ev.map(e => e.n[0].m % 12));
    for (const ch of bars(key))
      for (const m of [0, chordOf(ch).mid, 7]) assert.ok(scale.has((pc(ch) + m + 12) % 12), `${ch} in ${key.of}`);
  }
  // under a wall it plays the chord of the wall, and on to the next one
  const gone = {chord: {name: 'F'}, beat: 16},
    it = {chord: {name: 'G'}, beat: 20},
    at = b => chordAt({it, gone, key: SC1[0]}, b);
  assert.deepEqual([16, 19, 20, 23, 24].map(at), ['F', 'F', 'G', 'G', 'F']);
});
test('the ear tunnel: what is heard is in reach, and comes three times', async () => {
  const {HEAR, room, tune} = await import('../js/chase/ear.js'),
    {gap, seeded} = await import('../js/chase/road.js'),
    {up} = await import('../js/chase/key.js'),
    {default: tunnel} = await import('../js/chase/kinds/tunnel.js');
  const {open} = save;
  save.open = 0;
  assert.ok(!tunnel.comes({n: 9}), 'not before you play by ear in the warm-up');
  save.open = 1;
  assert.deepEqual([1, 5, 9, 11, 17].filter(n => tunnel.comes({n})), [9, 17]); // prettier-ignore
  save.open = open;
  EARS.forEach((_, step) => {
    for (let i = 0; i < 200; i++) {
      const key = SC1[i % SC1.length],
        {notes, shown} = tune({key, rnd: seeded(i)}, step),
        at = notes.map(n => up(key).indexOf(n));
      assert.equal(notes.length, [1, 1, 2, 2, 3, 3][step]);
      assert.ok(at.every((d, k) => d >= 0 && d < 5 && d !== at[k - 1]));
      if (step < 4) assert.ok(at.every((d, k) => !k || Math.abs(d - at[k - 1]) === 1));
      assert.deepEqual(shown, notes.map((_, k) => !k && notes.length > 1)); // prettier-ignore
      const n = 9 + 8 * (i % 3),
        beats = gap(n) + room(n, i);
      assert.ok((i + beats) % 4 === 0 && beats > HEAR + 2 && beats < HEAR + 7);
    }
  });
});

test('the three left hands of Ode to Joy go under the same tune, end on the same chord, and are in the songbook once', async () => {
  const [{FACES}, {SONGBOOK}] = await Promise.all([
      import('../js/content/studio.js'),
      import('../js/content/pieces.js'),
    ]),
    hand = (p, lh) => p.ev.flatMap(e => e.n.filter(n => left(p, n) === lh).map(n => `${e.p} ${n.m} ${n.len ?? e.d}`)),
    [block, broken, rocking] = FACES;
  assert.deepEqual(
    FACES.map(p => p.id),
    ['odeBlock', 'odeBroken', 'odeRock'],
  );
  for (const p of FACES) {
    assert.equal(byId(p.id), p);
    assert.deepEqual(hand(p, false), hand(rocking, false), p.id);
    assert.deepEqual(hand(p, true).slice(-3), ['30 48 2', '30 52 2', '30 55 2'], p.id);
    assert.deepEqual(p.h, rocking.h, p.id);
  }
  assert.deepEqual(
    FACES.map(p => new Set(hand(p, true).map(x => x.split(' ')[0])).size),
    [10, 31, 61],
  );
  assert.ok(!block.parts && !broken.parts);
  assert.deepEqual(
    SONGBOOK.filter(p => FACES.some(x => x.id === p.id)).map(p => p.id),
    ['odeRock'],
  );
});
test('the four-chord loop: the same chords in three styles, and a tune of eight bars over it before your solo', async () => {
  const [{STYLES}, {SONGBOOK}] = await Promise.all([import('../js/content/pop.js'), import('../js/content/pieces.js')]),
    loop = byId('L26a'),
    keys = p => p.ev.map(e => [e.p, e.d, e.n.map(n => n.m)]);
  assert.ok(loop.styles, 'they follow it');
  assert.deepEqual(
    STYLES.map(p => [p.feel, p.groove, !!p.swing, p.bpm]),
    [
      ['Pop', 'pop', false, 80],
      ['Shuffle', 'shuffle', true, 80],
      ['Slow song', 'quiet', false, 60],
    ],
  );
  for (const p of STYLES) {
    assert.equal(byId(p.id), p);
    assert.deepEqual([keys(p), p.h], [keys(loop), loop.h], p.id);
    assert.ok(!SONGBOOK.some(x => x.id === p.id), p.id);
  }
  const p = byId('L26c'),
    of = lh => p.ev.flatMap(e => e.n.filter(n => left(p, n) === lh).map(n => ({bar: barNo(p, e.p), ...n}))),
    tune = of(false),
    solo = p.jam.notes.split(' ');
  assert.equal(p.src, 'Written for the game');
  assert.doesNotMatch(p.t, /jam/, 'it has a name of its own');
  assert.deepEqual([...new Set(tune.map(n => n.bar))], [0, 1, 2, 3, 4, 5, 6, 7, 16], 'eight bars, and the last one');
  assert.deepEqual(p.jam.bars, [8, 9, 10, 11, 12, 13, 14, 15]);
  assert.ok(
    tune.every(n => solo.includes(n.s.replace(/\d/, ''))),
    'the solo has the notes of the tune',
  );
  assert.equal(new Set(tune.map(n => n.m)).size, 5, 'one place of the hand');
  assert.deepEqual(
    of(true).map(n => n.s.replace(/\d/, '')),
    p.h.map(ch => ch.replace('m', '')),
    'one low note for each name',
  );
  for (const s of sections(p)) {
    const yours = s.ev.flatMap(e => e.n.filter(n => s.one !== 'l' || left(s, n)));
    assert.ok(yours.length <= 12, `${s.t}: ${yours.length} notes`);
  }
});
test('the songbook: no new tune asks for a key, a time, a length of note, a hand or the pedal before a lesson had it, and every tune has its place', async () => {
  const {SONGBOOK} = await import('../js/content/pieces.js'),
    {asks, taughtAt} = await import('../js/content/asks.js'),
    had = new Set();
  // your own song and your riff have no notes yet
  const tunes = SONGBOOK.filter(p => !['own', 'riff'].includes(p.id) && !p.added);
  LESSONS.forEach((l, i) => {
    for (const p of l.parts) if (p.ev) asks(p).forEach(x => had.add(x));
    for (const {id, t} of tunes.filter(p => taughtAt(p.id) === i)) {
      const early = [...asks(byId(id))].filter(x => !had.has(x));
      assert.deepEqual(early, [], `${t} comes with lesson ${i + 1}, and asks for this`);
    }
  });
  for (const {id, t} of tunes)
    assert.ok(taughtAt(id) < LESSONS.length, `${t} has no place: see AFTER in js/content/asks.js`);
});
