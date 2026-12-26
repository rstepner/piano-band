// Checks on the lessons, tunes and places themselves. No browser: the content files only need two things a browser has.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.localStorage = {getItem: () => null, setItem() {}};
globalThis.matchMedia = () => ({matches: false});
const {ALL, KEYTUNE, byId} = await import('../js/content/pieces.js');
const {LESSONS, NICK} = await import('../js/content/lessons.js');
const {LINES, READ} = await import('../js/content/reading.js');
const {HUE, VENUE} = await import('../js/content/venues.js');
const {BEATS} = await import('./play/selectors.js');

const TIED = ['rag']; // tunes with notes that are meant to run over a bar line

const round = x => Math.round(x * 1000) / 1000;
const lines = LINES.map(l => ({...l.gen(), id: l.id}));
const every = (what, list, check) =>
  test(what, () => {
    const wrong = list.flatMap(p => (check(p) || []).map(w => `${p.id} (${p.t}): ${w}`));
    assert.deepEqual(wrong, []);
  });

test('ids are unique', () => {
  const ids = [...LESSONS, ...ALL, ...READ, ...LINES].map(x => x.id);
  assert.deepEqual(
    ids.filter((id, i) => ids.indexOf(id) !== i),
    [],
  );
});
test('every lesson has a short name in NICK, and a card', () => {
  assert.equal(NICK.length, LESSONS.length);
  for (const l of LESSONS) assert.ok(l.card.big && l.card.text && Object.keys(l.card.keys).length, l.id);
});
test('lessons are numbered in order', () =>
  LESSONS.forEach((l, i) => assert.ok(l.id === `L${i + 1}` && l.t.startsWith(`${i + 1}. `), `${l.id}: ${l.t}`)));
test('every lesson is in exactly one venue, in order', () =>
  assert.deepEqual(
    VENUE.flatMap(v => v[2]),
    LESSONS.map(l => l.id),
  ));
test('every venue has a colour and a gig of real tunes', () =>
  VENUE.forEach(([name, , , , gig], i) => {
    assert.ok(HUE[i], name);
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
    if (e.p + e.d > bar + 0.001 && !TIED.includes(p.id))
      out.push(`note ${i + 1} (${e.n.map(n => n.id).join('+')}) runs over the bar line at beat ${bar}`);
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
  const out = p.h.filter(c => !/^[A-G][#b]?m?$/.test(c)).map(c => `no chord ${c}`);
  return p.h.length === need ? out : [...out, `${p.h.length} chords for ${need} places`];
});
every('fingers are 1 to 5, one for each note', [...ALL, ...lines], p => {
  const out =
    p.f && p.f.replace(/\s/g, '').length !== p.ev.length
      ? [`${p.f.replace(/\s/g, '').length} fingers for ${p.ev.length} notes`]
      : [];
  const all = [...p.ev.map(e => e.f), ...Object.values(p.hand?.keys || {})].filter(f => f !== undefined);
  return [...out, ...all.filter(f => ![1, 2, 3, 4, 5].includes(f)).map(f => `finger ${f}`)];
});
test('every venue has its stage colours in style.css, on the colour it has in HUE', () => {
  const css = fs.readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  VENUE.forEach((v, i) => {
    const rule = css.match(new RegExp(`#stage\\[data-place='${i}'\\] \\{[^}]*--st: (#\\w+)`));
    assert.equal(rule?.[1], HUE[i], v[0]);
  });
});
