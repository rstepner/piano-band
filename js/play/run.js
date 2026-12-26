// One run of a piece: it starts, your keys are judged, the band follows you, it ends.

import {$, cur, dreaming, flow, g, paused, save, seq, setCur, setG, setPaused, sleep, src, store} from '../state.js';
import {NN, barNo, isLong, reach, top} from '../music.js';
import {audio, bass, crash, ctx, guitar, hat, kick, orch, pno, root, snare, vol} from '../sound.js';
import {piece} from '../content/pieces.js';
import {draw, el, evs, holdBar, mark, oops, page, pg} from '../draw/sheet.js';
import {WHO, band, base, bobs, dance, hideKeys, say, scene, setStage, show, showKeys, strike} from '../draw/stage.js';
import {coach, startHand, where} from '../draw/hands.js';
import {an, chip, connect, micLabel, roomNoise} from '../piano/input.js';
import {aim, hearMic, meter, setFloor, setLoud} from '../piano/mic.js';
import {how, lineup, okey, pm} from './modes.js';
import {barsOf, clock, countIn, key, round, secEnd, startOf} from './lead.js';
import {finish, lap, notDone, soloEnd, soloTick} from './finish.js';
import {dream} from './dream.js';
import {again, buttons, card, met, next} from '../screens/cards.js';
import {restart} from '../screens/pause.js';
import {obK} from '../screens/first-run.js';
import {menu} from '../screens/menu.js';

