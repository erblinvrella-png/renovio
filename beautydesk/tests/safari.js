'use strict';
/* Fernbedienung für WebKit, die Technik von Safari. Auf dem iPhone laufen alle Browser damit.
   Einrichten unter Ubuntu: apt-get install webkit2gtk-driver xvfb. Fehlt es, werden die Safari-Tests übersprungen. */
const http = require('node:http'), net = require('node:net'), { spawn, spawnSync } = require('node:child_process'), dienst = require('./dienst.js');
const JETZT = '2027-03-09T09:20:00Z', warte = ms => new Promise(ok => setTimeout(ok, ms));
exports.vorhanden = ['WebKitWebDriver', 'Xvfb'].every(p => spawnSync('which', [p]).status === 0);

/* Läuft vor der App: feste Uhrzeit, alle Fehler merken, gespeicherte Dateien merken */
const KOPF = `<script>{ const D = Date, jetzt = D.parse('${JETZT}'); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(jetzt); } static now() { return jetzt; } };
  window.fehler = []; window.dateien = []; addEventListener('error', e => fehler.push('Fehler: ' + (e.message || e.target?.src || e.target?.href)), true); addEventListener('unhandledrejection', e => fehler.push('Fehler: ' + (e.reason?.message || e.reason)));
  for (const a of ['error', 'warn']) { const alt = console[a]; console[a] = (...x) => { fehler.push(x.join(' ')); alt.apply(console, x); }; }
  const ablegen = URL.createObjectURL; URL.createObjectURL = b => { dateien.push(b); return ablegen.call(URL, b); }; }</script>`;

