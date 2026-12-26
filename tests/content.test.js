// Checks on the lessons, tunes and places themselves. No browser: the content files only need two things a browser has.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.localStorage = {getItem: () => null, setItem() {}};
globalThis.matchMedia = () => ({matches: false});
const {ALL, KEYTUNE, byId} = await import('../js/content/pieces.js');
const {LESSONS} = await import('../js/content/lessons.js');
const {LINES, READ, drill} = await import('../js/content/reading.js');
const {VENUE} = await import('../js/content/venues.js');
const {barNo, chordOf, left} = await import('../js/music.js');
const {PARTS, nextPart, placeOf, won} = await import('../js/play/placing.js');
const {SETS} = await import('../js/samples.js');
const {sheet} = await import('../js/draw/engrave.js');
const {BEATS} = await import('./play/selectors.js');

const TIED = ['rag', 'L20b', 'L21b', 'L22b', 'L31b', 'L32b']; // tunes with notes that are meant to run over a bar line

const round = x => Math.round(x * 1000) / 1000;
const lines = LINES.map(l => ({...l.gen(), id: l.id}));
const every = (what, list, check) =>
  test(what, () => {
    const wrong = list.flatMap(p => (check(p) || []).map(w => `${p.id} (${p.t}): ${w}`));
    assert.deepEqual(wrong, []);
  });

test('every recording is in sounds, and nothing else', () =>
  assert.deepEqual(
    fs.readdirSync(new URL('../sounds', import.meta.url)).sort(),
    Object.values(SETS)
      .flat()
      .map(f => `${f}.mp3`)
      .sort(),
  ));
test('ids are unique', () => {
  const ids = [...LESSONS, ...ALL, ...READ, ...LINES].map(x => x.id);
  assert.deepEqual(
    ids.filter((id, i) => ids.indexOf(id) !== i),
    [],
  );
});
test('every lesson has a short name and a card', () => {
  for (const l of LESSONS) assert.ok(l.nick && l.card.big && l.card.text && Object.keys(l.card.keys).length, l.id);
});
test('lessons are numbered in order', () =>
  LESSONS.forEach((l, i) => assert.ok(l.id === `L${i + 1}` && l.t.startsWith(`${i + 1}. `), `${l.id}: ${l.t}`)));
test('every lesson is in exactly one venue, in order', () =>
  assert.deepEqual(
    VENUE.flatMap(v => v.ids),
    LESSONS.map(l => l.id),
  ));
test('every venue has a colour, a stage, room for a crowd and a gig of real tunes', () =>
  VENUE.forEach(({name, cap, gig, hue}) => {
    assert.ok(hue && cap > 0, name);
    assert.ok(gig.length, name);
    for (const id of gig) assert.ok(byId(id) && !byId(id).loop, `${name}: no tune ${id}`);
  }));
test('every tune of the circle of fifths exists', () =>
  Object.values(KEYTUNE)
    .flat()
    .forEach(id => assert.ok(byId(id), id)));
every('every step of a lesson exists', LESSONS, l =>
  l.parts.flatMap((p, i) => (p && (p.gen || p.ev?.length) ? [] : [`step ${i + 1} is missing`])),
);

