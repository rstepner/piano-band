// One run of a piece: it starts, your keys are judged, the band follows you, it ends.

import {$, cur, dreaming, flow, g, paused, save, seq, setCur, setG, src, to} from '../state.js';
import {isLong, lacking, left, octaveOff, span, top} from '../music.js';
import {plays} from '../content/fingers.js';
import {list} from '../util.js';
import {crash, ctx, hornsUp, stringsUp, struckAt, vol} from '../sound.js';
import {band, bandOf} from '../draw/people.js';
import {bare, clearPage, downs, draw, el, evs, mark, onPage, oops, page, pg, strayed, uncover} from '../draw/sheet.js';
import {WHO, dance, hideKeys, hold, listens, say, scene, setStage, show, showKeys, strike} from '../draw/stage.js';
import {coach, posture, startHand, where} from '../draw/hands.js';
import {aim, arrives, hearMic, level} from '../piano/mic.js';
import {how, lineup, okey} from './modes.js';
import {soundsIn} from './bought.js';
import {
  allowed,
  clock,
  comeBack,
  countIn,
  drill,
  goAlong,
  inBar,
  lend,
  lent,
  ownPace,
  roll,
  secGo,
  together,
  touch,
  turn,
  yours,
} from './lead.js';
import {awake, getReady, ticking} from './clock.js';
import {deaf, resumeAt, turns} from './feel.js';
import {finish, heard, lap, notDone, over, round, secEnd} from './finish.js';
import {LEVELS, levelFor} from './keys.js';
import {full, levelOfTune, players} from './ladder.js';
import {ear} from './ear.js';
import {fits} from './fits.js';
import {gapOf, jobOf, stayIn} from './jobs.js';
import {comesBack, wrongOne} from './react.js';
import {heard as playing, struck} from './touch.js';
import {cut, inStep, tellPedal} from './pedal.js';
import {strayKey} from './tale.js';
import {needed, notThat} from './hint.js';
import {offer} from './offer.js';
import {notYet, shutStrip, teach, teachTick} from './teach.js';
import {menu} from '../screens/menu.js';
import {change, secondVisit} from './change.js';
import {encoring, listening, rehearsing, rungNow, secondTime, seenIt} from './part.js';
import {backing, ghosts, other, upTo} from './band.js';
import {buttons, card} from '../screens/page.js';

// you lead: is this the key the music waits for?
export function judge(m, ts) {
  const e = g.ev[g.i];
  comeBack(m);
  // Keyboard set to another octave: follow it. Not in reading practice, where the octave is part of the answer.
  if (g.shift === null && !g.p.read) g.shift = octaveOff(e, m) ?? null;
  const x = m - (g.shift || 0),
    is = n => n.m === x;
  if (g.sec?.one && !yours(e).some(is)) {
    if ([e, g.ev[g.i + 1]].some(a => a && lent(a).some(is))) return; // the band has that hand: neither right nor wrong
    if (!yours(e).length) return overtake(x, struckAt(ts)) ? judge(m, ts) : undefined;
  }
  // the thumb of an octave that counted already, unless the note is asked for anew
  if (g.upper.has(x) && !lacking(g.p, e, m => m === x - 12).some(is)) return void g.upper.delete(x);
  if (e.n.some(is)) return rightKey(e, m, x, ts);
  if (g.ev[g.i - 1]?.n.some(is)) return; // the note before, struck again
  wrongKey(e, m, x, ts);
}

// Only the other hand has notes now, and you strike your next note already, x, at time t: the band leaves out what is before it, and takes your speed. False when x is not that note.
function overtake(x, t) {
  const k = g.ev.findIndex((a, i) => i > g.i && i <= g.sec.b && yours(a).length);
  if (k < 0 || !yours(g.ev[k]).some(n => n.m === x)) return false;
  const from = g.ev[g.i === g.sec.a ? g.i : g.i - 1].p,
    {last} = g,
    beat = Math.max(0, t - last) / span(g.p, from, g.ev[k].p);
  while (g.i < k) {
    el(g.i).setAttribute('class', 'ev hit');
    advance(g.i + 1, last + span(g.p, from, g.ev[g.i].p) * beat);
  }
  return true;
}
// the notes of event e that the band plays for you, when only one hand is yours
const playTheirs = (e, t) =>
  lent(e).forEach(n => other({p: e.p, m: n.m, d: n.len ?? e.d}, Math.max(ctx.currentTime, t)));

