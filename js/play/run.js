// One run of a piece: it starts, your keys are judged, the band follows you, it ends.

import {$, cur, dreaming, flow, g, paused, save, seq, setCur, setG, setPaused, sleep, src, store} from '../state.js';
import {NN, barLen, barNo, inBar as into, isLong, judged, lasts, octaveOff, reach, song, top} from '../music.js';
import {audio, bass, crash, ctx, guitar, hat, kick, orch, root, rouse, snare, tuneUp, under, vol} from '../sound.js';
import {piece} from '../content/pieces.js';
import {HALL} from '../content/venues.js';
import {SOLOIST} from '../draw/people.js';
import {bare, draw, el, evs, feet, holdBar, mark, oops, page, strayed, uncover} from '../draw/sheet.js';
import {allOnTime} from '../draw/timing.js';
import {WHO, band, dance, hideKeys, say, scene, setStage, show, showKeys, strike, tell} from '../draw/stage.js';
import {coach, startHand, where} from '../draw/hands.js';
import {connect} from '../piano/input.js';
import {aim, hearMic, roomNoise} from '../piano/mic.js';
import {how, lineup, okey, pm} from './modes.js';
import {clock, countIn, inBar, key, ownPace, round, secEnd, secGo, startOf, turn} from './lead.js';
import {forget, goOn, stopped, ticking} from './clock.js';
import {deaf, loose, other, span, turns} from './feel.js';
import {finish, lap, notDone} from './finish.js';
import {LEVELS, levelFor} from './keys.js';
import {feel} from './change.js';
import {fill, full, players, rich} from './ladder.js';
import {chords, soloKey, soloTick} from './solo.js';
import {dream, onward} from './dream.js';
import {ear} from './ear.js';
import {heard, struck} from './touch.js';
import {down, inStep, tellPedal} from './pedal.js';
import {lifted, record} from './tape.js';
import {strayKey} from './tale.js';
import {firstKey, notYet, shutStrip, teach, teachTick} from './teach.js';
import {between, freshPiece, rungNow, seenIt} from './rehearsal.js';
import {again, buttons, card, met, next, resting} from '../screens/cards.js';
import {away, pause, restart} from '../screens/pause.js';
import {DREAMING, obK} from '../screens/first-run.js';
import {menu} from '../screens/menu.js';

export let lastName = '';
export const setLastName = x => {
  lastName = x;
};
// how far the keyboard is set from the music, in keys. null: not known yet
export let shift = null;
export const setShift = x => {
  shift = x;
};
// the shift found in reading practice is kept from run to run, for as long as this piano is connected
let readShift = 0;
export const forgetOctave = () => {
  readShift = 0;
};
// the notes of a chord that are down already
export let got = new Set();
// all notes black again
export const clearPage = () => {
  evs().forEach(e => e.setAttribute('class', 'ev'));
  feet();
  allOnTime();
  if (g) g.when = {};
};
export const farKeys = () => cur && reach(cur)[0] > 38 && reach(cur)[1] < 82;

// a long note let go, or left, too early
function cut(i) {
  const key = g.laps.length + ':' + i;
  if (g.cut.has(key)) return;
  g.cut.add(key);
  el(i)?.classList.add('cut');
  holdBar(i);
  const e = g.ev[i],
    nm =
      {1.5: 'dotted quarter note', 2: 'half note', 3: 'dotted half note', 4: 'whole note'}[e.d / g.p.q] || 'long note';
  say(
    'Hold the long notes',
    g.lead || g.sec ? '' : `That ${nm} lasts ${e.d} beat${e.d === 1 ? '' : 's'}. Count them out before you move on.`,
  );
}
export function onOff(m) {
  if (ctx) lifted(m, ctx.currentTime);
  if (paused || !g || !g.hold || g.hold.m !== m) return;
  if (down) g.hold.up = true;
  else released();
}
// the held note stops: its key came up, or the pedal that still held it did
export function released() {
  const h = g.hold;
  g.hold = null;
  g.held = ctx.currentTime - h.t;
  if ((!g.lead && h.k !== g.i - 1) || h.lap !== g.laps.length || g.solo || g.r.length < 3) return;
  const e = g.ev[h.k];
  if (isLong(g.p, e) && ctx.currentTime - h.t < lasts(e) * g.per * 0.55) cut(h.k);
}

