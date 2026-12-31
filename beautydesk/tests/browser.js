'use strict';
/* Hilfen für die Klicktests: eigener kleiner Server, Handy-Fenster mit fester Uhrzeit, Protokoll aller Fehler und Verbindungen */
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), gleich = require('node:assert/strict'), { chromium } = require('playwright');
const ORDNER = path.join(__dirname, '..'), TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
const JETZT = '2027-03-09T09:20:00Z';                             // Dienstag, 10:20 Uhr in Berlin
let server, browser, basis;

exports.auf = async () => {
  server = http.createServer((q, a) => { const p = path.join(ORDNER, path.normalize(decodeURIComponent(q.url.split(/[?#]/)[0])).replace(/\/$/, '/index.html')); fs.readFile(p, (f, d) => { a.writeHead(f ? 404 : 200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' }); a.end(f ? '' : d); }); });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok)); basis = `http://127.0.0.1:${server.address().port}/`; browser = await chromium.launch();
};
exports.zu = async () => { await browser?.close(); server?.close(); };

/* Ein frisches Gerät. vorher(seite) läuft vor dem ersten Laden, zum Beispiel um den Speicher zu sperren. */
exports.geraet = async ({ hash = 'heute', zeit = JETZT, breite = 390, hoehe = 844, thema = 'light', vorher, frei = [] } = {}) => {
  const handy = breite < 700, kontext = await browser.newContext({ viewport: { width: breite, height: hoehe }, colorScheme: thema, locale: 'de-DE', timezoneId: 'Europe/Berlin', hasTouch: handy, isMobile: handy, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await kontext.newPage(), fehler = []; p.setDefaultTimeout(5000);
  p.on('pageerror', e => fehler.push(`${e.message} ${(e.stack || '').split('\n')[1] || ''}`)); p.on('console', m => { if (['error', 'warning'].includes(m.type())) fehler.push(m.text()); });
  p.on('request', r => { if (!r.url().startsWith(basis) && !/^(data|blob):/.test(r.url())) fehler.push('Verbindung nach außen: ' + r.url()); }); p.on('response', r => { if (r.status() >= 400) fehler.push(`${r.status()} ${r.url()}`); }); p.on('dialog', d => { fehler.push('Browserfenster: ' + d.message()); d.dismiss(); });
  await p.clock.setFixedTime(new Date(zeit)); if (vorher) await vorher(p, kontext); await p.goto(basis + 'index.html#' + hash); await p.waitForSelector('#tabs a', { state: 'attached' });
  const g = {
    p, kontext, basis, fehler,
    S: () => p.evaluate(() => BD.S),
    tu: (fn, x) => p.evaluate(fn, x),
    tipp: async (wo, n = 0) => { const l = (typeof wo === 'string' ? p.locator(wo) : wo).nth(n); await l.scrollIntoViewIfNeeded(); await (handy ? l.tap() : l.click()); },
    text: t => p.getByText(t),
    fuell: async (wo, wert) => { await p.locator(wo).first().fill(wert); },
    wert: wo => p.locator(wo).first().inputValue(),
    lies: async wo => (await p.locator(wo).first().innerText()).replace(/\s+/g, ' ').trim(),
    zahl: wo => p.locator(wo).count(),
    da: async t => { await p.getByText(t).first().waitFor({ state: 'visible' }); },
    auf: async seite => { await p.waitForFunction(x => document.documentElement.dataset.seite === x, seite); },
    geh: async h => { await p.evaluate(x => { location.hash = x; }, h); await g.auf(h.split('-')[0]); },
    ruhe: async () => { if (await p.locator('.meldung').count()) await p.locator('.meldung').click({ position: { x: 12, y: 12 } }); },
    neuLaden: async () => { await p.reload(); await p.waitForSelector('#tabs a', { state: 'attached' }); await p.waitForTimeout(150); },
    meldung: async muster => { await p.locator('.meldung').filter({ hasText: muster }).waitFor({ state: 'attached' }).catch(async () => gleich.match(await p.locator('.meldung').allInnerTexts().then(t => t.join(' | ')), muster)); },
    zurueck: async () => { await p.locator('.meldung button').click(); await g.meldung(/Rückgängig gemacht/); },
    blattZu: async () => { await p.waitForFunction(() => !document.querySelector('#blatt').open); },
    datei: async fn => { const [d] = await Promise.all([p.waitForEvent('download'), fn()]); return { name: d.suggestedFilename(), inhalt: fs.readFileSync(await d.path()) }; },
    breit: () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    schluss: async () => { const uebrig = fehler.filter(f => !frei.some(x => x.test(f))), b = await g.breit(); await kontext.close(); gleich.deepEqual(uebrig, []); gleich.ok(b <= 0, `Seite ist ${b} px zu breit`); }
  };
  return g;
};
exports.JETZT = JETZT;
