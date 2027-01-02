// Plays a scenario in headless Chromium and returns what came out at each checkpoint.
import fs from 'node:fs';
import os from 'node:os';
import {chromium} from 'playwright';
import {BEATS, KEY, PAGE, SEL} from './selectors.js';
import {SCENARIOS} from './scenarios.js';
import {byId} from './content.js';

const ROBOT = fs.readFileSync(new URL('page.js', import.meta.url), 'utf8');
const sel = k => (typeof SEL[k] === 'string' ? SEL[k] : k);
// The scenarios with these names, or all. 'copy*' stands for every name that begins with copy.
export const named = only => {
  const names = Object.keys(SCENARIOS).filter(
    n => !only.length || only.some(o => (o.endsWith('*') ? n.startsWith(o.slice(0, -1)) : n === o)),
  );
  if (names.length) return names;
  console.error(`No such scenario. There are: ${Object.keys(SCENARIOS).join(', ')}`);
  process.exit(2);
};
export const errorsOf = r => [
  ...(r.error ? [r.error] : []),
  ...r.checks.flatMap(c =>
    c.log.filter(l => /^\S+ (error|rejection|console) /.test(l)).map(l => `at "${c.name}": ${l}`),
  ),
  ...r.missing.map(m => `not found: ${m}`),
];

// Work through the jobs side by side, each worker with a browser of its own.
export async function eachJob(jobs, work) {
  const queue = [...jobs];
  await Promise.all(
    Array.from({length: Math.min(queue.length, Math.max(2, os.availableParallelism()))}, async () => {
      const browser = await chromium.launch({
        args: [
          '--font-render-hinting=none',
          '--disable-lcd-text',
          '--force-color-profile=srgb',
          '--disable-partial-raster',
          '--disable-gpu',
          '--num-raster-threads=1',
        ],
      });
      while (queue.length) await work(browser, queue.shift());
      await browser.close();
    }),
  );
}

