// A drawn hand that shows a fingering on a piece of keyboard.
// Sizes are in units: one white key is U wide. Every pose is worked out for a right hand;
// a left hand is the same hand in a mirror (side = -1), only the numbers stay readable.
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
  PINK = '#f2577f';
const SKIN = '#c98360',
  LIT = '#ffb48f',
  SHADE = '#a5603f';
const REST = [0, 96, 85, 80, 83, 91]; // where each fingertip rests on a white key, thumb first
const KNEE = [0, 0, [-47, 3], [-16, -5], [16, -2], [45, 9]]; // knuckles, seen from the middle of the hand
const ROOT = 152; // the knuckle line, when every finger is on a white key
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
    art = draw(host, keys, side, line.turns);
  let raf = 0,
    t0 = 0;
  const still = () => art(line.first, steps[0]);
  const frame = now => {
    if (!host.isConnected) return;
    t0 = t0 || now;
    let t = (now - t0) / 1000;
    if (loop) t %= line.end;
    const at = line.at(t);
    art(at.pose, at.down);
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
  return [middle, ROOT + reach * 0.9, 0, 0, ...tip.slice(1).flat()];
}
// The middle of a crossing: the thumb is under the hand on its key, finger f is on the next one,
// the hand leans over and the fingers past f make room so the thumb can be seen.
function crossed(thumb, fingers, f) {
  const p = [...fingers];
  p[0] = mix(fingers[0], thumb[0], 0.36);
  p[1] += 6;
  p[2] = -15;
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
    press = [];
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
      t += 1.4;
      return;
    }
    if (moved) {
      const hop = Math.abs(pose[i][0] - pose[i - 1][0]) > 2.5 * U,
        trip = Math.min(0.55, beat * (hop ? 0.95 : 0.6));
      if (hop) t += beat * 0.4;
      press.push({t: t - trip + 0.05, s: []}); // let go, then move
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
  return {
    first: pose[0],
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
      return {pose: p, down: n && !(next && next.t - now < 0.06) ? n.s : []};
    },
  };
}

// ---------- the picture ----------
// a finger: a soft tapered shape along the bend root, bend, tip
function limb(root, bend, tip, wide, end = wide * 0.86) {
  const L = [],
    R = [],
    N = 10,
    at = (k, i) => (1 - k) ** 2 * root[i] + 2 * k * (1 - k) * bend[i] + k * k * tip[i];
  let dx, dy;
  for (let i = 0; i <= N; i++) {
    const k = i / N,
      x = at(k, 0),
      y = at(k, 1);
    dx = (1 - k) * (bend[0] - root[0]) + k * (tip[0] - bend[0]);
    dy = (1 - k) * (bend[1] - root[1]) + k * (tip[1] - bend[1]);
    const d = Math.hypot(dx, dy) || 1,
      r = mix(wide, end, k) + Math.sin(k * Math.PI * 3) * 0.7;
    dx /= d;
    dy /= d;
    L.push([x - dy * r, y + dx * r]);
    R.unshift([x + dy * r, y - dx * r]);
  }
  return {L, R, dx, dy, r: end};
}
const poly = (p, s) => p.map(([x, y]) => `${n1(x * s)} ${n1(y)}`).join('L');

let made = 0; // each picture has its own colour fades, so one that is hidden cannot spoil another
function draw(host, keys, side, turns) {
  const id = made++;
  const all = Object.keys(keys).map(Number),
    wl = Math.min(...all.map(white)),
    wr = Math.max(...all.map(m => white(m) + (isBlack(m) ? 1 : 0)));
  const pad = Math.max(0.9, (8 - (wr - wl + 1)) / 2),
    W = (wr - wl + 1 + 2 * pad) * U,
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
  host.innerHTML = `<svg viewBox="${n1((wl - pad) * U)} 0 ${n1(W)} ${H}" preserveAspectRatio="xMidYMin meet" aria-hidden="true" style="display:block;width:100%;height:100%;overflow:hidden;background:${PLUM};font:800 17px Figtree,system-ui,sans-serif" text-anchor="middle" fill="${PLUM}">
    <linearGradient id="lit${id}" x2="0" y2="1"><stop offset=".45" stop-color="${LIT}"/><stop offset="1" stop-color="${SKIN}"/></linearGradient>
    <linearGradient id="see${id}" x2="0" y2="1"><stop offset=".3" stop-color="${LIT}" stop-opacity=".7"/><stop offset="1" stop-color="${LIT}" stop-opacity="0"/></linearGradient>
    ${whites}${blacks}<rect x="-999" y="-9" width="9999" height="14" fill="#4d1b43"/>
    ${rings}
    <g class="hand" stroke-linejoin="round" stroke-linecap="round"></g></svg>`;
  const svg = host.firstChild,
    box = svg.querySelector('.hand');
  let lit = '';
  return (p, down) => {
    if (lit !== down.join()) {
      lit = down.join();
      for (const g of svg.querySelectorAll('[data-m]')) {
        const m = +g.dataset.m;
        if (keys[m]) {
          g.firstChild.setAttribute('fill', down.includes(m) ? PINK : BUTTER);
          g.setAttribute('transform', `translate(0 ${down.includes(m) ? 3 : 0})`);
        }
      }
    }
    box.innerHTML = handArt(
      p,
      down.map(m => keys[m]),
      side,
      id,
    );
  };
}

