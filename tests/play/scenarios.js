// What the tests play. Each scenario starts from a fresh browser and stands alone. t is the helper made in record.js.
// store: the saved data to start with. size: the window (808 by 336 if left out). calm: the phone asks for no motion. cfg: what the fake phone has.
// slow: ms before MIDI and the microphone answer. bleFails: how each try for a Bluetooth keyboard fails. iphone: write down the audio session.
// quiet: leave the sounds out of the snapshot. road: write the stops of the road in the snapshot. full: only for npm run compare.
import {SEL} from './selectors.js';
import {byId, lengths, LESSONS, nextPart, PARTS, VENUE} from './content.js';
const J = o => JSON.stringify(o),
  UP = {width: 390, height: 720},
  WIDE = {width: 1440, height: 900};
const NEW = {v2: 1, ob: 1, piece: 'L1', names: 'after', best: {}, read: {}};
const SEASONED = {
  ...NEW,
  piece: 'L2',
  band: 'The Tests',
  aud: {play: 'L4', rp: 1},
  rp: 1,
  best: {C1: 80, G1: 70, L1b: 80, chC: 60, L1a: 60},
  read: {C4: 1.1, 'F#4': 4, G2: 6},
  done: {L1: 1},
  fin: {L1b: 1},
  pd: {L1: {0: 1, 1: 1, 2: 1}, L2: {0: 1}},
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
const FULL = {...SEASONED, flag: {beat: 1, chords: 1, scales: 1}, star: {gig0: 2}, open: VENUE.length - 1};
// after a dream, with nobody in the band yet
const DREAMT = {
  ...NEW,
  band: 'The Tests',
  piece: 'L11',
  aud: {play: 'L11', rp: 2},
  rp: 2,
  open: 2,
  star: {},
  first: 'L8c',
};
const choose = (t, id) => t.set('piece', id);
// on the road: make a stop the big one if it is not, and play it, or one step of it
const bigStop = async (t, id) => (await t.all(SEL.big, 'stop'))[0] === id || (await t.tap(SEL.stop(id)));
const playStop = async (t, id) => {
  await bigStop(t, id);
  await t.tap('big');
};
const playStep = async (t, id, k) => {
  await bigStop(t, id);
  await t.tap('more');
  await t.tap(SEL.step(k));
};

// past the three steps that show a new lesson, to its first piece: two taps on the arrow
const past = async t => {
  await t.tap('copyNext');
  await t.tap('copyNext');
};

const OFF = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(n => [n, 'wrong'])); // some are lost where the key above is the note before
// the opening theme is not waited for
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
const findLevel = async t => {
  await t.tap('gear');
  await t.tap('menuStats');
  await t.tap('findLevel');
};
const saved = (t, k) => t.evalIn(k => JSON.parse(localStorage['band-game-2'])[k], k);
const bigOne = async t => (await t.all(SEL.big, 'stop'))[0];

// ---------- you and the band on the stage: these stop the scenario when something is not as it should be ----------
const must = (what, ok) => {
  if (!ok) throw new Error('on the stage: ' + what);
};
const groupsIn = t => t.evalIn(() => document.querySelectorAll('#ob .gr.in').length);
const handsDown = t => t.evalIn(() => document.querySelectorAll('#you [class^=b-key]:not([visibility=hidden])').length);
// everybody who joined, and you, wholly on the stage and clear of the pause button and the keyboard picture; the others not shown
const allInSight = async (t, joined) => {
  const out = await t.evalIn(() => {
    const box = s => document.querySelector(s).getBoundingClientRect(),
      st = box('#stage'),
      over = [box('#pz'), box('#keys')].filter(b => b.width);
    return ['you', 'p0', 'p1', 'p2'].map(id => {
      const b = box('#' + id);
      if (!b.width) return 'away';
      const inside = b.left >= st.left && b.right <= st.right && b.top >= st.top - 1 && b.bottom <= st.bottom + 6;
      return inside && !over.some(o => o.left < b.right && o.right > b.left && o.top < b.bottom && o.bottom > b.top);
    });
  });
  must(
    `in sight ${out}, joined ${joined}`,
    out.every((x, i) => (i <= joined ? x === true : x === 'away')),
  );
};
const shown = (t, s) => t.evalIn(s => !!document.querySelector(s)?.checkVisibility(), s);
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
// the lessons up to number n, all done
const doneTo = n => ({
  done: Object.fromEntries(Array.from({length: n}, (_, i) => ['L' + (i + 1), 1])),
  pd: {},
});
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

// ---------- hear it, copy it, read it ----------
const mustCopy = (what, ok) => {
  if (!ok) throw new Error('hear it, copy it, read it: ' + what);
};
const stepNow = t =>
  t.evalIn(() => {
    const c = document.querySelector('#copy');
    return c.hidden ? 'away' : c.dataset.step;
  });
// wait until the game has played its bit
const heardIt = async t => {
  for (let i = 0; i < 40 && (await stepNow(t)) === 'ear'; i++) await t.evalIn(() => robot.advance(250));
  mustCopy('after the bit it is your turn', (await stepNow(t)) === 'hand');
  await t.adv(0, 'your turn');
};
// one after the other, without a checkpoint for each
const notes = (t, ...keys) =>
  t.evalIn(async keys => {
    for (const m of keys) {
      await robot.press(m);
      await robot.advance(300);
    }
  }, keys);