// a key goes down: m the key, ts when, v how hard
export function onMidi(m, ts, v) {
  if (!g && (met() || onward())) return; // a scene is on, or the orchestra plays: any key moves on
  if (paused) return away ? pause(false) : undefined;
  if (g && stopped()) return goOn(); // the sound sleeps, and this key wakes it
  if (g?.hear) return;
  if (src !== 'midi' && src !== 'ble') return;
  if (g?.copy) return g.copy.key(m, ts); // hear it, copy it, read it (copy.js)
  if (obK >= 0) {
    if (obK === DREAMING && !flow.busy) dream(); // the hall is waiting: any key starts it
    return;
  }
  if (g) loudness(v);
  if (g) record(m, struckAt(ts), v);
  if (g?.hold?.m === m) g.hold.up = false;
  if (isFar(m)) return farKey(m);
  if (!g || ctx.currentTime < g.hush) return;
  if (notYet() && !firstKey(m)) return;
  if (g.solo && soloKey(m)) return;
  if (g.lead) return key(m, ts);
  if (loose(m, ctx.currentTime)) return;
  judge(m, ts);
}

// the band plays as loud as you do: its volume follows how hard the last few keys were struck
function loudness(v) {
  g.press = v;
  g.vel = g.vel ? g.vel * 0.7 + v * 0.3 : v;
  vol.gain.setTargetAtTime(Math.max(0.3, Math.min(1, 0.25 + g.vel / 110)), ctx.currentTime, 0.25);
}

// how the step to this note was played, after dt seconds: see score.js
export function touch(dt) {
  const held = Math.min(1, g.held / dt);
  g.held = Infinity;
  return {held, v: g.press};
}

function isFar(m) {
  if (!farKeys() || (m > 36 && m < 84)) return false;
  if (!g) return true;
  // not a far key when it is a note of the piece in the octave the player is using
  if (shift === null) return (m - top(g.ev[g.i]).m) % 12 !== 0;
  const [lo, hi] = reach(cur);
  return m < lo + shift || m > hi + shift;
}
function farKey(m) {
  const low = m <= 36;
  if (!g && between()) return next();
  if (resting()) return;
  if (!g && !gapT) return low ? again() : next();
  if (low) return restart();
  if (g?.p.loop && !seq) finish(); // a set is not cut short by a stray key
}

const pitch = x => ((x % 12) + 12) % 12;

// Two keys running the same octave off: your hand has moved, so follow it.
export function goAlong(octaves) {
  g.home = shift || 0;
  g.off = 0;
  shift = g.home + octaves;
}
// A key that does not fit in the octave you are followed in, but is just what is printed, or fits where you were before, brings you back.
// So one stray key can't make the right ones wrong: with two hands, a C for the left is also the C of the right an octave off.
export function comeBack(m) {
  if (!shift && g.home === undefined) return;
  const fits = s => [g.ev[g.i], g.ev[g.i - 1]].some(e => e?.n.some(n => n.m === m - s)),
    back = [0, g.home].find(s => s !== undefined && fits(s));
  if (back === undefined || fits(shift || 0)) return;
  shift = back;
  delete g.home;
}

// you lead: is this the key the music waits for?
function judge(m, ts) {
  const e = g.ev[g.i];
  comeBack(m);
  // Keyboard set to another octave: follow it. Not in reading practice, where the octave is part of the answer.
  if (shift === null && !g.p.read) shift = octaveOff(e, m) ?? null;
  const x = m - (shift || 0),
    is = n => n.m === x;
  if (e.n.some(is)) return rightKey(e, m, x, ts);
  if (g.ev[g.i - 1]?.n.some(is)) return; // the note before, struck again
  wrongKey(e, m, x, ts);
}

