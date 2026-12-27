// Reads a song from a MusicXML file, plain (.musicxml, .xml) or packed (.mxl), as MuseScore and other programs save it.
// Knows nothing of the page. readFile() gives the song as js/content/added.js keeps it, or throws an Error with words for the player.
//
// What it does with what the game has no way to show:
//   repeats, endings, da capo and dal segno are written out. Tied notes become one long note. The notes of a rolled chord are struck together.
//   grace notes, notes shorter than a sixteenth, words, loud and soft, and the pedal are left out. A third voice in a hand gives way.
//   The beat may change on the way (meters). A bar that is shorter than its own beat says is filled up with a rest. When many are, the song can't be loaded.

const MARKS = {lt: '<', gt: '>', amp: '&', quot: '"', apos: "'"};
const plain = s =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, e) =>
    e[0] !== '#'
      ? (MARKS[e] ?? all)
      : String.fromCodePoint(parseInt(e.slice(/x/i.test(e) ? 2 : 1), /x/i.test(e) ? 16 : 10)),
  );

// ---------- the file ----------
// An element: n its name, a its attributes, c the elements in it, t its text.
function parseXML(txt) {
  const root = {n: '', a: {}, c: [], t: ''},
    open = [root];
  const token =
    /<!--[^]*?-->|<\?[^]*?\?>|<!\[CDATA\[([^]*?)\]\]>|<![^>[]*(?:\[[^\]]*\])?[^>]*>|<(\/?)([\w:.-]+)([^>]*?)(\/?)>|([^<]+)/g;
  for (const [, cdata, close, n, attrs, single, text] of txt.matchAll(token)) {
    const at = open.at(-1);
    if (cdata !== undefined) at.t += cdata;
    else if (text !== undefined) at.t += plain(text);
    else if (close) {
      if (open.length > 1) open.pop();
    } else if (n) {
      const a = {};
      for (const [, k, x, y] of attrs.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) a[k] = plain(x ?? y);
      const e = {n, a, c: [], t: ''};
      at.c.push(e);
      if (!single) open.push(e);
    }
  }
  return root;
}
const kids = (e, n) => e?.c.filter(x => x.n === n) || [];
const get = (e, ...path) => path.reduce((x, n) => x?.c.find(y => y.n === n), e);
const words = (e, ...path) => get(e, ...path)?.t.trim() || '';
const num = (e, ...path) => {
  const t = words(e, ...path);
  return t && Number.isFinite(+t) ? +t : undefined;
};
const deep = (e, n) => e.c.flatMap(x => [...(x.n === n ? [x] : []), ...deep(x, n)]);

// The files in a zip: {name: () => its bytes}
function unzip(buf) {
  const v = new DataView(buf),
    files = {};
  let end = buf.byteLength - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw Error('no end');
  let at = v.getUint32(end + 16, true);
  for (let i = v.getUint16(end + 10, true); i > 0; i--) {
    const packed = v.getUint16(at + 10, true),
      size = v.getUint32(at + 20, true),
      long = v.getUint16(at + 28, true),
      from = v.getUint32(at + 42, true);
    files[new TextDecoder().decode(new Uint8Array(buf, at + 46, long))] = async () => {
      const start = from + 30 + v.getUint16(from + 26, true) + v.getUint16(from + 28, true),
        bytes = new Uint8Array(buf, start, size);
      if (!packed) return bytes;
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    };
    at += 46 + long + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  return files;
}
function text(bytes) {
  const [a, b] = bytes;
  return new TextDecoder(
    a === 0xff && b === 0xfe ? 'utf-16le' : a === 0xfe && b === 0xff ? 'utf-16be' : 'utf-8',
  ).decode(bytes);
}

const WRONG = 'This is no MusicXML file. On MuseScore choose Download, then MusicXML.',
  BROKEN = 'This file could not be read. Download it once more and try again.';
// buf: the bytes of the file. name: its name, for a song without a title
export async function readFile(buf, name = '') {
  let xml;
  const bytes = new Uint8Array(buf);
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    try {
      const files = unzip(buf),
        box = files['META-INF/container.xml'],
        main =
          (box && deep(parseXML(text(await box())), 'rootfile')[0]?.a['full-path']) ||
          Object.keys(files).find(f => /\.(musicxml|xml)$/i.test(f) && !f.startsWith('META-INF'));
      if (files[main]) xml = text(await files[main]());
    } catch (e) {
      throw Error(BROKEN);
    }
  } else xml = text(bytes);
  if (!xml || !/<score-(partwise|timewise)/.test(xml)) throw Error(WRONG);
  return readScore(xml, name.replace(/\.\w+$/, '').replace(/_/g, ' '));
}

