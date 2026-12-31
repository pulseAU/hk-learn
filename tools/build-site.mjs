// Copies only the public files into dist/, so server code and tests are never served.
import { cp, mkdir, readdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
const pages = (await readdir('.')).filter((f) => f.endsWith('.html'));
for (const item of [...pages, 'css', 'js', 'vendor', 'v2']) await cp(item, `dist/${item}`, { recursive: true });