// when a key was struck, on the clock of the sound engine: the message took a moment to get here
export function struckAt(ts) {
  const lag = (performance.now() - ts) / 1000;
  return ctx.currentTime - (lag > 0 && lag < 0.1 ? lag : 0);
}
function rightKey(e, m, x, ts) {
  g.off = 0;
  const t = struckAt(ts);
  if (!got.size) got.from = t;
  if (!got.has(x)) struck(e, x, t);
  inStep(t);
  got.add(x);
  if (!e.n.every(n => got.has(n.m))) return;
  g.hold = {k: g.i, lap: g.laps.length, t, m};
  hit(g.i, t);
}
function wrongKey(e, m, x, ts) {
  const left = e.n.filter(n => !got.has(n.m)),
    need = left.find(n => (n.m - x) % 12 === 0) || left[left.length - 1], // in a chord: the note still missing
    d = x - need.m,
    octaves = d % 12 ? 0 : d;
  // In a reading drill only on the very first note: then the keyboard is set an octave off.
  if (octaves && octaves === g.off && (!g.p.read || (!g.i && !g.skips))) {
    goAlong(octaves);
    if (g.p.read) readShift = shift;
    return judge(m, ts);
  }
  g.off = octaves;
  if (!g.miss && judged(e)) g.wrong++; // a note counts once, however often it goes wrong
  g.miss++;
  wentWrong(g.i);
  strayKey(g, g.i, x);
  g.flow = Math.max(0, g.flow - 2); // one slip costs two notes of progress toward the band, not all of it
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
  const not = octaves ? 'Right note, wrong octave' : `Not ${NN[pitch(x)]}`,
    finger = need.f ?? need.finger ?? ((need.l ?? need.lh) && e.lf ? e.lf : need === top(e) && e.f),
    named = g.sec || g.miss > 1 || save.names === 'on';
  if (named) el(g.i).classList.add('help');
  if (g.miss > (g.sec ? 1 : 2))
    showKeys(
      e.n.map(n => n.m),
      finger ? {[need.m]: finger} : {},
    );
  if (g.sec) return say(not);
  if (g.miss > 2) return say(not, `You need ${need.s}, the pink key${finger ? ', with finger ' + finger : ''}.`);
  say(not, named ? `You need ${need.s}.` : `Look again. It is ${where(need.step)}.`);
}

// what goes wrong while you practise a hard spot is not held against you
export const wentWrong = i => {
  if (!judged(g.ev[i])) return;
  (g.sec || g).bad.add(i);
};

// the frame that comes next, to call it off
export let raf = 0;
export const setRaf = x => {
  raf = x;
};
let wl = null;

// keep the phone awake while you play: your hands are on the piano, not the screen
export const awake = async () => {
  try {
    wl = await navigator.wakeLock?.request('screen');
  } catch (e) {}
};
const drowse = () => {
  wl?.release().catch(() => {});
  wl = null;
};

