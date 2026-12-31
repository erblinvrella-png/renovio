'use strict';
/* Kleiner Server für die Tests, nur auf diesem Rechner erreichbar.
   kopf: Text, der ganz vorn in die Seite kommt. /rahmen.html?b=390&h=844&s=heute zeigt die App in einem Fenster dieser Größe. */
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const ORDNER = path.join(__dirname, '..'), TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };

module.exports = async (kopf = '') => {
  const server = http.createServer((q, a) => {
    const u = new URL(q.url, 'http://test'), was = n => u.searchParams.get(n), p = path.join(ORDNER, path.normalize(decodeURIComponent(u.pathname)).replace(/\/$/, '/index.html'));
    if (u.pathname === '/rahmen.html') { a.writeHead(200, { 'content-type': 'text/html' }); return a.end(`<!DOCTYPE html><title>Rahmen</title><body style="margin:0"><iframe src="index.html#${was('s')}" style="border:0;display:block;width:${was('b')}px;height:${was('h')}px"></iframe>`); }
    fs.readFile(p, (f, d) => { a.writeHead(f ? 404 : 200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' }); a.end(f ? '' : kopf && p.endsWith('index.html') ? d.toString().replace('<head>', '<head>' + kopf) : d); });
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  return { basis: `http://127.0.0.1:${server.address().port}/`, zu: () => server.close() };
};
