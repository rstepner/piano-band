// Laps, solos and the end of a run: the numbers, and what they prove.

import {$, dreaming, flow, g, save, seq, src, store} from '../state.js';
import {isLong} from '../music.js';
import {crash, ctx} from '../sound.js';
import {SC, SC1} from '../content/scales.js';
import {POS} from '../content/reading.js';
import {mark} from '../draw/sheet.js';
import {MEMBER, WHO, band, crew, dance, say, show} from '../draw/stage.js';
import {aim} from '../piano/mic.js';
import {backing, clearPage, end, farKeys, keepSlips} from './run.js';
import {seqNext} from './sets.js';
import {buttons, done, result, slipChip} from '../screens/cards.js';

// note what a finished run proved, and say so when it brings a new member
function proved(what) {
  const was = band();
  if (what) save.flag[what] = 1;
  if (SC1.filter((sc, i) => save.best[sc.id] || save.best[SC[i].id]).length >= 3) save.flag.scales = 1;
  for (let i = was; i < band(); i++) joins.push(i);
  store();
  crew();
  let out = '';
  for (let i = was; i < band(); i++) out += ` ${MEMBER[i][0]} joins your band for good: ${MEMBER[i][1]}.`;
  if (out) show(band());
  return out;
}

// A scale or drill with a repeat sign goes round in laps. The band stays, and one more player joins after each clean lap.
export function lap() {
  const r = g.r.slice(g.lapR),
    med = [...r].sort((a, b) => a.q - b.q)[r.length >> 1]?.q || 1,
    slips = g.wrong + g.skips - g.lapMiss;
  g.laps.push({clean: !slips, bpm: Math.round(60 / (med * g.p.q))});
  g.lapR = g.r.length;
  g.lapMiss = g.wrong + g.skips;
  if (g.laps.length >= 6) return finish();
  if (g.p.solo && !g.soloed && src !== 'mic' && g.laps.filter(l => l.clean).length > 1) return solo();
  let who = '';
  if (!slips && g.n < band()) {
    who = ` ${WHO[g.n]} joined.`;
    g.n++;
    show(g.n);
    if (g.n > 1) crash(ctx.currentTime);
  }
  evs().forEach(e => e.setAttribute('class', 'ev'));
  g.i = 0;
  g.grid = -99;
  $('prog').style.width = 0;
  mark();
  if (src === 'mic') aim(0, true);
  say(
    `Lap ${g.laps.length + 1}`,
    (slips
      ? `${slips} slip${slips === 1 ? '' : 's'} last lap.`
      : `Clean lap at ${g.laps[g.laps.length - 1].bpm}.${who}`) +
      ` Keep going. ${farKeys() && src !== 'mic' ? 'A top key ends it, or pause and leave.' : 'To end it, pause and leave.'}`,
  );
}

