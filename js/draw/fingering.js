// A drawn hand that shows a fingering on a piece of keyboard.
// Sizes are in units: one white key is U wide. Every pose is worked out for a right hand;
// a left hand is the same hand in a mirror (side = -1), only the numbers stay readable.
//
// The hand is a copy of the jointed hand in github.com/V9011N/pygame-piano-animator, MIT License, Copyright (c) 2026 V9011N,
// seen from straight above: its joints and bones, how the fingers bend, where they land, how the thumb crosses (hands.py),
// and the skin over them (skins.py): palm, web, creases, knuckles and nails.
// The front of a white key is as long as on a real piano; the part between the black keys is cut short.
//
// Only a finger with a key of its own in this hand position has a number, and only those keys are bright.
//
// fingering(host, {keys, hand, steps, chord, loop}) draws it in host and gives {play, stop, times}.
//   keys   {midi note: finger}. hand: 'left' or 'right'.
//   steps  the notes in playing order, a list of midi notes for each step. Without it: the keys from low to high, or all at once (chord).
//   times  when each step goes down, in seconds after play(), so that the sound can go with it
const U = 40,
  KEY = 142,
  BLACK = 50; // width of a white key, length of a white and a black key
const PLUM = '#35102e',
  IVORY = '#fff6ea',
  BUTTER = '#ffd05a',
  PALE = '#ffecc2', // a key for later, when the hand has moved
  PINK = '#f2577f';
const SKIN = '#c98360',
  LIT = '#ffb48f',
  SHADE = '#a5603f',
  NAIL = '#f7d9c6';