export let lastName = '';
export const setLastName = x => {
  lastName = x;
};
export let shift = null;
export const setShift = x => {
  shift = x;
};
// How far the keyboard is set from the music, in keys, as key m says when event e is due. null: this key does not tell.
export const octaveOf = (m, e) => {
  if (e.n.some(n => n.m === m)) return 0;
  const d = m - top(e).m;
  return d % 12 ? null : d;
};
// the shift found in reading practice is kept from run to run, for as long as this piano is connected
let readShift = 0;
export const forgetOctave = () => {
  readShift = 0;
};
export let got = new Set();
// all notes black again
export const clearPage = () => evs().forEach(e => e.setAttribute('class', 'ev'));
export const farKeys = () => cur && reach(cur)[0] > 38 && reach(cur)[1] < 82;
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
  if (paused || !g || !g.hold || g.hold.m !== m) return;
  const h = g.hold;
  g.hold = null;
  if ((!g.lead && h.k !== g.i - 1) || h.lap !== g.laps.length || g.solo || g.r.length < 3) return;
  const e = g.ev[h.k];
  if (isLong(g.p, e) && ctx.currentTime - h.t < e.d * g.per * 0.55) cut(h.k);
}
export function onMidi(m, ts, v) {
  if (!g && met()) return; // a new member is on: any key moves on
  if (paused || (g && g.hear)) return;
  if (src !== 'midi' && src !== 'ble') return;
  if (obK >= 0) {
    if (obK === 2 && !flow.busy) dream(); // the hall is waiting: any key starts it
    return;
  }
  // the band plays as loud as you do: its volume follows how hard the last few keys were struck
  if (v && g && vol) {
    g.vel = g.vel ? g.vel * 0.7 + v * 0.3 : v;
    vol.gain.setTargetAtTime(Math.max(0.3, Math.min(1, 0.25 + g.vel / 110)), ctx.currentTime, 0.25);
  }
  let far = farKeys() && (m <= 36 || m >= 84);
  // not a far key when it is a note of the piece in the octave the player is using
  if (far && g) {
    const [lo, hi] = reach(cur);
    far = shift === null ? (m - top(g.ev[g.i]).m) % 12 !== 0 : m < lo + shift || m > hi + shift;
  }
  if (far) {
    const low = m <= 36;
    if (!g && !gapT) return low ? again() : next();
    if (low) restart();
    else if (g?.p.loop && !seq) finish();
    return;
  }
  if (!g) return;
  if (g.lead) return key(m, ts);
  if (g.solo) {
    const x = m - (shift || 0),
      s = g.solo;
    if ((ctx.currentTime - s.t0) / g.per >= 15 && g.ev[0].n[0].m === x)
      soloEnd(ctx.currentTime); // the scale started a touch early: take it
    else {
      if (s.pcs.has(((x % 12) + 12) % 12)) s.hits++;
      return;
    }
  }
  const e = g.ev[g.i],
    want = e.n.map(n => n.m);
  let w = top(e);
  // Keyboard set to another octave: follow it. Not in reading practice, where the octave is part of the answer.
  if (shift === null && !g.p.read) shift = octaveOf(m, e);
  const x = m - (shift || 0);
  if (want.includes(x)) {
    got.add(x);
    if (!want.every(n => got.has(n))) return;
    const lag = (performance.now() - ts) / 1000,
      t = ctx.currentTime - (lag > 0 && lag < 0.1 ? lag : 0);
    g.hold = {k: g.i, lap: g.laps.length, t, m};
    return hit(g.i, t);
  }
  const pv = g.ev[g.i - 1];
  if (pv && pv.n.some(n => n.m === x)) return;
  {
    const left = e.n.filter(n => !got.has(n.m));
    w = left.find(n => (n.m - x) % 12 === 0) || left[left.length - 1];
  } // in a chord: the note still missing
  const fin = w === top(e) && e.f;
  const d = x - w.m,
    oct = d % 12 === 0,
    n = Math.abs(d) / 12;
  // The same octave miss twice on the very first note of a reading drill: the keyboard is set an octave off, so follow it.
  if (oct && g.p.read && !g.i && !g.skips && d === g.off) {
    readShift = shift = (shift || 0) + d;
    return onMidi(m, ts);
  }
  g.off = oct ? d : 0;
  if (!g.miss) g.wrong++; // a note counts once, however often it goes wrong
  wentWrong(g.i);
  g.flow = Math.max(0, g.flow - 2);
  g.miss++; // one slip costs two notes of progress toward the band, not all of it
  oops(oct ? d : 0);
  if (oct && g.miss < 3)
    return say(
      'Right note, wrong octave',
      `Play it ${n > 1 ? n + ' octaves' : 'one octave'} ${d < 0 ? 'higher' : 'lower'}.`,
    );
  const not = oct ? 'Right note, wrong octave' : `Not ${NN[((x % 12) + 12) % 12]}`;
  if (g.sec) {
    el(g.i).classList.add('help');
    if (g.miss > 1) showKeys(want, fin ? {[w.m]: fin} : {});
    return say(not);
  }
  if (g.miss > 2) {
    el(g.i).classList.add('help');
    showKeys(want, fin ? {[w.m]: fin} : {});
    say(not, `You need ${w.s}, the pink key${fin ? ', with finger ' + fin : ''}.`);
  } else if (save.names === 'on' || g.miss > 1) {
    el(g.i).classList.add('help');
    say(not, `You need ${w.s}.`);
  } else say(not, `Look again. It is ${where(w.step)}.`);
}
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
  card(null);
  flow.pending = '';
  buttons();
  let ok = false;
  try {
    if (src !== 'mic') {
      audio();
      ctx.resume().catch(() => {});
    }
    if (!(await connect())) return;
    audio();
    await Promise.race([ctx.resume().catch(() => {}), sleep(900)]);
    if (ctx.state !== 'running') return say('Sound is asleep', 'Press Play once more to wake it up.');
    if (!seq && (save.piece === '?' || cur.read) && flow.played) {
      setCur(piece());
      draw(cur);
    }
    flow.played = true;
    if (src === 'mic') {
      say('One moment of quiet', 'Checking the room.');
      await sleep(500);
      setFloor(await roomNoise());
    }
    if (!src) return say('Lost the piano', 'Press Play to try again.'); // the input went away while we were starting
    ok = true;
  } finally {
    flow.busy = false;
    if (!ok) {
      hold(false); // the message is for the screen between runs
      notDone();
    }
  }
  const p = cur,
    o = how(p),
    L = o.song ? lineup(p, o) : {ev: p.ev};
  if (page.hd !== o.hand) draw(p);
  evs().forEach(e => e.setAttribute('class', 'ev'));
  $('prog').style.width = 0;
  setG({
    p,
    o,
    key: okey(p),
    ...L,
    i: 0,
    n: 0,
    flow: 0,
    wrong: 0,
    skips: 0,
    miss: 0,
    per: 60 / p.bpm,
    last: 0,
    grid: -99,
    r: [],
    stall: false,
    laps: [],
    lapR: 0,
    lapMiss: 0,
    bad: new Set(),
    cut: new Set(),
  });
  if (o.song) {
    g.tp = 60 / (o.bpm * p.q);
    g.per = g.tp;
    if (o.slip) g.tint = barsOf(0, g.ev.length - 1);
  }
  if (vol) vol.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05);
  awake();
  shift = p.read ? readShift : null;
  got.clear();
  lastName = '';
  setLoud(0);
  hold(true);
  show(0);
  mark();
  setStage(p);
  if (o.lead) {
    startHand(p);
    const keep = !$('keys').hidden;
    countIn(0);
    $('keys').hidden = !keep;
    raf = requestAnimationFrame(frame);
    return;
  }
  say(
    p.t.split(',')[0].split(' (')[0],
    'Start when you like.' + (navigator.wakeLock ? '' : ' If the screen dims, set Auto-Lock to Never.'),
  );
  startHand(p);
  if (o.song) upTo(0);
  if (src === 'mic') aim(0);
  raf = requestAnimationFrame(frame);
}
export function hit(k, t) {
  const E = evs();
  for (let j = g.i; j < k; j++) {
    E[pg(j)].setAttribute('class', 'ev skip');
    g.skips++;
    wentWrong(j);
  }
  const e = g.ev[k],
    pv = g.ev[g.i - 1];
  E[pg(k)].setAttribute('class', 'ev hit');
  lastName = top(e).s;
  if (pv && g.i > (g.sec ? g.sec.a : 0)) {
    const beats = e.p - pv.p,
      dt = Math.max(0.03, t - g.last),
      q = dt / (beats * g.per);
    if (k === g.i && g.r.length > 2 && isLong(g.p, pv) && q < 0.6) cut(g.i - 1); // the next note came before the long one was over
    if (k === g.i && !g.sec) g.r.push({q: dt / beats, p: e.p});
    if (g.p.read && k === g.i && dt < 20 && !dreaming()) {
      const id = e.n[0].id,
        v = Math.min(8, dt + g.miss * 2);
      save.read[id] = save.read[id] ? save.read[id] * 0.6 + v * 0.4 : v;
    }
    const rd = g.p.read;
    if (q > (rd ? 0.3 : 0.45) && q < (rd ? 3 : 2.2))
      g.per = Math.max(
        0.12,
        Math.min(rd ? 3 : 1.8, g.per * (g.r.length < 4 ? 0.4 : 0.7) + (dt / beats) * (g.r.length < 4 ? 0.6 : 0.3)),
      );
    // A note counts toward the band when it is roughly in time. In reading practice it only has to come before the hint.
    // The drummer joins after 4 such notes, the others after 6 more each.
    if (!dreaming() && k === g.i && (rd ? !g.stall : q > 0.5 && q < 2) && ++g.flow >= (g.n ? 6 : 4) && g.n < band()) {
      g.flow = 0;
      say(
        `${WHO[g.n]} ${g.n ? 'is' : 'are'} in!`,
        g.n === 2 ? 'Full band. Keep it steady.' : !g.n && g.vel ? 'They play as loud as you do.' : '',
      );
      g.n++;
      show(g.n);
      if (g.n > 1) crash(ctx.currentTime);
    }
  }
  backing(e, t);
  if (g.gh) ghosts(e.p, e.p + e.sp, t);
  advance(k + 1, t);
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
  const c = ctx.currentTime,
    lastEv = g.ev[g.ev.length - 1].p;
  for (
    let x = Math.ceil(e.p * 2 - 1e-6) / 2;
    x <= (free ? e.p + e.d - 0.01 : Math.min(e.p + (e.sp ?? e.d), lastEv)) + 1e-6;
    x += 0.5
  ) {
    if (x <= g.grid || x < 0) continue;
    if (x === e.p && g.grid > -99 && e.p > 0 && g.n === 0 && !dreaming()) continue;
    const at = t + (x - e.p) * g.per;
    g.grid = x;
    if (at < c - 0.12) continue;
    slot(x, Math.max(c, at), free);
  }
}