/* arten: was der Laden anbietet, [] heißt noch nicht eingerichtet */
exports.start = async (breite, hoehe, { arten = ['nails'], beispiele = true, seite = 'termine' } = {}) => {
  const server = await dienst(KOPF), port = await new Promise(ok => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
  const schirm = spawn('Xvfb', ['-displayfd', '1', '-screen', '0', '1700x1500x24', '-nolisten', 'tcp'], { stdio: ['ignore', 'pipe', 'ignore'] }), nr = await new Promise((ok, nein) => { schirm.stdout.once('data', d => ok(String(d).trim())); schirm.once('exit', () => nein(new Error('Kein Bildschirm'))); });
  const fahrer = spawn('WebKitWebDriver', ['--port=' + port], { stdio: 'ignore', env: { ...process.env, DISPLAY: ':' + nr, TZ: 'Europe/Berlin', NO_AT_BRIDGE: '1', LIBGL_ALWAYS_SOFTWARE: '1', WEBKIT_DISABLE_DMABUF_RENDERER: '1', WEBKIT_DISABLE_COMPOSITING_MODE: '1', no_proxy: '127.0.0.1', NO_PROXY: '127.0.0.1' } });
  const ruf = (art, pfad, inhalt) => new Promise((ok, nein) => {
    const d = inhalt && JSON.stringify(inhalt), r = http.request({ host: '127.0.0.1', port, method: art, path: pfad, headers: d ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(d) } : {} }, a => { let t = ''; a.on('data', c => { t += c; }); a.on('end', () => { let v; try { v = JSON.parse(t).value; } catch { return nein(new Error('Unlesbare Antwort: ' + t.slice(0, 200))); } if (v?.error) nein(new Error(`${v.error} ${v.message}`)); else ok(v); }); });
    r.on('error', nein); r.setTimeout(30000, () => r.destroy(new Error('Keine Antwort: ' + pfad))); r.end(d);
  });
  const w = { warte, ende: async () => { if (w.sid) await ruf('DELETE', '/session/' + w.sid).catch(() => {}); fahrer.kill(); schirm.kill(); server.zu(); } };
  try {
    for (let i = 0; ; i++) try { await ruf('GET', '/status'); break; } catch (e) { if (i > 50) throw e; await warte(100); }
    w.sid = (await ruf('POST', '/session', { capabilities: {} })).sessionId; const S = '/session/' + w.sid, finde = async wo => Object.values(await ruf('POST', S + '/element', { using: 'css selector', value: wo }))[0];
    Object.assign(w, {
      tu: (text, ...args) => ruf('POST', S + '/execute/sync', { script: text, args }),
      bis: async (text, ms = 5000) => { for (const ab = Date.now(); Date.now() - ab < ms; await warte(50)) if (await w.tu(text)) return; throw new Error('Nicht eingetreten: ' + text); },
      foto: () => ruf('GET', S + '/screenshot'),
      /* Eine Meldung, die gerade über dem Knopf liegt, wird zuerst weggetippt, so wie es eine Nutzerin tun würde */
      /* Erst klicken, wenn das Ziel still steht. In ein Blatt, das noch hochfährt, geht sonst etwa jeder fünfzigste Klick daneben. */
      steht: async wo => { for (let alt = '', i = 0; i < 40; i++) { const jetzt = await w.tu(`const r = document.querySelector(arguments[0])?.getBoundingClientRect(); return r ? r.x + ' ' + r.y : ''`, wo); if (jetzt && jetzt === alt) return; alt = jetzt; await warte(30); } },
      klick: async wo => { await w.tu(`const e = document.querySelector(arguments[0]), m = document.querySelector('.meldung'); e?.scrollIntoView({ block: 'center' }); if (e && m && !m.contains(e)) { const r = e.getBoundingClientRect(), k = m.getBoundingClientRect(); if (k.top - 50 < r.bottom && k.bottom + 50 > r.top) m.click(); } return 1`, wo); await w.steht(wo); await ruf('POST', `${S}/element/${await finde(wo)}/click`, {}); },
      tippe: async (wo, text) => { await ruf('POST', `${S}/element/${await finde(wo)}/value`, { text }); },
      /* [['bewege', x, y], ['druck'], ['bewege', x, y], ['los']] */
      maus: schritte => ruf('POST', S + '/actions', { actions: [{ type: 'pointer', id: 'maus', parameters: { pointerType: 'mouse' }, actions: schritte.map(([was, x, y]) => was === 'bewege' ? { type: 'pointerMove', duration: 25, x: Math.round(x), y: Math.round(y), origin: 'viewport' } : { type: was === 'druck' ? 'pointerDown' : 'pointerUp', button: 0 }) }] }),
      geh: async h => { await w.tu(`document.querySelectorAll('.meldung').forEach(m => m.click()); location.hash = '${h}'; return 1`); await w.bis(`return document.documentElement.dataset.seite === '${h.split('-')[0]}'`); },
      meldung: text => w.bis(`return (document.querySelector('.meldung')?.textContent || '').includes(${JSON.stringify(text)})`),
      neuLaden: async () => { await w.tu('window.alt = 1; location.reload(); return 1'); for (let i = 0; i < 60; i++) { await warte(100); if (await w.tu(`return !window.alt && !!document.documentElement.dataset.seite`).catch(() => false)) break; } await warte(150); }
    });
    await ruf('POST', S + '/window/rect', { x: 0, y: 0, width: Math.max(breite, 500), height: Math.min(1450, hoehe + 450) }); await ruf('POST', S + '/url', { url: `${server.basis}rahmen.html?b=${breite}&h=${hoehe}&s=${seite}` });
    await ruf('POST', S + '/frame', { id: { 'element-6066-11e4-a52e-4f735466cecf': await finde('iframe') } }); await w.bis(`return !!document.documentElement.dataset.seite`);
    if (arten.length) await w.tu(`BD.ersetzen(${beispiele ? 'BD.mitBeispielen' : 'BD.neuerLaden'}(${JSON.stringify(arten)}, 'Laden im Test')); return 1`); await warte(300); return w;
  } catch (e) { await w.ende(); throw e; }
};
