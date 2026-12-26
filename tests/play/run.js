// npm test: plays every scenario and compares what came out with tests/play/snapshots.
// npm test -- --update writes the snapshots again. npm test -- 'song-*' gig plays only those.
import fs from 'node:fs';
import {SCENARIOS} from './scenarios.js';
import {diff, eachJob, errorsOf, record} from './record.js';
import {serve} from '../serve.js';

const args = process.argv.slice(2),
  update = args.includes('--update'),
  only = args.filter(a => !a.startsWith('--'));
const all = Object.keys(SCENARIOS).filter(n => !SCENARIOS[n].full);
const names = only.length
  ? all.filter(n => only.some(o => (o.endsWith('*') ? n.startsWith(o.slice(0, -1)) : n === o)))
  : all;
if (!names.length) {
  console.error(`No such scenario. There are: ${all.join(', ')}`);
  process.exit(2);
}
const DIR = new URL('snapshots/', import.meta.url),
  file = n => new URL(n + '.txt', DIR);

// A recording as text. After the name of a checkpoint come only the things that changed: since the checkpoint before, and for the words
// of a screen since that screen was last up. The stops of the road are left out unless the scenario asks for them (road), so that a new lesson changes few files. A quiet scenario leaves out the sounds.
function text(name, checks) {
  const out = [],
    was = {},
    line = (k, v) => out.push(`  ${k.padEnd(6)} ${v}`);
  let saved = checks[0].before;
  for (const c of checks) {
    out.push(`\n${c.name}  (${(c.time / 1000).toFixed(2)} s)`);
    const at = c.look.screen.split(',')[0];
    for (const [k, v] of Object.entries(c.look)) {
      const id = ['screen', 'run', 'said', 'music'].includes(k) ? k : `${at} ${k}`;
      if (was[id] === v || (id === 'home card' && !SCENARIOS[name].road)) continue;
      line(k, (was[id] = v) || '-');
    }
    for (const s of c.store) if (!saved.includes(s)) line('saved', s);
    for (const s of saved)
      if (!c.store.some(x => x.split(' = ')[0] === s.split(' = ')[0])) line('saved', `${s.split(' = ')[0]} removed`);
    saved = c.store;
    // one line for each instrument at one loudness: its times, and its notes where it has any. Notes that start together are joined.
    const parts = new Map();
    for (const [t, who, loud, note] of c.audio) {
      const k = `${who} ${loud}`,
        list = parts.get(k) || parts.set(k, []).get(k),
        last = list.at(-1);
      if (note && last && t - last.t < 0.05) last.note += '+' + note;
      else list.push({t, note});
    }
    if (!SCENARIOS[name].quiet)
      for (const [k, l] of parts) line('sound', `${k}: ${l.map(x => x.t + (x.note && ' ' + x.note)).join(', ')}`);
    for (const l of c.log) if (!/ bus /.test(l)) line('event', l.replace(/^\S+ /, ''));
  }
  return `${name}\n${out.join('\n')}\n`;
}

const start = Date.now(),
  server = await serve(),
  bad = [];
await eachJob(names, async (browser, name) => {
  const r = await record(browser, name, {url: server.url}),
    errors = errorsOf(r);
  if (errors.length)
    return (
      bad.push(name),
      console.log(
        `\nBROKEN ${name}\n${errors
          .slice(0, 5)
          .map(e => '  ' + e)
          .join('\n')}`,
      )
    );
  const now = text(name, r.checks),
    old = fs.existsSync(file(name)) ? fs.readFileSync(file(name), 'utf8') : '';
  if (now === old) return;
  if (update) return fs.writeFileSync(file(name), now);
  bad.push(name);
  const a = old.split('\n'),
    b = now.split('\n'),
    i = b.findIndex((l, k) => l !== a[k]),
    at = b.slice(0, i + 1).findLast(l => /^\S/.test(l));
  console.log(
    `\nCHANGED ${name}, first in "${at}"\n${
      old
        ? diff(a, b)
            .map(l => l.replace(/^/gm, '  '))
            .join('\n')
        : '  it has no snapshot yet'
    }`,
  );
});
server.close();
if (!only.length)
  for (const f of fs.readdirSync(DIR))
    if (!all.includes(f.replace(/\.txt$/, ''))) {
      if (update) fs.unlinkSync(new URL(f, DIR));
      else (bad.push(f), console.log(`\nLEFT OVER snapshots/${f} belongs to no scenario`));
    }
console.log(
  `\n${names.length} scenarios in ${((Date.now() - start) / 1000).toFixed(0)} s, ${bad.length ? `${bad.length} not right: ${bad.join(', ')}` : update ? 'snapshots written' : 'all as before'}`,
);
if (bad.length && !update)
  console.log('If you meant the change, run npm test -- --update and look at the diff of tests/play/snapshots.');
process.exit(bad.length ? 1 : 0);
