// A small drawing kit for the offset-print look: flat colour shapes, one plum line printed a little beside the colour.
// Every path is a list of points, so it can be turned, mirrored and measured without a browser.
export const PLUM = '#35102e';
export const OFF = [-1.3, -0.9]; // the colour is printed up and to the left of the line
export const rad = a => (a * Math.PI) / 180;
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]],
  add = (a, b) => [a[0] + b[0], a[1] + b[1]],
  mul = (a, k) => [a[0] * k, a[1] * k],
  len = a => Math.hypot(a[0], a[1]),
  unit = a => mul(a, 1 / (len(a) || 1)),
  lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export const arc = (cx, cy, rx, ry, a0, a1, n) => {
  n = n || Math.max(6, Math.ceil((Math.abs(a1 - a0) / 360) * (10 + Math.max(rx, ry) * 2.2)));
  const p = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return p;
};
export const circ = (cx, cy, rx, ry = rx, rot = 0) => {
  let p = arc(0, 0, rx, ry, 0, 360).slice(0, -1);
  const c = Math.cos(rad(rot)),
    s = Math.sin(rad(rot));
  return {p: p.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]), z: true};
};
// a polygon with rounded corners. A point may carry its own radius as third number
export const rpoly = (pts, r = 2, closed = true) => {
  const out = [],
    n = pts.length;
  for (let i = 0; i < n; i++) {
    const B = pts[i],
      rr = B[2] ?? r;
    if (!closed && (i === 0 || i === n - 1)) {
      out.push([B[0], B[1]]);
      continue;
    }
    const A = pts[(i + n - 1) % n],
      C = pts[(i + 1) % n];
    const u = unit(sub(A, B)),
      v = unit(sub(C, B));
    const cos = Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])),
      th = Math.acos(cos);
    let d = rr / Math.tan(th / 2 || 1e-6);
    d = Math.min(d, len(sub(A, B)) * 0.48, len(sub(C, B)) * 0.48);
    if (!(d > 0.05) || rr === 0) {
      out.push([B[0], B[1]]);
      continue;
    }
    const P1 = add(B, mul(u, d)),
      P2 = add(B, mul(v, d));
    const k = 6;
    for (let j = 0; j <= k; j++) {
      const t = j / k,
        a = (1 - t) * (1 - t),
        b = 2 * t * (1 - t),
        c = t * t;
      out.push([a * P1[0] + b * B[0] + c * P2[0], a * P1[1] + b * B[1] + c * P2[1]]);
    }
  }
  return {p: out, z: closed};
};
export const open = (pts, r = 0) => (r ? rpoly(pts, r, false) : {p: pts.map(p => [p[0], p[1]]), z: false});
// straight lines from point to point
export const ln = (...pts) => open(pts);
// a box from its corners: with round corners, or as a plain patch of colour
const corners = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
export const R = (x0, y0, x1, y1, r = 0.8) => rpoly(corners(x0, y0, x1, y1), r);
export const box = (...at) => open(corners(...at));
export const row = (n, f) => Array.from({length: n}, (_, i) => f(i));
// a smooth open curve through points (Catmull-Rom)
export const curve = (pts, closed = false, k = 8) => {
  const out = [],
    n = pts.length,
    P = i => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        [0, 1].map(
          d =>
            0.5 *
            (2 * p1[d] +
              (-p0[d] + p2[d]) * t +
              (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 +
              (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3),
        ),
      );
    }
  }
  if (!closed) out.push([...pts[n - 1]]);
  return {p: out, z: closed};
};
// a limb: a chain of points with a width at each, round outside the bends. caps: 'r' round or 'f' flat, for the start and the end
export const chain = (pts, ws, caps = 'rr') => {
  if (typeof ws === 'number') ws = pts.map(() => ws);
  const n = pts.length,
    d = [],
    nr = [];
  for (let i = 0; i < n - 1; i++) {
    d[i] = unit(sub(pts[i + 1], pts[i]));
    nr[i] = [-d[i][1], d[i][0]];
  }
  const side = s => {
    const o = [add(pts[0], mul(nr[0], (s * ws[0]) / 2))];
    for (let j = 1; j < n - 1; j++) {
      const h = ws[j] / 2,
        a = add(pts[j], mul(nr[j - 1], s * h)),
        b = add(pts[j], mul(nr[j], s * h));
      const outer = (b[0] - a[0]) * d[j - 1][0] + (b[1] - a[1]) * d[j - 1][1] > 0;
      if (outer) {
        let a0 = Math.atan2(a[1] - pts[j][1], a[0] - pts[j][0]),
          a1 = Math.atan2(b[1] - pts[j][1], b[0] - pts[j][0]);
        while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI;
        while (a1 - a0 < -Math.PI) a1 += 2 * Math.PI;
        const k = 6;
        for (let i = 0; i <= k; i++) {
          const t = a0 + ((a1 - a0) * i) / k;
          o.push([pts[j][0] + h * Math.cos(t), pts[j][1] + h * Math.sin(t)]);
        }
      } else {
        // where the two inner edges meet
        const a0 = add(pts[j - 1], mul(nr[j - 1], (s * ws[j - 1]) / 2)),
          b1 = add(pts[j + 1], mul(nr[j], (s * ws[j + 1]) / 2));
        const r = sub(a, a0),
          q = sub(b1, b),
          den = r[0] * q[1] - r[1] * q[0];
        let m = mul(add(a, b), 0.5);
        if (Math.abs(den) > 1e-6) {
          const t = ((b[0] - a0[0]) * q[1] - (b[1] - a0[1]) * q[0]) / den,
            x = add(a0, mul(r, t));
          if (len(sub(x, pts[j])) < ws[j] * 1.6) m = x;
        }
        o.push(m);
      }
    }
    o.push(add(pts[n - 1], mul(nr[n - 2], (s * ws[n - 1]) / 2)));
    return o;
  };
  const cap = (c, h, from) => {
    // half a circle round c, from the point `from`
    const o = [],
      a0 = Math.atan2(from[1] - c[1], from[0] - c[0]);
    for (let i = 1; i < 8; i++) {
      const t = a0 - (Math.PI * i) / 8;
      o.push([c[0] + h * Math.cos(t), c[1] + h * Math.sin(t)]);
    }
    return o;
  };
  const L = side(1),
    R = side(-1).reverse();
  let p = [...L];
  if (caps[1] === 'r') p.push(...cap(pts[n - 1], ws[n - 1] / 2, L[L.length - 1]));
  p.push(...R);
  if (caps[0] === 'r') p.push(...cap(pts[0], ws[0] / 2, R[R.length - 1]));
  return {p, z: true};
};
// a frame: origin, the way u points (degrees, 0 is right, 90 is down), and flip for a mirror
export const frame = (o, ang, flip = 1, sc = 1) => {
  const c = Math.cos(rad(ang)),
    s = Math.sin(rad(ang));
  return (u, v) => [o[0] + sc * (u * c - flip * v * s), o[1] + sc * (u * s + flip * v * c)];
};
export const map = (path, f) => ({p: path.p.map(([x, y]) => f(x, y)), z: path.z});