// ---------- the order of the bars ----------
// ms: for each printed bar its signs: fwd, back, times, ends, segno, coda, capo, dal, to, fine. Gives the bars as they are played.
export function order(ms) {
  const out = [],
    later = (i, pass) => ms.slice(i + 1).some(m => m.ends?.includes(pass));
  let i = 0,
    start = 0,
    pass = 1,
    jumped = false;
  while (i < ms.length && out.length < 3000) {
    const m = ms[i];
    if (m.fwd && i !== start && !jumped) [start, pass] = [i, 1];
    if (m.ends && (jumped ? m.last : !m.ends.includes(pass))) {
      i++;
      continue;
    }
    out.push(i);
    if (jumped && m.fine) break;
    const coda = jumped && m.to ? ms.findIndex((x, k) => k > i && x.coda) : -1;
    if (coda > 0) {
      i = coda;
      continue;
    }
    if (m.back && !jumped) {
      if (m.ends ? later(i, pass + 1) : pass < m.times) {
        pass++;
        i = start;
        continue;
      }
      [start, pass] = [i + 1, 1];
    } else if (m.ends && !ms[i + 1]?.ends) [start, pass] = [i + 1, 1];
    if (!jumped && (m.capo || m.dal)) {
      jumped = true;
      i = m.capo
        ? 0
        : Math.max(
            0,
            ms.findIndex(x => x.segno),
          );
      continue;
    }
    i++;
  }
  return out;
}

// ---------- the notes ----------
const EPS = 1e-6,
  TICKS = 12; // in a quarter note: sixteenths are 3, and a third of a beat is 4
const CLEF = {G: 'treble', F: 'bass'};
const LETTER = 'CDEFGAB',
  HALF = [0, 2, 4, 5, 7, 9, 11];

// The part or the two parts for the piano: [part, the staff it is on or 0 for its own two]
function pianoOf(root) {
  const names = Object.fromEntries(deep(root, 'score-part').map(p => [p.a.id, words(p, 'part-name')])),
    parts = kids(root, 'part').filter(p => deep(p, 'pitch').length),
    piano = p => /pian|klavier|keyb|tasten/i.test(names[p.a.id] || ''),
    two = parts.filter(p => deep(p, 'staves').some(s => +s.t > 1)),
    keys = parts.filter(piano);
  if (two.length) return [[two.find(piano) || two[0], 0]];
  if (keys.length > 1) return [[keys[0], 1], [keys[1], 2]]; // prettier-ignore
  if (parts.length === 2 && !keys.length) return [[parts[0], 1], [parts[1], 2]]; // prettier-ignore
  const one = keys[0] || parts[0];
  return one ? [[one, words(deep(one, 'clef')[0], 'sign') === 'F' ? 2 : 1]] : [];
}