function rightKey(e, m, x, ts) {
  g.off = 0;
  const t = struckAt(ts);
  if (!g.got.size || !g.got.from) g.got.from = t;
  if (!g.got.has(x)) struck(e, x, t);
  inStep(t);
  g.got.add(x);
  if (lacking(g.p, e, m => g.got.has(m)).length) return downs();
  if (e.n.some(n => left(g.p, n))) g.upper = new Set(e.n.map(n => n.m).filter(m => !g.got.has(m)));
  g.hold = {k: g.i, lap: g.laps.length, t, m};
  hit(g.i, t);
}
function wrongKey(e, m, x, ts) {
  const left = lacking(g.p, e, m => g.got.has(m)),
    need = left.find(n => (n.m - x) % 12 === 0) || left[left.length - 1], // in a chord: the note still missing
    d = x - need.m,
    octaves = d % 12 ? 0 : d;
  // In a reading drill only on the very first note: then the keyboard is set an octave off.
  if (octaves && octaves === g.off && (!g.p.read || (!g.i && !g.skips))) {
    goAlong(octaves);
    if (g.p.read) flow.readShift = g.shift;
    return judge(m, ts);
  }
  g.off = octaves;
  if (!g.miss) g.wrong++; // a note counts once, however often it goes wrong
  g.miss++;
  wentWrong(g.i);
  strayKey(g, g.i, x);
  g.flow = Math.max(0, g.flow - 2); // one slip costs two notes of progress toward the band, not all of it
  if (g.miss === 1) wrongOne();
  strayed(g.i, x, octaves);
  if (g.p.heart) uncover(page.barOf[g.ev[g.i].k]);
  oops(octaves);
  hint(e, need, x, octaves);
}

// more help with every miss on the same note: where it sits, its name, the key
function hint(e, need, x, octaves) {
  if (octaves && g.miss < 3) {
    const n = Math.abs(octaves) / 12;
    return say(
      'Right note, wrong octave',
      `Play it ${n > 1 ? n + ' octaves' : 'one octave'} ${octaves < 0 ? 'higher' : 'lower'}.`,
    );
  }
  const not = octaves ? 'Right note, wrong octave' : notThat(x),
    finger = need.f ?? need.finger ?? ((need.l ?? need.lh) && e.lf ? e.lf : need === top(e) && e.f),
    named = g.sec || g.miss > 1 || page.names === 'on';
  if (named) el(g.i).classList.add('help');
  if (g.miss > (g.sec ? 1 : 2))
    showKeys(
      yours(e).map(n => n.m),
      finger ? {[need.m]: finger} : {},
    );
  if (g.sec) return say(not);
  say(not, named || g.miss > 2 ? needed(need.s, g.miss > 2, finger) : `Look again. It is ${where(need.step)}.`);
}

// what goes wrong while you practise a hard spot is not held against you
export const wentWrong = i => {
  (g.sec || g).bad.add(i);
};

export async function play() {
  if (flow.busy || g) return;
  flow.busy = true;
  clearTimeout(flow.gapT);
  flow.gapT = 0;
  menu(false);
  card();
  flow.pending = '';
  buttons();
  let ready = false;
  try {
    ready = await getReady();
  } finally {
    flow.busy = false;
    if (!ready) {
      shutStrip();
      hold(false); // the message is for the screen between runs
      if (seq?.finale) strike(); // where the concert hall is not up yet
      notDone();
    }
  }
  if (ready) begin();
}

