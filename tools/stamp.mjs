// Stamps index.html so browsers pick up new files straight away.
//
// Pages like this one are cached by the browser, and after an update a visitor can end up with some new files and
// some old ones. This script gives every script a version made from its own contents, writes the list into an
// import map in index.html, and does the same for the stylesheet and the first script. A file only gets a new
// version when it really changes, so nothing is downloaded again for no reason.
//
//   node tools/stamp.mjs          rewrite index.html
//   node tools/stamp.mjs --check  only check it is up to date (used by npm test)

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hash = (file) => createHash('sha1').update(readFileSync(join(root, file))).digest('hex').slice(0, 8);
const walk = (dir) => readdirSync(join(root, dir)).flatMap((n) => {
  const rel = join(dir, n);
  return statSync(join(root, rel)).isDirectory() ? walk(rel) : [rel];
});
const files = [...walk('js'), ...walk('vendor')].filter((f) => f.endsWith('.js')).map((f) => f.split('\\').join('/')).sort();

const map = { imports: Object.fromEntries(files.map((f) => [`./${f}`, `./${f}?v=${hash(f)}`])) };
const block = `<!-- importmap:start -->\n  <script type="importmap">\n${JSON.stringify(map, null, 1).split('\n').map((l) => '  ' + l).join('\n')}\n  </script>\n  <!-- importmap:end -->`;

let html = readFileSync(join(root, 'index.html'), 'utf8');
const before = html;
html = /<!-- importmap:start -->[\s\S]*?<!-- importmap:end -->/.test(html)
  ? html.replace(/<!-- importmap:start -->[\s\S]*?<!-- importmap:end -->/, () => block)
  : html.replace('<link rel="stylesheet"', () => `${block}\n  <link rel="stylesheet"`);
html = html.replace(/href="css\/(style|theme)\.css(\?v=\w+)?"/g, (_, name) => `href="css/${name}.css?v=${hash(`css/${name}.css`)}"`);
html = html.replace(/src="js\/app\.js(\?v=\w+)?"/, `src="js/app.js?v=${hash('js/app.js')}"`);

if (process.argv.includes('--check')) {
  if (html !== before) { console.error('index.html is out of date. Run  node tools/stamp.mjs'); process.exit(1); }
  console.log('index.html stamp is current.');
} else {
  writeFileSync(join(root, 'index.html'), html);
  console.log(html === before ? 'index.html already current.' : `index.html stamped (${files.length} scripts).`);
}
void relative;
