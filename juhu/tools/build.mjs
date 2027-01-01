/* Packs the whole app into one file, juhu.html, that opens anywhere without a server or the internet.
   Run: node tools/build.mjs */
import { readFileSync as read, writeFileSync, readdirSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const kind = { '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const data = (file) => `data:${kind[extname(file)]};base64,${read(join(root, file)).toString('base64')}`;
const safe = (js) => js.replace(/<\/script/gi, '<\\/script');

let html = read(join(root, 'index.html'), 'utf8');
const css = read(join(root, 'css/app.css'), 'utf8').replace(/url\(\.\.\/(fonts\/[^)]+)\)/g, (m, f) => `url(${data(f)})`);
const files = Object.fromEntries(readdirSync(join(root, 'img')).filter((f) => f.endsWith('.webp')).map((f) => ['img/' + f, data('img/' + f)]));

html = html.replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>\n/g, '')
  .replace('href="img/icon.svg"', () => `href="${data('img/icon.svg')}"`)
  .replace('<link rel="stylesheet" href="css/app.css">', () => `<style>\n${css}</style>`)
  .replace(/<script src="(js\/[^"]+)"><\/script>\n/, (m) => `<script>window.JUHU_FILES = ${JSON.stringify(files)};</script>\n${m}`)
  .replace(/<script src="(js\/[^"]+)"><\/script>/g, (m, f) => `<script>\n${safe(read(join(root, f), 'utf8'))}</script>`);

const open = html.match(/(?:src|href)="(?!data:)[^"$#]+"|url\((?!data:)[^)]+\)/g) || [];
if (open.length) throw new Error('Not packed: ' + open.join(', '));
writeFileSync(join(root, 'juhu.html'), html);
console.log(`juhu.html, ${(html.length / 1e6).toFixed(1)} MB, ${Object.keys(files).length} pictures inside`);
