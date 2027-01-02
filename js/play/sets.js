// A set: pieces played one after another. A gig, a booking, the dream, or the finale.

import {$, cur, dreaming, flow, save, seq, setCur, setMd, setSeq, store, to} from '../state.js';
import {byId, piece, short} from '../content/pieces.js';
import {LINES} from '../content/reading.js';
import {WON} from '../content/soloist.js';
import {HALL, VENUE, eventOf, gigNameOf} from '../content/venues.js';
import {MEMBERS, SOLOIST} from '../content/members.js';
import {band} from '../draw/people.js';
import {draw} from '../draw/sheet.js';
import {guest, say, seats, show} from '../draw/stage.js';
import {PASS, earn, gigPassed, gigStars, openTo} from './progress.js';
import {gigScore, needed, neededInTime, stars, tellApart} from './score.js';
import {EVEN, NOTHING, tellHow} from './tale.js';
import {end} from './clock.js';
import {earnCoins, payFor} from './shop.js';
import {buttons, card} from '../screens/page.js';
import {clapped} from '../scenes/scenes.js';
import {bandName} from '../screens/bandname.js';
import {any, list, lower} from '../util.js';

// A set is seq: items, each {p} or {gen}, the piece or how to make it, with what to say. k: the one it is at. res: the numbers of those that were played. over(seq): what comes after the last one.
// next(numbers): in the dream and in a booking, where what you played decides what comes. speed: of an item that goes faster than its tune is printed (how() in modes.js).

// Put a piece on the page, ready to play from the top as it is written. Nothing is left of the piece before it.
export function putUp(p) {
  setMd({hand: 'b', slip: false});
  flow.pending = flow.redo = '';
  setCur(p);
  draw(p);
  $('prog').style.width = 0;
  $('stage').classList.remove('dream');
  buttons();
}

// Show the tune the set has come to. go: it also starts by itself, after a moment.
export function seqShow(go) {
  const it = seq.items[seq.k];
  putUp(it.gen ? it.gen() : it.p);
  card();
  say(...(it.say || [short(cur)]));
  if (dreaming()) seats();
  clearTimeout(flow.gapT);
  flow.gapT = 0;
  if (go) startSoon(seq, seq.k);
}
// the stage and the next music stay up meanwhile: no header, no buttons
function startSoon(s, k) {
  const start = () => {
    flow.gapT = 0;
    if (seq === s && s.k === k) to.play();
  };
  flow.gapT = setTimeout(start, s.aud ? 1100 : 1800);
}

// st: the numbers of the tune that was just played. n: how many of the band were playing.
export function seqNext(st, n) {
  const s = seq,
    k = s.k + 1;
  s.next ? s.next(st) : s.res.push(st);
  const more = k < s.items.length;
  end(more);
  show(n);
  if (more) {
    s.k = k;
    return seqShow(true);
  }
  setSeq(null);
  if (!s.aud) tellApart(s.res);
  s.over(s);
}

// ---------- your own gigs ----------
// Each venue has its kind of evening (EVENT in content/venues.js): what is played, one item after another.
const TESTED = ['G1', 'F1', 'D1']; // the scales that open the set at the end of the bar tour: the ones you just learnt
let scale = ''; // the one of this evening: the refresher tells you
export const drawScale = () => (scale = any(TESTED));
// part: the sign and the words of its mark on the result. say: what the stage says before it, when that is not its name.
const ITEMS = {
  audition([one, two]) {
    const p = byId(scale || drawScale());
    return [
      {p, part: ['scales', 'The run up'], say: ['Here we go', `${short(p)}, once up and down`]},
      {p: one, part: ['tune', short(one)]},
      {
        p: LINES.find(l => l.id === 'ln0r').gen(),
        part: ['read', "The guest's part"],
        say: ['A guest comes up', 'They hand you a part. Read it with the drums.'],
      },
      {p: two, part: ['tune', short(two)]},
    ];
  },
};
// The takes of a recording: the stars of each one, and the crowd. again: one more take of the same recording.
export const TAKES = 3;
let takes = [];

export function gig(v, again) {
  const kind = VENUE[v].kind,
    ps = setOf(v).map(byId),
    items = (ITEMS[kind] || (ps => ps.map(p => ({p}))))(ps);
  if (!again || !flow.takes) takes = [];
  flow.takes = TAKES - takes.length;
  setSeq({
    v,
    k: 0,
    res: [],
    joined: '',
    takes: kind === 'takes',
    over: gigEnd,
    items: items.map((it, i) => ({
      say: i
        ? [`Next: ${short(it.p)}`, '']
        : kind === 'takes'
          ? [`Take ${takes.length + 1}`, short(it.p)]
          : [bandName() ? `${bandName()}, live` : gigNameOf(v), items.map(x => short(x.p)).join(' + ')],
      ...it, // what it says itself goes first
    })),
  });
  guest(v);
  seqShow();
}

// What the gig of venue v pays when it is passed, more from place to place. The notes and the stars count as in a booking (payFor() in shop.js). Nothing from the shop adds to it.
const FEE = [40, 20]; // coins in the garage, and for each place after it
export const gigFee = v => FEE[0] + FEE[1] * v;
// save.paid: what the gig of each venue has paid so far. Played again, it pays only what it is better than that.
function payGig(v, first, n) {
  const had = save.paid?.[v] || 0,
    pay = payFor(gigFee(v), first, n);
  if (pay <= had) return {more: 0, words: ''};
  (save.paid ||= {})[v] = pay;
  return {more: pay - had, words: earnCoins(pay - had)};
}