// what the band plays at half beat x of the tune
export function slot(x, T, free) {
  const p = g.p,
    hb = p.hb || p.bar,
    b = ((x % p.bar) + p.bar) % p.bar,
    on = b % 1 === 0;
  if (g.bm) x = g.bm[Math.min(g.bm.length - 1, barNo(p, x))] * p.bar + b;
  const ch = p.h[Math.max(0, Math.min(p.h.length - 1, Math.floor((free ? x % (p.h.length * hb) : x) / hb)))];
  if (dreaming()) {
    if (on) seq.in.forEach(k => orch(k, ch, T, g.per, b));
    return;
  }
  if (g.n > 0) {
    if (b === 0 || (p.bar === 4 && b === 2)) kick(T);
    else if (on) snare(T);
    hat(T, on ? 0.14 : 0.08);
  }
  if (g.n > 1 && (b === 0 || (p.bar === 4 && b === 2))) bass(root(ch), T, g.per * (p.bar === 3 ? 2 : 1.6));
  if (g.n > 2 && on && b !== 0) guitar(ch, T);
}

// You lead: the other hand's notes from beat a up to beat b, with beat a at time t.
function ghosts(a, b, t) {
  const c = ctx.currentTime;
  for (const h of g.gh)
    if (h.p > a - 1e-6 && h.p < b - 1e-6) pno(h.m, Math.max(c, t + (h.p - a) * g.per), h.d * g.per, 0.17);
}

