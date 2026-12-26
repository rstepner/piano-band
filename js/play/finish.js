// Laps, solos and the end of a run: the numbers, and what they prove.

import {$, dreaming, flow, g, save, seq, src, store} from '../state.js';
import {barNo} from '../music.js';
import {crash, ctx} from '../sound.js';
import {SC, SC1} from '../content/scales.js';
import {POS} from '../content/reading.js';
import {kind} from '../content/pieces.js';
import {evs, mark} from '../draw/sheet.js';
import {MEMBER, WHO, band, crew, dance, say, show} from '../draw/stage.js';
import {aim} from '../piano/mic.js';
import {backing, end, farKeys, keepSlips} from './run.js';
import {numbers, usual} from './score.js';
import {seqNext} from './sets.js';
import {buttons, done, result, slipChip} from '../screens/cards.js';

// a new member gets a moment of their own, once the tune or the set is over
export const joins = [];

const count = (n, what) => `${n} ${what}${n === 1 ? '' : 's'}`;

// note what a finished run proved, and say so when it brings a new member
function proved(what) {
  const was = band();
  if (what) save.flag[what] = 1;
  if (SC1.filter((sc, i) => save.best[sc.id] || save.best[SC[i].id]).length >= 3) save.flag.scales = 1;
  store();
  crew();
  let out = '';
  for (let i = was; i < band(); i++) {
    joins.push(i);
    out += ` ${MEMBER[i][0]} joins your band for good: ${MEMBER[i][1]}.`;
  }
  if (out) show(band());
  return out;
}

// A scale or drill with a repeat sign goes round in laps. The band stays, and one more player joins after each clean lap.
export function lap() {
  const slips = g.wrong + g.skips - g.lapMiss,
    bpm = Math.round(60 / (usual(g.r.slice(g.lapR)) * g.p.q));
  g.laps.push({clean: !slips, bpm});
  g.lapR = g.r.length;
  g.lapMiss = g.wrong + g.skips;
  if (g.laps.length >= 6) return finish();
  if (g.p.solo && !g.soloed && src !== 'mic' && g.laps.filter(l => l.clean).length > 1) return solo();
  const news = slips ? `${count(slips, 'slip')} last lap.` : `Clean lap at ${bpm}.${lapJoin()}`;
  clearPage();
  mark();
  if (src === 'mic') aim(0, true);
  const stop = farKeys() && src !== 'mic' ? 'A top key ends it, or pause and leave.' : 'To end it, pause and leave.';
  say(`Lap ${g.laps.length + 1}`, `${news} Keep going. ${stop}`);
}
function lapJoin() {
  if (g.n >= band()) return '';
  const who = WHO[g.n];
  g.n++;
  show(g.n);
  if (g.n > 1) crash(ctx.currentTime);
  return ` ${who} joined.`;
}

// back to the first note, with no marks on the page
function clearPage() {
  evs().forEach(e => e.setAttribute('class', 'ev'));
  g.i = 0;
  g.grid = -99;
  $('prog').style.width = 0;
}

// After two clean laps of a scale: four bars where any note of the scale counts, with the whole band keeping the beat.
function solo() {
  g.solo = {t0: g.last + g.ev[g.ev.length - 1].d * g.per, next: 0, hits: 0, pcs: new Set(g.ev.map(e => e.n[0].m % 12))};
  g.soloed = true;
  if (g.n < band()) {
    g.n = band();
    show(g.n);
  }
  crash(ctx.currentTime);
  clearPage();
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
  say(`Lap ${g.laps.length + 1}`, `${count(n, 'note')} in your solo. Now the scale again.`);
}
// the run is over: a last crash, and the band stays on the stage as it was
function curtain() {
  const n = g.n;
  crash(ctx.currentTime);
  end();
  show(n);
}

// this run finished nothing, so Next does what it did before Again
function notDone() {
  flow.pending = flow.redo;
  flow.redo = '';
  buttons();
}

function finishLaps() {
  const p = g.p,
    N = g.laps.length,
    clean = g.laps.filter(l => l.clean),
    best = Math.max(0, ...clean.map(l => l.bpm)),
    old = save.best[p.id] || 0;
  let tip = 'No clean lap yet. Slow down until every note is right.';
  if (!N) tip = 'No full lap yet.';
  else if (best) tip = `Best clean lap: ${best} beats a minute.`;
  if (best > old) {
    save.best[p.id] = best;
    tip += old ? ` New best, up from ${old}.` : ' That is your speed to beat.';
  } else if (old) tip += ` Your best: ${old}.`;
  if (best && (SC1.includes(p) || SC.includes(p))) tip += skill('scale', best);
  tip += proved(best && kind(p) === 'Chords' ? 'chords' : '');
  curtain();
  say(count(N, 'lap'), tip);
  if (N) done();
  else notDone();
  const chips = [
    ['lap', N, 'Laps'],
    ['ok', `${clean.length}/${N}`, 'Clean laps'],
  ];
  if (best) chips.push(['bpm', best, 'Beats a minute', best > old]);
  result(chips);
}