// One printed bar of a part: its notes, with times in quarter notes from the start of the bar. st: what goes on from bar to bar: div, time, key, clef
function measure(m, st, staffOf) {
  const out = {notes: [], chords: [], len: 0, clef: {}, signs: {}};
  let at = 0,
    on = 0;
  const clefNow = {...st.clef};
  for (const e of m.c) {
    if (e.n === 'attributes') {
      st.div = num(e, 'divisions') || st.div;
      if (get(e, 'time')) st.time = [num(e, 'time', 'beats') || 4, num(e, 'time', 'beat-type') || 4];
      st.key = Math.max(-7, Math.min(7, num(e, 'key', 'fifths') ?? st.key));
      for (const c of kids(e, 'clef')) {
        const down = num(c, 'clef-octave-change') === -1 ? '8' : '';
        st.clef[staffOf || Math.min(2, +(c.a.number || 1))] = (CLEF[words(c, 'sign')] || 'treble') + down;
      }
      if (!out.notes.length) Object.assign(clefNow, st.clef);
    } else if (e.n === 'backup') at = Math.max(0, at - (num(e, 'duration') || 0) / st.div);
    else if (e.n === 'forward') at += (num(e, 'duration') || 0) / st.div;
    else if (e.n === 'harmony') out.chords.push([at + (num(e, 'offset') || 0) / st.div, harmony(e)]);
    else if (e.n === 'note' && !get(e, 'grace') && !get(e, 'cue')) {
      const len = (num(e, 'duration') || 0) / st.div,
        p = get(e, 'pitch'),
        staff = staffOf || Math.min(2, num(e, 'staff') || 1);
      if (!get(e, 'chord')) {
        on = at;
        at += len;
      }
      if (p) {
        // a clef in the middle of a bar counts from its first note on that staff
        if (!out.clef[staff]) out.clef[staff] = st.clef[staff];
        const step = num(p, 'octave') * 7 + LETTER.indexOf(words(p, 'step')),
          alter = Math.round(num(p, 'alter') || 0),
          ties = kids(e, 'tie').map(t => t.a.type);
        out.notes.push({
          on,
          len,
          staff,
          voice: words(e, 'voice') || '1',
          step,
          alter,
          m: HALF[((step % 7) + 7) % 7] + 12 * (Math.floor(step / 7) + 1) + alter,
          go: ties.includes('stop'),
          f: num(e, 'notations', 'technical', 'fingering'),
        });
      }
    }
    out.len = Math.max(out.len, at);
  }
  out.clef = {...clefNow, ...out.clef};
  Object.assign(out, {time: st.time, key: st.key});
  return out;
}
const KINDS = {minor: 'm', 'minor-seventh': 'm7', dominant: '7', 'major-seventh': 'maj7', 'suspended-fourth': 'sus4'};
const sign = a => (a > 0 ? '#' : a < 0 ? 'b' : '');
function harmony(e) {
  const kind = words(e, 'kind'),
    root = words(e, 'root', 'root-step');
  if (!root || kind === 'none') return '';
  const bass = words(e, 'bass', 'bass-step');
  return (
    root +
    sign(num(e, 'root', 'root-alter')) +
    (KINDS[kind] ?? (/^(minor|dim|half)/.test(kind) ? 'm' : /^dominant/.test(kind) ? '7' : '')) +
    (bass ? '/' + bass + sign(num(e, 'bass', 'bass-alter')) : '')
  );
}

// the signs of printed bar i, from whichever part has them
function signsOf(parts, i) {
  const s = {times: 2};
  for (const p of parts) {
    const m = kids(p, 'measure')[i];
    if (!m) continue;
    for (const b of kids(m, 'barline')) {
      const r = get(b, 'repeat')?.a,
        e = get(b, 'ending')?.a;
      if (r?.direction === 'forward') s.fwd = true;
      if (r?.direction === 'backward') {
        s.back = true;
        s.times = +r.times || 2;
      }
      if (e?.type === 'start') s.start = (e.number || '1').split(/[\s,]+/).map(Number);
      else if (e) s.stop = true;
      if (/light-light/.test(words(b, 'bar-style')) && b.a.location !== 'left') s.cut = true;
    }
    for (const {a} of deep(m, 'sound')) {
      s.segno ||= !!a.segno;
      s.coda ||= !!a.coda;
      s.capo ||= a.dacapo === 'yes';
      s.dal ||= !!a.dalsegno;
      s.to ||= !!a.tocoda;
      s.fine ||= !!a.fine;
      s.tempo ??= +a.tempo || undefined;
    }
    s.name ||= deep(m, 'rehearsal')[0]?.t.trim();
    const beat = deep(m, 'metronome')[0];
    if (beat && num(beat, 'per-minute'))
      s.mark ??=
        num(beat, 'per-minute') *
        ({half: 2, quarter: 1, eighth: 0.5}[words(beat, 'beat-unit')] || 1) *
        (get(beat, 'beat-unit-dot') ? 1.5 : 1);
  }
  return s;
}
// an ending goes from its start to its stop, also over bars without a sign
function spread(signs) {
  let ends = null;
  for (const s of signs) {
    if (s.start) ends = s.start;
    if (ends) s.ends = ends;
    if (s.stop) ends = null;
  }
  signs.forEach((s, i) => (s.last = !!s.ends && !!signs[i + 1]?.ends)); // another ending comes after it: not the one for the jump back
  return signs;
}

