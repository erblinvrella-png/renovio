'use strict';
/* Hilfen für die Klicktests: eigener kleiner Server, Handy-Fenster mit fester Uhrzeit, Protokoll aller Fehler und Verbindungen */
const fs = require('node:fs'), path = require('node:path'), { test } = require('node:test'), gleich = require('node:assert/strict'), { chromium } = require('playwright'), dienst = require('./dienst.js');
const JETZT = '2027-03-09T09:20:00Z';                             // Dienstag, 10:20 Uhr in Berlin
let server, browser, basis;

exports.auf = async () => {
  server = await dienst(); basis = server.basis; browser = await chromium.launch();
};
exports.zu = async () => { await browser?.close(); server?.zu(); };

/* Ein Gerät mit eingerichtetem Laden. arten: was der Laden anbietet, [] heißt noch nicht eingerichtet. beispiele: mit Beispielen gefüllt. raender: [oben, unten, seitlich], was Dynamic Island, Home-Balken oder eine fremde Leiste verdecken. vorher(seite) läuft vor dem ersten Laden, zum Beispiel um den Speicher zu sperren. */
exports.geraet = async ({ hash = 'termine', arten = ['nails'], name = 'Nagelstudio Test', beispiele = false, zeit = JETZT, breite = 390, hoehe = 844, thema = 'light', raender, vorher, frei = [] } = {}) => {
  const handy = breite < 700, kontext = await browser.newContext({ viewport: { width: breite, height: hoehe }, colorScheme: thema, locale: 'de-DE', timezoneId: 'Europe/Berlin', hasTouch: handy, isMobile: handy, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await kontext.newPage(), fehler = []; p.setDefaultTimeout(5000);
  p.on('pageerror', e => fehler.push(`${e.message} ${(e.stack || '').split('\n')[1] || ''}`)); p.on('console', m => { if (['error', 'warning'].includes(m.type())) fehler.push(m.text()); });
  p.on('request', r => { if (!r.url().startsWith(basis) && !/^(data|blob):/.test(r.url())) fehler.push('Verbindung nach außen: ' + r.url()); }); p.on('response', r => { if (r.status() >= 400) fehler.push(`${r.status()} ${r.url()}`); }); p.on('dialog', d => { fehler.push('Browserfenster: ' + d.message()); d.dismiss(); });
  if (raender) { const [o, u, s] = raender, c = await kontext.newCDPSession(p); await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: o, topMax: o, bottom: u, bottomMax: u, left: s, leftMax: s, right: s, rightMax: s } }); }
  await p.clock.setFixedTime(new Date(zeit)); if (vorher) await vorher(p, kontext); await p.goto(basis + 'index.html#' + hash); await p.waitForSelector('html[data-seite]', { state: 'attached' });
  if (arten.length) await p.evaluate(([a, n, b]) => { const h = location.hash.slice(1); BD.ersetzen(b ? BD.mitBeispielen(a, n) : BD.neuerLaden(a, n)); BD.gehe(h); BD.zeige(true); }, [arten, name, beispiele]).then(() => p.waitForFunction(s => document.documentElement.dataset.seite === s, hash.split('-')[0]));
  const g = {
    p, kontext, basis, fehler,
    S: () => p.evaluate(() => BD.S),
    tu: (fn, x) => p.evaluate(fn, x),
    /* wartet, bis die Seite nicht mehr rollt */
    steht: () => p.evaluate(() => new Promise(ok => { let y = scrollY, n = 0; const f = () => { n = scrollY === y ? n + 1 : 0; y = scrollY; if (n > 15) ok(); else requestAnimationFrame(f); }; f(); })).then(() => p.waitForTimeout(150)),
    /* Liegt gerade eine Meldung über dem Knopf, wird sie zuerst weggetippt, so wie es eine Nutzerin tun würde */
    tipp: async (wo, n = 0) => {
      const l = (typeof wo === 'string' ? p.locator(wo) : wo).nth(n); await l.scrollIntoViewIfNeeded();
      await l.evaluate(e => { const m = document.querySelector('.meldung'); if (!m || m.contains(e)) return; const r = e.getBoundingClientRect(), k = m.getBoundingClientRect(); if (k.left < r.right && k.right > r.left && k.top - 50 < r.bottom && k.bottom + 50 > r.top) m.click(); });
      await (handy ? l.tap() : l.click());
    },
    text: t => p.getByText(t),
    fuell: async (wo, wert) => { await p.locator(wo).first().fill(wert); },
    wert: wo => p.locator(wo).first().inputValue(),
    lies: async wo => (await p.locator(wo).first().innerText()).replace(/\s+/g, ' ').trim(),
    zahl: wo => p.locator(wo).count(),
    da: async t => { await p.getByText(t).first().waitFor({ state: 'visible' }); },
    auf: async seite => { await p.waitForFunction(x => document.documentElement.dataset.seite === x, seite); },
    geh: async h => { await p.evaluate(x => { location.hash = x; }, h); await g.auf(h.split('-')[0]); },
    ruhe: async () => { if (await p.locator('.meldung').count()) await p.locator('.meldung').click({ position: { x: 12, y: 12 } }); },
    neuLaden: async () => { await p.reload(); await p.waitForSelector('html[data-seite]', { state: 'attached' }); await p.waitForTimeout(150); },
    meldung: async muster => { await p.locator('.meldung').filter({ hasText: muster }).waitFor({ state: 'attached' }).catch(async () => gleich.match(await p.locator('.meldung').allInnerTexts().then(t => t.join(' | ')), muster)); },
    zurueck: async () => { await p.locator('.meldung button').click(); await g.meldung(/Rückgängig gemacht/); },
    blattZu: async () => { await p.waitForFunction(() => !document.querySelector('#blatt').open); },
    datei: async fn => { const [d] = await Promise.all([p.waitForEvent('download'), fn()]); return { name: d.suggestedFilename(), inhalt: fs.readFileSync(await d.path()) }; },
    breit: () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    schluss: async () => { const uebrig = fehler.filter(f => !frei.some(x => x.test(f))), b = await g.breit(); await kontext.close(); gleich.deepEqual(uebrig, []); gleich.ok(b <= 0, `Seite ist ${b} px zu breit`); }
  };
  return g;
};
/* Ein Ablauf auf einem frischen Gerät. Geht etwas schief und BILDER ist gesetzt, liegt dort danach ein Bild vom letzten Stand. */
exports.ablauf = (name, fn, optionen) => test(name, async () => { const g = await exports.geraet(optionen); let gut = false; try { await fn(g); gut = true; } finally { if (!gut) { if (process.env.BILDER) await g.p.screenshot({ path: path.join(process.env.BILDER, name.replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, '-').slice(0, 50) + '.png') }).catch(() => {}); if (g.fehler.length) console.log(name, g.fehler); await g.kontext.close(); } } await g.schluss(); });
exports.JETZT = JETZT;