// hold: the screen of a run without a run, between two tunes of a set. gapT: the timer that ends it.
export let gapT = 0;
export const setGapT = x => {
  gapT = x;
};
export const hold = on => {
  document.body.classList.toggle('run', on);
  $('setup').hidden = on;
};
export async function play() {
  if (flow.busy || g) return;
  flow.busy = true;
  clearTimeout(gapT);
  gapT = 0;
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

// the sound and the piano. false: one is missing, and the player knows which
export async function wired() {
  rouse();
  if (!(await connect())) return false;
  audio();
  if (seq?.v === HALL) tuneUp(); // the orchestra is wanted after the concert
  await Promise.race([ctx.resume().catch(() => {}), sleep(900)]);
  if (ctx.state === 'running') return true; // if its clock stands still all the same, ticking() sees it
  tell('Sound is asleep', 'Tap for sound', 'sound');
  return false;
}

// the sound, the piano, the notes and a quiet room. false: something is missing, and the player knows what
export async function getReady() {
  if (!(await wired())) return false;
  // a surprise scale and a reading line are new every time
  if (!seq && !cur.part && (save.piece === '?' || cur.read) && flow.played) {
    setCur(freshPiece() || piece());
    draw(cur);
  }
  flow.played = true;
  if (src === 'mic') {
    say('One moment of quiet', 'Checking the room.');
    await sleep(500);
    await roomNoise();
  }
  if (src) return true;
  tell('Lost the piano', 'Connect it again, then play on.', 'lost'); // the input went away while we were starting
  return false;
}

// Everything there is to know about a run. Other files read and change it as g.
function newRun(p, o) {
  const beat = 60 / (o.bpm ? o.bpm * p.q : p.bpm);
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
    press: 0, // how hard the last key was struck
    vel: 0, // and the last few
    keys: [], // and each key of a tune, see touch.js
    foot: {used: false, ok: new Set()}, // the pedal in this run, and the marks where it was in time, see pedal.js
    covered: false, // the left hand is louder than the tune

    n: seq?.finale ? band() : 0, // how many of the band play
    flow: 0, // notes in time since somebody joined: enough of them and the next one joins
    grid: -99, // the last half beat the band played, so that none is played twice

    miss: 0, // wrong keys on this note
    off: 0, // the last one was this many keys off, when it was the right note in another octave
    stall: false, // you have been looking for this note for a while
    coached: false, // a tip about the hand is up
    wrong: 0, // notes that got a wrong key
    skips: 0, // notes skipped or missed
    bad: new Set(), // events that went wrong in any way
    cut: new Set(), // long notes cut short, as lap:event
    r: [], // how long the notes took: q seconds a beat, at beat p

    laps: [], // laps done: clean or not (a scale: steady too), and how fast
    lapR: 0, // where this lap starts in r
    lapMiss: 0, // slips before this lap
    solo: null, // your solo, while it lasts
    soloed: false, // you had it
    level: o.scale ? levelFor(p) : 0, // of its key, see keys.js
    rung: o.scale && levelFor(p) === LEVELS ? full() : Math.min(rungNow(), full()), // a scale: how far the groove is up its ladder, see ladder.js
    ragged: 0, // ragged laps in a row
    slowed: false, // the band took a step back
    hard: [], // the notes that were hard in the lap before
    drilled: new Set(), // the notes that had their practice in this run
    turn: '', // the bar of a call or of a solo in the tune, while it lasts, see feel.js
    lit: false, // the keys for that solo are shown
    hits: 0, // keys struck in it

    // the band leads, see lead.js
    lead: false, // the clock runs, and does not wait for you
    hear: false, // Hear it: the band plays the whole tune
    t0: 0, // when beat 0 falls
    c0: 0, // the beat the count-in starts on
    from: 0, // the beat the music starts on after the count-in
    i0: 0, // the event it starts on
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
    lost: new Set(), // the notes missed since then, without a wrong key: played after all, they are no slips
    stops: 0, // how often the tune or scale stopped for such practice
    practised: new Set(), // events that had their practice after a few slips. Each has it once in a run
    hush: 0, // until then the game says what comes now, and no key counts, see turn() in lead.js
    sec: null, // the stretch being practised: events a to b, see stretch() in lead.js
    tint: null, // the bars in colour: the stretch, or the bit to fix
    teach: null, // a part is being shown, or played with the hand beside it, see teach.js
    rounds: null, // and how each time through it went, see tale.js
  };
}
// what the line under the music asks of your foot, for so many seconds
const PEDAL = 'Foot down. At each notch, lift and press again.',
  TIP = 4.5;
function begin() {
  if (cur.kind === 'Ear') return ear(cur);
  const p = cur,
    o = how(p);
  if (page.hd !== o.hand) draw(p);
  clearPage();
  $('prog').style.width = 0;
  setG(newRun(p, o));
  if (g.bars) g.tint = new Set(g.bars);
  vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
  awake();
  shift = p.read && !o.lead ? readShift : null; // the drummer does not wait while you find the octave
  got.clear();
  lastName = '';
  hold(true);
  show(g.n);
  mark();
  setStage(p);
  if (p.part) {
    if (p.quick) {
      ownPace(); // a refresher: you know it
      startHand(p);
    } else teach(seenIt());
  } else if (o.lead) {
    startHand(p);
    const keys = $('keys').hidden;
    const tip = tellPedal(p) ? TIP : 0;
    countIn(0, '', tip || undefined);
    if (tip) turn('ped', PEDAL, tip);
    $('keys').hidden = keys; // the count-in clears them, but now is when you need them
  } else if (g.bars) {
    secGo();
    if (src === 'mic') aim(0);
  } else {
    say(
      p.t.split(',')[0].split(' (')[0],
      'Start when you like.' + (navigator.wakeLock ? '' : ' If the screen dims, set Auto-Lock to Never.'),
    );
    startHand(p);
    const tip = tellPedal(p) ? TIP : 0;
    if (tip) turn('ped', PEDAL, tip);
    upTo(0, tip);
    if (src === 'mic') aim(0);
  }
  raf = requestAnimationFrame(frame);
  if (document.hidden) pause(true, true); // you left while it was getting ready
}

