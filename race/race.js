// The race: a rough test of a rehearsal you steer with your keys. A page of its own: it never touches the game's progress.

import {GLYPH} from '../js/draw/glyphs.js';
import * as rec from '../js/samples.js';
import {gap, holds, next, same, signs, speed} from './road.js';

const $ = id => document.getElementById(id);
const PLUM = '#35102e',
  CREAM = '#fff6ea',
  YELLOW = '#ffd05a',
  PINK = '#f2577f',
  GREEN = '#43931f';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- sound ----------
let ctx, out;
const MUTE = (() => {
  try {
    return !!JSON.parse(localStorage.getItem('band-game-3'))?.mute; // your piano is silent in the app: the same here
  } catch (e) {
    return false;
  }
})();
async function wake() {
  // after another app was in front an iPhone's sound may stand still, so every run has a new engine
  ctx?.close().catch(() => {});
  ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'interactive'});
  out = ctx.createDynamicsCompressor();
  out.connect(ctx.destination);
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
  } catch (e) {}
  ctx.resume().catch(() => {});
  await Promise.race([
    Promise.all([rec.load(ctx, 'band'), rec.load(ctx, 'piano')]),
    new Promise(ok => setTimeout(ok, 6000)),
  ]);
}
const band = () => ctx?.state === 'running' && rec.ready('band');
const ringing = new Map();
function damp(m) {
  const r = ringing.get(m);
  if (!r) return;
  ringing.delete(m);
  r.g.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
  r.s.stop(ctx.currentTime + 0.5);
}
function sound(m, v) {
  if (MUTE || ctx?.state !== 'running' || !rec.ready('piano')) return;
  damp(m);
  ringing.set(m, rec.piano(out, m, ctx.currentTime, 0.25 + 0.95 * (v / 127) ** 1.5));
}
const ROOTS = [36, 33, 41, 43]; // C, A minor, F, G
const THIRD = [4, 3, 4, 4];
function beatSound(b, t, per) {
  if (!band()) return;
  const bar = Math.floor(b / 4) % 4,
    q = ((b % 4) + 4) % 4,
    root = ROOTS[bar];
  if (b < 0) return rec.hat(out, t, 0.5);
  q % 2 ? rec.snare(out, t) : rec.kick(out, t);
  for (const k of [0, 0.5]) rec.hat(out, t + k * per, k ? 0.12 : 0.2);
  if (q === 2) rec.kick(out, t + per / 2, 0.5);
  for (const k of [0, 0.5]) rec.bass(out, root + (q === 3 && k ? 7 : 0), t + k * per, per / 2);
  if (q % 2) [12, 12 + THIRD[bar], 19].forEach(x => rec.guitar(out, root + x + 12, t, 0.2, 0.18));
}

// ---------- the run ----------
const LATE = 0.18; // seconds: a key this much too late still counts
const EARLY = 2; // beats before a wall in which its chord breaks it
let run = null;
let start = 80; // beats a minute at the start: a short run makes the next one slower, a long one faster
const best = {
  get: () => +(localStorage.getItem('race-test-best') || 0),
  set: v => localStorage.setItem('race-test-best', v),
};

function begin() {
  const t = ctx.currentTime + 0.15;
  run = {n: 0, lane: 1, x: 0, hat: true, seg: [], beat: -4, at: t, typed: null, bits: [], shake: 0, jump: 0, hurt: 0};
  run.t0 = t;
  schedule();
  place(4);
  $('card').hidden = true;
  drawHat();
}
// the next obstacle, so many beats after the last one
function place(from) {
  const it = next(run.n, run.lane, !run.hat);
  run.it = {...it, beat: from + (run.n ? gap(run.n) : 4), seed: Math.random()};
  run.down = [];
  if (it.wall) sign([{notes: it.chord}], true);
  else fresh();
}
function fresh() {
  run.signs = signs(run.n, run.last);
  run.typed = null;
  sign(run.signs);
}
// the band is written a little ahead, one beat at a time, and each beat has one speed
function schedule() {
  while (run.at < ctx.currentTime + 0.25) {
    const per = 60 / speed(run.n, start);
    run.seg.push({b: run.beat, t: run.at, per});
    if (run.seg.length > 8) run.seg.shift();
    beatSound(run.beat, run.at, per);
    run.beat++;
    run.at += per;
  }
}
function pos(t = ctx.currentTime) {
  const s = run.seg.findLast(s => s.t <= t) || run.seg[0];
  return s.b + (t - s.t) / s.per;
}
const per = () => 60 / speed(run.n, start);

