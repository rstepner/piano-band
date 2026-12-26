// npm run compare -- <git ref> [scenario...]: plays every scenario on that commit and on the files as they are now, side by side,
// and compares all there is: the page, the layout, the CSS rules, every sound in full, and pictures. For changes that should change nothing.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {SCENARIOS} from './scenarios.js';
import {diff, eachJob, errorsOf, record} from './record.js';
import {ROOT, serve} from '../serve.js';

const [ref, ...only] = process.argv.slice(2);
if (!ref || ref.startsWith('-')) {
  console.error('Use: npm run compare -- <git ref> [scenario...]');
  process.exit(2);
}
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'compare-'));
execFileSync('tar', ['-x', '-C', dir], {
  input: execFileSync('git', ['archive', '--format=tar', ref], {cwd: ROOT, maxBuffer: 1 << 28}),
});
const old = await serve(dir),
  now = await serve();
const PARTS = {log: 'events', store: 'saved data', dom: 'page', shown: 'layout', audio: 'sound'};
const names = Object.keys(SCENARIOS).filter(
  n => !only.length || only.some(o => (o.endsWith('*') ? n.startsWith(o.slice(0, -1)) : n === o)),
);

// How many pixels of two pictures differ by more than you could see. The browser reads the PNGs.
async function pixels(browser, a, b) {
  if (a.equals(b)) return 0;
  const page = await browser.newPage();
  const n = await page.evaluate(
    async two => {
      const [a, b] = await Promise.all(
        two.map(async s => {
          const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()),
            c = new OffscreenCanvas(im.width, im.height).getContext('2d');
          c.drawImage(im, 0, 0);
          return c.getImageData(0, 0, im.width, im.height).data;
        }),
      );
      let n = 0;
      for (let i = 0; i < a.length; i += 4) if ([0, 1, 2].some(k => Math.abs(a[i + k] - b[i + k]) > 8)) n++;
      return n;
    },
    [a, b].map(x => x.toString('base64')),
  );
  await page.close();
  return n;
}

let bad = 0;
await eachJob(names, async (browser, name) => {
  const a = await record(browser, name, {url: old.url, full: true}),
    b = await record(browser, name, {url: now.url, full: true});
  const out = [...errorsOf(a).map(e => `broken in ${ref}: ${e}`), ...errorsOf(b).map(e => `broken now: ${e}`)];
  const differ = a.checks
    .map((x, i) => [x, b.checks[i]])
    .filter(([x, y]) => !y || JSON.stringify(x) !== JSON.stringify(y));
  if (differ.length) {
    const [x, y] = differ[0];
    out.push(
      `${differ.length} of ${a.checks.length} checkpoints differ, the first is "${x.name}" at ${(x.time / 1000).toFixed(2)} s`,
    );
    if (!y || x.name !== y.name || x.time !== y.time)
      out.push(`now it is ${y ? `"${y.name}" at ${(y.time / 1000).toFixed(2)} s` : 'missing'}`);
    else
      for (const [k, what] of Object.entries(PARTS)) {
        const d = diff(x[k], y[k], 3);
        if (d.length) out.push(what + ':', ...d.map(l => l.replace(/^/gm, '  ')));
      }
  } else if (b.checks.length > a.checks.length)
    out.push(`${b.checks.length - a.checks.length} checkpoints more than in ${ref}`);
  for (const k of Object.keys({...a.shots, ...b.shots})) {
    const n = a.shots[k] && b.shots[k] ? await pixels(browser, a.shots[k], b.shots[k]) : -1;
    if (n) out.push(`picture "${k}": ${n < 0 ? 'only in one of the two' : `${n} pixels differ`}`);
  }
  if (out.length) (bad++, console.log(`\nDIFFERENT ${name}\n${out.map(l => l.replace(/^/gm, '  ')).join('\n')}`));
});
old.close();
now.close();
fs.rmSync(dir, {recursive: true});
console.log(
  bad ? `\n${bad} of ${names.length} scenarios differ from ${ref}` : `The same as ${ref}: ${names.length} scenarios`,
);
process.exit(bad ? 1 : 0);