// full: at each checkpoint also the whole page, the sounds and the pictures, for npm run compare. Otherwise only what went wrong.
// look: with full, a picture after every tap too and one where the scenario ends or breaks, numbered in their order, for npm run look.
export async function record(browser, name, {url, full = false, look = false}) {
  const sc = SCENARIOS[name],
    res = {checks: [], shots: {}, missing: []};
  let last = async () => {};
  const ctx = await browser.newContext({
    viewport: sc.size || {width: 808, height: 336},
    locale: 'en-US',
    timezoneId: 'UTC',
    reducedMotion: sc.calm ? 'reduce' : 'no-preference',
    serviceWorkers: 'block',
  });
  try {
    ctx.setDefaultTimeout(15000);
    await ctx.route(
      u => !u.href.startsWith(url) && !/^(data|blob):/.test(u.protocol),
      r => r.abort(),
    ); // no web fonts
    await ctx.exposeBinding('__checkpoint', (_, c) => {
      res.checks.push(c);
    });
    const cfg = {
      key: KEY,
      store: sc.store ?? null,
      seed: 12345,
      midi: true,
      page: PAGE,
      sel: {music: SEL.music, settings: SEL.settings, skip: SEL.skip},
      full,
      ...sc.cfg,
    };
    await ctx.addInitScript(`${ROBOT}\nstartRobot(${JSON.stringify(cfg)})`);
    const page = await ctx.newPage(),
      ev = (f, a) => page.evaluate(f, a);
    page.on('response', r => {
      const p = new URL(r.url()).pathname;
      if (r.status() >= 400 && p !== '/favicon.ico') res.missing.push(p);
    });
    const settle = () =>
      ev(async () => {
        await document.fonts.ready;
        await robot.settle();
        await robot.frames();
        await robot.settle();
      });
    // the game opens on the first screen, and most scenarios begin on the road behind its career sign
    const toTheRoad = async () => {
      if (!sc.front && (await ev(s => !!document.querySelector(s) && document.querySelector('#ob').hidden, SEL.career)))
        await t.road();
    };
    const t = {
      cp: n => ev(n => robot.cp(n), n),
      only: (n, s) => ev(([n, s]) => robot.cp(n, s), [n, s]),
      evalIn: ev,
      settle,
      async tap(k, o) {
        await ev(([s, o]) => robot.tap(s, o), [sel(k), o]);
        await t.cp('tap ' + k);
        if (look) await t.shot('tap ' + k);
      },
      // The big road, with no day begun. The career sign begins the day, and the road has a button at its end: the scenarios doors and today go that way.
      async road() {
        await ev(async () => (await import('/js/state.js')).to.bigRoad());
        await t.cp('road');
      },
      // a sign on the first screen, and a tap that ends the way it takes you
      async enter(k) {
        await t.tap(k);
        if (await ev(s => !document.querySelector(s).hidden, SEL.way)) await t.tap('way');
      },
      async adv(ms, n) {
        await ev(ms => robot.advance(ms), ms);
        if (n) await t.cp(n);
      },
      async press(m) {
        await ev(m => robot.press(m), m);
        await t.cp('key ' + m);
      },
      async play(k, o = {}) {
        const tag = 'play ' + k;
        await ev(o => robot.play(o), {tag, dur: BEATS[k] ?? byId(k)?.ev.map(e => e.d), ...o});
        await t.cp(tag + ' end');
      },
      async plug(on) {
        await ev(on => robot.plug(on), on);
        await t.adv(50, on ? 'plugged in' : 'unplugged');
      },
      deny: k => ev(k => robot.deny(k), k),
      // from now on the server says that the game was changed then
      publish: date =>
        ctx.route(url, r =>
          r.request().method() === 'HEAD' ? r.fulfill({headers: {'last-modified': date}}) : r.fallback(),
        ),
      // what the page asks the server for is held back. Gives what lets it through.
      async hold(pattern) {
        let go;
        const held = new Promise(z => (go = z));
        await ctx.route(pattern, async r => {
          await held;
          await r.fallback();
        });
        return go;
      },
      // the page loads itself anew after f, or not. loads: what is expected, which is how long to wait for it, in real time as the server is.
      async loadsAfter(f, loads) {
        const load = page.waitForEvent('load', {timeout: loads ? 15000 : 1000}).then(
          () => true,
          () => false,
        );
        await f();
        if (!(await load)) return false;
        await settle();
        await toTheRoad();
        return true;
      },
      async call(f, a) {
        await ev(([f, a]) => robot[f](a), [f, a]);
        await t.adv(50, `${f} ${JSON.stringify(a) ?? ''}`.trim());
      },
      async css() {
        if (full)
          res.checks.push({
            name: 'css rules',
            time: 0,
            store: [],
            dom: await ev(() => robot.css()),
            shown: [],
            audio: [],
            log: [],
          });
      },
      all: (s, k) => ev(([s, k]) => [...document.querySelectorAll(s)].map(e => e.dataset[k]), [s, k]),
      async resize(width, height) {
        await page.setViewportSize({width, height});
        await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height], {polling: 20});
        await settle();
        await t.adv(300, `resized ${width}x${height}`);
      },
      async reload() {
        await page.reload();
        await settle();
        await t.cp('reloaded');
        await toTheRoad();
      },
      async shot(n) {
        if (!full) return;
        await settle();
        await ev(async () => {
          const art = [...document.querySelectorAll('svg image')].map(i =>
            Object.assign(new Image(), {src: i.href.baseVal}),
          );
          await Promise.all(art.map(i => i.decode().catch(() => {})));
          await robot.repaint();
        });
        res.shots[look ? `${String(Object.keys(res.shots).length + 1).padStart(3, '0')} ${n}` : n] =
          await page.screenshot();
      },
    };
    // a page that broke may not answer any more: give it five seconds
    if (look)
      last = () =>
        Promise.race([t.shot(res.error ? 'broken' : 'the end').catch(() => {}), new Promise(z => setTimeout(z, 5000))]);
    await page.goto(url);
    await settle();
    await t.cp('opened');
    await toTheRoad();
    await sc.run(t);
  } catch (e) {
    res.error = `${String(e.message)
      .split('\n')[0]
      .replace(/^page\.evaluate: /, '')} (after "${res.checks.at(-1)?.name}")`;
  }
  await last();
  await ctx.close();
  return res;
}

// The first few differences between two lists of lines. One line put in or taken out is one difference.
export function diff(a, b, most = 5) {
  const out = [],
    short = s => (s.length > 220 ? s.slice(0, 217) + '...' : s);
  // two long lines: show them from a little before the place where they part
  const from = (x, y) => {
    let i = 0;
    while (i < x.length && x[i] === y[i]) i++;
    return i > 120 ? s => s.slice(0, 40) + ' ... ' + s.slice(i - 60) : s => s;
  };
  for (let i = 0, j = 0; (i < a.length || j < b.length) && out.length < most;) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    let gone = 0,
      more = 0;
    for (let k = 1; k < 200 && !gone && !more; k++) {
      if (j + k < b.length && b[j + k] === a[i]) more = k;
      else if (i + k < a.length && a[i + k] === b[j]) gone = k;
    }
    const rest = n => (n > 1 ? `   (${n} lines)` : '');
    if (more) {
      out.push(`+ ${short(b[j])}${rest(more)}`);
      j += more;
    } else if (gone) {
      out.push(`- ${short(a[i])}${rest(gone)}`);
      i += gone;
    } else {
      const x = a[i++],
        y = b[j++],
        cut = from(x ?? '', y ?? '');
      out.push(
        [...(x === undefined ? [] : ['- ' + short(cut(x))]), ...(y === undefined ? [] : ['+ ' + short(cut(y))])].join(
          '\n',
        ),
      );
    }
  }
  return out;
}