// ---------- the picture ----------
// A hand does not draw like a ruler: every point of the picture is pushed a little by one slow wave, so straight edges wander,
// and what touches still touches. The line is a ribbon whose weight swells and thins along its way.
// Paths are written as real curves: the points are thinned out, and each soft bend becomes a quadratic curve.
const warp = ([x, y], k) => [
  x +
    k *
      (0.55 * Math.sin(0.11 * y + 1.3) +
        0.4 * Math.sin(0.067 * x + 0.05 * y + 4) +
        0.22 * Math.sin(0.33 * y + 0.19 * x + 2)),
  y +
    k *
      (0.5 * Math.sin(0.093 * x + 0.7) +
        0.4 * Math.sin(0.061 * y - 0.045 * x + 2.2) +
        0.22 * Math.sin(0.29 * x - 0.23 * y + 5)),
];
const dense = (p, z, step = 2.4) => {
  const o = [],
    n = p.length;
  for (let i = 0; i < (z ? n : n - 1); i++) {
    const a = p[i],
      b = p[(i + 1) % n],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      k = Math.min(400, Math.max(1, Math.ceil(d / step)));
    for (let j = 0; j < k; j++) o.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!z) o.push(p[n - 1]);
  return o;
};
const TOL = 0.1;
const dp = pts => {
  const n = pts.length;
  if (n < 3) return pts.slice();
  const keep = new Uint8Array(n),
    st = [[0, n - 1]];
  keep[0] = keep[n - 1] = 1;
  while (st.length) {
    const [a, b] = st.pop(),
      ax = pts[a][0],
      ay = pts[a][1],
      bx = pts[b][0] - ax,
      by = pts[b][1] - ay,
      l = Math.hypot(bx, by);
    let m = -1,
      dm = TOL;
    for (let i = a + 1; i < b; i++) {
      const d =
        l < 1e-6
          ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay)
          : Math.abs((pts[i][0] - ax) * by - (pts[i][1] - ay) * bx) / l;
      if (d > dm) {
        dm = d;
        m = i;
      }
    }
    if (m > 0) {
      keep[m] = 1;
      st.push([a, m], [m, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
};
const f2 = v => (Math.round(v * 10) / 10).toString(),
  P2 = p => f2(p[0]) + ' ' + f2(p[1]);
// one sub-path as curves
function emit(p0, z) {
  let p = p0;
  if (z) {
    let far = 0,
      fd = -1;
    for (let i = 1; i < p0.length; i++) {
      const d = Math.hypot(p0[i][0] - p0[0][0], p0[i][1] - p0[0][1]);
      if (d > fd) {
        fd = d;
        far = i;
      }
    }
    if (p0.length > 3) p = [...dp(p0.slice(0, far + 1)).slice(0, -1), ...dp([...p0.slice(far), p0[0]]).slice(0, -1)];
  } else p = dp(p0);
  const n = p.length;
  if (n < 2) return '';
  if (n < 3) return 'M' + p.map(P2).join('L') + (z ? 'Z' : '');
  let d = '',
    last = '';
  const step = i => {
    const a = p[(i + n - 1) % n],
      b = p[i],
      c = p[(i + 1) % n];
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      vx = c[0] - b[0],
      vy = c[1] - b[1],
      lu = Math.hypot(ux, uy) || 1e-9,
      lv = Math.hypot(vx, vy) || 1e-9;
    if ((ux * vx + uy * vy) / (lu * lv) < 0.88) {
      last = '';
      return (d ? 'L' : 'M') + P2(b);
    }
    const tu = Math.min(lu / 2, 6),
      tv = Math.min(lv / 2, 6);
    const A = P2([b[0] - (ux / lu) * tu, b[1] - (uy / lu) * tu]),
      E = P2([b[0] + (vx / lv) * tv, b[1] + (vy / lv) * tv]),
      go = !d ? 'M' + A : last === A ? '' : 'L' + A;
    last = E;
    return go + 'Q' + P2(b) + ' ' + E;
  };
  if (z) {
    for (let i = 0; i < n; i++) d += step(i);
    return d + 'Z';
  }
  d = 'M' + P2(p[0]);
  for (let i = 1; i < n - 1; i++) d += step(i);
  return d + 'L' + P2(p[n - 1]);
}
const wave = t => 0.5 + 0.28 * Math.sin(t) + 0.22 * Math.sin(2.31 * t + 1.7); // 0 to 1, slow
function ribbon(p, z, lw, seed, taper) {
  const q = [];
  for (const a of p)
    if (!q.length || Math.hypot(a[0] - q[q.length - 1][0], a[1] - q[q.length - 1][1]) > 0.02) q.push(a);
  if (z && q.length > 2 && Math.hypot(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1]) < 0.02) q.pop();
  const n = q.length;
  if (n < 2) return '';
  const L = [],
    R = [];
  let s = 0,
    total = 0;
  for (let i = 1; i < n; i++) total += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
  for (let i = 0; i < n; i++) {
    const a = q[z ? (i + n - 1) % n : Math.max(0, i - 1)],
      b = q[z ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0],
      dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1;
    dx /= d;
    dy /= d;
    if (i) s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
    let w = lw * (0.62 + 0.8 * wave(s / 7.5 + seed));
    if (!z && taper) w *= Math.min(1, 0.35 + Math.min(s, total - s) / 3);
    L.push([q[i][0] - (dy * w) / 2, q[i][1] + (dx * w) / 2]);
    R.push([q[i][0] + (dy * w) / 2, q[i][1] - (dx * w) / 2]);
  }
  if (z) return emit(L, true) + emit(R.reverse(), true);
  return emit([...L, ...R.reverse()], true);
}

export function picture(W, H, {wobble = 1} = {}) {
  const items = [],
    root = {kids: [], attrs: ''};
  let cur = root,
    T = [1, 0, 0, 1, 0, 0], // x' = a x + c y + e, y' = b x + d y + f
    INK = null,
    LWK = 1,
    SCOPE = 0,
    scopeN = 0,
    mergeN = 0;
  const ap = ([x, y]) => [T[0] * x + T[2] * y + T[4], T[1] * x + T[3] * y + T[5]];
  const mulT = M => [
    T[0] * M[0] + T[2] * M[1],
    T[1] * M[0] + T[3] * M[1],
    T[0] * M[2] + T[2] * M[3],
    T[1] * M[2] + T[3] * M[3],
    T[0] * M[4] + T[2] * M[5] + T[4],
    T[1] * M[4] + T[3] * M[5] + T[5],
  ];
  const withT = (M, fn) => {
    const was = T;
    T = mulT(M);
    fn();
    T = was;
  };
  const norm = (path, it) =>
    (Array.isArray(path) ? path : [path]).map(s => {
      let p = s.p.map(ap);
      if (wobble && !it.rigid) p = dense(p, s.z).map(a => warp(a, wobble * (it.wob ?? 1)));
      return {z: s.z, p};
    });
  const put = it => {
    it.subs = norm(it.path, it);
    delete it.path;
    if (it.linePath) {
      it.lsubs = norm(it.linePath, it);
      delete it.linePath;
    }
    if (it.lw) it.lw *= Math.sqrt(Math.abs(T[0] * T[3] - T[1] * T[2])) * LWK;
    if (!it.ink && INK) it.ink = INK;
    it.scope = SCOPE;
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (const s of it.subs)
      for (const [x, y] of s.p) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
    it.bb = [x0, y0, x1, y1];
    it.n = items.length;
    items.push(it);
    cur.kids.push(it);
    return it;
  };
  const api = {
    G(attrs, fn) {
      const g = {kids: [], attrs},
        was = cur;
      cur.kids.push(g);
      cur = g;
      fn();
      cur = was;
    },
    at: (dx, dy, fn, sc = 1) => withT([sc, 0, 0, sc, dx, dy], fn),
    rot(cx, cy, deg, fn) {
      const c = Math.cos(rad(deg)),
        s = Math.sin(rad(deg));
      withT([c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy], fn);
    },
    flipX: (cx, fn) => withT([-1, 0, 0, 1, 2 * cx, 0], fn),
    // where a point of the drawing lands in the picture
    pt: p => (wobble ? warp(ap(p), wobble) : ap(p)),
    // a part that can be moved later: a group of its own with a pivot. Its shapes are whole, and only hide lines of the same part;
    // what lies under another part is hidden by the drawing order alone
    part(id, cls, pivot, fn) {
      const [x, y] = api.pt(pivot),
        was = SCOPE;
      SCOPE = ++scopeN;
      api.G(`id="${id}" class="${cls}" data-pivot="${f2(x)},${f2(y)}"`, fn);
      SCOPE = was;
    },
    newMerge: () => 'm' + ++mergeN,
    ink(col, k, fn) {
      const [a, b] = [INK, LWK];
      INK = col;
      LWK *= k;
      fn();
      INK = a;
      LWK = b;
    },
    S: (path, fill, o = {}) => put({kind: 'S', path, fill, lw: 1.2, line: true, occ: true, ...o}),
    L: (path, o = {}) => put({kind: 'L', path, lw: 0.8, ...o}),
    F: (path, fill, o = {}) => put({kind: 'F', path, fill, ...o}),
    // colour that is not printed beside its line
    flat: (path, fill, o) => api.F(path, fill, {still: true, ...o}),
    svg() {
      const dOf = it => it.subs.map(s => emit(s.p, s.z)).join('');
      const hit = (a, b, pad) => a[0] - pad < b[2] && a[2] + pad > b[0] && a[1] - pad < b[3] && a[3] + pad > b[1];
      const seen = it => it.bb[2] > -3 && it.bb[0] < W + 3 && it.bb[3] > -3 && it.bb[1] < H + 3;
      let defs = '';
      const need = new Set();
      const occs = items.filter(o => o.kind === 'S' && o.occ && o.fill && seen(o));
      const clips = new Set();
      const maskOf = it => {
        const over = occs.filter(
          o =>
            o !== it &&
            o.scope === it.scope &&
            (o.n > it.n || (it.merge && o.merge === it.merge)) &&
            hit(it.bb, o.bb, 1),
        );
        if (!over.length) return '';
        const pad = it.lw + 1,
          [x0, y0, x1, y1] = it.bb,
          box = `x="${f2(x0 - pad)}" y="${f2(y0 - pad)}" width="${f2(x1 - x0 + 2 * pad)}" height="${f2(y1 - y0 + 2 * pad)}"`;
        over.forEach(o => need.add(o.n));
        defs += `<mask id="k${it.n}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/>${over.map(o => `<use href="#p${o.n}" fill="#000"/>`).join('')}</mask>`;
        return ` mask="url(#k${it.n})"`;
      };
      const clipOf = it => {
        if (!it.clip) return '';
        need.add(it.clip.n);
        if (!clips.has(it.clip.n)) {
          clips.add(it.clip.n);
          defs += `<clipPath id="c${it.clip.n}"><use href="#p${it.clip.n}"/></clipPath>`;
        }
        return ` clip-path="url(#c${it.clip.n})"`;
      };
      const offOf = it => `transform="translate(${(it.off || OFF)[0]} ${(it.off || OFF)[1]})"`;
      const ink = it =>
        `<path${maskOf(it)}${clipOf(it)} fill="${it.ink || PLUM}" d="${(it.lsubs || it.subs).map(s => ribbon(s.p, s.z, it.lw, it.n * 1.7, it.kind === 'L')).join('')}"/>`;
      const draw = node => {
        if (node.kids) return `<g${node.attrs ? ' ' + node.attrs : ''}>${node.kids.map(draw).join('')}</g>`;
        const it = node;
        if (!seen(it)) return '';
        const d = () => {
          need.add(it.n);
          return `href="#p${it.n}"`;
        };
        if (it.kind === 'F') {
          const paint = it.stroke
            ? `fill="none" stroke="${it.stroke}" stroke-width="${it.sw}" stroke-linecap="${it.cap || 'butt'}" stroke-linejoin="round"`
            : `fill="${it.fill}"`;
          const still = it.still ? '' : ' ' + offOf(it);
          return it.clip ? `<g${still}${clipOf(it)}><use ${d()} ${paint}/></g>` : `<use ${d()}${still} ${paint}/>`;
        }
        if (it.kind === 'L') return ink(it);
        let s = '';
        if (it.fill)
          s += it.clip
            ? `<g ${offOf(it)}${clipOf(it)}><use ${d()} fill="${it.fill}"/></g>`
            : `<use ${d()} ${offOf(it)} fill="${it.fill}"/>`;
        if (it.line) s += ink(it);
        return s;
      };
      const body = root.kids.map(draw).join('\n');
      let paths = '';
      for (const it of items)
        if (need.has(it.n)) paths += `<path id="p${it.n}" d="${dOf(it)}"${it.eo ? ' fill-rule="evenodd"' : ''}/>`;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n<defs>${paths}${defs}</defs>\n${body}\n</svg>\n`;
    },
  };
  return api;
}
