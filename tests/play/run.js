// npm test: plays every scenario. Each one says itself what must be so. npm test -- gig 'copy*' plays only those.
import {SCENARIOS} from './scenarios.js';
import {eachJob, errorsOf, named, record} from './record.js';
import {serve} from '../serve.js';

const names = named(process.argv.slice(2)).filter(n => !SCENARIOS[n].full),
  start = Date.now(),
  server = await serve(),
  bad = [];
await eachJob(names, async (browser, name) => {
  const errors = errorsOf(await record(browser, name, {url: server.url}));
  if (!errors.length) return;
  bad.push(name);
  console.log(`\nBROKEN ${name}\n  ${errors.slice(0, 5).join('\n  ')}`);
});
server.close();
console.log(
  `\n${names.length} scenarios in ${((Date.now() - start) / 1000).toFixed(0)} s, ${bad.length ? `broken: ${bad.join(', ')}` : 'all right'}`,
);
process.exit(bad.length ? 1 : 0);