// After two clean laps of a scale: four bars where any note of the scale counts, with the whole band keeping the beat.
function solo() {
  g.solo = {t0: g.last + g.ev[g.ev.length - 1].d * g.per, next: 0, hits: 0, pcs: new Set(g.ev.map(e => e.n[0].m % 12))};
  g.soloed = true;
  g.grid = -99;
  g.i = 0;
  if (g.n < band()) {
    g.n = band();
    show(g.n);
  }
  crash(ctx.currentTime);
  evs().forEach(e => e.setAttribute('class', 'ev'));
  $('prog').style.width = 0;
  say('Your solo', 'Four bars. Play any notes of this scale, in any order. Then the scale comes back.');
}
export function soloTick() {
  const s = g.solo,
    now = ctx.currentTime,
    beat = (now - s.t0) / g.per;
  while (s.next < 16 && s.t0 + s.next * g.per < now + 0.15) {
    backing({p: s.next, d: 0.5}, s.t0 + s.next * g.per, true);
    s.next += 0.5;
  }
  dance(Math.max(0, beat), g.n);
  if (beat >= 12 && !s.told) {
    s.told = true;
    say('Last solo bar', 'Then start the scale again from its first note.');
  }
  if (beat >= 16) soloEnd(now);
}
export function soloEnd(t) {
  const n = g.solo.hits;
  g.solo = null;
  g.grid = -99;
  g.last = t;
  mark();
  say(`Lap ${g.laps.length + 1}`, `${n} note${n === 1 ? '' : 's'} in your solo. Now the scale again.`);
}
// this run finished nothing, so Next does what it did before Again
export function notDone() {
  flow.pending = flow.redo;
  flow.redo = '';
  buttons();
}
function finishLaps() {
  const p = g.p,
    N = g.laps.length,
    clean = g.laps.filter(l => l.clean),
    best = Math.max(0, ...clean.map(l => l.bpm)),
    old = save.best[p.id] || 0,
    n = g.n;
  let tip = !N
    ? 'No full lap yet.'
    : clean.length
      ? `Best clean lap: ${best} beats a minute.`
      : 'No clean lap yet. Slow down until every note is right.';
  if (best > old) {
    save.best[p.id] = best;
    tip += old ? ` New best, up from ${old}.` : ' That is your speed to beat.';
  } else if (old) tip += ` Your best: ${old}.`;
  if (best && (SC1.includes(p) || SC.includes(p))) tip += skill('scale', best);
  tip += proved(/^ch|^L6a/.test(p.id) && clean.length ? 'chords' : '');
  store();
  crash(ctx.currentTime);
  end();
  show(n);
  say(`${N} lap${N === 1 ? '' : 's'}`, tip);
  if (N) done();
  else notDone();
  result([
    ['lap', N, 'Laps'],
    ['ok', `${clean.length}/${N}`, 'Clean laps'],
    ...(best ? [['bpm', best, 'Beats a minute', best > old]] : []),
  ]);
}
export function finish() {
  if (g.p.loop && !seq) return finishLaps();
  const p = g.p,
    o = g.o,
    r = g.r,
    N = g.ev.length,
    dr = dreaming(),
    // the band led: the slowest speed it played at, and each step is compared with the speed at that moment
    med = o.lead ? Math.max(g.tp, ...r.map(a => a.per)) : [...r].sort((a, b) => a.q - b.q)[r.length >> 1]?.q || 1;
  const lg = r.map(a => Math.log(a.q / (a.per || med))),
    dev = Math.sqrt(lg.reduce((s, a) => s + a * a, 0) / (lg.length || 1));
  // the band keeps the beat for you, so notes you did not play in time count against steady
  const steady = Math.max(0, Math.round((100 - 100 * dev) * (o.lead ? g.st.filter(x => x === 1).length / N : 1))),
    bpm = Math.round(60 / (med * p.q)),
    slow = r.reduce((a, b) => (b.q > a.q ? b : a), {q: 0, p: 0});
  const miss = g.wrong + g.skips,
    old = save.best[p.id] || 0,
    n = g.n,
    full = o.hand === 'b',
    longs = g.ev.filter(e => isLong(p, e)).length,
    held = longs ? ` Long notes held: ${Math.max(0, longs - g.cut.size)} of ${longs}.` : '';
  let tip = '';
  if (slow.q > med * 1.5 && !o.lead) tip = `Slowest spot: bar ${Math.floor(slow.p / p.bar) + 1}. `;
  if (!dr && full && r.length && miss <= 1 && bpm > old) {
    save.best[p.id] = bpm;
    tip += old ? `New best speed, up from ${old}.` : 'That is your speed to beat.';
  } else if (old) tip += `Best clean speed: ${old}.`;
  if (!dr) {
    keepSlips(true);
    store();
  }
  // what this run proved: steady time through a whole tune, or a clean set of chord changes
  const flag = p.read
    ? ''
    : p.loop
      ? /^ch|^L6a/.test(p.id) && !miss
        ? 'chords'
        : ''
      : p.ev.length >= 20 && steady >= 75 && miss <= 2
        ? 'beat'
        : '';
  if (seq) {
    if (!dr) {
      if (!p.read && !p.loop) save.fin[p.id] = 1;
      seq.joined = (seq.joined || '') + (p.read ? '' : proved(flag));
      crash(ctx.currentTime);
    } // nothing is won in a dream
    return seqNext({p, N, bad: g.bad.size, miss, steady, bpm, longs, cuts: g.cut.size}, n);
  }
  if (p.read) {
    const ids = [...new Set(p.ev.map(e => e.n[0].id))]
      .filter(i => save.read[i])
      .sort((a, b) => save.read[b] - save.read[a])
      .slice(0, 3);
    const N = p.ev.length,
      ok = N - g.bad.size;
    crash(ctx.currentTime);
    end();
    show(n);
    if (p.line) {
      const sc = Math.round((100 * ok) / N);
      let up = '';
      if (sc >= 85 && src !== 'mic' && p.pi === save.rp && save.rp < 3) {
        save.rp++;
        store();
        up = ` Your reading lines move up to ${POS[save.rp][0]}.`;
      }
      say(
        `${sc}% right first time`,
        `${ok} of ${N} notes, at ${med.toFixed(1)} seconds a note.${src === 'mic' ? ' Not kept: the mic cannot hear wrong keys.' : skill('line', sc)}${up}`,
      );
      done();
      return result([
        ['aim', sc + '%', 'Right first time'],
        ['time', med.toFixed(1), 'Seconds a note'],
        slipChip(miss),
      ]);
    }
    tip = miss <= 2 && src !== 'mic' ? skill('read', +med.toFixed(1)) : '';
    say(
      `${med.toFixed(1)} seconds a note`,
      `${miss} slip${miss === 1 ? '' : 's'}.${tip}` +
        (ids.length ? ` Slowest to read: ${ids.join(', ')}. They will come up more next time.` : ''),
    );
    done();
    return result([['time', med.toFixed(1), 'Seconds a note'], slipChip(miss)]);
  }
  const cuts = g.cut.size;
  if (full) save.fin[p.id] = 1;
  store();
  crash(ctx.currentTime);
  end();
  show(n);
  say(
    `${bpm} beats a minute`,
    `${steady}% steady, ${miss} slip${miss === 1 ? '' : 's'}.${held} ${tip}` + (full ? proved(flag) : ''),
  );
  if (full) done();
  else notDone(); // one hand alone does not finish a lesson
  result([
    ['bpm', bpm, 'Beats a minute', full && r.length && miss <= 1 && bpm > old],
    ['even', steady + '%', 'Steady'],
    slipChip(miss),
    ...(longs ? [['long', `${Math.max(0, longs - cuts)}/${longs}`, 'Long notes held']] : []),
  ]);
}

