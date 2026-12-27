// A set: pieces played one after another. A gig, a booking, the dream, or the finale.

import {$, cur, dreaming, flow, save, seq, setCur, setMd, setSeq} from '../state.js';
import {ctx, orch} from '../sound.js';
import {byId, piece, short} from '../content/pieces.js';
import {LINES} from '../content/reading.js';
import {VENUE, gigNameOf} from '../content/venues.js';
import {draw} from '../draw/sheet.js';
import {guest, say, seats, show} from '../draw/stage.js';
import {paid} from './bookings.js';
import {end, gapT, play, setGapT} from './run.js';
import {PASS, earn, openTo} from './progress.js';
import {count, gigScore, stars, tellApart} from './score.js';
import {following, woke} from './dream.js';
import {bow} from './finale.js';
import {well} from './placing.js';
import {hasSolo, withSolo} from './gig-solo.js';
import {offRehearsal} from './rehearsal.js';
import {buttons, card, result} from '../screens/cards.js';
import {setOf} from '../screens/setlist.js';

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
  clearTimeout(gapT);
  setGapT(0);
  if (go) startSoon(seq, seq.k);
}
// the stage and the next music stay up meanwhile: no header, no buttons
function startSoon(s, k) {
  const start = () => {
    setGapT(0);
    if (seq === s && s.k === k) play();
  };
  setGapT(setTimeout(start, s.aud ? 1100 : 1800));
}

// st: the numbers of the tune that was just played. n: how many of the band were playing.
export function seqNext(st, n) {
  const s = seq,
    k = s.k + 1;
  // the dream: a part played well brings in its group, and how you played decides what comes next
  if (s.aud) {
    const {sec, rung} = s.items[s.k],
      ok = well(sec, st);
    s.res.push({sec, rung, ok});
    if (ok && !s.in.includes(sec)) {
      s.in.push(sec);
      orch(sec, st.p.h.at(-1), ctx.currentTime + 0.05, 0.9, 0);
    }
    s.items = [...s.items.slice(0, k), ...following(s.res)];
  } else s.res.push(st);
  const more = k < s.items.length;
  end(more);
  show(n);
  if (more) {
    s.k = k;
    return seqShow(true);
  }
  setSeq(null);
  if (!s.aud) tellApart(s.res);
  if (s.aud) woke(s);
  else if (s.finale) bow();
  else if (s.booking) paid(s);
  else gigEnd(s);
}

// ---------- your own gigs ----------
// Each venue has its kind of evening (EVENT in content/venues.js): what is played, one item after another.
const any = list => list[Math.floor(Math.random() * list.length)];
const TESTED = ['G1', 'F1', 'D1']; // the scales they ask for at the audition: the ones you just learnt
let scale = ''; // the one of this evening: the refresher tells you
export const drawScale = () => (scale = any(TESTED));
const ITEMS = {
  audition: ps => [
    {p: byId(scale || drawScale()), part: ['scales', 'Scale']},
    {p: ps[0], part: ['tune', 'Your piece']},
    {p: LINES.find(l => l.id === 'ln0r').gen(), part: ['read', 'Reading']},
  ],
};
// The takes of a recording: the stars of each one, and the crowd. again: one more take of the same recording.
const TAKES = 3;
let takes = [];
export const takesLeft = () => TAKES - takes.length;

export function gig(v, again) {
  const kind = VENUE[v].kind,
    ps = setOf(v).map(byId),
    items = (ITEMS[kind] || (ps => ps.map(p => ({p: hasSolo(p, v) ? withSolo(p) : p}))))(ps);
  if (!again || !takesLeft()) takes = [];
  setSeq({
    v,
    k: 0,
    res: [],
    joined: '',
    takes: kind === 'takes',
    items: items.map((it, i) => ({
      ...it,
      say: i
        ? [`Next: ${short(it.p)}`, '']
        : kind === 'takes'
          ? [`Take ${takes.length + 1}`, short(it.p)]
          : [gigNameOf(v), items.map(x => short(x.p)).join(' + ')],
    })),
  });
  guest(v);
  seqShow();
}

// The crowd is the score of one run. More tries do not add to it.
function gigEnd(s) {
  const {name, cap} = VENUE[s.v],
    {first, steady, held, share} = gigScore(s.res),
    crowd = Math.round(cap * share),
    old = save.gig[s.v] || 0,
    won = stars({first, steady, held}),
    n = count(won),
    pct = x => Math.round(x * 100) + '%';
  if (crowd > old) save.gig[s.v] = crowd;
  if (n >= PASS) openTo(s.v + 1);
  earn('gig' + s.v, n);
  if (s.takes) takes.push(won);
  const best = old ? ` Best crowd at the ${name.toLowerCase()}: ${Math.max(old, crowd)}.` : '';
  say(
    s.takes ? `Take ${takes.length} is on tape` : `${crowd} of ${cap} stayed to the end`,
    `Right first time ${pct(first)}, steady ${pct(steady)}, long notes held ${pct(held)}.${best}${s.joined}`,
  );
  flow.pending = 'gig';
  flow.lastGig = s.v;
  buttons();
  // what they thought of each part of the audition
  const signs = s.items
    .map(({part}, i) => part && [...part, count(stars(gigScore([s.res[i]]))) >= PASS])
    .filter(Boolean);
  result(won, [crowd, cap], s.v, signs, undefined, s.takes ? takes : undefined);
}

// leaving a gig or the rehearsal: back to the piece that is picked
export function offSet() {
  offRehearsal();
  if (!seq && flow.pending !== 'gig') return;
  setSeq(null);
  putUp(piece());
}