every('every bar adds up', [...ALL, ...lines], p => {
  const beats = round(p.ev.reduce((a, e) => a + e.d, 0) - p.pick),
    over = round(beats % p.bar),
    out = [];
  if (p.pick < 0 || p.pick >= p.bar) out.push(`a pickup of ${p.pick} in bars of ${p.bar}`);
  // the last bar is full, or leaves out the beats of the pickup
  if (over && over !== round(p.bar - p.pick)) out.push(`the last bar has ${over} beats of ${p.bar}`);
  p.ev.forEach((e, i) => {
    if (!(e.d > 0)) out.push(`note ${i + 1} lasts ${e.d}`);
    const bar = p.bar * (Math.floor(round(e.p) / p.bar) + 1);
    for (const n of e.n) {
      const stops = round(e.p + (n.len ?? e.d));
      if (stops > beats) out.push(`note ${i + 1} (${n.id}) sounds on after the end`);
      if (stops > bar && !TIED.includes(p.id))
        out.push(`note ${i + 1} (${n.id}) runs over the bar line at beat ${bar}`);
    }
  });
  return out;
});
// A piece written hand by hand: each hand, with its rests, is as long as the whole, and starts something at every bar line it is not tied over.
every(
  'both hands of a piece fill every bar',
  ALL.filter(p => p.left && p.right),
  p => {
    const last = p.ev.at(-1),
      end = round(last.p + last.d);
    return [p.left, p.right].flatMap((txt, k) => {
      let at = -p.pick;
      const starts = new Set();
      for (const t of txt.trim().split(/\s+/)) {
        starts.add(round(at));
        at += +(t.split(':')[1] ?? p.def ?? 1);
      }
      const out = round(at) === end ? [] : [`the ${k ? 'right' : 'left'} hand stops at beat ${round(at)} of ${end}`];
      if (!TIED.includes(p.id))
        for (let b = 0; b < end; b += p.bar)
          if (!starts.has(b)) out.push(`the ${k ? 'right' : 'left'} hand starts nothing at the bar line of beat ${b}`);
      return out;
    });
  },
);
// Draw every piece and count what is on the page: in every bar, the notes and rests of each staff and voice follow each other without a hole.
for (const [width, height] of [
  [808, 216],
  [390, 469],
  [1325, 340],
])
  every(`the page prints every bar in full at ${width} wide`, [...ALL, ...lines, ...READ.map(drill)], p => {
    const {svg, grand, events, drawn, SH} = sheet(p, {width, height}),
      last = p.ev.at(-1),
      end = last.p + last.d,
      out = /NaN|undefined|Infinity/.test(svg) ? ['a number is missing in the drawing'] : [];
    for (let bar = Math.floor(-p.pick / p.bar); bar * p.bar < end - 0.001; bar++)
      for (const staff of grand ? [0, 1] : [0]) {
        const own = drawn.filter(s => s.bar === bar && s.staff === staff);
        if (!own.length && !(p.jam?.bars.includes(bar) && !staff)) out.push(`bar ${bar + 1}, staff ${staff}: empty`);
        for (const voice of new Set(own.map(s => s.voice))) {
          let at = round(Math.max(-p.pick, bar * p.bar));
          for (const s of own.filter(s => s.voice === voice).sort((a, b) => a.t - b.t)) {
            if (round(s.t) !== at) out.push(`bar ${bar + 1}, staff ${staff}: a hole or an overlap at beat ${at}`);
            at = round(s.t + s.len);
          }
          if (at !== round(Math.min(end, (bar + 1) * p.bar)))
            out.push(`bar ${bar + 1}, staff ${staff}: stops at beat ${at}`);
        }
      }
    p.ev.forEach((e, i) => {
      // the pieces of a tied note add up to its length
      const now = drawn.filter(s => s.i === i).reduce((a, s) => a + s.len * s.heads, 0),
        want = e.n.reduce((a, n) => a + (n.len ?? e.d), 0),
        at = events[i];
      if (round(now) !== round(want)) out.push(`note ${i + 1} is printed ${round(now)} beats long, not ${round(want)}`);
      if (!at || !(at.top >= 0 && at.bottom <= SH && at.x > 0 && at.x < width))
        out.push(`note ${i + 1} is off the page`);
    });
    return out;
  });