// three skill numbers, one entry a day each: reading speed on random notes, cleanest scale speed, first-try reading
const SKILL = {
  read: ['Reading speed', 'seconds a note, lower is better', -1, 'Play a Read the notes drill with 2 slips or fewer.'],
  scale: ['Scale speed', 'beats a minute, cleanest lap', 1, 'Play a clean lap of any scale.'],
  line: ['First-try reading', '% of notes right first time', 1, 'Play a reading line.'],
};

// keep the day's best, and say what the entry before today was
function skill(k, v) {
  const h = (save.hist[k] = save.hist[k] || []),
    day = new Date().toLocaleDateString('en-CA'),
    last = h[h.length - 1];
  if (last && last[0] === day) {
    if ((v - last[1]) * SKILL[k][2] > 0) last[1] = v;
  } else {
    h.push([day, v]);
    if (h.length > 90) h.shift();
  }
  store();
  const pv = h[h.length - 2];
  return pv ? ` Last time: ${pv[1]}.` : '';
}
export const nums = () =>
  Object.entries(SKILL)
    .map(([k, [t, unit, up, how]]) => {
      const h = save.hist[k] || [],
        v = h.map(x => x[1]),
        lo = Math.min(...v),
        hi = Math.max(...v),
        a = v[0],
        b = v[v.length - 1];
      const pts = v
        .map(
          (y, i) =>
            `${v.length > 1 ? 4 + (i * 92) / (v.length - 1) : 50},${hi > lo ? 26 - ((y - lo) * 22) / (hi - lo) : 15}`,
        )
        .join(' ');
      const trend =
        v.length < 2
          ? ''
          : (b - a) * up > 0
            ? `better than ${a} at the start`
            : b === a
              ? 'level with the start'
              : `behind ${a} at the start`;
      return `<div class="sk"><b>${v.length ? b : '–'}</b><span>${t}<small>${v.length ? unit + (trend ? ', ' + trend : '') : how}</small></span><svg viewBox="0 0 100 30">${v.length > 1 ? `<polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` : v.length ? '<circle cx="50" cy="15" r="3" fill="currentColor"/>' : ''}</svg></div>`;
    })
    .join('');

// a new member gets a moment of their own, once the tune or the set is over
export const joins = [];
