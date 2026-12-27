// A small web server for this folder: npm start. The tests use it too.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPE = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

// The tests never talk to Supabase: they get an empty js/supabase.js, or the one given.
export const NO_CLOUD = `export const PROJECT = '', KEY = '';`;
export async function serve(root = ROOT, port = 0, cloud = NO_CLOUD) {
  const server = http.createServer((ask, answer) => {
    const file = path.join(root, path.normalize(new URL(ask.url, 'http://x').pathname.replace(/\/$/, '/index.html')));
    const own = cloud && file === path.join(root, 'js/supabase.js');
    fs.readFile(file, (err, body) => {
      if (err) return answer.writeHead(404).end();
      answer
        .writeHead(200, {
          'content-type': `${TYPE[path.extname(file)] || 'application/octet-stream'}; charset=utf-8`,
          'cache-control': 'no-store',
        })
        .end(own ? cloud : body);
    });
  });
  await new Promise((ok, fail) => server.once('error', fail).listen(port, '127.0.0.1', ok));
  return {url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close()};
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  console.log(`The game is at ${(await serve(ROOT, +(process.env.PORT || 8000), '')).url}`);
