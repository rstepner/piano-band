// A drawn hand that shows a fingering on a piece of keyboard.
// Sizes are in units: one white key is U wide. Every pose is worked out for a right hand;
// a left hand is the same hand in a mirror (side = -1), only the numbers stay readable.
//
// The bones, the widths and the outline are measured from a real 3D hand, seen from above:
// generic-hand in github.com/immersive-web/webxr-input-profiles, MIT License, Copyright (c) 2019 Amazon.
// A white key is 23.5 mm, so 1 mm is 1.7 units. The palm is a bit shorter, as the hand slopes down to the keys.
//
// Only a finger with a key of its own in this hand position has a number, and only those keys are bright.
//
// fingering(host, {keys, hand, steps, chord, loop}) draws it in host and gives {play, stop, times}.
//   keys   {midi note: finger}. hand: 'left' or 'right'.
//   steps  the notes in playing order, a list of midi notes for each step. Without it: the keys from low to high, or all at once (chord).
//   times  when each step goes down, in seconds after play(), so that the sound can go with it
const U = 40,
  KEY = 113,
  BLACK = 60; // width of a white key, length of a white and a black key
const PLUM = '#35102e',
  IVORY = '#fff6ea',
  BUTTER = '#ffd05a',
  PALE = '#ffecc2', // a key for later, when the hand has moved
  PINK = '#f2577f';
const SKIN = '#c98360',
  LIT = '#ffb48f',
  SHADE = '#a5603f';
const REST = [0, 96, 85, 80, 83, 91]; // where each fingertip rests on a white key, thumb first
const KNUCKLE = [0, [-20, 88], [-36, 3], [0, 0], [33, 10], [63, 26]]; // where each finger starts, seen from the middle knuckle
const WIDE = [0, [26, 26, 17, 14], [18, 16, 15, 13], [18, 17, 15, 13.5], [17, 16, 14.5, 13], [16, 14, 13, 11.5]]; // half the width of each finger, from root to tip
const THUMB = 168; // how far a thumb reaches from its root
const ROOT = 162; // the knuckle line, when every finger is on a white key
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const isBlack = m => [1, 3, 6, 8, 10].includes(m % 12);
const white = m => Math.floor(m / 12) * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][m % 12]; // the white key at or just under a note
const keyX = m => (white(m) + (isBlack(m) ? 1 : 0.5)) * U;
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const mix = (a, b, k) => a + (b - a) * k;
const n1 = x => Math.round(x * 10) / 10;

export function fingering(host, {keys, hand, steps, chord, loop}) {
  const side = hand === 'left' ? -1 : 1,
    notes = Object.keys(keys)
      .map(Number)
      .sort((a, b) => a - b);
  if (!steps) steps = chord ? [notes] : notes.map(m => [m]);
  const line = timeline(steps, keys, side),
    art = draw(host, keys, side, line);
  let raf = 0,
    t0 = 0;
  const still = () => art({...line.at(0.5), down: steps[0]});
  const frame = now => {
    if (!host.isConnected) return;
    t0 = t0 || now;
    let t = (now - t0) / 1000;
    if (loop) t %= line.end;
    art(line.at(t));
    if (loop || t < line.end) raf = requestAnimationFrame(frame);
    else still();
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    still();
  };
  still();
  return {
    play() {
      stop();
      t0 = 0;
      if (!calm()) raf = requestAnimationFrame(frame);
    },
    stop,
    times: line.times,
  };
}