// Everything there is to know about a run. Other files read and change it as g.
function newRun(p, o) {
  const beat = 60 / (o.bpm ? o.bpm * p.q : p.bpm),
    clicks = flow.beat && !!p.part; // a part that never began may have left it on
  flow.beat = false; // for this run only
  return {
    p, // the piece
    o, // how it is played, see how()
    key: okey(p), // the choices it began with: after other choices it starts again
    ...lineup(p, o), // ev: the events in order. gh: the notes the band plays for you. p0: the first beat. bars: the bars of the bit to fix
    tp: beat, // seconds a beat, as chosen
    rate: 1, // the share of that speed at which a part of a song goes by now, see speedUp() in lead.js. 0: at your own pace
    per: beat, // seconds a beat, as it goes: follows you when you lead

    i: 0, // the event to play next
    last: 0, // when the last note was played
    hold: null, // the note held now, to see if a long one is let go too early
    held: Infinity, // seconds the last note was held, once it is let go
    shift: null, // how far the keyboard is set from the music, in keys. null: not known yet
    got: new Set(), // the notes of a chord that are down already
    upper: new Set(), // of the last octave in the left hand: its upper note, when the low one was enough. It may still come
    lastName: '', // the last note you played
    press: 0, // how hard the last key was struck
    vel: 0, // and the last few
    keys: [], // and each key of a tune, see touch.js
    foot: {used: false, ok: new Set(), stuck: new Set()}, // the pedal in this run, the marks where it was in time, and those where it stayed down, see pedal.js
    covered: false, // the left hand is louder than the tune

    n: seq?.finale || p.strings || o.encore ? bandOf(p) : 0, // how many of the band play. The strings are there from the first note, and all of them in the encore
    flow: 0, // notes in time since somebody joined: enough of them and the next one joins
    rests: 0, // how many of them rest, as it goes badly, see react.js
    clean: 0, // your clean bars in a row, while the band leads
    weak: 0, // the weak ones in a row, or where you lead the wrong notes
    out: seq?.job?.id === 'alone', // the band is away, as the job of a booking has it, see jobs.js
    gap: seq?.job?.id === 'gap' ? gapOf(p) : null, // and the bar in which it goes
    stay: seq?.job?.id === 'wait' ? stayIn(p) : null, // the long note on which the band stays, as another job has it
    grid: -99, // the last half beat the band played, so that none is played twice

    miss: 0, // wrong keys on this note
    off: 0, // the last one was this many keys off, when it was the right note in another octave
    stall: 0, // you have been looking for this note for a while: how much help is up
    quiet: {at: 0, from: 0, heard: false}, // by microphone: since when this note is waited for, and did any sound arrive, see hearsYou()
    coached: false, // a tip about the hand is up
    wrong: 0, // notes that got a wrong key
    skips: 0, // notes skipped or missed
    bad: new Set(), // events that went wrong in any way
    cut: new Set(), // long notes cut short, as lap:event
    r: [], // how long the notes took: q seconds a beat, at beat p

    laps: [], // laps done: clean or not (a scale: steady too), and how fast
    lapR: 0, // where this lap starts in r
    lapMiss: 0, // slips before this lap
    plain: [], // the part of r with your last steady lap without a change, see change.js
    level: o.scale ? levelFor(p) : levelOfTune(p), // of its key, see keys.js. A tune: how often it came back and held, see ladder.js
    rung: o.scale && levelFor(p) === LEVELS ? full() : Math.min(rungNow(), full()), // a scale: how far the groove is up its ladder, see ladder.js
    ragged: 0, // ragged laps in a row
    slowed: false, // the band took a step back
    eased: 0, // the speed you had chosen, when the band goes on slower after a stretch that would not go, see easeOff() in lead.js
    fits: 0, // the speed it took from you, when your notes were right and it was too fast
    hard: [], // the notes that were hard in the lap before
    drilled: new Set(), // the notes that had their practice in this run
    turn: '', // the bar of a call or of a solo in the tune, while it lasts, see feel.js
    lit: false, // the keys for that solo are shown
    hits: 0, // keys struck in it
    made: [], // and every key of it, {m, x}: the key and its beat, see solo.js
    chart: [], // the same for the left hand of a tune with only the names of its chords, see chart.js

    // the band leads, see lead.js
    lead: false, // the clock runs, and does not wait for you
    hear: false, // Hear it: the band plays the whole tune. Then what is called when it is over
    t0: 0, // when beat 0 falls
    c0: 0, // the beat the count-in starts on
    from: 0, // the beat the music starts on after the count-in
    i0: 0, // the event it starts on
    touched: false, // you struck a key since the count-in
    broke: null, // in a silence of a tune that stops: did a key break it? null: there is none now, see slot() in band.js
    beat: clicks, // a part comes once more as its beat was shaky: a click on every beat, also with a drummer, and larger dots over the bar
    round: false, // the laps go on: no count-in before beat 0
    wait: 0, // beats the band plays alone before this lap
    count: null, // the number being counted
    msg: '', // what is said during the count
    nx: 0, // the next half beat to sound
    gi: 0, // the next note of gh to sound
    c: -1, // the event the clock is on
    v: -1, // the event the page shows
    st: [], // each event: 1 played, 2 missed, 3 played far too late
    at: [], // when each event was played
    when: {}, // the events played too early or too late: at which beat
    timing: new Map(), // the same for the whole run, early or late, as lap:event
    soon: {}, // notes of an event that were struck too early
    have: {}, // keys of each chord that are down already
    err: [], // slips since the last count-in
    fresh: new Map(), // those of them that are new in this run, and where they are counted: 'wrong' or 'skips'
    watch: new Set(), // the notes that stopped the band and were not played right since: pink, also after a pause, see goBack() in lead.js
    lost: new Set(), // the notes missed since then, without a wrong key: played after all, they are no slips
    stops: 0, // how often the band stopped in the tune or scale
    spots: new Map(), // the events that the tune went back over after a few slips, each with its spot, {times}: how often the band stopped there
    hush: 0, // until then the game says what comes now, and no key counts, see turn() in lead.js
    sec: null, // the stretch being practised: events a to b, see stretch() in lead.js
    tint: null, // the bars in colour: the stretch, or the bit to fix
    teach: null, // a part is being shown, or played with the hand beside it, see teach.js
    rest: null, // the piece so far, the first time: the rest before its newest part. k: the event after it. p: the beat of that. n: how many beats it has. on: it has begun. See together() in lead.js
    step: null, // the same stretch, a little slower than the band, before it goes on: see stepUp() in lead.js
    lag: allowed(save.lag?.[src] || 0), // how late your piano sounds, in seconds, see lead.js
    drift: 0, // by how much you fell behind through the run, in seconds
    wobble: false, // in time, but not evenly
    even: false, // a swing tune with the band, and its pairs were not long and short
    by: new Map(), // how late each note came, as lap:event
    place: -1, // the event you played last, wherever the band is
    near: new Set(), // the keys of it
    ahead: 0, // so many notes one after the other came well before their time
    behind: 0, // so many came well after their time
    own: [], // and these notes, with the time you struck them, see follow() in lead.js
    rush: null, // the event where you got ahead of the band
    hasty: null, // the same, since the last count-in
    apart: new Map(), // by how much the left hand came after the right, by event
    stalls: 0, // how often you got help
    stray: new Map(), // the wrong key struck at an event, the last one
    gone: new Map(), // the notes of an event that were not down when it was given up, see dropLate() in lead.js
    body: false, // a word about how you sit was said
    rounds: null, // and how each time through it went, see tale.js
  };
}
// what the line under the music asks of your foot, for so many seconds
const PEDAL = 'Foot down. At each notch, lift and press again.',
  TIP = 4.5,
  NOW = 3.5, // and so long it says that a tune comes after the scale
  WORD = 2, // and the one word before each style of the loop
  LOOK = 1; // seconds between the page of a rehearsal and the sticks. The page has said what comes, and the count gives you a bar to find the first note