every('every note is on the piano and under the hand', [...ALL, ...lines], p => {
  const out = [];
  p.ev.forEach((e, i) => {
    const keys = e.n.map(n => n.m);
    if (keys.some(m => !(m >= 21 && m <= 108))) out.push(`note ${i + 1} is not on the piano`);
    if (new Set(keys).size !== keys.length) out.push(`note ${i + 1} has the same key twice`);
    if (keys.at(-1) !== Math.max(...keys)) out.push(`note ${i + 1}: the tune is not the last note`);
    for (const l of [true, false]) {
      const hand = e.n.filter(n => left(p, n) === l).map(n => n.m);
      if (hand.length && Math.max(...hand) - Math.min(...hand) > 16) out.push(`note ${i + 1} is wider than a tenth`);
    }
  });
  return out;
});
test('the lengths the robot plays (BEATS in tests/play/selectors.js) are those of the tunes', () => {
  const list = s => s.split(' ').flatMap(x => Array(+(x.split('*')[1] || 1)).fill(+x.split('*')[0]));
  for (const id of Object.keys(BEATS).filter(byId))
    assert.deepEqual(
      list(BEATS[id]),
      byId(id).ev.map(e => e.d),
      id,
    );
});
every('the chords cover every bar', [...ALL, ...lines], p => {
  const last = p.ev.at(-1),
    need = Math.ceil(round((last.p + last.d) / (p.hb || p.bar)));
  const out = p.h.filter(c => !/^[A-G][#b]?(m|7|maj7|sus4)?(\/[A-G][#b]?)?$/.test(c)).map(c => `no chord ${c}`);
  return p.h.length === need ? out : [...out, `${p.h.length} chords for ${need} places`];
});
every('fingers are 1 to 5, one for each note', [...ALL, ...lines], p => {
  const out =
    p.f && p.f.replace(/\s/g, '').length !== p.ev.length
      ? [`${p.f.replace(/\s/g, '').length} fingers for ${p.ev.length} notes`]
      : [];
  const right = p.ev.filter(e => e.n.some(n => !left(p, n))).length;
  if (p.rf && p.rf.replace(/\s/g, '').length !== right)
    out.push(`fingers for the right hand do not match its ${right} notes`);
  const all = [...p.ev.map(e => e.f), ...Object.values(p.hand?.keys || {})].filter(f => f !== undefined);
  return [...out, ...all.filter(f => ![1, 2, 3, 4, 5].includes(f)).map(f => `finger ${f}`)];
});
every('every chord can be played by the band', [...ALL, ...lines], p =>
  p.h.filter(c => {
    const {mid, top, bass} = chordOf(c);
    return ![mid, top, bass].flat().every(Number.isFinite);
  }),
);
every('call and solo bars are in the tune, and the last bar is yours', ALL, p => {
  const last = barNo(p, p.ev.at(-1).p),
    bars = [...(p.calls || []), ...(p.jam?.bars || [])];
  const out = bars.filter(b => !(b >= 0 && b < last)).map(b => `bar ${b + 1}`);
  if (new Set(bars).size !== bars.length) out.push('a bar is named twice');
  if (p.jam && !/^[A-G][#b]?( [A-G][#b]?){4,}$/.test(p.jam.notes)) out.push(`solo notes ${p.jam.notes}`);
  return out;
});
test('every venue has its stage colours in style.css, on its own colour', () => {
  const css = fs.readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  VENUE.forEach((v, i) => {
    const rule = css.match(new RegExp(`#stage\\[data-place='${i}'\\][^{]*\\{[^}]*--st: (#\\w+)`));
    assert.equal(rule?.[1], v.hue, v.name);
  });
});

// ---------- the dream ----------
// every way a dream can go
const dreams = (res = []) => {
  const next = nextPart(res);
  return next ? [true, false].flatMap(ok => dreams([...res, {...next, ok}])) : [res];
};
const ids = res => res.map(r => PARTS[r.sec][r.rung]);
test('a dream has 4 to 8 parts, none twice, of all four kinds, and a harder one only after an easier one of the kind', () => {
  for (const res of dreams()) {
    const said = ids(res).join(' ');
    assert.ok(res.length >= 4 && res.length <= 8, said);
    assert.equal(new Set(ids(res)).size, res.length, said);
    assert.equal(new Set(res.map(r => r.sec)).size, 4, said);
  }
});
test('without both easy tunes the dream is the one it always was', () => {
  for (const res of dreams().filter(res => won(res, 0) < 2))
    for (const sec of [0, 1, 2, 3]) {
      const own = res.filter(r => r.sec === sec);
      assert.equal(own[0].rung, 0);
      assert.equal(own.length, own[0].ok ? 2 : 1);
    }
});
test('the parts everyone got before the hard ones still lead to the same place', () => {
  for (const res of dreams()) {
    const [tunes, chords, scales] = [0, 1, 2].map(sec => Math.min(2, won(res, sec))),
      before = !scales ? 1 : !chords ? 4 : scales > 1 && tunes > 1 ? 11 : 7,
      now = +placeOf(res).lesson.slice(1);
    assert.ok(now === before || (before === 11 && now > 11), `${ids(res)}: ${before} is now ${now}`);
  }
});
test('every place can be reached, is a lesson, and has a steady tune from before it that can bring the drummer', () => {
  const places = new Set(dreams().map(placeOf));
  assert.deepEqual(
    [...places].map(p => +p.lesson.slice(1)).sort((a, b) => a - b),
    [1, 4, 7, 11, 14, 15, 16, 17, 20],
  );
  const at = id => LESSONS.findIndex(l => l.id === id || l.parts.some(p => p.id === id));
  for (const {lesson, first} of places) {
    const p = byId(first);
    assert.ok(at(lesson) >= 0, lesson);
    assert.ok(!p.loop && !p.read && p.ev.length >= 20, first);
    assert.ok(at(first) >= 0 && (at(first) < at(lesson) || lesson === 'L1'), `${first} before ${lesson}`);
  }
});