// ---------- where the hand is ----------
// A pose is a flat list, so two poses can be mixed: middle x, y, turn, height above the keys, then x and y of tips 1 to 5.
function poseOf(at) {
  const known = Object.keys(at).map(Number),
    tip = [];
  for (let f = 1; f <= 5; f++) {
    const lo = known.filter(k => k <= f).pop(),
      hi = known.find(k => k >= f),
      X = k => keyX(at[k].m) * at[k].side;
    // a finger without a key waits between its neighbours
    const x =
      lo && hi
        ? lo === hi
          ? X(lo)
          : mix(X(lo), X(hi), (f - lo) / (hi - lo))
        : lo
          ? X(lo) + (f - lo) * U
          : X(hi) - (hi - f) * U;
    tip[f] = [x, lo === hi && isBlack(at[f].m) ? Math.min(47, REST[f] - 38) : REST[f]];
  }
  // next to a finger on a black key, a white key is played at its far side, so both fingers have room
  for (const f of known)
    for (const g of [f - 1, f + 1])
      if (at[g] && !isBlack(at[f].m) && isBlack(at[g].m)) {
        const gap = tip[f][0] - tip[g][0];
        if (Math.abs(gap) < 30) tip[f][0] += Math.sign(gap) * 10;
      }
  // the palm stands behind the fingers that play, with some pull from the ones that wait
  const mean = l => l.reduce((a, f) => a + tip[f][0] - (f - 3) * U, 0) / l.length,
    middle = (mean(known) + mean([2, 3, 4])) / 2 + 8;
  const reach = tip.reduce((a, p, f) => a + p[1] - REST[f], 0) / 5; // black keys pull the hand in
  // and so does a thumb that has to reach far
  const [kx, ky] = KNUCKLE[1],
    wide = Math.min(THUMB, Math.abs(tip[1][0] - middle - kx)),
    y = Math.max(108, Math.min(ROOT + reach * 0.9, tip[1][1] - ky + Math.sqrt(THUMB ** 2 - wide ** 2)));
  for (let f = 1; f <= 5; f++)
    if (!at[f]) {
      // a finger that waits hangs loose, a bit curled
      if (f > 1) tip[f][0] = mix(tip[f][0], middle + (f - 3) * U, 0.5);
      tip[f][1] = REST[f] + (y - ROOT) * 0.8 + (f > 1 ? 9 : 4);
    } else if (!isBlack(at[f].m)) tip[f][1] += Math.min(0, y - ROOT + 14) * 0.7;
  return [middle, y, 0, 0, ...tip.slice(1).flat()];
}
// The middle of a crossing: the thumb is under the hand on its key, finger f is on the next one,
// the hand leans over and the fingers past f make room so the thumb can be seen.
function crossed(thumb, fingers, f) {
  const p = [...fingers];
  p[0] = mix(fingers[0], thumb[0], 0.36);
  p[1] += 6;
  p[2] = -13;
  p[4] = thumb[4];
  p[5] = thumb[5] + 3;
  for (let i = 2; i <= 5; i++)
    p[2 + 2 * i] = i > f ? Math.max(p[2 + 2 * i], p[4] + 36 + (i - f - 1) * 38) : p[2 + 2 * i] + (f - i) * 9;
  return p;
}
const far = (pose, h) => {
  const p = [...pose];
  p[3] = h;
  return p;
};

