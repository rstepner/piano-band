// npm run look -- <scenario...>: plays these scenarios and saves what the screen shows after every tap, at every shot()
// and where the scenario ends or breaks, as look/<scenario>/<number> <what>.png. For a look at a change, and nothing is checked in.
import fs from 'node:fs';
import path from 'node:path';
import {SCENARIOS} from './scenarios.js';
import {eachJob, errorsOf, named, record} from './record.js';
import {ROOT, serve} from '../serve.js';

const only = process.argv.slice(2);
if (!only.length) {
  console.error(`Use: npm run look -- <scenario...>\nThere are: ${Object.keys(SCENARIOS).join(', ')}`);
  process.exit(2);
}
const names = named(only),
  server = await serve();
let bad = 0;
await eachJob(names, async (browser, name) => {
  const r = await record(browser, name, {url: server.url, full: true, look: true}),
    dir = path.join(ROOT, 'look', name),
    errors = errorsOf(r);
  fs.rmSync(dir, {recursive: true, force: true});
  fs.mkdirSync(dir, {recursive: true});
  for (const [n, png] of Object.entries(r.shots))
    fs.writeFileSync(path.join(dir, n.replace(/[^\w .,-]/g, '_') + '.png'), png);
  console.log(`look/${name}: ${Object.keys(r.shots).length} pictures`);
  if (errors.length) (bad++, console.log(`  BROKEN\n  ${errors.slice(0, 5).join('\n  ')}`));
});
server.close();
process.exit(bad ? 1 : 0);