const lit = t => t.evalIn(() => !!document.querySelector('#copy .keys [fill="#f2577f"]'));
const running = t => t.evalIn(() => document.body.classList.contains('run'));
// the music fills the page and the keyboard picture, when it is up, lies clear of the note you are on
const alone = async (t, keysUp) => {
  const [stage, keys, clear, wide] = await t.evalIn(() => {
    const box = s => document.querySelector(s).getBoundingClientRect(),
      k = box('#keys'),
      n = box('#score .ev.now'),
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

// ---------- the world tour: every new tune from the first note to the last, in both lead modes, and nothing may go wrong ----------
// what the game says about the run that just ended, in numbers. A line and a tune say it in different words.
const resultOf = t =>
  t.evalIn(() => {
    const said = ['big', 'small'].map(id => document.getElementById(id).textContent).join(' '),
      n = re => +(said.match(re)?.[1] ?? NaN);
    return {
      slips: n(/(\d+) slips?/),
      laps: n(/^(\d+) laps/),
      steady: n(/(\d+)% steady/),
      first: n(/(\d+)% right first time/),
      stars: document.querySelectorAll('#res [aria-label$=": star"]').length,
    };
  });
// one run of a piece, as printed. me: you lead. o: more for the robot, as in page.js
const run = async (t, id, me, o = {}) => {
  const p = byId(id),
    ms = 60000 / p.bpm;
  await t.evalIn(o => robot.play(o), {dur: lengths(p), beat: ms, ledBeat: ms, every: 1e9, ...o});
  await t.adv(300);
};
const playsThrough = async (t, l, k, me) => {
  const p = l.parts[k],
    {id} = p;
  await playStep(t, l.id, k);
  if (me && !p.loop) {
    await t.tap('pauseBtn');
    await t.tap('youLead');
    await t.tap('resume');
  }
  await run(t, id, me);
  const r = await resultOf(t),
    right = p.line ? r.first === 100 : p.loop ? r.laps === 6 : p.read ? r.slips === 0 : r.slips === 0 && r.steady >= 90;
  if (!right || r.stars < 3) throw new Error(`${id}, ${me ? 'you lead' : 'the band leads'}: ${J(r)}`);
};
const tour = v => ({
  quiet: true,
  store: J(FULL),
  async run(t) {
    for (const l of LESSONS.filter(l => VENUE[v].ids.includes(l.id)))
      for (const [k, p] of l.parts.entries())
        for (const me of !p.ev ? [] : p.loop ? [true] : [false, true]) {
          await playsThrough(t, l, k, me);
          await t.cp(`${p.id} ${me ? 'you lead' : 'the band leads'}`);
          await t.tap('homeBtn');
        }
    await t.reload();
    await playStop(t, 'gig' + v);
    for (const id of VENUE[v].gig) {
      await run(t, id);
      await t.adv(1700, id);
    }
    must('three stars for a clean gig', (await resultOf(t)).stars === 3);
  },
});

export const SCENARIOS = {
  'copy-right': {
    store: J(NEW),
    async run(t) {
      await t.tap('big');
      mustCopy('a new lesson begins with it', (await stepNow(t)) === 'ear');
      await heardIt(t);
      await notes(t, 60, 62, 64, 65);
      await t.adv(700, 'copied');
      mustCopy('then the notes are on the staff', (await stepNow(t)) === 'page');
      await notes(t, 60, 62, 64, 65);
      await t.adv(900, 'read');
      mustCopy('and then the first step starts', (await stepNow(t)) === 'away' && (await running(t)));
      await t.play('L1a', {max: 2});
      await t.tap('pauseBtn');
      await t.tap('hand');
      await t.adv(1500, 'the hand again');
      await t.tap('handShown');
      await t.tap('leave');
      await t.tap('big');
      mustCopy('it does not come twice', (await stepNow(t)) === 'away' && (await running(t)));
    },
  },
  // a wrong key plays the bit again, three light the keys. On the staff the note stays until it is right. An octave off is fine.
  'copy-wrong': {
    store: J(NEW),
    size: UP,
    async run(t) {
      await t.tap('big');
      await heardIt(t);
      for (let i = 1; i <= 3; i++) {
        await notes(t, 60, 61);
        await t.adv(700, `wrong ${i}`);
        mustCopy('the bit plays again', (await stepNow(t)) === 'ear');
        await heardIt(t);
        mustCopy('keys light up after three tries', (await lit(t)) === i > 2);
      }
      await notes(t, 72, 74, 76, 77);
      await t.adv(700, 'copied an octave higher');
      await notes(t, 60, 61, 61, 61);
      mustCopy('three wrong keys on the staff light the key', (await lit(t)) && (await stepNow(t)) === 'page');
      await t.adv(0, 'help on the staff');
      await t.tap('copyEar');
      await heardIt(t);
      await t.tap('copyNext');
      await notes(t, 60, 62, 64, 65);
      await t.adv(900, 'read');
      mustCopy('done', (await stepNow(t)) === 'away' && (await running(t)));
    },
  },
  // left with the house, and gone past with the arrow
  'copy-skip': {
    store: J(NEW),
    async run(t) {
      await t.tap('big');
      await t.tap('copyHome');
      mustCopy('the house leaves', (await stepNow(t)) === 'away' && !(await running(t)));
      await t.tap('big');
      mustCopy('it comes again when it was left', (await stepNow(t)) === 'ear');
      await past(t);
      mustCopy('the arrow leads to the first step', (await stepNow(t)) === 'away' && (await running(t)));
      await t.tap('pauseBtn');
      await t.tap('leave');
      await choose(t, 'L2');
      await t.tap('play');
      mustCopy('Play starts it too', (await stepNow(t)) === 'ear');
      await t.plug(false);
      mustCopy('a lost piano ends it', (await stepNow(t)) === 'away');
    },
  },
  // a chord counts when all its keys were played, in any order
  'copy-chord': {
    store: J({...FULL, piece: 'L6'}),
    async run(t) {
      await choose(t, 'L6');
      await t.tap('play');
      await heardIt(t);
      await notes(t, 55, 48);
      mustCopy('two of three keys are not the chord', (await stepNow(t)) === 'hand');
      await notes(t, 52);
      await t.adv(700, 'copied');
      mustCopy('the chord is copied', (await stepNow(t)) === 'page');
      await notes(t, 48, 52, 55);
      await t.adv(900, 'read');
      mustCopy('done', (await stepNow(t)) === 'away' && (await running(t)));
    },
  },
  // two hands: lesson 3 told to take its bit from its tune
  'copy-two-hands': {
    store: J({...FULL, piece: 'L3'}),
    async run(t) {
      await t.evalIn(async () => {
        const {LESSONS} = await import('/js/content/lessons.js');
        LESSONS[2].hear = {part: 2, n: 4};
      });
      await choose(t, 'L3');
      await t.tap('play');
      await heardIt(t);
      await notes(t, 48, 64, 64, 65, 67);
      await t.adv(700, 'copied');
      mustCopy('both hands copied', (await stepNow(t)) === 'page');
      await notes(t, 64, 48, 64, 65, 67);
      await t.adv(900, 'read');
      mustCopy('done', (await stepNow(t)) === 'away' && (await running(t)));
    },
  },
  // the microphone hears single notes; a long silence plays the bit again
  'copy-microphone': {
    store: J(NEW),
    cfg: {midi: false, mic: true},
    calm: true,
    async run(t) {
      await t.tap('big');
      await t.adv(1600, 'quiet');
      await heardIt(t);
      await t.adv(8500, 'nothing played');
      mustCopy('silence plays the bit again', (await stepNow(t)) === 'ear');
      await heardIt(t);
      await t.adv(600);
      await notes(t, 60, 62, 64, 65);
      await t.adv(1200, 'copied');
      mustCopy('copied over the microphone', (await stepNow(t)) === 'page');
      await notes(t, 60, 62, 64, 65);
      await t.adv(3000, 'read');
      mustCopy('done', (await stepNow(t)) === 'away' && (await running(t)));
    },
  },
  // saves from before: a lesson that was begun or done goes straight to its step
  'copy-old-saves': {
    store: J({...SEASONED, done: {L1: 1, L2: 1}, pd: {L3: {0: 1}}, piece: 'L3'}),
    async run(t) {
      await t.tap('big');
      mustCopy('not in a lesson that was begun', (await stepNow(t)) === 'away' && (await running(t)));
      await t.tap('pauseBtn');
      await t.tap('leave');
      await playStop(t, 'L1');
      mustCopy('nor in one that was done', (await stepNow(t)) === 'away' && (await running(t)));
    },
  },
  // a reading line has the screen to itself, at every size, and gives it back
  'music-alone': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'ln0r');
      await t.tap('play');
      for (const size of [
        [390, 720],
        [1325, 1214],
        [808, 336],
      ]) {
        await t.resize(...size);
        await alone(t, false);
      }
      await t.tap('pauseBtn');
      await t.tap('leave');
      await choose(t, 'r-treble'); // a drill waits, and shows the keys after a few misses
      await t.tap('play');
      for (const k of [4, 5]) {
        await t.play('drill', {max: k, dur: [1]});
        await t.evalIn(() => robot.advance(700));
        const next = await t.evalIn(() => robot.read(robot.at())[0]);
        await notes(t, next + 1, next + 1, next + 1);
        await alone(t, true);
      }
      await t.tap('pauseBtn');
      await t.tap('leave');
      await choose(t, 'C1');
      await t.tap('play');
      must('laps keep the band', await t.evalIn(() => document.querySelector('#stage > svg').checkVisibility()));
    },
  },
  // off-beats late: the hats and your notes, with the band leading and with you leading. Even eighths are right notes, but not as steady.
  swing: {
    store: J(FULL),
    async run(t) {
      const ms = 60000 / byId('L24b').bpm,
        dur = lengths(byId('L24b')),
        steady = async o => {
          await run(t, 'L24b', false, o);
          const r = await resultOf(t);
          must('no slips', r.slips === 0);
          return r.steady;
        };
      await choose(t, 'L24b');
      await t.tap('play');
      await t.play('drill', {ledBeat: ms, dur, max: 12, every: 12});
      must('swung, the band leads', (await steady()) >= 95);
      await t.tap('play');
      await t.tap('pauseBtn');
      await t.tap('youLead');
      await t.tap('resume');
      await t.play('drill', {beat: ms, dur, max: 12, every: 12});
      await steady(); // the robot takes a breath between two calls, so this run is not steady
      await t.tap('play');
      must('swung, you lead', (await steady()) >= 95);
      await t.tap('play');
      must('even eighths', (await steady({dur: byId('L24b').ev.map(e => e.d)})) < 80);
    },
  },
  // the band's bars: any key may sound there and nobody minds
  calls: {
    store: J(FULL),
    async run(t) {
      const p = byId('L23b'),
        ms = 60000 / p.bpm,
        o = {dur: lengths(p), beat: ms, ledBeat: ms, every: 4};
      const noise = async n => {
        must('the band has its turn', await t.evalIn(() => robot.advance(8000, () => robot.has('#stage.call'))));
        must('no note asks for a key', await t.evalIn(() => !robot.has('.ev.now')));
        await t.cp('the band plays, ' + n);
        for (const m of [60, 61, 66]) await t.press(m);
      };
      for (const me of [false, true]) {
        await choose(t, 'L23b');
        await t.tap('play');
        if (me) {
          await t.tap('pauseBtn');
          await t.tap('youLead');
          await t.tap('resume');
        }
        for (let i = 0; i < 4; i++) {
          await noise(i + 1);
          await t.play('drill', {...o, max: [4, 5, 5, 6][i]});
        }
        await t.adv(300, 'after');
        must('no slips', (await resultOf(t)).slips === 0);
      }
    },
  },
  // a solo: only the right hand plays, notes of the scale and others, and the left hand is left out
  jam: {
    store: J(FULL),
    async run(t) {
      const ms = 60000 / byId('L23c').bpm;
      const solo = async () => {
        for (let i = 0; (await t.evalIn(() => robot.has('#stage.jam'))) && i < 200; i++) {
          await t.evalIn(m => robot.press(m, 80, 100), [60, 63, 65, 66, 61, 70, 72, 75][i % 8]);
          await t.adv(40);
          if (i === 9) must('a right key brings a hand down', (await handsDown(t)) === 1);
          await t.adv(ms / 2 - 140);
          if (i === 20) await t.cp('in the solo');
        }
      };
      const lit = () => t.evalIn(() => document.querySelector('#keys').textContent.split('•').length - 1);
      for (const me of [false, true]) {
        await choose(t, 'L23c');
        await t.tap('play');
        if (me) {
          await t.tap('pauseBtn');
          await t.tap('youLead');
          await t.tap('resume');
          await t.adv(500);
          await t.press(48); // the first low note sets it going
        } else await t.adv(5 * ms);
        await t.adv(ms);
        must('the keys of the solo are lit', (await lit()) === 12);
        await solo();
        must('the keys go when it is over', !(await t.evalIn(() => document.querySelector('#keys').checkVisibility())));
        await t.cp('the solo is over');
        await t.evalIn(() => Promise.all([robot.press(48), robot.press(60)]));
        await t.adv(300, 'after');
        must('no slips', (await resultOf(t)).slips === 0);
      }
    },
  },
  'tour-jazz': tour(5),
  'tour-pop': tour(6),
  'tour-classical': tour(7),

  // ---------- first visit ----------
  styles: {full: true, store: J(NEW), run: t => t.css()},
  'first-run': {
    size: UP,
    async run(t) {
      await t.tap('obPiano');
      await t.fill('obNameField', '  The <b>Fire</b> & Co  ');
      await t.call('enter', SEL.obNameField);
      await toTheDream(t);
      await t.play('L1b', {max: 4, every: 2, beat: 750});
      await t.tap('music');
      await t.tap('leave');
      await t.reload();
    },
  },
  'first-run-skip': {
    async run(t) {
      for (let i = 0; i < 3; i++) await t.tap('obSkip');
      await t.reload();
      await t.tap('big');
      await past(t);
      await t.adv(500);
      await t.tap('music');
      await t.tap('leave');
    },
  },
  // ---------- the dream: played well, by a key, badly, and left ----------
  'dream-well': {
    async run(t) {
      await t.tap('obPiano');
      await t.tap('obName');
      await t.press(60);
      await t.adv(500, 'a key starts it');
      await t.press(62); // too soon to be meant for the orchestra
      must('the orchestra plays on', await shown(t, SEL.orchestra));
      await t.adv(10400, 'the theme');
      must('all four groups', (await groupsIn(t)) === 4);
      await t.adv(800, 'the first part');
      must('it goes on by itself', !(await shown(t, SEL.orchestra)));
      const ids = await dream(t, () => true);
      must(`the hardest parts, ${ids}`, ids.join() === 'L1b,L3b,L14b,L16a,D1,D,3,L19b');
      await t.adv(5800, 'the end of the theme, and applause');
      await t.adv(3000, 'waking');
      must('no next button while the scene moves', !(await shown(t, SEL.sceneNext)));
      await t.adv(8000, 'awake');
      await t.tap('sceneNext');
      await t.adv(300, 'the road');
      must('first the tune for the drummer', (await bigOne(t)) === 'first');
    },
  },
  'dream-half': {
    store: J(SEASONED),
    size: UP,
    async run(t) {
      await findLevel(t);
      await toTheDream(t);
      await dream(t, id => ['L1b', 'C1', 0].includes(id));
      await t.press(60);
      await t.adv(1000, 'a key skips the end of the theme');
      await t.press(60);
      await t.adv(1000, 'a key skips the scene');
      await t.press(60);
      await t.adv(100, 'a key moves on');
      must('no tune for the drummer, who is in', (await bigOne(t)) === 'L4');
    },
  },
  // nothing goes well: four parts, and the same end as for everyone
  'dream-badly': {
    store: J(NEW),
    async run(t) {
      await findLevel(t);
      await toTheDream(t);
      const ids = await dream(t, () => false);
      must('four parts', ids.join() === 'L1b,chC,C1,0');
      await t.adv(3000, 'the end of the theme');
      must('the whole orchestra', (await groupsIn(t)) === 4);
      must('no applause yet', !(await t.evalIn(() => robot.has('.crowd.on'))));
      await t.adv(2500, 'applause');
      must('applause', await t.evalIn(() => robot.has('.crowd.on')));
      await t.adv(2000, 'waking');
      await skipScene(t);
      must('level 1', (await saved(t, 'aud')).play === 'L1');
      must('nobody joined', J(await saved(t, 'flag')) === '{}');
      await t.reload();
    },
  },
  // no piano: the first part waits for the Play button. The sound asleep: the hall waits for a tap.
  'dream-waits': {
    store: J(NEW),
    cfg: {midi: false},
    async run(t) {
      await findLevel(t);
      await t.tap('obDream');
      await t.adv(1500, 'no piano');
      must('the hall is gone', !(await shown(t, SEL.obDream)));
      await t.plug(true);
      await t.tap('play');
      await t.play('L1b', {max: 3, beat: 750});
      await t.tap('pauseBtn');
      await t.tap('leave');
      await findLevel(t);
      await t.call('sleepSound', 9);
      await t.press(60);
      await t.adv(1500, 'the sound is asleep');
      must('the hall waits', await shown(t, SEL.obDream));
      await t.deny(0);
      await t.tap('obDream');
      await t.adv(900);
      must('a tap wakes the orchestra', await shown(t, SEL.orchestra));
    },
  },
  // every place the dream can put you, with the parts that go well, and your first tune there
  'dream-placings': {
    quiet: true,
    store: J(NEW),
    async run(t) {
      const easy = ['C1', 'D1', 'chC', 'chG', 0, 1];
      for (const [lesson, tune, good] of [
        ['L1', 'L1b', ['L1b', 'L3b', 'chC']],
        ['L4', 'L2b', ['L1b', 'L3b', 'C1', 'D1']],
        ['L7', 'L3b', easy],
        ['L11', 'L8c', ['L1b', 'L3b', ...easy]],
        ['L14', 'L7b', ['L1b', 'L3b', 'D', ...easy]],
        ['L15', 'L14b', ['L1b', 'L3b', 'L14b', ...easy]],
        ['L16', 'L14b', ['L1b', 'L3b', 'L14b', 'D', ...easy]],
        ['L17', 'L14b', ['L1b', 'L3b', 'L14b', 'D', 'L16a', ...easy]],
        ['L20', 'L16b', ['L1b', 'L3b', 'L14b', 'D', 'L16a', 'L19b', ...easy]],
      ]) {
        await findLevel(t);
        await toTheDream(t);
        await dream(t, id => good.includes(id));
        await t.adv(1000);
        await t.tap('orchestra');
        await skipScene(t);
        must(`${lesson} is the place`, (await saved(t, 'aud')).play === lesson);
        must(`${lesson} is open`, (await saved(t, 'open')) === VENUE.findIndex(v => v.ids.includes(lesson)));
        must('first the tune for the drummer', (await bigOne(t)) === 'first' && (await saved(t, 'piece')) === tune);
      }
    },
  },
  // ---------- the first tune after the dream, which brings the drummer ----------
  'first-tune': {
    road: true,
    store: J(DREAMT),
    async run(t) {
      await t.tap('big');
      await t.play('drill', {ledBeat: 667, dur: lengths(byId('L8c')), every: 40});
      await t.adv(300, 'the drummer');
      await skipScene(t);
      await t.tap('play');
      must('home goes on to the lesson of the dream', (await bigOne(t)) === 'L11');
      must('the stop of the tune is gone', !(await shown(t, SEL.stop('first'))));
      await t.reload();
      must('and stays there', (await bigOne(t)) === 'L11');
    },
  },
  // the drummer does not come: one try is enough, or a tap on another stop. The next visit begins with the tune again.
  'first-tune-missed': {
    road: true,
    store: J({...DREAMT, names: 'off'}),
    size: UP,
    async run(t) {
      const rough = Object.fromEntries([3, 9, 15, 21, 27].map(n => [n, 'miss']));
      await t.tap('big');
      await t.play('drill', {ledBeat: 667, dur: lengths(byId('L8c')), every: 40, slips: rough});
      await t.adv(300, 'nobody joins');
      must('nobody joined', J(await saved(t, 'flag')) === '{}');
      await t.tap('play');
      must('home goes on', (await bigOne(t)) === 'L11');
      await t.tap(SEL.stop('first')); // still there
      await t.tap(SEL.stop('L2'));
      await t.tap('gear');
      await t.tap('menuStats');
      await t.tap('homeBtn');
      must('home stays where you went', (await bigOne(t)) === 'L2');
      await t.reload();
      must('offered again', (await bigOne(t)) === 'first');
      await t.tap('big');
      await t.adv(1000);
      await t.tap('pauseBtn');
      await t.tap('leave');
      must('a try cut short is a try', (await bigOne(t)) === 'L2');
      await t.reload();
      await t.tap(SEL.stop('L1'));
      await t.tap('big');
      await t.tap('copyHome');
      must('so is a tap on any other stop', (await bigOne(t)) === 'L1');
    },
  },
  'dream-left': {
    store: J(SEASONED),
    async run(t) {
      await t.tap('gear');
      await t.tap('menuStats');
      await t.tap('findLevel');
      await t.tap('obSkip');
      await t.tap('gear');
      await t.tap('menuStats');
      await t.tap('findLevel');
      await toTheDream(t);
      await t.play('L1b', {beat: 750});
      await t.adv(400, 'between two');
      await t.tap('music');
      await t.tap('restart');
      await t.adv(1300, 'from the top');
      await t.play('L1b', {max: 5});
      await t.tap('pauseBtn');
      await t.tap('leave');
    },
  },
  // ---------- around the playing ----------
  home: {
    road: true,
    store: J(SEASONED),
    size: UP,
    async run(t) {
      await t.fill('homeName', 'New name');
      await t.tap(SEL.stop('L4'));
      await t.tap('big');
      await past(t);
      await t.tap('pauseBtn');
      await t.tap('leave');
      await t.tap(SEL.stop('L2'));
      await t.tap('big');
      await t.tap('pauseBtn');
      await t.tap('leave');
      await t.tap('gear');
      await t.tap('menuStats');
      await t.tap(SEL.key('G'));
      await t.tap('gear');
      await t.tap('menuStats');
      await t.tap(SEL.key('Bbm'));
      await t.tap('gear');
      await t.tap('menuStats');
      await t.tap('homeBtn');
      await t.tap('gear');
      await t.tap('menuSongs');
      await t.tap('homeBtn');
      await t.tap('gear');
      for (let i = 0; i < 3; i++) await t.tap('menuNames');
      await t.tap('menuEar');
      await t.tap('menuEar');
      await t.tap('gear');
    },
  },
  'stats-new': {
    store: J(NEW),
    size: WIDE,
    async run(t) {
      await t.tap('gear');
      await t.tap('menuStats');
    },
  },
  // every stop of the road, and every step of the lessons, whatever they are
  road: {
    road: true,
    store: J({...SEASONED, piece: 'L1', star: {}, open: VENUE.length - 1}),
    async run(t) {
      for (const id of await t.all('[data-stop]', 'stop')) {
        await bigStop(t, id);
        if (id.startsWith('gig')) continue;
        await t.tap('more');
        for (const k of await t.all('#steps [data-step]', 'step')) {
          await (k === '-1' ? t.tap(SEL.step(k)) : playStep(t, id, k));
          if (k !== '-1') await t.tap('pauseBtn');
          await t.tap(k === '-1' ? 'copyHome' : 'leave');
        }
      }
    },
  },
  resize: {
    store: J(FULL),
    async run(t) {
      await t.resize(390, 720);
      await t.tap('gear');
      await t.tap('menuStats');
      await t.resize(808, 336);
      await choose(t, 'L3b');
      await t.resize(1440, 900);
      await t.tap('play');
      await t.play('L3b', {max: 9, every: 4, ledBeat: 857});
      await t.resize(390, 720);
      await t.play('L3b', {max: 9, ledBeat: 857});
      await t.tap('music');
      await t.tap('leave');
    },
  },
  // ---------- lesson 1 ----------
  'lesson1-right': {
    store: J(NEW),
    async run(t) {
      await playStep(t, 'L1', 0);
      await t.play('L1a', {beat: 1000});
      await t.tap('play');
      await t.play('line', {beat: 900});
      await t.tap('play');
      await t.play('L1b', {beat: 750, vel: 110});
      await t.adv(1000, 'after');
      await skipScene(t);
      await t.tap('homeBtn');
    },
  },
  'lesson1-wrong': {
    store: J(NEW),
    size: UP,
    async run(t) {
      await playStep(t, 'L1', 0);
      await t.play('L1a', {
        beat: 1000,
        slips: {1: 'wrong', 3: 'octave', 5: 'wrong3', 7: 'octave3', 9: 'stall', 11: 'skip', 13: 'late'},
      });
      await t.tap('again');
      await t.play('L1a', {max: 3});
      await t.tap('music');
      await t.tap('restart');
      await t.play('L1a', {shift: 12, beat: 800});
    },
  },
  'names-off': {
    store: J({...FULL, names: 'off', mode: {C1: {me: 1}}}),
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await t.play('scale1', {max: 9, slips: {2: 'wrong3', 5: 'stall'}});
      await t.press(84);
      await t.adv(500, 'ended by a top key');
    },
  },
  // ---------- the stage ----------
  'you-on-stage': {
    store: J({...NEW, mode: {C1: {me: 1}}}),
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await allInSight(t, 0);
      must('nothing changes while the game waits for you', (await changes(t)) === 0);
      await t.press(62);
      await t.adv(40);
      must('a wrong key moves no hand', (await handsDown(t)) === 0);
      await t.adv(400);
      await t.press(60);
      await t.adv(40);
      must('a right key brings one hand down', (await handsDown(t)) === 1);
      await t.adv(400);
      must('and it comes up again', (await handsDown(t)) === 0);
      await t.tap('pauseBtn');
      await t.tap('skip');
      await t.adv(40);
      must('a skipped note moves no hand', (await handsDown(t)) === 0);
      await t.tap('music');
      await t.tap('leave');
      await choose(t, 'r-treble');
      await t.tap('play');
      must('nor while a reading drill waits', (await changes(t)) === 0);
    },
  },
  'you-on-stage-calm': {
    store: J({...FULL, mode: {C1: {me: 1}}}),
    calm: true,
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await t.press(60);
      await t.adv(40);
      must('no hand moves when the phone asks for no motion', (await handsDown(t)) === 0);
    },
  },
  // ---------- reading ----------
  'reading-line': {
    store: J({...SEASONED, rp: 0}),
    async run(t) {
      await choose(t, 'ln0r');
      await t.tap('play');
      await t.play('line');
      await t.tap('play');
      await t.play('line'); // the second good one: a step harder, so the next one moves
      await choose(t, 'ln2l');
      await t.tap('play');
      await t.play('line', {slips: {4: 'wrong', 8: 'octave'}});
      await choose(t, 'ln3r');
      for (let k = 0; k < 2; k++) {
        await t.tap('play');
        await t.play('line', {slips: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => [n, 'miss']))});
      }
    },
  },
  // the drummer does not wait, a tap too many on one key is a slip, and a pause counts in again
  'reading-tap': {
    store: J({...SEASONED, rp: 0, rs: [2, 0]}),
    async run(t) {
      await choose(t, 'ln1r');
      await t.tap('play');
      await t.play('line', {max: 1});
      await t.adv(200);
      await t.press(67); // once more, before the next note is due
      await t.tap('pauseBtn');
      await t.tap('resume');
      await t.play('line'); // all right this time, but that tap still counts
      must('a tap too many is a slip', (await resultOf(t)).first < 100);
      await t.tap('play');
      await t.play('line', {shift: 12}); // a keyboard set an octave higher
      must('another octave is fine', (await resultOf(t)).first === 100);
    },
  },
  'reading-drill': {
    store: J(SEASONED),
    size: UP,
    async run(t) {
      await choose(t, 'r-both');
      await t.tap('play');
      await t.play('drill', {beat: 1300, slips: {6: 'wrong', 9: 'octave'}});
      await t.tap('play');
      await t.play('drill', {beat: 900, max: 5});
      await t.tap('music');
      await t.tap('leave');
      await choose(t, 'r-treble');
      await t.tap('play');
      await t.notes('first note twice an octave low', 2);
      await t.play('drill', {beat: 900, shift: -12});
      await choose(t, 'r-bass');
      await t.tap('play');
      await t.play('drill', {beat: 1800});
    },
  },
  // ---------- scales and chords ----------
  // the drummer sets the speed. Steady laps: the bass, the guitar, a fill, your solo, and a faster band next time.
  // Then ragged ones: a note missed, uneven steps, and the band thins out and slows down. Three slips in a lap: you practise that spot.
  'scale-ladder': {
    store: J(FULL),
    async run(t) {
      const uneven = n => Object.fromEntries(Array.from({length: 7}, (_, i) => [n + 2 * i + 1, 'late:140']));
      await choose(t, 'C1');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 857, every: 5});
      await t.adv(300, 'six steady laps');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 810, every: 5, max: 90, slips: {20: 'miss', ...uneven(45), ...uneven(60)}});
      await t.adv(300, 'slower');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 857, beat: 1000, every: 5, max: 40, slips: {4: 'miss', 5: 'miss', 6: 'miss'}});
      await t.tap('music');
      await t.tap('faster');
      await t.tap('resume');
      await t.play('scale1', {ledBeat: 810, max: 20});
      await t.tap('music');
      await t.tap('youLead');
      await t.tap('resume');
      await t.play('scale1', {beat: 800, max: 20});
      await t.press(96);
      await t.adv(300, 'your own speed');
    },
  },
  // the band in a key at level 3 and one at level 4, which has the long solo. A key grows once a day, and has its rings on the stats page
  'keys-grow': {
    store: J({
      ...FULL,
      keys: {C: {level: 3, day: '2026-01-14'}, G: {level: 4, day: '2026-01-02'}, Am: {level: 2, day: '2026-01-10'}},
    }),
    async run(t) {
      await choose(t, 'C1');
      for (const again of [false, true]) {
        await t.tap('play');
        await t.play('scale1', {ledBeat: again ? 810 : 857, every: 15, max: 62});
        await t.press(84);
        await t.adv(300, again ? 'the same day' : 'grown');
      }
      await t.tap('gear');
      await t.tap('menuStats');
      await t.adv(300, 'rings');
      await choose(t, 'G1');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 857, every: 15, max: 100});
      await t.press(96);
      await t.adv(300, 'fully grown');
    },
  },
  // a pause in the solo: it goes on where it was, and the scale comes back on the beat
  'solo-paused': {
    store: J(SEASONED),
    async run(t) {
      await choose(t, 'G1');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 857, max: 30});
      await t.adv(3000, 'solo');
      await t.tap('music');
      await t.adv(1000);
      await t.tap('resume');
      await t.play('scale1', {ledBeat: 857, max: 16});
      await t.press(96);
      await t.adv(300, 'three laps');
    },
  },
  'scale-solo': {
    store: J({...SEASONED, mode: {C1: {me: 1}}}),
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await t.play('scale1', {beat: 700, slips: {40: 'wrong', 70: 'skip'}});
      await t.tap('play');
      await t.play('scale1', {beat: 600, max: 20});
      await t.press(36);
      await t.play('scale1', {beat: 600, max: 16});
      await t.press(96);
      await t.adv(300, 'ended by a top key');
    },
  },
  // a lap finishes the step. Again, left before the end of a lap: Next still goes on to the next step
  'lap-again': {
    store: J(FULL),
    async run(t) {
      await playStep(t, 'L5', 0);
      await t.play('scale1', {ledBeat: 1000, max: 17});
      await t.press(84);
      await t.adv(300, 'one lap');
      await t.press(36);
      await t.play('scale1', {ledBeat: 1000, max: 3});
      await t.press(84);
      await t.adv(300, 'no lap');
    },
  },
  'surprise-scale': {
    store: J(FULL),
    size: WIDE,
    async run(t) {
      await choose(t, '?');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 857, max: 30});
      await t.tap('music');
      await t.tap('leave');
    },
  },
  chords: {
    store: J(SEASONED),
    async run(t) {
      await choose(t, 'chC');
      await t.tap('play');
      await t.play('chords', {beat: 900, every: 3, slips: {5: 'wrong', 9: 'short'}});
      await skipScene(t);
      await choose(t, 'chF#m');
      await t.tap('play');
      await t.play('chords', {beat: 700, max: 4, every: 1});
      await t.press(84);
      await t.adv(500, 'ended');
    },
  },
  // ---------- tunes ----------
  'song-in-time': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L2b');
      await t.tap('play');
      await t.adv(1500, 'counting');
      await t.press(64);
      await t.play('L2b', {ledBeat: 667, every: 4});
      await t.adv(500, 'after');
    },
  },
  'song-upright': {
    store: J(SEASONED),
    size: UP,
    async run(t) {
      await choose(t, 'L6b');
      await t.tap('play');
      await t.play('L6b', {
        ledBeat: 750,
        every: 5,
        slips: {4: 'short', 9: 'late', 15: 'wrong', 22: 'miss', 28: 'octave'},
      });
      await t.adv(500, 'after');
    },
  },
  'song-slips': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {
        ledBeat: 750,
        beat: 940,
        every: 3,
        slips: {9: 'miss', 10: 'miss', 11: 'wrong', 14: 'wrong', 50: 'short'},
      });
      await t.adv(500, 'after');
      await t.tap('play');
      await t.play('L1b', {ledBeat: 750, max: 2});
      await t.tap('music');
      await t.tap('slips');
      await t.tap('resume');
      await t.play('L1b', {ledBeat: 750, max: 14, every: 3});
      await t.tap('music');
      await t.tap('whole');
      await t.tap('youLead');
      await t.tap('resume');
      await t.play('L1b', {beat: 700, max: 9});
      await t.tap('music');
      await t.tap('leave');
    },
  },
  // just inside and just outside the time a note may be off, and the time a long note must be held
  edges: {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {
        ledBeat: 750,
        every: 1,
        slips: {
          2: 'late:290',
          5: 'late:315',
          12: 'late:345',
          16: 'early:220',
          18: 'early:245',
          24: 'early:290',
          27: 'hold:790',
        },
      });
      await t.adv(300, 'after');
      await choose(t, 'L2b');
      await t.tap('play');
      await t.play('L2b', {
        ledBeat: 667,
        every: 1,
        slips: {2: 'hold:700', 5: 'hold:760', 10: 'hold:1430', 17: 'hold:1500'},
      });
      await t.adv(300, 'after');
    },
  },
  'one-hand': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L3b');
      await t.tap('play');
      await t.play('L3b', {ledBeat: 857, max: 3});
      await t.tap('music');
      await t.tap('left');
      await t.tap('resume');
      await t.play('L3b', {ledBeat: 857, every: 3, dur: [4], slips: {4: 'short'}}); // it holds whole notes, whatever the tune does
      await t.adv(300, 'left hand done');
      await t.tap('play');
      await t.adv(2500);
      await t.tap('music');
      await t.tap('right');
      await t.tap('youLead');
      await t.tap('resume');
      await t.play('L3b', {beat: 800, every: 6});
      await t.adv(300, 'right hand done');
      await t.tap('play');
      await t.adv(1000);
      await t.tap('music');
      await t.tap('both');
      await t.tap('bandLeads');
      await t.tap('resume');
      await t.play('L3b', {ledBeat: 857, max: 4});
      await t.tap('music');
      await t.tap('leave');
    },
  },
  'pause-panel': {
    store: J(FULL),
    size: UP,
    async run(t) {
      await choose(t, 'minuet');
      await t.tap('play');
      await t.play('drill', {ledBeat: 600, max: 5});
      await t.tap('music');
      for (let i = 0; i < 2; i++) await t.tap('faster');
      for (let i = 0; i < 4; i++) await t.tap('slower');
      await t.tap('pauseNames');
      await t.tap('hear');
      await t.adv(3000, 'hearing');
      await t.adv(4000, 'hearing on');
      await t.tap('music');
      await t.tap('hear');
      await t.adv(36000, 'heard it all');
      await t.tap('resume');
      await t.play('drill', {ledBeat: 650, max: 5});
      await t.tap('pauseBtn');
      await t.adv(5000, 'time stands still');
      await t.press(62);
      await t.tap('resume');
      await t.adv(1000, 'counting in again');
      await t.play('drill', {ledBeat: 650, max: 3});
      await t.tap('music');
      await t.tap('restart');
      await t.play('drill', {ledBeat: 650, max: 3});
      await t.tap('pauseBtn');
      await t.tap('leave');
    },
  },
  // most of the tune slowly, the end at full speed: the result is for the slow part
  'speed-change': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L2b');
      await t.tap('play');
      await t.play('L2b', {ledBeat: 667, max: 2});
      await t.tap('music');
      for (let i = 0; i < 5; i++) await t.tap('slower');
      await t.tap('resume');
      await t.play('L2b', {ledBeat: 857, max: 23, every: 30});
      await t.tap('music');
      for (let i = 0; i < 5; i++) await t.tap('faster');
      await t.tap('resume');
      await t.play('L2b', {ledBeat: 667, every: 30});
      await t.adv(300, 'after');
    },
  },
  // the same note wrong in a bar that is played twice, then a stretch to practise with a slip in a bar that was right before
  'slip-once': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {ledBeat: 750, max: 4, slips: {2: 'wrong'}});
      await t.tap('music');
      await t.tap('resume');
      await t.play('L1b', {
        ledBeat: 750,
        beat: 940,
        every: 30,
        slips: {2: 'wrong', 13: 'miss', 14: 'miss', 15: 'miss', 17: 'wrong'},
      });
      await t.adv(300, 'after');
    },
  },
  'song-minuet-whole': {
    store: J(FULL),
    size: WIDE,
    async run(t) {
      await choose(t, 'minuet');
      await t.tap('play');
      await t.play('drill', {ledBeat: 600, every: 12});
      await t.adv(300, 'after');
    },
  },
  'song-prelude': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'prelude');
      await t.tap('play');
      await t.play('drill', {ledBeat: 270, max: 40, every: 10});
      await t.tap('music');
      await t.tap('left');
      await t.tap('resume');
      await t.play('drill', {ledBeat: 270, max: 10, every: 5});
      await t.tap('music');
      await t.tap('leave');
    },
  },
  'you-lead-slips': {
    store: J({...FULL, mode: {L1b: {slips: [1, 5], me: 1}, prelude: {me: 1}}}),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.adv(500);
      await t.tap('music');
      await t.tap('slips');
      await t.tap('resume');
      await t.play('L1b', {beat: 700, max: 18, every: 3, slips: {4: 'wrong'}});
      await t.tap('music');
      await t.tap('leave');
      await choose(t, 'prelude');
      await t.tap('play');
      await t.adv(500);
      await t.tap('music');
      await t.tap('right');
      await t.tap('resume');
      await t.play('drill', {beat: 500, max: 20, every: 5});
      await t.tap('music');
      await t.tap('leave');
    },
  },
  // a stretch to practise in a tune with a hand move, and three wrong keys inside it
  'practice-fingers': {
    store: J(FULL),
    size: UP,
    async run(t) {
      await choose(t, 'L4b');
      await t.tap('play');
      await t.play('L4b', {
        ledBeat: 857,
        beat: 1070,
        every: 1,
        slips: {4: 'miss', 5: 'miss', 6: 'miss', 9: 'wrong3', 13: 'stall'},
      });
      await t.adv(300, 'after');
    },
  },
  // ---------- keys and laps ----------
  'walk-off': {
    store: J({...FULL, mode: {A1: {me: 1}, 'F#1': {me: 1}}}),
    cfg: {noWake: true},
    async run(t) {
      await choose(t, 'A1');
      await t.tap('play');
      await t.play('scale1', {beat: 700, max: 27, slips: {3: 'wrong', 12: 'stall', 20: 'jump'}});
      await t.press(84);
      await t.adv(300, 'no clean lap');
      await t.press(36);
      await t.play('scale1', {max: 3});
      await t.tap('music');
      await t.tap('leave');
      await choose(t, 'F#1');
      await t.press(96);
      await t.press(36);
      await t.play('scale1', {max: 4, every: 2});
      await t.tap('music');
      await t.tap('leave');
    },
  },
  'lesson-done': {
    road: true,
    store: J(FULL),
    async run(t) {
      const last = (await t.all('[data-stop]', 'stop')).findLast(id => id.startsWith('L'));
      await playStep(t, 'L1', 2);
      await t.play('L1b', {ledBeat: 750, every: 30});
      await t.adv(300, 'done');
      await t.tap('play');
      await t.tap('pauseBtn');
      await t.tap('leave');
      await t.press(96); // a high key plays what the big button would
      await t.tap('pauseBtn');
      await t.tap('leave');
      await bigStop(t, last);
      await t.tap('more');
      await t.tap(SEL.step((await t.all('#steps [data-step]', 'step')).at(-1)));
      await t.play('drill', {ledBeat: 900, every: 40});
      await t.adv(300, 'last lesson done');
      await t.tap('play');
    },
  },
  // the last step of a lesson, then home: the next lesson not done yet is the big one, even with a step left out
  'home-moves-on': {
    road: true,
    store: J({...FULL, piece: 'L2', done: {L1: 1, L3: 1}, pd: {L1: {0: 1, 1: 1, 2: 1}, L2: {0: 1}}}),
    async run(t) {
      await playStep(t, 'L2', 2);
      await t.play('L2b', {ledBeat: 667, every: 40});
      await t.adv(300, 'done');
      await t.tap('homeBtn');
      await skipScene(t); // the gig there is done, so the band arrives at the next venue
      await t.press(96);
      await t.tap('copyHome');
      await t.reload();
    },
  },
  // a long press on the big button opens its steps and plays nothing, and so does the dots' button. Two taps play a gig.
  'home-steps': {
    road: true,
    store: J(SEASONED),
    async run(t) {
      await t.tap('big', {hold: 700});
      await t.adv(2000, 'still open');
      await t.tap('steps', {force: true}); // beside the sheet
      await t.tap('big', {hold: 300});
      await t.adv(500);
      await t.tap('pauseBtn');
      await t.tap('leave');
      await t.call('rightClick', SEL.big);
      await t.tap(SEL.step(0));
      await t.tap('pauseBtn');
      await t.tap('leave');
      await t.tap(SEL.stop('gig1'));
      await t.resize(390, 720);
      await t.tap('big');
      await t.tap('pauseBtn');
      await t.tap('leave');
    },
  },
  'where-hints': {
    store: J(FULL),
    async run(t) {
      const all = Object.fromEntries(Array.from({length: 24}, (_, i) => [i, i % 3 ? 'wrong' : 'octave']));
      for (const id of ['r-bass', 'r-treble', 'r-both']) {
        await choose(t, id);
        await t.tap('play');
        await t.play('drill', {beat: 900, every: 99, slips: all});
      }
    },
  },
  // ---------- sets ----------
  gig: {
    road: true,
    store: J(SEASONED),
    size: UP,
    async run(t) {
      await playStop(t, 'gig0');
      await t.play('L1b', {ledBeat: 750, slips: {4: 'miss', 5: 'miss', 6: 'miss', 12: 'short'}});
      await t.adv(2000, 'second tune');
      await t.play('L2b', {ledBeat: 667});
      await t.adv(300, 'result');
      await t.tap('again');
      await t.adv(3000);
      await t.tap('music');
      await t.tap('restart');
      await t.adv(2500, 'from the top');
      await t.tap('music');
      await t.tap('leave');
    },
  },
  // two stars at a gig open the next venue. Under two it stays closed, and home opens at the gig again.
  'gig-opens-venue': {
    road: true,
    store: J({...FULL, piece: 'L3', gig: {}, star: {}, open: 0, done: {L1: 1, L2: 1}, pd: {L3: {0: 1, 1: 1}}}),
    async run(t) {
      const badly = Object.fromEntries(Array.from({length: 60}, (_, i) => [i, i % 2 ? 'miss' : 'short']));
      const both = async slips => {
        await t.play('L1b', {ledBeat: 750, slips});
        await t.adv(2000, 'second tune');
        await t.play('L2b', {ledBeat: 667, slips});
        await t.adv(300, 'result');
      };
      await t.tap('big'); // the last lesson of the garage
      await t.play('L3b', {ledBeat: 857});
      await t.adv(300, 'lesson done');
      await t.shot('lesson result');
      await t.tap('play'); // the next lesson is closed, so this goes home, to the gig
      await t.shot('home, closed');
      await t.tap(SEL.stop('L5')); // closed: the gig stays the big one
      await t.tap('big');
      await both(badly);
      await t.shot('not passed');
      await t.tap('play');
      await t.tap('big');
      await both();
      await t.shot('passed');
      await t.tap('play');
      await t.shot('home, open');
      await t.reload();
    },
  },
  // wrong keys in both tunes, kept in time: right first time falls well under steady, so the weights of the crowd show
  'gig-tour': {
    store: J(FULL),
    async run(t) {
      await playStop(t, 'gig2');
      await t.play('drill', {
        ledBeat: 667,
        slips: {3: 'wrong', 7: 'wrong', 11: 'octave', 15: 'wrong', 19: 'wrong', 23: 'wrong', 27: 'wrong', 30: 'wrong'},
      });
      await t.adv(2000, 'second tune');
      await t.play('drill', {
        ledBeat: 667,
        slips: {1: 'wrong', 5: 'wrong', 9: 'wrong', 12: 'wrong', 16: 'wrong', 21: 'wrong', 25: 'wrong', 29: 'wrong'},
      });
      await t.adv(300, 'result');
      await t.tap('play');
    },
  },
  // the gig is done and so are the lessons: the band arrives at the next venue. Later only the last beat plays.
  'scene-venue': {
    store: J({...SEASONED, ...doneTo(3), piece: 'L3', gig: {}}),
    async run(t) {
      const gig = async () => {
        await playStop(t, 'gig0');
        await t.play('L1b', {ledBeat: 750, every: 40});
        await t.adv(2000);
        await t.play('L2b', {ledBeat: 667, every: 40});
        await t.adv(300, 'result');
        await t.tap('play');
      };
      await gig();
      await t.adv(3000, 'on the road');
      must('the hall is at the end of the road', await shown(t, '#scene .v-hall'));
      await t.adv(4100, 'there');
      await t.tap('sceneNext');
      must('home stands at the new venue', (await t.all(SEL.big, 'stop'))[0] === 'L4');
      await gig();
      await t.adv(1600, 'the last beat alone');
      await t.tap('sceneNext');
    },
  },
  // the studio's gig brings the record deal, then the next place. Keys do what taps do.
  'scene-deal': {
    store: J({...FULL, ...doneTo(19), piece: 'L19', gig: {0: 7, 1: 50, 2: 150}}),
    size: UP,
    async run(t) {
      await playStop(t, 'gig3');
      await t.play('drill', {ledBeat: 500, every: 200});
      await t.adv(2000);
      await t.play('drill', {ledBeat: 500, every: 200});
      await t.adv(300, 'result');
      await t.tap('play');
      await t.adv(8100, 'signed');
      await t.press(60);
      await t.adv(1000, 'off to the next place');
      await t.press(60);
      await t.adv(1000, 'a key skips the scene');
      await t.resize(808, 336);
      must('a turned phone keeps the last picture', await shown(t, SEL.sceneNext));
      await t.press(60);
      await t.adv(100, 'home');
      must('home stands at the new venue', (await t.all(SEL.big, 'stop'))[0] === 'L20');
    },
  },
  // lessons first and the gig before the last of them: the band moves on when home does. A phone that asks for no motion gets the last picture.
  'scene-calm': {
    store: J({...SEASONED, ...doneTo(2), piece: 'L3', gig: {0: 9}}),
    calm: true,
    async run(t) {
      await playStep(t, 'L3', 2);
      await t.play('L3b', {ledBeat: 857, every: 40});
      await t.tap('homeBtn');
      must('the last picture at once', await shown(t, SEL.sceneNext));
      await t.tap('sceneNext');
      await t.reload();
    },
  },
  // both hands from a score with rests, ties and notes held across the staves
  'song-satie': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L21b');
      await t.tap('play');
      await t.play('L21b', {ledBeat: 909, slips: {6: 'short', 14: 'wrong'}});
      await t.adv(300, 'result');
    },
  },
  'gig-rehearsals': {
    store: J(FULL),
    async run(t) {
      await playStop(t, 'gig4');
      await t.play('L20b', {ledBeat: 833, every: 40});
      await t.adv(2000, 'second tune');
      await t.play('L22b', {ledBeat: 1000, every: 40, slips: {20: 'wrong', 60: 'miss'}});
      await t.adv(300, 'result');
    },
  },
  'member-joins': {
    store: J({...NEW, piece: 'L1b'}),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {ledBeat: 750});
      await t.adv(7500, 'someone new');
      await t.tap('sceneNext');
      await choose(t, 'chC');
      await t.tap('play');
      await t.play('chords', {beat: 800, max: 9});
      await t.press(84);
      await t.adv(1000, 'a second one');
      await t.press(60);
      await t.adv(1000, 'a key skips the scene');
      await t.press(60);
      await t.adv(100);
      for (const k of ['C1', 'F1', 'G1']) {
        await choose(t, k);
        await t.tap('play');
        await t.play('scale1', {ledBeat: 857, max: 16});
        await t.press(96);
        await t.adv(1000, k);
      }
      await skipScene(t);
    },
  },
  // ---------- saved data ----------
  'old-before-lessons': {
    store: J({piece: 'minuet', names: 'on', best: {minuet: 88, C: 90}, read: {C4: 1.2}}),
    async run(t) {
      for (let i = 0; i < 3; i++) await t.tap('obSkip');
      await choose(t, 'minuet');
      await t.tap('play');
      await t.play('drill', {ledBeat: 600, max: 5});
      await t.tap('music');
      await t.tap('leave');
    },
  },
  'old-done-only': {
    store: J({v2: 1, piece: 'L3', names: 'after', done: {L1: 1, L2: 1}, best: {L1b: 70}, read: {}}),
    async run(t) {
      for (let i = 0; i < 3; i++) await t.tap('obSkip');
      await playStep(t, 'L1', 0);
      await t.play('L1a', {});
      await t.tap('homeBtn');
    },
  },
  'old-named-and-tested': {
    store: J({v2: 1, piece: 'king', names: 'loud', band: 'Old', aud: {play: 'L7', rp: 3}, rp: 3, best: {}, read: {}}),
    async run(t) {
      await t.reload();
    },
  },
  'saved-junk': {
    store: '{not json',
    async run(t) {
      await t.tap('obSkip');
    },
  },
  'saved-gone-piece': {
    store: J({...NEW, piece: 'no-such-piece'}),
    async run(t) {
      await t.reload();
    },
  },
  // ---------- the connection and the phone ----------
  'input-lost': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {ledBeat: 750, max: 6});
      await t.plug(false);
      await t.tap('play');
      await t.adv(1500, 'no piano');
      await t.plug(true);
      await t.tap('play');
      await t.play('L1b', {ledBeat: 750, max: 4});
      await t.tap('music');
      await t.plug(false);
    },
  },
  // ---------- leaving ----------
  'leave-other-hand': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L3b');
      await t.tap('play');
      await t.play('L3b', {ledBeat: 857, max: 4});
      await t.tap('music');
      await t.tap('left');
      await t.tap('leave');
      await t.adv(1500, 'still on the road');
    },
  },
  'leave-with-a-new-member': {
    store: J(SEASONED),
    async run(t) {
      await choose(t, 'chC');
      await t.tap('play');
      await t.play('chords', {beat: 900, max: 6});
      await t.tap('music');
      await t.tap('leave');
      await t.adv(500, 'the bass player');
      await skipScene(t);
    },
  },
  'gig-then-menu': {
    store: J(FULL),
    async run(t) {
      await t.plug(false);
      await playStop(t, 'gig0');
      await t.adv(1500, 'the gig waits for a piano');
      await t.tap('gear');
      await t.tap('menuStats');
      await t.tap('homeBtn');
      await playStop(t, 'gig0');
      await t.adv(1500);
      await t.tap('gear');
      await t.tap('menuSongs');
      await t.plug(true);
      await t.tap('play');
      await t.adv(500, 'the picked piece, not the gig');
    },
  },
  'again-no-piano': {
    store: J(FULL),
    async run(t) {
      await playStep(t, 'L1', 0);
      await t.play('L1a', {beat: 1000});
      await t.plug(false);
      await t.tap('again');
      await t.adv(1500, 'Next is still there');
    },
  },
  // the sound does not come back: the first tap only tries, the second pauses, and you can leave
  'sound-stays-asleep': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {ledBeat: 750, max: 6});
      await t.call('sleepSound', 3);
      await t.tap('music');
      await t.tap('music');
      await t.tap('leave');
    },
  },
  'sound-sleeps': {
    store: J(FULL),
    async run(t) {
      await t.deny(2);
      await choose(t, 'L1b');
      await t.tap('play');
      await t.adv(1200, 'asleep');
      await t.tap('play');
      await t.play('L1b', {ledBeat: 750, max: 6});
      await t.call('sleepSound', 0);
      await t.adv(300, 'asleep mid-run');
      await t.tap('music');
      await t.adv(400, 'awake');
      await t.tap('music');
      await t.call('hide', true);
      await t.call('hide', false);
      await t.tap('resume');
      await t.play('L1b', {ledBeat: 750, max: 3});
      await t.tap('music');
      await t.tap('leave');
    },
  },
  'no-piano': {
    store: J(NEW),
    cfg: {midi: false},
    async run(t) {
      await playStep(t, 'L1', 0);
      await t.adv(500, 'nothing found');
      await t.tap('note');
      await t.tap('play');
      await t.adv(12500, 'the word is gone');
    },
  },
  microphone: {
    store: J(SEASONED),
    cfg: {midi: false, mic: true},
    async run(t) {
      await choose(t, 'ln0r');
      await t.tap('play');
      await t.adv(1600, 'quiet');
      await t.play('line', {beat: 900, every: 5});
      await t.adv(500, 'after');
      await choose(t, 'L1b');
      await t.tap('play');
      await t.adv(1600);
      await t.play('L1b', {beat: 800, max: 12, every: 4});
      await t.call('micDrop');
      await t.tap('gear');
      await t.tap('menuEar');
    },
  },
  'microphone-gig': {
    store: J(FULL),
    cfg: {midi: false, mic: true},
    async run(t) {
      await playStop(t, 'gig0');
      await t.adv(1600);
      await t.play('L1b', {beat: 800, slips: {6: 'jump'}});
      await t.adv(3600, 'second tune');
      await t.play('L2b', {beat: 800, max: 12});
      await t.call('hide', true);
      await t.call('hide', false);
    },
  },
  bluetooth: {
    store: J(FULL),
    cfg: {noMidiApi: true, ble: true},
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await t.play('scale1', {max: 7, every: 3});
      await t.call('raw', [0xf0, 1, 2, 3]);
      await t.call('raw', [0x90, 72, 0]);
      await t.tap('music');
      await t.tap('leave');
      await t.tap('gear');
      await t.tap('menuEar');
      await t.tap('menuEar');
      await t.tap('gear');
      await choose(t, 'C1');
      await t.tap('play');
      await t.call('bleDrop');
      await t.tap('gear');
      await t.tap('menuEar');
      await t.tap('menuEar');
    },
  },
  // a keyboard by Bluetooth: how hard a key is struck, when it comes up, and clock messages in between
  'bluetooth-keys': {
    store: J({...FULL, mode: {L1b: {me: 1}}}),
    cfg: {noMidiApi: true, ble: true},
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.play('L1b', {max: 14, beat: 750, slips: {12: 'short'}});
      await t.tap('music');
      await t.tap('leave');
      await choose(t, 'C1');
      await t.tap('play');
      await t.call('raw', [0x90, 60, 80, 0x80, 0xf8, 0x80, 62, 80]);
      await t.tap('music');
      await t.tap('leave');
    },
  },
  'bluetooth-tries-again': {
    store: J(FULL),
    cfg: {noMidiApi: true, ble: true, bleFails: ['NetworkError']},
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await t.tap('play');
      await t.tap('music');
      await t.tap('leave');
    },
  },
  'bluetooth-not-picked': {
    store: J(FULL),
    cfg: {noMidiApi: true, ble: true, bleFails: ['NotFoundError']},
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await t.tap('play');
    },
  },
  // the piano is still being looked for when the dream starts
  'connect-once': {
    cfg: {midi: false, mic: true, slow: 2000, iphone: true},
    async run(t) {
      await t.tap('obPiano');
      await t.tap('obSkip');
      await t.tap('obSkip');
      await t.tap('obDream');
      await t.adv(5000, 'connected');
      await t.tap('orchestra');
      await t.adv(1500, 'the first part');
    },
  },
  // the octave the keyboard is set to belongs to that keyboard
  'other-piano': {
    store: J(SEASONED),
    async run(t) {
      await choose(t, 'r-treble');
      await t.tap('play');
      await t.notes('first note twice an octave low', 2);
      await t.tap('music');
      await t.tap('leave');
      await t.plug(false);
      await t.plug(true);
      await choose(t, 'r-treble');
      await t.tap('play');
      await t.play('drill', {beat: 900, max: 2});
    },
  },
  'lost-in-laps': {
    store: J(FULL),
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await t.play('scale1', {ledBeat: 857, max: 20});
      await t.plug(false);
    },
  },
  'microphone-hear': {
    store: J(FULL),
    cfg: {midi: false, mic: true},
    async run(t) {
      await choose(t, 'L1b');
      await t.tap('play');
      await t.adv(1600);
      await t.tap('music');
      await t.tap('hear');
      await t.adv(1000);
      await t.press(64);
      await t.adv(1000, 'still hearing');
      await t.tap('music');
    },
  },
  // ---------- keys with more than one meaning ----------
  'low-note-of-an-octave': {
    store: J({...FULL, mode: {L3b: {slips: [2], me: 1}}}),
    async run(t) {
      await choose(t, 'L3b');
      await t.tap('play');
      await t.adv(500);
      await t.tap('music');
      await t.tap('slips');
      await t.tap('resume');
      await t.play('L3b', {beat: 800, max: 3, every: 1});
      await t.tap('music');
      await t.tap('bandLeads');
      await t.tap('resume');
      await t.play('L3b', {ledBeat: 857, max: 3, every: 1});
      await t.tap('music');
      await t.tap('leave');
    },
  },
  'keys-on-first-screens': {
    async run(t) {
      await t.tap('obPiano');
      for (const m of [60, 84, 36]) await t.press(m);
    },
  },
  'far-keys-in-a-set': {
    store: J(SEASONED),
    async run(t) {
      await playStop(t, 'gig0');
      await t.play('L1b', {ledBeat: 750, max: 3});
      await t.press(96);
      await t.press(36);
      await t.adv(2500, 'from the top');
      await t.tap('music');
      await t.tap('leave');
      await t.tap('gear');
      await t.tap('menuStats');
      await t.tap('findLevel');
      await toTheDream(t);
      await t.play('L1b', {slips: OFF});
      await t.press(96);
      await t.adv(1300, 'on');
      await t.play('chords', {beat: 700, max: 1});
      await t.press(96);
      await t.press(36);
      await t.adv(1300, 'from the top');
    },
  },
  days: {
    store: J(SEASONED),
    async run(t) {
      for (let d = 0; d < 2; d++) {
        await choose(t, 'C1');
        await t.tap('play');
        await t.play('scale1', {ledBeat: 857, max: 16 + d * 30});
        await t.press(84);
        await t.adv(300, 'day ' + d);
        await t.tap('gear');
        await t.tap('menuStats');
        await t.call('tomorrow');
        await t.reload();
      }
    },
  },
};
// Nobody, one, two and three who joined, with the keyboard picture up, on every shape of screen.
[{}, {beat: 1}, {beat: 1, chords: 1}, {beat: 1, chords: 1, scales: 1}].forEach((flag, joined) => {
  SCENARIOS['line-up-' + joined] = {
    store: J({...NEW, flag}),
    async run(t) {
      await choose(t, 'C1');
      await t.tap('play');
      await allInSight(t, joined);
      for (const size of [
        [390, 720],
        [667, 331],
        [1325, 1214],
      ]) {
        await t.resize(...size);
        await allInSight(t, joined);
      }
    },
  };
});
// Every piece in the picker, drawn once in each window.
for (const [n, size] of [
  ['390x720', UP],
  ['808x336', null],
  ['1440x900', WIDE],
])
  SCENARIOS['pieces-' + n] = {
    full: n !== '808x336',
    store: J({...FULL, names: 'on'}),
    ...(size ? {size} : {}),
    async run(t) {
      for (const id of await t.options('piece')) {
        await t.evalIn(([s, v]) => robot.set(s, v), [SEL.piece, id]);
        await t.only('piece ' + id, ['#score', '#say']);
      }
    },
  };