// Which fingers can wait on their keys together, and what happens in between.
function timeline(steps, keys, side) {
  const X = m => keyX(m) * side,
    places = [];
  let at = {};
  const fits = (at, s) => {
    const all = {...at};
    for (const m of s) {
      const f = keys[m];
      if (all[f] && all[f].m !== m) return false;
      all[f] = {m, side};
    }
    const f = Object.keys(all).map(Number);
    // in order from thumb to little finger, and no wider than a hand can reach
    return f.every(
      (b, i) =>
        !i ||
        (X(all[b].m) > X(all[f[i - 1]].m) &&
          X(all[b].m) - X(all[f[i - 1]].m) <= (b - f[i - 1] + (f[i - 1] === 1 ? 2.2 : 1)) * U * 1.05),
    );
  };
  steps.forEach((s, i) => {
    if (i && !fits(at, s)) at = {};
    for (const m of s) at[keys[m]] = {m, side};
    places[i] = at;
  });
  const pose = steps.map((_, i) => poseOf(places[i]));
  const cross = steps.map((s, i) => {
    if (!i || places[i] === places[i - 1] || s.length > 1 || steps[i - 1].length > 1) return '';
    const m = s[0],
      w = steps[i - 1][0],
      f = keys[m],
      e = keys[w];
    if (Math.abs(X(m) - X(w)) > 3 * U) return ''; // too far to cross: the hand jumps
    return X(m) > X(w) && f === 1 && e > 1 ? 'under' : X(m) < X(w) && e === 1 && f > 1 ? 'over' : '';
  });
  // the whole picture takes about 5 seconds; a crossing is shown slowly
  const slow = cross.filter(Boolean).length,
    beat = Math.min(1, Math.max(0.34, (3.4 - slow * 0.9) / steps.length));
  const marks = [
      {t: 0, p: far(pose[0], 1)},
      {t: 0.5, p: pose[0]},
    ],
    press = [],
    names = [{t: 0, place: places[0]}]; // from when on which position counts; fingers: the ones with a number, when not all of it
  const mark = (t, p, how) => marks.push({t: Math.max(t, marks[marks.length - 1].t + 0.01), p, ...how}); // never before the move that came first
  let t = 0.6;
  steps.forEach((s, i) => {
    const moved = i && places[i] !== places[i - 1];
    if (cross[i]) {
      const under = cross[i] === 'under',
        mid = under ? crossed(pose[i], pose[i - 1], keys[steps[i - 1][0]]) : crossed(pose[i - 1], pose[i], keys[s[0]]);
      mark(t - beat * 0.4, pose[i - 1]);
      mark(t + 0.5, mid, {cross: cross[i]});
      mark(t + 0.8, mid);
      mark(t + 1.25, pose[i]);
      press.push({t: t + 0.5, s});
      names.push(
        {t: t + 0.5, place: places[i], fingers: [keys[s[0]], keys[steps[i - 1][0]]]},
        {t: t + 0.9, place: places[i]},
      );
      t += 1.4;
      return;
    }
    if (moved) {
      const hop = Math.abs(pose[i][0] - pose[i - 1][0]) > 2.5 * U,
        trip = Math.min(0.55, beat * (hop ? 0.95 : 0.6));
      if (hop) t += beat * 0.4;
      press.push({t: t - trip + 0.05, s: []}); // let go, then move
      names.push({t: t - trip + 0.05, place: places[i]});
      mark(t - trip, pose[i - 1]);
      mark(t - 0.04, pose[i], {hop: hop ? 1 : 0.35});
    }
    press.push({t, s});
    t += beat;
  });
  const rest = t + 0.35;
  mark(rest, pose[pose.length - 1]);
  mark(rest + 0.55, far(pose[0], 1), {hop: 0.3});
  press.push({t: t + 0.3, s: []});
  names.push({t: rest, place: places[0]});
  const xs = pose.flatMap(p => [4, 6, 8, 10, 12].map(q => p[q] * side));
  return {
    from: Math.min(...xs) - U / 2, // the fingers never go past these two
    to: Math.max(...xs) + U / 2,
    times: press.filter(x => x.s.length).map(x => x.t),
    turns: steps.filter((_, i) => cross[i]).flat(),
    end: rest + 0.6,
    at(now) {
      const i = marks.findIndex((m, i) => i && m.t >= now),
        b = marks[i < 0 ? marks.length - 1 : i],
        a = marks[marks.indexOf(b) - 1];
      const k = ease((now - a.t) / (b.t - a.t)),
        p = b.p.map((v, q) => mix(a.p[q], v, k)),
        bump = Math.sin(Math.PI * k);
      if (b.hop) {
        p[3] += bump * b.hop;
        for (const y of [1, 5, 7, 9, 11, 13]) p[y] -= bump * b.hop * 30;
      }
      if (b.cross === 'under') p[5] += bump * 14; // the thumb dips under the hand
      if (b.cross === 'over') for (const y of [7, 9, 11, 13]) p[y] -= bump * 12;
      const n = press.filter(x => x.t <= now).pop(),
        next = press.find(x => x.t > now && x.s.length);
      // the finger lifts a little just before it plays
      if (next) {
        const up = Math.sin(Math.PI * Math.min(1, Math.max(0, 1 - (next.t - now) / 0.2)));
        for (const m of next.s) p[3 + 2 * keys[m]] += up * 7;
      }
      // a key comes up just before the next one, so a repeated note is seen as two
      const {place, fingers} = names.filter(x => x.t <= now).pop();
      return {
        pose: p,
        down: n && !(next && next.t - now < 0.06) ? n.s : [],
        near: Object.values(place).map(x => x.m),
        named: fingers || Object.keys(place).map(Number),
      };
    },
  };
}