function swerve(lane) {
  run.last = run.signs[lane].notes.at(-1).s[0];
  run.lane = lane;
  fresh();
}
function key(m, v, ago = 0) {
  sound(m, v);
  if (!run) return over && performance.now() - over > 1500 && ctx?.state === 'running' && begin();
  if (run.dead) return;
  if (run.it.wall) return chord(m, ago);
  const {signs: s, typed} = run,
    want = typed && s[typed.lane].notes[typed.k];
  if (want && same(m, want.m)) typed.k++;
  else {
    const lane = s.findIndex((x, i) => i !== run.lane && same(m, x.notes[0].m));
    run.typed = lane < 0 ? null : {lane, k: 1};
    if (lane < 0) return sign(s, false, true);
  }
  if (run.typed.k === s[run.typed.lane].notes.length) swerve(run.typed.lane);
  else sign(s);
}
function chord(m, ago) {
  const now = ctx.currentTime - ago;
  run.down = [...run.down.filter(k => now - k.t < 0.35 && k.m !== m), {m, t: now}];
  if (
    run.it.broken ||
    !holds(
      run.down.map(k => k.m),
      run.it.chord,
    )
  )
    return;
  const early = run.it.beat - pos(now);
  if (early > EARLY) {
    run.it.crack = true;
    return;
  }
  smash(Math.abs(early) * per() < 0.12);
}
function smash(sharp) {
  run.it.broken = true;
  $('signs').firstChild.className = 'hit';
  burst(['#d9482b', '#e8784f', CREAM], sharp ? 60 : 34);
  run.shake = sharp ? 1 : 0.6;
  if (band()) {
    rec.crash(out, ctx.currentTime);
    rec.kick(out, ctx.currentTime, 1);
  }
}
function hit() {
  burst(['#c4823c', CREAM, PLUM], 26);
  run.shake = 1;
  if (band()) rec.snare(out, ctx.currentTime, 0.6);
  if (run.hat) {
    run.hat = false;
    run.hurt = 1;
    drawHat();
    return;
  }
  run.dead = performance.now();
  if (band()) rec.crash(out, ctx.currentTime);
  setTimeout(finish, 1100);
}
let over = 0;
function finish() {
  if (!run) return;
  const m = Math.max(0, Math.round(pos() * 10)),
    top = best.get();
  if (run.n < 6) start = Math.max(60, start - 8);
  else if (run.n > 18) start = Math.min(110, start + 8);
  $('head').textContent = `${m} metres`;
  $('line').textContent = m > top ? 'Your best yet.' : `Your best is ${top}.`;
  $('piano').textContent = 'Press any key to go again.';
  if (m > top) best.set(m);
  stop();
}
function stop() {
  run = null;
  over = performance.now();
  [...ringing.keys()].forEach(damp);
  $('signs').replaceChildren();
  $('card').hidden = false;
}