// Key screens, as pictures.
for (const [n, size] of [
  ['390x720', UP],
  ['808x336', {width: 808, height: 336}],
  ['1440x900', WIDE],
]) {
  SCENARIOS['pictures-start-' + n] = {
    full: true,
    size,
    async run(t) {
      await t.shot('first run piano');
      await t.tap('obPiano');
      await t.shot('first run name');
      await t.tap('obName');
      await t.shot('dream opening');
      await toTheDream(t);
      await t.play('L1b', {beat: 750});
      await t.adv(1300);
      await t.shot('dream, strings in');
      await t.tap('music');
      await t.shot('dream paused');
      await t.tap('resume');
      for (const k of ['L3b', 'chords', 'scale1', 'line']) {
        await t.play(k, {slips: OFF});
        await t.adv(1300);
      }
      await t.adv(2000);
      await t.shot('the end of the theme');
      await t.adv(3000);
      await t.shot('applause');
      await t.adv(2500);
      await t.shot('awake');
      await t.tap('wake');
      await t.shot('home, new');
    },
  };
  SCENARIOS['pictures-around-' + n] = {
    full: true,
    store: J(SEASONED),
    size,
    async run(t) {
      await t.shot('home');
      await t.tap(SEL.stop('L4'));
      await t.shot('another stop');
      await t.tap('more');
      await t.shot('steps');
      await t.tap(SEL.step(-1));
      await t.shot('hear it');
      await t.tap('copyNext');
      await t.shot('read it');
      await t.tap('copyNext');
      await t.tap('music');
      await t.tap('leave');
      await t.tap('gear');
      await t.shot('menu');
      await t.tap('menuStats');
      await t.shot('stats');
      await t.tap('gear');
      await t.tap('menuSongs');
      await t.shot('songbook');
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
      await playStop(t, 'gig0');
      await t.play('L1b', {ledBeat: 750, max: 8, slips: {3: 'miss', 5: 'miss'}});
      await t.shot('gig');
      await t.play('L1b', {ledBeat: 750});
      await t.adv(2000);
      await t.play('L2b', {ledBeat: 667});
      await t.adv(300);
      await t.shot('gig result');
    },
  };
}