// ---------- the picture ----------
// a finger: a soft tapered shape along the bend root, bend, tip. wide: half its width at equal steps along it
function limb(root, bend, tip, wide) {
  const L = [],
    R = [],
    N = 12,
    at = (k, i) => (1 - k) ** 2 * root[i] + 2 * k * (1 - k) * bend[i] + k * k * tip[i];
  let dx, dy;
  for (let i = 0; i <= N; i++) {
    const k = i / N,
      x = at(k, 0),
      y = at(k, 1),
      w = Math.min(k * 3, 2.999),
      r = mix(wide[w | 0], wide[(w | 0) + 1], ease(w % 1));
    dx = (1 - k) * (bend[0] - root[0]) + k * (tip[0] - bend[0]);
    dy = (1 - k) * (bend[1] - root[1]) + k * (tip[1] - bend[1]);
    const d = Math.hypot(dx, dy) || 1;
    dx /= d;
    dy /= d;
    L.push([x - dy * r, y + dx * r]);
    R.unshift([x + dy * r, y - dx * r]);
  }
  return {L, R, dx, dy, r: wide[3], mid: [at(0.5, 0), at(0.5, 1)]};
}
const poly = (p, s) => p.map(([x, y]) => `${n1(x * s)} ${n1(y)}`).join('L');

function draw(host, keys, side, {turns, from, to}) {
  const all = Object.keys(keys).map(Number),
    wl = Math.min(...all.map(white)),
    wr = Math.max(...all.map(m => white(m) + (isBlack(m) ? 1 : 0)));
  const pad = Math.max(0.9, (8 - (wr - wl + 1)) / 2),
    x0 = Math.min((wl - pad) * U, from),
    W = Math.max((wr + 1 + pad) * U, to) - x0,
    H = 246;
  const num = (x, y, n, size) => `<text x="${n1(x)}" y="${y}" font-size="${size}">${n}</text>`;
  // the keyboard runs on past both sides, so any box shape is filled
  let whites = '',
    blacks = '',
    rings = '';
  for (let m = Math.max(0, 12 * Math.floor(all[0] / 12) - 24); m < Math.max(...all) + 36; m++) {
    const x = keyX(m),
      lab = keys[m] || '';
    const l = isBlack(m + 11) ? 12 : 0,
      r = isBlack(m + 1) ? 12 : 0,
      nx = isBlack(m) ? x : x + (l - r) / 2; // the number stands where the key shows between the black keys
    if (turns.includes(m))
      rings +=
        `<circle cx="${nx}" cy="18" r="12" fill="${BUTTER}" stroke="${PINK}" stroke-width="4"/>` + num(nx, 24, lab, 17);
    if (isBlack(m))
      blacks += `<g data-m="${m}"><rect x="${x - 12}" y="-8" width="24" height="${BLACK + 8}" rx="4" fill="${lab ? BUTTER : PLUM}" stroke="${PLUM}" stroke-width="2"/>${lab && num(x, 24, lab, 17)}</g>`;
    else
      whites += `<g data-m="${m}"><rect x="${x - U / 2}" y="-8" width="${U}" height="${KEY + 8}" rx="5" fill="${lab ? BUTTER : IVORY}" stroke="${PLUM}" stroke-width="2"/>${lab && num(nx, 24, lab, 17)}</g>`;
  }
  host.innerHTML = `<svg viewBox="${n1(x0)} 0 ${n1(W)} ${H}" preserveAspectRatio="xMidYMin meet" aria-hidden="true" style="display:block;width:100%;height:100%;overflow:hidden;background:${PLUM};font:800 17px Figtree,system-ui,sans-serif" text-anchor="middle" fill="${PLUM}">
    ${whites}${blacks}<rect x="-999" y="-9" width="9999" height="14" fill="#4d1b43"/>
    ${rings}
    <g class="hand" stroke-linejoin="round" stroke-linecap="round"></g></svg>`;
  const svg = host.firstChild,
    box = svg.querySelector('.hand');
  let lit = '';
  return ({pose, down, near, named}) => {
    const now = down + ' ' + near;
    if (lit !== now) {
      lit = now;
      for (const g of svg.querySelectorAll('[data-m]')) {
        const m = +g.dataset.m;
        if (keys[m]) {
          g.firstChild.setAttribute('fill', down.includes(m) ? PINK : near.includes(m) ? BUTTER : PALE);
          g.setAttribute('transform', `translate(0 ${down.includes(m) ? 3 : 0})`);
        }
      }
    }
    box.innerHTML = handArt(
      pose,
      down.map(m => keys[m]),
      named,
      side,
    );
  };
}

