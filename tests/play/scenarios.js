// What the tests play. Each scenario starts from a fresh browser, stands alone, and stops when a must() is not so. t is the helper made in record.js.
// Keep it small: one scenario for each thing a player would miss at once. A new lesson, tune or venue needs none: tests/content.test.js checks those.
// store: the saved data to start with. size: the window (808 by 336 if left out). calm: the phone asks for no motion. cfg: what the fake phone has.
// bleFails: how each try for a Bluetooth keyboard fails.
// front: it begins on the first screen, with the three signs. The others begin on the road.
// full: only for npm run compare.
import {KEY, PAGE, SEL} from './selectors.js';
import {growing, sections} from '../../js/content/sections.js';
import {barNo} from '../../js/music.js';
import {LIST} from '../../js/renumber.js';
import {SONG as FILE} from '../song.js';
import {
  byId,
  CH,
  EARLINES,
  tuneOf,
  HALL,
  LAYERS,
  LINES,
  READ,
  SC1,
  SONGBOOK,
  LESSONS,
  lengths,
  nextPart,
  short,
  PARTS,
  VENUE,
} from './content.js';
const J = o => JSON.stringify(o),
  UP = {width: 390, height: 720},
  WIDE = {width: 1440, height: 900};
// the lesson that has a piece, and how many lessons there are up to the gig of venue v: their numbers move when one goes in between
const at = piece => LESSONS.find(l => l.parts.some(p => p.id === piece)).id;
const upTo = v => VENUE.slice(0, v + 1).flatMap(x => x.ids).length;
// bandName: asked already, and skipped. Only the scenarios that are about the name leave it out
const NEW = {ob: 1, piece: 'L1', best: {}, read: {}, slow: 1, list: LIST, bandName: ''};
const SEASONED = {
  ...NEW,
  piece: at('L1a'),
  rp: 1,
  best: {C1: 80, G1: 70, L1b: 80, chC: 60, L1a: 60},
  read: {C4: 1.1, 'F#4': 4, G2: 6},
  fin: {L1b: 1},
  pd: {L1: {0: 1, 1: 1}, [at('L1a')]: {0: 1}},
  flag: {beat: 1},
  gig: {0: 7},
  mode: {},
  hist: {
    read: [
      ['2026-01-10', 3.1],
      ['2026-01-12', 2.4],
    ],
    scale: [['2026-01-12', 70]],
    line: [],
  },
};
// riffed: the riff after the garage was offered, so it is no part of a sitting
const FULL = {
  ...SEASONED,
  flag: {beat: 1, chords: 1, scales: 1},
  star: {gig0: 2},
  open: VENUE.length - 1,
  riffed: 1,
};
// a song of your own, written and rehearsed in every style
const SONG = {
  song: {h: ['C', 'F', 'G', 'C'], tune: Array.from({length: 16}, (_, i) => [2 * i, 2, [64, 67, 65, 62][i % 4]])},
  fin: {own: 1, 'own-jazz': 1, 'own-pop': 1, 'own-classical': 1, 'own-hall': 1},
};
// a riff of two bars, and the same with two more
const RIFF = {
    h: ['C', 'G'],
    tune: [
      [0, 1, 64],
      [1, 1, 65],
      [2, 2, 67],
      [4, 2, 62],
      [6, 2, 67],
    ],
  },
  GROWN = {
    h: ['C', 'G', 'F', 'C'],
    tune: [...RIFF.tune, [8, 1, 65], [9, 1, 64], [10, 2, 60], [12, 2, 64], [14, 2, 60]],
  };
// a piece put on the page, with its Play button
const choose = async (t, id) => {
  await t.evalIn(async id => (await import('/js/screens/home.js')).choose(id), id);
  await t.adv(100, 'choose ' + id);
};
// A player of its own speed: beat seconds a beat as printed, so in swing its pairs are even. The first note after a count-in is on the beat, and then each comes when this player is ready. The speaker is 30 ms late, and the message takes 6.
// stops: what each stop says. led: did the band lead all the way? per: its speed at the end
const ownSpeed = (t, beat) =>
  t.evalIn(async beat => {
    const [state, sound] = await Promise.all([import('/js/state.js'), import('/js/sound.js')]),
      stops = [];
    let led = true,
      per = 0;
    for (let guard = 0; state.g && guard < 9; guard++) {
      const {g} = state,
        from = g.t0,
        on = () => state.g === g && g.t0 === from;
      let at = from + g.ev[g.i0].p * g.per + 0.036;
      per = g.per;
      for (const e of g.ev.slice(g.i0)) {
        while (on() && sound.ctx.currentTime < at) await robot.advance(10);
        if (!on()) break;
        led &&= g.lead;
        for (const n of e.n) await robot.press(n.m);
        at += (g.ev[g.ev.indexOf(e) + 1]?.p - e.p) * beat;
      }
      for (let i = 0; on() && i < 500; i++) await robot.advance(20);
      if (state.g) stops.push(document.querySelector('#turn').textContent);
    }
    return {stops, led, per};
  }, beat);
// the minute of the chase that opens the warm-up: only its own scenario plays it
const passChase = async t => {
  if ((await words(t, '#warm .tell h2')) === 'A minute of the chase') await t.tap('warmSkip');
};
// the page before a piece of the songbook: what it says, and that it has no button to hear it, where you read
const pageOf = async (t, id) => {
  await t.evalIn(async id => (await import('/js/play/rehearsal.js')).practise(id), id);
  await t.adv(500, 'the page of ' + id);
  return words(t, SEL.warm);
};
const toRead = async (t, id, ...what) => {
  const page = await pageOf(t, id);
  for (const x of what) must(`"${x}" in: ${page}`, page.includes(x));
  must('no words of a tune: ' + page, !/whole piece|with the band/.test(page));
  must('and it can not be heard first', !(await shown(t, '#warm [data-w=hear]')));
};
// from the first screen to the warm-up of the rehearsal, and to the lesson that comes next on the road
const warmUp = async t => {
  await t.enter('daily');
  await t.tap('warmup');
  await passChase(t);
};
// past the line to read or the tune by ear of the day, when it is what comes next
const passTurn = async t => {
  const next = await t.evalIn(async () => {
    const {now} = await import('/js/play/part.js');
    return ['read', 'ear'].includes(now?.parts[now.k]?.as?.[0]);
  });
  if (next) await t.tap('warmSkip');
};
const lesson = async t => {
  await t.road();
  await t.tap('big'); // the place
  await t.tap('big');
  await passTurn(t);
};
// two keys for the warm-up, G before D, and from its first page to the page of G
const TWOKEYS = {
  best: {},
  keys: {G: {level: 2, day: '2026-01-10'}, D: {level: 2, day: '2026-01-12'}},
  mode: {G1: {bpm: 70}},
};
const toKey = async t => {
  await warmUp(t);
  const comes = () => words(t, '#warm .tell h2');
  for (let i = 0; i < 9 && (await comes()) !== 'G major scale'; i++) await t.tap('warmSkip');
};
// a choice on the pause panel
const set = async (t, ...what) => {
  await t.tap('settings');
  for (const w of what) await t.tap(w);
};
// a stop on the road of venue v, which may not be the one that is up
const playStop = async (t, v, id) => {
  if (!(await t.all('[data-stop]', 'stop')).includes(id)) {
    if (!(await t.all('[data-stop]', 'stop')).includes('at' + v)) await t.tap('homeBtn');
    await t.tap(SEL.stop('at' + v));
  }
  await t.tap(SEL.stop(id));
};
// how many laps of the scale that is over were steady
const steadyLaps = t => t.evalIn(async () => (await import('/js/play/finish.js')).grown.steady);
// The scene that opens a gig. The first time a tap ends it and its next button goes on, later one tap does.
const opened = async t => {
  must('the gig opens with a scene, and nothing starts under it', (await shown(t, SEL.scene)) && !(await running(t)));
  await t.tap('scene');
  if (await shown(t, SEL.scene)) await t.tap('sceneNext');
};
// a gig up to its opening: the two tunes that are chosen already, or those given
const toGig = async (t, v, ...ids) => {
  await playStop(t, v, 'gig' + v);
  for (const id of ids) {
    await t.tap(SEL.tune(id));
    must('your keys are off while a tune is tried', !(await keySounds(t, 60)));
  }
  await t.tap('playSet');
  await t.tap('warmSkip'); // the refresher
};
const playGig = async (t, v, ...ids) => {
  await toGig(t, v, ...ids);
  await opened(t);
};
// the last note of a gig with a crowd is over: it claps, and a tap leads to the result
const clapped = async t => {
  must(
    'the crowd claps before the result',
    (await shown(t, SEL.scene)) && (await t.evalIn(() => document.querySelector('#res').hidden)),
  );
  await t.tap('scene');
  must('and then it is counted', /^\d+ of \d+ stayed to the end\./.test(await words(t, '#res .stayed')));
};
// one step of a lesson, and from there on to the next ones
const playStep = async (t, id, k) => {
  await t.evalIn(
    async ([id, k]) => {
      const [{start}, {LESSONS}] = await Promise.all([
        import('/js/play/rehearsal.js'),
        import('/js/content/lessons.js'),
      ]);
      start(
        LESSONS.find(l => l.id === id),
        k,
      );
    },
    [id, k],
  );
  await t.adv(50, `step ${k} of ${id}`);
};

// Your blues solo, from its first note to its result. All the way the keyboard is clear of the low notes of your line and of the next.
const playSolo = async t => {
  const ms = 60000 / byId('L23c').bpm;
  await choose(t, 'L23c');
  await t.tap('play');
  await t.adv(6 * ms);
  must('the keys of the solo are lit', (await words(t, '#keys')).split('•').length === 13);
  const [seen, hidden] = await t.evalIn(async half => {
    const [{g}, {onPage}] = await Promise.all([import('/js/state.js'), import('/js/draw/sheet.js')]),
      hidden = new Set();
    let seen = 0;
    const look = () => {
      const k = document.querySelector('#keys').getBoundingClientRect(),
        lines = [...document.querySelectorAll('#score .sys')],
        bar = document.querySelectorAll('#score .bar')[onPage(g.p, [g.turn])[0]],
        L = lines.indexOf(bar.closest('.sys'));
      for (const e of lines.slice(L, L + 2).flatMap(s => [...s.querySelectorAll('.ev')])) {
        const r = e.getBoundingClientRect();
        if (!r.width || !e.querySelector('ellipse.low')) continue;
        seen++;
        if (r.left < k.right && r.right > k.left && r.top < k.bottom && r.bottom > k.top)
          hidden.add(`note ${e.dataset.i} in bar ${g.turn}`);
      }
    };
    for (let i = 0; robot.has('#stage.jam') && i < 200; i++) {
      look();
      await robot.press([60, 63, 65, 66, 61, 70, 72, 75][i % 8], 80, 100);
      await robot.advance(half - 100);
    }
    return [seen, [...hidden]];
  }, ms / 2);
  must('the low notes are free: ' + hidden, seen > 0 && !hidden.length);
  must('the keys go when it is over', !(await shown(t, '#keys')));
  await t.evalIn(() => Promise.all([robot.press(48), robot.press(60)]));
  await t.adv(300, 'after');
  must('no slips', (await resultOf(t)).slips === 0);
};

const OFF = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(n => [n, 'wrong'])); // some are lost where the key above is the note before
const toTheDream = async t => {
  await t.tap('obDream');
  await t.adv(900, 'the orchestra plays');
  await t.tap('orchestra');
};
// Play the whole dream. good(id): is this part played well? id: a piece, or the hand position of a reading line. Returns the ids.
const dream = async (t, good) => {
  const res = [],
    ids = [];
  for (let next; (next = nextPart(res));) {
    const id = PARTS[next.sec][next.rung],
      read = next.sec === 3,
      ok = good(id);
    await t.play(read ? 'line' : 'drill', {
      tag: `play ${id}`,
      beat: 800,
      every: 40,
      ...(read ? {} : {dur: lengths(byId(id))}),
      ...(ok ? {} : {slips: OFF}),
    });
    await t.adv(1300, 'on');
    res.push({...next, ok});
    ids.push(id);
  }
  return ids;
};

// ---------- what must be so ----------
const must = (what, ok) => {
  if (!ok) throw new Error('not so: ' + what);
};
const saved = t => t.evalIn(k => JSON.parse(localStorage[k]), KEY);
const words = (t, s) => t.evalIn(s => document.querySelector(s).textContent, s);
const shown = (t, s) => t.evalIn(s => !!document.querySelector(s)?.checkVisibility(), s);
// what is said of notes that always come late, while the delay was not measured and there is no drummer yet
const LATE =
  'Your notes come a little after the beat. If your piano or speaker has no wire, check its delay. If not, play with the click, not after it.';
// the check of the delay is open: eight taps, each so many ms after its click
const tapAlong = (t, late) =>
  t.evalIn(async late => {
    const delay = await import('/js/piano/delay.js'),
      sound = await import('/js/sound.js');
    for (let i = 0; i < 100 && !delay.first; i++) await robot.advance(20);
    for (const [i, by] of late.entries()) {
      // four clicks to listen to. The speaker is 30 ms late, and the message takes 6
      const at = delay.first + (4 + i) * 0.75 + 0.036 + by / 1000;
      await robot.advance((at - sound.ctx.currentTime) * 1000);
      await robot.press(60);
    }
    await robot.advance(1500);
  }, late);
// the page of the piano, or the one with the two choices, is all on the screen
const LOW = [
  [932, 430],
  [814, 337],
];
async function firstFits(t, size) {
  await t.resize(...size);
  const out = await t.evalIn(() =>
    [...document.querySelectorAll('#ob .find > *, #ob .quiz')]
      .filter(e => e.checkVisibility())
      .map(e => [e.textContent.slice(0, 20), e.getBoundingClientRect()])
      .filter(([, r]) => r.top < 0 || r.bottom > innerHeight)
      .map(([what]) => what),
  );
  must(`all of the page fits at ${size}: ${out}`, !out.length);
}
const screen = t => t.evalIn(() => document.body.dataset.at); // home, res, keys, or nothing: the music
const wonStars = t =>
  t.evalIn(() =>
    [...document.querySelectorAll('#res [aria-label$=": star"]')].map(e => e.getAttribute('aria-label').split(':')[0]),
  );
const inert = t => t.evalIn(() => document.querySelector('#app').inert);
const signs = t => t.evalIn(() => document.querySelectorAll('#warm .today > span').length); // of the sitting that is up
const ticked = t => shown(t, '#warm .tell [aria-label="Went well:"]'); // the page after a part that went well
const running = t => t.evalIn(() => document.body.classList.contains('run'));
// Past the encore at the end of a sitting, when it is what comes next
const passEncore = async t => {
  const next = await t.evalIn(async () => {
    const {now} = await import('/js/play/part.js');
    return !!now?.parts[now.k]?.encore;
  });
  if (next) await t.tap((await shown(t, SEL.pass)) ? 'pass' : 'warmSkip');
};
const bigNow = async t => (await t.all(SEL.big, 'stop'))[0];
const slipsSaved = async (t, id) => (await saved(t)).mode[id]?.slips?.length;
const handsDown = t => t.evalIn(() => document.querySelectorAll('#you [class^=b-key]:not([visibility=hidden])').length);
// on every shape of screen: the faces of everybody who joined, and yours, on the stage and clear of the pause button; the others not shown. In the slim strip over two lines of music, hair and chin may be cut a little
const allInSight = async (t, joined) => {
  for (const size of [
    [390, 720],
    [667, 331],
    [1325, 1214],
    [808, 336],
  ]) {
    await t.resize(...size);
    const out = await t.evalIn(() => {
      const box = s => document.querySelector(s).getBoundingClientRect(),
        st = box('#stage'),
        over = [box('#pz')],
        cut = document.body.classList.contains('slim') ? 10 : 0;
      return ['you', 'p0', 'p1', 'p2', 'p3'].map(id => {
        const b = box(`#${id} .b-head`);
        if (!b.width) return 'away';
        const inside =
          b.left >= st.left && b.right <= st.right && b.top >= st.top - 1 - cut && b.bottom <= st.bottom + 6 + cut;
        return inside && !over.some(o => o.left < b.right && o.right > b.left && o.top < b.bottom && o.bottom > b.top);
      });
    });
    must(
      `in sight ${out}, joined ${joined}`,
      out.every((x, i) => (i <= joined ? x === true : x === 'away')),
    );
  }
};
// a tap ends a scene on its last picture, and then nothing moves or sounds any more. Its next button closes it.
const skipScene = async t => {
  await t.tap('scene');
  must('a next button', await shown(t, SEL.sceneNext));
  must(
    'nothing moves after a skip',
    (await t.evalIn(() => document.getAnimations().filter(a => a.effect.target.closest('#scene')).length)) === 0,
  );
  must('nothing changes after a skip', (await changes(t)) === 0);
  await t.cp('the last picture');
  await t.tap('sceneNext');
};
// the lessons up to number n, all played and learned
const doneTo = n => ({
  pd: Object.fromEntries(LESSONS.slice(0, n).map(l => [l.id, Object.fromEntries(l.parts.map((_, k) => [k, 1]))])),
  mine: Object.fromEntries(LESSONS.slice(0, n).map(l => [tuneOf(l).id, 1])),
});
// the same up to the lesson that has a piece, with that one
const through = piece => doneTo(LESSONS.findIndex(l => l.id === at(piece)) + 1);
// the same without the lesson that has a piece, or with only some of its steps
const without = ({pd, mine}, piece, steps = {}) => {
  const l = LESSONS.find(l => l.id === at(piece));
  return {pd: {...pd, [l.id]: steps}, mine: {...mine, [tuneOf(l).id]: undefined}};
};
// n lessons learned and all their tunes played, the first ones longest ago. k: other days, and another tune that comes back
const knowing = (n, k = 0) => {
  const ids = LESSONS.slice(0, n).flatMap(l => l.parts.filter(p => p.ev && !p.kind && !p.loop).map(p => p.id)),
    day = i => new Date(Date.UTC(2026, 0, 11 - ((ids.length - i + i * k * 5) % 90))).toISOString().slice(0, 10);
  return {
    ...doneTo(n),
    open: VENUE.findIndex(v => v.ids.includes(LESSONS[n].id)),
    fin: Object.fromEntries(ids.map(id => [id, 1])),
    last: Object.fromEntries(ids.map((id, i) => [id, day(i)])),
    back: k ? {[ids[(k * 3) % ids.length]]: ['2026-01-01', k % 2]} : {},
  };
};
// the last layers of a big piece, all played
const grown = id => ({layers: Object.fromEntries(LAYERS[id].last.map(p => [p.id, 1]))});
// how often the page is changed while nothing happens for a second
const changes = async t => {
  await t.evalIn(() => {
    window.__seen = 0;
    window.__watch = new MutationObserver(l => (window.__seen += l.length));
    window.__watch.observe(document.body, {subtree: true, childList: true, attributes: true});
  });
  await t.adv(1000);
  return t.evalIn(() => {
    window.__watch.disconnect();
    return window.__seen;
  });
};

const stepNow = t =>
  t.evalIn(() => {
    const c = document.querySelector('#copy');
    return c.hidden ? 'away' : c.dataset.step;
  });
// a new lesson starts with its animation, and then most play their tune: past both
const pastShow = async t => {
  must('the animation first', (await stepNow(t)) === 'watch');
  await t.tap('copyNext');
  if ((await stepNow(t)) === 'whole') await t.tap('copyNext');
};
// wait until the game has played its bit
const heardIt = async t => {
  for (let i = 0; i < 40 && (await stepNow(t)) === 'ear'; i++) await t.evalIn(() => robot.advance(250));
  must('after the bit it is your turn', (await stepNow(t)) === 'hand');
  await t.adv(0, 'your turn');
};
// does key m make a sound of its own? No time goes by, so nothing else can sound
const keySounds = (t, m) =>
  t.evalIn(async m => {
    const before = robot.sounds();
    await robot.press(m, 80, 0);
    return robot.sounds() > before;
  }, m);
// one after the other, without a checkpoint for each
const notes = (t, ...keys) =>
  t.evalIn(async keys => {
    for (const m of keys) {
      await robot.press(m);
      await robot.advance(300);
    }
  }, keys);
const lit = t => t.evalIn(() => !!document.querySelector('#copy .keys [fill="#3fb0a2"]'));
// the hand over the keyboard in the step by ear, or under the staff
const handUp = t => t.evalIn(() => !!document.querySelector('#copy :is(.pic, .low) > .hand svg')?.checkVisibility());
// the music fills the page and the keyboard picture, when it is up, lies clear of the note you are on
const alone = async (t, keysUp) => {
  const [stage, keys, clear, wide] = await t.evalIn(() => {
    const box = s => document.querySelector(s).getBoundingClientRect(),
      k = box('#keys'),
      n = box(robot.has('#score .ev.now') ? '#score .ev.now' : '#score .ev'), // in the count-in no note is marked
      seen = s => document.querySelector(s).checkVisibility();
    return [
      ['#stage > svg', '#prog'].some(seen),
      seen('#keys'),
      !(k.left < n.right && k.right > n.left && k.top < n.bottom && k.bottom > n.top),
      box('#lane').height >= innerHeight - 1,
    ];
  });
  must('no stage beside a reading line', !stage && wide);
  must(`keyboard picture up: ${keys}`, keys === keysUp);
  if (keysUp) must('the keyboard picture is clear of the note', clear);
};

// what the game says about the run that just ended, in numbers. A line and a tune say it in different words.
const resultOf = t =>
  t.evalIn(() => {
    const said = ['big', 'small'].map(id => document.getElementById(id).textContent).join(' '),
      n = re => +(said.match(re)?.[1] ?? NaN),
      [, ok, of] = said.match(/(\d+) of (\d+) notes right first time/) || [];
    return {
      slips: n(/(\d+) slips?/),
      laps: n(/^(\d+) rounds/),
      steady: n(/(\d+)% (?:steady|in time)/),
      first: Math.round((100 * ok) / of),
      stars: document.querySelectorAll('#res [aria-label$=": star"]').length,
    };
  });
// ms a beat at a gig for a tune that is new: it goes there at the first share of its speed
const gigBeat = id => 60000 / (0.7 * byId(id).bpm);
const EVEN_PAIRS = 'Your pairs are even. Make the first one longer: loong-short.';
// one run of a piece, as printed. o: more for the robot, as in page.js
const run = async (t, id, o = {}) => {
  const p = byId(id),
    ms = 60000 / p.bpm;
  await t.evalIn(o => robot.play(o), {dur: lengths(p), beat: ms, ledBeat: ms, every: 1e9, ...o});
  await t.adv(300);
};

export const SCENARIOS = {
  // ---------- first visit, and where the dream puts you ----------
  'first-run': {
    size: UP,
    async run(t) {
      must('what the setup covers is out of reach', await inert(t));
      must('no way past the piano', !(await t.evalIn(() => /Skip/.test(document.querySelector('#ob').innerText))));
      await t.press(60);
      await t.adv(2000);
      must('the browser would ask, so no key is heard yet', await shown(t, SEL.obPiano));
      await t.tap('obPiano');
      must(
        'who is new is asked first, and it says who the test is for',
        /^I'm new to piano.*Find my level.*already read notes/.test(await words(t, '.quiz')),
      );
      // without a piano there is no test yet, and the next visit offers it again
      const firstPage = async () => /piano with a band/.test(await words(t, '#ob h2'));
      await t.reload();
      await t.tap('obPiano');
      await t.plug(false);
      await t.tap('obDream');
      must(
        'no piano, and what to check: ' + (await words(t, '#ob')),
        /No keyboard found/.test(await words(t, '#ob h2')),
      );
      must('with nothing over it', !(await shown(t, SEL.note)));
      await t.reload();
      must('the first page is there again', await firstPage());
      await t.tap('obPiano');
      await toTheDream(t);
      // left before the first right key
      await t.adv(600);
      await t.tap('music');
      must(
        'it says where the test is: ' + (await words(t, SEL.leave)),
        /^Skip test.*later, on your profile/.test(await words(t, SEL.leave)),
      );
      await t.tap('leave');
      must('the two choices again', /^I'm new to piano.*Find my level/.test(await words(t, '.quiz')));
      must('and nothing is stored', !(await t.evalIn(k => JSON.parse(localStorage[k] || '{}').ob, KEY)));
      await t.reload();
      must('and on the next visit', await firstPage());
      await t.tap('obPiano');
      await toTheDream(t);
      await t.play('L1b', {max: 4, beat: 750});
      await t.tap('music');
      await t.tap('leave');
      await t.reload();
      must('it does not come twice', !(await shown(t, SEL.obDream)) && (await screen(t)) === 'home');
      must('and the road is in reach', !(await inert(t)));
      await t.tap('big'); // the place
      await t.tap('big');
      must('under the warm-up page it is not', (await shown(t, SEL.warm)) && (await inert(t)));
      await t.tap('warmBack');
      must('and after it again', !(await inert(t)));
      // who is new goes straight to the first lesson
      await t.evalIn(() => localStorage.clear());
      await t.reload();
      await t.tap('obPiano');
      await t.tap('[data-ob=skip]');
      must('lesson 1 is up', (await words(t, SEL.warm)).includes('Lesson 1. Find your keys'));
      // each thing you can skip says what it is, until the first notes are played
      const ways = [];
      await t.tap('warmGo');
      for (const step of ['watch', 'whole', 'show']) {
        must('now ' + step, (await stepNow(t)) === step);
        ways.push(await t.evalIn(s => document.querySelector(s).innerText.replace(/\s+/g, ' '), SEL.copyNext));
        if (step !== 'show') await t.tap('copyNext');
      }
      must('no Skip alone: ' + ways, ways.join() === 'Skip animation,Skip tune,Skip intro');
      // its second step is about the place of middle C: another C goes on too, with a line
      const said = () => words(t, '#copy .learn'),
        toMiddleC = async () => {
          await notes(t, 72);
          must('no line at the step before: ' + (await said()), !/That is a C too/.test(await said()));
          await t.adv(700);
          must('where middle C is: ' + (await said()), /This one is middle C/.test(await said()));
        };
      await toMiddleC();
      for (const [m, way] of [
        [72, 'one C further left'],
        [48, 'one C further right'],
        [84, 'a few Cs further left'],
      ]) {
        await notes(t, m);
        await t.adv(900);
        const line = await said();
        must('which C that was: ' + line, line === `That is a C too. On a full piano, middle C is ${way}.`);
        must('and no wrong key', !(await words(t, '#copy .off')) && !(await shown(t, '#copy .stray')));
        await t.adv(1800);
        must('then the next step: ' + (await said()), /^Fingers have numbers/.test(await said()));
        await t.tap('copyEar');
        await toMiddleC();
      }
      await notes(t, 60);
      must('middle C itself has no line', /This one is middle C/.test(await said()));
      await t.adv(700);
      must('and goes on at once', /^Fingers have numbers/.test(await said()));
      await t.tap('copyHome');
      // and who took the test and is lost in it gets there with the lowest key
      await t.evalIn(() => localStorage.clear());
      await t.reload();
      await t.tap('obPiano');
      await toTheDream(t);
      await t.adv(600);
      must('no offer at first', !(await shown(t, '#offer')));
      await notes(t, 61, 61, 61);
      must('three wrong keys bring it', (await words(t, '#offer')).startsWith('Start from lesson 1'));
      await notes(t, 28);
      must('and it leads there', (await words(t, SEL.warm)).includes('Lesson 1. Find your keys'));
    },
  },
  // a browser that does not have to ask: a key of the piano is enough to get past the first page, and the next one begins lesson 1
  'first-key': {
    cfg: {mayMidi: 'granted'},
    async run(t) {
      for (const size of [...LOW, [UP.width, UP.height]]) await firstFits(t, size);
      await t.press(60);
      must('it says so: ' + (await words(t, '#ob h2')), (await words(t, '#ob h2')) === 'We hear your piano!');
      await t.press(62);
      await t.adv(1100);
      const quiz = await words(t, '.quiz');
      must('and goes on to the choices: ' + quiz, /^I'm new to piano.*Find my level.*your garage/.test(quiz));
      must('nothing about the microphone', !/microphone/.test(quiz));
      for (const size of [...LOW, [UP.width, UP.height]]) await firstFits(t, size);
      await t.press(60);
      must('a key that comes at once chooses nothing', await shown(t, SEL.obDream));
      await t.adv(1300);
      await t.press(60);
      const page = await words(t, SEL.warm);
      must('the next one begins lesson 1: ' + page, page.includes('Lesson 1. Find your keys'));
      must('what it is for: ' + page, page.includes('You will use it right away in Mary Had a Little Lamb.'));
      must('with Play as the only way on', !(await shown(t, SEL.warmSkip)));
    },
  },
  // by microphone, with a keyboard there too: what it can't hear is said where you choose. By itself, as the robot plays either by MIDI or by microphone.
  'first-mic': {
    cfg: {mayMidi: 'granted', mic: true},
    async run(t) {
      await t.tap('[data-ob=mic]');
      const mic = await words(t, '.quiz');
      must('what it does not hear: ' + mic, /cannot hear wrong keys, and in a chord only the top note/.test(mic));
      for (const size of [...LOW, [UP.width, UP.height]]) await firstFits(t, size);
    },
  },
  // no piano, and no microphone either: the keyboard on the screen, as far as the first right key
  'on-screen': {
    size: UP,
    cfg: {midi: false},
    async run(t) {
      must(
        'it says what the game is: ' + (await words(t, '#ob h2')),
        /piano with a band/.test(await words(t, '#ob h2')),
      );
      await t.tap('obPiano');
      must(
        'what to check, and the other ways: ' + (await words(t, '#ob')),
        /No keyboard found.*cable.*Bluetooth.*Try again.*Microphone.*on the screen/.test(await words(t, '#ob')),
      );
      for (const size of LOW) await firstFits(t, size);
      await t.resize(UP.width, UP.height);
      await t.tap('[data-ob=mic]');
      must(
        'no microphone, and the other ways are there still: ' + (await words(t, '#ob')),
        /The microphone is off.*Allow the microphone.*Try again.*Keyboard.*on the screen/.test(await words(t, '#ob')),
      );
      must('with nothing over the page', !(await shown(t, SEL.note)));
      await t.tap('[data-ob=screen]');
      must('and nothing over the hall', !(await shown(t, SEL.note)));
      must('it is up, and says what it is for', /made for a real piano/.test(await words(t, '#glass')));
      const press = m =>
        t.evalIn(async m => {
          const key = document.querySelector(`#glass [data-m="${m}"]`),
            send = (type, on) => on.dispatchEvent(new PointerEvent(type, {bubbles: true, pointerId: 1}));
          send('pointerdown', key);
          await robot.advance(120);
          send('pointerup', key);
          await robot.advance(900);
        }, m);
      await t.tap(SEL.obSkip);
      await t.tap('warmGo');
      await pastShow(t);
      const step = () => t.evalIn(() => document.querySelectorAll('#copy .dots .ok').length);
      await press(65);
      must('a wrong key says which way', /^Not F. Further left/.test(await words(t, '#copy .off')));
      await press(60);
      must('the first right key', (await step()) === 1);
      await t.plug(true);
      must('a real piano takes over', !(await shown(t, '#glass')));
      await notes(t, 60);
      await t.adv(900);
      must('and goes on from there', (await step()) === 2);
    },
  },
  // the easy parts go well: the lesson of D major, but first the tune for the drummer
  'dream-well': {
    async run(t) {
      await t.tap('obPiano');
      await t.adv(1300);
      await t.press(28);
      await t.adv(900, 'the lowest key starts the orchestra');
      await t.press(60);
      await dream(t, id => ['L1b', 'L3b', 'C1', 'D1', 'chC', 'chG', 0, 1].includes(id));
      await t.adv(900);
      await t.tap('orchestra');
      must(
        'it says the lesson: ' + (await words(t, '.w-level')),
        /^Lesson 19 .*You played with both hands, and your chords are steady\. Next: D major\.$/.test(
          await words(t, '.w-level'),
        ),
      );
      await skipScene(t);
      await t.adv(1900, 'the van drives');
      const road = await words(t, '.v-card');
      must(
        'the road, to where you start: ' + road,
        /^Local bar tourLesson 19 .*Every lesson is open\.Start earlier$/.test(road),
      );
      must('no tick for what the dream skipped', !(await shown(t, '#scene .v-tick')));
      await skipScene(t);
      must('the first screen', (await screen(t)) === 'front');
      await warmUp(t);
      await t.tap('warmGo');
      await t.play('drill', {ledBeat: 667, dur: lengths(byId('L8c')), every: 40});
      await t.adv(300, 'the drummer');
      await skipScene(t);
      await t.tap('bandLater');
      await t.tap('warmBack');
      await t.tap('homeBtn');
      await lesson(t);
      await t.tap('warmGo');
      must('its new thing', (await stepNow(t)) === 'watch' && (await saved(t)).piece === at('D1'));
      must('at the bar tour', (await saved(t)).open === 2);
      must('and harder reading', (await saved(t)).rp === 2);
    },
  },
  // the same dream, and the lesson it found is too hard: with two taps you begin at an earlier one
  'dream-earlier': {
    async run(t) {
      await t.tap('obPiano');
      await t.adv(1300);
      await t.press(28);
      await t.adv(900, 'the lowest key starts the orchestra');
      await t.press(60);
      await dream(t, id => ['L1b', 'L3b', 'C1', 'D1', 'chC', 'chG', 0, 1].includes(id));
      await t.adv(900);
      await t.tap('orchestra');
      await skipScene(t);
      await t.tap('scene'); // the van is there
      const {height} = await t.evalIn(() => document.querySelector('#scene .also').getBoundingClientRect().toJSON());
      must('the button is large enough: ' + height, height >= 44);
      await t.tap('startEarlier');
      must('the scene is over, with the first screen under the list', (await screen(t)) === 'front');
      const rows = await t.evalIn(() => [...document.querySelectorAll('#needs [data-need] b')].map(b => b.textContent));
      must('each place once: ' + rows, rows.map(x => x.match(/^Lesson (\d+): /)[1]).join(' ') === '1 5 8 13 16 19');
      const found = await words(t, SEL.needed);
      must('the yellow one: ' + found, /^Lesson 19: D major.*from your test/.test(found));
      await t.tap('#needs [data-need="2"]');
      const sign = await words(t, SEL.career);
      must('the sign: ' + sign, sign.includes('Lesson 8: '));
      const {open, first, from, piece, rp} = await saved(t);
      must('the place and the first play go with it', open === 1 && first === 'lightlyRow');
      must('and the lesson', from === at('rests') && piece === from);
      must('reading stays as it was found', rp === 2);
    },
  },
  // placed at the first lesson of the studio, with the drummer, and past its chords, which would bring the bass player too: each warm-up begins with one good lap for what the others need. Only the lessons from there on are asked for.
  garage: {
    store: J({
      ...NEW,
      from: at('touch'),
      pd: {[at('chordsRight')]: {0: 1}},
      first: 'L7b',
      rp: 2,
      open: 3,
      flag: {beat: 1},
    }),
    front: true,
    async run(t) {
      const laps = async (id, o) => {
        await warmUp(t);
        await t.tap('warmGo');
        must(`with ${id}`, (await t.evalIn(async () => (await import('/js/state.js')).cur.id)) === id);
        await run(t, id, o);
        await t.adv(300, id);
        must('over after one good lap', await shown(t, SEL.warm));
      };
      const home = () => t.tap('warmBack').then(() => t.tap('#hm'));
      must(
        'all lessons of the studio to learn',
        (await t.evalIn(async () => (await import('/js/play/progress.js')).setFor(3).length)) === VENUE[3].lessons,
      );
      await laps('chG');
      must('the bass player joins', (await saved(t)).flag.chords === 1);
      await skipScene(t);
      await home();
      for (const id of ['G1', 'D1', 'F1']) {
        await laps(id);
        if (id !== 'F1') await home();
      }
      must('the guitarist joins', (await saved(t)).flag.scales === 1);
    },
  },
  // a friend's guitar plays the chords under the first tunes, until your own guitarist is in. The page says it once
  friend: {
    store: J(NEW),
    size: UP,
    async run(t) {
      const friend = async () => (await words(t, '#warm .tell')).includes('A friend from next door');
      await t.tap('big'); // the place
      await t.tap('big');
      must('the page says who plays along', await friend());
      must('and that is kept', (await saved(t)).flag.friend === 1);
      await t.resize(UP.height, UP.width);
      await t.resize(UP.width, UP.height);
      must('it is there still when the phone was turned', await friend());
      await t.tap('warmBack');
      await t.tap('big');
      must('but it is said only once', !(await friend()));
      await t.tap('warmBack');
      const mary = byId('mary'),
        {id, parts} = LESSONS.find(l => l.id === at('mary'));
      await playStep(
        t,
        id,
        parts.findIndex(p => p.id === 'mary'),
      );
      await t.play('mary', {dur: lengths(mary), ledBeat: 60000 / (0.7 * mary.bpm), max: 6});
      const strings = await t.evalIn(() => robot.strings());
      must(`chords under the tune, with nobody in the band: ${strings} strings`, strings >= 8);
      // what it plays on each beat of a bar, for so many in the band
      const bar = (id, joined) =>
        t.evalIn(
          async ([id, joined]) => {
            const [{friend}, {ctx}, {byId}] = await Promise.all([
                import('/js/play/band.js'),
                import('/js/sound.js'),
                import('/js/content/pieces.js'),
              ]),
              out = [];
            for (let x = 0; x < 4; x++) {
              const before = robot.strings();
              friend(byId(id), x, 'C', ctx.currentTime, 0.5, joined);
              out.push(robot.strings() - before);
            }
            return out.join(' ');
          },
          [id, joined],
        );
      for (const [id, joined, want] of [
        ['mary', 0, '4 0 4 0'],
        ['mary', 2, '4 0 4 0'],
        ['mary', 3, '0 0 0 0'], // your own guitarist is in
        ['chG', 0, '0 0 0 0'], // no tune
      ]) {
        const got = await bar(id, joined);
        must(`${id} with ${joined} in the band: ${got}`, got === want);
      }
    },
  },
  // the chords for the bass player were clean before the drummer came: they still come one at a time, and the next one in the next sitting
  'one-at-a-time': {
    store: J({...NEW, from: at('chordsRight'), first: 'L7b', open: 3, flag: {chords: 1}, best: {chG: 60}}),
    front: true,
    async run(t) {
      const members = () => t.evalIn(async () => (await import('/js/draw/people.js')).band()),
        first = async id => {
          await warmUp(t);
          await t.tap('warmGo');
          await run(t, id);
          await t.adv(300, id);
        };
      await first('L7b');
      must('only the drummer: ' + (await members()), (await members()) === 1);
      await t.adv(20000, 'the drummer comes in');
      must('nothing starts under the scene', !(await running(t)));
      await skipScene(t);
      must('no other scene, and how it went', await t.evalIn(() => document.querySelector('#scene').hidden));
      await t.tap('warmBack');
      await t.tap('#hm');
      await first('chG');
      must('then the bass player: ' + (await members()), (await members()) === 2);
    },
  },
  // nothing goes well: four parts, and the hall claps as for everyone
  'dream-badly': {
    store: J(NEW),
    async run(t) {
      await t.tap('profile');
      // a new player: the band in place of the wheel of keys, and no number that has nothing to show
      must('no wheel and no numbers', !(await shown(t, SEL.wheel)) && !(await shown(t, '.nums .sk')));
      const crew = await words(t, SEL.crew);
      must(
        'four places, and only what brings the drummer: ' + crew,
        crew === 'DrummerHold the beat through a whole tune.Bass playerGuitaristSoloist' &&
          !(await shown(t, SEL.crew + ' .in')),
      );
      const hit = await t.evalIn(crew => {
        const box = e => e.getBoundingClientRect(),
          all = q => [...document.querySelectorAll(q)],
          meet = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom,
          rows = all(`${crew} i, ${crew} b`);
        return rows
          .filter(e =>
            all('.level, #profile, #bell, [data-find]')
              .concat(rows)
              .some(o => o !== e && meet(box(e), box(o))),
          )
          .map(e => e.textContent || 'a sign');
      }, SEL.crew);
      must('the band is clear of the level, the buttons and itself: ' + hit, !hit.length);
      await t.tap('findLevel');
      await toTheDream(t);
      must('four parts', (await dream(t, () => false)).length === 4);
      await t.adv(5500, 'applause');
      must('applause', await t.evalIn(() => robot.has('.crowd.on')));
      await t.tap('orchestra');
      const woken = await words(t, '.w-level');
      must('it says what comes first: ' + woken, /We start at the beginning\. The first tune is Mary/.test(woken));
      await skipScene(t);
      const card = await words(t, '.v-card');
      must('the van stays: ' + card, /^GarageLesson 1 .*Your first lesson is waiting\.$/.test(card));
      must('and there is no earlier place', !(await shown(t, SEL.startEarlier)));
      await skipScene(t);
      must('no harder reading', (await saved(t)).rp === 0);
      await lesson(t);
      await t.tap('warmGo');
      must('it begins with lesson 1', (await stepNow(t)) === 'watch' && (await saved(t)).piece === 'L1');
    },
  },
  // the dream again, for who was put at lesson 19 and had a bad day: you choose where Career goes on, and every place and star stays
  'dream-again': {
    store: J({...NEW, from: at('D1'), first: 'L8c', rp: 2, open: 2, star: {gig0: 2}, riffed: 1}),
    async run(t) {
      const kept = ({from, piece, first, rp, open, star, low}) => J([from, piece, first, rp, open, star, low || '']),
        was = kept(await saved(t)),
        level = async n => (await words(t, '.level')).startsWith(`Lesson ${n} of `),
        quiz = () => words(t, '#ob .quiz'),
        again = async () => {
          await t.tap('profile');
          must('the profile says the level', await level(19));
          await t.tap('findLevel');
          await toTheDream(t);
          await dream(t, () => false);
          await t.adv(900);
          await t.tap('orchestra');
          must('it asks: ' + (await quiz()), /^This test says lesson 1\. You are at lesson 19\./.test(await quiz()));
          must('nothing is saved yet', kept(await saved(t)) === was);
        },
        woken = async () => {
          const says = await words(t, '.w-level');
          await skipScene(t);
          must('the van does not drive', await t.evalIn(() => document.querySelector('#scene').hidden));
          return says;
        };
      await again();
      await notes(t, 36, 108);
      must('a key of the piano chooses nothing', /^This test says/.test(await quiz()));
      await t.tap('obStay');
      const stays = await woken();
      must('the card: ' + stays, /^Lesson 19 .*You go on where you were\.$/.test(stays));
      must('all is as it was', kept(await saved(t)) === was);
      await again();
      await t.tap('obLow');
      const goes = await woken();
      must('the card: ' + goes, /^Lesson 1 .*Your lessons in Career go on here\.$/.test(goes));
      const {open, star, rp, from, low} = await saved(t);
      must('the road and the stars stay, reading is easier', open === 2 && star.gig0 === 2 && rp === 0);
      must('and Career goes on from there', from === 'L1' && low === 'L1');
      const sign = await words(t, SEL.career);
      must('the sign: ' + sign, /Lesson 1: .*On your way back to the local bar tour\./.test(sign));
      await t.tap('profile');
      must('the profile too', await level(1));
      await t.tap('homeBtn');
      await t.road();
      must('the big stop is the garage', (await bigNow(t)) === 'at0');
      must('the places stay open', (await t.all('[data-stop][aria-label*=closed]', 'stop'))[0] === 'at3');
      await lesson(t);
      const page = await words(t, SEL.warm);
      must('a tap begins it: ' + page, page.includes('Lesson 1.'));
      must(
        'and it is the day',
        (await saved(t)).day[1].some(as => as[1] === 'L1'),
      );
    },
  },

  // ---------- a lesson: hear it, copy it, read it, then its steps ----------
  // First its animation, which ends by itself, with a key, or with a tap, and comes back with the lamp. Then its tune ('copy-whole'), but not here, where it is still to pick. Then its intro: each step waits for its key, in any octave, and a skip ends it. Then the bit.
  // By ear only the first key is marked. A wrong key keeps your place, after a second one the hand shows the way, and it is there again under the staff. On the staff the note stays until it is right, and a second wrong key lights it. An octave off is fine.
  copy: {
    store: J(NEW),
    size: UP,
    async run(t) {
      const said = () => words(t, '#copy .learn'),
        written = () => t.evalIn(() => document.querySelector('#say').offsetHeight > 1);
      await playStep(t, at('L1a'), 0);
      const caption = await said();
      must('the animation, with words: ' + caption, (await stepNow(t)) === 'watch' && caption);
      await t.adv(5500);
      must('other words come', (await stepNow(t)) === 'watch' && (await said()) !== caption);
      await t.adv(5000);
      const steps = await t.evalIn(() => document.querySelectorAll('#copy .dots i').length),
        first = await said();
      must(`it says what the lesson is about: ${first}`, (await stepNow(t)) === 'show' && steps === 4);
      await t.adv(9000);
      await notes(t, 63);
      must('a wrong key and a long wait change nothing', (await said()) === first);
      const help = await words(t, '#copy .off');
      must('it says which key that was, and the way: ' + help, /^Not D#. Further left. You need C/.test(help));
      await notes(t, 72);
      await t.adv(700);
      const second = await said();
      must('the right one goes on, in any octave', second !== first);
      await t.call('hide', true);
      await t.adv(8000);
      await t.call('hide', false);
      must('back from another app it is at the same step', (await said()) === second);
      await t.tap('copyWatch');
      must('the animation once more', (await said()) === caption);
      await t.adv(3000);
      await notes(t, 60);
      must('a key ends it, and the step is still there', (await said()) === second);
      await t.tap('copyEar');
      must('it starts over', (await said()) === first);
      for (const m of [60, 67, 64, 67]) {
        must('a step for each key', (await stepNow(t)) === 'show');
        await notes(t, m);
        await t.adv(700);
      }
      must('and then the bit', (await stepNow(t)) === 'ear');
      await t.tap('copyHome');
      await playStep(t, at('L1a'), 0);
      await pastShow(t);
      await t.tap('copyNext');
      must('a skip leads there too', (await stepNow(t)) === 'ear');
      await t.tap('copyHome');
      // the keys that the hand shows on the way to the last one are no wrong keys. Its page has the arc, and the hand is there too
      await playStep(t, at('touch'), 0);
      await pastShow(t);
      await notes(t, 60);
      await t.adv(700);
      const arc = await said();
      must(
        'the page and the hand: ' + arc,
        (await shown(t, '#copy .page svg')) && (await shown(t, '#copy .board svg')),
      );
      await notes(t, 64, 65);
      await t.adv(700);
      must('the keys on the way change nothing', (await said()) === arc && !(await words(t, '#copy .off')));
      await notes(t, 62);
      const way = await words(t, '#copy .off');
      must('another key is still a wrong one: ' + way, /^Not D. Further right. You need G/.test(way));
      await notes(t, 64, 65, 67);
      await t.adv(700);
      must('the last one ends the step', (await stepNow(t)) === 'ear');
      await t.tap('copyNext');
      const dots = await t.evalIn(() => document.querySelectorAll('#copy .page .short').length);
      must(`the dots are there to read: ${dots}`, (await stepNow(t)) === 'page' && dots === 2);
      await t.tap('copyHome');
      // a bit without a hand, after an intro that was left
      const arrow = () =>
        t.evalIn(s => document.querySelector(s).ariaLabel + document.querySelector(s).textContent, SEL.copyNext);
      await playStep(t, at('L6b'), 0);
      await pastShow(t);
      must('the arrow is a word in an intro: ' + (await arrow()), (await arrow()) === 'Skip the introSkip intro');
      await t.tap('copyNext');
      must('and an arrow again: ' + (await arrow()), (await arrow()) === 'Next');
      await t.tap('copyHome');
      await playStep(t, at('L1a'), 0);
      await pastShow(t);
      await t.tap('copyNext');
      // another app in the middle of the bit: it starts over, and the notes missed do not come all at once
      await t.adv(700);
      await t.call('hide', true);
      await t.adv(8000);
      const burst = await t.evalIn(async () => {
        const before = robot.sounds();
        await robot.hide(false);
        await robot.advance(40);
        return robot.sounds() - before;
      });
      must(`from the start again: ${burst} at once`, burst <= 2 && (await stepNow(t)) === 'ear');
      must('your keys are off while it plays', !(await keySounds(t, 72)) && (await stepNow(t)) === 'ear');
      must('no hand while you listen', !(await handUp(t)));
      await heardIt(t);
      const marked = await t.evalIn(() =>
        [...document.querySelectorAll('#copy .pic .keys rect[fill="#bfe3dc"]')].map(e => e.dataset.m),
      );
      must('nor on your turn, and one key is marked: ' + marked, !(await handUp(t)) && J(marked) === J(['60']));
      const turn = await said();
      must('the line says so: ' + turn, turn.startsWith('Play back what you heard. It starts on the marked key.'));
      must('and on when it is your turn', await keySounds(t, 72));
      await t.tap('copyEar');
      await heardIt(t);
      await notes(t, 72, 74, 73);
      must('a wrong key keeps your place', (await stepNow(t)) === 'hand' && !(await lit(t)) && !(await handUp(t)));
      await t.tap('copyWatch');
      await t.tap('copyNext');
      must('also after the animation', (await stepNow(t)) === 'hand');
      await notes(t, 73);
      must('after the second one the hand shows the way', (await handUp(t)) && !(await lit(t)));
      await notes(t, 76);
      must('and it goes with the right key', !(await handUp(t)));
      await notes(t, 77);
      await t.adv(700, 'copied an octave higher');
      must('the hand is under the staff', (await handUp(t)) && (await stepNow(t)) === 'page');
      await notes(t, 73);
      must('a wrong key leaves it there', (await handUp(t)) && !(await lit(t)));
      await notes(t, 72);
      must('the first right note sends it away', !(await handUp(t)));
      await notes(t, 73, 73);
      must('two wrong keys on the staff light the key', (await lit(t)) && (await stepNow(t)) === 'page');
      await notes(t, 74, 76, 77);
      await t.adv(900, 'read');
      must('then the first step starts', (await stepNow(t)) === 'away' && (await running(t)));
      await notes(t, 66);
      must('a wrong key is told in words', (await written()) && (await words(t, '#big')) === 'Not F#');
      await notes(t, 60);
      must('and they go with the right one', !(await written()));
      await t.tap('pauseBtn');
      await t.tap('leave');
      await playStep(t, at('L1a'), 0);
      must('it does not come twice', (await stepNow(t)) === 'away' && (await running(t)));
      await t.tap('pauseBtn');
      await t.tap('leave');
      await playStep(t, at('mary'), 2);
      await t.adv(300);
      must('no words in time with the band', (await t.evalIn(() => robot.has('body.led'))) && !(await written()));
    },
  },
  // the steps that you feel: in time with the drummer, held while the count runs, and a rhythm to play back
  'copy-felt': {
    store: J(NEW),
    async run(t) {
      const said = () => words(t, '#copy .learn'),
        over = () => words(t, '#copy .felt b'),
        dots = cls => t.evalIn(s => document.querySelectorAll(s).length, '#copy .felt i' + cls),
        // key m at the next beat of the drummer, or so many ms after it
        onBeat = (m, late = 0) =>
          t.evalIn(
            async ([m, late]) => {
              const before = robot.sounds();
              await robot.advance(3000, () => robot.sounds() > before);
              await robot.advance(late);
              await robot.press(m);
            },
            [m, late],
          ),
        // presses so many ms apart, the first one on the first beat of your next turn
        turn = (...gaps) =>
          t.evalIn(async gaps => {
            const mine = () => document.querySelector('#copy .felt b')?.textContent === 'Your turn.';
            await robot.advance(8000, () => !mine());
            await robot.advance(8000, mine);
            const before = robot.sounds();
            await robot.advance(1000, () => robot.sounds() > before);
            for (const gap of gaps) {
              await robot.press(60);
              await robot.advance(gap - 100);
            }
          }, gaps),
        BEAT = 857,
        HALF = 429;
      await playStep(t, at('mary'), 0);
      await pastShow(t);
      const pulse = await said();
      must('first the drummer: ' + pulse, pulse.startsWith('The drummer plays.') && (await dots('')) === 4);
      const drum = await t.evalIn(async () => {
        const before = robot.sounds();
        await robot.advance(2500);
        return robot.sounds() - before;
      });
      must('he is heard before any key: ' + drum, drum >= 4);
      await onBeat(60, 400);
      await onBeat(62);
      must('off the beat, or a wrong key: no dot', (await dots('.ok')) === 0 && (await said()) === pulse);
      for (const n of [1, 2, 3]) {
        await onBeat(60);
        must('a dot for a press on the beat', (await dots('.ok')) === n && (await said()) === pulse);
      }
      must('the line about the wrong key is gone', !(await words(t, '#copy .off')));
      // with a speaker so late, who plays with what they hear is still on the beat
      await t.evalIn(async () => ((await import('/js/sound.js')).ctx.outputLatency = 0.25));
      await onBeat(60, 300);
      await t.evalIn(async () => ((await import('/js/sound.js')).ctx.outputLatency = 0.03));
      await t.adv(900);
      const hold = await said();
      must('four end it, and a note to hold comes: ' + hold, hold.startsWith('Now hold D'));
      must('without a picture of the page', !(await shown(t, '#copy .page svg')));
      for (const n of [1, 2]) {
        await notes(t, 62);
        await t.adv(900);
        const line = await words(t, '#copy .off');
        must(`short, ${n}: ${line}`, line === 'Hold it a little longer. Count 1, 2.' && (await said()) === hold);
      }
      await notes(t, 62);
      await t.adv(900);
      const signs = await said();
      must('after three short ones it goes on, to the signs: ' + signs, signs.startsWith('A filled note lasts'));
      must('they are on the page', await shown(t, '#copy .page svg'));
      await notes(t, 60);
      await t.adv(900);
      const whole = await said();
      await t.evalIn(() => robot.press(64, 80, 1900));
      const more = await words(t, '#copy .off');
      must('half of four beats is too short: ' + more, (await said()) === whole && /Count 1, 2, 3, 4/.test(more));
      const count = await t.evalIn(async () => {
        const seen = [],
          look = new MutationObserver(() => seen.push(document.querySelector('#copy .felt b')?.textContent));
        look.observe(document.querySelector('#copy .low'), {subtree: true, childList: true, characterData: true});
        await robot.press(64, 80, 3600); // the 1 comes with the key itself, so the look-out is there before it
        look.disconnect();
        return seen.join(' ');
      });
      must('the count runs: ' + count, count.includes('1 2 3 4'));
      await t.adv(900);
      must('held to its end it goes on', (await said()).startsWith('Thin lines'));
      await t.tap('copyHome');
      // a rhythm to play back: one that is right leads on, a wrong one comes once more
      await playStep(t, at('buns'), 0);
      await pastShow(t);
      const echo = await said();
      await t.adv(1000);
      must('listen first: ' + (await over()), (await over()) === 'Listen.' && (await dots('')) === 4);
      must('your keys are off meanwhile', !(await keySounds(t, 60)));
      await t.adv(7500);
      must('nothing played: the same again', (await over()) === 'Listen.' && (await dots('')) === 4);
      await turn(BEAT, BEAT, BEAT, BEAT);
      await t.adv(500);
      must('right, so the next one: ' + (await dots('')), (await dots('')) === 5);
      await turn(BEAT, BEAT);
      await t.adv(2 * BEAT + 300);
      must('wrong: ' + (await over()), (await over()) === 'Once more. Listen.' && (await dots('')) === 5);
      await turn(BEAT, BEAT);
      await t.adv(2 * BEAT + 300);
      must('wrong twice, and the next one comes', (await over()) === 'Listen.' && (await dots('')) === 6);
      await turn(HALF, HALF, BEAT, HALF, HALF, BEAT);
      await t.adv(500);
      must('quick ones too', (await dots('')) === 5 && (await said()) === echo);
      await turn(BEAT, BEAT, HALF, HALF, BEAT);
      await t.adv(1200);
      must('after the last one its sign: ' + (await said()), (await said()).startsWith('An eighth note'));
      await t.tap('copyHome');
      // in swing the pairs have to be long and short
      await playStep(t, at('L24a'), 0);
      await pastShow(t);
      must('swing is heard first: ' + (await said()), (await said()).startsWith('Say it with the drummer'));
      await t.adv(300);
      must('three notes in its first bar', (await dots('')) === 3);
      await turn(BEAT, BEAT, BEAT);
      await t.adv(BEAT + 500);
      must('and then a pair', (await dots('')) === 4);
      await turn(HALF, HALF, BEAT, BEAT);
      await t.adv(BEAT + 500);
      must('an even pair is told: ' + (await words(t, '#copy .off')), (await words(t, '#copy .off')) === EVEN_PAIRS);
      must('and the bar comes again', (await over()) === 'Once more. Listen.' && (await dots('')) === 4);
      await turn(571, 286, BEAT, BEAT);
      await t.adv(BEAT + 500);
      must('long and short leads on', (await dots('')) === 5 && !(await words(t, '#copy .off')));
    },
  },
  // after the animation a new lesson plays its tune, with its page. A key or a tap ends that and is not judged, and a lesson that was begun does not have it
  'copy-whole': {
    store: J(NEW),
    size: UP,
    async run(t) {
      const said = () => words(t, '#copy .learn'),
        sounds = ms =>
          t.evalIn(async ms => {
            const before = robot.sounds();
            await robot.advance(ms);
            return robot.sounds() - before;
          }, ms),
        toTune = async () => {
          await playStep(t, at('maryEven'), 0);
          must('the animation first', (await stepNow(t)) === 'watch');
          await t.tap('copyNext');
          must('and then the tune', (await stepNow(t)) === 'whole');
        };
      await toTune();
      const line = await said();
      must(
        'it says what you hear: ' + line,
        line === 'This is what you will play: Mary Had a Little Lamb. Just listen.',
      );
      must('its page is there', await shown(t, '#copy .page svg .sys'));
      const skip = await t.evalIn(s => document.querySelector(s).ariaLabel, SEL.copyNext);
      must('the button says what it skips: ' + skip, skip === 'Skip the tune');
      const heard = await sounds(3000);
      must(`it sounds: ${heard}`, heard >= 3);
      await t.call('hide', true);
      await t.adv(500);
      const away = await sounds(3000);
      must(`in another app it is silent: ${away}`, !away);
      await t.call('hide', false);
      await t.adv(12000);
      must('back again it is played from its start', (await stepNow(t)) === 'whole');
      await t.adv(3500);
      must('after four bars the lesson goes on by itself', (await stepNow(t)) === 'show');
      const first = await said();
      await t.tap('copyHome');
      await toTune();
      await t.adv(1000);
      await notes(t, 63);
      must('a key ends it', (await stepNow(t)) === 'show' && (await said()) === first);
      must('and is no wrong one', !(await words(t, '#copy .off')));
      await t.tap('copyHome');
      await toTune();
      await t.adv(1000);
      await t.tap('copyHome');
      await t.adv(500);
      const after = await sounds(3000);
      must(`leaving stops it: ${after}`, (await stepNow(t)) === 'away' && !after);
      // its first part was played, so what is left is the rest of the intro
      await t.evalIn(async id => (await import('/js/play/copy.js')).hasBegun(id), at('maryEven'));
      await playStep(t, at('maryEven'), 0);
      must('a lesson that was begun does not play it', (await stepNow(t)) === 'show');
      // in the first lessons the hand is there while you listen and while you play it back
      await t.tap('copyNext');
      must('the hand while you listen', (await stepNow(t)) === 'ear' && (await handUp(t)));
      await heardIt(t);
      must('and on your turn: ' + (await said()), (await handUp(t)) && (await said()).startsWith('Your turn.'));
    },
  },
  // the microphone hears no key come up: the first right note ends each of these steps
  'copy-felt-mic': {
    store: J(NEW),
    cfg: {midi: false, mic: true},
    async run(t) {
      const said = () => words(t, '#copy .learn'),
        on = async (...keys) => {
          for (const m of keys) {
            await t.adv(3500);
            const line = await said();
            must('no drummer to follow: ' + line, !/drummer/.test(line) && !(await shown(t, '#copy .felt')));
            await notes(t, m);
            await t.adv(900);
            must('one note goes on', (await said()) !== line);
          }
        };
      await playStep(t, at('mary'), 0);
      await t.adv(1600, 'quiet');
      await pastShow(t);
      await on(60, 62, 60, 64, 64);
      must('and then the bit', (await stepNow(t)) === 'ear');
      await t.tap('copyHome');
      await playStep(t, at('buns'), 0);
      await t.adv(1600, 'quiet');
      await pastShow(t);
      await t.adv(3000); // the drums give a bar first
      await on(60);
    },
  },
  // a chord counts when all its keys were played, in any order, and a lost piano ends it
  'copy-chord': {
    store: J({...FULL, piece: at('twoChords')}),
    async run(t) {
      await choose(t, at('twoChords'));
      await t.tap('play');
      await pastShow(t);
      await t.tap('copyNext'); // its intro
      await heardIt(t);
      await notes(t, 55, 48);
      must('two of three keys are not the chord', (await stepNow(t)) === 'hand');
      await notes(t, 52);
      await t.adv(700, 'copied');
      must('the chord is copied', (await stepNow(t)) === 'page');
      await t.plug(false);
      must('a lost piano ends it', (await stepNow(t)) === 'away');
    },
  },
  // a round by ear, from a lesson: a tune with a wrong key goes on, one left out is lost, the others are right, and the tunes get longer
  ear: {
    store: J({...FULL, piece: at('L10a'), ear: [0, 0]}),
    async run(t) {
      const tune = () =>
          t.evalIn(async () => (await import('/js/state.js')).g.ev.map(e => ({m: e.n[0].m, ms: (e.d * 60000) / 88}))),
        playIt = async () => {
          for (const {m, ms} of await tune()) {
            await t.press(m);
            await t.evalIn(ms => robot.advance(ms), ms);
          }
          await t.adv(900, 'played back');
        };
      await playStep(t, at('L10a'), 1);
      await heardIt(t);
      const [{m}] = await tune();
      await notes(t, m + 1);
      must('it waits for the note', (await stepNow(t)) === 'hand');
      await playIt();
      await t.tap('copyNext');
      for (let i = 0; i < 2; i++) {
        await heardIt(t);
        await playIt();
      }
      must('the round is over', (await stepNow(t)) === 'away' && (await screen(t)) === 'res');
      const s = await saved(t);
      const won = await t.evalIn(() =>
        [...document.querySelectorAll('#res .won [aria-label]')].map(e =>
          e.getAttribute('aria-label').endsWith(': star'),
        ),
      );
      must('steady, but not all right', J(won) === J([false, true, true]));
      must('two right ones make the tunes longer', J(s.ear) === J([1, 0]));
      must('the step is done', s.pd[at('L10a')][1] === 1);
      const how = await words(t, '#res .review');
      must(
        'the result says it in words: ' + how,
        how === '2 of 4 tunes right first time.The last one was Hot Cross Buns.The next ones are longer.',
      );
      must('the real tune is kept with its day', Object.keys(s.real).join() === 'Hot Cross Buns');
      // in the warm-up, all four right: the page after it has a line about them
      await t.evalIn(([k, v]) => localStorage.setItem(k, v), [KEY, J({...FULL, ...through('walkC')})]);
      await t.reload();
      await t.tap('homeBtn');
      await warmUp(t);
      const comes = () => words(t, '#warm .tell h2');
      for (let i = 0; i < 12 && (await comes()) !== 'Play it back'; i++) await t.tap('warmSkip');
      await t.tap('warmGo');
      for (let i = 0; i < 4; i++) {
        await heardIt(t);
        await playIt();
      }
      const page = await words(t, SEL.told);
      must(
        'how the round by ear went: ' + page,
        page.startsWith('Play it back: 4 of 4 tunes right first time') &&
          /The last one was (Hot|Frère|When|Ode|Mary) .+ The next ones are longer\./.test(page),
      );
    },
  },
  // which chord fits under a bar: a wrong one and then the right one, a loose key and three wrong ones, and two right at once. Then the tune itself comes
  fits: {
    store: J({...FULL, piece: at('susannaChords')}),
    async run(t) {
      const said = () => words(t, '#copy .learn'),
        C = [48, 52, 55],
        F = [48, 53, 57],
        G = [47, 50, 55],
        up = keys => keys.map(m => m + 12),
        // a chord, and the same bar over it
        chord = async keys => {
          await notes(t, ...keys);
          must('the bar comes again over it: ' + (await said()), (await said()).startsWith('The same bar, over '));
          must('and your keys are off', !(await keySounds(t, 60)));
          await t.adv(3800);
        },
        fitted = async () => must('it fits: ' + (await said()), (await said()) === 'That fits.');
      await playStep(t, at('susannaChords'), 1);
      must('first you listen', (await said()) === 'Listen to the flute. Which chord goes under it?');
      must('three chords to choose from', (await words(t, '#copy .shapes')).replace(/\d/g, '').trim() === 'CFG');
      await heardIt(t);
      must('no key is lit', !(await lit(t)));
      await t.shot('on its side');
      await chord(C);
      must('it rubs: ' + (await said()), (await said()) === 'Hear the rub? Try another one.');
      await chord(F);
      await fitted();
      await heardIt(t);
      await notes(t, 60);
      await t.adv(1200);
      must('a loose key: ' + (await said()), (await said()) === 'Play C, F or G, all three keys.');
      await chord(C);
      // the ear in the middle of a wrong one: the bar alone again, and that try counts too
      await notes(t, ...up(G));
      await t.tap('copyEar');
      must('the bar alone: ' + (await said()), (await said()).startsWith('Listen to the flute.'));
      await heardIt(t);
      must('no help yet', !(await lit(t)));
      await chord(C);
      must('after three the right one is lit', (await lit(t)) && (await said()) === 'This one fits. Play it.');
      await t.resize(UP.width, UP.height);
      await t.shot('upright, with help');
      await t.resize(808, 336);
      await chord(up(F));
      await fitted();
      for (const keys of [C, G]) {
        await heardIt(t);
        await chord(keys);
        await fitted();
      }
      await t.adv(2000);
      must('all four bars are over', (await stepNow(t)) === 'away' && (await screen(t)) === 'res');
      const how = await words(t, '#res .review');
      must(
        'the result says it in words: ' + how,
        how === '2 of 4 at the first try.In the chorus of Oh! Susanna you play just these four.',
      );
      must('not all at the first try', J(await wonStars(t)) === J(['Steady timing', 'Long notes held']));
      must('the step is done', (await saved(t)).pd[at('susannaChords')][1] === 1);
    },
  },
  // a left hand that covers the tune sends the last of the band away, a light one brings it back. The result says how it was.
  // The tunes on touch and on loud and soft are yours however they were played, and the page after them says what was heard
  touch: {
    store: J({...FULL, piece: at('L16b'), flag: {beat: 1, chords: 1}}),
    async run(t) {
      const inBand = () => t.evalIn(() => document.querySelectorAll('#stage .p.on').length),
        sign = () =>
          t.evalIn(() => document.querySelector('#res .touch svg').getAttribute('aria-label').split(': ')[1]),
        go = vel => run(t, 'L16b', {vel}),
        start = async vel => {
          await t.evalIn(o => robot.play(o), {dur: [1], beat: 1000, ledBeat: 1000, every: 1e9, max: 12, vel});
          await t.adv(300);
        };
      await playStep(t, at('L16b'), 3);
      await start([90, 50]);
      must('the bass player listens', (await inBand()) === 1);
      await start([50, 90]);
      must('and is back', (await inBand()) === 2);
      await go([50, 90]);
      must('the tune was over the left hand', (await sign()) === 'yes');
      await t.tap('again');
      await go([90, 50]);
      must('this time it was not', (await sign()) === 'not yet');
      must('and that is something to fix', (await words(t, '#res')).includes('Left hand softer.'));
      await t.tap('homeBtn');
      // the tune of a lesson, as if for the first time. last: how hard its last note is struck
      const ending = async (id, dur, vel, last = vel) => {
        await t.evalIn(
          async ([own, id]) => {
            const [{save, store}, {LESSONS}, {rehearse}] = await Promise.all([
                import('/js/state.js'),
                import('/js/content/lessons.js'),
                import('/js/play/rehearsal.js'),
              ]),
              l = LESSONS.find(l => l.id === own);
            save.pd[own] = Object.fromEntries(l.parts.map((_, k) => [k, 1]));
            delete save.mine[id];
            store();
            rehearse(l, true);
          },
          [at(id), id],
        );
        await t.tap('warmGo');
        await t.evalIn(
          async ([o, n, last]) => {
            const ledBeat = 1000 * (await import('/js/state.js')).g.per;
            await robot.play({...o, beat: ledBeat, ledBeat, max: n - 1});
            await robot.play({...o, beat: ledBeat, ledBeat, vel: last});
          },
          [{dur, vel, every: 1e9, tag: id}, byId(id).ev.length, last],
        );
        await t.adv(300);
        const page = await words(t, SEL.warm);
        must('yours: ' + page, page.includes('Now it is yours.') && (await saved(t)).mine[id] === 1);
        must('no empty praise: ' + page, !/Nothing to fix|You used it in real music/.test(page));
        await t.tap('warmBack');
        return page;
      };
      // how long the keys stay down. The first half of Yankee Doodle has dots, the second has arcs
      const yankee = byId('yankee'),
        keys = (dots, arcs) => lengths(yankee).map((d, i) => d * (yankee.ev[i].p < 16 ? (d < 1 ? dots : 1) : arcs)),
        long = await ending('yankee', keys(1, 1.05), 80),
        short = await ending('yankee', keys(0.4, 1.05), 80);
      must('long dots: ' + long, long.includes('The dots were as long as the rest. Let go at once.'));
      must('short dots: ' + short, short.includes('Your dots were short, your arcs were smooth.'));
      const beats = lengths(byId('surprise')),
        soft = await ending('surprise', beats, [40, 52]),
        loud = await ending('surprise', beats, [40, 52], [100, 100]),
        alike = await ending('surprise', beats, 80),
        later = await ending('surprise', beats, 80);
      must('flat: ' + soft, soft.includes('The surprise was as soft as the rest.'));
      must('loud: ' + loud, loud.includes('Your surprise was much louder than the rest.'));
      must('it cannot be told: ' + alike, alike.includes("I can't hear loud and soft from this piano."));
      must('which is said once: ' + later, !later.includes("I can't hear"));
      // on a result of its own, and its words end over the stars. The second time the left hand is the louder one too
      for (const vel of [
        [40, 52],
        [52, 40],
      ]) {
        await choose(t, 'surprise');
        await t.tap('play');
        await run(t, 'surprise', {vel});
        const said = await words(t, '#res');
        must('flat, on its result: ' + said, said.includes('The surprise was as soft as the rest.'));
        must('and no empty praise: ' + said, !said.includes('Nothing to fix'));
        const [end, stars] = await t.evalIn(() => {
          const all = s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect());
          return [
            Math.max(...all('#res .review p').map(r => r.bottom)),
            Math.min(...all('#res .won .star').map(r => r.top)),
          ];
        });
        must(`the words end over the stars: ${end}, ${stars}`, end <= stars);
        await t.tap('homeBtn');
      }
    },
  },
  // The lesson on the pedal waits for your foot, or for a tap that says there is none. Its tune ends with three different lines: in time, held down all through, and no pedal.
  // A note let go counts as held while the pedal is down, and as cut once the pedal is up. In a tune with pedal marks the foot is told about, and the marks light up
  pedal: {
    store: J(FULL),
    async run(t) {
      const foot = v => t.evalIn(v => robot.raw([0xb0, 64, v]), v),
        held = async (slips, ...pedal) => {
          await choose(t, 'L2b');
          await t.tap('play');
          for (const v of pedal) await foot(v);
          await t.play('L2b', {ledBeat: 667, slips});
          return (await words(t, '#small')).match(/held: (.*?)\./)[1];
        },
        said = () => words(t, '#copy .learn'),
        // one bar with the drummer: the foot comes up on 1, and goes down so many ms later
        change = ms =>
          t.evalIn(async ms => {
            const one = () => document.querySelector('#copy .felt b')?.textContent === '1';
            await robot.advance(5000, () => !one());
            await robot.advance(5000, one);
            await robot.raw([0xb0, 64, 0]);
            await robot.advance(ms);
            await robot.raw([0xb0, 64, 127]);
            return document.querySelectorAll('#copy .felt i.ok').length;
          }, ms),
        // the two lines of chords, to their end
        lines = async () => {
          must('two lines to tell apart: ' + (await said()), (await said()) === 'Which one is clean?');
          must('not before you heard both', !(await shown(t, SEL.firstLine)));
          await t.adv(10200);
          must('now you can say', (await shown(t, SEL.firstLine)) && (await shown(t, SEL.secondLine)));
        },
        aura = byId('auraPedal'),
        own = at('auraPedal');
      // the clean line comes first, each time
      await t.evalIn(() => {
        window.chance = Math.random;
        Math.random = () => 0.2;
      });
      await playStep(t, own, 0);
      await pastShow(t);
      const first = await said();
      must('it asks for the pedal: ' + first, first.startsWith('Find the right pedal.'));
      await notes(t, 48, 60);
      await t.adv(5000);
      must('a key does not end that', (await said()) === first && !(await words(t, '#copy .off')));
      await t.tap('noPedal');
      must('no pedal: ' + (await said()), (await said()).includes('If you have one'));
      must('it is kept', (await saved(t)).footless === 1 && !(await shown(t, SEL.noPedal)));
      await notes(t, 48);
      await t.adv(700);
      await lines();
      await t.tap('firstLine');
      must('the clean one: ' + (await said()), (await said()).startsWith('Yes. Lifting the foot'));
      await t.adv(3200);
      must('no drums without a pedal: ' + (await said()), (await said()).startsWith('Ped. and a line'));
      await t.tap('copyEar');
      must('from the start', (await said()) === first);
      await foot(127);
      await t.adv(700);
      must('the pedal goes on: ' + (await said()), (await said()).startsWith('Keep the foot down'));
      must('and it was heard', (await saved(t)).foot === 1);
      await notes(t, 48);
      await t.adv(700);
      await lines();
      await t.tap('secondLine');
      await t.adv(1500);
      must('both again, with their names: ' + (await said()), (await said()) === 'Clean');
      await t.adv(5000);
      must('and the other: ' + (await said()), (await said()) === 'Muddy' && (await shown(t, '#copy .shoe svg')));
      await t.adv(4200);
      const drums = await said();
      must('then the foot with the drums: ' + drums, drums.startsWith('With the drums: up on 1'));
      must('down too late is no dot', (await change(1300)) === 0 && (await said()) === drums);
      for (const n of [1, 2, 3, 4]) must(`a dot for a bar in time: ${n}`, (await change(500)) === n);
      await t.adv(700);
      must('four of them lead on: ' + (await said()), (await said()).startsWith('Ped. and a line'));
      // once more, and the foot stays down all through the drums
      await t.tap('copyEar');
      await foot(0);
      await foot(127);
      await t.adv(700);
      await notes(t, 48);
      await t.adv(700);
      await lines();
      await t.tap('firstLine');
      await t.adv(3200);
      must('the drums again', (await said()) === drums);
      await t.adv(25000);
      must('for eight bars', (await said()) === drums);
      await t.adv(9000);
      await t.evalIn(() => {
        Math.random = window.chance;
      });
      must('then its sign: ' + (await said()), (await said()).startsWith('Ped. and a line'));
      await foot(0);
      await t.tap('copyHome');
      must('held by the pedal', (await held({5: 'hold:300', 10: 'hold:300'}, 70, 50)) === '7 of 7');
      must('not held by a pedal that is up', (await held({5: 'hold:300', 10: 'hold:300'}, 20)) === '5 of 7');
      await choose(t, 'moonEasy');
      await t.tap('play');
      must('what the marks mean', /Foot down/.test(await words(t, '#turn')));
      await t.evalIn(async () => {
        // the pedal comes up with each mark and goes down again a little later
        const marks = [0, 12, 24, 30, 36, 42, 48],
          opts = {dur: [1 / 3], beat: 1500, ledBeat: 1200, every: 1e9, tag: 'moon'};
        for (const [k, from] of marks.entries()) {
          await robot.play({...opts, max: 1});
          await robot.raw([0xb0, 64, 0]);
          await robot.advance(80);
          await robot.raw([0xb0, 64, 127]);
          if (marks[k + 1]) await robot.play({...opts, max: marks[k + 1] - from - 1});
        }
      });
      const lit = await t.evalIn(() => new Set([...document.querySelectorAll('.ped.ok')].map(e => e.dataset.k)).size);
      must(`the marks light up: ${lit}`, lit === 7);
      if (await running(t)) {
        await t.tap('pauseBtn');
        await t.tap('leave');
      }
      // the tune of the lesson, each time as if for the first time. feet: how the foot goes, given the options for the robot
      const ending = async (feet, more = {}) => {
        await t.evalIn(
          async ([id, more]) => {
            const [{save, store}, {LESSONS}, {rehearse}] = await Promise.all([
              import('/js/state.js'),
              import('/js/content/lessons.js'),
              import('/js/play/rehearsal.js'),
            ]);
            save.pd[id] = {0: 1, 1: 1};
            delete save.mine.auraPedal;
            Object.assign(save, more);
            store();
            rehearse(
              LESSONS.find(l => l.id === id),
              true,
            );
          },
          [own, more],
        );
        await foot(0);
        await t.tap('warmGo');
        const ledBeat = await t.evalIn(async () => 1000 * (await import('/js/state.js')).g.per);
        await feet({dur: lengths(aura), beat: ledBeat, ledBeat, every: 1e9, tag: 'aura'});
        await t.adv(300);
        const page = await words(t, SEL.warm);
        must('yours: ' + page, page.includes('Now it is yours.') && (await saved(t)).mine.auraPedal === 1);
        await t.tap('warmBack');
        return page;
      };
      const inTime = await ending(o =>
        t.evalIn(
          async ([o, marks]) => {
            for (const [k, from] of marks.entries()) {
              await robot.play({...o, max: 1});
              await robot.raw([0xb0, 64, 0]);
              await robot.advance(80);
              await robot.raw([0xb0, 64, 127]);
              await robot.play({...o, ...(marks[k + 1] && {max: marks[k + 1] - from - 1})});
            }
          },
          [o, aura.pedal.map(x => aura.ev.findIndex(e => e.p === x))],
        ),
      );
      must(
        'in time: ' + inTime,
        inTime.includes('You used it in real music: The pedal.') && !/stayed down/.test(inTime),
      );
      const down = await ending(async o => {
        await foot(127);
        await t.evalIn(o => robot.play(o), o);
      });
      must('down all through: ' + down, down.includes('Your foot stayed down'));
      const none = await ending(o => t.evalIn(o => robot.play(o), o));
      must('no pedal: ' + none, none.includes('You played it without the pedal.') && !none.includes('Come back to it'));
      const never = await ending(o => t.evalIn(o => robot.play(o), o), {foot: 0, footless: 1});
      must('none at all: ' + never, never.includes('without the pedal. Come back to it when you have one.'));
    },
  },
  // your keys sound on every screen, unless you switch it off behind the bell, and a stray key an octave off does not make the right ones wrong
  'own-keys': {
    store: J({...FULL, mode: {L3b: {me: 1}}}),
    async run(t) {
      const sounds = async f => {
        const before = await t.evalIn(() => robot.sounds());
        await f();
        return (await t.evalIn(() => robot.sounds())) - before;
      };
      await t.tap('profile');
      await t.tap('profile');
      const home = await screen(t);
      must('a key sounds at home', (await sounds(() => t.press(96))) === 1);
      must(`and starts nothing: ${home} then ${await screen(t)}`, (await screen(t)) === home);
      await choose(t, 'L3b');
      await t.tap('play');
      must('a key sounds', (await sounds(() => t.press(52))) > 0);
      await t.tap('pauseBtn');
      must('a key sounds in a pause', (await sounds(() => t.press(61))) === 1);
      await t.tap('resume');
      await t.play('L3b', {beat: 750});
      const {slips} = await resultOf(t);
      must(`no slips after a stray E: ${slips}`, slips === 0);
      await t.tap('homeBtn');
      const on = await sounds(() => t.press(61));
      await t.tap('bell');
      await t.tap('byMic');
      must('by microphone: no switch for the sound', !(await shown(t, '#own')));
      await t.tap('byKeys');
      must('and back: a key sounds', (await sounds(() => t.press(61))) === 1);
      await t.tap('menuOwn');
      const off = await sounds(() => t.press(61));
      must(`the switch: ${on} then ${off}`, on === 1 && off === 0 && (await saved(t)).mute === 1);
    },
  },
  // every step of lesson 1, right: stars, the drummer joins, the band gets its name, the lesson is done and leads to the first screen
  lesson: {
    store: J({...NEW, bandName: undefined, pd: {L1: {0: 1}}}), // so that it is not shown first
    async run(t) {
      await playStep(t, 'L1', 0);
      await t.play('cde', {dur: lengths(byId('cde')), beat: 1000});
      await t.tap('play');
      await t.play('maryEven', {dur: lengths(byId('maryEven')), beat: 1224});
      await t.adv(1000, 'the drummer');
      const label = await t.evalIn(() => document.querySelector('#scene').getAttribute('aria-label'));
      must('who joins is read out: ' + label, label === 'Remy, the drummer, joins the band');
      const card = await words(t, '#scene .tag');
      must(
        'the drummer has a name: ' + card,
        card.startsWith('Remy, drummer') && card.endsWith('Joins because you held the beat through a whole tune'),
      );
      const {left, right} = await t.evalIn(() =>
        document.querySelector('#scene .tag').getBoundingClientRect().toJSON(),
      );
      must('the card is on the screen: ' + [left, right], left >= 0 && right <= (await t.evalIn(() => innerWidth)));
      must('the name waits for the scene', !(await shown(t, '#bandname')));
      await skipScene(t);
      // once, a page of its own asks what the band is called
      const page = () =>
        t.evalIn(() => {
          const parts = [...document.querySelectorAll('#bandname :is(h2, button, input)')],
            all = parts.filter(e => e.checkVisibility()),
            out = all.filter(e => {
              const b = e.getBoundingClientRect();
              return b.left < 0 || b.right > innerWidth || b.top < 0 || b.bottom > innerHeight;
            });
          return {
            ideas: document.querySelectorAll('#bandname .ideas button').length,
            out: out.map(e => e.textContent || e.tagName),
            low: Math.max(...all.map(e => e.getBoundingClientRect().bottom)),
            typing: document.activeElement.tagName === 'INPUT',
          };
        });
      for (const size of [...LOW, [UP.width, UP.height]]) {
        await t.resize(...size);
        const {ideas, out, typing} = await page();
        must(`three ideas, and all of it on the screen at ${size}: ${out}`, ideas === 3 && !out.length);
        must('no keyboard of the phone before the field is tapped', !typing);
      }
      await t.resize(814, 337);
      await t.press(60);
      await t.press(96);
      must('a key of the piano is no answer', await shown(t, SEL.bandTake));
      await t.tap('#bandname .ideas button');
      const field = () => t.evalIn(s => document.querySelector(s).value, SEL.bandField);
      must('an idea goes into the field: ' + (await field()), (await field()).length > 3);
      const loud = '<i>Loud & Late</i>';
      await t.evalIn(
        ([s, name]) => {
          const el = document.querySelector(s);
          el.focus();
          el.value = `  ${name}  `;
          el.dispatchEvent(new Event('input', {bubbles: true}));
        },
        [SEL.bandField, loud],
      );
      const {out, low} = await page();
      must(`over the keyboard of the phone there is room for all you need: ${low} ${out}`, low <= 150 && !out.length);
      await t.tap('bandTake');
      await t.resize(808, 336);
      must('the page is gone', !(await shown(t, '#bandname')));
      const s = await saved(t);
      must('the name is kept, without the spaces: ' + s.bandName, s.bandName === loud);
      must('the drummer joined', s.flag.beat === 1);
      must(
        'three stars for each step',
        [0, 1].every(k => s.star['L1.' + k] === 3),
      );
      must('the lesson is done', Object.keys(s.pd.L1).length === 2 && s.best.maryEven === 49);
      const ring = () => t.evalIn(() => document.querySelectorAll('#play .on').length);
      must('the ring round Next is full', (await ring()) === 2);
      await t.tap('play');
      must('then the first screen', (await screen(t)) === 'front');
      await t.tap('profile');
      must(
        'the profile has the name, as it was typed: ' + (await words(t, SEL.bandOwn)),
        (await words(t, SEL.bandOwn)) === loud,
      );
      await t.tap('bandOwn');
      must('a tap on it has the name in the field', (await field()) === loud);
      await t.tap('bandLater');
      must('and the way back leaves it', (await saved(t)).bandName === loud && (await shown(t, SEL.bandOwn)));
      await t.tap('bandOwn');
      await t.evalIn(s => (document.querySelector(s).value = 'Loud & Late'), SEL.bandField);
      await t.tap('bandTake');
      must('a new one is there at once', (await words(t, SEL.bandOwn)) === 'Loud & Late');
      await t.tap('profile');
      // a part where you play only beat 1, with both hands: the rest is faint, and the band plays it
      const jingle = byId('bellsBoth'),
        led = 60000 / (0.7 * jingle.bpm);
      await t.road();
      await t.evalIn(
        async k => {
          const [{practise}, part] = await Promise.all([import('/js/play/rehearsal.js'), import('/js/play/part.js')]);
          practise('bellsBoth');
          part.now.k = k; // the left hand alone is not played here
        },
        growing(jingle).findIndex(x => x.one === '1'),
      );
      await t.adv(500, 'the page before it');
      await t.tap('warmGo');
      await t.adv(1000, 'the part for beat 1');
      must('it is that part', (await words(t, SEL.taught)).includes('Beat 1 together'));
      const black = await t.evalIn(() =>
        [...document.querySelectorAll('#score ellipse')]
          .filter(e => !e.closest('g[opacity]'))
          .map(e => e.dataset.m)
          .join(' '),
      );
      must('both hands on beat 1, and all else is faint: ' + black, black.split(' ').length === 8);
      await t.shot('beat 1 together');
      await t.play('beat 1', {dur: [4], max: 4, beat: 1.25 * led, ledBeat: led});
      await t.play('beat 1', {dur: [4], ledBeat: led, until: SEL.told});
      const story = await words(t, SEL.told);
      must('it went well: ' + story, (await ticked(t)) && story.startsWith('Beat 1 together'));
      // the piece so far: once when the first time was clean, and twice after a slip. The last one of a tune goes by twice in any case
      const bells = growing(jingle),
        [early, late] = bells.flatMap((x, k) => (x.joined ? [k] : [])),
        from = k =>
          t.evalIn(async k => {
            const [{practise}, part] = await Promise.all([import('/js/play/rehearsal.js'), import('/js/play/part.js')]);
            practise('bellsBoth');
            part.now.k = k; // those before it are not played here
          }, k),
        // plays the piece so far to its end: how many rounds that took, by the notes
        soFar = async (k, slips = {}) => {
          await t.tap('warmGo');
          await t.adv(1000, 'the piece so far');
          const {n} = await t.evalIn(o => robot.play(o), {
            tag: 'the piece so far',
            dur: lengths(bells[k]),
            ledBeat: led,
            every: 1e9,
            slips,
            until: SEL.told,
          });
          must('it went well in the end: ' + (await words(t, SEL.told)), await ticked(t));
          return n / bells[k].ev.length;
        };
      await from(early - 1);
      await t.adv(500, 'the page before the part');
      await t.tap('warmGo');
      await t.adv(1000, 'the part');
      const jump = bells[early - 1];
      await t.play('the part', {dur: lengths(jump), max: jump.ev.length, beat: 1.25 * led, ledBeat: led});
      await t.play('the part', {dur: lengths(jump), ledBeat: led, until: SEL.told});
      const line = await words(t, SEL.told);
      must('the line before it: ' + line, line.includes('first with a rest. If it goes well, that is it.'));
      const clean = await soFar(early);
      must(`a clean first time is enough: ${clean} rounds`, clean === 1);
      await from(early);
      await t.adv(500, 'the page before it');
      const slipped = await soFar(early, {3: 'miss'});
      must(`after a slip the second one comes: ${slipped} rounds`, slipped === 2);
      await from(late);
      await t.adv(500, 'the page before the last one');
      const both = await soFar(late);
      must(`the last one has both: ${both} rounds`, both === 2);
    },
  },
  // the hand steps back as your level goes up: the same part at the open mic, on the bar tour and at the send-off
  handAway: {
    store: J(NEW),
    async run(t) {
      // its box, as checkVisibility() says yes to a part of a drawing that has display: none
      const hand = () => t.evalIn(() => !!document.querySelector('#teach .pic .hand')?.getBoundingClientRect().width),
        asks = () => shown(t, SEL.taughtHand),
        part = async (n, open) => {
          const star = Object.fromEntries(Array.from({length: open}, (_, v) => ['gig' + v, 2]));
          const s = J({...NEW, ...doneTo(n), open, star, flag: {beat: 1}});
          await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, s]);
          await t.reload();
          await t.road();
          await t.evalIn(async () => (await import('/js/play/rehearsal.js')).practise('joyLeft'));
          await t.adv(500, 'the page before it');
          await t.tap('warmGo');
          await t.adv(1000, 'the part is shown');
          must('it is that part', (await words(t, SEL.taught)).includes('Down the scale'));
        },
        begin = async () => {
          await t.tap('taughtMore');
          await t.press(60);
          await t.adv(300);
          must('at your own pace', (await words(t, SEL.taught)).includes('At your own pace'));
        };
      await part(4, 1);
      must('lesson 5: the hand plays it', (await hand()) && !(await asks()));
      await begin();
      must('and shows the next finger', (await hand()) && !(await asks()));
      await part(13, 2);
      must('on the bar tour the hand plays it too', (await hand()) && !(await asks()));
      await begin();
      must('but then you read', !(await hand()) && (await asks()));
      must(
        'and it says so',
        (await words(t, SEL.taught)).includes('Read the next note. The hand comes when you wait.'),
      );
      await t.shot('your own pace without the hand');
      await t.press(61);
      await t.adv(300);
      must('one miss is only a miss', !(await hand()));
      await t.press(61);
      await t.adv(300);
      must('two bring the hand', (await hand()) && !(await asks()));
      must('with its line', (await words(t, SEL.taught)).includes('The hand shows the next finger.'));
      await t.press(59);
      await t.adv(300);
      must('and it stays for the round', await hand());
      await part(13, 2);
      await begin();
      await t.adv(3000, 'a short wait');
      must('no hand yet', !(await hand()));
      await t.adv(4000, 'a long one');
      must('the hand comes when you wait', await hand());
      await part(13, 2);
      await begin();
      await t.tap('taughtHand');
      must('a tap brings it', (await hand()) && !(await asks()));
      await part(28, 4);
      must('from the send-off on you only hear it', !(await hand()) && (await asks()));
      await t.tap('taughtHand');
      must('and a tap brings the hand there too', (await hand()) && !(await asks()));
      await begin();
      must('for the whole part', await hand());
      // help that stays: a part that went badly, and the microphone
      await part(13, 2);
      const p = growing(byId('joyLeft'))[0],
        beat = 60000 / p.bpm,
        wrong = Object.fromEntries(Array.from({length: 100}, (_, i) => [i, 'wrong']));
      await t.play('joyLeft', {beat: 1.6 * beat, ledBeat: beat, dur: lengths(p), slips: wrong, until: SEL.told});
      must('it went badly: ' + (await words(t, SEL.told)), (await words(t, SEL.told)).includes('Once more'));
      await t.tap('warmGo');
      await t.adv(1000, 'the same part');
      await t.press(60); // it was shown already, so it is your turn at once
      await t.adv(300);
      must('the same part: ' + (await words(t, SEL.taught)), (await words(t, SEL.taught)).includes('At your own pace'));
      must('it has the hand again at your own pace', (await hand()) && !(await asks()));
      await part(13, 2);
      await begin();
      must('away on a keyboard', !(await hand()));
      await t.evalIn(async () => (await import('/js/state.js')).setSrc('mic'));
      await t.adv(300);
      must('by microphone the hand stays', (await hand()) && !(await asks()));
    },
  },
  // every way to be wrong while you lead: it waits, helps, and counts the slips. And a hand that is left out is told as that hand. An octave may do without its upper note, where the tune says so
  slips: {
    store: J(FULL),
    async run(t) {
      await playStep(t, at('L1a'), 0);
      await t.play('L1a', {
        beat: 1000,
        slips: {1: 'wrong', 3: 'octave', 5: 'wrong3', 7: 'octave3', 9: 'stall', 11: 'skip', 13: 'late'},
      });
      const r = await resultOf(t),
        won = await wonStars(t);
      must(
        `five slips, and the one star for the long note: ${J([r, won])}`,
        r.slips === 5 && J(won) === J(['Long notes held']),
      );
      await t.tap('again');
      await t.play('L1a', {shift: 12, beat: 800});
      const atOnce = await resultOf(t);
      must('a keyboard set an octave higher is fine', atOnce.slips === 0);
      // the same after a long look for the first note: there is help, and it costs nothing
      await t.tap('again');
      await t.adv(7600, 'nothing at the first note');
      const next = await words(t, '#big');
      must('help at the first note: ' + next, next.startsWith('Next:'));
      await t.play('L1a', {shift: 12, beat: 800});
      must('which costs nothing: ' + J(await resultOf(t)), J(await resultOf(t)) === J(atOnce));
      // what it says while it waits, line after line, and the fingers on the keys that are lit in the end
      const helps = async () => {
          const all = [];
          for (let i = 0; i < 32; i++) {
            await t.adv(500);
            const line = await words(t, '#big');
            if (line !== all.at(-1)) all.push(line);
          }
          return all;
        },
        fingers = () =>
          t.evalIn(() =>
            [...document.querySelectorAll('#keys text')]
              .map(e => e.textContent)
              .filter(x => +x)
              .sort()
              .join(' '),
          );
      // one note
      await t.tap('again');
      await t.play('L1a', {beat: 1000, max: 2});
      const one = await helps();
      must('one key and its finger: ' + J(one), J(one.slice(-2)) === J(['Next: E', 'E, the lit key, with finger 3']));
      must('and that finger is on it: ' + (await fingers()), (await fingers()) === '3');
      await t.tap('music');
      await t.tap('leave');
      // the first chord of a tune, with a tune note over it: two notes lead in
      const both = growing(byId('nowell')).findIndex(x => x.part === 'Both hands');
      await t.evalIn(async k => {
        const [{practise}, part] = await Promise.all([import('/js/play/rehearsal.js'), import('/js/play/part.js')]);
        practise('nowell');
        part.now.k = k; // the two parts before it are not played here
      }, both);
      await t.adv(500, 'the page before it');
      await t.tap('warmGo');
      await t.adv(1000, 'the part for both hands');
      must('it is that part', (await words(t, SEL.taught)).includes('Both hands'));
      await t.play('nowell', {beat: 1000, max: 2});
      const two = await helps();
      must(
        'the keys of each hand: ' + J(two),
        J(two.slice(-2)) ===
          J(['Left hand: D, F# and A. Right hand: D.', 'Left hand: D, F# and A. Right hand: D, with finger 1.']),
      );
      must('every lit key has its finger: ' + (await fingers()), (await fingers()) === '1 1 3 5');
      await t.tap('music');
      await t.tap('leave');
      // both hands, and only the right one plays. Its left hand has one note a bar, so the band never stops. One hand is only there for the last tune of a lesson, until it is yours
      await t.evalIn(async () => {
        delete (await import('/js/state.js')).save.mine.lightlyRow;
      });
      await choose(t, 'lightlyRow');
      await t.tap('play');
      await run(t, 'lightlyRow', {hand: 'r'});
      const said = await words(t, '#res .missed');
      must('the left hand was missing: ' + said, /Your left hand was missing\. Try it alone first\./.test(said));
      const [right, left] = await t.evalIn(() => {
        const pink = [...document.querySelectorAll('#res .missed .ev ellipse')].filter(e => e.closest('.slip'));
        return [false, true].map(low => pink.filter(e => e.matches('.low') === low).length);
      });
      must(`only the left hand is pink: ${right} and ${left}`, !right && left > 0);
      await t.tap('#onehand');
      const hand = await t.evalIn(async () => (await import('/js/state.js')).g?.o.hand);
      must('One hand is the left one: ' + hand, hand === 'l');
      // you lead: the note that is down already looks played, and the chord still waits
      await t.tap('music');
      await t.tap('leave');
      await t.evalIn(async () => ((await import('/js/state.js')).save.mode.bellsBoth = {me: 1}));
      await choose(t, 'bellsBoth');
      await t.tap('play');
      await t.press(64);
      const down = () =>
        t.evalIn(() => [...document.querySelectorAll('#score ellipse.down')].map(e => e.dataset.m).join());
      must('half a chord is shown: ' + (await down()), (await down()) === '64');
      await t.press(48);
      must('and then it goes on', (await down()) === '' && (await t.evalIn(() => robot.at())) === 1);
      // the octaves of the Moonlight: the low note is enough, and the thumb may come after it, or not at all
      await t.tap('music');
      await t.tap('leave');
      for (const octaves of ['low', 'late']) {
        await choose(t, 'L33b');
        await t.tap('play');
        await run(t, 'L33b', {octaves});
        const {slips} = await resultOf(t);
        must(`no slips with the upper notes ${octaves}: ${slips}`, slips === 0);
        await t.tap('homeBtn');
      }
      await t.evalIn(async () => ((await import('/js/state.js')).save.mode.L33b = {me: 1}));
      await choose(t, 'L33b');
      await t.tap('play');
      await t.adv(5000, 'the word about the pedal is over');
      await t.press(37);
      must('you lead: the right hand is still asked for', (await t.evalIn(() => robot.at())) === 0);
      await t.press(56);
      must('without the thumb it goes on', (await t.evalIn(() => robot.at())) === 1);
      await t.press(49);
      const wrong = await t.evalIn(async () => (await import('/js/state.js')).g.wrong);
      must(`and the thumb is no slip: ${wrong}`, wrong === 0 && (await t.evalIn(() => robot.at())) === 1);
    },
  },

  // ---------- a tune with the band ----------
  // three misses in a row take the tune back a bar, at the same speed, and so does the second time at that spot. The third time brings a stretch to practise, until it was clean twice in a row. After two rounds with slips only its hardest bar comes, and after five in all the tune goes on slower, to its end. After it, the bit to fix is played straight through, twice and then with the band, and the whole tune follows.
  practice: {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      const led = () => t.evalIn(() => robot.has('body.led'));
      await t.play('L1b', {ledBeat: 750, beat: 940, max: 12, slips: {9: 'miss', 10: 'miss', 11: 'wrong'}});
      const sounds = await t.evalIn(() => robot.sounds());
      must(`the band plays: ${sounds} sounds`, sounds > 60);
      must(
        'it goes back a bar, with the band: ' + (await words(t, '#turn')),
        /^Once more from bar 2 Watch the pink notes\.$/.test(await words(t, '#turn')) &&
          (await led()) &&
          !(await shown(t, '#on')),
      );
      const pink = () =>
        t.evalIn(() => [...new Set([...document.querySelectorAll('#score .ev.slip')].map(e => +e.dataset.i))].join());
      must('the three slips are pink: ' + (await pink()), (await pink()) === '9,10,11');
      must('and can be seen behind the words', await t.evalIn(() => robot.has('body.hush.why')));
      await t.tap('music');
      await t.tap('resume');
      must('and they stay pink after a pause: ' + (await pink()), (await pink()) === '9,10,11');
      // the robot counts from the bar it went back to, so the same three notes are its sixth to eighth
      const same = {5: 'miss', 6: 'miss', 7: 'wrong'};
      await t.play('L1b', {ledBeat: 750, beat: 940, max: 8, slips: same});
      must(
        'the second time at that spot too: ' + (await words(t, '#turn')),
        /^Once more from bar 2 Watch/.test(await words(t, '#turn')) && (await led()) && !(await shown(t, '#on')),
      );
      await t.play('L1b', {ledBeat: 750, beat: 940, max: 10, slips: same});
      must('the third time, a stretch to practise', (await shown(t, '#on')) && !(await led()));
      must('with the same pink notes: ' + (await pink()), (await pink()) === '9,10,11');
      // two notes of it were played already. The fourth from here is the first of the three, and only that one is wrong again
      await t.play('L1b', {beat: 940, max: 6, slips: {3: 'wrong'}});
      must('what was right is black in the next round: ' + (await pink()), (await pink()) === '9');
      const allWrong = Object.fromEntries(Array(90).fill('wrong').entries());
      await t.play('L1b', {beat: 940, max: 8, slips: allWrong});
      must(
        'after two rounds only one bar: ' + (await words(t, '#turn')),
        (await words(t, '#turn')) === 'Only bar 3 now',
      );
      const bit = await t.evalIn(async () => {
        const {g} = await import('/js/state.js');
        return [g.sec.a, g.sec.b, g.tint.size, document.querySelector('#keys').hidden].join();
      });
      must('its four notes, with the hand that plays them: ' + bit, bit === '8,11,1,false');
      const {n: notes} = await t.evalIn(o => robot.play(o), {
        tag: 'only bar 3',
        dur: lengths(byId('L1b')),
        ledBeat: 750,
        beat: 940,
        max: 90,
        slips: allWrong,
        until: 'body.led',
      });
      must(`three times, so five rounds in all: ${notes} notes`, notes === 12);
      await t.adv(100);
      must('then the band is back', !(await shown(t, '#on')));
      must(
        'and the page says how: ' + (await words(t, '#turn')),
        (await words(t, '#turn')) === 'It comes back tomorrow. Now a little slower, with the band',
      );
      const beat = await t.evalIn(async () => 1000 * (await import('/js/state.js')).g.per);
      must('slower than before: ' + beat, Math.abs(beat - 750 / 0.8) < 0.01);
      must('and it is due from tomorrow on', (await saved(t)).back.L1b.join() === '2026-01-15,0');
      await t.tap('music');
      await t.tap('resume');
      const after = await t.evalIn(async () => 1000 * (await import('/js/state.js')).g.per);
      must('and it stays so after a pause: ' + after, after === beat);
      await t.play('L1b', {ledBeat: 750 / 0.8, beat: 940});
      must('the tune is over', (await screen(t)) === 'res' && (await resultOf(t)).slips > 0);
      must('the slips are kept', (await slipsSaved(t, 'L1b')) > 0);
      await t.tap('play');
      await t.tap('music');
      await set(t, 'slips');
      await t.tap('resume');
      const seen = [];
      while (seen.length < 60 && seen.at(-1) !== 0) {
        await t.play('L1b', {ledBeat: 750, max: 1});
        const last = await t.evalIn(() => [...document.querySelectorAll('#score .ev.hit')].at(-1)?.dataset.i);
        if (last) seen.push(+last);
      }
      must(
        `the bit to fix has no gaps, three times, then the whole tune: ${seen}`,
        seen[0] > 0 &&
          seen.length > 18 &&
          seen.slice(1, -1).every((x, i) => x === seen[i] + 1 || x === seen[0]) &&
          seen.filter(x => x === seen[0]).length === 3 &&
          !(await shown(t, '#on')),
      );
    },
  },
  // The bit to fix that would not go: the whole tune is slower after it. A stretch whose hardest bar went well twice: then all of it once, and the band at the speed you had in it.
  'hardest-bar': {
    store: J(FULL),
    async run(t) {
      const allWrong = Object.fromEntries(Array(90).fill('wrong').entries()),
        turn = () => words(t, '#turn'),
        beat = () => t.evalIn(async () => 1000 * (await import('/js/state.js')).g.per),
        bit = () =>
          t.evalIn(async () => {
            const {sec} = (await import('/js/state.js')).g;
            return sec && [sec.a, sec.b].join();
          });
      await choose(t, 'L1b');
      await t.tap('play');
      const same = {5: 'miss', 6: 'miss', 7: 'wrong'};
      await t.play('L1b', {ledBeat: 750, max: 12, slips: {9: 'miss', 10: 'miss', 11: 'wrong'}});
      await t.play('L1b', {ledBeat: 750, max: 8, slips: same});
      await t.play('L1b', {ledBeat: 750, beat: 940, max: 10, slips: same});
      must('a stretch of two bars: ' + (await bit()), (await bit()) === '4,11');
      // two of its notes were played already
      await t.play('L1b', {beat: 940, max: 6, slips: {3: 'wrong'}});
      await t.play('L1b', {beat: 940, max: 8, slips: {5: 'wrong'}});
      must('only its hardest bar: ' + (await turn()), (await turn()) === 'Only bar 3 now' && (await bit()) === '8,11');
      await t.play('L1b', {beat: 940, max: 4});
      must('clean once: ' + (await turn()), (await turn()) === 'Clean. Once more' && (await bit()) === '8,11');
      await t.play('L1b', {beat: 940, max: 4});
      must('clean twice: ' + (await turn()), (await turn()) === 'Now all of it' && (await bit()) === '4,11');
      await t.play('L1b', {beat: 940, max: 8});
      // played at 940 a beat where the band has 750: it takes that speed at once
      must(
        'that once, and the band: ' + (await turn()),
        (await turn()) === 'Now a little slower, with the band' && !(await bit()),
      );
      must('at the speed of the stretch: ' + (await beat()), Math.abs((await beat()) - 940) < 20);
      await t.tap('music');
      await t.tap('leave');
      // the bars that went wrong are kept, and now they would not go
      await choose(t, 'L1b');
      await t.tap('play');
      await t.tap('music');
      await set(t, 'slips');
      await t.tap('resume');
      await t.play('L1b', {ledBeat: 750, beat: 940, max: 90, slips: allWrong, until: 'body.led'});
      await t.adv(100);
      must(
        'the whole tune is slower: ' + (await turn()),
        (await turn()) === 'It comes back tomorrow. Now the whole tune, slower',
      );
      must('at 80 percent: ' + (await beat()), Math.abs((await beat()) - 750 / 0.8) < 0.01);
      const practice = await t.evalIn(async () => (await import('/js/state.js')).md.bpm);
      must('and that is no speed you chose', practice === undefined);
    },
  },
  // Right notes at three quarters of the speed of the band: it stops once, takes that speed and keeps it. What was only late is no slip, and the next run starts slower.
  behind: {
    front: true,
    store: J({...NEW, pd: doneTo(3).pd, mine: doneTo(2).mine}),
    async run(t) {
      await t.road();
      await t.tap('big');
      await t.tap('big');
      await passTurn(t);
      await t.tap('warmGo');
      await t.adv(100);
      const {stops, led, per} = await ownSpeed(t, 60 / 42);
      must('it stops once, and says why: ' + J(stops), J(stops) === J(['The band slows down for you From bar 1']));
      must('the band leads all the way, at your speed: ' + per, led && Math.abs(per - 60 / 42) < 0.03);
      await t.adv(500, 'the page after it');
      const page = await words(t, '#warm .tell');
      must(
        'the speed was the trouble: ' + page,
        page.includes('You know the notes. The band was too fast, so next time it starts slower.'),
      );
      const {through, mine} = await saved(t);
      must('right notes open the road: ' + J(through), through?.odeEven === 2 && !mine.odeEven);
      const next = await t.evalIn(async () => {
        const [{tempo}, {byId}] = await Promise.all([import('/js/play/modes.js'), import('/js/content/pieces.js')]);
        return tempo(byId('odeEven'));
      });
      must('the next run starts at that speed: ' + next, Math.abs(next - 42) <= 1);
    },
  },
  // the same in swing, by a player whose pairs are even: the band takes the speed of its beats, and not that of its longest step
  'behind-swing': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L24b');
      await t.tap('play');
      await t.adv(100);
      const bpm = await t.evalIn(async () => (await import('/js/state.js')).g.o.bpm),
        own = 60 / (0.9 * bpm),
        {stops, led, per} = await ownSpeed(t, own);
      must('it stops once: ' + J(stops), J(stops) === J(['The band slows down for you From bar 1']));
      must(`at your speed: ${per} for ${own}`, led && Math.abs(per - own) < 0.03 * own);
    },
  },
  // five notes come much too fast, and then none: the band stops and says that you were ahead of it
  'too-fast': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {ledBeat: 750, max: 3});
      const keys = await t.evalIn(async () => (await import('/js/state.js')).g.ev.slice(3, 8).map(e => e.n[0].m));
      for (const m of keys) {
        await t.press(m);
        await t.adv(300);
      }
      await t.adv(1500, 'the band goes by');
      const turn = await words(t, '#turn');
      must('it says why: ' + turn, turn === 'Once more from bar 1 You were ahead of the band. Wait for the beat.');
    },
  },
  // The hardest bar of a tune for both hands goes wrong: the right hand plays it alone and the band has the left, also the last note, which is for the left hand only. Then both are asked again.
  'one-hand-stretch': {
    store: J(FULL),
    async run(t) {
      const dur = lengths(byId('starBroken')),
        turn = () => words(t, '#turn'),
        faint = () =>
          t.evalIn(() =>
            [false, true]
              .map(low =>
                [...document.querySelectorAll('#score .ev ellipse')]
                  .filter(e => e.matches('.low') === low)
                  .every(e => getComputedStyle(e).opacity === '0.25'),
              )
              .join(),
          ),
        sec = () =>
          t.evalIn(async () => {
            const {g} = await import('/js/state.js');
            return g.sec && [g.sec.a, g.sec.b, g.sec.one, g.wrong + g.skips - g.sec.w - g.sec.s].join();
          });
      await choose(t, 'starBroken');
      await t.tap('play');
      // three times the right hand is missing in bar 2. No key in its last beat, as the band has stopped by then
      for (let i = 0; i < 3; i++) {
        await t.play('starBroken', {dur, ledBeat: 790, beat: 940, max: 4});
        await t.play('starBroken', {dur, ledBeat: 790, beat: 940, max: 3, hand: 'l'});
        await t.adv(700, 'the right hand is missing');
        if (i < 2) must('it says so: ' + (await turn()), (await turn()).endsWith(' The right hand was missing.'));
      }
      must('a stretch of two bars: ' + (await sec()), (await sec()) === '0,7,,0');
      const bar2 = {4: 'wrong', 5: 'wrong', 6: 'wrong'};
      for (let i = 0; i < 2; i++) await t.play('starBroken', {dur, beat: 940, max: 8, slips: bar2});
      must('only bar 2: ' + (await turn()), (await turn()) === 'Only bar 2 now' && (await sec()) === '4,7,,0');
      await t.play('starBroken', {dur, beat: 940, max: 4, slips: {0: 'wrong'}});
      must(
        'then one hand: ' + (await turn()),
        (await turn()) === 'Right hand only. The band plays the left.' && (await sec()) === '4,7,r,0',
      );
      await t.adv(2000, 'the words are over');
      must('the left hand is faint: ' + (await faint()), (await faint()) === 'false,true');
      const at = () => t.evalIn(() => robot.at()),
        low = await t.evalIn(() => robot.read(4, 'l')[0]);
      await t.press(low);
      must('a key of the left hand is neither right nor wrong: ' + (await sec()), (await sec()) === '4,7,r,0');
      must('and the note still waits', (await at()) === 4);
      await t.play('starBroken', {dur, beat: 940, max: 3, hand: 'r'});
      must('three keys of the right hand, and the last note is for the left: ' + (await at()), (await at()) === 7);
      await t.adv(1500, 'the band plays it');
      must('both hands again: ' + (await turn()), (await turn()) === 'Now both hands' && (await sec()) === '4,7,,0');
      must('and nothing is faint: ' + (await faint()), (await faint()) === 'false,false');
      await t.adv(2000, 'the words are over');
      const [l, r] = await t.evalIn(() => [robot.read(4, 'l')[0], robot.read(4, 'r')[0]]);
      await t.press(r);
      must('one hand is not enough now', (await at()) === 4);
      await t.press(l);
      must('both are', (await at()) === 5);
      await t.play('starBroken', {dur, beat: 940, max: 3});
      await t.adv(100);
      must('after five rounds the band is back', !(await sec()) && (await t.evalIn(() => robot.has('body.led'))));
    },
  },
  // a tune in a key you know well goes faster only after a run with at most one slip in ten notes, though fewer right ones have their stars too. The button for it is never the yellow one
  'faster-offer': {
    store: J({...FULL, keys: {C: {level: 5}}}),
    async run(t) {
      const play = async slips => {
        await choose(t, 'L1b');
        await t.tap('play');
        await t.play('L1b', {ledBeat: 750, slips});
        must('the tune is over', (await screen(t)) === 'res');
        const won = await wonStars(t);
        must(`right and in time: ${won}`, won.some(w => /^Notes/.test(w)) && won.some(w => /^Steady/.test(w)));
      };
      // four of 30 notes, far enough apart that the band does not stop
      await play({3: 'miss', 11: 'miss', 19: 'miss', 27: 'miss'});
      must('no faster speed after four slips', !(await shown(t, '#faster')));
      await play({});
      must('80 to 96 after a clean run: ' + (await words(t, '#faster')), (await words(t, '#faster')) === '80 to 96');
      for (const size of [
        [932, 430],
        [430, 760],
      ]) {
        await t.resize(...size);
        const {yellow, moved, over, out} = await t.evalIn(() => {
          const box = e => e.getBoundingClientRect(),
            buttons = [...document.querySelectorAll('#setup > button')].filter(e => e.checkVisibility()),
            isYellow = e => e && getComputedStyle(e).backgroundColor === 'rgb(255, 208, 90)',
            play = document.querySelector('#play'),
            spot = () => [box(play).x, box(play).y].map(Math.round).join(),
            f = box(document.querySelector('#faster')),
            others = [...buttons.filter(e => e.id !== 'faster'), ...document.querySelectorAll('#res .nm, #res .star')],
            here = spot();
          document.body.dataset.kind = 'step';
          const usual = spot();
          document.body.dataset.kind = 'faster';
          return {
            yellow: buttons.filter(e => isYellow(e) || isYellow(e.querySelector('.go'))).map(e => e.id),
            moved: here !== usual,
            over: others
              .filter(e => {
                const b = box(e);
                return b.left < f.right && b.right > f.left && b.top < f.bottom && b.bottom > f.top;
              })
              .map(e => e.id || e.getAttribute('class')),
            out: f.left < 0 || f.right > innerWidth || f.bottom > innerHeight,
          };
        });
        must(`only Play is yellow at ${size}: ${yellow}`, yellow.join() === 'play');
        must(`and it stands at its usual place at ${size}`, !moved);
        must(`the button lies on nothing at ${size}: ${over}`, !over.length && !out);
      }
      await t.tap('#faster');
      must('the speed is kept', (await saved(t)).mode.L1b.bpm === 96 && (await running(t)));
    },
  },
  // just inside and just outside a fifth of a beat, which is how far a note may be off to be in time, a right note that comes after it was given up, which is no slip, and the time a long note must be held
  edges: {
    store: J({...FULL, fin: {L1b: 1, L2b: 1}}),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {
        ledBeat: 750,
        slips: {2: 'late:90', 5: 'miss', 12: 'late:200', 18: 'early:80', 24: 'early:200'},
      });
      must('missed is a slip, late or early is not', (await resultOf(t)).slips === 1);
      const stars = await words(t, '#res .won');
      must('the result tells notes and timing apart: ' + stars, /29 of 30.*1 early1 late/.test(stars));
      await choose(t, 'L2b');
      await t.tap('play');
      await t.play('L2b', {ledBeat: 667, slips: {2: 'hold:700', 5: 'hold:760', 10: 'hold:1430', 17: 'hold:1500'}});
      const said = await words(t, '#small');
      must('one long note let go: ' + said, / 0 slips.*held: 6 of 7/.test(said));
    },
  },
  // two hands on a phone: the line you play stays where it is, and the next one is there before you need it
  'read-ahead': {
    store: J(FULL),
    size: {width: 932, height: 430},
    async run(t) {
      // on a small phone with one line: in its last bar, the first bar of the next one is in sight, where it stays when its line comes
      await t.resize(808, 336);
      await choose(t, 'L3b');
      await t.tap('play');
      const look = () =>
        t.evalIn(async () => {
          const {page} = await import('/js/draw/sheet.js'),
            lines = [...document.querySelectorAll('#score .sys')],
            bar = document.querySelector('#score .bar.here'),
            L = lines.indexOf(bar?.closest('.sys')),
            bars = [...(lines[L]?.querySelectorAll('.bar') || [])],
            first = k => {
              const head = lines[k]?.querySelector(`[data-i="${page.lineOf.indexOf(k)}"] ellipse`);
              if (!head || lines[k].style.display === 'none') return '';
              const id = lines[k].getAttribute('clip-path')?.match(/#(\w+)/)[1],
                cut = id && document.getElementById(id).firstElementChild,
                x = +head.getAttribute('cx'),
                from = cut ? +cut.getAttribute('x') : 0,
                {left, top} = lines[k].querySelector('.bar').getBoundingClientRect();
              if (cut && (x < from || x > from + +cut.getAttribute('width'))) return '';
              return [left, top].map(Math.round).join();
            };
          return {
            K: page.K,
            n: lines.length,
            L,
            last: bars.length > 1 && bars.at(-1) === bar,
            cut: !!lines[L]?.getAttribute('clip-path'),
            next: first(L + 1),
            own: first(L),
          };
        });
      const peeks = []; // where the first bar of each line was, before its line came
      let at = {L: 0, n: 2};
      for (let k = 0; at.L + 1 < at.n && k < 60; k++) {
        await run(t, 'L3b', {max: 1, ledBeat: 1224});
        const was = at.L;
        at = await look();
        must('one line on a small phone: ' + at.K, at.K === 1);
        if (at.L > was) must(`line ${at.L} came where its bar was: ${peeks[at.L]}, ${at.own}`, at.own === peeks[at.L]);
        if (at.L + 1 === at.n) break;
        must(`the next line is in sight in the last bar only, note ${k}: ${J(at)}`, !!at.next === at.last);
        if (!at.cut) continue;
        must('it stays where it is', (peeks[at.L + 1] ??= at.next) === at.next);
      }
      must(
        'at the end of every line: ' + J(peeks),
        at.n > 1 && at.L + 1 === at.n && peeks.filter(Boolean).length === at.n - 1,
      );
      await t.tap('music');
      await t.tap('leave');
      await t.resize(932, 430);
      await choose(t, 'L16b');
      await t.tap('play');
      const lines = () =>
        t.evalIn(() =>
          [...document.querySelectorAll('#score .sys')]
            .map((s, i) => [i, s.style.display, s.querySelector('.here') ? '*' : ''])
            .filter(([, hidden]) => !hidden)
            .map(([i, , here]) => i + here)
            .join(),
        );
      const seen = [];
      for (const max of [3, 6, 2]) {
        await run(t, 'L16b', {max});
        seen.push(await lines());
      }
      must(
        'the played line makes room in the second bar of the next: ' + seen.join(' '),
        seen.join(' ') === '0*,1 0,1* 1*,2',
      );
      // a scale goes on in the next line, so the next round is there to read before this one ends
      await t.tap('music');
      await t.tap('leave');
      await choose(t, 'C1');
      await t.tap('play');
      const places = () =>
        t.evalIn(() =>
          ['.sys', '.twin']
            .map(c => document.querySelector('#score ' + c))
            .map(
              s =>
                s.style.display ||
                (s.getBoundingClientRect().top - document.getElementById('lane').getBoundingClientRect().top > 100
                  ? 'under'
                  : 'over'),
            )
            .join(),
        );
      await run(t, 'C1', {max: 10});
      const first = await places();
      await run(t, 'C1', {max: 8});
      must(
        `round two is in the next line: ${first}, ${await places()}`,
        first === 'over,under' && (await places()) === 'under,over',
      );
      // the left hand alone: a line with no other beside it is in the lower place, before the run, in a hard spot and in the last round
      await t.tap('music');
      await t.tap('leave');
      await choose(t, 'A1l');
      must('one line for the left hand is low: ' + (await places()), (await places()) === 'under,none');
      await t.tap('play');
      must('with the next round under it: ' + (await places()), (await places()) === 'over,under');
      await run(t, 'A1l', {max: 3});
      await t.evalIn(async () => (await import('/js/play/lead.js')).drill(2));
      must('a hard spot is low: ' + (await places()), (await places()) === 'under,none');
    },
  },
  // the pause: time stands still, the game plays it for you, another speed, one hand alone. Then what its first page has for this run only
  pause: {
    store: J(FULL),
    size: UP,
    async run(t) {
      await choose(t, 'L3b');
      await t.tap('play');
      await t.play('L3b', {ledBeat: 1224, max: 5});
      await t.tap('music');
      must('nothing moves in a pause', (await changes(t)) === 0);
      await t.tap('hear'); // on the first page. 49 a minute, slower than printed, as it is new
      await t.adv(60000, 'heard it all');
      must('back in the pause after hearing it', await shown(t, SEL.resume));
      await set(t, 'slower', 'slower', 'left');
      await t.tap('resume');
      await t.play('L3b', {ledBeat: 1463, dur: [4]});
      const s = await saved(t);
      must('slower', s.mode.L3b.bpm === 41 && /^41 /.test(await words(t, '#big')));
      must('one hand alone does not finish a lesson', !s.fin.L3b && !s.best.L3b);
      await choose(t, 'L3b');
      await t.tap('play');
      await t.play('L3b', {ledBeat: 1463, max: 5});
      await t.tap('music');
      await t.tap('settings');
      must('the settings need the room', !(await shown(t, SEL.slow)) && !(await shown(t, SEL.hear)));
      must('with a keyboard there is no word about one', !(await shown(t, '#pcable')));
      await t.tap('settings');
      await t.tap('slow');
      const share = await words(t, SEL.slow);
      must('a tap on Slower: ' + share, share.includes('85% speed'));
      await t.tap('resume');
      const bpm = await t.evalIn(async () => (await import('/js/state.js')).g.o.bpm);
      must('this run is slower: ' + bpm, bpm === 35);
      must('and nothing of it is saved', (await saved(t)).mode.L3b.bpm === 41);
      await t.tap('music');
      const top = () => shown(t, '#ptop');
      must('it would go on', !(await top()));
      for (const [says, line] of [
        ['Left hand', true],
        ['Right hand', true],
        ['One hand', false],
      ]) {
        await t.tap('oneHand');
        const now = await words(t, SEL.oneHand);
        must(`${says}: ${now}`, now === says && (await top()) === line);
      }
    },
  },
  // off-beats late. Even eighths are right notes, but not as steady.
  swing: {
    store: J({...FULL, mode: {L24b: {me: 1}}}),
    async run(t) {
      await choose(t, 'L24b');
      for (const [o, ok] of [
        [{}, r => r.steady >= 95],
        [{dur: byId('L24b').ev.map(e => e.d)}, r => r.steady < 80],
      ]) {
        await t.tap('play');
        await run(t, 'L24b', o);
        const r = await resultOf(t);
        must(J(r), r.slips === 0 && ok(r));
        const how = await words(t, '#small');
        must('even pairs are told: ' + how, how.includes(EVEN_PAIRS) === !!o.dur);
      }
      // the drill before it: the first round waits for you, and then the drummer does not
      await choose(t, 'L24a');
      await t.tap('play');
      const led = () => t.evalIn(() => robot.has('body.led')),
        o = {dur: lengths(byId('L24a')), beat: 857, ledBeat: 857, every: 1e9};
      await t.evalIn(o => robot.play(o), {...o, max: 6});
      must('you lead the first round', !(await led()));
      await t.evalIn(o => robot.play(o), {...o, max: byId('L24a').ev.length - 6});
      const now = await words(t, '#turn');
      must('then the drummer leads: ' + now, (await led()) && now === 'Now with the drummer');
      await t.evalIn(o => robot.play(o), {...o, max: 6});
      const drums = await t.evalIn(async () => {
        await robot.advance(2000);
        const before = robot.sounds();
        await robot.advance(4000);
        return robot.sounds() - before;
      });
      must('he goes on when you stop: ' + drums, drums >= 8 && (await led()));
    },
  },
  // the same with the band: even pairs, then long and short but all of it a little late
  'swing-led': {
    store: J({...FULL, mode: {L24b: {bpm: 59}}}),
    async run(t) {
      const {ev} = byId('L24b'),
        ledBeat = 60000 / 59,
        // those between the beats come as long after the note before as they are printed, and do not wait for the band
        between = Object.fromEntries(ev.flatMap((e, i) => (i && Math.abs(e.p % 1) === 0.5 ? [[i, 'early:0']] : [])));
      for (const [o, even] of [
        [{dur: ev.map(e => e.d), slips: between}, true],
        [{slips: Object.fromEntries(ev.map((_, i) => [i, 'late:120']))}, false],
      ]) {
        await choose(t, 'L24b');
        await t.tap('play');
        await run(t, 'L24b', {ledBeat, ...o});
        must('no slips', (await resultOf(t)).slips === 0);
        const how = await words(t, '#small');
        must('even pairs are told: ' + how, how.includes(EVEN_PAIRS) === even);
        if (even) must('and no bar with it: ' + how, !/most of all in bar/.test(how));
      }
    },
  },
  // what each player has in one bar of a tune that names its groove, and of one that does not
  grooves: {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L25b');
      await t.tap('play');
      const bar = (id, n, mic) =>
        t.evalIn(
          async ([id, n, mic]) => {
            const {groove} = await import('/js/play/band.js'),
              {byId} = await import('/js/content/pieces.js'),
              {ctx} = await import('/js/sound.js'),
              state = await import('/js/state.js'),
              was = state.src,
              p = byId(id),
              from = ctx.currentTime,
              before = robot.made().length,
              heard = {};
            if (mic) state.setSrc('mic');
            for (let x = 0; x < p.bar; x += 0.5) groove(p, x, p.h[Math.floor(x / (p.hb || p.bar))], from + x, 1, n);
            state.setSrc(was);
            const WHO = {
              8000: 'kick',
              2500: 'snare',
              7500: 'hat',
              3600: 'brush',
              500: 'bass',
              200: 'bass',
              3000: 'guitar',
              3200: 'guitar',
            };
            for (const s of robot.made().slice(before))
              (heard[WHO[s.f]] ??= new Set()).add(Math.round((s.from - from) * 2) / 2);
            return Object.fromEntries(
              Object.entries(heard)
                .sort()
                .map(([who, at]) => [who, [...at].join(' ')]),
            );
          },
          [id, n, mic],
        );
      for (const [id, n, mic, want] of [
        ['L25b', 4, false, {bass: '0 1 2 3', brush: '1 3', guitar: '1 3', hat: '0 1 1.5 2 3 3.5', kick: '0 2'}],
        ['L22b', 4, false, {bass: '0 1', brush: '0.5 1.5', guitar: '0.5 1.5'}],
        ['L22b', 1, false, {brush: '0 0.5 1 1.5'}], // the drummer always keeps the beat
        ['L26b', 2, false, {bass: '0 1.5 2 3.5', hat: '0 0.5 1 1.5 2 2.5 3 3.5', kick: '0 2 2.5', snare: '1 3'}],
        ['L33b', 4, false, {bass: '0 2', guitar: '1 3'}],
        ['L33b', 1, false, {brush: '0 1 2 3'}],
        ['L33b', 4, true, {bass: '0 2', brush: '0 1 2 3', guitar: '1 3'}],
        ['elise', 4, false, {bass: '0'}],
        ['L1b', 3, false, {bass: '0 2', guitar: '1 2 3', hat: '0 0.5 1 1.5 2 2.5 3 3.5', kick: '0 2', snare: '1 3'}],
      ]) {
        const now = J(await bar(id, n, mic));
        must(`${id} with ${n}${mic ? ' by microphone' : ''}: ${now}`, now === J(want));
      }
    },
  },
  // the sounds from the shop: what one bar has with all of them, and the end of a tune. A tune with a groove of its own and the microphone leave them out
  sounds: {
    store: J({
      ...FULL,
      own: ['brushes', 'walk', 'ending', 'horns'],
      look: {sound: ['brushes', 'walk', 'ending', 'horns']},
    }),
    async run(t) {
      await choose(t, 'star');
      await t.tap('play');
      const bar = (id, k, mic) =>
        t.evalIn(
          async ([id, k, mic]) => {
            const {groove} = await import('/js/play/band.js'),
              {byId} = await import('/js/content/pieces.js'),
              {ctx} = await import('/js/sound.js'),
              state = await import('/js/state.js'),
              was = state.src,
              p = byId(id),
              from = ctx.currentTime,
              before = robot.made().length,
              WHO = {2500: 'snare', 3600: 'brush', 500: 'bass', 200: 'bass', 1000: 'horns'},
              heard = {};
            if (mic) state.setSrc('mic');
            for (let x = 0; x < p.bar; x += 0.5) {
              const at = k * p.bar + x;
              groove(p, at, p.h[Math.floor(at / (p.hb || p.bar))], from + x, 1, 3);
            }
            state.setSrc(was);
            for (const s of robot.made().slice(before))
              if (WHO[s.f]) (heard[WHO[s.f]] ??= new Set()).add(Math.round((s.from - from) * 2) / 2);
            return Object.fromEntries(
              Object.entries(heard)
                .sort()
                .map(([who, at]) => [who, [...at].join(' ')]),
            );
          },
          [id, k, mic],
        );
      for (const [id, k, mic, want] of [
        ['L1b', 0, false, {bass: '0 1 2 3', brush: '1 3'}],
        ['L1b', 3, false, {bass: '0 1 2 3', brush: '1 3', horns: '3 3.5'}],
        ['L1b', 3, true, {bass: '0 2', snare: '1 3'}],
        ['L26b', 0, false, {bass: '0 1.5 2 3.5', snare: '1 3'}],
      ]) {
        const now = J(await bar(id, k, mic));
        must(`${id}, bar ${k + 1}${mic ? ' by microphone' : ''}: ${now}`, now === J(want));
      }
      const ends = await t.evalIn(
        async dur => {
          const {g} = await import('/js/state.js'),
            {ctx} = await import('/js/sound.js'),
            beat = g.per * 1000,
            crashes = () => robot.made().filter(s => s.f === 4500).length,
            before = crashes();
          await robot.play({dur, beat, ledBeat: beat, every: 1e9});
          await robot.advance(3000);
          return [crashes() - before, ctx.currentTime > 0];
        },
        lengths(byId('star')),
      );
      must('a crash after the last note: ' + ends, ends[0] === 1);
    },
  },
  // the band's bars: any key may sound there and nobody minds
  calls: {
    store: J(FULL),
    async run(t) {
      // the whole band stops in your rest. The first one is left clean, and the second one is broken by a key
      await choose(t, 'bunsRest');
      await t.tap('play');
      const made = await t.evalIn(
        async dur => {
          const {g} = await import('/js/state.js'),
            beat = g.per * 1000,
            o = {dur, beat, ledBeat: beat, every: 1e9};
          await robot.play({...o, max: 6}); // bars 1 and 2
          await robot.advance(1.3 * beat);
          await robot.press(61);
          await robot.play({...o, max: 1});
          await robot.advance(beat / 2);
          const at = s => (s - g.t0) / g.per;
          return robot.made().map(s => ({...s, from: at(s.from), to: at(s.to)}));
        },
        lengths(byId('bunsRest')),
      );
      const drums = made.filter(s => s.type === 'highpass'),
        within = (a, b) => drums.filter(s => s.from > a - 0.01 && s.from < b - 0.01).length,
        bass = made.filter(s => s.type === 'lowpass' && s.f === 500 && s.from > 1.9 && s.from < 2.1),
        crashes = drums.filter(s => s.f === 4500).map(s => +s.from.toFixed(1));
      must('the drums play up to the rest', within(2, 3) > 0);
      must('and stop in it, in both bars', !within(3, 4) && !within(7, 8));
      must('the bass is over by then: ' + bass.map(s => s.to), bass.length && bass.every(s => s.to < 3.06));
      must('a cymbal after the clean rest, and none after the other: ' + crashes, J(crashes) === J([4]));
      must('the band is back after both', within(4, 5) > 0 && within(8, 8.3) > 0);
      await t.tap('music');
      await t.tap('leave');
      // joined: how many are in the band. light: who has it while the band plays. answers: how many notes each of your bars has
      for (const [id, joined, light, answers] of [
        ['L23b', 3, 'p2', [4, 5, 5, 6]],
        ['maryEcho', 1, 'p0', [3, 3, 3, 3]], // the drummer alone: the guitar sounds all the same
        ['dotEcho', 0, '', [3, 3, 3, 3]], // nobody yet: the light stays on you
      ]) {
        const p = byId(id),
          ms = 60000 / p.bpm;
        await t.evalIn(async n => {
          const {save} = await import('/js/state.js');
          save.band = n;
          save.flag = Object.fromEntries(['beat', 'chords', 'scales'].slice(0, n).map(x => [x, 1])); // so nobody waits to join
        }, joined);
        await choose(t, id);
        await t.tap('play');
        for (const max of answers) {
          must(
            `${id}: the band has its turn`,
            await t.evalIn(() => robot.advance(8000, () => robot.has('#stage.call'))),
          );
          const lit = await t.evalIn(() => ['p0', 'p1', 'p2', 'p3'].filter(x => robot.has(`#${x}.solo`)).join());
          must(`${id}: the light is on ${light || 'you'}: ${lit}`, lit === light);
          must(`${id}: no note asks for a key`, await t.evalIn(() => !robot.has('.ev.now')));
          for (const m of [60, 61, 66]) await t.press(m);
          await t.play('drill', {dur: lengths(p), ledBeat: ms, max});
        }
        await t.adv(300, 'after ' + id);
        must(`${id}: no slips`, (await resultOf(t)).slips === 0);
      }
    },
  },
  // a solo of your own: the keys are lit, any of them will do, and then the tune ends
  // On its side the keyboard may have to lie on the music, upright it is on the stage.
  jam: {
    store: J(FULL),
    size: {width: 932, height: 430},
    async run(t) {
      await playSolo(t);
      const first = await words(t, '#res');
      must('the solo is answered: ' + first, /Every printed note was right.*that is a riff\./.test(first));
      must('and can be heard: ' + first, first.includes('Hear your solo'));
      await t.tap('[data-tape]');
      must('it plays', await shown(t, '[data-tape].on'));
      await t.tap('[data-tape]');
      must('and a second tap stops it', !(await shown(t, '[data-tape].on')));
      // the low notes only. Nothing comes next, so the one button plays it again
      await t.tap('play');
      await run(t, 'L23c');
      const then = await words(t, '#res');
      must('two notes to try: ' + then, then.includes('The band kept your place. Try two notes: C and E flat.'));
      must('and no more: ' + then, !/Nothing to fix|Hear your solo/.test(then));
    },
  },
  // in a lesson, who plays nothing in the solo gets a smaller one after it
  'solo-small': {
    size: {width: 932, height: 430}, // on a lower page the words are fewer, see fit() in js/play/rehearsal.js
    store: J({...FULL, pd: {...FULL.pd, [at('L23c')]: {0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1}}}),
    async run(t) {
      await t.evalIn(async id => {
        const [{rehearse}, {LESSONS}] = await Promise.all([
          import('/js/play/rehearsal.js'),
          import('/js/content/lessons.js'),
        ]);
        rehearse(
          LESSONS.find(l => l.id === id),
          true,
        );
      }, at('L23c'));
      await t.adv(300, 'the page of the lesson');
      await t.tap('warmGo');
      await run(t, 'L23c');
      const page = await words(t, SEL.told); // each line stands on its own, so no space between them
      must('it is yours all the same: ' + page, page.includes('Now it is yours.You played it without a solo.'));
      must('with two notes to try: ' + page, page.includes('Try two notes: C and E flat.'));
      must('four bars come next: ' + page, page.includes('Your solo, four bars'));
      must('with nothing to hear', !(await shown(t, '#warm [data-w=solo]')));
      await t.tap('warmGo');
      await run(t, 'soloFour');
      must('once only', !(await words(t, SEL.told)).includes('Your solo, four barsOnly'));
      const s = await saved(t);
      must('it is no tune to own', s.mine?.L23c === 1 && !s.mine.soloFour && !s.back?.soloFour);
    },
  },
  jamUpright: {store: J(FULL), size: UP, run: t => playSolo(t)},
  // the first solo, in the garage: three empty bars with four lit keys. Silence in them is no slip, and nothing is counted
  'jam-first': {
    store: J({
      ...NEW,
      ...without(doneTo(3), 'jamFirst', {0: 1, 1: 1}),
      flag: {beat: 1},
      fin: {maryEven: 1, mary: 1},
    }),
    async run(t) {
      const l3 = at('jamFirst'),
        page = () => words(t, SEL.told),
        dur = lengths(byId('jamFirst')),
        // with short notes, so that no key is held into your bars
        play = max => t.evalIn(o => robot.play(o), {dur, beat: 750, ledBeat: 300, every: 1e9, max}),
        solo = () => t.evalIn(() => robot.advance(8000, () => robot.has('#stage.jam'))),
        // in an empty bar: how many keys are lit, and the slips so far
        here = () =>
          t.evalIn(async () => {
            const {g} = await import('/js/state.js');
            const lit = document.querySelector('#keys').textContent.split('•').length - 1;
            return [lit, g.skips + g.wrong, g.bad.size].join();
          });
      await t.evalIn(async id => {
        const [{rehearse}, {LESSONS}] = await Promise.all([
          import('/js/play/rehearsal.js'),
          import('/js/content/lessons.js'),
        ]);
        rehearse(
          LESSONS.find(l => l.id === id),
          true,
        );
      }, l3);
      await t.adv(300, 'the page of the step');
      const before = await words(t, SEL.warm);
      must(
        'the step before the tune: ' + before,
        before.includes('Your turn to make it up') && before.includes('Play two bars, then make up two.'),
      );
      const was = await saved(t);
      // nothing in the three bars
      await t.tap('warmGo');
      await play(7);
      must('your bars begin', await solo());
      await t.adv(1000);
      const lit = await here();
      must('four keys are lit, C, D, E and G, and no slip: ' + lit, lit === '4,0,0');
      must('it says so: ' + (await words(t, '#stage')), (await words(t, '#stage')).includes('Make it up'));
      await t.shot('the first solo');
      await play(7);
      must('one more bar', await solo());
      await play(1);
      await t.adv(3000, 'after the silence');
      const silent = await page();
      must('silence is no slip: ' + silent, silent.includes('The band kept your place. Try two notes: C and D.'));
      must('a tick and no count: ' + silent, (await ticked(t)) && !/of 15|notes right/.test(silent));
      must('nothing to hear', !(await shown(t, '#warm [data-w=solo]')));
      must('the tune comes next: ' + silent, silent.includes('Ode to Joy'));
      const is = await saved(t);
      must('the step is done', is.pd[l3][2] === 1);
      must('without stars', is.star?.[l3 + '.2'] === undefined);
      for (const k of ['mine', 'through', 'back', 'last', 'best', 'pace', 'mode', 'fin'])
        must(`nothing else is kept, ${k}: ${J(is[k])}`, J(is[k] || {}) === J(was[k] || {}));
      // once more, with the same three notes twice
      await t.tap('warmAgain');
      await play(7);
      must('your bars again', await solo());
      await t.evalIn(async () => {
        const {g} = await import('/js/state.js');
        for (const m of [60, 62, 64, 60, 62, 64]) {
          await robot.press(m, 80, 100);
          await robot.advance(g.per * 1000 - 100);
        }
      });
      await play(7);
      await solo();
      await play(1);
      await t.adv(3000, 'after the solo');
      const played = await page();
      must('one true thing about it: ' + played, played.includes('the same three notes: that is a riff.'));
      must('and it can be heard', await shown(t, '#warm [data-w=solo]'));
      // beside the other tune of the lesson there is room for both, on its side and upright
      for (const [w, h] of [
        [808, 336],
        [UP.width, UP.height],
      ]) {
        await t.resize(w, h);
        const row = await t.evalIn(() => {
          const seen = [...document.querySelectorAll('#warm .acts button')].filter(b => b.offsetWidth),
            lines = [...document.querySelectorAll('#warm .tell > div:first-child > *')].map(e => {
              const r = document.createRange();
              r.selectNodeContents(e);
              return r.getBoundingClientRect();
            });
          return {
            names: seen.map(b => b.dataset.w).join(),
            over: seen.filter(b => {
              const r = b.getBoundingClientRect(),
                hits = l => r.left < l.right && r.right > l.left && r.top < l.bottom - 1 && r.bottom > l.top + 1;
              return r.left < 0 || r.right > innerWidth || lines.some(hits);
            }).length,
          };
        });
        must(`the buttons fit at ${w}: ` + J(row), row.names === 'go,again,or,solo' && !row.over);
      }
    },
  },

  // the same at the open mic: the band plays a bar, two are yours, and the end says where you left a gap
  'jam-gap': {
    store: J({
      ...NEW,
      ...without(doneTo(8), 'jamRest', {0: 1}),
      ...{open: 1, star: {gig0: 2}, riffed: 1, flag: {beat: 1}},
    }),
    async run(t) {
      const l8 = at('jamRest'),
        dur = lengths(byId('jamRest')),
        play = max => t.evalIn(o => robot.play(o), {dur, beat: 750, ledBeat: 200, every: 1e9, max}),
        turn = who => t.evalIn(c => robot.advance(20000, () => robot.has('#stage.' + c)), who),
        // one key a beat from the start of your bars on, and 0 is a beat without one
        answer = keys =>
          t.evalIn(async keys => {
            const {g} = await import('/js/state.js');
            for (const m of keys) {
              if (m) await robot.press(m, 80, 100);
              await robot.advance(g.per * 1000 - (m ? 100 : 0));
            }
          }, keys);
      await t.evalIn(async id => {
        const [{rehearse}, {LESSONS}] = await Promise.all([
          import('/js/play/rehearsal.js'),
          import('/js/content/lessons.js'),
        ]);
        rehearse(
          LESSONS.find(l => l.id === id),
          true,
        );
      }, l8);
      await t.adv(300, 'the page of the step');
      const before = await words(t, SEL.warm);
      must(
        'it says what to do: ' + before,
        before.includes('Leave a gap') && before.includes('leave one beat empty in each bar'),
      );
      await t.tap('warmGo');
      must('the band asks first', await turn('call'));
      must('then it is your turn', await turn('jam'));
      const lit = (await words(t, '#keys')).split('•').length - 1;
      must('four keys are lit: ' + lit, lit === 4);
      await answer([60, 62, 64, 0, 67, 64, 62]);
      await play(2);
      must('the band asks again', await turn('call'));
      must('and you answer', await turn('jam'));
      await answer([67, 64, 60, 62, 64]);
      await play(1);
      await t.adv(3000, 'after the solo');
      const page = await words(t, SEL.told);
      must('the gaps are heard: ' + page, page.includes('Three of your bars had a gap. That is how a tune breathes.'));
      must('a tick and no count: ' + page, (await ticked(t)) && !/of 3 |notes right/.test(page));
      const is = await saved(t);
      must('the step is done, without stars', is.pd[l8][1] === 1 && is.star?.[l8 + '.1'] === undefined);
    },
  },
  // on the bar tour the only printed note of yours is the last one: the keys are lit all the same, and again right after the band
  'jam-question': {
    store: J(FULL),
    async run(t) {
      const turn = who => t.evalIn(c => robot.advance(20000, () => robot.has('#stage.' + c)), who),
        lit = async () => (await words(t, '#keys')).split('•').length - 1;
      await choose(t, 'jamFive');
      await t.tap('play');
      for (const time of ['first', 'second']) {
        must(`the band asks, the ${time} time`, await turn('call'));
        must('and then you answer', await turn('jam'));
        await t.adv(200);
        const n = await lit();
        must('C, D, E, G, A and the high C are lit: ' + n, n === 6);
      }
      await run(t, 'jamFive', {max: 1});
      await t.adv(3000, 'after the last note');
      const page = await words(t, '#res');
      must('silence is no slip: ' + page, page.includes('The band kept your place. Try two notes: C and D.'));
    },
  },

  // the way to the blues solo: the band plays a bar and you answer, first on one key and then on three, with nothing for the left hand
  'jam-blues': {
    store: J(FULL),
    async run(t) {
      const turn = who => t.evalIn(c => robot.advance(20000, () => robot.has('#stage.' + c)), who);
      for (const [id, keys, tip] of [
        ['bluesOne', 1, 'Try one note: C.'],
        ['bluesThree', 3, 'Try two notes: C and E flat.'],
      ]) {
        await choose(t, id);
        await t.tap('play');
        for (const k of [1, 2, 3, 4]) {
          must(`${id}: the band plays, ${k}`, await turn('call'));
          if (k === 1) {
            await t.adv(300);
            const [dots, bar] = await t.evalIn(() =>
              ['#dots', '#score .bar'].map(s => document.querySelector(s).getBoundingClientRect().toJSON()),
            );
            must(
              `${id}: the count-in stands at the first bar: ${J([dots, bar])}`,
              dots.right <= bar.left + 1 && dots.top < bar.bottom && dots.bottom > bar.top,
            );
          }
          must(`${id}: and then you, ${k}`, await turn('jam'));
          await t.adv(200);
          const n = (await words(t, '#keys')).split('•').length - 1;
          must(`${id}: so many keys are lit: ${n}`, n === keys);
          if (k === 1) await t.shot(id);
        }
        await run(t, id, {max: 1});
        await t.adv(3000, 'after the last note');
        const page = await words(t, '#res');
        must('silence is no slip: ' + page, page.includes('The band kept your place. ' + tip));
      }
    },
  },

  // the tune alone is printed, with the names of the chords: the left hand plays what it likes, and the result says which name went wrong
  names: {
    store: J(FULL),
    async run(t) {
      const p = byId('susannaNames'),
        note = x => p.ev.findIndex(e => e.p === x),
        shapes = {C: [48, 55], F: [55, 59], G: [43, 50]}, // under F the wrong chord
        under = {[note(36)]: [53, 57, 60]}; // and then the right one, up to middle C
      p.h.forEach((ch, i) => {
        if (ch !== p.h[i - 1]) under[note(i * p.hb)] = shapes[ch];
      });
      const go = (pace, o) => run(t, 'susannaNames', {ledBeat: 60000 / (pace * p.bpm), ...o}),
        sign = () => t.evalIn(() => document.querySelector('#res .touch svg')?.getAttribute('aria-label') || '');
      await choose(t, 'susannaNames');
      await t.tap('play');
      await go(0.7, {under});
      const {slips} = await resultOf(t),
        said = await words(t, '#small');
      must('no key of the left hand is a slip: ' + said, slips === 0);
      must('the chord that went wrong: ' + said, said.includes('Look at F again: F, A and C.'));
      must('the sign beside the stars: ' + (await sign()), (await sign()) === 'Chords from the names: yes');
      await t.shot('the sign for the chords');
      await t.tap('play'); // nothing comes next: the one button plays it again
      await go(0.85); // it went well, so it goes a little faster
      const alone = await words(t, '#small');
      must('the tune alone: ' + alone, alone.includes('Now add the left hand. C: play C and G.'));
      must('and no sign: ' + (await sign()), !(await sign()));
    },
  },

  // the bit to fix ends in a solo bar, and you leave out its last note: the whole tune follows
  jamToFix: {
    store: J({...FULL, mode: {L23c: {slips: [3]}}}),
    async run(t) {
      await choose(t, 'L23c');
      await t.evalIn(async () => ((await import('/js/state.js')).md.slip = true));
      const bars = () => t.evalIn(async () => !!(await import('/js/state.js')).g?.bars);
      await t.tap('play');
      must('only the bars to fix', await bars());
      for (let i = 0; i < 3; i++) {
        must('it goes round until it was clean twice, and then with the band', await bars());
        await t.play('L23c', {max: 1});
        await t.adv(6000, 'the last note goes by');
      }
      must('then the whole tune', (await running(t)) && !(await bars()));
    },
  },
  // the bit to fix in a tune with a pickup: every bar you play is clear, and all others are pale
  'fix-pickup': {
    store: J({...FULL, mode: {nowell: {slips: [3, 4]}}}),
    async run(t) {
      await choose(t, 'nowell');
      await t.evalIn(async () => ((await import('/js/state.js')).md.slip = true));
      await t.tap('play');
      const [played, clear] = await t.evalIn(async () => {
        const [{g}, {page}] = await Promise.all([import('/js/state.js'), import('/js/draw/sheet.js')]),
          pale = [...document.querySelectorAll('.fence rect')],
          bars = [...document.querySelectorAll('#score .bar')],
          under = b =>
            pale.some(
              r => r.closest('.sys') === b.closest('.sys') && +r.getAttribute('x') === +b.getAttribute('x') - 2,
            );
        return [[...new Set(g.ev.map(e => page.barOf[e.k]))], bars.flatMap((b, q) => (under(b) ? [] : [q]))];
      });
      must(`played ${played}, clear ${clear}`, played.length === 3 && J(played) === J(clear));
    },
  },
  // the phone is turned while a part is shown: the hands are drawn for the room there is now, and on its side they have the whole height of the strip
  turnTaught: {
    store: J({...FULL, piece: '?', open: 2, book: {offer: [{id: 'bk2', place: 'party'}], played: []}, ...doneTo(8)}),
    size: {width: 390, height: 720},
    async run(t) {
      await t.evalIn(async () => (await import('/js/screens/bookings.js')).openBookings());
      await t.tap(SEL.gig(0));
      await t.tap('warmGo');
      await t.adv(1000, 'the verse');
      const boxes = () =>
        t.evalIn(() => [...document.querySelectorAll('#teach .pic svg')].map(e => e.getAttribute('viewBox')));
      await t.resize(808, 336);
      const turned = await boxes();
      await t.resize(809, 336); // the stage has its height already, so this one is right
      must('hands: ' + turned, turned.length && J(turned) === J(await boxes()));
      for (const size of [
        [932, 430],
        [814, 337],
        [1440, 900],
      ]) {
        await t.resize(...size);
        const [pic, strip] = await t.evalIn(() =>
          ['#teach .pic', '#teach'].map(s => document.querySelector(s).getBoundingClientRect().height),
        );
        must(`the hand is as high as the strip at ${size}: ${pic} of ${strip}`, pic > 0 && strip - pic <= 2);
      }
    },
  },

  // ---------- scales and reading ----------
  // after the laps comes a tune in the key, on a page of its own, and its slips cost nothing. Steady laps bring a faster band next time, ragged ones a slower band
  scale: {
    store: J({...FULL, keys: {C: {level: 2}}}),
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 857, until: '#lane.back'});
      const [x, gap] = await t.evalIn(() => {
        const lane = document.getElementById('lane').getBoundingClientRect();
        return [lane.x, lane.y - document.getElementById('stage').getBoundingClientRect().bottom];
      });
      must('the music stays in its place when it says Again', x === 0 && gap === 0);
      await t.play('scale1', {ledBeat: 857, until: '#turn:not([hidden])'});
      await t.adv(300, 'the tune');
      const said = await words(t, '#turn'),
        first = await t.evalIn(() => [robot.read(0)[0], robot.read(2)[0]]);
      must(`it says what comes: ${said}`, said === 'Now a tune in C major Twinkle Twinkle Little Star');
      must('and the scale is off the page: ' + first, first.join() === '60,67');
      must('no slip stops it', !(await saved(t)).mode.after);
      await t.play('scale1', {ledBeat: 889, slips: {3: 'wrong', 4: 'wrong', 5: 'wrong'}});
      const read = await words(t, '#res .grown');
      must(
        `the result has both: ${read}`,
        /C major scale levelled up/.test(read) && /Star: 11 of 14 notes right/.test(read),
      );
      must('the next one is another', (await saved(t)).after.major === 1);
      const r = await resultOf(t),
        bpm = (await saved(t)).mode.C1.bpm;
      must(`six steady laps: ${J(r)}`, r.laps === 6 && (await steadyLaps(t)) === 6);
      must('faster next time', bpm > 70);
      must('the key grew', (await saved(t)).keys.C?.level > 0);
      must('one entry for today', (await saved(t)).hist.scale.at(-1)[0] === '2026-01-15');
      await t.tap('play');
      const uneven = Object.fromEntries([1, 3, 5, 7, 9, 11, 13, 16, 18, 20, 22, 24, 26, 28].map(n => [n, 'late:140']));
      await t.play('scale1', {ledBeat: 60000 / bpm, max: 31, slips: uneven});
      must('slower after two ragged laps', (await saved(t)).mode.C1.bpm < bpm);
      await t.press(84); // a top key ends it
      const ragged = await words(t, '#res .grown');
      must(
        'the count, and one thing to do: ' + ragged,
        /0 of 2 rounds steady\. (Play each note with the drums|The .* Play the notes around it)/.test(ragged),
      );
    },
  },
  // in a lesson no tune follows a scale, not even one that has its key on the circle: its rounds are over, and the next step is there
  'scale-in-lesson': {
    store: J({...FULL, ...doneTo(upTo(4))}),
    async run(t) {
      for (const id of ['L12a', 'chD', 'D1l']) {
        if (id === 'L12a') await playStop(t, 4, at(id));
        if (id === 'chD') {
          await t.tap('warmBack');
          await playStop(t, 2, at(id)); // a lesson with its chords and its scale
        }
        const page = await words(t, '#warm .tell');
        must(`no tune is promised before ${id}: ${page}`, !page.includes('tune in this key'));
        await t.tap('warmGo');
        must(id, (await t.evalIn(async () => (await import('/js/state.js')).cur.id)) === id);
        await t.play('scale1', {ledBeat: 1500, max: 4});
        must('nor beside its rounds', await t.evalIn(() => robot.has('#laps .now') && !robot.has('#laps s')));
        await t.play('scale1', {ledBeat: 1500, until: '#warm:not([hidden])'});
        must(`three rounds, and on: ${id}`, /3 of 3 rounds|levelled up/.test(await words(t, '#warm .tell')));
      }
    },
  },
  // a scale that is new starts slowly, whatever speed was kept for it before, and the band is a little faster after steady laps
  'scale-new': {
    store: J({...FULL, slow: undefined, best: {C1: 80}, mode: {G1: {bpm: 66}, L3b: {bpm: 62}}}),
    size: UP,
    async run(t) {
      await choose(t, 'G1');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 1500});
      const {best, mode} = await saved(t);
      must(`40, then 44: ${J([best, mode])}`, best.G1 === 40 && mode.G1.bpm === 44 && mode.L3b.bpm === 62);
      const left = await t.evalIn(() => document.querySelector('#res:has(.nm) .grown')?.getBoundingClientRect().left);
      must(`the result is all there beside the next one of the band: ${left}`, left >= 0);
    },
  },
  // both hands together at the top of a key, with few finger numbers. From the pause panel the left hand alone with every number, which starts from the top
  'scale-hands': {
    store: J({...FULL, ...through('L5a'), keys: {C: {level: 4}}}), // after the lesson with the left hand
    async run(t) {
      const low = () => t.evalIn(() => robot.read(0).join());
      await choose(t, 'C1');
      const numbers = () =>
        t.evalIn(() => {
          const all = [...document.querySelectorAll('#lane .ev[data-i]')].filter(e => +e.dataset.i < 15);
          return all.flatMap(e => [...e.querySelectorAll('text:not(.name)')]).length;
        });
      must('both hands', (await low()) === '48,60');
      must('numbers at the start and where a thumb crosses: ' + (await numbers()), (await numbers()) === 6);
      await t.tap('play');
      await t.play('scale1', {ledBeat: 1500});
      const r = await resultOf(t),
        s = await saved(t);
      must(
        `six steady laps: ${J(r)}`,
        r.laps === 6 && (await steadyLaps(t)) === 6 && s.keys.C.level === 5 && s.best.C1b,
      );
      await t.tap('play');
      await t.tap('music');
      await set(t, 'left', 'everyNumber');
      await t.tap('resume');
      must('the left hand', (await low()) === '48');
      must('every number: ' + (await numbers()), (await numbers()) === 15);
      await t.play('scale1', {ledBeat: 1500, max: 30});
      await t.press(84);
      must('its own best speed', (await saved(t)).best.C1l === 40);
    },
  },
  // with all of the band in, a lap has a change: the dots stay on the page until the notes are short, then comes the swing
  'scale-change': {
    store: J({...FULL, keys: {C: {level: 5}}, mode: {C1b: {bpm: 70}}}),
    async run(t) {
      const page = () =>
        t.evalIn(() => (robot.has('#score .short') ? 'short' : robot.has('#score .swing') ? 'swing' : ''));
      await choose(t, 'C1');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 857, until: '#score .short'});
      must('plain at first, then dots', (await page()) === 'short');
      await t.play('scale1', {ledBeat: 857, max: 15});
      await t.adv(200);
      must('the dots stay after long notes', (await page()) === 'short');
      await t.play('scale1', {ledBeat: 857, max: 15, slips: Object.fromEntries(Array(15).fill('hold:150').entries())});
      await t.adv(200);
      must('then long and short', (await page()) === 'swing' && (await saved(t)).change === 1);
      await t.play('scale1', {ledBeat: 857});
      must('all laps steady', (await steadyLaps(t)) === 6 && (await saved(t)).change === 0 && !(await page()));
    },
  },
  // rain stays over the stage until the notes are softer than before. Then it is night, without a finger number, until a lap is steady
  'scale-weather': {
    store: J({...FULL, change: 3, keys: {C: {level: 5}}, mode: {C1b: {bpm: 70}}}),
    async run(t) {
      const sky = () => t.evalIn(() => document.querySelector('#stage').dataset.sky),
        numbers = () => t.evalIn(() => document.querySelectorAll('#score .ev text:not(.name)').length),
        lap = async vel => {
          await t.play('scale1', {ledBeat: 857, max: 15, vel});
          await t.adv(200);
        };
      await choose(t, 'C1');
      await t.tap('play');
      await lap([80, 80]);
      const said = await words(t, '#small');
      must(`rain, and it is said: ${said}`, (await sky()) === 'rain' && said.startsWith('Next: soft notes.'));
      must(
        'a soft sign, and finger numbers',
        (await t.evalIn(() => robot.has('#score [data-g="p"]'))) && (await numbers()),
      );
      await lap([80, 80]);
      must('loud notes do not end the rain', (await sky()) === 'rain' && (await saved(t)).change === 3);
      await lap([45, 45]);
      must('soft notes do', (await sky()) === 'night' && (await saved(t)).change === 4);
      must('no finger number at night', !(await numbers()));
      await lap([80, 80]);
      must('then short notes again', (await sky()) === 'short' && (await saved(t)).change === 0);
      await t.play('scale1', {ledBeat: 857, vel: [80, 80]});
      must('six steady laps, and no weather', (await steadyLaps(t)) === 6 && !(await sky()));
    },
  },
  // a note that is late two laps running gets its own practice: four notes with the hand, twice even, and the band is back
  // three slips in a row bring a stretch at once, five times at most. Then the scale goes on, and it does not come back tomorrow as a tune does
  'weak-spot': {
    store: J({...FULL, keys: {C: {level: 2}}}),
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 857, max: 30, slips: {3: 'late:250', 18: 'late:250'}});
      await t.adv(1500, 'the spot');
      const led = () => t.evalIn(() => robot.has('body.led'));
      must('the band stops and the hand shows', !(await led()) && (await shown(t, '#keys .hand')));
      await t.play('drill', {dur: [0.5], beat: 1070, max: 12});
      must('the band is back', await led());
      await t.tap('music');
      await t.tap('leave');
      await choose(t, 'C1');
      await t.tap('play');
      // F, G and A: the key above each of them is no note of the scale
      await t.play('scale1', {ledBeat: 857, max: 6, slips: {3: 'wrong', 4: 'wrong', 5: 'wrong'}});
      await t.adv(2000); // it says what comes
      must('three slips, and a stretch to practise', (await shown(t, '#on')) && !(await led()));
      const allWrong = Object.fromEntries(Array(90).fill('wrong').entries());
      await t.play('scale1', {ledBeat: 857, beat: 1070, max: 90, slips: allWrong, until: 'body.led'});
      await t.adv(100);
      must(
        'after five times the scale goes on, slower: ' + (await words(t, '#turn')),
        (await words(t, '#turn')) === 'Enough of it for today. Now a little slower, with the band' &&
          !(await shown(t, '#on')),
      );
      const {back, mode} = await saved(t);
      must('and it does not come back tomorrow', !back?.C1 && !mode.C1?.hard);
    },
  },
  // in the warm-up a key comes twice, one round each: a note that was late the first time has its practice before the second round
  'weak-visit': {
    front: true,
    store: J({...FULL, ...TWOKEYS}),
    async run(t) {
      await toKey(t);
      await t.tap('warmGo');
      await t.play('scale1', {ledBeat: 857, slips: {3: 'late:250'}, until: '#warm:not([hidden])'});
      await t.tap('warmSkip'); // the other key
      const page = await words(t, '#warm .tell');
      must('it says so: ' + page, page.includes('Last time the C came late. First four notes around it, slowly'));
      await t.tap('warmGo');
      await t.adv(1500, 'the spot');
      const led = () => t.evalIn(() => robot.has('body.led'));
      must('no band yet, and the hand shows', !(await led()) && (await shown(t, '#keys .hand')));
      await t.play('drill', {dur: [0.5], beat: 1070, max: 12});
      must('then the round, with the band', (await led()) && (await running(t)));
      // the first visit by microphone, which can't tell late from not heard, and then a keyboard: a plain round
      const plain = await t.evalIn(async () => {
        const {now, keepLap} = await import('/js/play/part.js');
        keepLap('G', {steady: false, hard: [3], r: []});
        return now.parts[now.k].what;
      });
      must('by microphone first: ' + plain, plain.includes('One round, then a short tune in this key.'));
    },
  },
  // and after a steady round the second one has the next change. Each of the five has its turn
  'second-visit': {
    front: true,
    store: J({...FULL, ...TWOKEYS}),
    async run(t) {
      const says = {
        short: 'The same key, with short notes, ',
        swell: 'The same key: soft, louder to the top, and soft again, ',
        swing: 'The same key with a swing: long, short, long, short, ',
        rain: 'The same key in the rain: play it softly, ',
        night: 'The same key at night, without finger numbers, ',
      };
      for (const [k, [name, line]] of Object.entries(says).entries()) {
        await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J({...FULL, ...TWOKEYS, change: k})]);
        await t.reload();
        await toKey(t);
        await t.tap('warmGo');
        await t.play('scale1', {ledBeat: 857, vel: [80, 80], until: '#warm:not([hidden])'});
        await t.tap('warmSkip');
        const page = await words(t, '#warm .tell');
        must(`${name} is on the page: ${page}`, page.includes(line + 'then a short tune in this key.'));
        await t.tap('warmGo');
        await t.adv(200);
        const sky = await t.evalIn(() => document.querySelector('#stage').dataset.sky);
        must(`and over the stage: ${sky}`, sky === name);
        if (name !== 'rain') continue;
        await t.play('scale1', {ledBeat: 857, vel: [45, 45], until: '#turn:not([hidden])'});
        must('played softly, so the next one comes next time', (await saved(t)).change === 4);
      }
    },
  },
  // chords grow like a scale: a late chord gets its own practice, and once the laps are steady the guitarist plays a tune over them
  'chords-grow': {
    store: J({...FULL, from: at('L21b'), keys: {chC: {level: 2}}}), // after the lesson with the three shapes
    async run(t) {
      const beat = {ledBeat: 1500, dur: lengths(byId('chC3'))};
      await choose(t, 'chC');
      await t.tap('play');
      await t.play('drill', {...beat, max: 26, slips: {2: 'late:700', 7: 'late:700', 15: 'late:700', 20: 'late:700'}});
      await t.adv(1500, 'the spot');
      must(
        'the hand shows the chord',
        !(await t.evalIn(() => robot.has('body.led'))) && (await shown(t, '#keys .hand')),
      );
      await t.play('drill', {dur: [1], beat: 1875, max: 12});
      await t.play('drill', {...beat, max: 40});
      must('the guitarist has the light', await t.evalIn(() => robot.has('#stage.over #p2.solo')));
      await t.press(84);
      const {keys, best} = await saved(t);
      must(`the next level: ${J(keys)}`, keys.chC.level === 3 && best.chC3 === 40);
      must('and something new', (await t.evalIn(async () => (await import('/js/state.js')).cur.id)) === 'chC3');
      await choose(t, 'chC');
      must('with both hands', (await t.evalIn(async () => (await import('/js/state.js')).cur.id)) === 'chC4');
    },
  },
  // the music has the screen to itself, and a line is kept as first-try reading
  'reading-line': {
    store: J({...SEASONED, rp: 0}),
    async run(t) {
      await choose(t, 'ln0r');
      await t.tap('play');
      for (const size of [
        [390, 720],
        [808, 336],
      ]) {
        await t.resize(...size);
        await alone(t, false);
      }
      for (let i = 0; i < 40 && !(await shown(t, '#count')); i++) await t.evalIn(() => robot.advance(100));
      must('the count is in sight', (await words(t, '#count')) === '1' && (await shown(t, '#count')));
      must('and no note is marked before beat 1', await t.evalIn(() => !robot.has('#score .ev.now')));
      await t.adv(12000); // nobody plays: it stops after a bar and waits, and any key counts in again
      const held = () => t.evalIn(async () => (await import('/js/state.js')).paused);
      must('it holds when no key comes', await held());
      await notes(t, 60);
      must('and a key starts it over', !(await held()) && (await shown(t, '#count')));
      await t.play('line');
      must('all right first time', (await resultOf(t)).first === 100);
      must('it is kept', (await saved(t)).hist.line.at(-1)[1] === 100);
      await t.tap('play');
      await t.play('line', {max: 1});
      await t.adv(200);
      await notes(t, await t.evalIn(() => robot.read(0)[0])); // once more, before the next note is due
      await t.play('line');
      must('a tap too many is a slip', (await resultOf(t)).first < 100);
      // a line played well twice in a row: the next ones are harder, and the result says what is new
      await t.evalIn(async () => ((await import('/js/state.js')).save.rs = [2, 0]));
      for (let i = 0; i < 2; i++) {
        await choose(t, 'ln0r');
        const dur = await t.evalIn(async () => (await import('/js/state.js')).cur.ev.map(e => e.d));
        await t.tap('play');
        await t.play('line', {dur, ledBeat: 1000});
      }
      const fresh = await words(t, '#res .review');
      must(
        'the new step: ' + fresh,
        / notes right first time\.New in your reading lines: eighth notes that move\./.test(fresh) &&
          (await saved(t)).rs[0] === 3,
      );
      // a real tune: only the end says which one it was
      await t.evalIn(async () => ((await import('/js/state.js')).save.rs = [3, 0]));
      await choose(t, 'lnreal');
      const {real, ev} = await t.evalIn(async () => {
        const {cur} = await import('/js/state.js');
        return {real: cur.real, ev: cur.ev.map(e => e.d)};
      });
      await t.tap('play');
      await t.play('line', {dur: ev});
      const named = await words(t, '#res .review');
      must('its name: ' + named, named.startsWith(`That was ${real.t}.`) && /\d+ of \d+ notes right/.test(named));
      must('it is not new any more', (await saved(t)).unseen.ids.includes(real.id));
      // a warm-up of a round by ear, left out, and one line, and only wrong keys: the last page says so, and praises nobody
      await t.evalIn(
        ([k, v]) => localStorage.setItem(k, v),
        [KEY, J({ob: 1, rp: 0, pd: {...doneTo(2).pd, [at('L1a')]: {0: 1}}})],
      );
      await t.reload();
      await t.tap('homeBtn');
      await warmUp(t);
      await t.tap('warmSkip');
      await t.tap('warmGo');
      await t.adv(4000);
      for (let i = 0; i < 60 && !(await shown(t, SEL.warm)); i++) {
        await t.press(66);
        await t.adv(400);
      }
      const page = await words(t, SEL.told);
      must(
        'how it went, without a tick: ' + page,
        /^Reading line: 0 of/.test(page) && !(await shown(t, '#warm .line b')),
      );
      must('and no praise: ' + page, /No note was right yet/.test(page) && !page.includes('Well played'));
      await t.reload();
      await toRead(t, 'ln0r', 'A few new bars that you have never seen.', 'It is new each time');
    },
  },
  // by microphone the pages promise no band, and the profile says which numbers need a keyboard
  'reading-mic': {
    store: J({...SEASONED, rs: [3, 0], unseen: {real: false, ids: ['a', 'b']}}),
    cfg: {midi: false, mic: true},
    async run(t) {
      await toRead(t, 'ln0r', 'A few new bars that you have never seen.');
      await toRead(t, 'r-treble', 'Random notes on the staff.');
      const key = await pageOf(t, 'C1');
      must('rounds without the band: ' + key, / Three rounds[.,]/.test(key) && !key.includes('with the band'));
      await t.tap('warmBack');
      await t.evalIn(() => document.querySelector('#profile').click());
      await t.adv(300, 'the profile');
      const nums = await words(t, '.nums');
      must(
        'what needs a keyboard: ' + nums,
        nums.includes('step 4 of 10. Needs a keyboard with a cable or Bluetooth.') &&
          nums.includes('2 real tunes read') &&
          !nums.includes('songbook'),
      );
    },
  },
  // a drill finds out in which octave the keyboard is set, helps with a hard note, and remembers how long each one took
  'reading-drill': {
    store: J(SEASONED),
    async run(t) {
      await choose(t, 'r-treble');
      await t.tap('play');
      for (let i = 0; i < 2; i++) await t.press(await t.evalIn(() => robot.read(robot.at())[0] - 12));
      await t.play('drill', {beat: 900, shift: -12, max: 4});
      const next = await t.evalIn(() => robot.read(robot.at())[0]);
      await notes(t, next - 11, next - 11, next - 11);
      must('the wrong key is on the staff, once', (await t.all('#score .ghost', 'm')).length === 1);
      await alone(t, true);
      await t.play('drill', {beat: 900, shift: -12});
      const s = await saved(t);
      must('over, with a reading speed', (await screen(t)) === 'res' && s.hist.read.length === 3);
      must('each note has its time', Object.keys(s.read).length > 5);
      const how = await words(t, '#res .review');
      must(
        'the speed, and the slowest notes: ' + how,
        /^\d\.\d seconds a note\..*Slowest to read: [A-G].*They come up more next time\./.test(how),
      );
      await t.tap('play');
      await t.play('drill', {beat: 900, shift: -12});
      must('it still knows the octave', (await resultOf(t)).slips === 0);
      await t.reload();
      await toRead(
        t,
        'r-treble',
        'Random notes on the staff. Find each one on your piano.',
        'The ones you read slowly come up more often.',
      );
    },
  },

  // ---------- gigs, venues, scenes ----------
  // with one star the next venue stays closed. With two the band drives there.
  // the first screen and its three ways: the career begins the day, behind a way of its own, and one step back is the first screen again. The road has a button at the end of the sign, and its star begins the same day, with that road one step back. Once the day is done the sign is the road itself. The house leads back to the first screen, and a gig left early leads to the list. A sign that is not open yet stays closed.
  doors: {
    store: J({...FULL, piece: at('L3a'), open: 1}),
    front: true,
    async run(t) {
      must(
        'three signs, and the road at the end of the first',
        (await t.all('[data-door]', 'door')).join() === 'career,road,rehearsal,bookings',
      );
      await t.tap('career');
      must('the day begins, behind its way', (await shown(t, SEL.warm)) && (await shown(t, SEL.way)));
      await t.adv(2500);
      must('which ends by itself', (await shown(t, SEL.warm)) && !(await shown(t, SEL.way)));
      await t.tap('warmBack');
      must('one step back is the first screen', (await screen(t)) === 'front');
      // quicker the second time, and over when the page goes
      await t.tap('career');
      await t.adv(900);
      must('the way again', await shown(t, SEL.way));
      await t.press(96);
      must('a key goes on, and it is gone', !(await shown(t, SEL.way)) && !(await shown(t, SEL.warm)));
      await t.tap('pauseBtn');
      must('the way out is called home: ' + (await words(t, SEL.leave)), (await words(t, SEL.leave)) === 'Home');
      await t.tap('leave');
      must('and leads there', (await screen(t)) === 'front');
      // the road has a button of its own
      await t.tap('roadDoor');
      must('the band comes in', await shown(t, SEL.way));
      await t.tap('way');
      must('the big road', (await screen(t)) === 'home' && (await bigNow(t)) === 'at1');
      await t.tap('big');
      must('the small road', (await bigNow(t)) === at('L3a'));
      await t.tap('big');
      must('its star begins the same day, with no way', (await shown(t, SEL.warm)) && !(await shown(t, SEL.way)));
      await t.tap('warmBack');
      must('one step back is that road', (await screen(t)) === 'home' && (await bigNow(t)) === at('L3a'));
      await t.tap('homeBtn');
      must('then the big road', (await bigNow(t)) === 'at1');
      await t.tap('homeBtn');
      must('the first screen', (await screen(t)) === 'front');
      // the day is done: now the sign is the road
      await t.evalIn(async () => {
        const {save, store} = await import('/js/state.js');
        save.day[2] = save.day[1].map(() => 1);
        save.day[3] = save.day[1].length;
        store();
      });
      await t.reload();
      await t.tap('career');
      must('the band comes in', await shown(t, SEL.way));
      await t.adv(2500);
      must(
        'the big road, by itself',
        !(await shown(t, SEL.way)) && (await screen(t)) === 'home' && (await bigNow(t)) === 'at1',
      );
      await t.tap('big');
      must('the small road', (await screen(t)) === 'home' && (await bigNow(t)) === at('L3a'));
      await t.tap('homeBtn');
      must('the big road again', (await bigNow(t)) === 'at1');
      await t.tap('homeBtn');
      must('the first screen', (await screen(t)) === 'front');
      await t.enter('bookings');
      await t.tap(SEL.gig(0));
      await t.tap('warmSkip');
      await t.tap('pauseBtn');
      await t.tap('leave');
      must('back at the list', (await screen(t)) === 'gigs');
      await t.tap('profile');
      await t.tap('homeBtn');
      must('also from the profile', (await screen(t)) === 'gigs');
      await t.tap('homeBtn');
      must('and to the first screen', (await screen(t)) === 'front');
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(NEW)]);
      await t.reload();
      await t.enter('bookings');
      must('closed: it says why and stays here', (await screen(t)) === 'front' && (await shown(t, '#needs')));
    },
  },
  // the career sign has the day: the tune that is due, then the next lesson, with a second tune that is due between two of its steps, and at the end the encore. Left in the middle it goes on there, also after a reload. When it is done the day is, until tomorrow, and the sign leads to the road
  today: {
    front: true,
    store: J({
      ...NEW,
      ...doneTo(2),
      bandName: undefined, // a save from before a band had a name
      mine: {...doneTo(2).mine, lavender: 1, cuckoo: 1}, // two for the encore
      flag: {beat: 1},
      fin: {maryEven: 1, mary: 1, star: 1, lavender: 1, cuckoo: 1},
      last: {
        ...{maryEven: '2026-01-10', mary: '2026-01-14', star: '2026-01-07'},
        ...{lavender: '2026-01-05', cuckoo: '2026-01-06'},
      },
      // one new yesterday, one that waited longer for its second time, and another version of the first, which is not for the same day
      back: {star: ['2026-01-07', 1], maryEven: ['2026-01-07', 1], mary: ['2026-01-14', 0]},
      // how two of them went the first time. Only the one that comes back after a week can be heard
      firsts: {
        star: {d: '2025-12-30', r: 62, per: 0.7, n: 0, t: [60, 0, 60, 80, 61, 75, 60, 80, 67, 140, 60, 80]},
        mary: {d: '2026-01-13', r: 62, per: 0.7, n: 0, t: [64, 0, 60, 80]},
      },
    }),
    async run(t) {
      const button = () => words(t, SEL.career),
        page = () => words(t, SEL.warm),
        says = async (what, ...all) => {
          const there = what === 'page' ? await page() : await button();
          for (const x of all) must(`"${x}" on the ${what}: ${there}`, there.includes(x));
        },
        led = id => ({dur: lengths(byId(id)), ledBeat: 60000 / byId(id).bpm, until: SEL.told});
      await says('button', 'Career', 'Today', 'Lesson 3: Five keys', '2 lessons left before your garage gig');
      must('how long it is: ' + (await button()), /Five keys\. About \d+ minutes\. 2 lessons/.test(await button()));
      await t.enter('career');
      await says('page', 'Today', 'Mary Had a Little Lamb', 'You played it last time. Now the drummer fills in.');
      must('and the first page says it too: ' + (await page()), /Today, about \d+ minutes/.test(await page()));
      const all = await signs(t),
        made = (await saved(t)).day[1].map(as => as.join()),
        second = made.indexOf('back,star,week');
      must(
        'the second tune is between two steps: ' + J(made),
        made[0] === 'back,mary,new' &&
          made.filter(x => x.startsWith('back')).length === 2 &&
          made[second - 1]?.startsWith('step') &&
          made[second + 1]?.startsWith('bit,') &&
          made.at(-2).startsWith('step'),
      );
      must('the encore is last, with the two left longest: ' + made.at(-1), made.at(-1) === 'encore,lavender,cuckoo');
      // one step back is the first screen. On the road, the lesson that is next is the same sitting, with the tune that is due before it
      await t.tap('warmBack');
      must('back on the first screen', (await screen(t)) === 'front');
      await t.enter('roadDoor');
      await t.tap('big');
      must('on the road: ' + (await bigNow(t)), (await screen(t)) === 'home' && (await bigNow(t)) === at('odeEven'));
      await t.tap('big');
      await says('page', 'Today', 'Mary Had a Little Lamb', 'You played it last time. Now the drummer fills in.');
      must('the same parts', (await signs(t)) === all);
      await t.tap('warmGo');
      await t.play('mary', led('mary'));
      await says('page', 'Mary Had a Little Lamb: 26 of 26. Still yours.', `Next, 2 of ${all}`, 'Ode to Joy');
      must('after one day there is no first time to hear', !(await shown(t, SEL.firstTime)));
      await t.tap('warmBack');
      must('back on the road, where it was begun', (await screen(t)) === 'home' && (await bigNow(t)) === at('odeEven'));
      await t.tap('homeBtn');
      await t.tap('homeBtn');
      must('and from there to the first screen', (await screen(t)) === 'front');
      must('what is left: ' + (await button()), /Go on with today.*About \d+ minutes to go\./.test(await button()));
      const {day, slower} = await saved(t);
      must(`the time is kept: ${day[4]}, ${slower}`, day[4] > 0 && slower >= 0.8 && slower <= 3);
      await t.reload();
      await t.enter('career');
      await says('page', `Next, 2 of ${all}`, 'Ode to Joy', 'Five keys, one finger each.');
      must(
        'the road shows what is done',
        (await t.evalIn(() => document.querySelectorAll('#warm .done').length)) === 1,
      );
      await t.tap('warmGo');
      // a new lesson of the garage: the show and what the first part of its tune needs, and then that part, with no page between
      for (let i = 0; i < 6 && (await stepNow(t)) !== 'away'; i++) await t.tap('copyNext');
      const beatOf = id => 60000 / (0.7 * byId(id).bpm),
        // a part of a tune that goes well: the hand, your own pace, in time with the band, and then a tick and no count
        taught = async (id, part) => {
          const beat = beatOf(id);
          await t.adv(1000);
          if (part.joined) must('what you know so far, in time at once', !(await shown(t, SEL.taught)));
          else await t.play('booking', {dur: lengths(part), max: part.ev.length, beat: 1.4 * beat, ledBeat: beat});
          await t.play('booking', {dur: lengths(part), ledBeat: beat, until: SEL.told});
          must(
            'a tick and no count: ' + (await page()),
            (await ticked(t)) && !/notes (right|in time)|Every note|Nothing to fix/.test(await page()),
          );
        },
        [lead, ...others] = growing(byId('odeEven'));
      must('the first part of the tune comes before the drill', (await running(t)) && (await shown(t, SEL.taught)));
      await taught('odeEven', lead);
      await t.tap('warmGo');
      // then the rest of the intro, the bit and the drill
      for (let i = 0; i < 8 && (await stepNow(t)) !== 'away'; i++) await t.tap('copyNext');
      await t.play('L1a', led('L1a'));
      await t.tap('warmGo');
      await t.play('line', {ledBeat: 1000, until: SEL.told});
      await t.tap('warmGo');
      await t.play('jamFirst', led('jamFirst'));
      must('the first two parts are joined', growing(byId('odeEven'))[2].joined);
      // the second tune that comes back, and then the lesson goes on
      await says('page', 'Twinkle Twinkle Little Star');
      await t.tap('warmGo');
      await t.play('star', led('star'));
      await says('page', 'Twinkle Twinkle Little Star: 42 of 42. Still yours.');
      // it went better than the first time, and that can be heard. It never plays by itself, and the page waits for it
      const then = await words(t, SEL.firstTime),
        on = `${SEL.firstTime}.on`;
      must('the first time: ' + then, /You, the first time\s*2 weeks ago/.test(then) && !/62|100/.test(then));
      must('not by itself', !(await shown(t, on)));
      await t.tap('firstTime');
      await t.adv(12000);
      must('it plays, and the page waits', await shown(t, on));
      await t.tap('firstTime');
      must('a second tap stops it', !(await shown(t, on)));
      must('the first run stays as it was', (await saved(t)).firsts.star.r === 62);
      for (const part of others) {
        if (part.joined) await says('page', 'The piece so far', 'first with a rest, then in one go');
        await t.tap('warmGo');
        await taught('odeEven', part);
      }
      await t.tap('warmGo');
      await t.play('odeEven', {...led('odeEven'), ledBeat: beatOf('odeEven')});
      // the encore: two tunes to pick from, and it is not judged
      const encore = () => words(t, '#warm .tell h2');
      await says('page', 'Ode to Joy: 28 of 28. Now it is yours.', 'The encore: one you know, just for fun.');
      must('the one left longest: ' + (await encore()), (await encore()) === "Lavender's Blue");
      must('it can be left out', await shown(t, SEL.pass));
      await t.adv(15000);
      must('it waits, as there is something to pick', await shown(t, SEL.warm));
      await t.tap('otherTune');
      must('the other one: ' + (await encore()), (await encore()) === 'The Cuckoo');
      const was = await saved(t);
      must('and the day keeps it', was.day[1].at(-1).join() === 'encore,cuckoo,lavender');
      await t.tap('warmGo');
      await t.evalIn(async () => (window.__run = (await import('/js/state.js')).g));
      await t.play('cuckoo', {
        ...led('cuckoo'),
        slips: Object.fromEntries([2, 3, 4, 5, 12, 13, 14, 15].map(i => [i, 'wrong'])),
      });
      const ran = await t.evalIn(() => {
        const {n, rests, stops, bad} = window.__run;
        return {n, rests, stops, bad: bad.size};
      });
      must(
        'many slips, and it did not stop, with all who are in: ' + J(ran),
        ran.bad >= 6 && !ran.stops && !ran.rests && ran.n === 1,
      );
      const is = await saved(t),
        counts = s => J([s.mine, s.back, s.star, s.pace, s.best, s.coins, s.mode.cuckoo?.slips]);
      must(`it costs nothing: ${counts(was)}, ${counts(is)}`, counts(was) === counts(is));
      must('only its day is kept', is.last.cuckoo === '2026-01-15');
      must('not a word of slips: ' + (await page()), !/slip|\d of \d|notes right/.test(await page()));
      await says(
        'page',
        'That was The Cuckoo, with your band.',
        'Done for today',
        'Tomorrow Ode to Joy comes back.',
        'One more lesson',
        'When will you play next?',
      );
      must('an old save is asked for a name at the end of the day', await shown(t, SEL.bandTake));
      await t.tap('bandLater');
      must('later is kept, and so it is asked once', (await saved(t)).bandName === '');
      const row = await t.evalIn(() => {
        const text = document.querySelector('#warm .tell > div'),
          tops = [...text.querySelectorAll('.when button')].map(b => b.getBoundingClientRect().top);
        return tops.length === 4 && new Set(tops).size === 1 && text.scrollHeight <= text.clientHeight + 1;
      });
      must('the four answers are in one row, and nothing is cut', row);
      // on this low page the lesson gives way to the question
      await t.resize(WIDE.width, WIDE.height);
      await says('page', 'That was The Cuckoo, with your band.', 'Lesson 3 learned', 'When will you play next?');
      await t.resize(808, 336);
      must('how far the gig is gives way: ' + (await page()), !(await page()).includes('before your garage gig'));
      must('once asked: ' + J((await saved(t)).asked), J((await saved(t)).asked) === J(['2026-01-15', 1]));
      await t.adv(15000);
      must('the last page stays', await shown(t, SEL.warm));
      await t.tap(SEL.when('work'));
      await says('page', 'After work it is. See you then.', 'Tomorrow Ode to Joy comes back.');
      must(
        'the answer is kept, and the buttons go',
        (await saved(t)).when === 'work' && !(await shown(t, SEL.when('bed'))),
      );
      await t.press(96);
      must('the highest key goes home', (await screen(t)) === 'front');
      const done = ['Done for today', 'Tomorrow Ode to Joy comes back. After work, as you said.'];
      await says('button', ...done);
      await t.reload();
      await says('button', ...done);
      // now the sign is the road, and the next stop there is one more lesson
      await t.enter('career');
      must('the big road', (await screen(t)) === 'home' && (await bigNow(t)) === 'at0');
      await t.tap('big');
      await t.tap('big');
      await says('page', 'Two notes on a beat');
      await t.tap('warmBack');
      await t.tap('homeBtn');
      await t.tap('homeBtn');
      await says('button', ...done);
      // the clock of the game goes on by a day
      const nextDay = async () => {
        await t.evalIn(() => {
          const Now = Date;
          window.Date = class extends Now {
            constructor(...at) {
              super(...(at.length ? at : [new Now().getTime() + 864e5]));
            }
          };
        });
        await t.road();
        await t.tap('homeBtn');
      };
      must('nothing to find by ear or to read before lesson 3: ' + J(made), !made.some(x => /^(read|ear)/.test(x)));
      await nextDay();
      await says('button', 'Today', 'Lesson 4: Eighth notes');
      must('a new day does not say when: ' + (await button()), !(await button()).includes('as you said'));
      // from now on each day has one tune by ear or one line to read, by turns, before the lesson
      const asks = async () => {
        await t.enter('career');
        const kinds = (await saved(t)).day[1].map(([what]) => what),
          at = kinds.findIndex(x => ['read', 'ear'].includes(x));
        must('before the road: ' + kinds, at >= 0 && at < kinds.findIndex(x => ['step', 'bit'].includes(x)));
        return kinds.filter(x => ['read', 'ear'].includes(x)).join();
      };
      must('by ear first', (await asks()) === 'ear');
      for (let i = 0; i < 5 && (await encore()) !== 'Play it back'; i++) await t.tap('warmSkip');
      await says(
        'page',
        'The game plays a short tune. You find it on your piano. It starts on C.',
        'It teaches your ear which key a sound comes from.',
      );
      await t.tap('warmBack');
      await nextDay();
      must('a line to read the day after', (await asks()) === 'read');
      must('and that is kept', (await saved(t)).turn === 'read');
      // with two keys each has one round, the tune comes after the second, and then the new part
      const plan = await t.evalIn(async keys => {
        const {save} = await import('/js/state.js'),
          {dayAhead} = await import('/js/play/rehearsal.js');
        save.keys = keys;
        return dayAhead().map(([what, , how]) => (what === 'key' ? `key ${how || ''}`.trim() : what));
      }, TWOKEYS.keys);
      must(
        'two keys and no third round: ' + plan,
        plan.join().includes('key,key tune,ear') && plan.filter(x => x.startsWith('key')).length === 2,
      );
      await t.tap('warmBack');
      await t.tap('profile');
      must('the profile has it', (await words(t, SEL.youPlay)) === 'You play after work');
      await t.tap('youPlay');
      must('and a tap changes it', (await words(t, SEL.youPlay)) === 'You play before bed');
      must('for good', (await saved(t)).when === 'bed');
    },
  },
  // the first day: no tune is yours when it begins, and at its end there is one. The drummer has just joined, so the encore is what you play together first
  'first-encore': {
    front: true,
    store: J({...NEW, pd: doneTo(1).pd}),
    async run(t) {
      const p = tuneOf(LESSONS[0]),
        page = () => words(t, SEL.warm);
      await t.enter('career');
      must('only the tune is left', (await signs(t)) === 1);
      await t.tap('warmGo');
      await t.play(p.id, {dur: lengths(p), ledBeat: 60000 / (0.7 * p.bpm), until: SEL.told});
      must('the drummer joins', (await saved(t)).flag.beat === 1);
      await skipScene(t);
      must('with the drummer: ' + (await page()), (await page()).includes('Your first tune with your drummer.'));
      must('there is no other tune to pick', (await signs(t)) === 2 && !(await shown(t, SEL.otherTune)));
      await t.tap('warmGo');
      await t.evalIn(async () => (window.__run = (await import('/js/state.js')).g));
      const n = await t.evalIn(() => window.__run.n);
      must('who is there from the first note: ' + n, n === 1);
      await t.tap('pauseBtn');
      await t.tap('#pnx');
      must('and a skip ends the day: ' + (await page()), (await page()).includes('Done for today'));
      must('on the first day nobody asks when', !(await shown(t, SEL.when('work'))) && !(await saved(t)).asked);
    },
  },
  // a tune that came back and did not hold: its bars come once more on the same day. And a day with only a gig on the road has room for three tunes that come back
  'comes-back': {
    front: true,
    store: J({
      ...NEW,
      ...doneTo(2),
      flag: {beat: 1},
      fin: {maryEven: 1, mary: 1},
      last: {mary: '2026-01-14'},
      back: {mary: ['2026-01-13', 0]}, // new two days ago, and played again since
    }),
    async run(t) {
      const page = () => words(t, SEL.warm);
      await t.enter('career');
      must('not new last time: ' + (await page()), (await page()).includes('You learned it a few days ago.'));
      const all = await signs(t);
      await t.tap('warmGo');
      await t.play('mary', {
        dur: lengths(byId('mary')),
        ledBeat: 60000 / byId('mary').bpm,
        slips: Object.fromEntries([3, 7, 11, 15, 19, 23].map(i => [i, 'wrong'])),
        until: SEL.told,
      });
      must('too few notes: ' + (await page()), (await page()).includes('20 of 26 notes right. 23 is enough.'));
      must(
        'so its bars come once more: ' + (await signs(t)),
        (await signs(t)) === all + 1 && (await shown(t, '#warm [aria-label="Mary Had a Little Lamb, once more"]')),
      );
      must('and it is still yours', (await saved(t)).mine.mary === 1);
      const ready = {
        ...NEW,
        ...doneTo(upTo(0)),
        last: {buns: '2026-01-14'},
        back: {
          minuet: ['2025-12-01', 2],
          elise: ['2025-12-02', 2],
          star: ['2026-01-07', 1],
          buns: ['2026-01-14', 0],
        },
      };
      ready.mine = {...ready.mine, minuet: 1, elise: 1};
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(ready)]);
      await t.reload();
      const day = await t.evalIn(async () =>
          (await import('/js/play/rehearsal.js')).dayAhead().map(as => as.slice(0, 3).join()),
        ),
        backs = day.filter(x => x.startsWith('back'));
      must(
        'three of them, then the gig, and the encore is another tune: ' + J(day),
        J(backs) === J(['back,buns,new', 'back,star,week', 'back,minuet,month']) &&
          day[0] === backs[0] &&
          day.at(-2).startsWith('gig') &&
          /^encore,(?!buns|minuet|elise)/.test(day.at(-1)),
      );
      // the day after a return that did not hold: it was played last time, and not new
      const again = {...ready, back: {buns: ['2026-01-14', 0]}, held: {buns: 1}};
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(again)]);
      await t.reload();
      await t.enter('career');
      must(
        'not new any more: ' + (await page()),
        (await page()).includes('You played it last time. Play it once more'),
      );
    },
  },
  // after a long break the day starts with a tune you know, then the one of the last lesson, and the career sign says so. How it goes is not counted. It is kept like any other part, and the next day is a day as always
  reunion: {
    front: true,
    store: J({
      ...NEW,
      ...doneTo(3),
      flag: {beat: 1},
      fin: {maryEven: 1, mary: 1, odeEven: 1},
      last: {maryEven: '2025-12-01', mary: '2025-12-02', odeEven: '2025-12-03'},
      back: {odeEven: ['2025-12-03', 0]}, // the one you played last, but it is due anyway
    }),
    async run(t) {
      const sign = () => words(t, SEL.career),
        page = () => words(t, SEL.warm),
        says = (there, ...all) => all.forEach(x => must(`"${x}": ${there}`, there.includes(x)));
      says(await sign(), 'Welcome back. First Mary Had a Little Lamb, then a look at lesson 3.');
      await t.enter('career');
      const why = 'Good to have you back. 3 tunes are yours, and your band is here. Start with one you know.';
      says(await page(), 'Today', 'Mary Had a Little Lamb', why);
      const all = await signs(t),
        made = (await saved(t)).day[1].map(as => as.join());
      must('each tune once: ' + J(made), made[0] === 'reunion,maryEven' && made[1] === 'check,odeEven');
      // left in the middle, before it was played
      await t.reload();
      says(await sign(), 'Welcome back');
      await t.enter('career');
      says(await page(), 'Mary Had a Little Lamb', why);
      must('the same parts', (await signs(t)) === all);
      await t.tap('warmGo');
      const easy = {dur: lengths(byId('maryEven')), ledBeat: 60000 / byId('maryEven').bpm, until: SEL.told};
      await t.play('maryEven', easy);
      says(await page(), 'Mary Had a Little Lamb: you still know it.', `Next, 2 of ${all}`, 'Ode to Joy');
      must('with a tick', await ticked(t));
      await t.reload();
      says(await sign(), 'Go on with today', 'A look at lesson 3.', 'minutes to go.');
      await t.enter('career');
      says(
        await page(),
        `Next, 2 of ${all}`,
        'Ode to Joy, first version',
        'From lesson 3. Is it still in your fingers?',
      );
      must(
        'it is kept, and done',
        (await saved(t)).day[1][0][0] === 'reunion' &&
          (await t.evalIn(() => document.querySelectorAll('#warm .done').length)) === 1,
      );
      await t.tap('warmBack');
      // the clock of the game goes on by a day
      await t.evalIn(() => {
        const Now = Date;
        window.Date = class extends Now {
          constructor(...at) {
            super(...(at.length ? at : [Now.now() + 864e5]));
          }
        };
      });
      await t.road();
      await t.tap('homeBtn');
      const next = await sign();
      must('a day like any other: ' + next, next.includes('Today. Lesson 4: Eighth notes'));
      await t.enter('career');
      // Ode to Joy was left yesterday and still waits since December, so its page does not say that you played it last time
      says(await page(), 'Ode to Joy, first version', 'You learned it a week or more ago. Now the drummer fills in.');
      must('and has no reunion', !(await saved(t)).day[1].some(([id]) => id === 'reunion'));
      const begin = async s => {
        await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(s)]);
        await t.reload();
      };
      // 60 days away after 13 lessons, and the first tune goes badly: no count, no repair, and it does not come back for it
      const far = {...NEW, ...knowing(13), flag: {beat: 1}},
        back = {[tuneOf(LESSONS[12]).id]: ['2025-11-16', 0]};
      await begin({...far, last: Object.fromEntries(Object.keys(far.last).map(id => [id, '2025-11-16'])), back});
      says(await sign(), 'Welcome back. First Mary Had a Little Lamb, then a look at lesson 13.');
      await t.enter('career');
      says(await page(), 'Good to have you back. 13 tunes are yours, and your band is here. Start with one you know.');
      const parts = await signs(t);
      must('from the first lesson', (await saved(t)).day[1][0].join() === 'reunion,maryEven');
      await t.tap('warmGo');
      await t.play('maryEven', {
        ...easy,
        slips: Object.fromEntries([3, 7, 11, 15, 19, 23, 27, 31].map(i => [i, 'wrong'])),
      });
      const line = await words(t, '#warm .line');
      must('no count: ' + line, line === 'Mary Had a Little Lamb: your fingers remember as you play.');
      must('and no sign', !(await shown(t, '#warm .line b')));
      const now = await saved(t);
      must('no repair: ' + J(now.day[1]), (await signs(t)) === parts && !now.day[1].some(([id]) => id === 'fix'));
      must('it does not come back: ' + J(now.back), J(now.back) === J(back));
      // nor when the band stops for a stretch of it that would not go at all
      await begin({...far, last: Object.fromEntries(Object.keys(far.last).map(id => [id, '2025-11-16'])), back});
      await t.enter('career');
      await t.tap('warmGo');
      await t.play('maryEven', {...easy, slips: Object.fromEntries([...Array(60).keys()].map(i => [i, 'wrong']))});
      const left = await saved(t);
      must('a stretch was left: ' + J(left.back), J(left.back) === J(back) && !left.mode?.maryEven?.hard);
      must('and no count then: ' + (await words(t, '#warm .line')), (await words(t, '#warm .line')) === line);
      // one that held more often goes before one from an earlier lesson, and before the tune of the last lesson
      await begin({
        ...NEW,
        ...doneTo(3),
        flag: {beat: 1},
        fin: {maryEven: 1, mary: 1, odeEven: 1},
        last: {maryEven: '2025-12-28', mary: '2025-12-02', odeEven: '2025-12-28'},
        back: {maryEven: ['2025-12-28', 2]},
      });
      says(await sign(), 'Welcome back');
      await t.enter('career');
      const [first] = (await saved(t)).day[1];
      must('the one that held most often: ' + first, first.join() === 'reunion,mary');
      // the tune of the last lesson comes second. When it goes well the next lesson follows, and when it does not that last lesson is the day
      const away3 = {
          ...{...NEW, ...doneTo(3), flag: {beat: 1}, slower: 0.8},
          mine: {...doneTo(3).mine, lavender: 1}, // for the encore, as the first two parts take the other two tunes
          fin: {maryEven: 1, mary: 1, odeEven: 1},
          last: {maryEven: '2025-12-01', mary: '2025-12-02', odeEven: '2025-12-03'},
        },
        [, , l3, l4] = LESSONS.map(l => l.id),
        ode = byId('odeEven'),
        led = {dur: lengths(ode), ledBeat: 60000 / ode.bpm, until: SEL.told},
        key = i => ode.ev[i].n[0].m,
        // the key above is never the note before, or the slip would be lost
        slips = ode.ev
          .map((_, i) => i)
          .filter(i => i && key(i) >= key(i - 1))
          .reduce((all, i) => (i - (all.at(-1) ?? -9) > 1 ? [...all, i] : all), []),
        road = ({day}) => day[1].filter(([what]) => ['step', 'bit', 'redo'].includes(what)),
        toCheck = async () => {
          await begin(away3);
          await t.enter('career');
          await t.tap('warmSkip');
          says(await page(), 'Ode to Joy', 'From lesson 3. Is it still in your fingers?');
        };
      await toCheck();
      await t.tap('warmBack');
      says(await sign(), 'Today', 'First a look at lesson 3.');
      await t.enter('career');
      await t.tap('warmGo');
      await t.play('odeEven', led);
      const well = await saved(t);
      must('it went well: ' + (await page()), !(await page()).includes('Your fingers need a day'));
      must('so the next lesson follows: ' + J(well.day[1]), road(well).length && road(well).every(x => x[1] === l4));
      await toCheck();
      const was = await saved(t);
      await t.tap('warmGo');
      await t.play('odeEven', {...led, slips: Object.fromEntries(slips.map(i => [i, 'wrong']))});
      says(await page(), 'Your fingers need a day. Lesson 3 once more, then on.');
      const lost = await saved(t),
        at2 = lost.day[1].findIndex(([what]) => what === 'check') + 1;
      must(
        'the last lesson is the day: ' + J(lost.day[1]),
        lost.day[1][at2][0] === 'redo' && road(lost).every(x => x[0] === 'redo' && x[1] === l3),
      );
      must(
        'and the encore is still there: ' + J(lost.day[1].at(-1)),
        was.day[1].at(-1)[0] === 'encore' && lost.day[1].at(-1).join() === was.day[1].at(-1).join(),
      );
      must('what was learned stays', J([lost.pd, lost.mine]) === J([was.pd, was.mine]));
      await t.reload();
      says(await sign(), 'Go on with today', 'Lesson 3: Five keys');
      await t.enter('career');
      const again = await saved(t);
      must('the same after a reload: ' + J(again.day), J(again.day.slice(0, 4)) === J(lost.day.slice(0, 4)));
      must('and none of it is done yet', again.day[3] === at2 && !again.day[2].slice(at2).some(Boolean));
      // all of it played but the encore
      await t.evalIn(async () => {
        const {save, store} = await import('/js/state.js'),
          end = save.day[1].length - 1;
        save.day[2] = save.day[1].map((_, i) => +(i < end));
        save.day[3] = end;
        store();
      });
      await t.reload();
      await t.enter('career');
      await t.resize(WIDE.width, WIDE.height); // on a low page the lesson gives way to the question when you play next
      await passEncore(t);
      says(await page(), 'Lesson 3 is back.', 'Done for today');
      await t.resize(808, 336);
      must('the next lesson can still be played today', (await words(t, SEL.warmSkip)) === 'One more lesson');
      // four days away are enough for it, and three are not. After two weeks the keys are left out, and no more of the road comes for them
      const days = {},
        away = {3: '2026-01-12', 4: '2026-01-11', 13: '2026-01-02', 14: '2026-01-01'};
      for (const [n, day] of Object.entries(away)) {
        const two = {...NEW, ...doneTo(2), flag: {beat: 1}, fin: {maryEven: 1, mary: 1}};
        await begin({...two, keys: TWOKEYS.keys, last: {maryEven: day, mary: day}});
        const there = await sign();
        must(`${n} days away: ${there}`, there.includes('Welcome back. First Mary Had a Little Lamb') === n > 3);
        must('and it does not say how many: ' + there, !/days|due/.test(there));
        await t.enter('career');
        if (n > 3) says(await page(), 'Good to have you back. Everything is still here. Start with one you know.');
        days[n] = (await saved(t)).day[1].map(as => as.join());
        must(`first a tune of yours: ${J(days[n])}`, days[n][0].startsWith('reunion,') === n > 3);
      }
      const keys = list => list.filter(x => x.startsWith('key')).length;
      must('the keys after 4 and 13 days: ' + J(days), keys(days[4]) > 0 && keys(days[13]) > 0);
      must(
        'and none after 14, with the rest as it was: ' + J(days),
        J(days[14]) === J(days[13].filter(x => !x.startsWith('key'))),
      );
    },
  },
  // One lesson and nothing else: a star that is not the next one, or a line of what the gig needs. When it is learned, it was the lesson of today all the same.
  'only-a-lesson': {
    front: true,
    store: J({
      ...NEW,
      ...without(doneTo(4), 'odeEven', {0: 1, 1: 1, 2: 1}),
      flag: {beat: 1},
      fin: {maryEven: 1, mary: 1},
      last: {mary: '2025-12-16', buns: '2026-01-13'}, // the piano was played two days ago, so this is no reunion
      back: {mary: ['2025-12-16', 2]}, // due today, a month after the last time
    }),
    async run(t) {
      const page = () => words(t, SEL.warm);
      await t.road();
      await t.tap('big');
      await t.tap(SEL.stop('L1'));
      must('one that is behind you: ' + (await page()), (await page()).includes('Lesson 1. Find your keys'));
      await t.tap('warmBack');
      must('and back on the road, with no day begun', (await screen(t)) === 'home' && !(await saved(t)).day);
      await t.tap(SEL.stop('gig0'));
      await t.tap('needed');
      must('the next one alone: ' + (await page()), (await page()).includes('Lesson 3. Five keys'));
      const tune = {dur: lengths(byId('odeEven')), ledBeat: 60000 / (0.7 * byId('odeEven').bpm)};
      while (!/Ode to Joy: \d+ of 28\. Now it is yours\./.test(await page())) {
        await t.tap('warmGo');
        await run(t, 'odeEven', tune);
      }
      must('learned: ' + (await page()), (await page()).includes('Lesson 3 learned'));
      await t.tap('warmGo');
      await t.tap('homeBtn');
      await t.tap('homeBtn');
      const button = await words(t, SEL.career);
      must(
        'what is left of today is the tune that is due: ' + button,
        /Go on with today.*Mary Had a Little Lamb comes back\. About a minute to go/.test(button),
      );
      await t.enter('career');
      must('how long ago: ' + (await page()), (await page()).includes('You learned it a month or more ago.'));
      // every second note late: the page says that it was the time, and how much of it is enough
      const due = await t.evalIn(k => localStorage[k], KEY),
        mary = {dur: lengths(byId('mary')), ledBeat: 60000 / byId('mary').bpm},
        late = Object.fromEntries(byId('mary').ev.flatMap((_, i) => (i % 2 ? [[i, 'late:380']] : [])));
      await t.tap('warmGo');
      await run(t, 'mary', {...mary, slips: late});
      must(
        'right, but not in time: ' + (await page()),
        /Mary Had a Little Lamb: All the notes, and \d+ of 26 in time\. 21 is enough\./.test(await page()),
      );
      must('so it comes back tomorrow', (await saved(t)).back.mary[1] === 0);
      // the same day once more, as it was before that
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, due]);
      await t.reload();
      await t.enter('career');
      await t.tap('warmGo');
      await run(t, 'mary', mary);
      must(
        'a day without an encore gets one at its end: ' + (await page()),
        (await page()).includes('The encore: one you know'),
      );
      await passEncore(t);
      must('and then the day is done: ' + (await page()), (await page()).includes('Done for today'));
      must('and it has no more days to wait for', !(await saved(t)).back.mary);
      must('nobody is shown before the chords have their lesson', !(await shown(t, '#warm .coming')));
      // and with more of the band in: who comes next stands on the last page
      const ends = async more => {
        await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J({...JSON.parse(due), ...more})]);
        await t.reload();
        await t.enter('career');
        await t.tap('warmGo');
        await run(t, 'mary', mary);
        await passEncore(t);
        await t.resize(WIDE.width, WIDE.height); // room for every line
        must('the day is done again: ' + (await page()), (await page()).includes('Done for today'));
      };
      await ends({flag: {beat: 1, chords: 1}, band: 2, best: {C1: 80, G1: 70}});
      must('one key away: ' + (await page()), (await page()).includes('One more key brings the guitarist.'));
      const card = await t.evalIn(() => {
        const e = document.querySelector('#warm .coming');
        return e && [e.getAttribute('aria-label'), e.querySelectorAll('.ok').length];
      });
      must('the shadow with two dots: ' + J(card), J(card) === J(['Next: guitarist, 2 of 3', 2]));
      for (const size of [...LOW, [UP.width, UP.height]]) {
        await t.resize(...size);
        const fits = await t.evalIn(() => {
          const box = s => document.querySelector('#warm ' + s).getBoundingClientRect(),
            text = document.querySelector('#warm .tell > div'),
            [words, acts, card, picture] = ['.tell > div', '.acts', '.coming', '.rp'].map(box),
            answers = [...text.querySelectorAll('.when button')].map(b => b.getBoundingClientRect());
          return (
            text.scrollHeight <= text.clientHeight + 1 &&
            (words.right <= acts.left + 1 || words.bottom <= acts.top + 1) &&
            answers.length === 4 && // the question stays, with what tomorrow begins with
            answers.every(b => b.bottom <= words.bottom + 1 && b.right <= words.right + 1) &&
            !!text.querySelector('h2 + p') &&
            card.bottom <= picture.bottom &&
            card.right <= innerWidth
          );
        });
        must(`no word runs into a button, and the card is in the picture at ${size}`, fits);
      }
      await t.resize(808, 336);
      await ends({flag: {beat: 1, chords: 1, scales: 1, lines: 1}, band: 4});
      must('with all of them in there is nobody to come', !(await shown(t, '#warm .coming')));
      must('the month held', (await saved(t)).held.mary === 3);
      // what it earned by coming back is heard, also when the tune is not due: the sounds of a run with a band of three
      const three = {flag: {beat: 1, chords: 1, scales: 1}, band: 3},
        step = `${at('mary')}.${LESSONS.find(l => l.id === at('mary')).parts.findIndex(p => p.id === 'mary')}`,
        put = async more => {
          await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J({...JSON.parse(due), ...three, ...more})]);
          await t.reload();
        },
        soundsWith = async held => {
          await put({back: {}, held: {mary: held}, star: {[step]: 3}}); // with stars its parts do not come first
          await pageOf(t, 'mary');
          const before = await t.evalIn(() => robot.sounds());
          await t.tap('warmGo');
          await run(t, 'mary', mary);
          return (await t.evalIn(() => robot.sounds())) - before;
        };
      await put({});
      await t.enter('career');
      must(
        'the page says what is new: ' + (await page()),
        (await page()).includes('A month later: now the guitar plays between the beats.'),
      );
      const [plain, rich] = [await soundsWith(0), await soundsWith(3)];
      must(`more to hear after three returns: ${plain}, then ${rich}`, rich > plain);
    },
  },
  // a lesson that came into the list behind you: today brings it before what is next, says why, and has the same end
  'new-behind': {
    front: true,
    store: J({
      ...NEW,
      ...without(through('longAgo'), 'longAgo', {0: 1, 1: 1, 2: 1, 3: 1}), // played, and its tune not yours yet: that is next
      ...{passed: {bunsRest: 1, lightlyRow: 2}, open: 1, star: {gig0: 2}, riffed: 1, flag: {beat: 1}},
      fin: {susannaChords: 1},
    }),
    async run(t) {
      const page = () => words(t, SEL.warm);
      await t.evalIn(
        async at => {
          const {save, store} = await import('/js/state.js');
          for (const [id, piece] of at) {
            save.pd[id] = {0: 1};
            delete save.mine[piece];
          }
          store();
        },
        ['bunsRest', 'lightlyRow'].map(piece => [at(piece), piece]),
      );
      await t.reload();
      const button = await words(t, SEL.career);
      must('the button says it: ' + button, button.includes('First, new since you were here: Rests.'));
      await t.road();
      await t.tap('big');
      const label = await t.evalIn(
        s => document.querySelector(s).getAttribute('aria-label'),
        SEL.stop(at('bellsBoth')),
      );
      must('an easier one is behind you: ' + label, /behind you/.test(label));
      const star = await words(t, SEL.stop(at('bunsRest')));
      must('and a new one says so: ' + star, star.includes('New: Rests'));
      await t.tap('homeBtn');
      await t.tap('homeBtn');
      await t.enter('career');
      await passTurn(t);
      must('and the page: ' + (await page()), (await page()).includes('New since you were here: Rests'));
      for (let i = 0; i < 9 && !(await page()).includes('Done for today'); i++) {
        await passEncore(t);
        if ((await page()).includes('Done for today')) break;
        const {id, bpm} = await t.evalIn(async () => {
          const {now} = await import('/js/play/part.js'),
            [, lesson, k] = now.parts[now.k].as,
            {LESSONS} = await import('/js/content/lessons.js');
          return LESSONS.find(l => l.id === lesson).parts[k];
        });
        await t.tap('warmGo');
        await run(t, id, {dur: lengths(byId(id)), ledBeat: 60000 / (0.7 * bpm)});
      }
      const {mine} = await saved(t);
      must(
        'both are yours, and the day is done: ' + (await page()),
        mine.bunsRest && mine.longAgo && /Done for today/.test(await page()),
      );
    },
  },
  // a lesson with a choice of two tunes: the page before the first part shows one and waits, the other is a tap away, and the top key picks the one that is shown. From then on the lesson is that tune, also after a reload
  pick: {
    front: true,
    store: J({
      ...NEW,
      ...doneTo(14),
      ...{open: 2, star: {gig0: 2, gig1: 2}, riffed: 1, flag: {beat: 1, chords: 1, scales: 1}},
    }),
    async run(t) {
      const page = () => words(t, SEL.warm),
        tune = () => words(t, '#warm .tell h2');
      await lesson(t);
      must('the first page names both: ' + (await page()), (await page()).includes("Lavender's Blue or The Cuckoo"));
      await t.tap('warmGo');
      for (let i = 0; i < 8 && (await stepNow(t)) !== 'away'; i++) await t.tap('copyNext');
      await run(t, 'three');
      must('the first of the two is shown: ' + (await page()), (await tune()) === "Lavender's Blue");
      await t.adv(15000);
      must('the page waits for the pick', (await shown(t, SEL.warm)) && !(await running(t)));
      await t.tap('otherTune');
      must(
        'the other one, with its own parts: ' + (await signs(t)),
        (await tune()) === 'The Cuckoo' && (await signs(t)) === 9, // with the tune by ear and the encore
      );
      await t.tap('otherTune');
      must('and the first again: ' + (await signs(t)), (await tune()) === "Lavender's Blue" && (await signs(t)) === 7);
      await t.tap('otherTune');
      await t.press(96);
      await t.adv(1000);
      must('the top key starts the one that is shown', (await words(t, SEL.taught)).includes('The cuckoo calls twice'));
      must('and it is picked: ' + J((await saved(t)).picked), (await saved(t)).picked.lavender === 'cuckoo');
      const [first] = growing(byId('cuckoo')),
        beat = 60000 / (0.7 * byId('cuckoo').bpm);
      await t.play('booking', {dur: lengths(first), max: first.ev.length, beat: 1.4 * beat, ledBeat: beat});
      await t.play('booking', {dur: lengths(first), ledBeat: beat, until: SEL.told});
      must('no way back to the other: ' + (await page()), !(await shown(t, SEL.otherTune)));
      await t.reload();
      await lesson(t);
      must(
        'after a reload it goes on with the picked tune: ' + (await page()),
        (await page()).includes('Next, 4 of 9') && !(await shown(t, SEL.otherTune)),
      );
    },
  },
  // lesson 3 has a choice too, and there the first part comes before the drill, so the page where you pick is the start of the lesson. The gig of the garage has both tunes, and the one you did not pick is taught before it
  'pick-garage': {
    front: true,
    store: J({...NEW, ...doneTo(2), flag: {beat: 1}}),
    async run(t) {
      const page = () => words(t, SEL.warm),
        tune = () => words(t, '#warm .tell h2'),
        says = async (...all) => {
          const there = await page();
          for (const x of all) must(`"${x}" on the page: ${there}`, there.includes(x));
        },
        // what the day holds: the parts of the tune by their place, and the steps of the lesson
        order = () =>
          t.evalIn(async () => {
            const {now} = await import('/js/play/part.js');
            return now.parts
              .filter(p => !p.encore)
              .map(({as: [what, , k, j]}) => (what === 'bit' ? `part ${j}` : `step ${k}`))
              .join();
          }),
        steps = n =>
          [
            ...['part 0', 'step 0', 'step 1', 'step 2'],
            ...Array.from({length: n}, (_, i) => `part ${i + 1}`),
            'step 3',
          ].join();
      await lesson(t);
      await says('Lesson 3. Five keys', 'You pick the tune of this lesson.', 'Five keys, one finger each.');
      must('the first of the two: ' + (await tune()), (await tune()) === 'Ode to Joy');
      must('the drill after its first part: ' + (await order()), (await order()) === steps(3));
      await t.tap('otherTune');
      must('the other one: ' + (await tune()), (await tune()) === 'Jingle Bells');
      await says('A friend from next door plays along on guitar.'); // said with the first one, and true of both
      must('and the drill is still there: ' + (await order()), (await order()) === steps(5));
      await t.tap('warmGo');
      for (let i = 0; i < 6 && (await stepNow(t)) !== 'away'; i++) await t.tap('copyNext');
      await t.adv(1000);
      const strip = await words(t, SEL.taught);
      must('its first part comes right after the show: ' + strip, strip.includes('One key'));
      must('it is picked', (await saved(t)).picked.odeEven === 'bellsEven');
      must('with the same parts: ' + (await order()), (await order()) === steps(5));
      // all lessons of the garage learned, this one with Ode to Joy: Jingle Bells is taught before the gig
      const learnt = {...NEW, ...doneTo(upTo(0)), flag: {beat: 1}, fin: {maryEven: 1, mary: 1, odeEven: 1, buns: 1}};
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(learnt)]);
      await t.reload();
      await t.road();
      await playStop(t, 0, 'gig0');
      await t.tap(SEL.tune('bellsEven'));
      await t.tap('playSet');
      must('four parts and the gig: ' + (await signs(t)), (await signs(t)) === 5);
      await says('One key', 'Jingle Bells is new to you, so its parts come first.');
      await t.tap('warmGo');
      await t.adv(1000);
      const taught = await words(t, SEL.taught);
      must('the hand shows it: ' + taught, taught.includes('Watch and listen') && taught.includes('One key'));
    },
  },
  // the first choice of all is in lesson 2, and the open mic has one in the lesson on two chords
  'pick-early': {
    front: true,
    store: J({...NEW, ...doneTo(1), flag: {beat: 1}}),
    async run(t) {
      const page = () => words(t, SEL.warm),
        tune = () => words(t, '#warm .tell h2');
      await lesson(t);
      const first = await page();
      must(
        'the page before the first part of lesson 2: ' + first,
        first.includes('Lesson 2. Long and short') && first.includes('You pick the tune of this lesson.'),
      );
      must('the first of the two: ' + (await tune()), (await tune()) === 'Mary Had a Little Lamb');
      await t.tap('otherTune');
      must('the other one: ' + (await tune()), (await tune()) === 'Au clair de la lune');
      await t.tap('warmGo');
      for (let i = 0; i < 6 && (await stepNow(t)) !== 'away'; i++) await t.tap('copyNext');
      await t.adv(1000);
      const strip = await words(t, SEL.taught);
      must('its first part comes right after the show: ' + strip, strip.includes('Up to the long notes'));
      must('it is picked', (await saved(t)).picked.mary === 'clair');
      // the lesson on two chords has its drill first
      const mic = {...NEW, ...doneTo(8), open: 1, star: {gig0: 2}, riffed: 1, flag: {beat: 1}};
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(mic)]);
      await t.reload();
      await lesson(t);
      const both = await page();
      must('the first page names both: ' + both, both.includes('Mary Had a Little Lamb or The Can-can'));
      await t.evalIn(async id => {
        const {save, store} = await import('/js/state.js');
        save.pd[id] = {0: 1};
        delete save.day;
        store();
      }, at('twoChords'));
      await t.reload();
      await lesson(t);
      must('the pick after the drill: ' + (await page()), (await page()).includes('You pick the tune of this lesson.'));
      await t.tap('otherTune');
      must('with the other tune: ' + (await tune()), (await tune()) === 'The Can-can');
      await t.tap('warmGo');
      await t.adv(1000);
      const part = await words(t, SEL.taught);
      must('and its first part: ' + part, part.includes('First line'));
      must('that one is picked too', (await saved(t)).picked.maryChords === 'canCan');
    },
  },
  // a lesson that is too long for one day: it stops after a step, and the rest is one tap away. The second tune of a hard lesson comes the next day, also when there is room for it. The same when the day has gone on for more than twelve minutes
  'long-day': {
    front: true,
    store: J({
      ...NEW,
      ...doneTo(5),
      ...{open: 1, star: {gig0: 2}, riffed: 1, flag: {beat: 1}},
      fin: {maryLeft: 1},
      last: {maryLeft: '2026-01-14'},
      back: {maryLeft: ['2026-01-14', 0]}, // due today
    }),
    async run(t) {
      const id = at('lightlyRow'), // Hands together: a drill, a tune with nine parts and one with eight
        n = LESSONS.findIndex(l => l.id === id) + 1,
        first = byId('bellsBoth'),
        start = await saved(t);
      // who takes twice as long gets a shorter day, and it still ends after a step
      const plans = await t.evalIn(async () => {
        const {save} = await import('/js/state.js'),
          {dayAhead} = await import('/js/play/rehearsal.js'),
          road = slower => {
            save.slower = slower;
            return dayAhead().filter(([what]) => ['step', 'bit'].includes(what));
          };
        return [road(undefined), road(2), road(undefined)];
      });
      must(
        'twice as slow, a shorter day: ' + J(plans.map(x => x.length)),
        plans[1].length < plans[0].length && plans[1].at(-1)[0] === 'step' && plans[2].length === plans[0].length,
      );
      await t.enter('career');
      const {day} = await saved(t);
      must('the second tune waits: ' + J(day[1]), day[1].length <= 18 && day[1].at(-2).join() === `step,${id},1,`);
      must('and the encore is there all the same: ' + J(day[1].at(-1)), day[1].at(-1)[0] === 'encore');
      must('the first one has all its parts', day[1].filter(([what, , k]) => what === 'bit' && k === 1).length === 9);
      must('a drill, nine parts and a tune of it', day[1].filter(as => as[1] === id).length === 11);
      // with the chords under a tune half done there are fewer parts, and a fast player has room for more: the second tune waits all the same
      const eleven = at('longAgo'),
        half = await t.evalIn(
          async had => {
            const {save} = await import('/js/state.js'),
              {dayAhead} = await import('/js/play/rehearsal.js'),
              was = {pd: save.pd, mine: save.mine, slower: save.slower};
            Object.assign(save, had, {slower: 0.8});
            const ahead = dayAhead();
            Object.assign(save, was);
            return ahead.filter(([what]) => ['step', 'bit'].includes(what));
          },
          without(through('longAgo'), 'longAgo', {0: 1, 1: 1}),
        );
      must(
        'it waits with room for it too: ' + J(half),
        half.at(-1).slice(0, 3).join() === `step,${eleven},2` && !half.some(([, , k]) => k === 3),
      );
      // all of it is done but the first tune and the encore
      await t.evalIn(async id => {
        const {save, store} = await import('/js/state.js'),
          last = save.day[1].length - 2;
        save.day[2] = save.day[1].map((_, i) => +(i < last));
        save.day[3] = last;
        save.pd[id] = {0: 1};
        store();
      }, id);
      await t.reload();
      await t.enter('career');
      await t.tap('warmGo');
      await t.play('bellsBoth', {dur: lengths(first), ledBeat: 60000 / (0.7 * first.bpm), until: SEL.told});
      await passEncore(t);
      const page = await words(t, SEL.warm);
      must(
        'the day is done, and where it goes on: ' + page,
        ['Done for today', `and lesson ${n} goes on.`, 'Rest of the lesson'].every(x => page.includes(x)),
      );
      const follows = async () => {
        const parts = await t.evalIn(async () => (await import('/js/play/part.js')).now.parts.map(p => p.as.join()));
        must('and the tune follows: ' + parts, parts.length === 9 && parts.at(-1).startsWith(`step,${id},2`));
        const says = await words(t, SEL.warm);
        must('its page says why: ' + says, says.includes('The same two hands in another tune'));
      };
      await t.tap('warmSkip');
      await follows();
      // the same from the first screen: the sign says it, and leads to the road, where the lesson goes on
      await t.reload();
      const sign = await words(t, SEL.career);
      must(
        'the sign says it too: ' + sign,
        ['Done for today', `and lesson ${n} goes on.`].every(x => sign.includes(x)),
      );
      await t.enter('career');
      await t.tap('big');
      await t.tap('big');
      await follows();
      // the next day: the tune that comes back, and then the second tune with its parts
      const morning = {...start, pd: {...start.pd, [id]: {0: 1, 1: 1}}};
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(morning)]);
      await t.reload();
      const ahead = await t.evalIn(async () => (await import('/js/play/rehearsal.js')).dayAhead()),
        road = ahead.filter(([what]) => ['step', 'bit'].includes(what));
      must('it begins with what comes back: ' + J(ahead), ahead[0].slice(0, 2).join() === 'back,maryLeft');
      must(
        'and then the second tune: ' + J(road),
        road.length === 9 && road.every(([, l, k]) => l === id && k === 2) && road.at(-1)[0] === 'step',
      );
      // A day from before the second tune had to wait, which has both tunes, at the end of the first one. It goes on as it was. After five minutes the second one follows, and after thirteen it waits for tomorrow
      const made = [
          ['step', id, 0],
          ...Array.from({length: 9}, (_, j) => ['bit', id, 1, j]),
          ['step', id, 1],
          ...Array.from({length: 8}, (_, j) => ['bit', id, 2, j]),
          ['step', id, 2],
          day[1].at(-1),
        ],
        last = 10; // the first tune
      for (const secs of [300, 780]) {
        const save = {
          ...start,
          pd: {...start.pd, [id]: {0: 1}},
          day: [day[0], made, made.map((_, i) => +(i < last)), last, secs],
        };
        await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(save)]);
        await t.reload();
        await t.enter('career');
        await t.tap('warmGo');
        await t.play('bellsBoth', {dur: lengths(first), ledBeat: 60000 / (0.7 * first.bpm), until: SEL.told});
        const now = (await saved(t)).day,
          goesOn = now[1].some(([what, , k]) => what === 'step' && k === 2);
        must(`after ${secs} seconds and the tune: ${now[4]}, ${J(now[1])}`, now[4] > secs && goesOn === secs < 720);
        must('the encore stays', now[1].at(-1)[0] === 'encore');
      }
      await passEncore(t);
      const end = await words(t, SEL.warm);
      must(
        'the day stops in time, and says where it goes on: ' + end,
        ['Done for today', `esson ${n} goes on`, 'Rest of the lesson'].every(x => end.includes(x)),
      );
      await t.reload();
      const over = await words(t, SEL.career);
      must(
        'and so does the sign: ' + over,
        ['Done for today', `esson ${n} goes on`].every(x => over.includes(x)),
      );
      // the page with three left hands goes with the tune that it follows
      const rock = at('odeRock'),
        ode = growing(byId('odeRock')).map((_, j) => ['bit', rock, 1, j]),
        faced = [['step', rock, 0], ...ode, ['step', rock, 1], ['faces', 'odeRock'], day[1].at(-1)];
      await t.evalIn(
        ([k, s]) => (localStorage[k] = s),
        [KEY, J({...start, day: [day[0], faced, faced.map(() => 0), 0, 780]})],
      );
      await t.reload();
      await t.enter('career');
      await t.tap('warmGo');
      for (let i = 0; i < 12 && (await stepNow(t)) !== 'away'; i++) await t.tap('copyNext');
      await t.play('L14a', {ledBeat: 60000 / (0.7 * byId('L14a').bpm), until: SEL.told});
      const left = (await saved(t)).day[1].map(([what]) => what).join();
      must('no left hands to pick without their tune: ' + left, left === 'step,encore');
    },
  },
  // in the middle of a long tune comes one short thing you know, and then the tune goes on. You can leave in the middle of it. When the day is full it is the first to go
  'known-between': {
    front: true,
    store: J({
      ...NEW,
      ...doneTo(5),
      ...{open: 1, star: {gig0: 2}, riffed: 1, flag: {beat: 1}},
      last: {cde: '2026-01-14'},
    }),
    async run(t) {
      const id = at('bellsBoth'),
        page = () => words(t, SEL.warm),
        turnAt = parts => parts.findIndex(([what]) => what === 'turn');
      // from a fast player to a slow one: all of the tune comes before the turn has room
      const plans = await t.evalIn(async () => {
        const {save} = await import('/js/state.js'),
          {dayAhead} = await import('/js/play/rehearsal.js'),
          all = [];
        for (let slower = 100; slower <= 200; slower += 2) {
          save.slower = slower / 100;
          const ahead = dayAhead().map(([what]) => what);
          all.push([ahead.filter(x => ['step', 'bit'].includes(x)).length, ahead.includes('turn')]);
        }
        delete save.slower;
        return all;
      });
      must('first with it: ' + J(plans), plans[0][0] === 11 && plans[0][1]);
      must(
        'then the same tune without it',
        plans.some(([n, has]) => n === 11 && !has),
      );
      must(
        'and never in place of the tune',
        plans.every(([n, has]) => n === 11 || !has),
      );
      await t.enter('career');
      const {day} = await saved(t),
        k = turnAt(day[1]),
        around = day[1].slice(k - 1, k + 2).map(as => as.join());
      must(
        'after the second part, and the drill that was left longest: ' + around,
        around.join(' ') === `bit,${id},1,1 turn,beats bit,${id},1,2`,
      );
      must('only once', day[1].filter(([what]) => what === 'turn').length === 1);
      // both parts before it are played
      await t.evalIn(async k => {
        const {save, store} = await import('/js/state.js');
        save.day[2] = save.day[1].map((_, i) => +(i < k));
        save.day[3] = k;
        store();
      }, k);
      await t.reload();
      await t.enter('career');
      const what = await page();
      must(
        'the page says what it is: ' + what,
        what.includes('One round of something you know. Then the tune goes on.'),
      );
      await t.tap('warmGo');
      must('it is played', await running(t));
      await t.tap('pauseBtn');
      await t.tap('leave');
      await t.reload();
      await t.enter('career');
      const again = (await saved(t)).day;
      must('left in the middle, and the day is at the same place: ' + again[3], again[3] === k && !again[2][k]);
      must('with the same turn', J(again[1]) === J(day[1]));
      await t.tap('warmGo');
      const p = byId('beats');
      await t.play('beats', {dur: lengths(p), ledBeat: 60000 / (0.7 * p.bpm), until: SEL.told});
      const after = (await saved(t)).day;
      must('then the third part: ' + after[3], after[2][k] === 1 && after[3] === k + 1);
      must('its page: ' + (await page()), (await page()).includes('The left hand joins'));
      // that drill was played today, so it is another one the next time. A key you know goes before any drill
      const other = await t.evalIn(async () => {
        const {save} = await import('/js/state.js'),
          {dayAhead} = await import('/js/play/rehearsal.js'),
          turn = () => dayAhead().find(([what]) => what === 'turn')?.[1],
          drill = turn();
        save.keys = Object.fromEntries(['C', 'G', 'D'].map((of, i) => [of, {level: 1, day: `2026-01-0${i + 1}`}]));
        save.slower = 0.8; // so that there is room
        const ahead = dayAhead(),
          keys = ahead.filter(([what]) => what === 'key').map(as => as[1]);
        // the band is all in by the last of the keys at the beginning, so the one in the middle is not counted
        const part = await import('/js/play/part.js'),
          was = part.now;
        part.setNow({parts: ahead.map(as => ({as, mix: ['key', 'turn'].includes(as[0])})), k: 0});
        const rounds = part.rounds();
        part.setNow(was);
        return {drill, keys, rounds, key: ahead.find(([what]) => what === 'turn')?.[1]};
      });
      must('the band comes in over the keys at the beginning: ' + J(other), other.rounds === other.keys.length);
      must('another drill: ' + J(other), !!other.drill && other.drill !== 'beats');
      must('a key, and none that the day has anyway: ' + J(other), /^D/.test(other.key) && other.keys.length === 2);
    },
  },
  // a tune of today that has a hard stretch: that goes round until it is clean twice, with the band after it, and then all of it. However it went, the day has its end
  'today-hard': {
    front: true,
    store: J({
      ...NEW,
      pd: doneTo(3).pd,
      mine: doneTo(2).mine,
      from: at('odeEven'),
      last: {odeEven: '2026-01-14'},
      back: {odeEven: ['2026-01-14', 0]},
      mode: {odeEven: {hard: 1, slips: [3]}},
    }),
    async run(t) {
      const page = () => words(t, SEL.warm),
        bars = () => t.evalIn(async () => !!(await import('/js/state.js')).g?.bars);
      await t.enter('career');
      must('its hard bars first: ' + (await page()), (await page()).includes('Its hard bars first, slowly'));
      await t.tap('warmGo');
      must('only those', await bars());
      await t.play('odeEven', {beat: 900, until: 'body.led'});
      await t.play('odeEven', {ledBeat: 60000 / 56 / 0.8, until: 'body:not(.fix)'});
      must('then all of it', (await running(t)) && !(await bars()));
      await t.play('odeEven', {ledBeat: 60000 / 56, until: SEL.told});
      must('it is yours: ' + (await page()), /Ode to Joy: \d+ of 28\. Now it is yours\./.test(await page()));
      must('and the sitting goes on: ' + (await page()), /Next, 2 of|Done for today/.test(await page()));
      // missed on two days, and no stretch that would not go: an easier run first, which is no try, and then the whole tune
      const stuck = {
        ...NEW,
        pd: doneTo(3).pd,
        mine: doneTo(2).mine,
        flag: {beat: 1}, // the drummer is there already, and does not join between the two runs
        from: at('odeEven'),
        last: {odeEven: '2026-01-14'},
        back: {odeEven: ['2026-01-14', 0]},
        missed: {odeEven: ['2026-01-14', 2]},
      };
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(stuck)]);
      await t.reload();
      await t.enter('career');
      must('slower first: ' + (await page()), (await page()).includes('Slower first, as practice.'));
      const speed = () => t.evalIn(async () => (await import('/js/state.js')).g?.o.bpm);
      await t.tap('warmGo');
      must('slower than the tune: ' + (await speed()), (await speed()) === 45 && !(await bars()));
      await t.play('odeEven', {ledBeat: 60000 / 45, until: SEL.told});
      must('that was practice: ' + (await page()), (await page()).includes('That was slow practice.'));
      must('and not yours yet', !(await saved(t)).mine.odeEven);
      await t.tap('warmGo');
      must('then all of it at its speed: ' + (await speed()), (await speed()) === 56 && !(await bars()));
      await t.play('odeEven', {ledBeat: 60000 / 56, until: SEL.told});
      must('yours in the same sitting: ' + (await page()), /Now it is yours\./.test(await page()));
      must('and no longer counted', !(await saved(t)).missed?.odeEven);
    },
  },
  // the last tune of the warm-up is one from the lessons near yours, an old one stands beside it, and no name comes twice
  'last-tune': {
    size: {width: 932, height: 430},
    front: true,
    store: J({...FULL, ...knowing(upTo(2) - 2)}),
    async run(t) {
      const here = upTo(2) - 2;
      // a tune comes back, and another version of it is the one left longest
      const twins = LESSONS.flatMap((_, n) => {
        const s = n > 3 && knowing(n),
          ids = Object.keys(s.fin || {}),
          names = ids.map(id => short(byId(id))),
          b = names.findLastIndex((x, i) => names.indexOf(x) < i);
        if (!(b > 0)) return [];
        const a = ids[names.indexOf(names[b])];
        return [{...s, last: {...s.last, [ids[b]]: '2025-06-01'}, back: {[a]: ['2026-01-01', 1]}}];
      });
      must(`some tunes have two versions: ${twins.length}`, twins.length > 0);
      const plans = await t.evalIn(
        async saves => {
          const [{plan}, {save}, {byId, short}, {taughtAt}] = await Promise.all([
            import('/js/play/rehearsal.js'),
            import('/js/state.js'),
            import('/js/content/pieces.js'),
            import('/js/content/asks.js'),
          ]);
          const was = {...save},
            out = saves.map(s => {
              Object.assign(save, s);
              const tunes = plan().filter(x => x.id),
                {id, or} = tunes.at(-1) || {};
              return {names: tunes.map(x => short(byId(x.id))), at: id && taughtAt(id), or: or && taughtAt(or.id)};
            });
          Object.assign(save, was);
          return out;
        },
        [
          knowing(here),
          ...twins,
          ...Array.from({length: 50}, (_, k) => knowing(4 + ((k * 7) % (LESSONS.length - 4)), k)),
        ],
      );
      const [{at: place, or}] = plans;
      must(`from the twelve lessons before number ${here}: ${place}`, place < here && place >= here - 12);
      must('beside it an old one: ' + or, or < here - 12);
      const twice = plans.filter(({names}) => new Set(names).size < names.length);
      must('no name twice in a warm-up: ' + J(twice), !twice.length);
      must(
        'each of them ends with a tune',
        plans.every(x => x.names.length),
      );
      await warmUp(t);
      const page = () => words(t, '#warm .tell');
      for (let i = 0; i < 9 && !(await shown(t, '[data-w=or]')); i++) await t.tap('warmSkip');
      must('and it says why: ' + (await page()), /Not played for \d+ days\.|It has been a while\./.test(await page()));
    },
  },
  // the warm-up: what was new last time, two scales, a line to read. Then a lesson from the road: its steps, with the parts of the tune before it. One left in the middle goes on there. The last lesson of the set opens the gig.
  rehearsal: {
    size: {width: 932, height: 430}, // on a lower page the words are fewer, see fit() in js/play/rehearsal.js
    front: true,
    store: J({
      ...NEW,
      ...without(doneTo(upTo(0)), 'buns'),
      flag: {beat: 1},
      fin: {mary: 1, bellsEven: 1, star: 1},
      keys: {G: {level: 2, day: '2026-01-10'}, D: {level: 1, day: '2026-01-12'}},
      best: {G1l: 60},
      last: {mary: '2026-01-11', bellsEven: '2026-01-13', star: '2026-01-14'},
      back: {star: ['2026-01-14', 0]}, // new yesterday
      rs: [1, 0], // past the lines on one key, which move nobody on
      unseen: {real: true, ids: []}, // so the next line is a made-up one
    }),
    async run(t) {
      await warmUp(t);
      must(
        "yesterday's tune, two scales in turn, a tune by ear, a line, an old tune, and no chase before its scale: " +
          (await signs(t)),
        (await signs(t)) === 7,
      );
      const first = await words(t, '#warm .tell');
      must("yesterday's tune next: " + first, first.includes('You played it last time. Now the drummer fills in.'));
      const sounding = () => t.evalIn(() => !!document.querySelector('#warm [data-w=hear].on'));
      await t.tap('[data-w=hear]');
      await t.adv(3000);
      must('it can be heard first', await sounding());
      must('with your keys off, the far ones too', !(await keySounds(t, 96)) && (await sounding()));
      await t.tap('[data-w=hear]');
      must('and stopped', !(await sounding()));
      must('then your keys sound again', await keySounds(t, 61));
      // the tape's bass in a tune in three lasts two beats, as when the band plays it live
      const bass = await t.evalIn(async () => {
        const [{playPiece, hush}, {byId}] = await Promise.all([
          import('/js/play/tape.js'),
          import('/js/content/pieces.js'),
        ]);
        const p = byId('minuet'),
          before = robot.bass().length;
        playPiece(p, 60 / p.q, 2, null, {hidden: false}); // one second a beat
        await robot.advance(4000);
        hush();
        return robot.bass().slice(before);
      });
      must(`bass in 3/4: ${bass}`, bass.length && bass.every(x => x === 2));
      await t.tap('warmGo');
      await t.play('drill', {
        dur: lengths(byId('star')),
        ledBeat: 60000 / byId('star').bpm,
        slips: {9: 'wrong', 11: 'wrong'},
      });
      must('and again in a week', (await saved(t)).back.star.join() === '2026-01-15,1');
      const page = () => words(t, '#warm .tell');
      must(
        'how it went: ' + (await page()),
        /^Twinkle Twinkle Little Star: \d+ of 42\. Still yours\./.test(await page()),
      );
      must('and what comes next, on the same page: ' + (await page()), (await page()).includes('Next, 2 of '));
      must('what the piano does there', (await page()).includes('A key at the top goes on, one at the bottom'));
      // it is yours, but there is a line about what to work on
      must('what to fix: ' + (await page()), /Bar \d+: the .* is finger/.test(await page()));
      await t.adv(15000);
      must('so it waits', await shown(t, SEL.warm));
      // without one a tap stops the seconds, and the next one goes on. So do the keys: the lowest plays the last part again
      const clean = {dur: lengths(byId('star')), ledBeat: 60000 / byId('star').bpm};
      await t.press(24);
      must('the lowest key plays it again', await running(t));
      await t.play('drill', clean);
      await t.adv(1000);
      await t.tap(SEL.warm);
      await t.adv(15000);
      must('it waits after a tap', await shown(t, SEL.warm));
      await t.press(24);
      await t.play('drill', clean);
      await t.adv(9000);
      must('there is time to read', await shown(t, SEL.warm));
      must(
        'why this key comes today: ' + (await page()),
        (await page()).includes('right hand. Not played for 5 days.'),
      );
      await t.adv(1500);
      must('and then it starts by itself', await running(t));
      must('it is still yours, so its bars do not come once more: ' + (await signs(t)), (await signs(t)) === 7);
      await t.play('scale1', {ledBeat: 1500, until: '#warm:not([hidden])'});
      await t.tap('warmGo');
      await t.play('scale1', {ledBeat: 1500, until: '#warm:not([hidden])'});
      must(
        'the first key again, with something new: ' + (await page()),
        (await page()).includes('The same key, with short notes, then a short tune in this key.'),
      );
      await t.tap('warmGo');
      await t.adv(200);
      must('and its weather', (await t.evalIn(() => document.querySelector('#stage').dataset.sky)) === 'short');
      await t.play('scale1', {ledBeat: 1500, until: '#warm:not([hidden])'});
      const tune = await page();
      must('the tune after the last key: ' + tune, /Star: 14 of 14 notes right\./.test(tune));
      const {keys} = await saved(t);
      must('two steady rounds with another key between: ' + J(keys), keys.G.level === 3 && keys.D.level === 1);
      // who never took the dream reads in C position, and a good line moves them on
      await t.tap('warmSkip'); // the tune by ear
      await t.tap('warmGo');
      const line = await t.evalIn(async () => {
        const {cur} = await import('/js/state.js');
        return {pi: cur.pi, ledBeat: 60000 / (cur.bpm * cur.q), dur: cur.ev.map(e => e.d)};
      });
      must('a line in C position: ' + line.pi, line.pi === 0);
      await t.play('line', {ledBeat: line.ledBeat, dur: line.dur, until: '#warm:not([hidden])'});
      must('and it stays there until G major is taught', !(await saved(t)).rpOwn);
      // the set ends with one of two tunes you know
      const closing = () => words(t, '#warm .tell h2');
      must('the one left longest: ' + (await closing()), (await closing()) === short(byId('mary')));
      must('it would start by itself', await shown(t, '#warm .wait'));
      await t.tap('otherTune');
      must('the other one: ' + (await closing()), (await closing()) === short(byId('bellsEven')));
      await t.adv(15000);
      must('it waits, as you are choosing', await shown(t, SEL.warm));
      await t.tap('otherTune');
      must('and back again: ' + (await closing()), (await closing()) === short(byId('mary')));
      await t.tap('otherTune');
      await t.tap('warmGo');
      const plays = await t.evalIn(async () => (await import('/js/state.js')).cur.id);
      must('the one on the page is played: ' + plays, (await running(t)) && plays === 'bellsEven');
      await t.tap('pauseBtn');
      await t.tap('leave');
      await t.tap('homeBtn');
      await lesson(t);
      must(
        'a tune by ear, the first part of the tune, two steps, its other part, the tune whole, and the encore: ' +
          (await signs(t)),
        (await signs(t)) === 7,
      );
      await t.adv(6000, 'the first page');
      must('the first page waits', (await shown(t, SEL.warm)) && !(await running(t)) && (await stepNow(t)) === 'away');
      must(
        'it says that the tune comes first, and what of it: ' + (await page()),
        (await page()).includes('You need it for Hot Cross Buns. First its slow part, then the quick notes.'),
      );
      const lessonTune = byId('buns'),
        led = 60000 / (0.7 * lessonTune.bpm), // the first time, slower than printed
        parts = growing(lessonTune),
        // a part of the tune: the hand plays it, then you at your own pace, then in time with the band. cue: its line over the music
        taught = async (p, cue) => {
          const hand = p.one ? p.ev.filter(e => e.n.some(n => n.lh ?? n.step < 28)).length : p.ev.length;
          await t.adv(1000);
          const strip = await words(t, SEL.taught),
            per = await t.evalIn(async () => {
              const {g} = await import('/js/state.js');
              return Math.round(1000 * (g.teach ? g.teach.per : g.per));
            });
          must(`one speed, and it is ${led}: ${per}`, Math.abs(per - led) < 2);
          must('the hand plays it first: ' + strip, strip.includes('Watch and listen') && strip.includes(p.part));
          must('its line is one cue for the hand: ' + strip, strip.includes(cue));
          await t.play('booking', {dur: lengths(p), max: hand, beat: 1.4 * led, ledBeat: led});
          await t.play('booking', {dur: lengths(p), ledBeat: led, until: SEL.told});
          const story = await words(t, SEL.told);
          must(
            'it went well: a tick, its name and no count: ' + story,
            (await ticked(t)) && story.startsWith(p.part) && !/notes (right|in time)|Nothing to fix/.test(story),
          );
        };
      await t.tap('warmGo');
      await pastShow(t);
      // in the garage the show leads into the first part of the tune, with no page between
      must('the first part comes right after the show', (await stepNow(t)) === 'away' && (await running(t)));
      await taught(parts[0], 'Let one finger up just as the next one goes down.');
      await t.adv(3000);
      must('there is time to see the tick', await shown(t, SEL.warm));
      await t.adv(1500);
      must('and after four seconds it goes on by itself, to what the lesson is about', (await stepNow(t)) === 'show');
      await t.tap('copyNext');
      must('then hear it', (await stepNow(t)) === 'ear');
      for (let i = 0; i < 2; i++) await t.tap('copyNext');
      await run(t, 'eighths', {beat: 900});
      await t.tap('warmGo');
      await t.play('line', {max: 2});
      await t.tap('pauseBtn');
      await t.tap('leave');
      must('it can be left, for the road', (await screen(t)) === 'home' && !(await shown(t, SEL.warm)));
      must('and the road is where it was', (await bigNow(t)) === at('buns'));
      must('the step counts', (await saved(t)).pd[at('buns')][0] === 1);
      await t.tap('big');
      must('with the part and the step that are done: ' + (await signs(t)), (await signs(t)) === 7);
      await t.tap('warmGo');
      await t.play('line');
      await t.tap('warmGo');
      await taught(parts[1], 'Small moves: your finger stays close to the key.');
      must('the tune is next', (await page()).includes('Next, 6 of 7'));
      must(
        'the parts are done',
        (await t.evalIn(() => document.querySelectorAll('#warm .bit.done').length)) === parts.length,
      );
      must('nothing is kept of the parts', !(await saved(t)).fin.buns);
      await t.tap('warmGo');
      await t.play('buns', {dur: lengths(lessonTune), ledBeat: led, every: 40});
      must('and a little faster', (await saved(t)).pace.buns === 0.85);
      must('the new tune will come back', (await saved(t)).back.buns.join() === '2026-01-15,0');
      await passEncore(t);
      const gig = /Done for today\W*Tomorrow: your garage gig\. You are ready for it\./;
      must('the last page names the open gig first: ' + (await page()), gig.test(await page()));
      must('and no tune for tomorrow: ' + (await page()), !/comes back|comes first/.test(await page()));
      await t.tap('warmGo');
      must(
        'the set is learnt, and so the day is done: ' + (await words(t, SEL.career)),
        (await screen(t)) === 'front' && (await words(t, SEL.career)).includes('Done for today'),
      );
      const over = await words(t, SEL.career);
      must('and so does the sign: ' + over, gig.test(over) && over.includes(`${short(byId('buns'))} is the warm-up.`));
      await warmUp(t);
      must('there is always something to rehearse', (await signs(t)) > 1);
      // or a key of your profile: it says why, has its own result, and leads back to the wheel, and from there to the profile
      await t.tap('warmBack');
      await t.tap('profile');
      await t.tap('[data-k=G]');
      await t.tap('[data-practise=G1]');
      must('what it is', (await words(t, SEL.warm)).includes('G major scale'));
      await t.tap('warmGo');
      await t.play('scale1', {beat: 800, max: 80, until: '#res:not([hidden])'});
      must('it ends in a tune', /notes right/.test(await words(t, '#res .grown')));
      must('its result: the key', (await screen(t)) === 'res' && (await shown(t, '#res .grown')));
      await t.tap('play');
      must('back to the wheel, on the same key', await shown(t, '[data-key=G][aria-pressed=true]'));
      await t.tap('homeBtn');
      must('then the profile', (await screen(t)) === 'keys');
      await t.tap('homeBtn');
      must('and the page it was opened from', (await screen(t)) === 'pick');
    },
  },
  // in the studio: a tune under the flute, which starts alone. Then layers of the big piece as steps of a lesson: the hand shows a new bar, two bars in turn go in time at once, and all of it has one speed
  studio: {
    store: J({
      ...FULL,
      ...doneTo(upTo(2)),
      open: 3,
      piece: at('susannaRight'),
      mine: {...doneTo(upTo(2)).mine, tell: 1},
      pd: {...doneTo(upTo(2)).pd, [at('preBar')]: {0: 1, 1: 1, 2: 1, 5: 1, 6: 1}},
    }),
    async run(t) {
      await playStep(t, at('susannaRight'), 1);
      const [flute, first] = await t.evalIn(async () => {
        const {g} = await import('/js/state.js');
        return [g.gh.slice(0, 3).map(h => h.p), g.ev[0].p];
      });
      must(
        `the flute leads in, and you start on beat 0: ${flute}, ${first}`,
        J([flute, first]) === J([[-1, -0.5, 0], 0]),
      );
      await run(t, 'susannaRight', {ledBeat: 60000 / (0.7 * 80)});
      must('the tune is yours', (await saved(t)).mine.susannaRight === 1);
      await t.evalIn(async id => {
        const [{rehearse}, {LESSONS}] = await Promise.all([
          import('/js/play/rehearsal.js'),
          import('/js/content/lessons.js'),
        ]);
        rehearse(LESSONS.find(l => l.id === id));
      }, at('preBar'));
      await t.adv(100, 'two layers to do');
      must('two signs: ' + (await signs(t)), (await signs(t)) === 2);
      const led = 60000 / (0.7 * 56);
      await t.tap('warmGo');
      await t.adv(1000);
      must('the hand plays bar 1', (await words(t, SEL.taught)).includes('Watch and listen'));
      const bar = byId('preBar'),
        turn = byId('preTurn12');
      await t.play('booking', {dur: lengths(bar), max: bar.ev.length, beat: 1.4 * led, ledBeat: led});
      await t.play('booking', {dur: lengths(bar), ledBeat: led, until: SEL.told});
      must('the step is done', (await saved(t)).pd[at('preBar')][3] === 1);
      await t.adv(10200, 'the next one starts by itself');
      must('no hand for bars in turn', (await running(t)) && !(await shown(t, SEL.taught)));
      await t.play('booking', {dur: lengths(turn), ledBeat: led, until: SEL.told});
      const {pd} = await saved(t);
      must(
        'that was the last step',
        LESSONS.find(l => l.id === at('preBar')).parts.every((_, k) => pd[at('preBar')][k]),
      );
      await passEncore(t);
      must('the lesson is learned: ' + (await words(t, SEL.warm)), /Lesson \d+ learned/.test(await words(t, SEL.warm)));
      // Ode to Joy with the rocking left hand, and right after it the same tune with three left hands, of which you pick one
      await t.evalIn(async id => {
        const [{rehearse}, {LESSONS}, {save}] = await Promise.all([
            import('/js/play/rehearsal.js'),
            import('/js/content/lessons.js'),
            import('/js/state.js'),
          ]),
          l = LESSONS.find(l => l.id === id);
        save.pd[id] = {0: 1};
        for (const p of l.parts) delete save.mine[p.id];
        rehearse(l, true);
      }, at('odeRock'));
      await t.adv(100, 'the lesson with the rocking left hand');
      const title = () => words(t, '#warm .tell h2'),
        until = '#warm:not([hidden])';
      for (let i = 0; i < 9 && (await title()) !== 'Ode to Joy'; i++) await t.tap('warmSkip');
      await t.tap('warmGo');
      await run(t, 'odeRock', {ledBeat: 60000 / (0.7 * 80), until});
      must('then you pick a left hand: ' + (await title()), (await title()) === 'Pick a left hand');
      const cards = () =>
          t.evalIn(() => [...document.querySelectorAll('#warm [data-face] b')].map(b => b.textContent.trim()).join()), // the names: the music above them has finger numbers
        picked = () =>
          t.evalIn(() =>
            [...document.querySelectorAll('#warm [data-face][aria-pressed=true]')].map(b => b.dataset.face).join(),
          ),
        sounds = () => t.evalIn(async () => (await import('/js/play/tape.js')).taping()),
        off = () => t.evalIn(() => document.querySelector('#warm .go').disabled);
      must('three cards: ' + (await cards()), (await cards()) === 'Whole chords,Broken chords,Rocking chords');
      must('none is picked, so there is nothing to start', (await picked()) === '' && (await off()));
      await t.adv(11000);
      must('the page waits', await shown(t, SEL.warm));
      for (const size of [
        [UP.width, UP.height],
        [808, 336],
      ]) {
        await t.resize(...size);
        const out = await t.evalIn(() =>
          [...document.querySelectorAll('#warm [data-face]')]
            .filter(b => {
              const c = b.getBoundingClientRect();
              return [...b.querySelectorAll('ellipse, text, b')].some(e => {
                const r = e.getBoundingClientRect();
                return r.width && (r.top < c.top || r.bottom > c.bottom || r.left < c.left || r.right > c.right);
              });
            })
            .map(b => b.dataset.face),
        );
        must(`the music of each card is inside it at ${size}: ${out}`, !out.length);
      }
      await t.tap(SEL.face('odeBlock'));
      must('a tap plays it', await sounds());
      await t.tap(SEL.face('odeBroken'));
      must('and another tap the next one', (await sounds()) && (await picked()) === 'odeBroken' && !(await off()));
      await t.adv(20000, 'four bars of it');
      must('it stops by itself, and the pick stands', !(await sounds()) && (await picked()) === 'odeBroken');
      const was = await saved(t),
        bpm = await t.evalIn(async () => {
          const [{tempo}, {byId}] = await Promise.all([import('/js/play/modes.js'), import('/js/content/pieces.js')]);
          return tempo(byId('odeRock'));
        });
      must('the pick is kept', was.face === 'odeBroken');
      await t.tap('warmGo');
      await run(t, 'odeBroken', {ledBeat: 60000 / bpm, slips: {5: 'wrong'}, until});
      const after = await words(t, SEL.warm),
        now = await saved(t);
      must('its name: ' + after, after.includes('That was Ode to Joy with broken chords.'));
      must('and nothing about slips: ' + after, !/slip|notes|in time/.test(after));
      must('the three are still there', (await cards()).split(',').length === 3 && (await picked()) === 'odeBroken');
      must(
        'nothing else is kept of it',
        J([now.star, now.mine, now.fin, now.last, now.best]) === J([was.star, was.mine, was.fin, was.last, was.best]),
      );
      await t.tap('warmSkip');
      await t.adv(500);
      const next = await t.evalIn(async () => (await import('/js/state.js')).cur.id);
      must('the lesson goes on with Jingle Bells: ' + next, next.startsWith('bellsRock') && (await running(t)));
    },
  },
  // after the four chords of the loop the same chords come in three styles, one after another and each with its word first. Nothing is judged or kept
  'loop-styles': {
    store: J({...FULL, ...doneTo(upTo(5))}),
    async run(t) {
      const l = at('L26a'),
        title = () => words(t, '#warm .tell h2'),
        on = () => t.evalIn(async () => (await import('/js/state.js')).g?.p.id || '');
      await t.evalIn(async id => {
        const [{rehearse}, {LESSONS}, {save, store}] = await Promise.all([
            import('/js/play/rehearsal.js'),
            import('/js/content/lessons.js'),
            import('/js/state.js'),
          ]),
          l = LESSONS.find(l => l.id === id);
        delete save.pd[id];
        for (const p of l.parts) delete save.mine[p.id];
        store();
        rehearse(l, true);
      }, l);
      await t.adv(100, 'the lesson on the loop');
      await t.tap('warmSkip'); // the four chords at your own pace
      must('then the three styles: ' + (await title()), (await title()) === 'One loop, three styles');
      const was = await saved(t);
      await t.tap('warmGo');
      for (const [id, word, next] of [
        ['loopPop', 'Pop', 'loopShuffle'],
        ['loopShuffle', 'Shuffle', 'loopSlow'],
        ['loopSlow', 'Slow song', ''],
      ]) {
        await t.adv(200, word);
        must(`${id} is on: ${await on()}`, (await on()) === id);
        const said = await words(t, '#turn');
        must(`its word first: ${said}`, said.trim() === word);
        // four wrong keys: it goes on to the end all the same
        const slips = {1: 'wrong', 2: 'wrong', 3: 'wrong', 4: 'wrong'};
        await t.play(id, {dur: [2], ledBeat: 60000 / byId(id).bpm, max: byId(id).ev.length, slips});
        for (let i = 0; i < 80 && (await on()) === id; i++) await t.adv(100);
        must(`after it ${next || 'the page'}: ${await on()}`, (await on()) === next);
      }
      const after = await words(t, SEL.warm),
        now = await saved(t);
      must('what it was: ' + after, after.includes('That was one loop in three styles.'));
      must('and nothing about slips: ' + after, !/slip|notes right|in time/.test(after));
      must(
        'nothing is kept of it',
        J([now.pd, now.star, now.mine, now.fin, now.last, now.best]) ===
          J([was.pd, was.star, was.mine, was.fin, was.last, was.best]),
      );
    },
  },
  // the lessons of the studio are learned, and the gig waits for the last layers of the big piece. The new bars are taught, the rest goes in time, and the piece itself comes last. Too slow, that one does not count
  'big-piece': {
    store: J({...FULL, ...doneTo(upTo(3)), open: 3}),
    async run(t) {
      const layers = async () => Object.keys((await saved(t)).layers || {}).length,
        led = 60000 / (0.7 * 56);
      await t.tap('big'); // the place
      must('the piece comes next', (await bigNow(t)) === 'big3');
      await t.tap(SEL.stop('gig3'));
      const line = await words(t, SEL.needed);
      must('the gig waits for it: ' + line, line === 'Learn Prelude in C10 of 14 steps');
      await t.tap('needed');
      must('the way there: four layers', (await signs(t)) === 4);
      await t.tap('warmGo');
      for (const id of ['preChords9', 'preBars9']) {
        await t.adv(1000);
        must('the hand plays ' + id, (await words(t, SEL.taught)).includes('Watch and listen'));
        const p = byId(id);
        await t.play('booking', {dur: lengths(p), max: p.ev.length, beat: 1.4 * led, ledBeat: led});
        await t.play('booking', {dur: lengths(p), ledBeat: led, until: SEL.told});
        await t.adv(10200, 'after ' + id);
      }
      must('no hand for the whole first part', (await running(t)) && !(await shown(t, SEL.taught)));
      await t.play('booking', {dur: lengths(byId('preWhole')), ledBeat: led, until: SEL.told});
      must('three are kept', (await layers()) === 3);
      await t.evalIn(() => import('/js/state.js').then(({save}) => (save.mode.prelude = {bpm: 30})));
      const whole = async bpm => {
        await t.tap('warmGo');
        await run(t, 'prelude', {ledBeat: 60000 / bpm, until: '#warm:not([hidden])'});
        return words(t, SEL.warm);
      };
      const slow = await whole(30);
      must('too slow: ' + slow, /play it with the band, at 39.*One more thing before your record deal/.test(slow));
      must('so it is not kept', (await layers()) === 3);
      await t.tap('warmGo');
      must('back on the road, at the piece', (await bigNow(t)) === 'big3');
      await t.evalIn(() => import('/js/state.js').then(({save}) => delete save.mode.prelude));
      await t.tap(SEL.stop('gig3'));
      await t.tap('needed');
      must('only the piece is left', (await signs(t)) === 1);
      // slower for one run is practice, also at a speed that would count
      await t.evalIn(() => import('/js/state.js').then(({save}) => (save.mode.prelude = {bpm: 56})));
      await t.tap('warmGo');
      await t.adv(500);
      await t.tap('music');
      await t.tap('slow');
      await t.tap('resume');
      await run(t, 'prelude', {ledBeat: 60000 / 48, until: '#warm:not([hidden])'});
      const eased = await words(t, SEL.warm);
      must('practice: ' + eased, eased.includes('That was slow practice. To learn it') && (await layers()) === 3);
      await t.tap('warmGo');
      await t.evalIn(() => import('/js/state.js').then(({save}) => delete save.mode.prelude));
      await t.tap(SEL.stop('gig3'));
      await t.tap('needed');
      const good = await whole(0.7 * 56);
      must('all of it: ' + good, /That was all of Prelude in C.*ready for your record deal/.test(good));
      await t.tap('warmGo');
      must('the gig is open', (await bigNow(t)) === 'gig3');
      await t.tap(SEL.stop('big3'));
      must('and the piece can be played again', (await signs(t)) === 1);
    },
  },
  // a layer in a lesson is not played yet: the stop of the big piece leads to that lesson, and to what is left of it
  'big-piece-early': {
    store: J({
      ...FULL,
      ...doneTo(upTo(3)),
      open: 3,
      pd: {...doneTo(upTo(3)).pd, [at('preTurn34')]: {0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1}},
    }),
    async run(t) {
      await t.tap('big'); // the place
      must('the lesson comes next', (await bigNow(t)) === at('preTurn34'));
      await t.tap(SEL.stop('big3'));
      const page = await words(t, SEL.warm);
      must('that lesson: ' + page, page.includes('Sixteenth notes') && page.includes('bars 3 and 4 in turn'));
      must('what is left of it', (await signs(t)) === 1);
      await t.tap('warmBack');
      must('and back on the road', (await bigNow(t)) === at('preTurn34'));
    },
  },
  // the tune of a lesson has two tries in a sitting, and then it comes first another day. Played and learned are two marks on the road
  'two-tries': {
    size: {width: 932, height: 430}, // on a lower page the words are fewer, see fit() in js/play/rehearsal.js
    front: true,
    store: J({...NEW, pd: doneTo(4).pd, mine: {...doneTo(2).mine, lavender: 1}}), // with two for the encore
    async run(t) {
      const page = () => words(t, '#warm .tell'),
        slips = (...at) => Object.fromEntries(at.map(i => [i, 'wrong'])),
        says = async (...what) => {
          const all = await page();
          for (const x of what) must(`"${x}" in: ${all}`, all.includes(x));
        },
        slow = {ledBeat: 60000 / 56, until: '#warm:not([hidden])'}; // a new tune is slower than printed
      await t.road();
      await t.tap('big');
      const label = id => t.evalIn(s => document.querySelector(s).getAttribute('aria-label'), SEL.stop(id));
      must('played: ' + (await label('L4')), (await label('L4')) === 'Eighth notes, played');
      await t.tap('big');
      must('a tune by ear, then only the tune is left, and the encore', (await signs(t)) === 3);
      await passTurn(t);
      await t.tap('recap');
      const strip = await words(t, SEL.taught);
      must(
        'its parts first: ' + strip,
        strip.includes('Watch and listen') && strip.includes(sections(byId('odeEven'))[0].part),
      );
      const left = await t.evalIn(async () => (await import('/js/play/part.js')).now.parts.length);
      must('and then the tune and the encore: ' + left, left === 3 + growing(byId('odeEven')).length);
      await t.tap('pauseBtn');
      await t.tap('leave');
      await t.road();
      await t.tap('big');
      await t.tap('big');
      must('or straight to the tune', await shown(t, SEL.recap));
      await t.tap('warmGo');
      // the band does not go on without you: a bar with no key, and it waits, with nothing held against you
      const asleep = () => t.evalIn(async () => (await import('/js/state.js')).paused);
      for (let i = 0; i < 20 && !(await asleep()); i++) await t.adv(1000);
      const lost = await t.evalIn(async () => {
        const {g} = await import('/js/state.js');
        return [g.i, g.skips, g.bad.size].join();
      });
      must('nobody plays, so it waits: ' + lost, (await asleep()) && lost === '0,0,0');
      await t.press(60);
      must('a key, and it counts in again', !(await asleep()) && (await running(t)));
      await t.play('odeEven', {...slow, slips: slips(2, 8, 11, 16, 19, 26)});
      await says('22 of 28 notes right. 24 makes it yours.', 'Bar 3: the C is finger 1.', 'We play bars 2 to 6 slowly');
      await t.adv(15000);
      must('there is something to fix, so it waits', await shown(t, SEL.warm));
      await t.press(96);
      const at = () => t.evalIn(async () => (await import('/js/state.js')).g?.bars);
      must('the worst bars, slowly: ' + (await at()), (await at()).includes(2) && (await at()).length < 6);
      await t.play('odeEven', {beat: 900, until: 'body.led'});
      must(
        'then with the band, but slower',
        (await at()) && (await words(t, '#turn')).includes('Slower, with the band'),
      );
      await t.play('odeEven', {ledBeat: slow.ledBeat / 0.8, until: 'body:not(.fix)'});
      must('then the whole tune', !(await at()));
      await t.play('odeEven', {...slow, slips: slips(2, 8, 11, 19, 26)});
      await says('23 of 28 right. Closer. That is enough for today.');
      // over the encore stands also how to practise the tune that was missed, so the other tune gives way
      const row = await t.evalIn(() => {
        const buttons = [...document.querySelectorAll('#warm .acts button')].filter(b => b.offsetWidth),
          lines = [...document.querySelectorAll('#warm .tell > div:first-child > *')].map(e => {
            const r = document.createRange();
            r.selectNodeContents(e);
            return r.getBoundingClientRect();
          });
        return {
          names: buttons.map(b => b.dataset.w).join(),
          over: buttons.filter(b => {
            const r = b.getBoundingClientRect();
            return lines.some(
              l => r.left < l.right && r.right > l.left && r.top < l.bottom - 1 && r.bottom > l.top + 1,
            );
          }).length,
        };
      });
      must('no button runs into the words: ' + J(row), row.names === 'go,again,skip,slower' && !row.over);
      await passEncore(t);
      await says(
        'Tomorrow Ode to Joy comes back.',
        'Another try', // lesson 4 was played too, and only its tune is missing
        'Lesson 3 played',
      );
      await t.tap('warmGo');
      await t.road();
      await t.tap('big');
      must('the next lesson comes first today', (await bigNow(t)) === 'L4' && !(await saved(t)).mine.odeEven);
      // the day after, with the tunes of both lessons due: one of them is missed and comes back, and the other lesson comes after it
      await t.evalIn(async () => {
        const {save, store} = await import('/js/state.js');
        save.back.odeEven[0] = save.last.odeEven = '2026-01-14';
        save.back.buns = ['2026-01-14', 0];
        save.day[0] = '2026-01-14'; // and the day that was done was yesterday
        store();
      });
      await t.reload();
      const sign = await words(t, SEL.career);
      must(
        'the sign names both, in their order: ' + sign,
        /First Ode to Joy again, then lesson 4: Eighth notes\. About \d+ minutes\./.test(sign),
      );
      await t.enter('career');
      const day = (await saved(t)).day[1].map(as => as.slice(0, 3).join());
      must(
        'and the day has them: ' + J(day),
        day[0] === 'back,odeEven,missed' &&
          day.at(-2).startsWith('step,L4,') &&
          day.at(-1).startsWith('encore,') &&
          !day.some(x => x.startsWith('step,L3,')),
      );
      await t.tap('warmBack');
      await warmUp(t);
      await says('Ode to Joy', 'It is not yours yet. Play 24 of its 28 notes right, and in time with the band.');
      await t.tap('warmGo');
      await t.play('odeEven', {...slow, slips: slips(2, 8, 11, 19)});
      await says('Ode to Joy: 24 of 28. Now it is yours.', 'You can read five notes and play them in time.');
      must('it is kept', (await saved(t)).mine.odeEven === 1);
      await t.tap('warmBack');
      await t.tap('homeBtn');
      await t.road();
      await t.tap('big');
      must('learned: ' + (await label('L3')), (await label('L3')) === 'Five keys, learned');
    },
  },
  // the lesson about long notes: its tune is not yours when every key came up at once. Another tune is judged as ever
  'let-go': {
    front: true,
    store: J({...NEW, pd: doneTo(2).pd, mine: doneTo(1).mine}),
    async run(t) {
      const page = () => words(t, '#warm .tell'),
        // the tune of lesson n, the only thing of it that is left
        tune = async (n, id, dur) => {
          await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J({...NEW, pd: doneTo(n).pd, mine: doneTo(n - 1).mine})]); // prettier-ignore
          await t.reload();
          await t.road();
          await t.tap('big');
          await t.tap('big');
          await passTurn(t);
          await t.tap('warmGo');
          await t.play(id, {dur, ledBeat: gigBeat(id), until: SEL.told});
          return page();
        },
        brief = [0.12]; // beats: every key comes up after about an eighth of a second
      const short = await tune(2, 'mary', brief);
      for (const x of [
        'Mary Had a Little Lamb: 0 of 4 long notes held. 3 makes it yours.',
        'Every note was right. The long ones stopped early: hold them while you count 1, 2.',
        'We play bars 1 to 4 slowly, then the tune once more.',
      ])
        must(`"${x}" in: ${short}`, short.includes(x));
      const {mine, through} = await saved(t);
      must('played through, and not yours: ' + J([mine, through]), !mine.mary && through.mary === 2);
      const held = await tune(2, 'mary', lengths(byId('mary')));
      must('held, and it is yours: ' + held, held.includes('Now it is yours.') && (await saved(t)).mine.mary === 1);
      const other = await tune(4, 'buns', brief);
      must('only that lesson asks: ' + other, other.includes('Now it is yours.') && (await saved(t)).mine.buns === 1);
    },
  },
  // right notes, but well out of time, do not make a tune yours, and the page says that timing is what to fix. A little uneven, but with the band, is good enough
  'out-of-time': {
    front: true,
    store: J({...NEW, pd: doneTo(3).pd, mine: doneTo(2).mine}),
    async run(t) {
      const page = () => words(t, '#warm .tell'),
        slow = {ledBeat: 60000 / 56, until: '#warm:not([hidden])'},
        late = by => Object.fromEntries(byId('odeEven').ev.flatMap((_, i) => (i % 2 ? [[i, 'late:' + by]] : [])));
      await t.road();
      await t.tap('big');
      await t.tap('big');
      await passTurn(t);
      await t.tap('warmGo');
      await t.play('odeEven', {...slow, slips: late(380)});
      const how = await page();
      must('what is missing: ' + how, /\d+ of 28 notes in time\. 23 makes it yours/.test(how));
      must('and what to do: ' + how, /Every note was right\. The notes came late, most of all in bar \d/.test(how));
      must('the bars out of time, slowly: ' + how, /We play bars? .* slowly/.test(how));
      must('not yours', !(await saved(t)).mine.odeEven);
      await t.adv(1000);
      await t.press(96);
      await t.play('odeEven', {beat: 900, until: 'body.led'});
      await t.play('odeEven', {ledBeat: slow.ledBeat / 0.8, until: 'body:not(.fix)'});
      await t.play('odeEven', {...slow, slips: late(160)});
      must(
        'a little late is with the band: ' + (await page()),
        /Ode to Joy: \d+ of 28\. Now it is yours\./.test(await page()),
      );
      must('yours', (await saved(t)).mine.odeEven === 1);
      // a part with the right notes and no beat comes once more, with larger dots and a click on every beat, and then the page goes on. Every second note late would be half of them in time, so here it is five of eight
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J({...NEW, ...doneTo(2)})]);
      await t.reload();
      await lesson(t);
      await t.tap('warmGo');
      for (let i = 0; i < 6 && (await stepNow(t)) !== 'away'; i++) await t.tap('copyNext');
      const [part] = growing(byId('odeEven')),
        n = part.ev.length,
        led = 60000 / (0.7 * byId('odeEven').bpm),
        off = Object.fromEntries(part.ev.flatMap((_, i) => (i % 3 ? [[i, 'late:380']] : []))),
        helped = () =>
          t.evalIn(async () => [
            !!(await import('/js/state.js')).g?.beat,
            document.querySelector('#score').classList.contains('beat'),
          ]),
        go = async () => {
          await t.adv(1000);
          await t.play('part', {dur: lengths(part), max: n, beat: 1.4 * led, ledBeat: led});
          const help = J(await helped());
          await t.play('part', {dur: lengths(part), ledBeat: led, slips: off, until: SEL.told});
          return [await words(t, SEL.told), help];
        },
        more = () => shown(t, '#warm .go[aria-label="Once more"]'),
        [first, without] = await go();
      must('the part was out of time: ' + first, first.includes(`${part.part}: 3 of ${n} notes in time`));
      must('the notes were right: ' + first, first.includes('Every note was right.'));
      must(
        'one thing to do: ' + first,
        first.includes('Most notes came after the beat. Play with the click, not after it.'),
      );
      must('the first go has no help: ' + without, without === '[false,false]');
      must('it comes once more', await more());
      await t.tap('warmGo');
      const again = await t.evalIn(async () => (await import('/js/state.js')).g?.p.part);
      must('the same part: ' + again, again === part.part);
      const [second, help] = await go();
      must('with larger dots and the click: ' + help, help === '[true,true]');
      must('still out of time: ' + second, second.includes(`3 of ${n} notes in time`));
      must('but that was enough', !(await more()));
      await t.tap('warmGo');
      const next = await t.evalIn(async () => (await import('/js/state.js')).g?.p.part);
      must('and the page goes on: ' + next, next !== part.part);
    },
  },
  // One early, one late is out of time at any speed. A piano without wires is late by the same bit on every note: that is not the player, and the band waits for it, from the first note of the next run on.
  'late-piano': {
    front: true,
    store: J({...NEW, pd: doneTo(3).pd, mine: doneTo(2).mine}),
    async run(t) {
      const page = () => words(t, '#warm .tell'),
        n = byId('odeEven').ev.length,
        slow = {ledBeat: 60000 / 56, until: '#warm:not([hidden])'},
        all = kind => Object.fromEntries(Array.from({length: n}, (_, i) => [i, kind(i)]));
      await t.road();
      await t.tap('big');
      await t.tap('big');
      await passTurn(t);
      await t.tap('warmGo');
      await t.play('odeEven', {...slow, slips: all(i => (i % 2 ? 'late:200' : 'early:200'))});
      const how = await page();
      must('early and late by turns is not in time: ' + how, /\d+ of 28 notes in time\. 23 makes it yours/.test(how));
      must('and it is said: ' + how, how.includes('The notes came early and late'));
      must('not yours', !(await saved(t)).mine.odeEven);
      must('it says nothing about the piano', !(await saved(t)).lag);
      await t.adv(1000);
      await t.press(96);
      await t.play('odeEven', {beat: 900, until: 'body.led'});
      await t.play('odeEven', {ledBeat: slow.ledBeat / 0.8, until: 'body:not(.fix)'});
      await t.play('odeEven', {...slow, slips: all(() => 'late:180')}); // the speaker is 30 ms late, so these are 150
      const then = await page(),
        {mine, lag} = await saved(t);
      must('always as late is in time: ' + then, then.includes('28 of 28') && mine.odeEven === 1);
      must('and it is said: ' + then, then.includes(LATE));
      must('with the button for the check', await shown(t, SEL.warmDelay));
      must('kept for the next run: ' + JSON.stringify(lag), Object.values(lag)[0] > 0.1);
      // the check behind the menu of sounds
      const said = () => words(t, '#late p'),
        kept = async () => {
          const {lag, tapped} = await saved(t);
          return J([lag.midi, tapped?.midi]);
        };
      await t.reload();
      await t.tap('bell');
      await t.tap('byMic');
      must('no check by microphone', !(await shown(t, SEL.delay)));
      await t.tap('byKeys');
      await t.tap('delay');
      await tapAlong(t, Array(8).fill(150));
      must('the check says it: ' + (await said()), (await said()).includes('about 150 ms late'));
      must('a dot for each tap', (await t.all('#late .dots .on', 'x')).length === 8);
      must('and keeps it: ' + (await kept()), (await kept()) === J([0.15, 0.15]));
      await t.tap('delayClose');
      await t.tap('bell');
      await t.tap('delay');
      await tapAlong(t, [-300, 300, -150, 200, 0, -250, 100, 330]);
      must('taps at random do not count: ' + (await said()), (await said()).startsWith('That was uneven'));
      must('and change nothing: ' + (await kept()), (await kept()) === J([0.15, 0.15]));
      await t.tap('delayAgain');
      await tapAlong(t, Array(8).fill(10));
      must('a piano on time: ' + (await said()), (await said()) === 'Your piano is on time.');
      must('is kept too: ' + (await kept()), (await kept()) === J([0.01, 0.01]));
      await t.tap('delayClose');
      must('closed', !(await shown(t, '#late')));
    },
  },
  // Later than a small delay explains, and it was never measured: that may be the player, so it is out of time, and the page says what to do. Once the check has found it, the same run is in time.
  'late-unmeasured': {
    front: true,
    // an old save, in which the game had allowed it by itself
    store: J({...NEW, lag: {midi: 0.25}, flag: {lag: 1}, pd: doneTo(3).pd, mine: doneTo(2).mine}),
    async run(t) {
      const page = () => words(t, '#warm .tell'),
        // the speaker is 30 ms late, so these are 280
        always = Object.fromEntries(byId('odeEven').ev.map((_, i) => [i, 'late:310'])),
        slow = {ledBeat: 60000 / 56, until: '#warm:not([hidden])', slips: always};
      await t.road();
      await t.tap('big');
      await t.tap('big');
      await passTurn(t);
      await t.tap('warmGo');
      await t.play('odeEven', slow);
      const how = await page();
      must('280 late is not in time: ' + how, /\d+ of 28 notes in time\. 23 makes it yours/.test(how));
      must('what to do: ' + how, how.includes(LATE));
      must('not yours', !(await saved(t)).mine.odeEven);
      must('the old number does not stay', (await saved(t)).lag.midi <= 0.12);
      const cut = await t.evalIn(() => {
        const line = document.querySelector('#warm .tell .line span'),
          box = line.closest('.tell > div');
        return [line.scrollHeight - line.clientHeight, box.scrollHeight - box.clientHeight];
      });
      must('said to its end: ' + cut, Math.max(...cut) <= 1);
      must('a button for the check', await shown(t, SEL.warmDelay));
      await t.tap('warmDelay');
      await tapAlong(t, Array(8).fill(280));
      const {tapped} = await saved(t);
      must('kept, but no more than the most: ' + J(tapped), tapped.midi === 0.25);
      await t.tap('delayClose');
      must('back on the same page', !(await shown(t, '#late')) && (await page()) === how);
      await t.adv(1000);
      await t.press(96);
      await t.play('odeEven', {beat: 900, until: 'body.led'});
      await t.play('odeEven', {ledBeat: slow.ledBeat / 0.8, until: 'body:not(.fix)', slips: always});
      await t.play('odeEven', slow);
      const then = await page();
      must('measured, it is in time: ' + then, then.includes('28 of 28') && (await saved(t)).mine.odeEven === 1);
      must('and nothing is said: ' + then, !then.includes('after the beat') && !(await shown(t, SEL.warmDelay)));
    },
  },
  // The same on the result of a tune: what to do about it clear of the stars, and the button, which leads back to the same page. A piano that was on time in the check is not to blame any more.
  'late-result': {
    store: J(FULL),
    async run(t) {
      // the speaker is 30 ms late, so these are 150
      const late = {ledBeat: 1224, slips: Object.fromEntries(byId('L3b').ev.map((_, i) => [i, 'late:180']))},
        said = () => words(t, '#res .review');
      await choose(t, 'L3b');
      await t.tap('play');
      await t.play('L3b', late);
      must('what to do: ' + (await said()), (await said()).includes('check its delay. If not, play with the drum'));
      for (const size of [[808, 336], ...LOW, [390, 720]]) {
        await t.resize(...size);
        const free = await t.evalIn(() => {
          const box = s => document.querySelector(s).getBoundingClientRect();
          return box('#res .won > .star').top - box('#res .review').bottom;
        });
        must(`the stars are under the words at ${size}: ${free}`, free >= 0);
      }
      await t.tap('resDelay');
      await tapAlong(t, Array(8).fill(10));
      await t.tap('delayClose');
      must('back on the result', !(await shown(t, '#late')) && (await shown(t, '#res .review')));
      await choose(t, 'L3b');
      await t.tap('play');
      await t.play('L3b', late);
      must(
        'now it is the player: ' + (await said()),
        (await said()).includes('beat. Play with the drum, not after it.'),
      );
      must('and no button', !(await shown(t, SEL.resDelay)));
    },
  },
  // On time at the start and 250 milliseconds behind at the end: that is the player, and not the piano.
  'slowing-down': {
    front: true,
    store: J({...NEW, pd: doneTo(3).pd, mine: doneTo(2).mine}),
    async run(t) {
      const n = byId('odeEven').ev.length,
        sagging = Object.fromEntries(Array.from({length: n}, (_, i) => [i, 'late:' + Math.round((250 * i) / (n - 1))]));
      await t.road();
      await t.tap('big');
      await t.tap('big');
      await passTurn(t);
      await t.tap('warmGo');
      await t.play('odeEven', {ledBeat: 60000 / 56, until: '#warm:not([hidden])', slips: sagging});
      const sag = await words(t, '#warm .tell');
      must('slower and slower is not in time: ' + sag, sag.includes('You slowed down through the tune'));
      must(
        'nor the piano: ' + sag,
        !sag.includes('wireless') && !sag.includes('check its delay') && !(await saved(t)).lag,
      );
      must('still not yours', !(await saved(t)).mine.odeEven);
    },
  },
  // the lock of a gig: it leads to the lesson that is missing, and then the gig is open
  lock: {
    front: true,
    store: J({
      ...FULL,
      ...doneTo(upTo(1)),
      open: 1,
      coins: 20,
      pd: {...doneTo(upTo(1)).pd, [at('longAgo')]: {0: 1, 1: 1, 2: 1}},
      mine: {...doneTo(upTo(1)).mine, longAgo: undefined},
      book: {offer: [{id: 'bk1', place: 'books'}], played: []},
    }),
    async run(t) {
      const lit = () => t.evalIn(() => document.querySelectorAll('.stop.big .ring .on').length);
      await t.road();
      await t.tap('big');
      must('three of four steps: ' + (await lit()), (await bigNow(t)) === at('longAgo') && (await lit()) === 3);
      await t.tap(SEL.stop('gig1'));
      must(
        'the list says why',
        (await t.evalIn(() => document.querySelector('#needs').innerText)).includes('Chords and tune'),
      );
      await t.tap('needed');
      must('its first line leads to the lesson', (await words(t, SEL.warm)).includes('Chords and tune'));
      await t.tap('warmBack');
      const change = async (f, id) => {
        await t.evalIn(f, id);
        await t.reload();
        await t.road();
        await t.tap('big');
      };
      await change(async id => {
        const {save, store} = await import('/js/state.js');
        save.pd[id][3] = 1;
        store();
      }, at('longAgo'));
      must('played is not learned', (await bigNow(t)) === at('longAgo'));
      await t.tap(SEL.stop('gig1'));
      const need = await t.evalIn(() => document.querySelector('#needs').innerText);
      const N = byId('longAgo').ev.length;
      must(
        'it says what the tune still takes, and no more: ' + need,
        need.includes(`needs ${Math.ceil(0.85 * N - 1e-9)} of ${N} notes`) && !need.includes(', in time'),
      );
      await t.tap('#needs .round');
      // on a keyboard the notes alone make it played through, and that opens the gig as learned does
      await change(async () => {
        const {save, store} = await import('/js/state.js');
        save.through = {longAgo: 2};
        store();
      });
      must('played through: the road, and no lock', (await bigNow(t)) === 'gig1');
      const mark = await t.evalIn(s => document.querySelector(s).getAttribute('aria-label'), SEL.stop(at('longAgo')));
      must('its star says so: ' + mark, /played through/.test(mark));
      await change(async () => {
        const {save, store} = await import('/js/state.js');
        save.mine.longAgo = 1;
        store();
      });
      must('learned: the road, and no lock', (await bigNow(t)) === 'gig1');
      await t.tap('big');
      must('the gig', await shown(t, SEL.playSet));
    },
  },
  // every note right, but uneven and the long ones let go: under two stars there is still a bit to fix
  bookingUneven: {
    store: J({
      ...FULL,
      piece: at('L7b'),
      open: 2,
      book: {offer: [{id: 'bk1', place: 'party'}], played: []},
      ...doneTo(upTo(1) + 2),
    }),
    async run(t) {
      const p = byId('bk1');
      await t.evalIn(async () => (await import('/js/screens/bookings.js')).openBookings());
      await t.tap(SEL.gig(0));
      await t.tap('warmSkip');
      const slips = Object.fromEntries(
        p.ev.map((e, i) => [
          i,
          [1, 4].includes(Math.floor(e.p / p.bar)) || e.d < 0.75 ? '' : e.d / p.q >= 1.5 ? 'short' : 'late:450',
        ]),
      );
      slips[46] = 'late:800'; // beyond the window, in a bar without a long note
      await t.play('booking', {ledBeat: 60000 / p.bpm, dur: lengths(p), slips});
      await t.adv(1500, 'uneven');
      const {stars} = await resultOf(t);
      must('under two stars: ' + stars, stars < 2);
      must('it can be fixed', await shown(t, '#missed'));
      const said = await words(t, '#res');
      must('the same words as after a tune: ' + said, /44 of 66 notes in time\s*Every note was right\./.test(said));
      const bars = J((await saved(t)).mode.bk1.slips);
      must('the bars let go or late: ' + bars, bars === '[0,2,3,5,6,7,8,9,10,11]');
      await t.tap('#missed');
      await t.play('booking', {beat: 1100, until: '#warm:not([hidden])'});
      must('then the full song again', (await words(t, SEL.warm)).includes('Full song'));
      await t.tap('warmGo');
      await t.plug(false);
      await t.plug(true);
      must('Play is there when the piano is back', await shown(t, '#play'));
    },
  },
  // a booking from the list: one take with the job of the mall, paid, gone from the list, and the money buys something that the band then wears
  booking: {
    store: J({
      ...FULL,
      piece: at('L7b'),
      open: 2,
      coins: 130,
      book: {offer: [{id: 'bk1', place: 'mall'}], played: []},
      ...doneTo(upTo(1) + 2),
    }),
    async run(t) {
      const p = byId('bk1'),
        {piece} = await saved(t),
        well = {ledBeat: 60000 / p.bpm, dur: lengths(p)},
        second = bar => p.ev.findIndex(e => barNo(p, e.p) === bar) + 2, // up to the second note of a bar
        playing = () => t.evalIn(() => +document.getElementById('stage').dataset.n);
      await t.evalIn(async () => (await import('/js/screens/bookings.js')).openBookings());
      const list = () => t.all('.offer:not(.closed)', 'gig');
      must('three gigs on the list', (await list()).length === 3);
      must('what the first can pay', (await words(t, SEL.gig(0))).includes('up to 35'));
      must('what the mall asks', (await words(t, SEL.gig(0))).includes('The band drops out for two bars.'));
      await t.tap(SEL.gig(0));
      must('the song in three parts, then all of it', (await t.all('#warm [data-p]', 'p')).length === 4);
      await t.tap('warmSkip');
      await t.play('booking', {...well, max: 6});
      await t.tap('music');
      await t.tap('leave');
      must('left early: back on the list, not paid', (await saved(t)).coins === 130 && (await list()).length === 3);
      // nobody plays: no coins, and it says why
      await t.tap(SEL.gig(0));
      await t.tap('warmSkip');
      await t.adv(((p.ev.at(-1).p + p.ev.at(-1).d + p.bar) * 60000) / p.bpm + 9000, 'silence');
      must('it says that nothing was heard', (await words(t, '#res')).includes('No notes heard.Check your piano.'));
      const quiet = await saved(t);
      must(
        'silence pays nothing, and it stays on the list',
        quiet.coins === 130 && quiet.book.offer.some(o => o.id === 'bk1') && !quiet.book.played.length,
      );
      // a third of the notes: a quarter of the pay, the bars to fix, and then the full song again
      await t.tap('again');
      await t.play('booking', {
        ...well,
        slips: Object.fromEntries(p.ev.flatMap((_, i) => (i % 3 ? [[i, 'miss']] : []))),
      });
      await t.adv(1500, 'poor');
      must('the job was missed, and nothing is said', !(await words(t, '#res')).includes('Nobody noticed'));
      must('a third right pays a quarter', (await saved(t)).coins === 135);
      must('it can be fixed', await shown(t, '#missed'));
      await t.tap('#missed');
      await t.play('booking', {beat: 1100, until: '#warm:not([hidden])'});
      const full = await words(t, SEL.warm);
      must('then the full song again: ' + full, full.includes('Full song') && full.includes('Each star adds 5 coins.'));
      await t.tap('warmGo');
      // twelve bars, so the band is away in the seventh and the eighth
      await t.play('booking', {...well, max: second(5)});
      const all = await playing();
      await t.play('booking', {...well, max: second(6) - second(5)});
      const away = await playing();
      await t.play('booking', {...well, max: second(8) - second(6)});
      const back = await playing();
      must(`the band is away for two bars: ${all}, ${away}, ${back}`, all > 0 && away === 0 && back === all);
      await t.play('booking', well);
      await t.adv(1500, 'paid');
      must('a guest says so', (await words(t, '#res')).includes('Nobody noticed they were gone.'));
      const after = await saved(t);
      must('played well it pays the fee, three tips and one for the job', after.coins === 170);
      must('it is not on the list again', after.book.played.join() === 'bk1');
      await t.tap('again');
      await t.play('booking', well);
      await t.adv(1500, 'the same again');
      must('the same again pays nothing more', (await saved(t)).coins === 170);
      await t.tap('play');
      must('next goes to the list, full again', (await list()).length === 3);
      must('without the tune just played', !(await saved(t)).book.offer.some(o => o.id === 'bk1'));
      // the coins buy clothes: they open a booking that asks for them, and every booking pays more
      await t.tap('.offer.closed');
      must('a closed one leads to what it needs', await shown(t, SEL.thing('lights')));
      await t.tap(SEL.shelf(1));
      await t.tap(SEL.thing('tails'));
      must('the coat of the dream can be tried on', await shown(t, '.see [href*="you-gala-torso"]'));
      must('but not bought', !(await shown(t, SEL.buy)) && (await words(t, '.perk')).includes('concert hall gig'));
      await t.tap(SEL.thing('sun'));
      await t.tap('buy');
      const mine = await saved(t);
      must('bought and in use', mine.coins === 20 && mine.own.join() === 'sun' && mine.look.clothes === 'sun');
      must('the band wears it', await shown(t, '.see [href$="-sun.webp"]'));
      await t.tap('.sell .main');
      const now = (await saved(t)).book.offer.map(o => o.id);
      must('it opened a booking: ' + now, now.includes('bk5'));
      const pay = await t.evalIn(async () => (await import('/js/play/bookings.js')).fee('bk5'));
      must('that pays a fifth more: ' + pay, pay === 48);
      must('your own lesson is still yours', mine.piece === piece);
      // a sound for the band: you hear it, buy it, and the next booking has it
      await t.evalIn(async () => {
        const {save} = await import('/js/state.js');
        save.coins = 220;
        save.book.offer = [{id: 'bk1', place: 'mall'}];
      });
      // how often the snare and the brush sounded while f() went on
      const drums = async f => {
        const before = await t.evalIn(() => robot.made().length);
        await f();
        return t.evalIn(n => {
          const now = robot.made().slice(n);
          return [2500, 3600].map(x => now.filter(s => s.f === x).length);
        }, before);
      };
      await t.tap('#card [data-shop]');
      await t.tap(SEL.shelf(3));
      const tried = await drums(async () => {
        await t.tap(SEL.thing('brushes'));
        await t.adv(9000, 'two bars with brushes');
      });
      must('two bars with brushes: ' + tried, !tried[0] && tried[1] === 4);
      must('and what you hear', (await words(t, '.perk')) === 'The drummer plays softly, with brushes.');
      const low = await t.evalIn(() => {
        const [cards, line, buy] = ['.shelf', '.perk', '[data-buy]'].map(s =>
          document.querySelector(s).getBoundingClientRect(),
        );
        return cards.bottom <= line.top && line.bottom <= buy.top && buy.bottom <= innerHeight;
      });
      must('on a low screen the button is in sight, under the words', low);
      must('trying it on keeps nothing', !(await saved(t)).look.sound);
      await t.tap('buy');
      const kept = await saved(t);
      must('the brushes are yours and in use', kept.coins === 20 && J(kept.look.sound) === '["brushes"]');
      await t.tap('.sell .main');
      await t.tap(SEL.gig(0));
      await t.tap('warmSkip');
      const played = await drums(() => t.play('booking', {...well, max: second(3)}));
      must('the next booking has brushes: ' + played, !played[0] && played[1] > 0);
      must('with them in use', J((await saved(t)).look.sound) === '["brushes"]');
      await t.tap('music');
      await t.tap('leave');
    },
  },
  // the dearest clothes and nothing else: the booking that asks for the cheapest ones is open, and the shop says what a better thing opens
  bookingBetter: {
    store: J({
      ...FULL,
      piece: at('L7b'),
      open: 2,
      coins: 130,
      own: ['show'],
      look: {clothes: 'show'},
      book: {offer: [], played: [], known: ['bk1', 'bk2', 'bk3', 'bk4', 'bk6']},
      ...doneTo(upTo(1) + 2),
    }),
    async run(t) {
      await t.evalIn(async () => (await import('/js/screens/bookings.js')).openBookings());
      const now = (await saved(t)).book.offer.map(o => o.id);
      must('the show costumes opened Daisy Bell: ' + now, now.includes('bk5'));
      const card = await words(t, '.offer.closed');
      must('the closed one takes better things too: ' + card, card.includes('Needs coloured lights or better'));
      await t.tap('.offer.closed');
      await t.tap(SEL.thing('star'));
      const star = await words(t, '.perk');
      must(
        'a dearer thing says what it opens: ' + star,
        star.startsWith('Opens Down by the Riverside') && star.includes('40% more'),
      );
      await t.tap(SEL.shelf(1));
      await t.tap(SEL.thing('sun'));
      const sun = await words(t, '.perk');
      must('a cheaper one opens nothing new: ' + sun, sun.includes('20% more') && !sun.includes('Opens'));
    },
  },
  // the lesson before a booking: each part of the song at your own pace, then in time, then the whole song for the money
  songparts: {
    store: J({
      ...FULL,
      piece: '?',
      open: 2,
      book: {offer: [{id: 'bk2', place: 'party'}], played: []},
      ...doneTo(upTo(1) + 2),
    }),
    async run(t) {
      const p = byId('bk2'),
        parts = sections(p),
        beat = 60000 / p.bpm,
        slow = {beat: 1.6 * beat, ledBeat: beat, until: SEL.told},
        before = await saved(t),
        done = () => t.evalIn(() => document.querySelectorAll('#warm .done').length),
        state = () =>
          t.evalIn(async () => {
            const {g, cur} = await import('/js/state.js');
            return {led: g?.lead, sec: !!g?.sec, name: cur.part, notes: g?.ev.length, rate: g?.rate};
          });
      await t.evalIn(async () => (await import('/js/screens/bookings.js')).openBookings());
      await t.tap(SEL.gig(0));
      await t.tap('warmGo');
      await t.adv(1000, 'the verse');
      must('it is shown first', (await words(t, SEL.taught)).includes('Watch and listen'));
      must('with your keys off', !(await keySounds(t, 60)));
      await t.tap('taughtMore');
      // the first note starts it, and counts
      await t.press(parts[0].ev[0].n[0].m);
      await t.adv(300);
      const first = await state();
      must('the verse, at your own pace: ' + J(first), first.name === 'Verse' && first.sec && !first.led);
      // left in the middle it leads back to the list, and nothing is kept
      await t.adv(2000);
      await t.tap('music');
      await t.tap('leave');
      must('back on the list', await shown(t, SEL.gig(0)));
      await t.tap(SEL.gig(0));
      await t.tap('warmGo');
      await t.play('booking', {...slow, dur: lengths(parts[0]), max: parts[0].ev.length});
      await t.adv(300);
      const then = await state();
      must('then slowly in time: ' + J(then), then.name === 'Verse' && !then.sec && then.led && then.rate === 0.6);
      await t.play('booking', {...slow, dur: lengths(parts[0]), max: parts[0].ev.length});
      await t.adv(4000);
      const real = await state();
      must('played well, the real speed is next: ' + J(real), real.led && real.rate === 1);
      await t.play('booking', {...slow, dur: lengths(parts[0])});
      await t.adv(10200, 'the next part shows itself');
      // poor playing goes round once more, and never longer than that
      const wrong = Object.fromEntries(Array.from({length: 100}, (_, i) => [i, 'wrong']));
      const n = parts[1].ev.length;
      await t.play('booking', {...slow, dur: lengths(parts[1]), slips: wrong, max: 3 * n});
      must(
        'played badly, it comes once more: ' + (await words(t, SEL.told)),
        (await words(t, SEL.told)).includes('Once more'),
      );
      await t.tap('warmSkip'); // go on all the same
      must('two parts done, with their stars', (await done()) === 2 && (await shown(t, '#warm .done .star')));
      const kept = await saved(t);
      must('the speeds are kept: ' + J(kept.pace), J(Object.values(kept.pace)) === '[1,0.6]');
      must(
        'nothing is kept of the parts',
        J([kept.fin, kept.best, kept.mode]) === J([before.fin, before.best, before.mode]),
      );
      await t.tap('warmGo');
      await t.adv(300, 'the whole song');
      const all = await state();
      must('the whole song, one take: ' + J(all), all.led && !all.name && all.notes === p.ev.length);
      await t.play('booking', {ledBeat: beat, dur: lengths(p)});
      await t.adv(1500, 'paid');
      must('and it is paid', (await saved(t)).coins === 35);
    },
  },
  // the end of the bar tour: the scale opens the set, then a tune, a part that a guest brings, and a second tune, each with its mark
  audition: {
    store: J({...FULL, ...doneTo(upTo(2)), open: 2}),
    async run(t) {
      const [one, two] = VENUE[2].gig; // both are chosen already
      await toGig(t, 2);
      must('the guest in the middle holds up a sheet', await t.evalIn(() => !!document.querySelector('.o-sheet')));
      await opened(t);
      await t.play('scale1', {ledBeat: 1000});
      await t.adv(1900, 'the first tune');
      await run(t, one, {ledBeat: gigBeat(one)});
      must('a guest brings the line: ' + (await words(t, '#big')), (await words(t, '#big')) === 'A guest comes up');
      await t.adv(1900, 'the line');
      await t.play('line', {ledBeat: 1000, dur: undefined});
      await t.adv(1900, 'the second tune');
      await run(t, two, {ledBeat: gigBeat(two)});
      await clapped(t);
      const marks = await t.evalIn(() => [...document.querySelectorAll('.marks > *')].map(e => e.textContent).join());
      must(
        'four marks: ' + marks,
        marks === ['The run up', short(byId(one)), "The guest's part", short(byId(two))].join(),
      );
      const said = await words(t, '.chips .talk');
      must('it speaks of what you played by name: ' + said, !/Read the rhythm|Read it/.test(said));
      for (const size of [
        [667, 375],
        [808, 336],
        [390, 720],
      ]) {
        await t.resize(...size);
        const out = await t.evalIn(() => {
          const all = [...document.querySelectorAll('.marks > *, .chips .talk, #hm, #bell, #profile')].map(e =>
              e.getBoundingClientRect(),
            ),
            coins = document.querySelector('.pay small').getBoundingClientRect(),
            {top} = document.querySelector('#res .rp').getBoundingClientRect(),
            meet = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          return [
            all.some(
              (a, i) => a.left < 0 || a.right > innerWidth || a.top < top || all.slice(i + 1).some(b => meet(a, b)),
            ),
            coins.left < 0 || coins.right > innerWidth || coins.bottom > innerHeight,
          ];
        });
        must(`they fit on the picture, clear of the buttons, at ${size.join(' by ')}`, !out[0]);
        must(`and what coins are for is on the screen at ${size.join(' by ')}`, !out[1]);
      }
      must('the tour is open', (await saved(t)).open === 3);
    },
  },
  // the soloist has the first half of the tune and you the second, over your chords all the way
  duet: {
    store: J({...NEW, ...doneTo(upTo(1)), open: 1, star: {gig0: 2}, riffed: 1, fin: {L6b: 1}, pace: {L6b: 0.7}}),
    async run(t) {
      const beat = {beat: 700, ledBeat: gigBeat('sg2'), until: '#warm:not([hidden])'};
      // before the gig, what it is about: the three chords, at your own pace and then in time
      await playStop(t, 1, 'gig1');
      await t.tap('playSet');
      must(
        'a hand for each chord',
        (await t.evalIn(() => [...document.querySelectorAll('#warm .hands b')].map(b => b.textContent).join())) ===
          'C,F,G',
      );
      await t.tap('warmGo');
      await t.play('chords', beat);
      must('then the tune over them: ' + (await words(t, SEL.warm)), (await words(t, SEL.warm)).includes('Your turn'));
      must('and what the pause sign is', (await words(t, SEL.warm)).includes('pause sign. Hold your note'));
      await t.tap('warmGo');
      await t.play('both hands', beat);
      must('then the gig', (await words(t, SEL.warm)).includes('Night with a soloist'));
      must('at your speed', (await words(t, SEL.warm)).includes('It goes at the speed you practised.'));
      await t.tap('warmGo');
      await opened(t);
      const hands = await t.evalIn(async () => {
        const {g} = await import('/js/state.js');
        const at = lh => g.ev.filter(e => e.n.some(n => n.lh === lh)).map(e => e.at ?? e.p),
          half = Math.max(...at(true)) / 2;
        return [Math.min(...at(true)) < 4, Math.min(...at(false)) > half - 4, g.gh.length > 20];
      });
      must('your chords all the way, the tune is yours in the second half: ' + hands, hands.every(Boolean));
      must('the soloist is there', await shown(t, '#p3'));
      const led = await t.evalIn(async () => (await import('/js/state.js')).g.o.bpm);
      must('at the speed of the lesson tune: ' + led, led === 59);
    },
  },
  // the count says the beat of the bar, also before a pickup and while the soloist leads in, and no note is marked before yours
  'count-in': {
    store: J(FULL),
    async run(t) {
      for (const [id, count] of [
        ['L6b', '1 2 3 4 1 2 3'], // one beat comes before beat 1
        ['susannaChords', '1 2 3 4 1 2 3 4'], // the same, but that beat is the flute's
        ['saintsEven', '1 2 3 4 1'], // three beats
        ['L17b', '1 2 3 4 5'], // an eighth before a bar of six
      ]) {
        await choose(t, id);
        await t.tap('play');
        const said = await t.evalIn(async () => {
          const [state, sound] = await Promise.all([import('/js/state.js'), import('/js/sound.js')]),
            all = [];
          // once a beat, in the middle of it, until a note is marked
          for (let i = 0; i < 1000 && !robot.has('#score .ev.now'); i++) {
            await robot.advance(20);
            const {g} = state,
              beat = (sound.ctx.currentTime - g.t0) / g.per - g.c0,
              n = document.querySelector('#count');
            if (beat > all.length + 0.5) all.push(n.checkVisibility() ? n.textContent : '-');
          }
          return all.join(' ');
        });
        must(`the count before ${id}: ${said}`, said === count);
        await t.tap('music');
        await t.tap('leave');
      }
    },
  },
  // your riff: the sitting after the garage gig offers it once. A card is heard and taken, the tune is played, and it is in the songbook
  riff: {
    front: true,
    store: J({
      ...NEW,
      ...doneTo(upTo(0)),
      ...{open: 1, star: {gig0: 2}, flag: {beat: 1}},
      fin: {maryEven: 1, odeEven: 1, buns: 1},
      last: {maryEven: '2026-01-13', odeEven: '2026-01-14', buns: '2026-01-14'}, // the gig was yesterday
    }),
    async run(t) {
      const page = () => words(t, SEL.warm),
        name = () => words(t, '#warm .tell h2'),
        before = J(await saved(t)),
        offered = async () => (await saved(t)).day[1].some(([what]) => what === 'riff'),
        put = async save => {
          await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(save)]);
          await t.reload();
          await t.evalIn(async () => (await import('/js/screens/front.js')).front());
        };
      await t.enter('career');
      await passTurn(t);
      must('the page with the pen: ' + (await page()), (await name()) === 'Your riff');
      must('what it is', (await page()).includes('Two bars of your own, and the drummer plays along.'));
      await t.tap('warmGo');
      must('one pick', (await words(t, '#write .learn')) === 'Pick two bars. They are yours.');
      must('of three cards, and no more', (await t.all('#write [data-card]', 'card')).length === 3);
      must('no other bars, and nothing to record', !(await shown(t, '#write [data-slot], #write [data-wr=rec]')));
      const sounds = await t.evalIn(() => robot.sounds());
      await t.tap('#write [data-card="1"]');
      await t.adv(1000, 'the card plays');
      must('a card is heard', (await t.evalIn(() => robot.sounds())) > sounds);
      await t.tap('#write [data-wr=take]');
      const {riff, song, draft} = await saved(t);
      must('it is kept at once: ' + J(riff), riff.h.join() === 'C,F' && riff.tune.length > 4);
      must('and is no song', !song && !draft);
      must('now the part is the tune: ' + (await page()), (await name()) === 'Your riff');
      must('said in words', (await page()).includes('Your two bars four times, and then C.'));
      await t.tap('warmGo');
      const two = riff.tune.map(([, d]) => d);
      await t.play('riff', {dur: [...two, ...two, ...two, ...two, 4], ledBeat: 60000 / 84, every: 1e9});
      await t.adv(300);
      const after = await saved(t);
      must('it was played', after.fin.riff === 1 && after.last.riff === '2026-01-15');
      must('and waits for no return', !after.back?.riff);
      must('the day goes on: ' + (await page()), (await name()) !== 'Your riff');
      await t.evalIn(async () => (await import('/js/screens/rehearse.js')).openSongbook());
      const rows = await t.all('#card [data-practise]', 'practise');
      must('it is in the songbook: ' + rows, rows.includes('riff'));
      // passed over, it does not come again, and the songbook still has it
      await put(JSON.parse(before));
      await t.enter('career');
      await passTurn(t);
      must('offered anew', (await name()) === 'Your riff');
      await t.tap('warmSkip');
      must('the lesson comes next: ' + (await page()), (await name()) !== 'Your riff');
      const skipped = await saved(t);
      must('nothing was written', !skipped.riff && skipped.riffed === 1);
      await put({...skipped, day: undefined});
      await t.enter('career');
      must('the next day has none: ' + J((await saved(t)).day[1]), !(await offered()));
      // not on the day of the gig itself
      const today = '2026-01-15';
      await put({...JSON.parse(before), last: {odeEven: today, buns: today, bellsEven: today}});
      await t.enter('career');
      must('nor on the day of the gig', !(await offered()) && !(await saved(t)).riffed);
    },
  },
  // the sitting after the open mic gig offers two more bars for it, once, with the left hand. Who has no riff is offered the first two
  'riff-grows': {
    front: true,
    store: J({
      ...NEW,
      ...doneTo(upTo(1)),
      ...{open: 2, star: {gig0: 2, gig1: 2}, flag: {beat: 1, chords: 1}},
      ...{riff: RIFF, riffed: 1},
      fin: {maryEven: 1, riff: 1, sg1: 1},
      last: {maryEven: '2026-01-13', riff: '2026-01-10', sg1: '2026-01-14'}, // the gig was yesterday
    }),
    async run(t) {
      const page = () => words(t, SEL.warm),
        before = await saved(t),
        ofDay = async () => (await saved(t)).day[1].filter(([what]) => what === 'riff'),
        put = async save => {
          await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(save)]);
          await t.reload();
          await t.evalIn(async () => (await import('/js/screens/front.js')).front());
        },
        toRiff = async () => {
          await t.enter('career');
          const name = () => words(t, '#warm .tell h2');
          for (let i = 0; i < 9 && (await name()) !== 'Your riff'; i++) await t.tap('warmSkip');
        };
      await toRiff();
      must(
        'two more bars: ' + (await page()),
        (await page()).includes('Two more bars, and your left hand gets the chords.'),
      );
      await t.tap('warmGo');
      const line = await words(t, '#write .learn');
      must('one pick: ' + line, line === 'Pick two more bars. Your left hand gets the chords.');
      must('of three cards, and no more', (await t.all('#write [data-card]', 'card')).length === 3);
      await t.tap('#write [data-card="1"]');
      await t.adv(1000, 'the card plays');
      await t.tap('#write [data-wr=take]');
      const {riff, riffed} = await saved(t);
      must('four chords: ' + J(riff), riff.h.join() === 'C,G,F,C' && riffed === 2);
      must('the first bars are as they were', J(riff.tune.filter(([p]) => p < 8)) === J(RIFF.tune));
      must('and there are four', riff.tune.at(-1)[0] + riff.tune.at(-1)[1] === 16);
      must('now the part is the tune: ' + (await page()), (await page()).includes('Your four bars twice, and then C.'));
      await t.tap('warmGo');
      const four = riff.tune.map(([, d]) => d);
      await t.play('riff', {dur: [...four, ...four, 4], ledBeat: 60000 / 84, every: 1e9});
      await t.adv(300);
      must('it was played', (await saved(t)).last.riff === '2026-01-15');
      must('the day goes on', (await words(t, '#warm .tell h2')) !== 'Your riff');
      // passed over, it does not come again, and the riff stays as it is
      await put(before);
      await toRiff();
      await t.tap('warmSkip');
      const skipped = await saved(t);
      must('nothing changed', J(skipped.riff) === J(RIFF) && skipped.riffed === 2);
      await put({...skipped, day: undefined});
      await t.enter('career');
      must('the next day has none', !(await ofDay()).length);
      // without a riff it is the first two bars that are offered
      await put({...before, riff: undefined, riffed: undefined});
      await t.enter('career');
      must('the first two bars: ' + J(await ofDay()), J(await ofDay()) === J([['riff']]));
      // not on the day of the gig itself
      const today = '2026-01-15';
      await put({...before, last: {sg1: today, sg2: today, sg3: today}});
      await t.enter('career');
      must('nor on the day of the gig', !(await ofDay()).length && (await saved(t)).riffed === 1);
    },
  },
  // your own song begins with your riff, and the riff stays as it was
  'write-riff': {
    store: J({...FULL, ...doneTo(upTo(4)), open: 4, riff: GROWN, riffed: 2}),
    async run(t) {
      const slots = () =>
          t.evalIn(() => [...document.querySelectorAll('#write [data-slot]')].map(b => b.textContent).join()),
        line = () => words(t, '#write .learn'),
        again = () =>
          t.evalIn(async () => {
            const [{openWriting}, {to}] = await Promise.all([import('/js/play/write.js'), import('/js/state.js')]);
            openWriting(to.path);
          }),
        take = async i => {
          await t.tap(`#write [data-card="${i}"]`);
          await t.adv(1000, 'the card plays');
          await t.tap('#write [data-wr=take]');
        };
      await t.tap('big'); // the place
      await t.tap('big');
      must('the riff is there: ' + (await slots()), (await slots()) === 'C G,F C,?,?');
      must('said in words: ' + (await line()), (await line()) === 'Your riff is the start. Write the other four bars.');
      must('and nothing is stored yet', !(await saved(t)).draft);
      for (const i of [0, 1]) await take(i);
      must('eight bars: ' + (await slots()), (await slots()) === 'C G,F C,C G,F C');
      await t.tap('#write [data-wr=keep]');
      const {song, riff} = await saved(t);
      must('the song has the riff first: ' + J(song), J(song.tune.filter(([p]) => p < 16)) === J(GROWN.tune));
      must('with its chords, over eight bars', J(song.h) === J(GROWN.h) && song.tune.at(-1)[0] >= 24);
      must('the riff is as it was', J(riff) === J(GROWN));
      // a song that is kept is what opens, and not the riff
      const other = {...song, tune: SONG.song.tune};
      await t.evalIn(async song => Object.assign((await import('/js/state.js')).save, {song}), other);
      await again();
      must('no word of the riff', !(await line()).includes('riff'));
      must(
        'the song is untouched',
        J((await t.evalIn(async () => (await import('/js/state.js')).save)).song) === J(other),
      );
      await t.tap('#write [data-wr=home]');
      // a riff of two bars is the first pick, and its bars can be changed like any others
      await t.evalIn(async riff => {
        const {save} = await import('/js/state.js');
        delete save.song;
        save.riff = riff;
      }, RIFF);
      await again();
      must('two bars: ' + (await slots()), (await slots()) === 'C G,?,?,?');
      must('six to write: ' + (await line()), (await line()) === 'Your riff is the start. Write the other six bars.');
      await t.tap('#write [data-slot="0"]');
      await take(0);
      const now = await saved(t);
      must('changed in the song only', now.draft.n === 1 && J(now.riff) === J(RIFF));
      must('and its chords stay: ' + (await slots()), (await slots()) === 'C G,?,?,?');
    },
  },
  // your own song: four picks of two bars, then a tune you play, and it stands on the page
  write: {
    store: J({...FULL, ...doneTo(upTo(4)), open: 4}),
    async run(t) {
      await t.tap('big'); // the place
      await t.tap('big');
      const take = async i => {
        const before = await t.evalIn(() => robot.sounds());
        await t.tap(`#write [data-card="${i}"]`);
        must('the card is chosen', await shown(t, `#write [data-card="${i}"][aria-pressed=true]`));
        await t.adv(1000, 'the card plays');
        must('and heard', (await t.evalIn(() => robot.sounds())) > before);
        must('your keys are off meanwhile', !(await keySounds(t, 60)));
        await t.tap('#write [data-wr=take]');
      };
      const slots = () =>
        t.evalIn(() => [...document.querySelectorAll('#write [data-slot]')].map(b => b.textContent).join());
      must('nothing to keep yet', !(await shown(t, '#write [data-wr=keep]')));
      const draft = async () => (await saved(t)).draft,
        again = () =>
          t.evalIn(async () => (await import('/js/play/write.js')).openWriting((await import('/js/state.js')).to.path));
      // two picks, and then away: they are there again, also after a reload
      for (const i of [0, 1]) await take(i);
      const two = J(await draft());
      await t.tap('#write [data-wr=home]');
      must('a draft is no song yet', !(await saved(t)).song);
      await again();
      await t.cp('open again after two picks');
      must('the two picks are there: ' + (await slots()), (await slots()) === 'C Am,Dm G,?,?');
      await t.reload();
      await again();
      await t.cp('and after a reload');
      must('they still are: ' + (await slots()), (await slots()) === 'C Am,Dm G,?,?');
      must('with their notes', J(await draft()) === two);
      for (const i of [2, 0]) await take(i);
      must('eight bars: ' + (await slots()), (await slots()) === 'C Am,Dm G,C Am,Dm G');
      must('and they can be kept', await shown(t, '#write [data-wr=keep]'));
      const whole = await draft(),
        others = tune => J(tune.filter(([p]) => p < 8 || p >= 16));
      await t.tap('#write [data-slot="1"]');
      must('the other bars stay: ' + (await slots()), (await slots()) === 'C Am,Dm G,C Am,Dm G');
      await t.tap('#write [data-wr=leave]');
      must('left as they are', J(await draft()) === J(whole) && (await shown(t, '#write [data-wr=keep]')));
      await t.tap('#write [data-slot="1"]');
      await t.tap('#write [data-card="1"]');
      await t.adv(12000, 'the card is over');
      must('it can still be taken', await shown(t, '#write [data-wr=take]'));
      must('and your keys are on again', await keySounds(t, 60));
      await take(0);
      must('one card, and the song is whole again', await shown(t, '#write [data-wr=keep]'));
      must('only bars 3 and 4 are new', others((await draft()).tune) === others(whole.tune));
      await t.tap('#write [data-wr=keep]');
      must('kept, so there is no draft', !(await draft()));
      const picked = (await saved(t)).song,
        ends = picked.tune.map(([p, d]) => p + d);
      must(
        'four chords and a tune over all eight bars: ' + J(picked),
        picked.h.join() === 'C,Am,Dm,G' &&
          picked.tune.every(([p], i) => p === (ends[i - 1] ?? 0)) &&
          ends.at(-1) === 32,
      );
      await t.evalIn(async () =>
        (await import('/js/play/write.js')).openWriting((await import('/js/state.js')).to.path),
      );
      await t.cp('open again');
      // the piano goes after a few notes: the tune from before is back
      await t.tap('#write [data-wr=rec]');
      await t.adv(400 + (4 * 60000) / 84 + 100);
      await t.evalIn(() => robot.press(60));
      await t.plug(false);
      await t.adv(100, 'the piano is gone');
      await t.plug(true);
      must('the song is still there', await shown(t, '#write [data-wr=keep]'));
      await t.tap('#write [data-wr=keep]');
      must('as it was', J((await saved(t)).song) === J(picked));
      await t.evalIn(async () =>
        (await import('/js/play/write.js')).openWriting((await import('/js/state.js')).to.path),
      );
      await t.cp('and once more');
      await t.tap('#write [data-wr=rec]');
      await t.adv(400 + (4 * 60000) / 84);
      for (let i = 0; i < 16; i++) {
        await t.evalIn(m => robot.press(m), [60, 64, 67, 65][i % 4]);
        await t.adv(120000 / 84 - 100); // a key stays down for a tenth of a second
      }
      await t.adv(1500, 'written down');
      must('it is yours to keep', await shown(t, '#write [data-wr=keep]'));
      const played = J((await draft()).tune);
      must('the kept song waits', J((await saved(t)).song) === J(picked));
      await t.tap('#write [data-wr=swap]');
      must('the old tune is back, which is the song you kept', !(await draft()));
      await t.tap('#write [data-wr=swap]');
      must('and the new one again', J((await draft()).tune) === played);
      // start over takes two taps, and the song you kept can be had back
      await t.tap('#write [data-wr=anew]');
      must('it asks first', J((await draft()).tune) === played);
      await t.tap('#write [data-wr=leave]');
      must('nothing is gone', (await slots()) === 'C Am,Dm G,C Am,Dm G');
      await t.tap('#write [data-wr=anew]');
      await t.tap('#write [data-wr=clear]');
      must('an empty page: ' + (await slots()), (await slots()) === '?,?,?,?');
      await t.tap('#write [data-wr=kept]');
      must('the kept song is back', !(await draft()) && (await slots()) === 'C Am,Dm G,C Am,Dm G');
      await t.tap('#write [data-wr=rec]');
      await t.adv(400 + (4 * 60000) / 84);
      for (let i = 0; i < 16; i++) {
        await t.evalIn(m => robot.press(m), [60, 64, 67, 65][i % 4]);
        await t.adv(120000 / 84 - 100);
      }
      await t.adv(1500, 'written down once more');
      await t.tap('#write [data-wr=hear]');
      must('your keys are off while you hear it', !(await keySounds(t, 60)));
      await t.tap('#write [data-wr=stop]');
      must('and on again', await keySounds(t, 60));
      await t.tap('#write [data-wr=keep]');
      const {song} = await saved(t);
      must(
        'as it was played: ' + J(song.tune),
        song.h.join() === picked.h.join() &&
          song.tune.map(n => n[0]).join() === Array.from({length: 16}, (_, i) => 2 * i).join(),
      );
      must('and now to rehearse it', (await bigNow(t)) === 'song4');
      await t.tap('big');
      must('with the rest of the day before it', (await words(t, SEL.warm)).includes('Today') && (await signs(t)) > 2);
      for (let i = await signs(t); i > 2; i--)
        // after it comes only the encore
        await t.tap('warmSkip');
      must('it is there to play', (await words(t, SEL.warm)).includes('Your song'));
    },
  },
  gig: {
    store: J({
      ...FULL,
      bandName: 'Loud & Late',
      piece: at('odeEven'),
      gig: {},
      star: {},
      open: 0,
      ...doneTo(upTo(0)),
    }),
    async run(t) {
      // every nth note is left out
      const miss = n => Object.fromEntries(Array.from({length: Math.floor(60 / n)}, (_, i) => [n * i + n - 1, 'miss']));
      let clipped = false; // the long notes too
      const letGo = id => Object.fromEntries(byId(id).ev.flatMap((e, i) => (e.d > 1 ? [[i, 'short']] : [])));
      const both = async (slips, ...ids) => {
        const again = !!(await saved(t)).seen?.gig0;
        await toGig(t, 0, ...ids);
        await t.adv(again ? 2700 : 9000, 'the opening');
        must(
          'it waits for you the first time, and is short and goes on by itself after that',
          (await shown(t, SEL.scene)) !== again && (await running(t)) === again,
        );
        if (!again) {
          const bill = await words(t, '#scene .tag');
          must('the band is on the bill: ' + bill, bill === 'Loud & LateGarage gig');
          const [left, right, next] = await t.evalIn(() => {
            const card = document.querySelector('#scene .tag'),
              text = card.querySelector('span').firstChild,
              was = [card.getAttribute('style'), text.data];
            card.style.setProperty('--at', '19%'); // where it stands at the end of the bar tour
            text.data = 'MOMMY AND HER WOMBAT'; // as many letters as a name can have
            const {left, right} = card.getBoundingClientRect(),
              next = document.querySelector('#scene .next').getBoundingClientRect().left;
            card.setAttribute('style', was[0]);
            text.data = was[1];
            return [left, right, next];
          });
          must(`a long name stays on the screen: ${left} to ${right}, ${next}`, left >= 0 && right < next);
          await t.tap('sceneNext');
        }
        await t.play('bellsEven', {
          ledBeat: gigBeat('bellsEven'),
          slips: {...slips, ...(clipped && letGo('bellsEven'))},
        });
        await t.adv(2000, 'second tune');
        await t.play('odeEven', {
          ledBeat: gigBeat('odeEven'),
          slips: {...slips, ...(clipped && letGo('odeEven'))},
        });
        await t.adv(300, 'the crowd');
        await clapped(t);
      };
      await both(miss(3), 'bellsEven', 'odeEven'); // the last two count, in this order
      must('the choice is kept', (await saved(t)).sets[0].join() === 'bellsEven,odeEven');
      const crowd = await words(t, '#res .stayed');
      must('how many stayed: ' + crowd, / of 12 stayed to the end\.$/.test(crowd));
      must('one star does not pass', (await resultOf(t)).stars < 2 && (await saved(t)).open === 0);
      const why = await words(t, '#res');
      must(
        'it says what does: ' + why,
        /A gig needs 46\..*bars .* cost the most/.test(why) && /Notes star and/.test(why),
      );
      must('and offers them', await shown(t, '#missed'));
      const failed = await saved(t), // for the day after, at the end
        {id: worst, ...close} = failed.again[0],
        [ok, n] = why
          .match(/(\d+) of (\d+) notes right/)
          .slice(1)
          .map(Number);
      must('how close it was is kept: ' + J(failed.again), J(close) === J({ok, n, need: 46}));
      must('with the tune that cost the most', failed.mode[worst].slips.length > 0);
      await t.tap('play');
      must('home stays at the gig', (await bigNow(t)) === 'gig0');
      await both(miss(6));
      must('more stayed than before', (await words(t, '#res .stayed')).endsWith('Your best crowd here.'));
      // the words stand clear of the stars and the buttons, whatever kind of result it is
      for (const kind of ['weak', 'again', 'end']) {
        const hit = await t.evalIn(kind => {
          const was = document.body.dataset.kind;
          document.body.dataset.kind = kind;
          const box = e => e.getBoundingClientRect(),
            lines = [...document.querySelectorAll('#res .stayed span')].map(box),
            on = ['#play', '#again', '#missed', '#res .won'].filter(s => {
              const e = document.querySelector(s),
                b = box(e);
              return (
                e.checkVisibility() &&
                lines.some(a => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
              );
            });
          document.body.dataset.kind = was;
          return on.join();
        }, kind);
        must(`how many stayed, in a result of the kind ${kind}, is over ${hit}`, !hit);
      }
      must(
        'nor do two without the one for the notes',
        (await resultOf(t)).stars === 2 && (await saved(t)).open === 0 && /A gig needs/.test(await words(t, '#res')),
      );
      await t.tap('play');
      clipped = true;
      await both(miss(7));
      must('two stars pass', (await resultOf(t)).stars === 2 && (await saved(t)).open === 1);
      must('nothing is kept of the tries before', !(await saved(t)).again[0]);
      must('and then it does not ask for them', !/To pass|A gig needs/.test(await words(t, '#res')));
      await t.tap('play');
      await t.adv(3000, 'on the road');
      must('the hall is at the end of the road', await shown(t, '#scene .v-hall'));
      const named = [await words(t, '#scene .v-hall'), await words(t, '#scene .v-name')];
      must('the band is on it, and on the van: ' + named, named.join() === 'Loud & Late,Loud & Late');
      await t.adv(4100, 'there');
      await t.tap('sceneNext');
      must('the big road, at the new venue', (await bigNow(t)) === 'at1');
      // four bars of wrong keys leave the drummer, and two clean ones bring everybody back
      await playGig(t, 0);
      const inBand = () => t.evalIn(() => document.querySelectorAll('#stage .p.on').length),
        before = bar => byId('bellsEven').ev.filter(e => e.p < 4 * bar).length, // notes before this bar, counted from 0
        on = async (max, slips = {}) => {
          const o = {dur: lengths(byId('bellsEven')), ledBeat: gigBeat('bellsEven'), every: 1e9, max, slips};
          await t.evalIn(o => robot.play(o), o);
        };
      await on(before(5) + 1, Object.fromEntries(Array.from({length: before(4)}, (_, i) => [i, 'wrong'])));
      must('only the drummer plays: ' + (await inBand()), (await inBand()) === 1);
      await on(before(7) - before(5));
      must('and all are back: ' + (await inBand()), (await inBand()) === 3);
      // the day after the first try, which was not enough. Neither tune comes back by itself on that day, and the one to repair was left longest, so it would be the encore
      const mine = {...failed.mine, [worst]: 1},
        last = {...Object.fromEntries(Object.keys(mine).map(id => [id, failed.last[worst]])), [worst]: '2025-01-01'};
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J({...failed, last, mine, back: {}})]);
      await t.reload();
      await t.evalIn(() => {
        const Now = Date;
        window.Date = class extends Now {
          constructor(...at) {
            super(...(at.length ? at : [Now.now() + 864e5]));
          }
        };
      });
      await t.road();
      await t.tap('homeBtn');
      const sign = await words(t, SEL.career),
        tune = short(byId(worst));
      must(
        'the sign says how close it was, and the bars: ' + sign,
        sign.includes(`${ok} of ${n} notes right last time, and 46 is enough. First bar`) &&
          sign.includes(`of ${tune}.`),
      );
      for (const size of [
        [814, 337],
        [UP.width, UP.height],
      ]) {
        await t.resize(...size);
        const clear = await t.evalIn(() => {
          const [a, b] = ['.career span', '.toroad'].map(s => document.querySelector(s).getBoundingClientRect());
          return a.top >= 0 && (a.right <= b.left || a.bottom <= b.top || a.top >= b.bottom);
        });
        must(`its words are clear of the road button at ${size}`, clear);
      }
      await t.resize(WIDE.width, WIDE.height); // room for every line
      await t.enter('career');
      const day = (await saved(t)).day[1].map(as => as.join()),
        mend = day.indexOf(`fix,${worst},gig`);
      must('the bars come before the gig: ' + J(day), mend >= 0 && mend < day.findIndex(x => x.startsWith('gig')));
      const comes = () => words(t, '#warm .tell h2');
      for (let i = 0; i < mend && !(await comes()).includes('once more'); i++) await t.tap('warmSkip');
      const page = await words(t, SEL.warm);
      must(
        'and the page says why: ' + page,
        page.includes(`${tune}, once more`) && page.includes('These bars cost the most at your gig.'),
      );
      const encore =
        day
          .find(as => as.startsWith('encore'))
          ?.split(',')
          .slice(1) || [];
      must('no tune twice in a day: ' + encore, !encore.some(id => byId(id) && short(byId(id)) === tune));
      // five rounds and only the last one clean: that is right once, and no fault
      const notes = await t.evalIn(async id => {
        const [{fixBars}, {byId}, {barNo}] = await Promise.all(
          ['play/modes', 'content/pieces', 'music'].map(x => import(`/js/${x}.js`)),
        );
        const bars = fixBars(byId(id), 'b');
        return byId(id).ev.filter(e => bars.includes(barNo(byId(id), e.p))).length;
      }, worst);
      await t.tap('warmGo');
      await t.play(worst, {
        beat: 940,
        slips: Object.fromEntries([0, 1, 2, 3].map(i => [i * notes, 'wrong'])),
        until: '#warm:not([hidden])',
      });
      const left = await words(t, '#warm .tell');
      must(
        'left after one clean round: ' + left,
        left.includes(`${tune}, once more: right once`) &&
          left.includes('We leave it there.') &&
          left.includes('These bars come again another day.'),
      );
      must('and its bars are kept', (await saved(t)).mode[worst].slips.length > 0);
    },
  },
  // a gig that is passed pays coins, and says what they are for the first time. The same again pays nothing more
  'gig-pay': {
    store: J({...FULL, piece: at('buns'), ...doneTo(upTo(0)), open: 1}),
    async run(t) {
      const pay = async () => {
        await playGig(t, 0);
        for (const id of ['odeEven', 'buns']) {
          await run(t, id, {ledBeat: gigBeat(id)});
          await t.adv(2000, 'after ' + id);
        }
        await clapped(t);
        await t.adv(1000, 'the coins are counted up'); // from +0, once the result is there
        must('passed: ' + J(await resultOf(t)), (await resultOf(t)).stars === 3);
        return words(t, '#res .pay');
      };
      const said = await pay();
      must('a fee and three tips: ' + said, said.startsWith('+70') && said.includes('Coins buy clothes'));
      must('they are yours', (await saved(t)).coins === 70);
      await t.tap('play');
      await skipScene(t);
      const again = await pay();
      must('the same again pays nothing more: ' + again, again === '+0' && (await saved(t)).coins === 70);
    },
  },
  // the studio's gig brings the record deal, then the next place. Keys do what taps do.
  deal: {
    store: J({
      ...FULL,
      ...doneTo(upTo(3)),
      ...grown('prelude'),
      piece: at('L19a'),
      open: 3,
      gig: {0: 7, 1: 50, 2: 150},
    }),
    size: UP,
    async run(t) {
      await playGig(t, 3);
      await t.play('drill', {
        ledBeat: 714,
        slips: Object.fromEntries(Array.from({length: 40}, (_, i) => [i * 2, 'miss'])),
      });
      await t.adv(300, 'first take');
      must('no crowd in the studio', !(await shown(t, SEL.scene)) && !(await shown(t, '#res .stayed')));
      must('not passed, and another take', (await saved(t)).open === 3 && (await shown(t, SEL.again)));
      await t.tap('again');
      must('the slate says so', (await words(t, '#scene .o-slate')).includes('Take 2'));
      await opened(t);
      await t.play('drill', {ledBeat: 714});
      await t.adv(300, 'second take');
      must('the best take counts', (await words(t, '.chips .ok')).startsWith('Take 2') && (await saved(t)).open === 4);
      must('you can hear it', await shown(t, '[data-tape]'));
      await t.tap('play');
      for (const what of ['signed', 'there']) {
        must('a scene before ' + what, await shown(t, SEL.scene));
        await t.adv(8100, what);
        await t.press(60);
      }
      must('the big road, at the new venue', (await bigNow(t)) === 'at4');
    },
  },
  // the end of the story: the hall is closed until the Schubertiade is passed. A concert under two stars leads back to it, a good one to the finale,
  // where the four groups come in one by one with all five on the stage. Then a page says what you can play, and home ends up at the gold hall
  finale: {
    store: J({
      ...FULL,
      ...doneTo(LESSONS.length),
      piece: LESSONS.at(-1).id,
      ...SONG,
      flag: {...FULL.flag, lines: 1},
      star: {['gig' + (HALL - 1)]: 3},
      open: HALL,
    }),
    async run(t) {
      const hall = 'gig' + HALL;
      await t.tap('big');
      must('home stands at the hall', (await bigNow(t)) === hall);
      await t.tap('big');
      await t.tap('warmSkip');
      await opened(t);
      for (const id of [...VENUE[HALL].gig.slice(0, 2), 'own-hall']) {
        if (id === 'own-hall')
          must('half of it by heart', (await t.evalIn(() => document.querySelectorAll('.heart').length)) === 8);
        await run(t, id, id === 'own-hall' ? {} : {ledBeat: gigBeat(id)});
        await t.adv(1700, 'after ' + id);
      }
      must('passed', (await resultOf(t)).stars === 3);
      must('the crowd waits for the finale', !(await shown(t, SEL.scene)) && !(await shown(t, '#res .stayed')));
      must('the dream piano and the coat are won', await shown(t, '#res .nm [href*="you-gala-piano"]'));
      await t.tap('play');
      await allInSight(t, 4);
      const worn = () => t.evalIn(() => [...document.querySelectorAll('#you image')].map(i => i.getAttribute('href')));
      must(
        'you wear them in the finale: ' + (await worn()),
        (await worn()).every(f => f.includes('you-gala-')),
      );
      await t.evalIn(async () => (window.__set = (await import('/js/state.js')).seq));
      await run(t, 'finale');
      const seen = await t.evalIn(() => window.__set.in.join());
      must('the groups come in one by one: ' + seen, seen === '0,1,2,3');
      await t.adv(8600, 'the end picture');
      must('paper falls', await shown(t, '#scene .bit'));
      await t.tap('sceneNext');
      const did = await words(t, SEL.did);
      must(
        'a page says what you can play: ' + did,
        did.startsWith('You did it') && did.endsWith(', and wrote a song.'),
      );
      must('no line was read, so it does not say so', !did.includes('read new music'));
      must('the hall is on it', await shown(t, '.did .hs .bit'));
      for (const size of [
        [390, 720],
        [814, 337],
        [932, 430],
      ]) {
        await t.resize(...size);
        must(
          'all of it is in sight at ' + size,
          await t.evalIn(() =>
            ['h2', 'p', '.go'].every(q => {
              const r = document.querySelector('.did ' + q).getBoundingClientRect();
              return (
                r.top >= document.querySelector('.did .hs').getBoundingClientRect().bottom && r.bottom <= innerHeight
              );
            }),
          ),
        );
      }
      await t.tap('didGo');
      must('home stands at the gold hall', (await bigNow(t)) === hall && (await shown(t, '.hs .bit')));
      must('still in the coat of the dream', await shown(t, '.hs [href*="you-gala-torso"]'));
      // from now on they are things like any other
      await t.evalIn(async () => (await import('/js/screens/bookings.js')).openBookings());
      await t.tap('#card [data-shop]');
      await t.tap(SEL.thing('dream'));
      must('the piano can be put away', !(await saved(t)).look.piano);
      await t.tap(SEL.thing('dream'));
      must('and taken out again', (await saved(t)).look.piano === 'dream');
      await t.evalIn(async () => (await import('/js/screens/front.js')).front());
      const sign = await words(t, SEL.career);
      must('the Prelude goes on: ' + sign, sign.includes('More of the Prelude in E minor: bars 13 to 16'));
      must('and no concert', !/concert/i.test(sign));
      // the sitting has those bars, and then the encore
      await t.enter('career');
      const parts = (await saved(t)).day[1],
        ours = parts.filter(([what]) => what === 'beyond');
      must(
        'its next layers, as number 0: ' + J(parts),
        ours[0]?.[2] === 'chop13left' && ours.every(x => x[1] === 0 && byId(x[2]).bars === '13 to 16'),
      );
      must('and the encore at the end', parts.at(-1)[0] === 'encore' && parts.at(-1)[1] !== ours[0][2]);
      // the day after that one was played: your own music, which the game does not hear
      await t.evalIn(k => {
        const save = JSON.parse(localStorage[k]);
        delete save.day;
        localStorage[k] = JSON.stringify({...save, beyond: 1});
      }, KEY);
      await t.reload();
      await t.road();
      await t.tap('homeBtn');
      must('the next one: ' + (await words(t, SEL.career)), (await words(t, SEL.career)).includes('Your own music.'));
      await t.enter('career');
      const comes = () => words(t, '#warm .tell h2');
      for (let i = 0; i < 9 && (await comes()) !== 'Bring your own music'; i++) await t.tap('warmSkip');
      must('its page: ' + (await comes()), (await comes()) === 'Bring your own music');
      must('a song can be added', (await words(t, SEL.warmSkip)) === 'Add a song' && (await shown(t, SEL.pass)));
      await t.adv(1000, 'the page is up');
      await t.press(96);
      must('the keys are for your music', (await comes()) === 'Bring your own music' && (await saved(t)).beyond === 1);
      await t.tap('warmSkip');
      must('that leads to the songbook', (await words(t, '#card')).includes('Songbook'));
      await t.evalIn(async () => (await import('/js/screens/front.js')).front());
      await t.enter('career');
      must('and it still waits', (await comes()) === 'Bring your own music');
      await t.tap('warmGo');
      must('you say that you played it', (await saved(t)).beyond === 2);
      must('and the encore follows: ' + (await words(t, SEL.warm)), (await words(t, SEL.warm)).includes('The encore'));
    },
  },
  // a phone that asks for no motion gets the last picture of a scene, and no hand moves
  calm: {
    store: J({...SEASONED, ...doneTo(upTo(1)), open: 1, mode: {C1: {me: 1}}}),
    calm: true,
    async run(t) {
      await playGig(t, 1);
      await run(t, 'L4b');
      await t.adv(2000, 'second tune');
      await run(t, 'L6b');
      await clapped(t);
      await t.tap('play');
      must('the last picture at once', await shown(t, SEL.sceneNext));
      await t.tap('sceneNext');
      await choose(t, 'C1');
      await t.tap('play');
      await t.press(60);
      await t.adv(40);
      must('no hand moves', (await handsDown(t)) === 0);
    },
  },
  // the whole band and you in sight on every shape of screen, and your hands move with your keys
  stage: {
    store: J({...NEW, flag: {beat: 1, chords: 1, scales: 1}, mode: {C1: {me: 1}}}),
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await allInSight(t, 3);
      must('nothing changes while the game waits for you', (await changes(t)) === 0);
      await t.press(62);
      await t.adv(40);
      must('a wrong key moves no hand', (await handsDown(t)) === 0);
      await t.adv(400);
      await t.press(60);
      await t.adv(40);
      must('a right key brings one hand down', (await handsDown(t)) === 1);
    },
  },
  // three hand positions read well bring the soloist, once the studio is open. A clean line in the last one, and all five are on the stage
  soloist: {
    store: J({...FULL, open: 3, rp: 1, lines: {0: 1, 3: 1}}),
    async run(t) {
      await choose(t, 'ln1l');
      await t.tap('play');
      await t.play('line');
      await t.adv(300, 'someone new');
      must('the soloist joins', (await saved(t)).flag.lines === 1);
      await skipScene(t);
      await choose(t, 'L1b');
      await t.tap('play');
      await allInSight(t, 4);
    },
  },

  // ---------- around the playing ----------
  // every stop of the road can be tapped, and the menu leads everywhere
  home: {
    store: J({...SEASONED, piece: 'L1', rs: [3, 0], open: VENUE.length - 1}),
    async run(t) {
      const stops = () => t.all('[data-stop]', 'stop');
      await t.tap('homeBtn');
      for (const at of await stops()) {
        await t.tap(SEL.stop(at));
        const small = await stops();
        must('a small road with its gig last: ' + small, small.at(-1) === at.replace('at', 'gig'));
        for (const id of small) {
          await t.tap(SEL.stop(id));
          const up = await shown(t, ':is(#warm:not([hidden]), #set, #write:not([hidden]), #needs)');
          must('something opens at ' + id, up);
          await t.evalIn(() =>
            document
              .querySelector(
                '#warm:not([hidden]) [data-w=back], #set [data-set=home], #write:not([hidden]) [data-wr=home], #needs .round',
              )
              .click(),
          );
          must('and leads back', (await stops()).join() === small.join());
        }
        await t.tap('homeBtn');
      }
      await t.tap('profile');
      must('the profile', (await screen(t)) === 'keys');
      const step = async () => (await words(t, '.nums')).includes('step 4 of 10: eighth notes that move');
      must('the step of the reading lines', await step());
      await t.evalIn(async () => {
        const {climbed} = await import('/js/content/reading.js');
        for (let i = 0; i < 2; i++) climbed(false, true); // two poor lines
      });
      await t.tap('homeBtn');
      await t.tap('profile');
      must('it is not shown as less', await step());
      // a key of the wheel is a button for the keyboard too
      await t.evalIn(() => {
        document.querySelector('[data-k=G]').focus();
        document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
      });
      await t.adv(100, 'enter on G');
      must('Enter opens the key', (await screen(t)) !== 'keys');
      must(
        'the band is there before the first Play',
        await t.evalIn(() => !!document.querySelector('#room').innerHTML),
      );
      // every list that the rehearsal has a sign for: the songbook
      await t.evalIn(async () => (await import('/js/screens/rehearse.js')).openRehearsal());
      const kinds = await t.all('[data-list]', 'list');
      for (const k of kinds) {
        await t.tap(`[data-list=${k}]`);
        must('a list of ' + k, (await t.all('[data-practise], [data-key]', 'practise')).length > 0);
        await t.tap('homeBtn');
      }
      await t.tap('[data-list=pieces]');
      await t.tap('[data-practise=L1b]');
      must('the tune is chosen', (await saved(t)).piece === 'L1b' && (await shown(t, SEL.warm)));
      await t.tap('warmBack');
    },
  },
  // the lines to read and the tunes by ear stand in the songbook, each once its lesson is behind you. The wheel of a key has its chords, and one that is not there yet opens too
  songbook: {
    store: J(NEW),
    async run(t) {
      const open = async (done = {}) => {
        await t.evalIn(async done => {
          Object.assign((await import('/js/state.js')).save, done);
          (await import('/js/screens/rehearse.js')).openRehearsal();
        }, done);
        await t.tap('[data-list=pieces]');
        return t.evalIn(() => [...document.querySelectorAll('.songs h3')].map(h => h.textContent).join());
      };
      // the sign for the wheel of keys: not before a lesson had chords or a scale
      const rehearsal = async done => {
        await open(done);
        await t.tap('homeBtn');
        return shown(t, '[data-keys]');
      };
      const first = await open();
      must('neither at first: ' + first, !/read|One note|by ear/.test(first));
      must('and no sign for the keys', !(await rehearsal()));
      const reads = await open(through('L1a'));
      must('the lines: ' + reads, reads.includes('New bars to read') && !reads.includes('by ear'));
      const both = await open(through('walkC'));
      must(
        'and the tunes by ear, last: ' + both,
        both.endsWith('New bars to read,One note at a time,Play it back by ear'),
      );
      await t.tap('profile');
      await t.tap('[data-k="C#m"]');
      const name = () => words(t, '.keyring h2');
      must('a key that is not there yet: ' + (await name()), (await name()).startsWith('C sharp minor'));
      await t.tap('[data-list=chords]');
      must(
        'its chords: ' + (await name()),
        (await name()).startsWith('C sharp minor') && (await name()).endsWith('chords'),
      );
      await t.tap('[data-list=scales]');
      must('its scale: ' + (await name()), !(await name()).endsWith('chords'));
      await t.tap('homeBtn');
      must('back to the profile, where it was opened', (await screen(t)) === 'keys');
      await t.tap('homeBtn');
      must('and the arrow there still leads to the rehearsal', (await screen(t)) === 'pick');
      must('the chords come first', await rehearsal(through('L6a')));
      await t.tap('[data-keys]');
      must('a key with its chords: ' + (await name()), (await name()).endsWith('chords'));
      must('and no scale before its lesson', !(await shown(t, '[data-list=scales]')));
      await t.tap('homeBtn');
      must('back to the rehearsal', (await screen(t)) === 'pick');
      // both are taught, and G is the one you left longest
      const keys = {
        C: {level: 1, day: '2026-01-10'},
        chC: {level: 1, day: '2026-01-09'},
        G: {level: 1, day: '2026-01-02'},
      };
      must('after the first scale', await rehearsal({...through('C1'), keys}));
      for (const size of [[390, 844], ...LOW]) {
        await t.resize(...size);
        const [n, out, rows] = await t.evalIn(() => {
          const all = [...document.querySelectorAll('.pick button')].map(b => b.getBoundingClientRect());
          return [
            all.length,
            all.filter(r => r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight).length,
            new Set(all.slice(1).map(r => Math.round(r.top))).size,
          ];
        });
        must(`the warm-up and three signs in a row fit at ${size}: ${[n, out, rows]}`, n === 4 && !out && rows === 1);
      }
      await t.tap('[data-keys]');
      must('the key you left longest: ' + (await name()), (await name()) === 'G major'); // its scale: the page of its chords says so
      await t.tap('profile');
      await t.tap('homeBtn');
      must('the arrow of the profile leads to the rehearsal', (await screen(t)) === 'pick');
      await t.tap('[data-keys]');
      await t.tap('homeBtn');
      must('and so does that of the key', (await screen(t)) === 'pick');
    },
  },
  // a song that no lesson teaches: until it was played it opens its own road, and it starts slower there
  'songbook-road': {
    store: J({...NEW, ...doneTo(LESSONS.length), open: VENUE.length - 1}),
    async run(t) {
      const id = 'bk2', // Good Night Ladies
        stops = () => t.all('.road [data-stop]', 'stop'),
        page = () => words(t, '#warm .tell'),
        onRoad = async () => (await stops()).join() === 'hear,part0,whole,scale,chords',
        inBook = async () => (await words(t, '#card .choose h2')) === 'Songbook',
        open = async () => {
          await t.evalIn(async () => (await import('/js/screens/rehearse.js')).openRehearsal());
          await t.tap('[data-list=pieces]');
          await t.tap(`[data-practise=${id}]`);
        };
      await open();
      must('its road: ' + (await stops()), await onRoad());
      must('you hear it first', (await bigNow(t)) === 'hear');
      await t.tap('big');
      await t.tap('warmGo');
      await t.adv(4000, 'the band plays it');
      must('the page goes along', (await t.evalIn(() => robot.at())) > 1);
      await t.tap('music');
      must('a tap ends it: ' + (await page()), (await page()).includes('Next: bars 1 to 16.'));
      must('it was heard', (await saved(t)).parts[id].join() === 'hear');
      await t.tap('warmGo');
      must('and it leads to the road', await onRoad());
      await t.tap('[data-stop=part0]');
      must('its parts, by hands: ' + (await page()), (await page()).includes('Part 1 of 2, the right hand'));
      await t.tap('warmBack');
      must('back on the road', await onRoad());
      // the whole song, at 0.7 of its speed
      await t.tap('[data-stop=whole]');
      must('you came from its parts', !(await shown(t, '#warm [data-w=recap]')));
      await t.tap('warmGo');
      await t.adv(1000);
      const {bpm, notes} = await t.evalIn(async () => {
          const {g} = await import('/js/state.js');
          return {bpm: g.o.bpm, notes: g.ev.length};
        }),
        p = byId(id);
      must(`all of it, slower: ${bpm}`, notes === p.ev.length && bpm === Math.round(0.7 * p.bpm));
      await t.tap('pauseBtn');
      await t.tap('leave');
      must('left, it leads to the road', await onRoad());
      await t.tap('homeBtn');
      must('and from there to the songbook', await inBook());
      // played once: its page comes straight away, and the road is behind a button
      await t.evalIn(async id => ((await import('/js/state.js')).save.fin[id] = 1), id);
      await open();
      must('its parts first', (await words(t, SEL.recap)) === 'Its parts first');
      await t.tap('recap');
      must('they are on the road', (await onRoad()) && !(await shown(t, SEL.warm)));
      await open();
      await t.tap('warmBack');
      must('the arrow leads there too', await onRoad());
      await t.tap('homeBtn');
      must('and to the songbook', await inBook());
    },
  },
  // a song from a file of your own: it is in the songbook, its road is made of the song alone, and it can be taken out again
  'own-file': {
    store: J(NEW),
    async run(t) {
      await t.evalIn(async () => (await import('/js/screens/rehearse.js')).openRehearsal());
      await t.tap('[data-list=pieces]');
      const add = async (name, txt) => {
        await t.evalIn(
          ([name, txt]) => {
            const files = new DataTransfer(),
              box = document.querySelector('#file');
            files.items.add(new File([txt], name));
            box.files = files.files;
            box.dispatchEvent(new Event('change'));
          },
          [name, txt],
        );
        await t.settle();
        await t.adv(100);
        return words(t, '#card .choose p');
      };
      must('what a wrong file says', (await add('a.pdf', '%PDF')).includes('MuseScore'));
      const news = await add('a.musicxml', FILE);
      must('the song is in: ' + news, /24 bars, 6 parts.*uses both hands, three sharps and quick notes/.test(news));
      await t.reload();
      await t.evalIn(async () => (await import('/js/screens/rehearse.js')).openRehearsal());
      await t.tap('[data-list=pieces]');
      const [id] = await t.all('.songs .mine [data-practise]', 'practise');
      await t.tap(`[data-practise=${id}]`);
      // it opens the road of the song: the band plays it, its six parts, and all of it. Two warm-ups stand beside it
      const stops = () => t.all('.road [data-stop]', 'stop'),
        page = () => words(t, '#warm .tell'),
        run = f => t.evalIn(async f => (await import('/js/state.js')).g?.[f], f);
      must('its road: ' + (await stops()), (await stops()).join() === 'hear,part0,part4,whole,scale,chords');
      must('you hear it first', (await bigNow(t)) === 'hear');
      const back = async () => {
        await t.tap('#warm [data-w=back]');
      };
      await t.tap('big');
      await t.tap('warmGo');
      await t.adv(4000, 'the band plays it');
      must('the page goes along', (await run('lead')) && (await t.evalIn(() => robot.at())) > 3);
      // nobody is in the band yet, but the strings are no part of it: all four play, as shapes in the dark
      const seen = await t.evalIn(() =>
        ['.s', '.p'].map(
          q => [...document.querySelectorAll('#stage ' + q)].filter(x => x.getClientRects().length).length,
        ),
      );
      must(`the strings are on the stage, not the band: ${seen}`, seen.join() === '4,0' && (await run('n')) === 4);
      await t.shot('strings');
      must('your keys are off', !(await keySounds(t, 60)));
      await t.tap('music');
      must('a tap ends it: ' + (await page()), !(await running(t)) && (await page()).includes('Next: bars 1 to 16.'));
      must('it was heard', (await saved(t)).parts[id].join() === 'hear');
      await t.tap('warmGo');
      // no other tune comes after the scale
      await t.tap('[data-stop=scale]');
      must('why this scale: ' + (await page()), /band\. ?A warm-up for this song/.test(await page()));
      await t.tap('warmGo');
      await t.play('scale1', {ledBeat: 1500, every: 40, until: SEL.warm + ':not([hidden] *)'});
      must('after the scale: ' + (await page()), (await page()).includes('levelled up') && !(await running(t)));
      await back();
      await t.tap('[data-stop=chords]');
      must('why these chords', (await page()).includes('It uses these chords the most'));
      await t.tap('warmGo');
      await t.adv(1000);
      await t.play('chords', {dur: [4], beat: 900, every: 40, max: 15});
      await t.play('chords', {dur: [4], ledBeat: 60000 / 48, every: 40, max: 15});
      await t.play('chords', {dur: [4], ledBeat: 60000 / 80, every: 40, until: SEL.told});
      must('the chords are learnt', (await saved(t)).parts[id].join() === 'hear,scale,chords');
      await back();
      await t.tap('[data-stop=part0]');
      must('four parts, each by hands: ' + (await signs(t)), (await signs(t)) === 12);
      must('it says which: ' + (await page()), /Paper Lanterns & Rain.*Bars 1 to 4, right hand/.test(await page()));
      await t.tap('warmGo');
      await t.adv(1000);
      must('it is played for you first', (await words(t, SEL.taught)).includes('Watch and listen'));
      const fingers = await t.evalIn(() =>
        [...document.querySelectorAll('#score .ev text:not(.name)')].map(x => x.textContent),
      );
      must(
        'every note has its finger: ' + fingers.length,
        fingers.length >= 32 && fingers.every(x => /^[1-5\u2009]+$/.test(x)),
      );
      // the right hand, the left, and both
      const by = ['Bars 1 to 4, right hand', 'Bars 1 to 4, left hand', 'Bars 1 to 4'];
      for (const [k, name] of by.entries()) {
        const n = k === 1 ? 4 : 32,
          one = {dur: [k === 1 ? 4 : 0.5], every: 40};
        if (k) await t.adv(1000);
        must(`${name}: ${await run('ev').then(e => e.length)} notes`, (await run('ev')).length === n);
        await t.play('drill', {...one, beat: 900, max: n});
        await t.play('drill', {...one, ledBeat: 60000 / 56, until: SEL.told});
        const said = await words(t, SEL.told);
        must(
          'it names the song, with a tick and no count: ' + said,
          said.includes(`Paper Lanterns & Rain, ${name.replace('B', 'b')}`) && !/notes (right|in time)/.test(said),
        );
        must(name + ' is learnt', (await saved(t)).parts[id].at(-1) === name);
        if (k < 2) await t.tap('warmGo');
      }
      await back();
      must('back on the road of the song', (await stops()).length === 6);
      await t.tap('[data-stop=part0]');
      must('it goes on with the second: ' + (await page()), (await page()).includes('Part 2 of 6, the right hand'));
      await back();
      // bars are counted from the start of the song
      await t.tap('[data-stop=part4]');
      await t.tap('warmGo');
      await t.adv(1000);
      await t.play('drill', {
        dur: [0.5],
        beat: 900,
        ledBeat: 1200,
        every: 40,
        slips: Object.fromEntries(
          [32, 64, 96, 128].flatMap(r => [9, 10, 11, 12, 13, 14, 15].map(k => [r + k, 'wrong'])),
        ), // enough of them, in every round with the band, that it did not go well
        until: SEL.told,
      });
      must('the bar of the song: ' + (await words(t, SEL.told)), /Bar (17|18): /.test(await words(t, SEL.told)));
      await back();
      // the whole song: played badly is played, and not yet yours
      await t.tap('[data-stop=whole]');
      must('what makes it yours: ' + (await page()), (await page()).includes('Play 164 of its 192 notes right'));
      await t.tap('warmGo');
      must('all of it', (await run('ev')).length === 192);
      const badly = Object.fromEntries(Array.from({length: 100}, (_, i) => [4 * i + 1, 'wrong'])),
        whole = {dur: [0.5], beat: 900, ledBeat: 1000, every: 400};
      // the bars that stop the band go well when they are practised. If not, the band would go on slower, and so slow it is no try
      const played = async () => {
        await t.play('all', {...whole, slips: badly, until: 'body:not(.led)'});
        await t.play('the bars that stopped it', {...whole, until: 'body.led'});
        must('at its speed again', (await t.evalIn(async () => (await import('/js/state.js')).g.o.bpm)) === 56);
        await t.play('all', {...whole, slips: badly, until: SEL.warm + ':not([hidden] *)'});
      };
      await played();
      must('a second try: ' + (await page()), (await page()).includes('164 makes it yours'));
      await t.tap('warmGo');
      await t.play('the worst bars', {...whole, until: 'body.led'});
      await t.play('the worst bars, slower', {...whole, ledBeat: 1250, until: 'body:not(.fix)'});
      await played();
      const last = await page();
      must('enough for today: ' + last, last.includes('The whole song is here when you come back.'));
      await t.tap('warmGo');
      // the day after
      const due = await t.evalIn(async () => {
        const {save} = await import('/js/state.js');
        for (const back of Object.values(save.back || {})) back[0] = '2026-01-14';
        return (await import('/js/play/progress.js')).dueBack()?.id;
      });
      must('the warm-up of the career goes on without it: ' + due, !due);
      const label = await t.evalIn(() => document.querySelector('[data-stop=whole]').getAttribute('aria-label'));
      must('no tick yet: ' + label, label === 'Whole song, played' && !(await saved(t)).mine[id]);
      await t.tap('#hm'); // and to the list
      await t.tap('[data-going]');
      await t.tap('[data-drop]');
      must('taken out', !(await t.all('.songs .mine', 'x')).length && (await saved(t)).piece === 'L1');
    },
  },
  // read every tune from the page, by its place on the staff, clef and signs: it must say the keys the game waits for
  'printed-notes': {
    store: J(NEW),
    async run(t) {
      const wrong = await t.evalIn(async () => {
        const {ALL} = await import('/js/content/pieces.js'),
          {sheet} = await import('/js/draw/engrave.js'),
          out = [];
        for (const p of ALL) {
          document.querySelector('#score').innerHTML = sheet(p, {width: 808, height: 216}).svg;
          p.ev.forEach((e, i) => {
            if (p.calls?.includes(Math.floor(e.p / p.bar))) return; // the band's, printed faint
            const want = [...new Set(e.n.map(n => n.m))].sort((a, b) => a - b).join(),
              page = robot.read(i).join();
            if (page !== want) out.push(`${p.id} note ${i + 1}: ${page}, not ${want}`);
          });
        }
        return out;
      });
      must(wrong.slice(0, 5).join('; '), !wrong.length);
    },
  },
  // a broken save, and one with a piece that is gone: the game opens
  saves: {
    store: '{not json',
    async run(t) {
      await t.tap('obScreen');
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J({...NEW, piece: 'no-such-piece', best: {minuet: 88}})]);
      await t.reload();
      must('what was won is still there', (await bigNow(t)) === 'at0' && (await saved(t)).best.minuet === 88);
    },
  },
  // from when the studio had five lessons, and before the lessons changed places: the road goes on where it was, and the browser has the new numbers. The Prelude, played but not yours, does not come back
  'old-numbers': {
    front: true,
    store: J({
      ...FULL,
      list: undefined, // there was no such mark
      open: 3,
      from: 'L15',
      piece: 'L16',
      mine: {},
      fin: {L1b: 1, L3b: 1, L7b: 1, prelude: 1},
      last: {L1b: '2026-01-02', L3b: '2026-01-03', L7b: '2026-01-04'},
      back: {prelude: ['2026-01-01', 0]},
      pd: {L15: {0: 1, 1: 1, 2: 1}, L16: {0: 1, 1: 1, 2: 1, 3: 1}},
      star: {gig0: 2, 'L15.2': 1, 'L16.3': 1},
    }),
    async run(t) {
      const {pd, star, piece, from} = await saved(t);
      must(
        'the steps moved: ' + J(pd),
        J(pd) === J({L23: {0: 1, 1: 1}, L25: {0: 1}, L8: {0: 1}, L27: {1: 1}, L52: {0: 1, 1: 1}}),
      );
      must('and their stars: ' + J(star), J(star) === J({gig0: 2, 'L52.1': 1}));
      must(`you were at ${piece}, and began at ${from}`, piece === 'L25' && from === 'L22');
      const now = await t.evalIn(async () => (await import('/js/play/progress.js')).lessonNow().id);
      must('the new first lesson comes next: ' + now, now === at('susannaRight'));
      const fresh = await t.evalIn(async () => {
        const [{isNew}, {LESSONS}] = await Promise.all([import('/js/play/copy.js'), import('/js/content/lessons.js')]);
        return ['L25', 'L27'].map(id => isNew(LESSONS.find(l => l.id === id)));
      });
      must(
        'a lesson still shows its new thing when only later steps of it are done: ' + fresh,
        J(fresh) === J([false, true]),
      );
      await warmUp(t);
      const names = await t.evalIn(async () =>
        (await import('/js/play/part.js')).now.parts.map(p => p.id).filter(Boolean),
      );
      // L1b was played longest ago, but L3b is the same tune and was taught later
      must('a tune you know, in its last version, and not the Prelude: ' + names, J(names) === J(['L3b']));
      // between the two tunes that lesson 3 had: the page lets you pick one
      const five = at('odeEven'),
        {pd: two, mine} = doneTo(2),
        between = {...NEW, list: 2, mine, fin: {bellsEven: 1}, pd: {...two, [five]: {0: 1, 1: 1, 2: 1}}};
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(between)]);
      await t.reload();
      must('its two first steps are done', J((await saved(t)).pd[five]) === J({0: 1, 1: 1}));
      await lesson(t);
      const made = await words(t, SEL.warm);
      must('the new step comes before the tune: ' + made, made.includes('Your turn to make it up'));
      await t.tap('warmSkip');
      const pick = await words(t, SEL.warm);
      must('and then the pick: ' + pick, pick.includes('You pick the tune') && (await shown(t, SEL.otherTune)));
      // the lesson on the blues scale, learned before its solo was built up in steps
      const blues = at('L23c'),
        {pd: far, mine: own} = through('L23c'),
        solo = {
          ...{...FULL, list: 10, mine: own},
          pd: {...far, [blues]: {0: 1, 1: 1, 2: 1, 3: 1}},
          star: {gig0: 2, [blues + '.3']: 3},
        };
      await t.evalIn(([k, s]) => (localStorage[k] = s), [KEY, J(solo)]);
      await t.reload();
      const kept = await saved(t);
      must('no step of it is left to do', J(kept.pd[blues]) === J({0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1}));
      must('its stars are with the solo: ' + J(kept.star), J(kept.star) === J({gig0: 2, [blues + '.5']: 3}));
      const isLearned = await t.evalIn(async id => {
        const [{learned}, {LESSONS}] = await Promise.all([
          import('/js/play/progress.js'),
          import('/js/content/lessons.js'),
        ]);
        return learned(LESSONS.find(l => l.id === id));
      }, blues);
      must('and it is still learned', isLearned);
    },
  },

  // ---------- the piano and the phone ----------
  'piano-lost': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {ledBeat: 750, max: 6});
      const event = () => t.evalIn(async () => (await import('/js/state.js')).g?.i),
        tag = () => words(t, '#ptag'),
        was = await event();
      await t.plug(false);
      must(
        'it waits in the pause and says so: ' + (await tag()),
        (await shown(t, '#pause')) && /^Keyboard lost\s*Connect it again/.test(await tag()),
      );
      must(`and the run is kept: ${was}, ${await event()}`, was > 4 && (await event()) === was);
      await t.tap('resume');
      must(
        'it does not go on without a keyboard: ' + (await tag()),
        (await shown(t, '#pause')) && /No keyboard found/.test(await tag()),
      );
      await t.plug(true);
      must('it is back: ' + (await tag()), (await shown(t, '#pause')) && /It is back/.test(await tag()));
      await t.press(60);
      must(
        'a key goes on, with a count-in from the same bar: ' + (await event()),
        !(await shown(t, '#pause')) && (await event()) === 4 && (await t.evalIn(() => robot.has('body.led'))),
      );
      await t.play('L1b', {ledBeat: 750});
      must('and the tune can be ended', !(await running(t)) && (await screen(t)) === 'res');
      must('with no slip', !(await slipsSaved(t, 'L1b')));
      // lost again, and this time you leave
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {ledBeat: 750, max: 6});
      await t.plug(false);
      await t.tap('leave');
      must('the way out works', !(await running(t)) && !(await shown(t, '#pause')));
      await choose(t, 'L1b');
      await t.tap('play');
      await t.adv(1500, 'no piano');
      must('Play says that there is none', !(await running(t)) && /No piano/.test(await words(t, SEL.note)));
      must('with a button that says what it does', (await words(t, SEL.noteGo)).includes('Try again'));
      await t.plug(true);
      if (await shown(t, SEL.note)) await t.tap('noteGo');
      else await t.tap('play');
      must('and it is found again', await running(t));
    },
  },
  // the same on the first page, which says it itself
  'bluetooth-first': {
    cfg: {midi: false, ble: true, bleFails: ['NetworkError']},
    async run(t) {
      await t.tap('obPiano');
      must(
        'what to check, and the other ways: ' + (await words(t, '#ob')),
        /The keyboard does not answer.*off and on.*Try again.*Microphone.*on the screen/.test(await words(t, '#ob')),
      );
      must('with nothing over the page', !(await shown(t, SEL.note)));
      for (const size of LOW) await firstFits(t, size);
      await t.tap('obPiano');
      must('one tap tries again, and the hall comes', await shown(t, SEL.obDream));
    },
  },
  bluetooth: {
    store: J({...FULL, mode: {L1b: {me: 1}}}),
    cfg: {noMidiApi: true, ble: true, bleFails: ['NetworkError']},
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      must('no answer', !(await running(t)));
      must('the button says what it does', (await words(t, SEL.noteGo)).includes('Try again'));
      await t.tap('noteGo');
      must('the second try works', await running(t));
      await t.call('raw', [0xf0, 1, 2, 3]);
      await t.play('L1b', {beat: 750, slips: {12: 'short'}});
      const said = await words(t, '#small');
      must('keys going up are heard: ' + said, / 0 slips.*held: 3 of 4/.test(said));
      await t.evalIn(() => (robot.zeroUp = true));
      await t.tap('play');
      await t.play('L1b', {beat: 750, slips: {12: 'short'}});
      const again = await words(t, '#small');
      must('also as a press of no strength: ' + again, / 0 slips.*held: 3 of 4/.test(again));
      // chords, each in one packet: the status is said once, with a time again before the second key
      await choose(t, 'L6a');
      await t.tap('play');
      await t.adv(1000);
      let packets = 0;
      for (; packets < 30 && (await running(t)); packets++)
        await t.evalIn(async () => {
          const [a, b, ...more] = robot.read(robot.at());
          await robot.raw([0x90, a, 80, 0x81, b, 80, ...more.flatMap(m => [m, 80])]);
          await robot.advance(400);
          await robot.raw([0x90, ...[a, b, ...more].flatMap(m => [m, 0])]);
          await robot.advance(800);
        });
      // 6 laps of 4 chords: a key that is lost would ask for its chord again
      const {laps} = await resultOf(t);
      must(`every key of every chord was heard: ${packets} packets, ${laps} laps`, packets === 24 && laps === 6);
      await t.tap('play');
      await t.call('bleDrop');
      must(
        'a lost keyboard pauses it: ' + (await words(t, '#ptag')),
        (await running(t)) && (await shown(t, '#pause')) && /^Keyboard lost/.test(await words(t, '#ptag')),
      );
      await t.tap('resume');
      await t.adv(100, 'found again');
      must('the yellow button finds it again', (await running(t)) && !(await shown(t, '#pause')));
    },
  },
  microphone: {
    store: J(NEW),
    cfg: {midi: false, mic: true},
    async run(t) {
      await playStep(t, at('L1a'), 0);
      await t.adv(1600);
      must('the animation does not hear itself', (await stepNow(t)) === 'watch');
      await pastShow(t);
      await t.adv(1600, 'quiet');
      const said = () => words(t, '#copy .learn'),
        first = await said();
      await t.adv(9000);
      // the name of what listens stands in the menu of sounds, and not under the words while you play
      must(
        'the menu says what listens: ' + (await words(t, '#menu #eart')),
        /Microphone/.test(await words(t, '#menu #eart')),
      );
      must('the stage does not', !(await words(t, '#say')).includes('Microphone'));
      must('silence is no wrong key in the intro', (await said()) === first && (await stepNow(t)) === 'show');
      await notes(t, 60);
      await t.adv(900);
      must('its key is heard: ' + (await said()), (await said()) !== first);
      await t.tap('copyNext');
      await heardIt(t);
      // seven seconds of silence count as a miss, also twice on the first note
      await t.adv(8200, 'silence');
      must('the bit once more, without the hand', (await stepNow(t)) === 'ear' && !(await handUp(t)));
      await heardIt(t);
      await t.adv(8200, 'silence again');
      must('and then with it', (await stepNow(t)) === 'ear' && (await handUp(t)));
      await heardIt(t);
      await t.adv(600);
      await notes(t, 60, 62, 64, 65);
      await t.adv(1200, 'copied');
      must('copied over the microphone', (await stepNow(t)) === 'page');
      await notes(t, 60, 62, 64, 65);
      await t.adv(3000, 'read');
      await t.play('L1a', {beat: 900});
      must('a whole step heard', (await screen(t)) === 'res' && (await saved(t)).star[at('L1a') + '.0'] === 3);
      must('heard, not right', /15 of 15 heard/.test(await words(t, '#res .won')));
      // one note that is not caught: the game goes on with you, and the piece still ends
      await t.tap('again');
      await t.adv(1600, 'quiet again');
      await notes(t, ...byId('L1a').ev.flatMap((e, i) => (i === 1 ? [] : [e.n[0].m])));
      await t.adv(2000, 'one missed');
      const heard = await words(t, '#res .won');
      must('it ends without the missed note: ' + heard, (await screen(t)) === 'res' && /14 of 15 heard/.test(heard));
      // nothing is played: it says that it hears nothing. A sound that is not the note takes the words away, and the note takes the sign away too
      const DEAF = "I can't hear your piano. Put the phone closer to it.",
        unheard = () => words(t, '#unheard');
      await t.adv(3000, 'the last note dies away');
      await t.tap('again');
      await t.adv(1600, 'quiet once more');
      must('nothing is said at once', !(await shown(t, '#ear')) && !(await unheard()));
      await t.adv(7000, 'nothing is heard');
      must('no piano is heard: ' + (await unheard()), (await unheard()) === DEAF && (await shown(t, '#ear')));
      const help = await words(t, '#big');
      must('and the help for the note is there too: ' + help, help.startsWith('Next:'));
      await notes(t, 66);
      must('a wrong key is a piano that is heard', !(await unheard()) && (await shown(t, '#ear')));
      await t.adv(3500);
      await notes(t, byId('L1a').ev[0].n[0].m);
      must('the first note takes the sign away', !(await unheard()) && !(await shown(t, '#ear')));
      await t.tap('music');
      await t.tap('leave');
      // with the keyboard up too, the sign and the words have a place of their own
      await choose(t, 'L3b');
      await t.tap('play');
      await t.adv(14500, 'all the help, and nothing is heard');
      const [sign, line, board] = await t.evalIn(() =>
        ['ear', 'say', 'keys'].map(id => {
          const r = document.getElementById(id).getBoundingClientRect();
          return [r.left, r.top, r.right, r.bottom].map(Math.round);
        }),
      );
      const apart = (a, b) => a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1];
      must(
        'nothing lies on the other: ' + J([sign, line, board]),
        line[2] - line[0] > 100 && board[2] > 0 && apart(sign, line) && apart(line, board) && apart(sign, board),
      );
      await t.tap('music');
      await t.tap('leave');
      // the pause says why the band can't lead
      await choose(t, 'L1b');
      await t.tap('play');
      await t.adv(1600);
      await t.tap('music');
      await t.tap('settings');
      must('what the band needs', await shown(t, '#pcable'));
      // still in the pause, as leaving closes the microphone
      const [by, friend] = await t.evalIn(async () => {
        const [{friend}, {ctx}, {byId}, {src}] = await Promise.all([
            import('/js/play/band.js'),
            import('/js/sound.js'),
            import('/js/content/pieces.js'),
            import('/js/state.js'),
          ]),
          before = robot.sounds();
        friend(byId('mary'), 0, 'C', ctx.currentTime, 0.5, 0);
        return [src, robot.sounds() - before];
      });
      must(`no friend on guitar where the game hears the room: ${by}, ${friend} sounds`, by === 'mic' && friend === 0);
      await t.tap('leave');
    },
  },
  // a page left open on a phone: a newer game is loaded once at home, never in a run, and never again for the same one
  'new-version': {
    store: J(FULL),
    async run(t) {
      // the player comes back to the page a while later
      const back = loads =>
        t.loadsAfter(async () => {
          await t.adv(61000); // it does not look twice in a minute
          await t.evalIn(() => document.dispatchEvent(new Event('visibilitychange')));
        }, loads);
      await t.publish('Sat, 01 Jan 2000 00:00:00 GMT');
      must('an older one is left alone', !(await back(false)));
      await t.publish('Fri, 01 Jan 2100 00:00:00 GMT');
      await playStep(t, at('L1a'), 0);
      must('not in a run', !(await back(false)) && (await running(t)));
      await t.tap('pauseBtn');
      await t.tap('leave');
      // a run that starts while the new files are on their way
      const go = await t.hold('**/style.css');
      await back(false);
      await playStep(t, at('L1a'), 0);
      must('not in a run that began meanwhile', !(await t.loadsAfter(go, false)) && (await running(t)));
      await t.tap('pauseBtn');
      await t.tap('leave');
      must('at home it is loaded', await back(true));
      must('and only once', !(await back(false)));
    },
  },
  // the band plays on the first screen and nowhere else, and it can be switched off
  'home-music': {
    store: J(FULL),
    front: true,
    async run(t) {
      const heard = async () => {
        await t.adv(500); // what was given out already
        const n = await t.evalIn(() => robot.sounds());
        await t.adv(2000);
        return (await t.evalIn(() => robot.sounds())) - n;
      };
      // it has only the recordings, and the sound engine of the tests can't read them
      await t.evalIn(() => {
        AudioContext.prototype.decodeAudioData = async function () {
          return this.createBuffer(1, 4410, 44100);
        };
      });
      await t.tap('bell');
      await t.evalIn(async () => {
        const {ready} = await import('/js/samples.js');
        while (!['band', 'piano', 'sax'].every(ready)) await robot.settle();
      });
      must('the band plays', (await heard()) > 20);
      await t.tap('menuMusic');
      must('switched off', (await heard()) === 0 && (await saved(t)).still === 1);
      await t.tap('menuMusic');
      must('and on again', (await heard()) > 20);
      await t.road();
      must('not on the road', (await heard()) === 0);
      await t.tap('homeBtn');
      must('and again at home', (await heard()) > 20);
      // the ways from here have a switch of their own
      await t.tap('bell');
      await t.tap('menuMusic');
      const onTheWay = async () => {
        await t.adv(500);
        const n = await t.evalIn(() => robot.sounds());
        await t.tap('daily'); // the career sign begins the day, and has a way only when that is done
        must('on the way', await shown(t, SEL.way));
        await t.adv(2800);
        const all = (await t.evalIn(() => robot.sounds())) - n;
        await t.tap('homeBtn');
        return all;
      };
      must('the way sounds', (await onTheWay()) > 0);
      await t.tap('bell');
      await t.tap('menuFx');
      must('and is quiet when switched off', (await onTheWay()) === 0 && (await saved(t)).quiet === 1);
    },
  },
  // the road you steer with your keys: a sign takes you into its lane, a ramp wants the scale, chords break the walls, and when you do nothing the van behind you catches you.
  // The first run of a day is the route of the day, and the ones after it are for what you choose
  chase: {
    store: J({...NEW, ...through('C1'), open: 2}), // the scale of C is learned
    front: true,
    async run(t) {
      const now = () =>
          t.evalIn(async () => {
            const {run} = await import('/js/chase/run.js');
            if (!run) return null;
            const {it, lane, hat, gap, passed, p, focus, n} = run,
              sign = it.kind.id === 'lanes' ? run.signs.list[it.free[0]] : run.signs.list[0];
            return {
              ...{kind: it.kind.id, p, left: it.beat - p, lane, hat, gap, passed, focus, n, to: it.free[0]},
              ...{keys: sign?.notes.map(n => n.m), empty: sign?.blank?.filter(Boolean).length || 0, every: it.every},
            };
          }),
        said = () => words(t, '#chase .said'),
        labels = () =>
          t.evalIn(() =>
            [...document.querySelectorAll('#chase .boards > div')].map(e => e.getAttribute('aria-label')).join('; '),
          ),
        press = keys => t.evalIn(keys => keys.forEach(m => robot.raw([0x90, m, 80])), keys),
        until = async (what, ok, ms = 100) => {
          for (let i = 0; i < 400; i++) {
            const r = await now();
            if (ok(r)) return r;
            await t.evalIn(ms => robot.advance(ms), ms);
          }
          must(what, false);
        },
        // what is ahead, played right. Returns what its signs said
        pass = async () => {
          const {kind, passed, to, keys, every, n} = await now(),
            label = await labels();
          if (kind === 'leap')
            for (const [i, m] of keys.entries()) {
              await until('the beat of its board', r => r.left <= (keys.length - 1 - i) * every + 0.1, 40);
              await press([m]);
            }
          else {
            if (kind === 'wall') await until('a wall comes near', r => r.left < 0.2, 50);
            await press(keys);
          }
          await t.adv(50, 'played ' + kind);
          if (kind === 'lanes') {
            const {lane, left, p} = await now();
            must('in the lane of the sign', lane === to);
            must('and past it at once, but not before the band plays', p + left <= Math.max(0, p + 2));
            await press([60, 62, 64, 65, 67, 69, 71]);
            must('where no key takes you back', (await now()).lane === to);
          }
          await until('past it', r => r.passed > passed || r.n > n, 40);
          must(`through ${kind} ${n}: ${label}`, (await now()).passed > passed && (await now()).hat);
          return label;
        },
        // the arrow in the middle of a free run: the page after the run comes, and the run counts
        turnOff = async practised => {
          await t.tap('chaseBack');
          const page = await said(),
            [, metres] = page.match(/^(\d+) metres\W+You turned off the road\./) || [];
          must('the arrow ends the run: ' + page, metres > 0 && !(await now()));
          must('and says what you practised', practised.test(page));
          must('and it counts', (await saved(t)).chase.ride >= +metres);
        };
      await t.tap('daily');
      await t.adv(3000);
      await t.tap('[data-chase]');
      must('what is under it is out of reach', await inert(t));
      must('the route of the day has a bit of all: ' + (await said()), /^Scales, chords and reading in C major.*route of the day/.test(await said())); // prettier-ignore
      must('and nothing to choose', !(await shown(t, '#chase .picks')));
      await t.tap('chaseGo');
      await t.adv(100, 'it begins');
      while ((await now()).passed < 9) await pass();
      await t.call('hide', true);
      await t.call('hide', false);
      const {p} = await now();
      await t.adv(3000);
      must('it waits while you are away', /Paused/.test(await said()) && (await now()).p === p);
      await t.press(60);
      must('and a key goes on', !(await shown(t, '#chase .said')));
      await t.plug(false);
      must('it says that the piano is gone', /Lost the piano/.test(await said()));
      await t.plug(true);
      await t.tap('chaseGo');
      const {gap} = await now(),
        hit = await until('the first thing you hit takes the helmet', r => !r.hat);
      must('the van gains, and you ride on', hit.gap < gap && hit.gap > 0);
      await until('it catches you in the end', r => !r);
      await t.adv(50, 'over');
      const {minute: best} = (await saved(t)).chase;
      must('how far you came: ' + (await said()), best > 200 && (await said()).startsWith(`${best} metres`));
      must('and what you practised', /C major, right hand: 1 of \d scale runs? clean, 4 of \d chords clean/.test(await said())); // prettier-ignore
      // now the runs are yours
      await t.tap('chaseChoose');
      must('scales at first: ' + (await said()), /^Scales in C major, right hand/.test(await said()));
      await t.tap('chaseGo');
      await t.adv(100, 'a run of scales');
      const signs = [];
      while ((await now()).passed < 6) signs.push(await pass());
      must(
        'five notes first: ' + signs[2],
        /C major, right hand, the first five notes: C4 D4 E4 F4 G4$/.test(signs[2]),
      );
      must('then the octave, by heart: ' + signs[5], /, up: C4\b.* by heart/.test(signs[5]));
      await turnOff(/C major, right hand: (\d) of \1 scale runs? clean/);
      must('half a round: ' + (await said()), (await said()).includes('The way up is done. The way down makes it a round.')); // prettier-ignore
      await t.tap('chaseGo');
      await t.adv(100, 'the next run');
      const downs = [];
      while ((await now()).passed < 3) downs.push(await pass());
      must('begins with the way down, and the band: ' + downs[2], /C major, right hand, down: C5\b/.test(downs[2]));
      await turnOff(/C major, right hand: 1 of 1 scale run clean/);
      must('and the two are a round: ' + (await said()), /C major scale (today|levelled up)/.test(await said()));
      await t.tap('chaseBack'); // and a second tap leads back
      await t.tap('[data-chase]');
      await t.tap('[data-focus=chords]');
      must('chords: ' + (await said()), /^Chords in C major, left hand/.test(await said()));
      must('it is kept', (await saved(t)).chase.focus === 'chords');
      await t.tap('chaseGo');
      await t.adv(100, 'a run of chords');
      must(
        'a chord by its name, note by note: ' + (await labels()),
        /[CFG], chord [145]: \w+ \w+ \w+/.test(await labels()),
      );
      const changes = [];
      while ((await now()).passed < 6) changes.push(await pass());
      must('the changes: ' + changes[2], /^Wall: C, chord 1 .*F, chord 4 .*G, chord 5 .*C, chord 1 /.test(changes[2]));
      while ((await now()).passed < 8) await pass();
      const tune = await labels();
      must('then a real tune: ' + tune, /^Wall, (Jingle Bells: (C, chord 1\W*){4}|Oh! Susanna: (C, chord 1\W*){3}G, chord 5)$/.test(tune)); // prettier-ignore
      while ((await now()).passed < 12) await pass();
      must('and its other half: ' + (await labels()), (await labels()).startsWith(tune.split(':')[0] + ':'));
      while ((await now()).passed < 18) await pass();
      must('and the next time by name alone: ' + (await labels()), (await labels()) === 'Wall: C, chord 1. F, chord 4. G, chord 5. C, chord 1'); // prettier-ignore
      await t.call('hide', true);
      await t.call('hide', false);
      must('a pause', /Paused/.test(await said()));
      await turnOff(/Chords in C major: \d+ of \d+ chords clean/);
      await t.tap('chaseBack');
      must('back where you chose it', (await screen(t)) === 'pick' && !(await inert(t)));
    },
  },
  // a free run has an end: who gets there was there first, and the next key rides on in another key, a little faster
  'chase-won': {
    store: J({
      ...{...NEW, ...through('C1'), open: 2},
      keys: {C: {level: 1, day: '2025-01-01'}, G: {level: 1, day: '2025-01-02'}},
    }),
    front: true,
    async run(t) {
      const now = () =>
          t.evalIn(async () => {
            const {run} = await import('/js/chase/run.js');
            return run && {key: run.key.of, start: run.start, goal: run.goal};
          }),
        said = () => words(t, '#chase .said');
      await t.tap('daily');
      await t.adv(3000);
      await t.tap('[data-chase]');
      await t.tap('chaseGo'); // the route of the day is tried
      await t.adv(100);
      await t.tap('chaseBack');
      await t.tap('[data-chase]');
      await t.tap('chaseGo');
      await t.adv(3000, 'a free run');
      const first = await now();
      must('it has a goal: ' + J(first), first.goal && first.key === 'C');
      // its time is up, and it still waits for the obstacle ahead
      await t.evalIn(async () => {
        const {run} = await import('/js/chase/run.js');
        run.t0 -= 90;
      });
      await t.adv(200);
      must('not in the middle of a sign', await now());
      await t.evalIn(async () => {
        const {run} = await import('/js/chase/run.js');
        for (const {m} of run.signs.list[run.it.free[0]].notes) robot.raw([0x90, m, 80]);
      });
      for (let i = 0; i < 40 && (await now()); i++) await t.adv(100);
      await t.adv(50, 'won');
      must('there first: ' + (await said()), /^\d+ metres\W+You were there first\./.test(await said()));
      must('and on it goes', /Press any key to ride on to the next town\./.test(await said()));
      must('the best free run', (await saved(t)).chase.ride > 0);
      await t.adv(1600);
      await t.press(60);
      await t.adv(100);
      const second = await now();
      must('no page in between', second && !(await shown(t, '#chase .said')));
      must('in another key, and faster: ' + J(second), second.key === 'G' && second.start === first.start + 6);
    },
  },
  // the warm-up opens with a minute of the chase, for who has learned a lesson: it starts and ends by itself, and the next part follows
  'warm-chase': {
    front: true,
    store: J({...NEW, ...through('C1'), open: 2}),
    async run(t) {
      const page = () => words(t, '#warm .tell');
      await t.tap('daily');
      await t.adv(3000);
      await t.tap('warmup');
      must('it comes first: ' + (await page()), (await page()).includes('A minute of the chase'));
      await t.tap('warmGo');
      await t.adv(500);
      must('no second tap', await t.evalIn(async () => !!(await import('/js/chase/run.js')).run));
      for (let i = 0; i < 62 && !(await shown(t, '#chase .said')); i++) await t.adv(1000);
      const said = await words(t, '#chase .said'),
        [metres] = said.match(/^\d+ metres/) || [];
      must('how far you came: ' + said, metres);
      await t.adv(5200, 'the page goes by itself');
      must('how it went: ' + (await page()), (await page()).includes(metres));
      must('and it is done', await t.evalIn(() => !!document.querySelector('#warm .today .done')));
      // the rounds by ear begin after lesson 3, so here one comes before the line to read. It has a page of its own, and is no run
      must('and what comes next: ' + (await page()), /Next, 2 of .*Play it back/s.test(await page()));
      await t.tap('warmGo');
      must('and it plays', (await stepNow(t)) === 'ear');
      await heardIt(t);
    },
  },
  // a scale against the clock: the first even sprint makes the ghost, and a faster one beats it. A wrong key costs time, and a pause does not
  // A ragged race is never the ghost, nor is one with two wrong keys. The save has a ragged one from before that rule, and it counts as none
  sprint: {
    // the left hand has its scale too
    store: J({
      ...SEASONED,
      ...through('L5a'),
      chase: {
        ...SEASONED.chase,
        // steps of 200, 1000 and 200 milliseconds
        ghost: {C: {l: [...Array(45).keys()].map(i => 14 * Math.floor((i + 1) / 3) + 2 * ((i + 1) % 3) - 2)}},
      },
    }),
    front: true,
    async run(t) {
      const said = () => words(t, '#sprint .said'),
        ghost = async () => (await saved(t)).chase.ghost.C.l,
        notes = () =>
          t.evalIn(async () => {
            const {note} = await import('/js/music.js'),
              label = document.querySelector('#sprint .boards [role=img]').getAttribute('aria-label');
            return label.match(/[A-G][#b]*\d/g).map(n => note(n).m);
          }),
        // is your rider on the road? The amp on your back has strong colours, and the road under it is grey
        rider = () =>
          t.evalIn(async () => {
            const {at, view} = await import('/js/chase/picture/view.js'),
              [x, y] = at(0, 0),
              box = [x - 0.08 * view.LANE, y - 0.58 * view.LANE, 0.16 * view.LANE, 0.2 * view.LANE],
              pen = document.querySelector('#sprint canvas').getContext('2d'),
              {data} = pen.getImageData(...box.map(v => Math.round(v * view.dots)));
            let strong = 0;
            for (let i = 0; i < data.length; i += 4) {
              const rgb = data.slice(i, i + 3);
              strong += Math.max(...rgb) - Math.min(...rgb);
            }
            return strong / (data.length / 4) > 40;
          }),
        // three rounds, a key every so many ms, or every(i) after note i. after(i): what happens once note i was played
        race = async (every, after) => {
          const round = await notes();
          for (let i = 0; i < 45; i++) {
            await t.evalIn(
              ([m, ms]) => (robot.raw([0x90, m, 80]), robot.advance(ms)),
              [round[i % 15], every.call ? every(i) : every],
            );
            await after?.(i);
          }
          await t.adv(2000, 'over');
        };
      await t.enter('daily');
      await t.tap('[data-chase]');
      await t.tap('sprint');
      must('the hand whose turn it is, and no ghost yet', /left hand.*no ghost yet/.test(await said()));
      await race(400, async i => i === 40 && must('you are on the road, with no ghost yet', await rider()));
      must(
        'the first one is the ghost: ' + (await said()),
        /^17\.6 seconds.*your ghost now.*even\./.test(await said()),
      );
      must('and three rounds for its key: ' + (await said()), /C major scale levelled up/.test(await said()));
      must('it is kept', (await ghost()).length === 45 && (await ghost()).at(-1) === 176);
      await t.press(50); // any key races again, and only the first note starts the clock
      await race(380, async i => {
        if (i === 30) {
          await t.plug(false);
          must('it says that the piano is gone', /Lost the piano/.test(await said()));
          await t.plug(true);
          await t.tap('sprintGo');
        }
        if (i !== 20) return;
        must('you are on the road beside it', await rider());
        must('you see how far it is behind', /Ghost 0\.[34] s behind/.test(await words(t, '#sprint .hud')));
        await t.press(49);
        await t.adv(600);
        await t.call('hide', true);
        await t.adv(3000);
        await t.call('hide', false);
        must('it waits while you are away', /Paused/.test(await said()));
      });
      must('a faster one beats it: ' + (await said()), /You beat your ghost by 0\.\d seconds/.test(await said()));
      must('once a day', /already went up today/.test(await said()) && (await saved(t)).keys.C.day);
      must('and is the next ghost', (await ghost()).at(-1) < 176);
      const kept = J(await ghost());
      await t.press(50);
      await race(i => (i % 3 === 1 ? 500 : 100));
      must(
        'a faster one that is ragged does not: ' + (await said()),
        /Faster than your ghost, but uneven\. Your ghost stays\..*Play a little slower/.test(await said()),
      );
      must('and the ghost is as it was', J(await ghost()) === kept);
      await t.press(50);
      await race(300, async i => {
        if (i !== 5 && i !== 20) return;
        await t.press(49);
        await t.adv(600);
      });
      must(
        'nor does one with two wrong keys: ' + (await said()),
        /but with 2 wrong keys\. Your ghost stays\./.test(await said()),
      );
      must('and the ghost is still as it was', J(await ghost()) === kept);
      await t.tap('sprintBack');
      must('back at the page of the chase', await shown(t, '#chase .said'));
      await t.tap('chaseBack');
      must('and out of it', !(await inert(t)));
    },
  },
  // the phone keeps the sound asleep, or puts it to sleep in the middle of a tune
  'sound-sleeps': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L1b');
      await t.call('sleepSound', 99);
      await t.tap('play');
      await t.adv(1200, 'asleep');
      must('it asks for one more tap', !(await running(t)) && /asleep/.test(await words(t, '#say')));
      await t.deny(0);
      await t.tap('noteGo');
      await t.play('L1b', {ledBeat: 750, max: 6});
      await t.call('sleepSound', 99);
      await t.adv(2500);
      must('it says so when the sound stops', await shown(t, '#nap'));
      await t.deny(0);
      await t.tap('#nap');
      await t.adv(100);
      must('and a tap wakes it', !(await shown(t, '#nap')));
      await t.call('freeze');
      await t.adv(2500);
      must('also when only the clock stands still', await shown(t, '#nap'));
      await t.call('phone');
      await t.tap('#nap');
      await t.adv(1500);
      must('one tap is enough on a phone, and the sign stays away', !(await shown(t, '#nap')));
      await t.call('sleepSound', 99);
      await t.adv(2500);
      await t.tap('#nap');
      await t.adv(100);
      must('it stays while the sound does not come', await shown(t, '#nap'));
      await t.tap('#nap');
      must(
        'the next tap opens the pause panel, with no sign over it',
        (await shown(t, SEL.resume)) && !(await shown(t, '#nap')),
      );
      await t.deny(0);
      await t.tap('resume');
      await t.adv(100);
      await t.call('hide', true);
      await t.call('hide', false);
      must('another app on top pauses it', await shown(t, SEL.resume));
      await t.tap('resume');
      await t.play('L1b', {ledBeat: 750});
      must('and it goes on to the end', (await screen(t)) === 'res');
    },
  },
};
// the pictures hold still, so what only moves or shows under a finger is seen here alone
SCENARIOS.styles = {full: true, store: J(NEW), run: t => t.css()};
for (const [n, size] of [
  ['390x720', UP],
  ['808x336', {width: 808, height: 336}],
  ['1440x900', WIDE],
]) {
  // every piece in the picker, drawn once
  SCENARIOS['pieces-' + n] = {
    full: true,
    store: J(FULL),
    size,
    async run(t) {
      for (const {id} of [...LESSONS, ...SONGBOOK, ...SC1, ...CH, ...READ, ...LINES, ...EARLINES]) {
        await t.evalIn(async id => (await import('/js/screens/home.js')).choose(id), id);
        await t.only('piece ' + id, ['#score', '#say']);
      }
    },
  };
  // key screens, as pictures
  SCENARIOS['pictures-start-' + n] = {
    full: true,
    size,
    async run(t) {
      await t.shot('first run piano');
      await t.tap('obPiano');
      await t.shot('dream opening');
      await toTheDream(t);
      await t.play('L1b', {beat: 750, max: 8});
      await t.shot('dream');
      await t.tap('music');
      await t.shot('dream paused');
      await t.tap('resume');
      await dream(t, () => false);
      await t.adv(5500);
      await t.tap('orchestra');
      await t.tap('scene');
      await t.shot('awake');
      await t.tap('sceneNext');
      await t.tap('scene');
      await t.shot('on the road');
      await t.tap('sceneNext');
      await t.shot('home, new');
    },
  };
  SCENARIOS['pictures-around-' + n] = {
    full: true,
    store: J(SEASONED),
    size,
    async run(t) {
      await t.shot('home');
      for (const [id, hands] of [
        ['buns', 'one hand'], // no lesson where the tune is still to pick
        ['bellsBoth', 'both hands'],
      ]) {
        await playStep(t, at(id), 0);
        await t.tap('copyNext');
        if ((await stepNow(t)) === 'whole') await t.shot('the whole tune, ' + hands);
        await t.tap('copyHome');
      }
      await playStep(t, at('C1'), 0);
      await t.adv(3500);
      await t.shot('the animation');
      await pastShow(t);
      await t.shot('what it is about');
      await t.tap('copyNext');
      await t.shot('hear it');
      await t.tap('copyNext');
      await t.shot('read it');
      await t.tap('copyNext');
      await t.tap('music');
      await t.tap('leave');
      await t.tap('bell');
      await t.shot('sound and piano');
      await t.tap('byMic');
      await t.shot('piano by microphone');
      await t.tap('profile');
      await t.shot('profile');
      await t.evalIn(async () => (await import('/js/screens/rehearse.js')).openRehearsal());
      await t.shot('rehearsal');
      await t.tap('[data-list=pieces]');
      await t.shot('songbook');
    },
  };
  // the animations of the first two lessons on a minor key, each at the end of its first half and of its second
  SCENARIOS['pictures-minor-' + n] = {
    full: true,
    store: J(SEASONED),
    size,
    async run(t) {
      for (const [id, what, first, second] of [
        ['L9a', 'from C and from A', 4900, 5300],
        ['Am1', 'without and with G sharp', 4400, 5200],
      ]) {
        await playStep(t, at(id), 0);
        for (const [ms, half] of [
          [first, 'first'],
          [second, 'second'],
        ]) {
          await t.adv(ms);
          must('the animation still plays', (await stepNow(t)) === 'watch');
          await t.shot(`${what}, ${half} half`);
        }
        await t.tap('copyHome');
      }
    },
  };
  SCENARIOS['pictures-play-' + n] = {
    full: true,
    store: J({...FULL, flag: {}}),
    size,
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await t.shot('scale waiting');
      await t.play('scale1', {max: 3, slips: {2: 'wrong3'}});
      await t.shot('after a wrong key');
      await t.tap('music');
      await t.shot('pause, scale');
      await t.tap('leave');
      await choose(t, 'L1b');
      await t.tap('play');
      await t.adv(1200);
      await t.shot('count-in');
      await t.play('L1b', {ledBeat: 750, max: 7});
      await t.shot('tune');
      await t.tap('music');
      await t.shot('pause, tune');
      await t.tap('resume');
      await t.play('L1b', {ledBeat: 750});
      await t.adv(300);
      await t.shot('new member');
      await skipScene(t);
      await t.shot('result');
    },
  };
  SCENARIOS['pictures-gig-' + n] = {
    full: true,
    store: J(FULL),
    size,
    async run(t) {
      await playGig(t, 0);
      await t.play('L1b', {ledBeat: 1071, max: 8, slips: {3: 'miss', 5: 'miss'}});
      await t.shot('gig');
      await t.play('L1b', {ledBeat: 1071});
      await t.adv(2000);
      await t.play('L2b', {ledBeat: 953});
      await t.adv(300);
      await t.shot('gig applause');
      await clapped(t);
      await t.shot('gig result');
    },
  };
}