export function finish() {
  if (g.p.loop && !seq) return finishLaps();
  const run = numbers(g);
  if (dreaming()) return seqNext(run, g.n); // nothing is won in a dream
  const old = save.best[run.p.id] || 0,
    best = g.o.hand === 'b' && g.r.length > 0 && run.miss <= 1 && run.bpm > old;
  if (best) save.best[run.p.id] = run.bpm;
  keepSlips(true);
  store();
  if (seq) finishInSet(run);
  else if (run.p.line) finishLine(run);
  else if (run.p.read) finishDrill(run);
  else finishTune(run, old, best);
}

// steady time through a whole tune is what brings the drummer
const provedBeat = ({p, steady, miss}) => proved(p.ev.length >= 20 && steady >= 75 && miss <= 2 ? 'beat' : '');

function finishInSet(run) {
  save.fin[run.p.id] = 1;
  seq.joined += provedBeat(run);
  crash(ctx.currentTime);
  seqNext(run, g.n);
}

function finishLine({p, N, bad, miss, beat}) {
  const ok = N - bad,
    score = Math.round((100 * ok) / N),
    pace = beat.toFixed(1);
  curtain();
  let up = '';
  if (score >= 85 && src !== 'mic' && p.pi === save.rp && save.rp < 3) {
    save.rp++;
    store();
    up = ` Your reading lines move up to ${POS[save.rp][0]}.`;
  }
  const kept = src === 'mic' ? ' Not kept: the mic cannot hear wrong keys.' : skill('line', score);
  say(`${score}% right first time`, `${ok} of ${N} notes, at ${pace} seconds a note.${kept}${up}`);
  done();
  result([['aim', score + '%', 'Right first time'], ['time', pace, 'Seconds a note'], slipChip(miss)]);
}

function finishDrill({p, miss, beat}) {
  const pace = beat.toFixed(1),
    slowest = [...new Set(p.ev.map(e => e.n[0].id))]
      .filter(i => save.read[i])
      .sort((a, b) => save.read[b] - save.read[a])
      .slice(0, 3);
  curtain();
  const last = miss <= 2 && src !== 'mic' ? skill('read', +pace) : '',
    hard = slowest.length ? ` Slowest to read: ${slowest.join(', ')}. They will come up more next time.` : '';
  say(`${pace} seconds a note`, `${count(miss, 'slip')}.${last}${hard}`);
  done();
  result([['time', pace, 'Seconds a note'], slipChip(miss)]);
}

// old: the best speed before this run. best: this run beat it.
function finishTune(run, old, best) {
  const {p, miss, beat, bpm, steady, longs, cuts} = run,
    {r, o} = g,
    whole = o.hand === 'b', // one hand alone does not finish a lesson
    slow = r.reduce((a, b) => (b.q > a.q ? b : a), {q: 0, p: 0}),
    held = Math.max(0, longs - cuts);
  let tip = longs ? ` Long notes held: ${held} of ${longs}. ` : ' ';
  if (slow.q > beat * 1.5 && !o.lead) tip += `Slowest spot: bar ${barNo(p, slow.p) + 1}. `;
  if (best) tip += old ? `New best speed, up from ${old}.` : 'That is your speed to beat.';
  else if (old) tip += `Best clean speed: ${old}.`;
  if (whole) save.fin[p.id] = 1;
  store();
  curtain();
  if (whole) tip += provedBeat(run);
  say(`${bpm} beats a minute`, `${steady}% steady, ${count(miss, 'slip')}.${tip}`);
  if (whole) done();
  else notDone();
  const chips = [['bpm', bpm, 'Beats a minute', best], ['even', steady + '%', 'Steady'], slipChip(miss)];
  if (longs) chips.push(['long', `${held}/${longs}`, 'Long notes held']);
  result(chips);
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
  Object.keys(SKILL)
    .map(k => {
      const [title, unit, , how] = SKILL[k],
        v = (save.hist[k] || []).map(x => x[1]);
      const words = v.length ? unit + trend(k, v) : how;
      return `<div class="sk"><b>${v.length ? v.at(-1) : '–'}</b><span>${title}<small>${words}</small></span><svg viewBox="0 0 100 30">${curve(v)}</svg></div>`;
    })
    .join('');
function trend(k, v) {
  const from = v[0],
    gain = (v.at(-1) - from) * SKILL[k][2];
  if (v.length < 2) return '';
  if (gain > 0) return `, better than ${from} at the start`;
  return gain ? `, behind ${from} at the start` : ', level with the start';
}
function curve(v) {
  if (!v.length) return '';
  if (v.length < 2) return '<circle cx="50" cy="15" r="3" fill="currentColor"/>';
  const lo = Math.min(...v),
    hi = Math.max(...v),
    x = i => 4 + (i * 92) / (v.length - 1),
    y = n => (hi > lo ? 26 - ((n - lo) * 22) / (hi - lo) : 15);
  return `<polyline points="${v.map((n, i) => `${x(i)},${y(n)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
}