function handArt(p, lit, named, side) {
  const [mx, my, turn, up] = p,
    a = (turn * Math.PI) / 180,
    tip = f => [p[2 + 2 * f], p[3 + 2 * f]];
  const at = (x, y) => [mx + x * Math.cos(a) - y * Math.sin(a), my + x * Math.sin(a) + y * Math.cos(a)]; // from the hand to the picture
  const c = (...q) =>
    q
      .map(([x, y]) => {
        const [u, v] = at(x, y);
        return `${n1(u * side)} ${n1(v)}`;
      })
      .join(' ');
  const sweep = side > 0 ? 0 : 1;
  // round at the tip, and at the other end too when it gets a size there
  const outline = (o, end) =>
    `M${poly(o.L, side)}A${o.r} ${o.r} 0 0 ${sweep} ${poly([o.R[0]], side)}L${poly(o.R, side)}${end ? `A${end} ${end} 0 0 ${sweep} ${poly([o.L[0]], side)}` : ''}Z`;
  const finger = (f, bend) => {
    const root = at(...KNUCKLE[f]),
      t = tip(f),
      o = limb(root, bend(root, t), t, WIDE[f]);
    return {f, t, ...o, d: outline(o)};
  };
  const fingers = [5, 4, 3, 2].map(f =>
    finger(f, (r, t) => {
      const [kx, ky] = KNUCKLE[f];
      return at(kx * 1.12, ky - Math.hypot(t[0] - r[0], t[1] - r[1]) * 0.55);
    }),
  );
  // the thumb grows out of the side of the hand and bends outward
  const thumb = finger(1, (r, t) => {
    const dx = t[0] - r[0],
      dy = t[1] - r[1];
    return [r[0] + dx * 0.5 + dy * 0.13, r[1] + dy * 0.5 - dx * 0.13];
  });
  // 0: beside the hand, 1: under it. Then the part you cannot see is drawn through the hand, with a dashed line.
  const under = Math.min(1, Math.max(0, (thumb.t[0] - tip(2)[0] + 16) / 20)),
    [wx, wy] = thumb.L[7];
  // the ball of the thumb and the skin up to the first finger, as one piece with the hand
  const {L, R} = thumb,
    web = `M${c([-46, -4])}Q${c([-50, 24])} ${n1(wx * side)} ${n1(wy)}Q${n1((thumb.mid[0] + thumb.dx * 9) * side)} ${n1(thumb.mid[1] + thumb.dy * 9)} ${poly(R.slice(6), side)}L${c([-20, 100], [10, 70])}Z`;
  const palm = `M${c([-53, 2])}C${c([-53, -14], [-46, -22], [-36, -18])}Q${c([-18, -9], [0, -19])}Q${c([18, -7], [33, -9])}Q${c([49, 5], [64, 8])}C${c([78, 11], [82, 22], [79, 38])}C${c([76, 66], [66, 84], [56, 100])}L${c([52, 150], [-42, 150], [-46, 92])}C${c([-47, 70], [-54, 30], [-53, 2])}Z`;
  const arm = `M${c([56, 100])}C${c([48, 116], [49, 130], [52, 170])}L${c([64, 330], [-44, 330], [-42, 170])}C${c([-42, 130], [-42, 110], [-46, 92])}Z`;
  const cuff = `M${c([-50, 158])}Q${c([5, 168], [60, 158])}L${c([90, 700], [-50, 700])}Z`,
    band = `M${c([-50, 158])}Q${c([5, 168], [60, 158])}L${c([61, 176])}Q${c([5, 186], [-50, 176])}Z`;
  const edge = `stroke="${PLUM}" stroke-width="5"`,
    skin = f => (lit.includes(f) ? LIT : SKIN);
  const nail = o => {
    const x = (o.t[0] - o.dx * 2) * side,
      y = o.t[1] - o.dy * 2,
      deg = (Math.atan2(o.dx * side, -o.dy) * 180) / Math.PI,
      on = named.includes(o.f);
    return `<rect x="-9" y="-10" width="18" height="21" rx="8" transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(deg)})${on ? '' : ' scale(.8)'}" fill="${lit.includes(o.f) ? '#fff' : on ? '#f7d9c6' : '#dda486'}"/>${on ? `<text x="${n1(x)}" y="${n1(y + 6.5)}" font-size="16">${o.f}</text>` : ''}`;
  };
  const digit = o => `<path d="${o.d}" ${edge}/><path d="${o.d}" fill="${skin(o.f)}"/>`;
  // short lines on the middle joint of each finger, and on the knuckle behind it
  const crease = ({mid: [x, y], dx, dy}) => {
    const p = (along, out) => [x + dx * along - dy * out, y + dy * along + dx * out];
    return `M${poly([p(0, -6)], side)}Q${poly([p(4, 0)], side)} ${poly([p(0, 6)], side)}`;
  };
  const knuckle = f => {
    const [x, y] = KNUCKLE[f];
    return `M${c([x - 7, y + 5])}Q${c([x, y - 1], [x + 7, y + 5])}`;
  };
  const hidden = under
    ? `<g opacity="${n1(under)}"><path d="${outline({...thumb, L: L.slice(4), R: R.slice(0, -4)}, 17)}" fill="${lit.includes(1) ? LIT : SHADE}" stroke="${PLUM}" stroke-width="3" stroke-dasharray="7 6"/>${nail(thumb)}</g>`
    : '';
  const all = [thumb.d, web, palm, arm, ...fingers.map(o => o.d)].map(d => `<path d="${d}"/>`).join('');
  return `<g opacity=".22" transform="translate(${n1(4 + up * 10)} ${n1(5 + up * 22)})">${all}</g>
    <g transform="translate(${n1(mx * side)} ${n1(my)}) scale(${1 + up * 0.06}) translate(${n1(-mx * side)} ${n1(-my)})">
    ${digit(thumb)}${nail(thumb)}
    ${[palm, arm].map(d => `<path d="${d}" ${edge}/>`).join('')}
    ${fingers.map(digit).join('')}
    <path d="${palm}${arm}" fill="${SKIN}"/><path d="${web}" fill="${SKIN}" opacity="${n1(1 - under)}"/>
    <path d="${fingers.map(crease).join('')}${[2, 3, 4, 5].map(knuckle).join('')}" fill="none" stroke="${SHADE}" stroke-width="2.4"/>
    ${hidden}${fingers.map(nail).join('')}
    <path d="${cuff}" fill="#1f8f86" ${edge}/><path d="${band}" fill="#2ba99c"/></g>`;
}