// what happens between two pictures
function step(dt) {
  const r = run;
  if (!r.dead) schedule();
  const p = r.dead ? r.stopped : (r.stopped = pos()),
    it = r.it;
  r.x += (r.lane - 1 - r.x) * Math.min(1, dt * 14);
  for (const k of ['shake', 'hurt']) r[k] = Math.max(0, r[k] - dt * 2);
  r.jump = Math.max(0, r.jump - dt * 1.6);
  if (r.dead) return p;
  if (it.wall && !it.broken) $('signs').firstChild?.classList.toggle('now', it.beat - p <= EARLY);
  if (p > it.beat + LATE / per()) {
    const safe = it.wall ? it.broken : it.free.includes(r.lane);
    if (safe) {
      if (it.ramp === r.lane) {
        r.jump = 1;
        if (band()) rec.crash(out, ctx.currentTime);
      }
      if (it.helmet === r.lane) {
        r.hat = true;
        drawHat();
      }
    } else hit();
    r.gone = it;
    r.n++;
    if (!r.dead) place(it.beat);
  }
  return p;
}

// ---------- the signs ----------
// a staff that stands still. h: half the room between two lines
function staff(notes, low, done, wide) {
  const h = 6,
    W = wide ? 300 : 210,
    y = step => 74 - (step - (low ? 18 : 30)) * h,
    lines = [0, 2, 4, 6, 8].map(k => `M8 ${74 - k * h}H${W - 8}`).join('');
  const gapX = wide ? 0 : 38,
    x0 = wide ? 170 : 128 - ((notes.length - 1) * gapX) / 2 + 8;
  const all = notes
    .map((n, i) => {
      const x = x0 + i * gapX,
        Y = y(n.step),
        ink = i < done ? GREEN : PLUM,
        up = n.step < (low ? 22 : 34),
        far = [];
      for (let s = (low ? 18 : 30) - 2; s >= n.step; s -= 2) far.push(s);
      for (let s = (low ? 18 : 30) + 10; s <= n.step; s += 2) far.push(s);
      return (
        far.map(s => `<path d="M${x - 13} ${y(s)}h26" stroke="${PLUM}" stroke-width="1.6"/>`).join('') +
        `<ellipse cx="${x}" cy="${Y}" rx="7.800" ry="5.600" transform="rotate(-18 ${x} ${Y})" fill="${ink}"/>` +
        (wide ? '' : `<path d="M${up ? x + 7 : x - 7} ${Y}v${up ? -36 : 36}" stroke="${ink}" stroke-width="2"/>`)
      );
    })
    .join('');
  const stem = wide
    ? `<path d="M${x0 + 7} ${y(notes[0].step)}V${y(notes.at(-1).step) - 30}" stroke="${PLUM}" stroke-width="2"/>`
    : '';
  const clef = `<path d="${low ? GLYPH.bass : GLYPH.treble}" transform="translate(14 ${low ? 74 - 6 * h : 74 - 2 * h}) scale(${h})" fill="${PLUM}"/>`;
  return `<svg viewBox="0 0 ${W} 110" role="img" aria-label="${notes.map(n => n.id).join(' ')}"><path d="${lines}" stroke="${PLUM}" stroke-width="1.200"/>${clef}${stem}${all}</svg>`;
}
const RIDER = `<svg viewBox="0 0 110 110" aria-hidden="true"><path d="M55 26v44M37 54l18 20 18-20" fill="none" stroke="#12857b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function sign(list, wall = false, slip = false) {
  const box = $('signs');
  box.className = wall ? 'wall' : '';
  box.innerHTML = list
    .map((s, i) =>
      !wall && i === run.lane
        ? `<div class="here">${RIDER}</div>`
        : `<div${slip ? ' class="slip"' : ''}>${staff(s.notes, s.low, run.typed?.lane === i ? run.typed.k : 0, wall)}</div>`,
    )
    .join('');
}
const drawHat = () =>
  ($('hats').innerHTML =
    `<svg viewBox="0 0 52 40"><path d="M4 30a22 22 0 0 1 44 0z" fill="${run?.hat ? PINK : 'none'}" stroke="${PLUM}" stroke-width="3" ${run?.hat ? '' : 'stroke-dasharray="5 5"'}/><path d="M2 31h48" stroke="${PLUM}" stroke-width="4" stroke-linecap="round"/></svg>`);

// ---------- the picture ----------
const cv = $('road'),
  c = cv.getContext('2d');
let W, H, HY, LANE;
function size() {
  const k = Math.min(2, devicePixelRatio || 1);
  W = innerWidth;
  H = innerHeight;
  cv.width = W * k;
  cv.height = H * k;
  c.setTransform(k, 0, 0, k, 0, 0);
  HY = H * 0.42;
  LANE = Math.min(W * 0.26, H * 0.62);
}
addEventListener('resize', size);
size();
// from the road to the screen. x: lanes from the middle, z: beats ahead
const far = z => 1 / (1 + Math.max(-0.6, z) * 0.6);
const at = (x, z) => {
  const s = far(z);
  return [W / 2 + x * LANE * s, HY + (H * 0.93 - HY) * s, s];
};
const poly = (pts, fill, line) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (line) {
    c.strokeStyle = PLUM;
    c.lineWidth = line;
    c.lineJoin = 'round';
    c.stroke();
  }
};
// a thing that stands on the road: draw() works in a box 100 wide, with its foot in the middle at 0, 0
const stand = (x, z, wide, draw) => {
  const [sx, sy, s] = at(x, z),
    k = (LANE * s * wide) / 100;
  c.save();
  c.translate(sx, sy);
  c.scale(k, k);
  c.lineWidth = 4;
  c.strokeStyle = PLUM;
  c.lineJoin = c.lineCap = 'round';
  draw();
  c.restore();
};
const box = (x, y, w, h, fill) => {
  c.fillStyle = fill;
  c.beginPath();
  c.rect(x, y, w, h);
  c.fill();
  c.stroke();
};
const disc = (x, y, r, fill) => {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
  c.stroke();
};
const THINGS = [
  // amps in a heap
  () => {
    box(-42, -46, 84, 46, '#4a2440');
    disc(-20, -22, 14, '#e3d2c6');
    disc(20, -22, 14, '#e3d2c6');
    box(-32, -88, 64, 42, '#5b6885');
    disc(0, -67, 14, '#e3d2c6');
  },
  // the back of a parked car
  () => {
    box(-38, -12, 18, 12, PLUM);
    box(20, -12, 18, 12, PLUM);
    box(-46, -46, 92, 36, '#2f5fc8');
    poly(
      [
        [-34, -46],
        [-26, -76],
        [26, -76],
        [34, -46],
      ],
      '#bfe3dc',
      4,
    );
    disc(-34, -30, 6, '#d9482b');
    disc(34, -30, 6, '#d9482b');
  },
  // a bass drum
  () => {
    disc(0, -42, 42, '#d9482b');
    disc(0, -42, 32, CREAM);
    disc(0, -42, 9, '#d9482b');
  },
];
const HOUSE = ['#f0b9a0', '#bfe3dc', '#f6dd9b', '#d8c3ea'];
function thing(it, z) {
  if (it.wall) {
    if (it.broken) return;
    stand(0, z, 3.3, () => {
      c.lineWidth = 1.6;
      box(-50, -26, 100, 26, '#d9482b');
      c.beginPath();
      for (const y of [-6.5, -13, -19.5]) (c.moveTo(-50, y), c.lineTo(50, y));
      for (let r = 0; r < 4; r++)
        for (let x = -40 + (r % 2) * 7; x < 50; x += 14) (c.moveTo(x, -6.5 * r), c.lineTo(x, -6.5 * (r + 1)));
      c.stroke();
      if (it.crack) {
        c.strokeStyle = CREAM;
        c.lineWidth = 2;
        c.beginPath();
        [
          [-8, -26],
          [-3, -17],
          [-9, -11],
          [1, 0],
        ].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.stroke();
      }
    });
    return;
  }
  for (const l of [0, 1, 2]) {
    if (!it.free.includes(l)) stand(l - 1, z, 0.72, THINGS[Math.floor(it.seed * 3 + l) % 3]);
    if (it.ramp === l)
      stand(l - 1, z, 0.8, () =>
        poly(
          [
            [-50, 0],
            [50, 0],
            [38, -24],
            [-38, -24],
          ],
          YELLOW,
          4,
        ),
      );
    if (it.helmet === l)
      stand(l - 1, z, 0.6, () => {
        c.fillStyle = PINK;
        c.beginPath();
        c.arc(0, -30, 32, Math.PI, 0);
        c.closePath();
        c.fill();
        c.stroke();
      });
  }
}
function rider(r, now) {
  const lean = Math.max(-0.5, Math.min(0.5, (r.lane - 1 - r.x) * 0.55)),
    air = Math.sin(Math.PI * r.jump) * 90,
    tumble = r.dead ? Math.min(1, (performance.now() - r.dead) / 500) : 0;
  stand(r.x, 0, 0.44, () => {
    c.fillStyle = 'rgb(53 16 46 / .3)';
    c.beginPath();
    c.ellipse(0, 2, 34, 7, 0, 0, 7);
    c.fill();
    c.translate(0, -air - Math.sin(Math.PI * tumble) * 60);
    c.rotate(lean + tumble * 1.6 + (r.hurt ? Math.sin(now / 40) * 0.15 * r.hurt : 0));
    const pedal = Math.sin(pos() * Math.PI) * 7;
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(0, -4);
    c.lineTo(0, -38);
    c.stroke(); // the wheel from behind
    c.lineWidth = 15;
    for (const s of [-1, 1]) {
      c.strokeStyle = '#2f6fb0';
      c.beginPath();
      c.moveTo(s * 9, -62);
      c.lineTo(s * 17, -36 + s * pedal);
      c.lineTo(s * 13, -14 + s * pedal);
      c.stroke();
    }
    c.strokeStyle = PLUM;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-44, -78);
    c.lineTo(44, -78);
    c.stroke();
    c.strokeStyle = '#b9784f';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(-18, -100);
    c.lineTo(-38, -80);
    c.moveTo(18, -100);
    c.lineTo(38, -80);
    c.stroke();
    c.strokeStyle = PLUM;
    c.lineWidth = 4;
    poly(
      [
        [-20, -58],
        [20, -58],
        [25, -106],
        [-25, -106],
      ],
      CREAM,
      4,
    );
    box(-15, -96, 30, 28, '#4a2440');
    disc(0, -82, 9, '#e3d2c6');
    disc(0, -124, 17, r.hat ? PINK : '#3b2230');
  });
}
function burst(colors, n) {
  const [x, y] = at(run.it.wall ? 0 : run.lane - 1, 0.2);
  for (let i = 0; i < (calm ? 8 : n); i++)
    run.bits.push({
      x: x + (Math.random() - 0.5) * (run.it.wall ? W * 0.7 : 90),
      y: y - Math.random() * H * 0.3,
      vx: (Math.random() - 0.5) * 700,
      vy: -Math.random() * 520,
      a: Math.random() * 6,
      r: 6 + Math.random() * 14,
      color: colors[i % colors.length],
      life: 1,
    });
}
function draw(p, dt, now) {
  c.save();
  if (run?.shake && !calm) c.translate((Math.random() - 0.5) * 22 * run.shake, (Math.random() - 0.5) * 22 * run.shake);
  c.fillStyle = '#8fd0e6';
  c.fillRect(-30, -30, W + 60, HY + 30);
  c.fillStyle = '#3f8f6c';
  c.fillRect(-30, HY, W + 60, H - HY + 30);
  // grass in stripes, so that the speed shows
  for (let k = 12; k >= -1; k--) {
    const z = k - (((p % 2) + 2) % 2) + 1;
    if (k % 2 === 0) continue;
    const a = at(0, z)[1],
      b = at(0, z - 1)[1];
    c.fillStyle = '#63b08f';
    c.fillRect(-30, a, W + 60, b - a);
  }
  poly([at(-1.65, 60), at(1.65, 60), at(1.65, -0.6), at(-1.65, -0.6)], '#6d5566', 3);
  const f = ((p % 1) + 1) % 1;
  for (const x of [-0.5, 0.5])
    for (let k = 12; k >= -1; k--) {
      const z = k - f + 0.5;
      poly([at(x - 0.02, z + 0.5), at(x + 0.02, z + 0.5), at(x + 0.02, z), at(x - 0.02, z)], CREAM);
    }
  // houses fly by on both sides
  const first = Math.floor(p);
  for (let k = 13; k >= 0; k--) {
    const b = first + k,
      z = b - p;
    if (z < -0.5) continue;
    stand(b % 2 ? -2.6 : 2.6, z, 1.2, () => {
      box(-45, -70, 90, 70, HOUSE[((b % 4) + 4) % 4]);
      poly(
        [
          [-52, -70],
          [0, -106],
          [52, -70],
        ],
        '#8a2338',
        4,
      );
      box(-28, -50, 20, 20, YELLOW);
      box(8, -50, 20, 20, YELLOW);
    });
  }
  if (run) {
    const {it, gone} = run;
    thing(it, it.beat - p);
    if (gone && gone.beat - p > -0.6) {
      rider(run, now);
      if (!gone.wall) thing(gone, gone.beat - p);
    } else rider(run, now);
    run.bits = run.bits.filter(b => (b.life -= dt * 1.1) > 0);
    for (const b of run.bits) {
      b.vy += 1500 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      c.save();
      c.translate(b.x, b.y);
      c.rotate((b.a += dt * 8));
      c.fillStyle = b.color;
      c.strokeStyle = PLUM;
      c.lineWidth = 2;
      c.fillRect(-b.r, -b.r / 2, b.r * 2, b.r);
      c.strokeRect(-b.r, -b.r / 2, b.r * 2, b.r);
      c.restore();
    }
  }
  c.restore();
}
let before = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - before) / 1000);
  before = now;
  draw(run ? step(dt) : 0, dt, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- the piano ----------
let midi;
function hook() {
  const list = [...midi.inputs.values()].filter(
    i => i.state !== 'disconnected' && !/network session/i.test(i.name || ''),
  );
  for (const i of list)
    i.onmidimessage = ({data: [a, m, v], timeStamp}) => {
      const kind = a & 240,
        ago = (performance.now() - timeStamp) / 1000;
      if (kind === 144 && v) key(m, v, ago > 0 && ago < 0.1 ? ago : 0);
      else if (kind === 128 || kind === 144) damp(m);
    };
  $('piano').textContent = list.length ? '' : 'No piano found. Connect it first, then come back here.';
}
async function wire() {
  if (midi) return hook();
  try {
    midi = await navigator.requestMIDIAccess();
    midi.onstatechange = hook;
    hook();
  } catch (e) {
    $('piano').textContent = 'This browser can’t hear a piano. Open the page in MIDIWeb Browser.';
  }
}
wire();
// without a piano, to look at it on a computer: the keys A to K are C to C
const DESK = {a: 60, s: 62, d: 64, f: 65, g: 67, h: 69, j: 71, k: 72};
addEventListener('keydown', e => !e.repeat && DESK[e.key] && key(DESK[e.key], 90));
addEventListener('keyup', e => DESK[e.key] && damp(DESK[e.key]));

$('go').onclick = async () => {
  $('go').disabled = true;
  wire();
  await wake();
  $('go').disabled = false;
  if (!run) begin();
};
// another app is in front: the run ends, and Go starts with a new sound engine
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || !run) return;
  stop();
  over = 0;
});