// Event k was played at time t. The microphone may have missed the notes before it.
export function hit(k, t) {
  if (g.copy) return g.copy.heard(k);
  const e = g.ev[k],
    before = g.ev[g.i - 1],
    inOrder = k === g.i;
  for (let j = g.i; j < k; j++) {
    el(j).setAttribute('class', 'ev skip');
    g.skips++;
    wentWrong(j);
  }
  el(k).setAttribute('class', 'ev hit');
  lastName = top(e).s;
  if (before && g.i > (g.sec ? g.sec.a : 0)) {
    const beats = span(g.p, before.p, e.p),
      dt = Math.max(0.03, t - g.last),
      q = dt / (beats * g.per); // 1: as fast as you were playing
    if (inOrder && g.r.length > 2 && isLong(g.p, before) && q < 0.6) cut(g.i - 1); // the next note came before the long one was over
    if (inOrder && judged(e))
      (g.sec || g).r.push({q: dt / beats, p: e.p, gap: got.size ? t - got.from : 0, ...touch(dt)});
    if (inOrder && g.p.read && !dreaming()) remember(e.n[0].id, dt);
    follow(dt / beats, q);
    // A note counts toward the band when it is roughly in time. In reading practice it only has to come before the hint.
    if (inOrder && !dreaming() && !bare(g.p) && (g.p.read ? !g.stall : q > 0.5 && q < 2)) earn();
  }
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
  g.i = i;
  g.last = t;
  g.stall = false;
  g.miss = 0;
  got.clear();
  $('prog').style.width = (i / g.ev.length) * 100 + '%';
  if (g.sec && i > g.sec.b) return secEnd();
  if (i >= g.ev.length && g.o.slip) return round();
  if (i >= g.ev.length) return g.p.loop && !seq ? lap() : finish();
  mark();
  coach(i);
  if (src === 'mic') aim(i);
}

// The band plays up to your next note at your speed, then waits for you.
// free: the band runs on its own clock (a solo), so the beats go past the last note and the chords go round again
export function backing(e, t, free) {
  const now = ctx.currentTime,
    until = free ? e.p + e.d - 0.01 : Math.min(e.p + e.sp, g.ev[g.ev.length - 1].p);
  for (let x = Math.ceil(e.p * 2 - 1e-6) / 2; x <= until + 1e-6; x += 0.5) {
    if (x <= g.grid || x < 0) continue;
    g.grid = x;
    const at = t + span(g.p, e.p, x) * g.per;
    if (at >= now - 0.12) slot(x, Math.max(now, at), free);
  }
}

// what the band plays at half beat x of the tune
export function slot(x, T, free) {
  const p = g.p,
    n = heard(),
    hb = p.hb || p.bar,
    b = into(p, x),
    len = barLen(p, barNo(p, x)),
    on = b % 1 === 0,
    beat = p.big ? b % p.big === 0 : on, // where you would tap your foot. big: the beats go in groups of so many
    strong = b === 0 || (len === 4 && b === 2);
  const last = g.ev.at(-1),
    rest = last.p + last.d - x; // beats to the end
  const ch = p.h[Math.max(0, Math.min(p.h.length - 1, Math.floor((free ? x % (p.h.length * hb) : x) / hb)))];
  seq?.beat?.(x);
  if (on) seq?.in?.forEach(k => orch(k, ch, T, g.per, b)); // the groups of the orchestra that are in, in the dream and in the finale
  if (dreaming()) return;
  if (n > 0) {
    if (!free) fill(x, T);
    if (feel(x, ch, T)) return;
    if (strong) kick(T);
    else if (beat) snare(T);
    hat(T, on ? 0.14 : 0.08);
    if (rich(x, ch, T)) return;
  }
  if (n > 1 && (p.big ? beat : strong)) bass(root(ch), T, g.per * (p.big || len === 3 ? 2 : 1.6));
  if (n > 2 && chords(x) && on && b % (p.big || len) !== 0) guitar(ch, T);
  // The soloist has one long, soft note on each chord of a tune, and leaves a bar alone in which somebody has a turn.
  const bar = barNo(p, x),
    turn = p.calls?.includes(bar) || p.jam?.bars.includes(bar);
  if (n > SOLOIST && song(p) && !g.sec && !turn && (p.meters ? !b : x % hb === 0))
    under(ch, T, Math.min(p.meters ? len : hb, rest) * g.per);
}

