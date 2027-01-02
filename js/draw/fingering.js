// A drawn hand that shows a fingering on a piece of keyboard.
// Sizes are in units: one white key is U wide. Every pose is worked out for a right hand;
// a left hand is the same hand in a mirror (side = -1), only the numbers stay readable.
//
// The hand moves like the jointed hand in github.com/V9011N/pygame-piano-animator, MIT License, Copyright (c) 2026 V9011N,
// seen from straight above: its joints and bones, how the fingers bend, where they land and how the thumb crosses (hands.py).
//
// The picture is a print in few flat inks. The colours are printed a little beside the thin dark line, on the hand and on the keys, so on one side
// a sliver of colour looks out and on the other a sliver of what is behind. Below the keys is a flat ground, so the line is seen all round.
// The front of a white key is as long as on a real piano; the part between the black keys is cut short.
//
// Only a finger with a key of its own in this hand position has a number, and only those keys are bright.
//
// fingering(host, {keys, hand, steps, chord, loop}) draws it in host and gives {play, stop, times}.
//   keys   {midi note: finger}. hand: 'left' or 'right'.
//   steps  the notes in playing order, a list of midi notes for each step. Without it: the keys from low to high, or all at once (chord).
//   times  when each step goes down, in seconds after play(), so that the sound can go with it
// follow(host, {hand, steps, fingers, when}) draws a hand that goes along with music, and gives {at}: at(t) shows it at t seconds, quiet: with no key down.
//   fingers  for each step the finger of each of its notes, so a key may have another one the next time. null: they are not known, and only the keys are shown
//   when     when each step goes down, in seconds
// together(host, hands, {over, tall, also, middleC}) draws one hand or two on one keyboard, for the start of a lesson (draw/show.js), and gives {at}: at(t) shows them at t seconds.
//   hands   a list of what follow() takes, each with until: for each step, when each of its keys comes up again
//   over    room over the keys for marks. tall: how much is seen from the top of the keys down. also: more keys that must be in the picture. middleC: where its name stands: 'over' the key, 'beside' it on the left, or '' for nowhere
const U = 40,
  KEY = 142,
  BLACK = 50; // width of a white key, length of a white and a black key
const PLUM = '#35102e',
  IVORY = '#fff6ea',
  LIGHT = '#bfe3dc',
  PALE = '#e6efe4', // a key for later, when the hand has moved
  TEAL = '#3fb0a2';