// The crowd is the score of one run. More tries do not add to it.
// It claps before the result comes up. There is none in the studio, and the gig that leads to the finale has its end there.
function gigEnd(s) {
  const {cap} = VENUE[s.v],
    {first, steady, held, share} = gigScore(s.res),
    crowd = Math.round(cap * share),
    old = save.gig[s.v] || 0,
    won = stars({first, steady, held}),
    n = gigStars(won),
    pct = x => Math.round(x * 100) + '%';
  if (crowd > old) save.gig[s.v] = crowd;
  // a gig of the tour brings the soloist an instrument, the first time (meet() in finish.js)
  const fresh = n >= PASS && save.open === s.v ? WON.find(x => x.from === s.v) : undefined;
  flow.taken = band() > SOLOIST ? fresh : undefined;
  if (n >= PASS) openTo(s.v + 1);
  const how = howItWas(s, won, n >= PASS);
  // what it still needs, for the career sign of the first screen (day.js), and how close it was, with the tune whose bars come before the next try
  if (n >= PASS) {
    delete save.lacks?.[s.v];
    delete save.again?.[s.v];
  } else if (!gigPassed(s.v)) {
    (save.lacks ||= {})[s.v] = won[0] ? 'time' : 'notes';
    (save.again ||= {})[s.v] = {id: how.id, ...how.short};
  }
  earn('gig' + s.v, n);
  const pay = n >= PASS ? payGig(s.v, first, n) : undefined;
  if (s.takes) flow.takes = TAKES - takes.push(won);
  tellHow(how);
  const heard = !s.takes && !(s.v === HALL && gigPassed(HALL)),
    best = old && heard ? ` Best crowd here: ${Math.max(old, crowd)}.` : '';
  say(
    s.takes ? `Take ${takes.length} is on tape` : heard ? `${crowd} of ${cap} stayed to the end` : gigNameOf(s.v),
    `Right first time ${pct(first)}, steady ${pct(steady)}, long notes held ${pct(held)}.${best}${pay?.more ? ` ${pay.more} coins. ${pay.words}` : ''}${flow.taken ? ` ${MEMBERS[SOLOIST].called} takes up the ${flow.taken.name.toLowerCase()}: ${flow.taken.why}.` : ''}${s.joined}`,
  );
  flow.pending = 'gig';
  flow.lastGig = s.v;
  buttons();
  // how each part of the bar tour's set went
  const signs = s.items
    .map(({part}, i) => part && [...part, gigStars(stars(gigScore([s.res[i]]))) >= PASS])
    .filter(Boolean);
  const result = () => to.result(won, heard ? [crowd, cap, old] : [], s.v, signs, pay, s.takes ? takes : undefined);
  store(); // all of it, should you close the game while they clap
  heard ? clapped(s.v, share, n >= PASS, result) : result();
}

// How the evening went, in words, out of what each tune says of itself (review() in tale.js). need: what was missing, when it was not enough: how it was, and what it takes. short: the same in numbers, ok of n where it takes need, or nothing when they are not known. id: the tune that cost the most, when it has bars to fix.
// Where nothing is to fix, it speaks of the tunes alone, and not of a scale or a line.
function howItWas({res, items}, won, passed) {
  const all = res.map((run, i) => ({
      p: run.p,
      name: items[i].part?.[1] || short(run.p),
      ...run.said,
      song: run.p.ev.length && !run.p.loop && !run.p.read,
    })),
    byCost = [...all].sort((a, b) => a.cost - b.cost),
    by = byCost.at(-1).fix === NOTHING && all.some(x => x.song) ? byCost.filter(x => x.song) : byCost,
    [best, worst] = [by[0], by.at(-1)],
    name = x => (all.length > 1 ? `${x.name}: ` : ''),
    bars = name(worst) ? 'bars' : 'Bars',
    N = res.reduce((a, t) => a + t.N, 0),
    right = N - res.reduce((a, t) => a + t.bad, 0),
    onTime = res.every(t => t.onTime !== undefined) && res.reduce((a, t) => a + t.onTime, 0);
  return {
    short: passed
      ? undefined
      : !won[0]
        ? {ok: right, n: N, need: needed(N)}
        : onTime === false
          ? undefined
          : {ok: onTime, n: N, need: neededInTime(N)},
    need: passed
      ? ''
      : !won[0]
        ? [`${right} of ${N} notes right`, `A gig needs ${needed(N)}.`]
        : onTime === false
          ? ['It was uneven', 'A gig needs steady time.']
          : [`${onTime} of ${N} notes in time`, `A gig needs ${neededInTime(N)}.`],
    good: best.good && (all.length > 1 ? `${name(best)}${lower(best.good)}` : best.good),
    // the bars once, by their numbers, and then the worst of it. They are the ones that Fix this bit plays. Even pairs are so all through the tune, so no bars are named
    fix:
      !passed && worst.bars.length > 1 && worst.fix !== EVEN
        ? `${name(worst)}${bars} ${list(worst.bars)} cost the most. ${worst.fix}`
        : all.length > 1 && worst.fix.startsWith('Bar ')
          ? `${worst.name}, ${lower(worst.fix)}`
          : name(worst) + worst.fix,
    id: !passed && worst.song && worst.bars.length ? worst.p.id : '',
  };
}

// the ids of the tunes played at venue v: those of the last time there, or the first ones. The concert in the hall has no choice.
export function setOf(v) {
  const {gig: all, own} = VENUE[v],
    {set} = eventOf(v),
    had = (save.sets?.[v] || []).filter(id => all.includes(id)).slice(-set);
  return [...(v === HALL ? all.slice(0, 2) : had.length === set ? had : all.slice(0, set)), ...(own ? [own] : [])];
}
export const pick = () => {
  setSeq(null);
  flow.played = false;
  putUp(piece());
  card();
};
