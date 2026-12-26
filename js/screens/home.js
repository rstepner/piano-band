// The road with its levels, one level and its steps, and your keys.

import {$, cur, flow, g, save, store} from '../state.js';
import {LESSONS, lesson, nick} from '../content/lessons.js';
import {CIRCLE, KEYTUNE, REL, kind, short} from '../content/pieces.js';
import {HUE, VENUE, venueOf} from '../content/venues.js';
import {INST, KIC, PLACE, SAND, STAR, TICK, YOU, esc, face, ic, road, tableau, tall, who} from '../draw/art.js';
import {draw, evs, move, pg} from '../draw/sheet.js';
import {band, say} from '../draw/stage.js';
import {nums} from '../play/finish.js';
import {gig, offSet} from '../play/sets.js';
import {card, choose, intro, meet, pick, ui} from './cards.js';
import {NIGHT} from './first-run.js';
import {menu} from './menu.js';

// what is done in a key, in the order it is learned, each with the piece that does it
export const steps = k => {
  const t = KEYTUNE[k],
    o = [
      [save.best[k + '1'] || save.best[k], k + '1'],
      [save.best['ch' + k] || (k === 'C' && save.best.L6a), 'ch' + k],
    ];
  if (t) o.push([t.some(id => save.fin[id] || save.best[id]), t[0]]);
  return o;
};
export let homeOn = false;
export const setHomeOn = x => {
  homeOn = x;
};
export function home() {
  menu(false);
  homeOn = true;
  view = 'keys';
  $('card').hidden = false;
  $('card').dataset.home = 1;
  $('cbig').textContent = 'Your keys';
  const all = [...CIRCLE, ...REL],
    begun = all.filter(k => steps(k).some(x => x[0])).length,
    nx = LESSONS.find(l => !save.done[l.id]);
  $('ctext').textContent =
    `Each key fills in as you learn its scale, its three chords and its tune. Major keys are outside, their minor partners inside. ${begun} of 24 begun. Tap a key to work on it${nx && lesson() ? ', or press Play for lesson ' + lesson().t.split('.')[0] : ''}.`;
  const pt = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`,
    sec = (r0, r1, a0, a1) =>
      `M${pt(r0, a0)}L${pt(r1, a0)}A${r1} ${r1} 0 0 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0} ${r0} 0 0 0 ${pt(r0, a0)}z`;
  const ring = (keys, r0, r1, fs) =>
    keys
      .map((k, i) => {
        const st = steps(k),
          mid = ((i * 30 - 90) * Math.PI) / 180,
          w = 30 / st.length,
          a = j => ((i * 30 - 105 + j * w) * Math.PI) / 180;
        return (
          `<g data-k="${k}">` +
          st
            .map((x, j) => `<path d="${sec(r0, r1, a(j), a(j + 1))}" fill="${x[0] ? '#ffd05a' : '#eadbd0'}"/>`)
            .join('') +
          `<path d="${sec(r0, r1, a(0), a(st.length))}" fill="none" stroke="#fff6ea" stroke-width="2"/><text x="${(((r0 + r1) / 2) * Math.cos(mid)).toFixed(1)}" y="${(((r0 + r1) / 2) * Math.sin(mid) + fs * 0.36).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#35102e">${k.replace('#', '♯').replace(/(?<=^[A-G])b/, '♭')}</text></g>`
        );
      })
      .join('');
  const tall = innerWidth <= 560;
  if (tall) $('cbig').textContent = 'Your keys: tap one';
  $('cbig').textContent = '';
  $('ckeys').innerHTML =
    `<div class="nums">${nums()}</div><svg class="circle" height="${Math.max(120, $('lane').clientHeight - 22 - (tall ? 30 : 0))}" viewBox="-100 -100 200 200">${ring(CIRCLE, 62, 99, 13) + ring(REL, 27, 60, 8.5)}</svg>`;
}
$('ckeys').addEventListener('change', e => {
  if (e.target.id === 'bn') {
    e.target.value = save.band = e.target.value.trim().slice(0, 24) || NIGHT;
    store();
  }
});

// all the stops of the home road, in order
export function stops(cur) {
  let x = 0;
  const put = (cls, w, attr, on, col, pic, label, more = '', r = 44) => {
    const t = road(x, w, on ? col : SAND);
    x += w;
    const tag = attr ? 'button' : 'div';
    return `<${tag} class="${cls}" ${attr} style="--w:${w}px;--y:${t.y}px;--r:${r}px;--c:${col}">${t.svg}<g transform="translate(${w / 2} ${t.y})">${pic}</g></svg><b>${label}</b>${more}</${tag}>`;
  };
  const level = (l, c) => {
    const f = frac(l),
      here = cur === l,
      start = save.aud && save.aud.play === l.id;
    return put(
      'lv' + (here ? ' cur' : ''),
      104,
      `data-lv="${l.id}" aria-label="Level ${LESSONS.indexOf(l) + 1}, ${nick(l)}${f >= 1 ? ', done' : ''}"`,
      f > 0 || here,
      c,
      `${here ? '<circle r="46" fill="#ffe7a8"/>' : ''}<circle r="33" fill="#fff"/><circle r="30" fill="${f >= 1 ? '#ffd05a' : '#fff'}" stroke="${c}" stroke-opacity=".3" stroke-width="6"/>` +
        (f > 0
          ? `<circle r="30" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(f * 188.5).toFixed(1)} 400" transform="rotate(-90)"/>`
          : '') +
        `<text y="9" text-anchor="middle" font-size="24">${LESSONS.indexOf(l) + 1}</text>${f >= 1 ? TICK : ''}` +
        (here && !tall()
          ? `<g transform="translate(-87.700 -150) scale(.450)">${band() ? [1, 2, 0].map(i => (i < band() ? who(i, true) : '')).join('') : YOU}</g>`
          : ''),
      nick(l),
      start ? '<i>START</i>' : '',
      33,
    );
  };
  return (
    VENUE.map(([name, , ids, cap], v) => {
      const c = HUE[v],
        ls = ids.map(id => LESSONS.find(l => l.id === id)),
        best = save.gig[v];
      return (
        put(
          'vn',
          132,
          '',
          ls.some(l => frac(l) > 0 || l === cur),
          c,
          PLACE[v](c),
          name,
        ) +
        ls.map(l => level(l, c)).join('') +
        put(
          'lv gig',
          120,
          `data-gig="${v}" aria-label="${name} gig${best ? `, best crowd ${best} of ${cap}` : ''}"`,
          best,
          c,
          STAR,
          'Gig',
          best ? `<small>${ic('crowd')}${best}/${cap}</small>` : '',
        )
      );
    }).join('') +
    put('vn next', 132, '', false, HUE[3], PLACE[3](HUE[3]), 'Record deal') +
    put('vn next', 132, '', false, HUE[4], PLACE[4](HUE[4]), 'World tour')
  );
}