// a lit black key is a shade darker, or it runs into the lit white keys beside it
export const ON_BLACK = {[PALE]: '#bdd0c6', [LIGHT]: '#86c4ba', [TEAL]: '#2a8c80'};
const REST = [0, 129, 81, 66, 74, 106]; // where each fingertip rests on a white key, thumb first: the thumb only just reaches the keys
const KNUCKLE = [0, [-26, 102], [-32, 3], [0, 0], [31, 7], [58, 20]]; // where each finger starts, seen from the middle knuckle
const BONES = [0, [67, 47, 36], [58, 33, 26], [65, 39, 28], [61, 38, 28], [48, 26, 25]]; // the three bones of each finger, from its root
const DROP = 48; // how high the knuckles stand over the fingertips
const REACH = [0, 149, 116, 130, 124, 100]; // how far each finger reaches from its root
const PULL = [0, 0.35, 1, 1, 1, 1.6]; // how much each finger draws the hand to its key: the thumb stretches most
const ROOT = 161; // the knuckle line, when every finger is on a white key
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const isBlack = m => [1, 3, 6, 8, 10].includes(m % 12);
const white = m => Math.floor(m / 12) * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][m % 12]; // the white key at or just under a note
export const keyX = m => (white(m) + (isBlack(m) ? 1 : 0.5)) * U;
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const mix = (a, b, k) => a + (b - a) * k;
const spin = ([x, y], deg) => {
  const a = (deg * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};
const n1 = x => Math.round(x * 10) / 10;

export function fingering(host, {keys, hand, steps, chord, loop}) {
  const side = hand === 'left' ? -1 : 1,
    notes = Object.keys(keys)
      .map(Number)
      .sort((a, b) => a - b);
  if (!steps) steps = chord ? [notes] : notes.map(m => [m]);
  const line = timeline(steps, (_, m) => keys[m], side),
    art = draw(host, keys, side, line);
  let raf = 0,
    t0 = 0;
  const still = () => art({...line.at(0.5), down: steps[0], lit: steps[0].map(m => keys[m])});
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

export function follow(host, {hand, steps, fingers, when}) {
  const side = hand === 'left' ? -1 : 1,
    keys = {};
  steps.forEach((s, i) => s.forEach((m, j) => (keys[m] ||= fingers ? fingers[i][j] : '')));
  const line = fingers ? timeline(steps, (i, m) => fingers[i][steps[i].indexOf(m)], side, when) : noHand(steps, when),
    art = draw(host, keys, side, line);
  // quiet: no key is down. away: none is marked either, as the hand is not there
  return {
    at: (t, quiet, away) =>
      art({...line.at(t), ...((quiet || away) && {down: [], lit: []}), ...(away && {near: []})}),
  };
}
export function together(host, hands, more) {
  const keys = {},
    list = hands.map(({hand, steps, fingers, when, until}) => {
      const side = hand === 'left' ? -1 : 1;
      steps.forEach((s, i) => s.forEach((m, j) => (keys[m] ||= fingers ? fingers[i][j] : '')));
      return {
        side,
        steps,
        fingers,
        when,
        until,
        line: fingers ? timeline(steps, (i, m) => fingers[i][steps[i].indexOf(m)], side, when) : noHand(steps, when),
      };
    }),
    lines = list.map(h => h.line);
  const all = {
      from: Math.min(...lines.map(l => l.from)),
      to: Math.max(...lines.map(l => l.to)),
      turns: lines.flatMap(l => l.turns),
      bare: lines.every(l => l.bare),
    },
    art = draw(host, keys, 1, all, {...more, hands: list.length});
  return {
    at(t) {
      const now = list.map(({side, steps, fingers, when, until, line}) => {
        const down = [],
          lit = [];
        steps.forEach((s, i) =>
          s.forEach((m, j) => {
            if (t < when[i] || t >= until[i][j]) return;
            down.push(m);
            if (fingers) lit.push(fingers[i][j]);
          }),
        );
        return {...line.at(Math.min(t, when.at(-1) + 1)), side, down, lit}; // after its last note the hand stays
      });
      art({
        hands: now,
        down: now.flatMap(h => h.down),
        near: now.flatMap(h => h.near),
        place: now.map(h => h.place || {}),
      });
    },
  };
}
// the keys go down, and there is no hand to see
function noHand(steps, when) {
  const x = steps.flat().map(keyX);
  return {
    from: Math.min(...x),
    to: Math.max(...x),
    turns: [],
    bare: true,
    at(t) {
      const k = when.findLastIndex(w => w <= t);
      return {down: k < 0 || when[k + 1] - t < 0.06 ? [] : steps[k], near: []};
    },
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
  // a thumb that stretches turns the hand at the wrist, or it would lie flat with a sharp knee
  const turn = at[1] ? Math.max(0, Math.min(16, (middle - tip[1][0] - 95) * 0.27)) : 0,
    knuckle = f => spin(KNUCKLE[f], turn);
  // the hand goes in as far as the finger with the longest way needs it to
  const y = Math.max(
    100,
    Math.min(
      ROOT,
      ...known.map(f => {
        const [kx, ky] = knuckle(f);
        return tip[f][1] - ky + Math.sqrt(Math.max(0, REACH[f] ** 2 - (tip[f][0] - middle - kx) ** 2));
      }),
    ),
  );
  for (let f = 1; f <= 5; f++)
    if (!at[f]) {
      // a finger that waits hangs loose, a bit curled
      if (f > 1) tip[f][0] = mix(tip[f][0], middle + (f - 3) * U, 0.5) + (f > Math.max(...known) ? turn * 1.2 : 0);
      tip[f][1] = REST[f] + (y - ROOT) * 0.8 + 6;
    } else if (!isBlack(at[f].m)) tip[f][1] += Math.min(0, y - ROOT + 14) * 0.6;
  return [middle, y, turn, 0, ...tip.slice(1).flat()];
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
  // the thumb waits right under the finger above it, not between two fingers where its tip would look out: at most a quarter of a key aside
  const g = [2, 3, 4, 5].reduce((a, b) => (Math.abs(p[x(b)] - p[4]) < Math.abs(p[x(a)] - p[4]) ? b : a)),
    turn = (p[2] * Math.PI) / 180,
    [kx, ky] = KNUCKLE[g],
    root = [p[0] + kx * Math.cos(turn) - ky * Math.sin(turn), p[1] + kx * Math.sin(turn) + ky * Math.cos(turn)],
    k = Math.min(1, Math.max(0, (p[5] - p[x(g) + 1]) / (root[1] - p[x(g) + 1] || 1))),
    under = mix(p[x(g)], root[0], k);
  p[4] += Math.max(-10, Math.min(10, under - p[4]));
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
// fingerOf(i, m): the finger of note m in step i. when: the time of each step, or it goes at a speed of its own.
function timeline(steps, fingerOf, side, when) {
  const X = m => keyX(m) * side,
    places = [];
  let at = {};
  const fits = (at, s, i) => {
    const all = {...at};
    for (const m of s) {
      const f = fingerOf(i, m);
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
    if (i && !fits(at, s, i)) at = {};
    for (const m of s) at[fingerOf(i, m)] = {m, side};
    places[i] = at;
  });
  const pose = steps.map((_, i) => poseOf(places[i]));
  const cross = steps.map((s, i) => {
    if (!i || places[i] === places[i - 1] || s.length > 1 || steps[i - 1].length > 1) return '';
    const m = s[0],
      w = steps[i - 1][0],
      f = fingerOf(i, m),
      e = fingerOf(i - 1, w);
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
  // in time with music: a crossing is ready just before its note, and the hand follows after it
  const inTime = (s, i) => {
    const T = when[i],
      gap = i ? T - when[i - 1] : 1,
      after = T + Math.min(0.35, ((when[i + 1] ?? T + 1) - T) / 2);
    if (cross[i]) {
      const under = cross[i] === 'under',
        f = under ? fingerOf(i - 1, steps[i - 1][0]) : fingerOf(i, s[0]);
      mark(T - Math.min(0.9, gap * 0.8), pose[i - 1]);
      mark(T - Math.min(0.3, gap * 0.3), under ? tucked(pose[i - 1], pose[i], f) : astride(pose[i - 1], f));
      press.push({t: T - gap * 0.2, s: []});
      names.push({t: T - gap * 0.2, place: places[i]});
      mark(T, under ? astride(pose[i], f) : tucked(pose[i], pose[i - 1], f, true));
      mark(after, pose[i]);
    } else if (i && places[i] !== places[i - 1]) {
      const hop = Math.abs(pose[i][0] - pose[i - 1][0]) > 2.5 * U,
        trip = Math.min(0.5, gap * 0.7);
      press.push({t: T - trip, s: []});
      names.push({t: T - trip, place: places[i]});
      mark(T - trip, pose[i - 1]);
      mark(T - 0.04, pose[i], {hop: hop ? 1 : 0.35});
    }
    press.push({t: T, s, i});
    t = T + 1;
  };
  steps.forEach((s, i) => {
    if (when) return inTime(s, i);
    const moved = i && places[i] !== places[i - 1];
    if (cross[i]) {
      if (cross[i] === 'under') {
        const f = fingerOf(i - 1, steps[i - 1][0]),
          under = tucked(pose[i - 1], pose[i], f);
        mark(t - beat * 0.4, pose[i - 1]);
        mark(t + 0.05, under);
        mark(t + 0.4, under);
        press.push({t: t + 0.42, s: []}, {t: t + 0.75, s, i});
        names.push({t: t + 0.45, place: places[i]});
        mark(t + 0.75, astride(pose[i], f));
        mark(t + 1.05, astride(pose[i], f));
      } else {
        const f = fingerOf(i, s[0]),
          under = tucked(pose[i], pose[i - 1], f, true);
        mark(t - beat * 0.4, pose[i - 1]);
        mark(t + 0.1, astride(pose[i - 1], f));
        mark(t + 0.2, astride(pose[i - 1], f));
        press.push({t: t + 0.55, s, i});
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
    press.push({t, s, i});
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
        for (const m of next.s) p[3 + 2 * fingerOf(next.i, m)] += up * 7;
      }
      // a key comes up just before the next one, so a repeated note is seen as two
      const {place} = names.filter(x => x.t <= now).pop(),
        down = n && !(next && next.t - now < 0.06) ? n.s : [];
      return {
        pose: p,
        down,
        lit: down.map(m => fingerOf(n.i, m)),
        place,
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

function draw(
  host,
  keys,
  side,
  {turns, from, to, bare},
  {over = 0, tall: seen, also = [], middleC = 'over', hands = 1} = {},
) {
  const all = [...Object.keys(keys).map(Number), ...also],
    wl = Math.min(...all.map(white)),
    wr = Math.max(...all.map(m => white(m) + (isBlack(m) ? 1 : 0)));
  const pad = Math.max(0.9, (8 - (wr - wl + 1)) / 2),
    x0 = Math.min((wl - pad) * U, from),
    W = Math.max((wr + 1 + pad) * U, to) - x0,
    tall = host.clientHeight,
    small = !over && tall && tall < 120,
    H = small || bare ? 150 : seen || 312; // in the small box while you play there is only room for the keys and the fingers
  // over the keys: which one is middle C, or on which side it is
  const top = small ? 0 : 36 + over,
    wide = Math.max(W, ((H + top) * host.clientWidth) / (tall || 1)),
    [from0, to0] = [x0 + W / 2 - wide / 2, x0 + W / 2 + wide / 2],
    c = keyX(60),
    off = c < from0 + U / 2 ? -1 : c > to0 - U / 2 ? 1 : 0,
    at = off < 0 ? from0 + 66 : off ? to0 - 66 : Math.max(from0 + 40, Math.min(to0 - 40, c)),
    far = Math.min(...also.map(m => Math.abs(keyX(m) - at))), // the nearest mark
    up = off && over && far < 90 ? (far < 20 ? 32 : 24) : 0, // a mark is there: its name goes over it, and higher when the mark is right under it
    fits = middleC && (middleC !== 'beside' || off || c - from0 > 80), // no room for the name beside the key: no name
    tip = off ? `M${at + off * 40} ${-21 - up}l${off * 12} 7l${-off * 12} 7z` : `M${c - 7} -10h14l-7 9z`;
  const middle =
    top &&
    `<rect x="-999" y="${-top - 24}" width="9999" height="${top + 24}" fill="${GROUND}"/>${!fits ? '' : `<text x="${n1(middleC === 'beside' && !off ? c : at)}"${middleC === 'beside' && !off ? ' text-anchor="end"' : ''} y="${off ? -8 - up : -14}" fill="${IVORY}">middle C</text><path d="${tip}" fill="${IVORY}"/>`}<path d="M-999 0H9999" stroke="${PLUM}" stroke-width="2"/>`;
  const num = (x, y, n, size, m) => `<text data-n="${m}" x="${n1(x)}" y="${y}" font-size="${size}">${n}</text>`;
  // the keyboard runs on past both sides, so any box shape is filled
  let whites = '',
    blacks = '',
    rings = '',
    lines = '';
  for (let m = 21; m <= 108; m++) {
    const x = keyX(m),
      lab = keys[m] || '';
    const l = isBlack(m + 11) ? 12 : 0,
      r = isBlack(m + 1) ? 12 : 0,
      nx = isBlack(m) ? x : x + (l - r) / 2; // the number stands where the key shows between the black keys
    if (turns.includes(m))
      rings +=
        `<circle cx="${nx}" cy="18" r="12" fill="${LIGHT}" stroke="${TEAL}" stroke-width="4"/>` +
        num(nx, 24, lab, 17, m);
    // the colour of a key, and apart from it its line and its number
    if (isBlack(m)) {
      blacks += `<g data-m="${m}"><rect x="${x - 12}" y="-8" width="24" height="${BLACK + 8}" fill="${lab ? ON_BLACK[LIGHT] : PLUM}"/></g>`;
      lines += `<rect x="${x - 12}" y="-8" width="24" height="${BLACK + 8}" rx="3" fill="none"/>`;
    } else {
      whites += `<g data-m="${m}"><rect x="${x - U / 2}" y="-8" width="${U + 0.6}" height="${KEY + 8}" fill="${lab ? LIGHT : IVORY}"/></g>`;
      lines += `<path d="M${x - U / 2} ${l ? BLACK : -8}V${KEY}" fill="none"/>`;
    }
    if (lab && !turns.includes(m)) lines += num(isBlack(m) ? nx : nx - 2.2, 23, lab, l && r ? 14 : 17, m);
  }
  host.innerHTML = `<svg viewBox="${n1(x0)} ${-top} ${n1(W)} ${H + top}" preserveAspectRatio="xMidY${seen && bare ? 'Mid' : 'Min'} meet" aria-hidden="true" style="display:block;width:100%;height:100%;overflow:hidden;background:${GROUND};font:800 17px Figtree,system-ui,sans-serif" text-anchor="middle" fill="${PLUM}">
    <g transform="translate(${OFF})">${whites}${blacks}<rect x="-999" y="-20" width="9999" height="16" fill="#4d1b43"/></g>
    <g stroke="${PLUM}" stroke-width="2" stroke-linecap="round"><g stroke-width="2">${lines.replace(/<text/g, '<text stroke="none"')}</g><path d="M-999 ${KEY}H9999" fill="none"/></g>
    ${rings}${middle || ''}
    ${'<g class="hand" stroke-linejoin="round" stroke-linecap="round"></g>'.repeat(hands)}</svg>`;
  const svg = host.firstChild,
    boxes = svg.querySelectorAll('.hand');
  let shown = '';
  return ({pose, down, near, named, lit, place = {}, hands: both = [{pose, lit, named, side}]}) => {
    const places = [place].flat().flatMap(Object.entries),
      now = down + ' ' + near + ' ' + places.map(([f]) => f);
    if (shown !== now) {
      shown = now;
      for (const [f, {m}] of places) svg.querySelector(`[data-n="${m}"]`).textContent = f; // it may have had another one
      for (const g of svg.querySelectorAll('[data-m]')) {
        const m = +g.dataset.m;
        if (m in keys) {
          const rest = bare ? IVORY : near.includes(m) ? LIGHT : PALE,
            fill = down.includes(m) ? TEAL : rest;
          g.firstChild.setAttribute('fill', isBlack(m) ? ON_BLACK[fill] || PLUM : fill);
          g.setAttribute('transform', `translate(0 ${down.includes(m) ? 3 : 0})`);
        }
      }
    }
    both.forEach((h, i) => h.pose && (boxes[i].innerHTML = handArt(h.pose, h.lit, h.named, h.side)));
  };
}

// Slim fingers that get thinner to the tip, a long back, a wrist that narrows into a white cuff and a dark sleeve.
// The thumb leaves the hand at the wrist and is nearly straight; a shallow bow joins it to the first finger.
const GROUND = '#5a2a50',
  PEACH = '#f2a37c',
  OFF = [-4.5, 4.5]; // how far the colours are from the line
const SLIM = [0, 16, 13.5, 14, 13.5, 12]; // half the width of each finger where it leaves the hand
const ENDS = [0, 10.6, 10, 10.4, 10, 9.2]; // and at its tip
const WEBS = [
  [-16, -4],
  [15.5, -2],
  [44.5, 8],
]; // the skin between two fingers
const SLEEVE = 26; // half the width of the arm
let serial = 0; // every picture needs a name of its own for its mask

function handArt(p, lit, named, side) {
  const [mx, my, turn, up] = p,
    a = (turn * Math.PI) / 180;
  const at = ([x, y]) => [mx + x * Math.cos(a) - y * Math.sin(a), my + x * Math.sin(a) + y * Math.cos(a)];
  const unit = (p, q) => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
  };
  const go = ([x, y], [u, v], along, out = 0) => [x + u * along - v * out, y + v * along + u * out];
  const far = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const part = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)];
  const xy = ([x, y]) => `${n1(x * side)} ${n1(y)}`;
  const line = (...q) => 'M' + q.map(xy).join('L');
  const bow = (b, c, d) => `C${xy(b)} ${xy(c)} ${xy(d)}`;
  const joints = [0, 1, 2, 3, 4, 5].map(f => f && chain(f, at(KNUCKLE[f]), [p[2 + 2 * f], p[3 + 2 * f]]));
  // a thumb is never longer than its bones: for a wide chord its root swings out of the hand, and the web opens
  const open = far(joints[1][0], joints[1][3]) / (0.96 * (BONES[1][0] + BONES[1][1] + BONES[1][2]));
  if (open > 1)
    joints[1] = chain(
      1,
      go(joints[1][3], unit(joints[1][3], joints[1][0]), far(joints[1][0], joints[1][3]) / open),
      joints[1][3],
    );
  // the thumb is two straight parts: its one joint is only a little off the straight way from root to tip
  const [root, , bent, tip] = joints[1],
    joint = part(part(root, tip, 0.58), bent, 0.3);
  const way = f => (f === 1 ? unit(joint, tip) : unit(joints[f][0], joints[f][3])); // where the fingertip points
  // the two ends of a side of a finger, out: -1 for the thumb's side
  const edge = (f, out) => [go(joints[f][0], way(f), -12, out * SLIM[f]), go(joints[f][3], way(f), 0, out * ENDS[f])];
  const round = (f, d = joints[f][3], u = way(f), v = ENDS[f]) =>
    bow(go(d, u, 1.3 * v, -v), go(d, u, 1.3 * v, v), go(d, u, 0, v));

  // the arm turns only half as far as the hand
  const wrist = at([10, 100]),
    down = [-Math.sin(a * 0.45) + 0.03, Math.cos(a * 0.45)],
    arm = (along, out) => go(wrist, down, along, out * SLEEVE);
  // where the edge of the hand ends on the outer side of the first and of the little finger, and the way that side runs there
  const [b2, t2] = edge(2, -1),
    [b5, t5] = edge(5, 1),
    on2 = part(b2, t2, 18 / far(b2, t2)),
    on5 = part(b5, t5, 18 / far(b5, t5)),
    up2 = unit(b2, t2),
    up5 = unit(b5, t5);
  // a finger: two straight sides and a round tip. Its root goes on under the back of the hand, but an outer side starts where the edge of the hand ends on it
  const finger = f =>
    `${line(f === 2 ? on2 : edge(f, -1)[0], edge(f, -1)[1])}${round(f)}L${xy(f === 5 ? on5 : edge(f, 1)[0])}${f === 2 || f === 5 ? 'L' + xy(go(joints[f][0], way(f), -12)) : ''}Z`;
  const palm = `M${xy(arm(4, 1))}${bow(go(arm(4, 1), down, -22), go(on2, up2, -30), on2)}L${WEBS.map(q => xy(at(q))).join('L')}L${xy(on5)}${bow(go(on5, up5, -58), go(arm(4, -1), down, -20), arm(4, -1))}L${xy(arm(600, -1))}L${xy(arm(600, 1))}Z`;
  // the thumb with its web, in one shape: up its outer side from the wrist, round the tip, down its inner side, and over in a shallow bow to the first finger
  const [u2, uj] = [unit(joint, tip), unit(root, tip)],
    [wj, wt] = [12.6, ENDS[1]],
    outer = go(joint, uj, 0, -wj),
    inner = go(joint, uj, 0, wj),
    endOut = go(tip, u2, 0, -wt),
    from = inner,
    to = on2,
    deep = Math.min(46, Math.max(3, 0.36 * far(from, to))),
    waist = go(part(arm(4, 1), outer, 0.5), unit(arm(4, 1), outer), 0, Math.max(0, open - 1) * 30), // spread wide, its outer side bows in
    thumb = `M${xy(arm(4, 1))}Q${xy(waist)} ${xy(go(outer, unit(outer, waist), 9))}Q${xy(outer)} ${xy(go(outer, unit(outer, endOut), 9))}L${xy(endOut)}${round(1, tip, u2, wt)}L${xy(from)}${bow(go(from, uj, -deep), go(to, up2, -deep), to)}L${xy(at([-12, 26]))}L${xy(at([2, 92]))}Z`;
  // a white cuff with a slight bow, and a dark sleeve with one button
  const band = (s, w) => `${xy(go(wrist, down, s, w))}Q${xy(go(wrist, down, s - 5))} ${xy(go(wrist, down, s, -w))}`,
    cuff = `M${band(9, 32)}L${xy(go(wrist, down, 24, -33))}Q${xy(go(wrist, down, 19))} ${xy(go(wrist, down, 24, 33))}Z`,
    sleeve = `M${band(22, 37)}L${xy(go(wrist, down, 600, -42))}L${xy(go(wrist, down, 600, 42))}Z`,
    [bx, by] = go(wrist, down, 36, -28);
  const beside = Math.min(1, Math.max(0, (joints[2][0][0] - tip[0] - 4) / 14)); // 0: the thumb is under the hand
  const plays = f => lit.includes(f),
    shape = f => (f === 1 ? thumb : finger(f)),
    seen = f => f > 1 || beside > 0.5;
  // on a finger with a key: its number on the tip, and when it plays a round spot of yellow ink under the number, wider than the finger
  const spot = f => {
    const [x, y] = go(joints[f][3], way(f), -2);
    return plays(f) ? `<circle cx="${n1(x * side)}" cy="${n1(y)}" r="16.5" fill="${LIGHT}"/>` : '';
  };
  const number = f => {
    const [x, y] = go(joints[f][3], way(f), -2);
    return `<text x="${n1(x * side)}" y="${n1(y + 6.5)}" font-size="19" fill="${PLUM}" stroke="none">${f}</text>`;
  };
  // a nail: a short bow, open to the tip
  const nail = f => {
    const d = joints[f][3],
      u = way(f),
      w = ENDS[f] * 0.55;
    return `${line(go(d, u, 6, -w), go(d, u, 0, -w))}${bow(go(d, u, -7, -w), go(d, u, -7, w), go(d, u, 0, w))}L${xy(go(d, u, 6, w))}`;
  };
  // two short lines over the joint of the thumb
  const folds = seen(1)
    ? [-2, 3].map(k => line(go(joint, uj, k, -0.75 * wj), go(joint, uj, k, -0.1 * wj))).join('')
    : '';
  const order = [1, 5, 4, 3, 2],
    id = 'hand' + ++serial,
    fill = (d, color = PEACH) => `<path d="${d}" fill="${color}"/>`,
    pen = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="4.8"/>`,
    hole = d => `<path d="${d}" fill="#000"/>`;
  const whole = [palm, ...order.map(shape)].map(d => `<path d="${d}"/>`).join('');
  const shade =
    up > 0.01
      ? `<g opacity=".22" fill="${PLUM}" transform="translate(${n1(up * 12)} ${n1(up * 26)})">${whole}</g>`
      : '';
  const lift = `transform="translate(${n1(mx * side)} ${n1(my)}) scale(${1 + up * 0.06}) translate(${n1(-mx * side)} ${n1(-my)})"`;
  // the colours, each part over the one before: thumb, fingers from the little one, the back of the hand over their roots, sleeve and cuff.
  // Then the line: all edges that are in sight, cut out of a dark sheet in the same order
  return `${shade}<g ${lift}>
    <g transform="translate(${OFF})">${fill(thumb)}${spot(1)}${[5, 4, 3, 2].map(f => fill(finger(f)) + spot(f)).join('')}${fill(palm)}${fill(sleeve, PLUM)}${fill(cuff, IVORY)}<circle cx="${n1(bx * side)}" cy="${n1(by)}" r="3.2" fill="${IVORY}"/></g>
    <mask id="${id}" maskUnits="userSpaceOnUse" x="-3000" y="-300" width="9000" height="1500">${pen(palm) + pen(thumb) + hole(thumb) + [5, 4, 3, 2].map(f => pen(finger(f)) + hole(finger(f))).join('') + hole(palm) + pen(sleeve) + hole(sleeve) + pen(cuff) + hole(cuff)}</mask>
    <rect x="-3000" y="-300" width="9000" height="1500" fill="${PLUM}" mask="url(#${id})"/>
    <path d="${
      order
        .filter(f => seen(f) && !named.includes(f))
        .map(nail)
        .join('') + folds
    }" fill="none" stroke="${PLUM}" stroke-width="2.4"/>
    ${order
      .filter(f => seen(f) && named.includes(f))
      .map(number)
      .join('')}</g>`;
}
