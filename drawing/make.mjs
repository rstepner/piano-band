// Makes every picture of the game from the drawings here: node drawing/make.mjs [rooms | people]
// art/<place>.webp: the places, without the band. art/band/<who>-<part>.webp: the band in parts that move. js/draw/parts.js: where each part goes.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url)),
  art = path.join(here, '../art'),
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'drawing-')),
  only = process.argv[2];
let n = 0;
const svg = (script, ...args) => {
  const file = path.join(tmp, `${n++}.svg`);
  execFileSync('node', [path.join(here, script), ...args, file]);
  return fs.readFileSync(file, 'utf8');
};
const browser = await chromium.launch(),
  page = await browser.newPage();
fs.mkdirSync(path.join(art, 'band'), {recursive: true});

// Draws an svg at so many dots a unit and saves it. trim: only the part with something on it, and give back its place.
async function save(name, code, dots, {trim, quality = 0.9} = {}) {
  const {data, box} = await page.evaluate(
    async ([code, dots, trim, quality]) => {
      const img = new Image();
      img.src = URL.createObjectURL(new Blob([code], {type: 'image/svg+xml'}));
      await img.decode();
      const paint = (x, y, w, h) => {
        const c = document.createElement('canvas');
        [c.width, c.height] = [w * dots, h * dots];
        const t = c.getContext('2d', {willReadFrequently: true});
        t.drawImage(img, -x * dots, -y * dots, img.width * dots, img.height * dots);
        return [c, t];
      };
      let box = [0, 0, img.width, img.height],
        [c, t] = paint(...box);
      if (trim) {
        const {data, width, height} = t.getImageData(0, 0, c.width, c.height);
        let [x0, y0, x1, y1] = [width, height, 0, 0];
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] < 8) continue;
          const x = ((i - 3) / 4) % width,
            y = Math.floor((i - 3) / 4 / width);
          [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
        }
        const a = [x0, y0].map(v => Math.floor(v / dots) - 1),
          z = [x1, y1].map(v => Math.ceil((v + 1) / dots) + 1);
        box = [...a, z[0] - a[0], z[1] - a[1]];
        [c] = paint(...box);
      }
      return {data: c.toDataURL('image/webp', quality), box};
    },
    [code, dots, trim, quality],
  );
  fs.writeFileSync(path.join(art, name + '.webp'), Buffer.from(data.split(',')[1], 'base64'));
  return box;
}

if (only !== 'people') {
  for (const p of ['garage', 'openmic', 'bar', 'studio', 'van', 'pop', 'classical'])
    await save(p, svg('places.mjs', p, 'room'), 3, {quality: 0.8});
  for (const p of ['openmic', 'bar', 'jazz', 'van', 'pop', 'classical'])
    await save(p + '-guests', svg('places.mjs', p, 'guests'), 2, {quality: 0.8});
  await save('jazz', svg('jazz.mjs'), 3, {quality: 0.8});
  for (const [name, mode] of [
    ['hall', 'room'],
    ['hall-pale', 'pale'],
    ['hall-guests', 'audience'],
    ['hall-clap', 'clap'],
  ])
    await save(name, svg('hall-scene.mjs', mode), name.includes('-') ? 2.5 : 3, {quality: 0.8});
  await save('strip-hall', svg('hall-strip.mjs', 'band'), 3, {quality: 0.8});
  await save('strip-dream', svg('hall-strip.mjs', 'dream'), 3, {quality: 0.8});
}

// Which groups of the drawing make one part of the game, in the order they are drawn. Those that turn have the point they turn round in PIVOT.
const ARM = side => ({[`arm${side}`]: [`arm${side}-upper`], [`fore${side}`]: [`arm${side}-fore`]});
const YOU = {piano: ['piano'], legs: ['legs'], ...ARM('L'), ...ARM('R'), torso: ['torso', 'tails'], head: ['head']};
const PEOPLE = [
  ['drums', '-', {back: ['kit', 'legs'], torso: ['torso'], head: ['head'], ...ARM('L'), ...ARM('R'), front: ['kit2']}],
  ['drums', 'up', ARM('L')],
  [
    'bass',
    '-',
    {body: ['legs', 'torso', 'armR-upper', 'armR-fore'], head: ['head'], front: ['bass', 'armR-fore2'], ...ARM('L')},
  ],
  [
    'guitar',
    '-',
    {
      hair: ['head'],
      body: ['legs', 'torso'],
      head: ['head2'],
      front: ['armR-upper', 'armR-fore', 'guitar', 'armR-fore2'],
      ...ARM('L'),
    },
  ],
  ['singer', '-', {body: ['legs', 'torso'], head: ['head'], front: ['mic', 'armL-upper', 'armL-fore'], ...ARM('R')}],
  ['singer', 'up', ARM('R')],
  ['singer', 'shut', {head: ['head']}],
  ['you', '-', YOU],
  ['you', 'hall', {piano: ['piano'], legs: ['legs']}],
  ['you', 'gala', YOU],
];
if (only !== 'rooms') {
  const PARTS = {},
    PIVOT = {},
    at = ([x, y, w, h]) => [x - 150, y - 184, w, h];
  for (const [who, pose, parts] of PEOPLE) {
    const code = svg('people.mjs', who, pose),
      own = who + (pose === '-' ? '' : '-' + pose);
    for (const [name, groups] of Object.entries(parts)) {
      const hide = `<style>[data-pivot]{display:none}${groups.map(g => `#${who}-${g}`).join()}{display:inline}</style>`,
        key = `${own}-${name}`,
        turns = code.match(new RegExp(`id="${who}-${groups[0]}"[^>]*data-pivot="([^"]*)"`));
      PARTS[key] = at(await save('band/' + key, code.replace(/<svg[^>]*>/, '$&' + hide), 4, {trim: true}));
      if (/arm|fore|head/.test(name)) PIVOT[key] = turns[1].split(',').map((v, i) => +(v - [150, 184][i]).toFixed(1));
    }
    if (pose !== '-' || who === 'you') continue;
    // the dark shape of somebody who is still to come
    const dark = code
      .replace(/(fill|stroke)="#[0-9a-f]{3,6}"/gi, '$1="#35102e"')
      .replace(/<mask.*?<\/mask>/g, '')
      .replace(/ mask="[^"]*"/g, '');
    PARTS[who] = at(await save('band/' + who, dark, 3, {trim: true}));
  }
  for (const thing of ['amp', 'amp2', 'stand', 'chair'])
    PARTS[thing] = at(await save('band/' + thing, svg('people.mjs', thing, '-'), 4, {trim: true}));
  const lines = o =>
    Object.entries(o)
      .map(([k, v]) => `  '${k}': [${v.join(', ')}],\n`)
      .join('');
  fs.writeFileSync(
    path.join(here, '../js/draw/parts.js'),
    `// Made by drawing/make.mjs: change the drawings there, not this file.\n// Where each picture in art/band goes: x, y, width, height, with the feet of its person at 0, 0.\nexport const PARTS = {\n${lines(PARTS)}};\n// The point an arm or a head turns round.\nexport const PIVOT = {\n${lines(PIVOT)}};\n`,
  );
}
await browser.close();
fs.rmSync(tmp, {recursive: true});