// What is said before the first note: [sign, words, seconds, name], or nothing.
const first = p =>
  p.after
    ? ['read', p.after, NOW, p.t]
    : seq?.job // the second time at the party has its own words (bookings.js). What say() puts up is hidden on a low screen, so they stand over the music too
      ? [seq.job.sign, seq.k ? seq.items[seq.k].say[0] : seq.job.asks, NOW]
      : p.feel
        ? ['tune', p.feel, WORD]
        : tellPedal(p) && ['ped', PEDAL, TIP];
function begin() {
  if (cur.kind === 'Ear') return ear(cur);
  if (cur.kind === 'Fits') return fits(cur);
  if (seq?.booking) {
    seq.job = jobOf(seq.booking.place); // by now it is known what listens
    const {gen} = seq.items[seq.k];
    if (gen && !!cur.holds !== (seq.job?.id === 'wait')) {
      setCur(gen());
      draw(cur);
    }
  }
  const p = cur,
    o = listening() ? {song: true, hand: 'b', bpm: p.bpm / p.q} : how(p);
  if (encoring() && src !== 'mic') o.encore = true; // all of the band plays to the end, and it never stops. By microphone it goes as always
  if (page.hd !== o.hand) draw(p);
  clearPage();
  $('prog').style.width = 0;
  setG(newRun(p, o));
  if (g.bars) g.tint = new Set(onPage(p, g.bars));
  vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
  awake();
  g.shift = p.read && !o.lead ? flow.readShift : null; // the drummer does not wait while you find the octave
  hold(true);
  show(g.n);
  mark();
  setStage(p);
  if (p.strings) stringsUp();
  if (soundsIn(p).includes('horns')) hornsUp();
  const visit = secondTime() ? secondVisit(p) : null; // a key for the second time: the next change, or its hard note first
  if (visit?.change) {
    g.plain = visit.r;
    change(true);
    mark();
  }
  if (listening()) {
    Object.assign(g, {hear: heard, ...lineup(p, o, true), n: bandOf(p)});
    show(g.n);
    say(p.t, 'Tap the music when you have heard enough.');
    roll(g.p0, Math.floor(g.p0), 1);
  } else if (p.part) {
    if (p.quick) {
      ownPace(); // a refresher: you know it
      startHand(p);
    } else if (p.joined && o.lead && !seenIt()) together();
    else teach(p.joined || seenIt()); // a joined one that went badly comes again with the hand
  } else if (visit?.spot !== undefined) {
    drill(visit.spot); // and then the round, from the top
  } else if (o.lead) {
    if (!g.p.dark) startHand(p); // it shows the finger numbers
    const keys = $('keys').hidden;
    const tip = first(p);
    countIn(0, '', tip ? tip[2] : rehearsing() ? LOOK : undefined);
    if (tip) turn(...tip);
    $('keys').hidden = keys; // the count-in clears them, but now is when you need them
  } else if (g.bars) {
    secGo();
    if (src === 'mic') aim(0);
  } else {
    say(
      p.t.split(',')[0].split(' (')[0],
      'Start when you like.' + (navigator.wakeLock ? '' : ' If the screen dims, set Auto-Lock to Never.'),
    );
    if (!g.p.dark) startHand(p);
    const tip = first(p);
    if (tip) turn(...tip);
    upTo(0, tip ? tip[2] : 0);
    if (src === 'mic') aim(0);
  }
  flow.raf = requestAnimationFrame(frame);
  if (document.hidden) to.pause(true, true); // you left while it was getting ready
}