function handArt(p, lit, side, id) {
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
  const outline = o =>
    `M${poly(o.L, side)}A${o.r} ${o.r} 0 0 ${side > 0 ? 0 : 1} ${poly([o.R[0]], side)}L${poly(o.R, side)}Z`;
  const fingers = [2, 3, 4, 5].map(f => {
    const [kx, ky] = KNEE[f],
      root = at(kx * 0.92, ky + 14),
      t = tip(f),
      len = Math.hypot(t[0] - root[0], t[1] - root[1]);
    const o = limb(root, at(kx * 1.04, ky + 14 - len * 0.55), t, f === 5 ? 13 : 15);
    return {f, t, ...o, d: outline(o)};
  });
  // the thumb grows out of the side of the palm and bends outward; its skin joins it to the palm until it goes under
  const root = at(-26, 62),
    t = tip(1),
    dx = t[0] - root[0],
    dy = t[1] - root[1],
    len = Math.hypot(dx, dy);
  const o = limb(root, [root[0] + dx * 0.55 + (dy / len) * 30, root[1] + dy * 0.55 - (dx / len) * 30], t, 23, 14.5),
    thumb = {f: 1, t, ...o, d: outline(o)};
  const under = Math.min(1, Math.max(0, (t[0] - tip(2)[0] + 16) / 20)),
    [wx, wy] = o.R[6];
  const web = `M${c([-58, 8])}Q${c([-62, 34])} ${n1(wx * side)} ${n1(wy)}L${poly([o.L[3], o.L[1]], side)}Q${poly([o.L[0]], side)} ${c([-35, 122])}L${c([0, 60])}Z`;
  const palm = `M${c([-60, 20])}C${c([-59, -2], [-34, -8], [-16, -6])}C${c([4, -10], [30, -6], [42, 2])}C${c([54, 8], [57, 24], [55, 44])}C${c([52, 70], [43, 84], [42, 110])}L${c([56, 330], [-16, 330], [-34, 110])}C${c([-37, 90], [-61, 60], [-60, 20])}Z`;
  const cuff = `M${c([-42, 122])}Q${c([4, 132], [50, 122])}L${c([110, 700], [14, 700])}Z`,
    band = `M${c([-42, 122])}Q${c([4, 132], [50, 122])}L${c([52, 138])}Q${c([5, 148], [-41, 138])}Z`;
  const skin = f => (lit.includes(f) ? `url(#lit${id})` : SKIN),
    edge = `stroke="${PLUM}" stroke-width="5"`;
  const nail = o => {
    const x = (o.t[0] - o.dx * 3) * side,
      y = o.t[1] - o.dy * 3,
      deg = (Math.atan2(o.dx * side, -o.dy) * 180) / Math.PI;
    return `<rect x="-9" y="-9" width="18" height="20" rx="8" transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(deg)})" fill="${lit.includes(o.f) ? '#fff' : '#f7d9c6'}"/><text x="${n1(x)}" y="${n1(y + 6.5)}" font-size="16">${o.f}</text>`;
  };
  const digit = o => `<path d="${o.d}" fill="${skin(o.f)}"/>` + nail(o);
  const crease = ({f}) => {
    const [x, y] = KNEE[f];
    return `M${c([x * 0.95 - 7, y + 15])}Q${c([x * 0.95, y + 10], [x * 0.95 + 7, y + 15])}`;
  };
  const all = [thumb.d, web, palm, ...fingers.map(o => o.d)].map(d => `<path d="${d}"/>`).join('');
  return `<g opacity=".28" transform="translate(${n1(4 + up * 10)} ${n1(5 + up * 22)})">${all}</g>
    <g transform="translate(${n1(mx * side)} ${n1(my)}) scale(${1 + up * 0.06}) translate(${n1(-mx * side)} ${n1(-my)})">
    <path d="${thumb.d}" ${edge}/><g opacity="${n1(1 - under)}"><path d="${web}" fill="${SKIN}"/></g>${digit(thumb)}
    <g opacity="${n1(under)}"><path d="${palm}" ${edge}/></g>
    ${fingers.map(o => `<path d="${o.d}" ${edge}/>`).join('')}
    <path d="${palm}" fill="${SKIN}"/>
    ${fingers.map(digit).join('')}
    <path d="${fingers.map(crease).join('')}" fill="none" stroke="${SHADE}" stroke-width="2.4"/>
    ${under ? `<g opacity="${n1(under)}"><path d="${outline({...o, L: o.L.slice(3), R: o.R.slice(0, -3)}).slice(0, -1)}" fill="${lit.includes(1) ? `url(#see${id})` : 'none'}" stroke="${IVORY}" stroke-width="2.6" stroke-dasharray="1 6"/>${nail(thumb)}</g>` : ''}
    <path d="${cuff}" fill="#1f8f86" ${edge}/><path d="${band}" fill="#2ba99c"/></g>`;
}