// the steps of one level, on a road of their own
export function levelRoad(l) {
  let x = 0;
  const c = HUE[venueOf(l.id)];
  const dot = (k, ok, icon, label, big) => {
    const w = big ? 150 : 122,
      t = road(x, w, ok ? c : SAND);
    x += w;
    return `<button class="st${big ? ' big' : ''}${ok ? ' ok' : ''}" data-st="${k}" style="--w:${w}px;--y:${t.y}px;--r:${big ? 50 : 38}px;--c:${c}">${t.svg}</svg><span class="dot">${ic(icon)}${ok ? `<i>${ic('ok')}</i>` : ''}</span><span class="lb">${label}</span></button>`;
  };
  return (
    dot(-1, frac(l) > 0, 'idea', l.card.big) +
    l.parts
      .map((p, k) => {
        const kd = kind(p);
        return dot(k, stepDone(l, k), KIC[kd], short(p), kd === 'Tune');
      })
      .join('')
  );
}

// what home shows above the road: the band in the colour of the place you are at. On its side the page has no room for it: there the band stands on your stop.
export const homeTop = l =>
  tall()
    ? `<div class="hs" style="--c:${HUE[l ? venueOf(l.id) : 0]}">${tableau(band(), {ghosts: true, box: '-20 60 430 194'})}</div>`
    : '';