// Event k was played at time t. The microphone may have missed the notes before it.
function hit(k, t) {
  const e = g.ev[k],
    before = g.ev[g.i - 1],
    inOrder = k === g.i;
  for (let j = g.i; j < k; j++) {
    el(j).setAttribute('class', 'ev skip');
    g.skips++;
    wentWrong(j);
  }
  el(k).setAttribute('class', 'ev hit');
  if (!g.miss) g.weak = 0; // right the first time
  if (!g.miss && g.sec && !g.sec.drill) g.sec.bad.delete(k); // and no longer pink in the next round. The note of a drill stays pink, as it was late and not wrong
  g.lastName = top(e).s;
  if (before && g.i > (g.sec ? g.sec.a : 0)) {
    const beats = span(g.p, before.p, e.p),
      dt = Math.max(0.03, t - g.last),
      q = dt / (beats * g.per); // 1: as fast as you were playing
    if (inOrder && g.r.length > 2 && isLong(g.p, before) && yours(before).length && q < 0.6) cut(g.i - 1); // the next note came before the long one was over
    if (inOrder)
      (g.sec || g).r.push({
        q: dt / beats,
        p: e.p,
        gap: g.got.size ? t - g.got.from : 0,
        wait: !!g.stall || q > WAITS,
        ...touch(dt),
      });
    if (inOrder && g.p.read && !dreaming()) remember(e.n[0].id, dt);
    follow(dt / beats, q);
    // A note counts toward the band when it is roughly in time. In reading practice it only has to come before the hint.
    if (inOrder && !dreaming() && !bare(g.p) && (g.p.read ? !g.stall : q > 0.5 && q < 2)) earn();
  }
  playTheirs(e, t);
  backing(e, t);
  ghosts(e.p, e.p + e.sp, t);
  advance(k + 1, t);
}