// You lead: the other hand's notes from beat a up to beat b, with beat a at time t.
export function ghosts(a, b, t) {
  const c = ctx.currentTime;
  for (const h of g.gh) if (h.p > a - 1e-6 && h.p < b - 1e-6) other(h, Math.max(c, t + span(g.p, a, h.p) * g.per));
}

// You lead, and the other hand starts before yours does: the band plays up to your first note, then waits. All of it in so many seconds.
export function upTo(k, secs = 0) {
  const a = startOf(k),
    n = g.ev[k].p - a,
    t = ctx.currentTime + secs + 0.5;
  g.last = ctx.currentTime + secs;
  if (g.gh.some(h => h.p > a - 1e-6 && h.p < a + n - 1e-6)) {
    ghosts(a, a + n, t);
    g.last = t + span(g.p, a, a + n) * g.per;
  }
}

// the bars that went wrong are kept for next time, from runs of the whole tune only
export function keepSlips(all) {
  if (!g || !g.o.song || g.p.part || g.hear || g.o.slip || !(all || g.bad.size)) return;
  pm(g.p).slips = [...new Set([...g.bad].map(i => barNo(g.p, g.ev[i].p)))].sort((a, b) => a - b);
  store();
}
// once a frame, as long as the run lasts
export function frame() {
  if (!g) return;
  if (!ticking()) {
    raf = requestAnimationFrame(frame);
    return;
  }
  scene();
  turns();
  if (!g) return;
  if (g.teach) teachTick();
  if (src === 'mic' && !g.hear && !deaf() && !notYet()) hearMic();
  if (!g) return;
  if (g.solo) soloTick();
  else if (g.lead) clock();
  else if (!notYet()) waitForYou();
  if (g) inBar();
  if (g && !paused) raf = requestAnimationFrame(frame);
}

// You lead: the band dances up to your next note. When it takes long you get its name, and one of the band walks off.
function waitForYou() {
  const e = g.ev[g.i - 1];
  if (!e || ctx.currentTime < g.hush) return;
  const over = ctx.currentTime - g.last;
  dance(e.p + Math.min(e.d, over / g.per), g.n);
  if (g.stall || over <= e.sp * g.per * 2.5 + 1.5) return;
  g.stall = true;
  wentWrong(g.i);
  g.flow = 0;
  const due = g.ev[g.i],
    noNames = save.names === 'off',
    w = noNames ? where(top(due).step) : due.n.map(n => n.s).join(' and ');
  if (!noNames) el(g.i).classList.add('help');
  if (g.sec || g.bars || seq?.finale) return say(w); // nobody walks off while you practise a hard spot, or in the finale
  if (!g.n) return say(`Next: ${w}`, 'Stuck? Tap the music to pause, then skip the note.');
  g.n--;
  show(g.n);
  say(`${WHO[g.n]} walked off`, `Next note: ${w}. Stuck? Tap the music to pause, then skip it.`);
}

// on: a set goes on, so the screen stays as it is while you play
export function end(on) {
  const changed = g && (g.p !== cur || g.solo);
  cancelAnimationFrame(raf);
  keepSlips();
  setG(null);
  forget();
  shutStrip();
  if (changed) draw(cur); // without the change of the last lap
  hold(!!on);
  document.body.classList.remove('led');
  if (paused) {
    setPaused(false);
    $('pause').hidden = true;
    if (ctx) ctx.resume().catch(() => {});
  }
  drowse();
  hideKeys();
  strike(on);
}