const REST = [0, 129, 81, 66, 74, 106]; // where each fingertip rests on a white key, thumb first: the thumb only just reaches the keys
const KNUCKLE = [0, [-26, 102], [-32, 3], [0, 0], [31, 7], [58, 20]]; // where each finger starts, seen from the middle knuckle
const BONES = [0, [67, 47, 36], [58, 33, 26], [65, 39, 28], [61, 38, 28], [48, 26, 25]]; // the three bones of each finger, from its root
const WIDE = [0, [19.8, 16.2, 13.5], [15.1, 13.3, 11.8], [15.6, 13.7, 12], [14.6, 12.9, 11.5], [13, 11.8, 10.8]]; // half the width of each finger around each bone
const PALM = [
  [-38, 2],
  [-21, -2],
  [-5, -3],
  [11, -3],
  [27, 0],
  [42, 5],
  [57, 12],
  [68, 23],
  [68, 46],
  [60, 75],
  [52, 100],
  [42, 119],
  [18, 127],
  [-12, 120],
  [-33, 81],
  [-43, 28],
]; // the back of the hand
const DROP = 48; // how high the knuckles stand over the fingertips
const REACH = [0, 149, 116, 130, 124, 100]; // how far each finger reaches from its root
const PULL = [0, 0.35, 1, 1, 1, 1.6]; // how much each finger draws the hand to its key: the thumb stretches most
const ROOT = 161; // the knuckle line, when every finger is on a white key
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
    tip[f] = [x, lo === hi && isBlack(at[f].m) ? 44 : REST[f]];
  }
  // next to a finger on a black key, a white key is played at its far side, so both fingers have room
  for (const f of known)
    for (const g of [f - 1, f + 1])
      if (at[g] && !isBlack(at[f].m) && isBlack(at[g].m)) {
        const gap = tip[f][0] - tip[g][0];
        if (Math.abs(gap) < 30) tip[f][0] += Math.sign(gap) * 10;
      }
  // the palm stands behind the fingers that play, with some pull from the ones that wait
  const mean = l => l.reduce((a, f) => a + PULL[f] * (tip[f][0] - (f - 3) * U), 0) / l.reduce((a, f) => a + PULL[f], 0),
    middle = (mean(known) + mean([2, 3, 4])) / 2 + 4;
  // the hand goes in as far as the finger with the longest way needs it to
  const y = Math.max(
    100,
    Math.min(
      ROOT,
      ...known.map(f => {
        const [kx, ky] = KNUCKLE[f];
        return tip[f][1] - ky + Math.sqrt(Math.max(0, REACH[f] ** 2 - (tip[f][0] - middle - kx) ** 2));
      }),
    ),
  );
  for (let f = 1; f <= 5; f++)
    if (!at[f]) {
      // a finger that waits hangs loose, a bit curled
      if (f > 1) tip[f][0] = mix(tip[f][0], middle + (f - 3) * U, 0.5);
      tip[f][1] = REST[f] + (y - ROOT) * 0.8 + 6;
    } else if (!isBlack(at[f].m)) tip[f][1] += Math.min(0, y - ROOT + 14) * 0.6;
  return [middle, y, 0, 0, ...tip.slice(1).flat()];
}
// A crossing has two poses. finger: the hand when finger f plays, thumb: the hand when the thumb plays.
// tucked: finger f is on its key, and the thumb is under the hand, on its way to the next key or still on it.
function tucked(finger, thumb, f, over) {
  const p = [...finger],
    x = q => 2 + 2 * q;
  p[0] = p[x(f)] - KNUCKLE[f][0] + (over ? 14 : -10);
  p[2] = over ? -9 : 6;
  p[4] = thumb[4] - 3;
  p[5] = thumb[5] + 4;
  for (const i of [2, 3, 4, 5]) if (i !== f) p[x(i)] = p[x(f)] + (i - f) * 38;
  return p;
}
// astride: the thumb is on its key, the hand is on the far side of it, and finger f still reaches back.
function astride(thumb, f) {
  const p = [...thumb],
    x = q => 2 + 2 * q;
  p[2] = -6;
  for (let i = 2; i <= f; i++) p[x(i)] -= (i === f ? 24 : 6) + (f - i) * 4;
  p[x(f) + 1] -= 8;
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
    beat = Math.min(1, Math.max(0.34, (3.4 - slow * 1.1) / steps.length));
  const marks = [
      {t: 0, p: far(pose[0], 1)},
      {t: 0.5, p: pose[0]},
    ],
    press = [],
    names = [{t: 0, place: places[0]}]; // from when on which position counts
  const mark = (t, p, how) => marks.push({t: Math.max(t, marks[marks.length - 1].t + 0.01), p, ...how}); // never before the move that came first
  let t = 0.6;
  steps.forEach((s, i) => {
    const moved = i && places[i] !== places[i - 1];
    if (cross[i]) {
      if (cross[i] === 'under') {
        const f = keys[steps[i - 1][0]],
          under = tucked(pose[i - 1], pose[i], f);
        mark(t - beat * 0.4, pose[i - 1]);
        mark(t + 0.05, under);
        mark(t + 0.4, under);
        press.push({t: t + 0.42, s: []}, {t: t + 0.75, s});
        names.push({t: t + 0.45, place: places[i]});
        mark(t + 0.75, astride(pose[i], f));
        mark(t + 1.05, astride(pose[i], f));
      } else {
        const f = keys[s[0]],
          under = tucked(pose[i], pose[i - 1], f, true);
        mark(t - beat * 0.4, pose[i - 1]);
        mark(t + 0.1, astride(pose[i - 1], f));
        mark(t + 0.2, astride(pose[i - 1], f));
        press.push({t: t + 0.55, s});
        names.push({t: t + 0.45, place: places[i]});
        mark(t + 0.55, under);
        mark(t + 0.9, under);
      }
      mark(t + 1.35, pose[i]);
      t += 1.5;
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
      const n = press.filter(x => x.t <= now).pop(),
        next = press.find(x => x.t > now && x.s.length);
      // the finger lifts a little just before it plays
      if (next) {
        const up = Math.sin(Math.PI * Math.min(1, Math.max(0, 1 - (next.t - now) / 0.2)));
        for (const m of next.s) p[3 + 2 * keys[m]] += up * 7;
      }
      // a key comes up just before the next one, so a repeated note is seen as two
      const {place} = names.filter(x => x.t <= now).pop();
      return {
        pose: p,
        down: n && !(next && next.t - now < 0.06) ? n.s : [],
        near: Object.values(place).map(x => x.m),
        named: Object.keys(place).map(Number),
      };
    },
  };
}

// ---------- the picture ----------
// How far the bones are bent at the joints so that the tip is this far from the root, and the joints then, on a line that starts along x.
function bend(bones, far, couple) {
  const joints = b => {
    const q = [[0, 0]];
    bones.forEach((l, i) => {
      const a = b * [0, 1, 1 + couple][i];
      q.push([q[i][0] + l * Math.cos(a), q[i][1] + l * Math.sin(a)]);
    });
    return q;
  };
  let lo = 0,
    hi = 1.7;
  for (let i = 0; i < 14; i++) {
    const b = (lo + hi) / 2;
    if (Math.hypot(...joints(b)[3]) > far) lo = b;
    else hi = b;
  }
  return joints(lo);
}
// The joints of a finger from its root a to its tip c, seen from above.
// Fingers 2 to 5 bend downward, so they stay straight and only get shorter. The thumb bends on its side, outward.
function chain(f, a, c) {
  const dx = c[0] - a[0],
    dy = c[1] - a[1],
    far = Math.hypot(dx, dy) || 1;
  if (f === 1) {
    const q = bend(BONES[1], far, 0.85),
      [ex, ey] = q[3],
      size = far / Math.hypot(ex, ey),
      turn = Math.atan2(dy, dx) - Math.atan2(ey, ex),
      [cos, sin] = [size * Math.cos(turn), size * Math.sin(turn)];
    return q.map(([x, y]) => [a[0] + x * cos - y * sin, a[1] + x * sin + y * cos]);
  }
  const q = bend(BONES[f], Math.hypot(far, DROP), 0.6),
    [ex, ey] = q[3],
    turn = Math.atan2(DROP, far) - Math.atan2(ey, ex),
    size = Math.hypot(far, DROP) / Math.hypot(ex, ey);
  return q.map(([x, y]) => {
    const k = (size * (x * Math.cos(turn) - y * Math.sin(turn))) / far;
    return [a[0] + dx * k, a[1] + dy * k];
  });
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
    a = (turn * Math.PI) / 180;
  const at = ([x, y], b = a) => [mx + x * Math.cos(b) - y * Math.sin(b), my + x * Math.sin(b) + y * Math.cos(b)]; // from the hand to the picture
  const unit = (p, q) => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
  };
  const go = ([x, y], [u, v], along, out = 0) => [x + u * along - v * out, y + v * along + u * out]; // from a point, along a direction and to the side of it
  const line = (...q) => `M${poly(q, side)}`;
  const curve = (a, b, c) => `M${poly([a], side)}Q${poly([b], side)} ${poly([c], side)}`;
  const joints = [0, 1, 2, 3, 4, 5].map(f => f && chain(f, at(KNUCKLE[f]), [p[2 + 2 * f], p[3 + 2 * f]]));
  // a finger is a round bar around each bone, from bone i on; more: how much wider all of it is
  const bars = (f, color, more = 0, i = 0) =>
    [0, 1, 2]
      .slice(i)
      .map(
        b =>
          `<path d="${line(joints[f][b], joints[f][b + 1])}" stroke="${color}" stroke-width="${n1(2 * WIDE[f][b] + more)}"/>`,
      )
      .join('');
  // the back of the hand, with soft corners
  const back = PALM.map(q => at(q)),
    half = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
    palm = `M${poly([half(back.at(-1), back[0])], side)}${back.map((q, i) => `Q${poly([q], side)} ${poly([half(q, back[(i + 1) % back.length])], side)}`).join('')}Z`;
  // the skin from the thumb to the first finger: it sags toward the wrist, less when the thumb is spread wide
  const [root, low, mid] = joints[1],
    out = unit(low, mid),
    onThumb = go(low, out, 0.35 * Math.hypot(mid[0] - low[0], mid[1] - low[1]), 11),
    onHand = at([-44, 6]),
    span = Math.hypot(onHand[0] - onThumb[0], onHand[1] - onThumb[1]),
    wrist = at([10, 125]),
    dip = go(half(onThumb, onHand), unit(half(onThumb, onHand), wrist), span * (0.64 - 0.4 * Math.min(1, span / 82))),
    web = `${line(root, go(low, out, 0, 13), onThumb)}Q${poly([dip], side)} ${poly([onHand, at([-20, 20]), at([-10, 97])], side)}Z`;
  // the arm turns only half as far as the hand
  const down = [-Math.sin(a * 0.45) + 0.03, Math.cos(a * 0.45)],
    arm = line(wrist, go(wrist, down, 60)),
    sleeve = line(go(wrist, down, 56), go(wrist, down, 600)),
    cuff = line(go(wrist, down, 48), go(wrist, down, 64));
  const beside = Math.min(1, Math.max(0, (joints[2][0][0] - joints[1][3][0] - 4) / 14)); // 0: the thumb is under the hand
  const skin = (color, more) =>
    `<path d="${arm}" stroke="${color}" stroke-width="${70 + more}"/><g fill="${color}" stroke="${color}" stroke-width="${more}"><path d="${palm}"/><path d="${web}"/></g>`;
  const bright = (f, i) => (lit.includes(f) ? bars(f, LIT, 0, i) : '');
  const detail = f => {
    const [, b, c, d] = joints[f],
      [, r1, r2] = WIDE[f],
      u = f === 1 ? unit(c, d) : unit(joints[f][0], d),
      thumb = f === 1;
    // two short lines over each joint; on the thumb only on the side we see
    const folds = [
      [b, r1, thumb ? out : u],
      [c, r2, u],
    ]
      .map(([q, r, v]) =>
        [-0.17, 0.17]
          .map(k => line(go(q, v, k * r, thumb ? -0.7 * r : -0.45 * r), go(q, v, k * r, thumb ? -0.05 * r : 0.45 * r)))
          .join(''),
      )
      .join('');
    // the nail sits at the round end of the finger; the thumb lies on its side, so its nail is narrow and near the edge
    const [x, y] = thumb ? go(d, u, 1, -0.32 * r2) : go(d, u, 0.42 * r2),
      [w, h] = thumb ? [0.62 * r2, 17] : [1.05 * r2, 0.8 * r2],
      deg = (Math.atan2(u[0] * side, -u[1]) * 180) / Math.PI;
    const nail = `<rect x="${n1(-w / 2)}" y="${n1(-h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="${n1(Math.min(w, h) * 0.45)}" transform="translate(${n1(x * side)} ${n1(y)}) rotate(${n1(deg)})" fill="${NAIL}"/>`;
    // the number stands between the last two joints
    const [nx, ny] = thumb ? half(c, d) : half(b, c);
    return (
      `<path d="${folds}" fill="none" stroke="${SHADE}" stroke-width="1.5"/>${nail}` +
      (named.includes(f) ? `<text x="${n1(nx * side)}" y="${n1(ny + 5.5)}" font-size="16">${f}</text>` : '')
    );
  };
  // a bow over each knuckle, and the fold where the web meets the hand
  const knuckles = [2, 3, 4, 5]
    .map(f => {
      const [q, , , d] = joints[f],
        u = unit(q, d),
        r = WIDE[f][0];
      return curve(go(q, u, 1, -0.5 * r), go(q, u, 0.5 * r), go(q, u, 1, 0.5 * r));
    })
    .join('');
  const fold = half(half(onThumb, onHand), dip),
    inward = unit(fold, wrist);
  const fingers = [5, 4, 3, 2];
  const whole = `<path d="${arm}" stroke-width="70"/><path d="${palm}"/><path d="${web}"/>${[1, ...fingers].map(f => bars(f, PLUM)).join('')}`;
  // the thumb lies under everything else
  return `${up > 0.01 ? `<g opacity=".22" stroke="${PLUM}" transform="translate(${n1(up * 12)} ${n1(up * 26)})">${whole}</g>` : ''}
    <g transform="translate(${n1(mx * side)} ${n1(my)}) scale(${1 + up * 0.06}) translate(${n1(-mx * side)} ${n1(-my)})">
    ${bars(1, PLUM, 5)}${skin(PLUM, 5)}${bars(1, SKIN)}${bright(1, 1)}${detail(1)}
    ${fingers.map(f => bars(f, PLUM, 5) + bars(f, SKIN)).join('')}
    ${skin(SKIN, 0)}<path d="${line(go(fold, inward, 5), go(fold, inward, 19))}" stroke="${SHADE}" stroke-width="1.8"/>${beside ? `<g opacity="${n1(beside)}">${bars(1, SKIN)}${bright(1, 1)}${detail(1)}</g>` : ''}
    <path d="${knuckles}" fill="none" stroke="${SHADE}" stroke-width="1.8"/>
    ${fingers.map(f => bright(f, 0) + detail(f)).join('')}
    <g stroke-linecap="butt"><path d="${sleeve}" stroke="${PLUM}" stroke-width="97"/><path d="${sleeve}" stroke="#1f8f86" stroke-width="92"/><path d="${cuff}" stroke="${PLUM}" stroke-width="101"/><path d="${cuff}" stroke="#2ba99c" stroke-width="96"/></g></g>`;
}
