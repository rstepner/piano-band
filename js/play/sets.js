// A set: pieces played one after another. A gig, or the dream.

import {$, cur, dreaming, flow, g, save, seq, setCur, setMd, setSeq, store} from '../state.js';
import {ctx, orch} from '../sound.js';
import {byId, piece, short} from '../content/pieces.js';
import {VENUE} from '../content/venues.js';
import {seats} from '../draw/hall.js';
import {draw} from '../draw/sheet.js';
import {say, show} from '../draw/stage.js';
import {end, gapT, play, setGapT} from './run.js';
import {well, woke} from './dream.js';
import {buttons, card, result} from '../screens/cards.js';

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
export function seqShow(go) {
  const it = seq.items[seq.k];
  putUp(it.gen ? it.gen() : it.p);
  card(null);
  say(...(it.say || [short(cur)]));
  if (dreaming()) seats();
  clearTimeout(gapT);
  const s = seq,
    k = s.k;
  setGapT(
    go
      ? setTimeout(
          () => {
            setGapT(0);
            if (seq === s && s.k === k) play();
          },
          seq.aud ? 1100 : 1800,
        )
      : 0,
  ); // the stage and the next music stay up meanwhile: no header, no buttons
}
export function seqNext(st, n) {
  const s = seq,
    sec = s.items[s.k].sec;
  let k = s.k + 1;
  s.res.push({...st, sec});
  // the dream: a part played well brings in its group and a harder one of the same kind. A rough one moves straight on.
  if (s.aud) {
    if (!well(sec, st)) while (k < s.items.length && s.items[k].sec === sec) k++;
    else if (!s.in.includes(sec)) {
      s.in.push(sec);
      orch(sec, st.p.h[st.p.h.length - 1], ctx.currentTime + 0.05, 0.9, 0);
    }
  }
  const more = k < s.items.length;
  end(more);
  show(n);
  if (more) {
    s.k = k;
    return seqShow(true);
  }
  setSeq(null);
  s.aud ? woke(s) : gigEnd(s);
}
export function gig(v) {
  const [name, , , , ids] = VENUE[v],
    ps = ids.map(byId);
  setSeq({
    v,
    k: 0,
    res: [],
    items: ps.map((p, i) => ({
      p,
      say: i
        ? [`Next: ${short(p)}`, '']
        : [
            save.band ? `${save.band} at the ${name.toLowerCase()}` : `${name} gig`,
            `${short(ps[0])} + ${short(ps[1])}`,
          ],
    })),
  });
  seqShow();
}

// The crowd is the score of one run: notes right first time, steady time, long notes held. More tries do not add to it.
function gigEnd(s) {
  const [name, , , cap] = VENUE[s.v],
    sum = k => s.res.reduce((a, r) => a + r[k], 0),
    first = 1 - sum('bad') / sum('N'),
    steady = sum('steady') / s.res.length / 100,
    held = sum('longs') ? 1 - Math.min(1, sum('cuts') / sum('longs')) : 1;
  const crowd = Math.round(cap * (0.55 * first + 0.3 * steady + 0.15 * held)),
    old = save.gig[s.v] || 0;
  if (crowd > old) save.gig[s.v] = crowd;
  store();
  say(
    `${crowd} of ${cap} stayed to the end`,
    `Right first time ${Math.round(first * 100)}%, steady ${Math.round(steady * 100)}%, long notes held ${Math.round(held * 100)}%.${old ? ` Best crowd at the ${name.toLowerCase()}: ${Math.max(old, crowd)}.` : ''}${s.joined || ''}`,
  );
  flow.pending = 'gig';
  flow.lastGig = s.v;
  buttons();
  result(
    [
      ['crowd', `${crowd}/${cap}`, 'Stayed to the end', crowd > old],
      ['aim', Math.round(first * 100) + '%', 'Right first time'],
      ['even', Math.round(steady * 100) + '%', 'Steady'],
      ['long', Math.round(held * 100) + '%', 'Long notes held'],
    ],
    [crowd, cap],
    s.v,
  );
}

// leaving a gig: back to the piece that is picked
export const offSet = () => {
  if (!seq && flow.pending !== 'gig') return;
  setSeq(null);
  putUp(piece());
};