document
  .querySelector('header')
  .insertAdjacentHTML('afterbegin', `<button id="hm" aria-label="Home">${ic('home')}</button>`);
$('hm').onclick = () => {
  if (!g && !flow.busy) path();
};
export const stepDone = (l, k) => !!(save.pd[l.id] && save.pd[l.id][k]);
export const frac = l =>
  save.done[l.id] && !save.pd[l.id] ? 1 : l.parts.filter((_, k) => stepDone(l, k)).length / l.parts.length;
export let view = '';
export function path(open) {
  menu(false);
  homeOn = true;
  $('card').hidden = false;
  $('card').dataset.home = 'path';
  const cur = lesson(),
    l = open && LESSONS.find(x => x.id === open);
  view = l ? 'L:' + l.id : 'path';
  offSet();
  $('res').hidden = true;
  meet();
  ui(); // the page takes its new shape now, or the row could not be scrolled yet
  if (l) {
    $('ckeys').innerHTML =
      `<div class="ph" style="--c:${HUE[venueOf(l.id)]}"><button class="back" data-back="1" aria-label="Levels">${ic('back')}</button><b class="num">${LESSONS.indexOf(l) + 1}</b><b class="ttl">${nick(l)}</b></div>${homeTop(l)}<div class="row">${levelRoad(l)}</div>`;
    $('ckeys').dataset.l = l.id;
    return;
  }
  $('ckeys').innerHTML =
    `<div class="ph"><input id="bn" maxlength="24" autocomplete="off" aria-label="Band name" placeholder="Band name" value="${esc(save.band || '')}">${tall() ? '' : INST.map((_, i) => face(i, i < band())).join('')}</div>${homeTop(cur)}<div class="row">${stops(cur)}</div>`;
  const at = $('ckeys').querySelector('.lv.cur');
  if (at && (save.aud || at.dataset.lv !== 'L1'))
    $('ckeys').querySelector('.row').scrollLeft = at.offsetLeft - Math.max(0, innerWidth / 2 - 90);
}

// a step of a level: the card with the new thing, or one of its parts
export function step(l, k) {
  save.piece = $('piece').value = l.id;
  store();
  flow.part = Math.max(0, k);
  pick();
  if (k < 0) return intro(); // pick() has put up the card
  card(null);
  const p = l.parts[k];
  say(short(p));
}

// a tap on a key opens the first thing not yet done in it
export function go(k) {
  const st = steps(k);
  choose((st.find(x => !x[0]) || st[0])[1]);
}
$('card').onclick = e => {
  e.stopPropagation();
  const k = homeOn && e.target.closest('[data-k]'),
    on = q => homeOn && e.target.closest(q);
  if (k) return go(k.dataset.k);
  if (on('[data-lv]')) return path(on('[data-lv]').dataset.lv);
  if (on('[data-back]')) return path();
  if (on('[data-gig]')) return gig(+on('[data-gig]').dataset.gig);
  if (on('[data-st]'))
    return step(
      LESSONS.find(l => l.id === $('ckeys').dataset.l),
      +on('[data-st]').dataset.st,
    );
  if (homeOn && $('card').dataset.home === 'path') return; // a tap on the empty part of the path does nothing
  if (homeOn) {
    const l = lesson();
    return card(l && !flow.part ? l : null);
  }
  card(null);
};

// the page is laid out for the screen's width, so lay it out again when that changes, and keep what was played
export const relay = () => {
  const was = evs().map(e => e.getAttribute('class'));
  draw(cur);
  evs().forEach((e, i) => e.setAttribute('class', was[i]));
  move(g ? pg(g.lead ? Math.max(0, g.v) : g.i) : 0);
  if (homeOn) view === 'keys' ? home() : path(view.startsWith('L:') ? view.slice(2) : '');
};
export let rz = 0;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(relay, 120);
});