// how long you take to read this note: the slow ones come up more often
function remember(id, dt) {
  if (dt >= 20) return;
  const v = Math.min(8, dt + g.miss * 2),
    old = save.read[id];
  save.read[id] = old ? old * 0.6 + v * 0.4 : v;
}

// The band takes your speed: beat seconds a beat, q times the old one. A pause to think is not a speed.
function follow(beat, q) {
  const read = g.p.read,
    [lo, hi, slowest] = read ? [0.3, 3, 3] : [0.45, 2.2, 1.8];
  if (q <= lo || q >= hi) return;
  const [old, fresh] = g.r.length < 4 ? [0.4, 0.6] : [0.7, 0.3];
  g.per = Math.max(0.12, Math.min(slowest, g.per * old + beat * fresh));
}

// The drummer joins after 4 notes in time, the others after 6 more each.
function earn() {
  g.flow++;
  if (comesBack()) return;
  if (g.flow < (g.n ? 6 : 4) || g.n >= players()) return;
  g.flow = 0;
  say(
    `${WHO[g.n]} ${g.n ? 'is' : 'are'} in!`,
    g.n > 1 && g.n === band() - 1 ? 'Full band. Keep it steady.' : !g.n && g.vel ? 'They play as loud as you do.' : '',
  );
  g.n++;
  show(g.n);
  if (g.n > 1) crash(ctx.currentTime);
}

// move on to event i, after a hit or a skip
export function advance(i, t) {
  hideKeys();
  g.got.clear();
  downs();
  g.i = i;
  g.last = t;
  g.stall = 0;
  g.miss = 0;
  $('prog').style.width = (i / g.ev.length) * 100 + '%';
  if (g.sec && i > g.sec.b) return secEnd();
  if (i >= g.ev.length && g.o.slip) return round();
  if (i >= g.ev.length) return g.p.loop && !seq ? lap() : finish();
  lend();
  mark();
  if (!g.sec?.one) coach(i);
  if (src === 'mic') aim(i);
}

// once a frame, as long as the run lasts
export function frame() {
  if (!g) return;
  if (!ticking(pickUp)) {
    flow.raf = requestAnimationFrame(frame);
    return;
  }
  scene();
  offer();
  turns();
  carryOn();
  if (!g) return; // the last note of a bit to fix went by
  if (g.teach) teachTick();
  if (src === 'mic' && !g.hear && !deaf() && !notYet()) hearMic(hit);
  if (!g) return;
  if (g.lead) clock() && over();
  else if (!notYet()) waitForYou();
  if (g && src === 'mic') hearsYou();
  if (g) inBar();
  if (g && !paused) flow.raf = requestAnimationFrame(frame);
}

// You lead: the band dances up to your next note, and waits. A pause to think is no slip. When it takes long you get help, a little more each time: where the note sits, its name, the key.
// In the dream, which asks what you can do, a long pause counts and there is only the first help, and none at its first note.
const FIRST = 6, // seconds at the first note until there is help, to tune
  MORE = 5, // seconds until there is more help
  WAITS = 2.5; // a step so many times as long as it should be was a pause