// You lead, and the other hand starts before yours does: the band plays up to your first note, then waits.
export function upTo(k) {
  const a = startOf(k),
    n = g.ev[k].p - a,
    t = ctx.currentTime + 0.5;
  g.last = ctx.currentTime;
  if (g.gh.some(h => h.p > a - 1e-6 && h.p < a + n - 1e-6)) {
    ghosts(a, a + n, t);
    g.last = t + n * g.per;
  }
}

// what goes wrong while you practise a hard spot is not held against you
export const wentWrong = i => {
  (g.sec || g).bad.add(i);
};

// the bars that went wrong are kept for next time, from runs of the whole tune only
export function keepSlips(all) {
  if (!g || !g.o.song || g.hear || g.o.slip || !(all || g.bad.size)) return;
  pm(g.p).slips = [...new Set([...g.bad].map(i => barNo(g.p, g.ev[i].p)))].sort((a, b) => a - b);
  store();
}
export function frame() {
  if (!g) return;
  scene();
  if (src === 'mic' && an && !g.hear) {
    hearMic();
    if (!g) return;
    meter();
  }
  if (g.lead) {
    clock();
    if (g && !paused) raf = requestAnimationFrame(frame);
    return;
  }
  if (g.solo) {
    soloTick();
    raf = requestAnimationFrame(frame);
    return;
  }
  const e = g.ev[g.i - 1];
  if (e) {
    const over = ctx.currentTime - g.last;
    dance(e.p + Math.min(e.d, over / g.per), g.n);
    if (!g.stall && over > (e.sp ?? e.d) * g.per * 2.5 + 1.5) {
      g.stall = true;
      wentWrong(g.i);
      g.flow = 0;
      if (save.names !== 'off') el(g.i).classList.add('help');
      const w = save.names === 'off' ? where(top(g.ev[g.i]).step) : g.ev[g.i].n.map(n => n.s).join(' and ');
      if (g.sec)
        say(w); // nobody walks off while you practise a hard spot
      else if (g.n) {
        g.n--;
        show(g.n);
        say(`${WHO[g.n]} walked off`, `Next note: ${w}. Stuck? Tap the music to pause, then skip it.`);
      } else say(`Next: ${w}`, 'Stuck? Tap the music to pause, then skip the note.');
    }
  }
  raf = requestAnimationFrame(frame);
}

// on: a set goes on, so the screen stays as it is while you play
export function end(on) {
  cancelAnimationFrame(raf);
  keepSlips();
  setG(null);
  hold(!!on);
  document.body.classList.remove('led');
  if (paused) {
    setPaused(false);
    $('pause').hidden = true;
    if (ctx) ctx.resume().catch(() => {});
  }
  drowse();
  hideKeys();
  $('score')
    .querySelectorAll('.bar')
    .forEach(b => b.classList.remove('here'));
  if (src === 'mic') chip(micLabel());
  $('stop').hidden = true;
  bobs.forEach((b, i) => b.setAttribute('transform', base[i]));
  strike(on);
}