// The grid of a beat: sixteenths, thirds or sixths, whichever its times stand on.
const GRIDS = [4, 3, 6],
  stands = (g, times) => times.every(t => Math.abs(t * g - Math.round(t * g)) < 0.03 * g);
// times: from the start of the beat. Gives the grid for each half of it.
function gridOf(times) {
  const g = GRIDS.find(g => stands(g, times));
  if (g) return [g, g];
  return [times.filter(t => t < 0.5), times.filter(t => t >= 0.5)].map(half =>
    stands(4, half) || !stands(6, half) ? 4 : 6,
  );
}

function readScore(xml, name = '') {
  const root = get(parseXML(xml), 'score-partwise');
  if (!root) throw Error('This file is written part by part in time. Save it as “partwise” MusicXML.');
  const own = pianoOf(root);
  if (!own.length) throw Error('There are no notes in this file.');
  const all = kids(root, 'part'),
    printed = own.map(([p, staff]) => {
      const st = {div: 1, time: [4, 4], key: 0, clef: {1: 'treble', 2: staff ? 'treble' : 'bass'}};
      return kids(p, 'measure').map(m => ({...measure(m, st, staff), implicit: m.a.implicit === 'yes'}));
    }),
    signs = spread(printed[0].map((_, i) => signsOf(all, i)));

  // ---------- the bars, one after another ----------
  const count = {};
  for (const {time} of printed[0]) count[time.join('/')] = (count[time.join('/')] || 0) + 1;
  const [beats, unit] = Object.entries(count)
      .sort((a, b) => b[1] - a[1])[0][0]
      .split('/')
      .map(Number),
    full = (beats * 4) / unit, // quarter notes in a bar
    q = unit === 8 ? 2 : 1,
    // how long a bar of this time is, in quarter notes, and what stands at its start. One the game can't count is taken for a usual one.
    timed = ([top, bottom]) => {
      const len = (top * 4) / bottom;
      return [2, 4, 8].includes(bottom) && top < 10 && len * q >= 1 && (len * q) % 1 === 0
        ? {len, sig: [top, bottom]}
        : {len: full, sig: [beats, unit]};
    };
  if (![2, 4, 8].includes(unit) || !(full * q >= 1)) throw Error(`The game can't count ${beats}/${unit} yet.`);
  const notes = [],
    chords = [],
    keyAt = [],
    clefs = {1: [], 2: []},
    cuts = [];
  const line = [], // the bars as they are counted: where each starts, its length and its time
    upTo = (at, time) => line.push({...time, at}),
    ends = () => (line.length ? line.at(-1).at + line.at(-1).len : 0);
  let pos = 0,
    odd = 0,
    tempo;
  const seq = order(signs);
  seq.forEach((i, k) => {
    const ms = printed.map(p => p[i]).filter(Boolean),
      long = (ms[0].time[0] * 4) / ms[0].time[1],
      real = Math.max(...ms.map(m => m.len)),
      len = !k || ms[0].implicit || real > long ? real || long : long,
      time = timed(ms[0].time);
    if (!k && seq.length > 1 && len < time.len - EPS) pos = -len;
    else {
      if (pos < ends() - EPS && pos + len > ends() + EPS) {
        pos = ends();
        odd++;
      }
      if (pos > ends() - EPS) upTo(ends(), time);
    }
    const bar = line.length - 1;
    for (const m of ms) {
      for (const n of m.notes) notes.push({...n, on: pos + n.on});
      for (const [at, c] of m.chords) chords.push([pos + at, c]);
      for (const s in m.clef) clefs[s].push([bar, m.clef[s]]);
    }
    keyAt.push([bar, ms[0].key]);
    const s = signs[i];
    if (s.name || (k && signs[seq[k - 1]].cut)) cuts.push([bar, s.name || '']);
    tempo ??= s.tempo ?? s.mark;
    pos += len;
    while (line.length && pos > ends() + EPS) upTo(ends(), time);
  });
  if (!line.length) upTo(0, timed(printed[0][0].time));
  if (odd > Math.max(2, seq.length / 10))
    throw Error(`The beat of this song changes too often: most bars are ${beats}/${unit}, and ${odd} do not fit.`);
  if (!notes.length) throw Error('There are no notes in this file.');

  // ---------- ties: one long note ----------
  const struck = [],
    sounding = {};
  for (const n of notes.sort((a, b) => a.on - b.on)) {
    const was = sounding[n.staff + '/' + n.m];
    if (n.go && was && n.on - was.on - was.len < full && n.on >= was.on + was.len - EPS)
      was.len = n.on + n.len - was.on;
    else struck.push((sounding[n.staff + '/' + n.m] = {...n}));
  }

  // ---------- times the page can show ----------
  let lost = 0;
  const beatsOf = {},
    gridAt = (s, t) => {
      const b = Math.floor(t + EPS),
        all = beatsOf[s + '/' + b] || [];
      return (all.g ??= gridOf(all))[+(t - b >= 0.5 - EPS)];
    },
    onto = (s, t) => {
      const b = Math.floor(t + EPS),
        g = gridAt(s, t);
      return b * TICKS + Math.round(((t - b) * g * 1.0000001)) * (TICKS / g); // prettier-ignore
    };
  for (const n of struck)
    for (const t of [n.on, n.on + n.len])
      (beatsOf[n.staff + '/' + Math.floor(t + EPS)] ??= []).push(t - Math.floor(t + EPS));
  const lanes = {1: [[], []], 2: [[], []]};
  for (const staff of [1, 2]) {
    // what one voice strikes together, and holds as long
    const groups = {},
      voices = [...new Set(struck.filter(n => n.staff === staff).map(n => n.voice))].sort((a, b) => a - b);
    for (const n of struck.filter(n => n.staff === staff)) {
      const at = onto(staff, n.on),
        end = Math.max(at + TICKS / gridAt(staff, at / TICKS), onto(staff, n.on + n.len));
      (groups[[at, n.voice, end]] ??= {at, end, by: n.on, voice: Math.min(1, voices.indexOf(n.voice)), n: []}).n.push(
        n,
      );
    }
    // two different moments that came onto one place: the one that was nearer stays
    const first = {},
      list = Object.values(groups).sort((a, b) => a.at - b.at || a.voice - b.voice || a.end - b.end);
    for (const {at, by} of list)
      if (!(Math.abs(by * TICKS - at) >= Math.abs(first[at] * TICKS - at) - EPS)) first[at] = by;
    for (const c of list) {
      if (Math.abs(c.by - first[c.at]) > EPS) {
        lost += c.n.length;
        continue;
      }
      // Each of the two voices of a hand has one thing at a time. A chord whose other voice is free goes there.
      const two = lanes[staff],
        free = v => !two[v].length || two[v].at(-1).end <= c.at,
        v = [c.voice, 1 - c.voice].find(free) ?? c.voice,
        was = two[v].at(-1);
      if (!free(v)) {
        if (was.at === c.at) {
          was.n.push(...c.n); // it stops with the others
          continue;
        }
        was.end = c.at;
      }
      two[v].push(c);
    }
  }

  // ---------- the events ----------
  const at = {};
  for (const staff of [1, 2])
    lanes[staff].forEach((lane, v) =>
      lane.forEach(({at: from, end, n: all}) => {
        for (const n of all) {
          const here = (at[from] ??= []),
            twin = here.find(x => x.m === n.m);
          // one key for both hands or voices: the longer note stays
          if (twin?.len >= end - from) continue;
          if (twin) here.splice(here.indexOf(twin), 1);
          here.push({...respell(n), low: staff === 2, inner: !!v, len: end - from});
        }
      }),
    );
  const starts = Object.keys(at).map(Number).sort((a, b) => a - b), // prettier-ignore
    last = Math.max(...starts.flatMap(p => at[p].map(n => p + n.len)));
  while (ends() * TICKS < last - EPS) upTo(ends(), line.at(-1));
  const barAt = t =>
      Math.max(
        0,
        line.findLastIndex(b => b.at * TICKS <= t + EPS),
      ),
    skip = barAt(starts[0]), // bars of rest before the first note
    played = line.slice(skip, barAt(last - 1) + 1).map(b => ({...b, at: b.at * TICKS, len: b.len * TICKS})),
    end = played.at(-1).at + played.at(-1).len,
    beat = t => +((t / TICKS) * q).toFixed(6),
    ev = starts.map((p, i) => [
      beat((starts[i + 1] ?? end) - p),
      at[p]
        .sort((a, b) => b.low - a.low || a.m - b.m)
        .map(
          n =>
            (n.low ? '<' : '') +
            (n.inner ? '_' : '') +
            LETTER[n.step % 7] +
            n.acc +
            Math.floor(n.step / 7) +
            '~' +
            beat(n.len) +
            (n.f >= 1 && n.f <= 5 ? '^' + n.f : ''),
        )
        .join(' '),
    ]),
    bars = played.length;
  const changes = list => {
    const out = [];
    for (const [b, x] of list) if (x !== undefined && out.at(-1)?.[1] !== x) out.push([Math.max(0, b - skip), x]);
    return out.filter(([b], i) => out[i + 1]?.[0] !== b);
  };
  // nothing, when it is the usual one all along
  const clefsOf = (list, usual) => {
    const all = changes(list);
    return all.some(([, c]) => c !== usual) ? Object.fromEntries(all) : undefined;
  };
  const keys = changes(keyAt),
    k = keys[0]?.[1] || 0,
    big = unit === 8 && beats % 3 === 0 && beats > 3 ? 3 : undefined,
    [hb, h] = harmonies({at, starts, played, big, k, chords}),
    from = played[0].at,
    same = (a, b) => a.sig.join() === b.sig.join(),
    meters = played.flatMap((b, i) =>
      i && !same(b, played[i - 1]) ? [[i, beat(b.at - from), beat(b.len), ...b.sig]] : [],
    );
  // cut by whole characters: half an emoji does not go into the database
  const clean = (s, most) =>
      Array.from(s.replace(/[<>"]/g, '').replace(/,/g, '').replace(/\s+/g, ' ').trim()).slice(0, most).join(''),
    title =
      [printedTitle(root), words(root, 'work', 'work-title'), words(root, 'movement-title'), name].find(isTitle) ||
      name;
  return {
    song: {
      t: clean(title, 60) || 'My song',
      bar: (played[0].len / TICKS) * q,
      q,
      big,
      sig: played[0].sig,
      meters: meters.length ? meters : undefined,
      k,
      keyAt: keys.length > 1 ? keys.slice(1) : undefined,
      rclef: clefsOf(clefs[1], 'treble'),
      lclef: clefsOf(clefs[2], 'bass'),
      // 120 is what MuseScore plays when a file names no speed
      bpm: Math.round(Math.min(240, Math.max(30, tempo || 120)) * q),
      pick: beat(from - starts[0]),
      hb: beat(hb),
      h,
      ev,
      cuts: cuts.map(([b, n]) => [b - skip, clean(n, 20)]).filter(([b]) => b >= 0 && b < bars),
    },
    bars,
    lost,
    odd,
  };
}
// The title over the music: the one that says so, or else the largest words in the middle of the top.
function printedTitle(root) {
  const all = deep(root, 'credit'),
    said = all.find(c => words(c, 'credit-type') === 'title'),
    top = (said ? [said] : all.filter(c => (c.a.page || '1') === '1'))
      .flatMap(c => kids(c, 'credit-words'))
      .filter(w => said || (w.a.justify === 'center' && w.a.valign === 'top'))
      .sort((a, b) => (+b.a['font-size'] || 0) - (+a.a['font-size'] || 0));
  return top[0]?.t.trim() || '';
}
// not what a program writes when nobody gave a title, and not the name of a sound file
const isTitle = s =>
  !!s && !/^(untitled|partitura sin t|sans titre|unbenannt|senza titolo|title$|titel$)|\.\w{3,4}$/i.test(s.trim());
// a sharp or flat that the page has a sign for
function respell(n) {
  let {step, alter} = n;
  if (Math.abs(alter) > 2 || alter === -2) {
    const by = Math.sign(alter);
    step += by;
    alter = n.m - (HALF[((step % 7) + 7) % 7] + 12 * (Math.floor(step / 7) + 1));
  }
  return {m: n.m, f: n.f, step, acc: alter === 2 ? 'x' : alter > 0 ? '#' : alter < 0 ? 'b' : ''};
}

// ---------- chords for the band ----------
// The file may name them. If not, each bar, or half of it, gets the plain chord that fits its notes best, the bass above all.
const ROOTS = {'#': 'C C# D Eb E F F# G G# A Bb B'.split(' '), b: 'C Db D Eb E F Gb G Ab A Bb B'.split(' ')};
// played: the bars. Gives how long one chord name holds, and the names.
function harmonies({at, starts, played, big, k, chords}) {
  const spans = played.flatMap(({at, len}) => {
      const half = len % ((big ? 3 : 2) * TICKS) ? len : len / 2;
      return half < len ? [{a: at, half}, {a: at + half, half}] : [{a: at, half}]; // prettier-ignore
    }),
    n = spans.length,
    slot = t => {
      let [lo, hi] = [0, n - 1];
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (spans[mid].a <= t + EPS) lo = mid;
        else hi = mid - 1;
      }
      return lo;
    },
    named = [];
  let lead; // named on a pickup or a rest before the first bar: it must not take that bar's place
  for (const [t, c] of chords)
    if (c && t * TICKS < spans[0].a - EPS) lead = c;
    else if (c) named[slot(t * TICKS)] ??= c;
  const heard = Array.from({length: n}, () => ({w: Array(12).fill(0), low: null}));
  if (!named.length)
    for (const p of starts)
      for (const x of at[p])
        for (let i = slot(p); i <= slot(p + x.len - 1); i++) {
          const s = heard[i],
            {a, half} = spans[i];
          s.w[x.m % 12] += Math.min(p + x.len, a + half) - Math.max(p, a);
          if (!s.low || x.m < s.low) s.low = x.m;
        }
  let was = lead || named.find(Boolean) || ROOTS[k < 0 ? 'b' : '#'][(((k * 7) % 12) + 12) % 12];
  const h = heard.map(({w, low}, i) => (was = named[i] || (low && best(w, low % 12, k)) || was));
  // bars of different lengths: a name for each stretch that goes into all of them
  const unit = spans.map(s => s.half).reduce(common);
  if (spans.some(s => s.half !== unit)) return [unit, h.flatMap((c, i) => Array(spans[i].half / unit).fill(c))];
  const even = n === 2 * played.length && h.every((c, i) => i % 2 === 0 || c === h[i - 1]);
  return even ? [2 * unit, h.filter((_, i) => i % 2 === 0)] : [unit, h];
}
const common = (a, b) => (b ? common(b, a % b) : a);
function best(w, bass, k) {
  const all = w.reduce((a, b) => a + b, 0);
  let top = -Infinity,
    name = '';
  for (let r = 0; r < 12; r++)
    for (const [kind, third] of [
      ['', 4],
      ['m', 3],
    ]) {
      // prettier-ignore
      const own = [r, r + third, r + 7].map(x => w[x % 12]),
        home = (((r - 7 * k) % 12) + 12) % 12, // the root, counted from the key
        inKey = (kind ? [2, 4, 9] : [0, 5, 7]).includes(home),
        score =
          own.reduce((a, b) => a + b, 0) +
          (r === bass ? 0.5 * all : 0) +
          (inKey ? 0.1 * all : 0) -
          (own[0] ? 0 : 0.3 * all) -
          (own[1] ? 0 : 0.1 * all);
      if (score > top) [top, name] = [score, ROOTS[k < 0 ? 'b' : '#'][r] + kind];
    }
  return name;
}