function waitForYou() {
  const e = g.ev[g.i - 1];
  if (ctx.currentTime < g.hush || (!e && dreaming())) return;
  const over = ctx.currentTime - g.last,
    // after bars of your own with no printed note, no more than one and a half bars of waiting are added to them
    step = e && (e.sp + 1.5 * (g.p.jam ? Math.min(e.sp, g.p.bar) : e.sp)) * g.per + 1.5,
    // at the first note there is no step to go by. In a later round the last note of the one before still has its time. A stretch begins anew too, whatever was before it
    soon = e ? (g.i === g.sec?.a ? Math.min(step, FIRST) : step) : FIRST + (g.laps.length ? g.ev.at(-1).sp * g.per : 0);
  if (e) dance(e.p + Math.min(e.d, over / g.per), playing());
  // a printed name is no news, so there the help begins with it
  const early = dreaming() ? page.names !== 'off' : page.names === 'on' || g.sec || g.bars || seq?.finale,
    most = dreaming() ? 1 : early ? 2 : 3;
  if (g.stall >= most || over <= soon + g.stall * MORE) return;
  if (!g.stall++ && e) g.stalls++; // who has not begun yet did not get stuck
  if (dreaming()) wentWrong(g.i);
  const due = g.ev[g.i],
    lack = lacking(g.p, due, m => g.got.has(m)), // of a chord: what is still missing
    fingers = fingersOf(due, lack),
    notes = list(lack.map(n => n.s)),
    named = early || g.stall > 1,
    lit = g.stall > 1 && g.stall === most;
  if (named) el(g.i).classList.add('help');
  if (lit)
    showKeys(
      yours(due).map(n => n.m),
      fingers,
    );
  if (seq?.finale) return say(notes);
  // a finger is only said for a hand that misses one key: more of them are on the picture
  const hands = [true, false].map(lh => lack.filter(n => left(g.p, n) === lh)),
    finger = own => (lit && own.length === 1 && fingers[own[0].m] ? `, with finger ${fingers[own[0].m]}` : '');
  say(
    !named
      ? `Next: ${where(top(due).step)}`
      : hands.every(own => own.length)
        ? hands.map((own, i) => `${i ? 'Right' : 'Left'} hand: ${list(own.map(n => n.s))}${finger(own)}.`).join(' ')
        : lit
          ? `${notes}, the lit key${lack.length > 1 ? 's' : ''}${finger(lack)}`
          : `Next: ${notes}`,
    g.p.read || dreaming() || g.stalls < 2 ? '' : posture(), // a first pause is only a pause
  );
}
// By microphone nobody knows if you don't play or if it does not hear you. When no note was heard for a while, a sign shows how much arrives, and words say so when nothing did.
const UNHEARD = "I can't hear your piano. Put the phone closer to it.",
  RING = 1; // seconds in which the last note may still sound
function hearsYou() {
  if (g.hear) return listens(null);
  const t = ctx.currentTime,
    {quiet, last} = g;
  if (quiet.at !== last) Object.assign(quiet, {at: last, from: last, heard: false});
  if (g.lead || t < g.hush || notYet() || deaf()) Object.assign(quiet, {from: t, heard: false}); // it does not wait for you now
  const over = t - Math.max(quiet.from, last); // last may be still to come, as the band plays up to your note
  if (over > RING) quiet.heard ||= arrives();
  listens(over > FIRST ? level() : null, quiet.heard ? '' : UNHEARD);
}
// The fingers of these notes of event e, by key. One that is not known is left out.
function fingersOf(e, notes) {
  const all = {};
  for (const lh of [true, false]) {
    const own = plays(g.p, lh).find(a => a.i === e.k);
    for (const n of notes) {
      if (left(g.p, n) !== lh) continue;
      const f = own?.f?.[own.n.findIndex(a => a.m === n.m)] || (n === top(e) && e.f);
      if (f) all[n.m] = f;
    }
  }
  return all;
}

// You lead, but a solo keeps its beat: a printed note you leave out there goes by, and the band plays on.
// In a stretch for one hand, what only the other hand has goes by too, when it is due at your speed.
function carryOn() {
  if (g.lead || g.hear || (!g.p.jam && !g.p.calls && !g.sec?.one)) return;
  const e = g.ev[g.i],
    pv = g.ev[g.i - 1],
    begins = g.i === g.sec?.a,
    alone = !yours(e).length;
  if (!alone && (!e.jam || !pv || begins)) return;
  const due = g.last + (begins ? 0.5 : span(g.p, pv.p, e.p) * g.per); // half a second after the words of the stretch, as in upTo()
  if (ctx.currentTime < due + (alone ? 0 : 0.4 * g.per)) return;
  evs()[pg(g.i)].setAttribute('class', alone ? 'ev hit' : 'ev');
  playTheirs(e, due);
  backing(e, due);
  if (g.gh) ghosts(e.p, e.p + e.sp, due);
  advance(g.i + 1, due);
}
// Back in the run: in time again from this bar, or from the note that waits for you.
function pickUp() {
  g.hold = null;
  g.last = ctx.currentTime;
  if (g.hear) return;
  say('Carry on', '');
  if (g.lead) countIn(resumeAt());
}
to.play = play;
